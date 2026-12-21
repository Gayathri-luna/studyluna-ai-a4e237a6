export function unavailableProImageGenerationResponse(): Response {
  return new Response(
    "Pro image generation is unavailable until paid subscriptions can be verified.",
    { status: 403, headers: { "content-type": "text/plain; charset=utf-8" } },
  );
}