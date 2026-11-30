import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/github/repo")({
  server: { handlers: { POST: async ({ request }) => (await import("@/lib/github/github.server")).guardarRepo(request) } },
});
