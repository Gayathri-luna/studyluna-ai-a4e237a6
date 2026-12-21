import { verifyRequestUser } from "@/lib/ai-limit.server";
import { unavailableProImageGenerationResponse } from "@/lib/premium-access.server";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/generate-image")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const verified = await verifyRequestUser(request);
        if ("error" in verified) return verified.error;

        return unavailableProImageGenerationResponse();
      },
    },
  },
});
