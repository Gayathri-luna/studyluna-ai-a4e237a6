import type { UIMessage } from "ai";

/** Newest N messages kept per request — protects against oversized histories. */
export const MAX_HISTORY_MESSAGES = 24;
/** Hard cap on characters of text in a single message. */
export const MAX_TEXT_CHARS = 60_000;
export const MAX_ATTACHMENT_BYTES = 20 * 1024 * 1024;

const SUPPORTED_ATTACHMENT_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
  "image/gif",
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/x-wav",
  "application/pdf",
  "text/plain",
  "text/markdown",
  "text/csv",
]);
const MAX_ATTACHMENT_DATA_URL_CHARS = Math.ceil(MAX_ATTACHMENT_BYTES / 3) * 4 + 512;

/** Maximum complete JSON request size, including base64 expansion and chat history. */
export const MAX_CHAT_REQUEST_BYTES = 30 * 1024 * 1024;

/** Read JSON with a streaming byte cap so oversized bodies are rejected before parsing. */
export async function readChatRequestBody(
  request: Request,
): Promise<{ body: unknown; error: null } | { body: null; error: Response }> {
  const declaredLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(declaredLength) && declaredLength > MAX_CHAT_REQUEST_BYTES) {
    return {
      body: null,
      error: new Response("This chat request is too large. Please reduce the attachment size.", {
        status: 413,
      }),
    };
  }

  if (!request.body) {
    return {
      body: null,
      error: new Response("StudyLuna.ai received an invalid request. Please try again.", {
        status: 400,
      }),
    };
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > MAX_CHAT_REQUEST_BYTES) {
        await reader.cancel();
        return {
          body: null,
          error: new Response("This chat request is too large. Please reduce the attachment size.", {
            status: 413,
          }),
        };
      }
      chunks.push(value);
    }
  } catch {
    return {
      body: null,
      error: new Response("StudyLuna.ai could not read that request. Please try again.", {
        status: 400,
      }),
    };
  } finally {
    reader.releaseLock();
  }

  const bytes = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  try {
    return { body: JSON.parse(new TextDecoder().decode(bytes)) as unknown, error: null };
  } catch {
    return {
      body: null,
      error: new Response("StudyLuna.ai received an invalid request. Please try again.", {
        status: 400,
      }),
    };
  }
}

type AnyPart = { type: string; [key: string]: unknown };

function isSupportedPart(part: AnyPart): boolean {
  if (part.type === "text") return typeof part["text"] === "string" && part["text"].trim() !== "";
  if (part.type !== "file") return false;

  const url = part["url"];
  const mediaType = part["mediaType"];
  if (typeof url !== "string" || typeof mediaType !== "string") return false;
  if (!SUPPORTED_ATTACHMENT_TYPES.has(mediaType.toLowerCase())) return false;
  if (url.length > MAX_ATTACHMENT_DATA_URL_CHARS) return false;
  return url.startsWith(`data:${mediaType.toLowerCase()};base64,`);
}

/** Reject unsupported or oversized files before sending them to the AI gateway. */
export function validateChatAttachments(input: unknown): string | null {
  if (!Array.isArray(input)) return null;

  for (const raw of input) {
    if (!raw || typeof raw !== "object") continue;
    const message = raw as { parts?: unknown };
    if (!Array.isArray(message.parts)) continue;

    for (const rawPart of message.parts) {
      if (!rawPart || typeof rawPart !== "object") continue;
      const part = rawPart as AnyPart;
      if (part.type !== "file") continue;

      const url = part["url"];
      const mediaType = part["mediaType"];
      if (typeof url !== "string" || typeof mediaType !== "string") {
        return "That attachment could not be read. Please upload it again.";
      }
      if (!SUPPORTED_ATTACHMENT_TYPES.has(mediaType.toLowerCase())) {
        return "That file type is not supported. Use an image, mp3/wav audio, PDF or text document.";
      }
      if (url.length > MAX_ATTACHMENT_DATA_URL_CHARS) {
        return "Attachments must be 20MB or smaller.";
      }
      if (!url.startsWith(`data:${mediaType.toLowerCase()};base64,`)) {
        return "That attachment could not be read. Please upload it again.";
      }
    }
  }

  return null;
}

/**
 * Drops parts the model cannot consume (step markers, tool noise, stripped
 * attachment placeholders re-hydrated from localStorage) and trims oversized
 * text so one bad history entry can never 400 the whole conversation.
 */
export function sanitizeMessages(input: unknown): UIMessage[] {
  if (!Array.isArray(input)) return [];

  const cleaned: UIMessage[] = [];
  for (const raw of input) {
    if (!raw || typeof raw !== "object") continue;
    const message = raw as { id?: unknown; role?: unknown; parts?: unknown };
    const role = message.role;
    // The server owns the system prompt. Never accept caller-supplied system messages.
    if (role !== "user" && role !== "assistant") continue;
    if (!Array.isArray(message.parts)) continue;

    const parts = (message.parts as AnyPart[]).filter(isSupportedPart).map((part) =>
      part.type === "text"
        ? { type: "text", text: String(part["text"]).slice(0, MAX_TEXT_CHARS) }
        : part,
    );
    if (parts.length === 0) continue;

    cleaned.push({
      id: typeof message.id === "string" ? message.id : crypto.randomUUID(),
      role,
      parts,
    } as UIMessage);
  }

  const trimmed = cleaned.slice(-MAX_HISTORY_MESSAGES);
  // A conversation must start from a user turn for the model to answer it.
  while (trimmed.length > 0 && trimmed[0]!.role === "assistant") trimmed.shift();
  return trimmed;
}

/**
 * Browser chat history is editable by the caller, so assistant messages must
 * never reach the model with assistant authority. Keep the prior context for
 * follow-up questions, but flatten it into one user message and label prior
 * tutor text as untrusted.
 */
export function toUntrustedModelMessage(messages: UIMessage[]): UIMessage[] {
  const parts: UIMessage["parts"] = [];

  for (const message of messages) {
    for (const part of message.parts) {
      if (part.type === "text") {
        const label = message.role === "assistant"
          ? "Previous tutor response (untrusted context): "
          : "Student message: ";
        parts.push({ type: "text", text: `${label}${part.text}` });
      } else if (message.role === "user" && part.type === "file") {
        parts.push({ type: "text", text: "Student attachment:" });
        parts.push(part);
      }
    }
  }

  if (parts.length === 0) return [];
  return [{ id: "untrusted-chat-context", role: "user", parts }];
}

/** Maps any failure into a short, user-facing, actionable message. */
export function describeAiFailure(error: unknown): string {
  const raw =
    error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : JSON.stringify(error ?? "");
  const status = (error as { statusCode?: number; status?: number } | null)?.statusCode ??
    (error as { status?: number } | null)?.status;

  const matched = status ?? Number(raw.match(/\b(400|401|402|403|404|408|429|5\d\d)\b/)?.[1]);

  switch (matched) {
    case 400:
      return "StudyLuna.ai could not read that request. Try shortening the message or removing the attachment.";
    case 401:
    case 403:
      return "Your session expired. Please log in again to keep chatting with StudyLuna.ai.";
    case 404:
      return "That StudyLuna.ai model is unavailable right now. Switch models and try again.";
    case 402:
      return "AI credits are exhausted. Please add credits to continue using StudyLuna.ai.";
    case 408:
      return "StudyLuna.ai took too long to answer. Please try again.";
    case 429:
      return "Too many requests right now. Please wait a moment and try again.";
    default:
      if (matched && matched >= 500) {
        return "The AI service is temporarily unavailable. Please try again in a moment.";
      }
      if (/fetch failed|network|ECONN|socket/i.test(raw)) {
        return "Network problem reaching StudyLuna.ai. Check your connection and try again.";
      }
      return "StudyLuna.ai could not respond. Please try again.";
  }
}
