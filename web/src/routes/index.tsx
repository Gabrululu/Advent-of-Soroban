import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Starfield, StellarStar } from "@/components/advent/Starfield";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Advent of Soroban · 30 días de Rust y Stellar" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      {
        name: "description",
        content: "Un reto por día, un commit por día. 30 días de Rust, Stellar y Smart Contracts en diciembre 2026.",
      },
      { property: "og:title", content: "Advent of Soroban · 30 días de Rust y Stellar" },
      { property: "og:description", content: "Aprende a construir en Stellar: un reto por día, un commit por día." },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <section className="relative flex min-h-[calc(100vh-57px)] items-center overflow-hidden">
      <Starfield />
      <div className="relative mx-auto max-w-4xl px-4 py-20 text-center">
        <StellarStar className="mx-auto mb-8 size-14 text-primary drop-shadow-[0_0_24px_var(--primary)]" />
        <p className="mb-4 font-mono text-xs uppercase tracking-[0.3em] text-secondary">Minted in Peru presenta</p>
        <h1 className="font-serif text-5xl font-semibold tracking-tight sm:text-7xl">
          Advent of <span className="italic text-primary">Soroban</span>
        </h1>
        <p className="mt-4 font-mono text-sm text-muted-foreground">
          30 días de Rust, Stellar y Smart Contracts · Diciembre 2026
        </p>
        <p className="mx-auto mt-8 max-w-xl text-lg">
          Aprende a construir en Stellar: un reto por día, un commit por día.
        </p>
        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <Button size="lg" asChild>
            <Link to="/calendario">Empezar</Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link to="/calendario">Ver el calendario</Link>
          </Button>
        </div>
        <div className="mx-auto mt-16 grid max-w-lg grid-cols-3 divide-x divide-border border-y border-border py-5">
          {[
            ["30", "puertas"],
            ["4", "semanas"],
            ["3", "niveles por reto"],
          ].map(([n, l]) => (
            <div key={l}>
              <p className="font-serif text-3xl text-primary">{n}</p>
              <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">{l}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
