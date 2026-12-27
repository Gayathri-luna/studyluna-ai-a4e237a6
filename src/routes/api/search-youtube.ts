import { searchYouTube } from "@/lib/youtube-search.server";
import { checkEndpointRateLimit, readBoundedJsonRequest, verifyRequestUser } from "@/lib/ai-limit.server";
import { createFileRoute } from "@tanstack/react-router";

/** Secure server-side YouTube search endpoint (the API key stays on the server). */
export const Route = createFileRoute("/api/search-youtube")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const verified = await verifyRequestUser(request);
        if ("error" in verified) return verified.error;

        const limited = checkEndpointRateLimit(verified.userId, "youtube-search", 20);
        if (limited) return limited;

        const parsed = await readBoundedJsonRequest(request, 8 * 1024);
        if (parsed.error) return parsed.error;
        const body = (parsed.body ?? {}) as { query?: unknown; maxResults?: unknown; language?: unknown };

        const query = typeof body.query === "string" ? body.query.trim().slice(0, 200) : "";
        if (!query) return Response.json({ error: "A search query is required." }, { status: 400 });

        const result = await searchYouTube(query, {
          maxResults: typeof body.maxResults === "number" ? body.maxResults : 5,
          ...(typeof body.language === "string" ? { language: body.language } : {}),
        });

        if (!result.ok) return Response.json({ error: result.error }, { status: 502 });
        return Response.json({ videos: result.videos });
      },
    },
  },
});
