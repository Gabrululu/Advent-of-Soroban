import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/github/commits")({
  server: { handlers: { GET: async () => (await import("@/lib/github/github.server")).leerCommits() } },
});
