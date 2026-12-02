import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/muro/yo")({
  server: { handlers: { GET: async () => (await import("@/lib/github/github.server")).miMuro() } },
});
