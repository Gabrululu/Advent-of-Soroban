import { createFileRoute } from "@tanstack/react-router";

const servidor = () => import("@/lib/github/github.server");

export const Route = createFileRoute("/api/muro/")({
  server: {
    handlers: {
      GET: async () => (await servidor()).verMuro(),
      POST: async ({ request }) => (await servidor()).unirseAlMuro(request),
      DELETE: async ({ request }) => (await servidor()).salirDelMuro(request),
    },
  },
});
