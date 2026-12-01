import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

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

const MURO = [
  { nombre: "@builder_lima", nivel: "🥇 Leyenda de Adviento" },
  { nombre: "@rustacea_cusco", nivel: "🥈 Builder de Adviento" },
  { nombre: "@stellar_arequipa", nivel: "🥉 Aprendiz de Adviento" },
];

function Comunidad() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="font-serif text-4xl sm:text-5xl">Muro de la comunidad</h1>
      <p className="mt-2 text-muted-foreground">Aquí celebraremos a quienes suben de nivel. (Ejemplos de muestra)</p>
      <ul className="mt-8 grid gap-3 sm:grid-cols-3">
        {MURO.map((m) => (
          <li key={m.nombre} className="pattern-andino rounded-xl border border-border bg-card p-5">
            <p className="font-mono text-sm">{m.nombre}</p><p className="mt-2 font-serif text-lg text-primary">{m.nivel}</p>
          </li>
        ))}
      </ul>
      <div className="mt-10 flex flex-wrap gap-3">
        <Button variant="outline" asChild><a href="https://discord.com/invite/stellardev" target="_blank" rel="noreferrer">Discord</a></Button>
        <Button variant="outline" asChild><a href="https://developers.stellar.org" target="_blank" rel="noreferrer">Docs</a></Button>
        <Button variant="outline" asChild><a href="https://github.com/stellar" target="_blank" rel="noreferrer">GitHub</a></Button>
      </div>
    </main>
  );
}
