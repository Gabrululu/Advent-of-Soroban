import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/github/me")({
  server: { handlers: { GET: async () => (await import("@/lib/github/github.server")).perfil() } },
});
