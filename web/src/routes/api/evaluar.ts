import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/evaluar")({
  server: { handlers: { POST: async ({ request }) => {
    const { handleEvaluation } = await import("@/lib/evaluation.server");
    return handleEvaluation(request);
  } } },
});