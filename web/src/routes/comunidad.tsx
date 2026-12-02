import { createFileRoute, Link } from "@tanstack/react-router";
import { LoaderCircle, Users } from "lucide-react";
import { nivelGraduacion } from "@/lib/progress";
import { useMuro } from "@/lib/use-muro";
import type { EntradaMuro } from "@/lib/muro";
import { cn } from "@/lib/utils";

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
  const muro = useMuro();
  const entradas = muro.data?.entradas ?? [];

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="font-serif text-4xl sm:text-5xl">Muro de la comunidad</h1>
      <p className="mt-2 text-muted-foreground">
        Aquí celebramos a quienes suben de nivel. Los días salen de los commits en GitHub de cada participante.
      </p>

      {muro.isPending ? (
        <p className="mt-8 flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle className="size-4 animate-spin" /> Cargando el muro…</p>
      ) : muro.error ? (
        <p role="alert" className="mt-8 text-sm text-secondary">{muro.error.message}</p>
      ) : entradas.length === 0 ? (
        <Vacio />
      ) : (
        <>
          <ol className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-label="Participantes en el muro">
            {entradas.map((e) => <Tarjeta key={e.login} e={e} />)}
          </ol>
          <p className="mt-6 text-sm text-muted-foreground">
            ¿Quieres aparecer? Entra con GitHub y activa «Aparecer en el muro» en <Link to="/progreso" className="text-primary underline-offset-4 hover:underline">Progreso</Link>.
          </p>
        </>
      )}
    </main>
  );
}

function Tarjeta({ e }: { e: EntradaMuro }) {
  const nivel = nivelGraduacion(e.dias);
  return (
    <li className={cn("pattern-andino flex items-center gap-4 rounded-xl border bg-card p-4", e.nivel > 0 ? "border-primary/40" : "border-border")}>
      {e.avatar
        ? <img src={e.avatar} alt="" width={48} height={48} loading="lazy" className="size-12 shrink-0 rounded-full border border-border" />
        : <span className="grid size-12 shrink-0 place-items-center rounded-full border border-border"><Users className="size-5 text-muted-foreground" aria-hidden /></span>}
      <div className="min-w-0">
        <a href={`https://github.com/${e.login}`} target="_blank" rel="noreferrer" className="block truncate font-mono text-sm hover:text-primary">@{e.login}</a>
        {e.nombre && <p className="truncate text-xs text-muted-foreground">{e.nombre}</p>}
        <p className={cn("mt-1 font-serif text-base", e.nivel > 0 ? "text-primary" : "text-muted-foreground")}>
          {e.nivel > 0 ? `${nivel.emoji} ${nivel.nombre}` : "✦ En camino"}
        </p>
        <p className="font-mono text-[11px] uppercase text-muted-foreground">{e.dias} {e.dias === 1 ? "día" : "días"} con commit</p>
      </div>
    </li>
  );
}

function Vacio() {
  return (
    <div className="pattern-andino mt-8 flex flex-col items-center rounded-xl border border-dashed border-border bg-card/50 px-6 py-14 text-center">
      <Users className="size-8 text-muted-foreground" aria-hidden />
      <p className="mt-4 font-serif text-xl">El muro todavía está vacío</p>
      <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
        Entra con GitHub, vincula tu repo del reto y activa «Aparecer en el muro» en{" "}
        <Link to="/progreso" className="text-primary underline-offset-4 hover:underline">Progreso</Link>. Tu nivel sube con cada día que hagas commit.
      </p>
    </div>
  );
}
