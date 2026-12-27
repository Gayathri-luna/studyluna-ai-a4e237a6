import { createClient } from "@supabase/supabase-js";


export const DAILY_AI_MESSAGE_LIMIT = 60;

/** Best-effort per-instance limits for secondary AI-backed endpoints. */
const endpointHits = new Map<string, number[]>();

export function checkEndpointRateLimit(
  userId: string,
  endpoint: "audio" | "youtube-search" | "youtube-transcript",
  limit: number,
  windowMs = 60_000,
): Response | null {
  const now = Date.now();
  for (const [key, timestamps] of endpointHits) {
    const active = timestamps.filter((time) => now - time < windowMs);
    if (active.length) endpointHits.set(key, active);
    else endpointHits.delete(key);
  }
  const bucket = `${endpoint}:${userId}`;
  const recent = (endpointHits.get(bucket) ?? []).filter((time) => now - time < windowMs);
  if (recent.length >= limit) {
    endpointHits.set(bucket, recent);
    return new Response("Too many requests. Please wait a moment and try again.", { status: 429 });
  }
  recent.push(now);
  endpointHits.set(bucket, recent);
  return null;
}

/** Parse a small JSON request without buffering an unbounded body. */
export async function readBoundedJsonRequest(
  request: Request,
  maxBytes: number,
): Promise<{ body: unknown; error: null } | { body: null; error: Response }> {
  const declaredLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
    return { body: null, error: new Response("Request is too large.", { status: 413 }) };
  }
  if (!request.body) {
    return { body: null, error: new Response("Invalid request body.", { status: 400 }) };
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        return { body: null, error: new Response("Request is too large.", { status: 413 }) };
      }
      chunks.push(value);
    }
  } catch {
    return { body: null, error: new Response("Could not read request body.", { status: 400 }) };
  } finally {
    reader.releaseLock();
  }

  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  try {
    return { body: JSON.parse(new TextDecoder().decode(bytes)) as unknown, error: null };
  } catch {
    return { body: null, error: new Response("Invalid request body.", { status: 400 }) };
  }
}

/** Media generation (image / audio) is far pricier than text, so cap it per minute. */
export const MEDIA_PER_MINUTE_LIMIT = 4;
const mediaHits = new Map<string, number[]>();

export function checkMediaRateLimit(userId: string, kind: "image" | "audio"): Response | null {
  const now = Date.now();
  const bucket = `${kind}:${userId}`;
  const recent = (mediaHits.get(bucket) ?? []).filter((t) => now - t < 60_000);
  if (recent.length >= MEDIA_PER_MINUTE_LIMIT) {
    mediaHits.set(bucket, recent);
    return new Response(
      `You can generate up to ${MEDIA_PER_MINUTE_LIMIT} ${kind}s per minute. Please wait a moment and try again.`,
      { status: 429 },
    );
  }
  recent.push(now);
  mediaHits.set(bucket, recent);
  return null;
}

type Verified = { userId: string } | { error: Response };

/** Verifies the Supabase bearer token on an incoming API request. */
export async function verifyRequestUser(request: Request): Promise<Verified> {
  const authHeader = request.headers.get("authorization");
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : "";
  if (!token || token.split(".").length !== 3) {
    return { error: new Response("Please log in to use StudyLuna.ai.", { status: 401 }) };
  }

  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) {
    return { error: new Response("Auth is not configured.", { status: 500 }) };
  }

  const client = createClient(url, key, {
    global: { headers: { apikey: key, Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data, error } = await client.auth.getClaims(token);
  const userId = data?.claims?.sub;
  if (error || !userId) {
    return { error: new Response("Session expired. Please log in again.", { status: 401 }) };
  }
  return { userId };
}

/** Increments the caller's daily StudyLuna.ai counter and enforces the cap. */
export async function consumeAiQuota(userId: string): Promise<Response | null> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  // NOTE: `rpc` must stay bound to the client — detaching it loses `this`.
  const { data, error } = (await (
    supabaseAdmin.rpc as unknown as (
      fn: string,
      args: Record<string, unknown>,
    ) => Promise<{ data: { allowed: boolean; used: number }[] | null; error: unknown }>
  ).call(supabaseAdmin, "increment_ai_usage", {
    _user_id: userId,
    _limit: DAILY_AI_MESSAGE_LIMIT,
  })) as { data: { allowed: boolean; used: number }[] | null; error: unknown };

  if (error) {
    console.error("[luna] usage check failed", error);
    return null; // fail open so a counter outage never blocks learning
  }

  const row = data?.[0];
  if (row && !row.allowed) {
    return new Response(
      `Daily StudyLuna.ai limit reached (${DAILY_AI_MESSAGE_LIMIT} messages). It resets at 00:00 UTC.`,
      { status: 429 },
    );
  }
  return null;
}

/** Guests may try StudyLuna.ai without an account: 10 messages per 10 minutes per IP. */
export const GUEST_MESSAGE_LIMIT = 10;
export const GUEST_WINDOW_MS = 10 * 60_000;
const guestHits = new Map<string, number[]>();

export function checkGuestRateLimit(request: Request): Response | null {
  const ip =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown";
  const now = Date.now();
  const recent = (guestHits.get(ip) ?? []).filter((t) => now - t < GUEST_WINDOW_MS);
  if (recent.length >= GUEST_MESSAGE_LIMIT) {
    guestHits.set(ip, recent);
    return new Response(
      "Your free trial is over. Please sign in or create a free account to keep chatting with StudyLuna.ai.",
      { status: 401 },
    );
  }
  recent.push(now);
  guestHits.set(ip, recent);
  return null;
}
