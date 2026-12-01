import { createFileRoute } from "@tanstack/react-router";
import { Users } from "lucide-react";

export const Route = createFileRoute("/comunidad")({
  head: () => ({
    meta: [
      { title: "Comunidad · Advent of Soroban" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "description", content: "El muro de la comunidad Minted in PE: celebramos a quienes suben de nivel." },
      { property: "og:title", content: "Comunidad · Advent of Soroban" },
      { property: "og:description", content: "Celebramos a quienes suben de nivel." },
    ],
  }),
  component: Comunidad,
});

function Comunidad() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="font-serif text-4xl sm:text-5xl">Muro de la comunidad</h1>
      <p className="mt-2 text-muted-foreground">Aquí celebraremos a quienes suben de nivel.</p>
      <div className="pattern-andino mt-8 flex flex-col items-center rounded-xl border border-dashed border-border bg-card/50 px-6 py-14 text-center">
        <Users className="size-8 text-muted-foreground" aria-hidden />
        <p className="mt-4 font-serif text-xl">El muro todavía está vacío</p>
        <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
          Cuando abras puertas y subas de nivel, tu nombre aparecerá aquí junto al de la comunidad.
        </p>
      </div>
    </main>
  );
}
