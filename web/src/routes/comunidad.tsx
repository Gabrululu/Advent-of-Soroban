import { createFileRoute, Link } from "@tanstack/react-router";
import { Flame, LoaderCircle, Users } from "lucide-react";
import { CHALLENGES } from "@/data/challenges";
import { diaActual, nivelGraduacion } from "@/lib/progress";
import { useMuro } from "@/lib/use-muro";
import { actividadPorDia, rachaActual, type EntradaMuro } from "@/lib/muro";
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
  const actual = diaActual();

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="font-serif text-4xl sm:text-5xl">Muro de la comunidad</h1>
      <p className="mt-2 text-muted-foreground">
        Aquí celebramos a quienes suben de nivel y seguimos el reto día a día. Los días salen de los commits en GitHub de cada participante.
      </p>

      {muro.isPending ? (
        <p className="mt-8 flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle className="size-4 animate-spin" /> Cargando el muro…</p>
      ) : muro.error ? (
        <p role="alert" className="mt-8 text-sm text-secondary">{muro.error.message}</p>
      ) : entradas.length === 0 ? (
        <Vacio />
      ) : (
        <>
          <Actividad entradas={entradas} actual={actual} />
          <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-label="Participantes en el muro">
            {entradas.map((e) => <Tarjeta key={e.login} e={e} actual={actual} />)}
          </ol>
          <p className="mt-6 text-sm text-muted-foreground">
            ¿Quieres aparecer? Entra con GitHub y activa «Aparecer en el muro» en <Link to="/progreso" className="text-primary underline-offset-4 hover:underline">Progreso</Link>.
          </p>
        </>
      )}
    </main>
  );
}

/** Cuántas personas hicieron commit cada día: el pulso de la comunidad a lo largo del reto. */
function Actividad({ entradas, actual }: { entradas: EntradaMuro[]; actual: number }) {
  const porDia = actividadPorDia(entradas);
  const max = Math.max(1, ...porDia);
  const hoyN = actual > 0 ? porDia[actual - 1]! : 0;
  return (
    <section className="pattern-andino mt-8 rounded-xl border border-border bg-card p-4 sm:p-5" aria-labelledby="actividad-titulo">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="actividad-titulo" className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Actividad día a día</h2>
        {actual > 0 && (
          <p className="text-sm">
            <span className="font-serif text-2xl text-primary">{hoyN}</span>
            <span className="text-muted-foreground"> de {entradas.length} {entradas.length === 1 ? "persona" : "personas"} con commit hoy (día {actual})</span>
          </p>
        )}
      </div>
      <ol className="mt-4 flex h-28 items-end gap-0.5 sm:gap-1" aria-label="Personas con commit por día">
        {CHALLENGES.map((c) => {
          const n = porDia[c.dia - 1]!;
          const futuro = c.dia > actual;
          return (
            <li key={c.dia} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1"
              title={futuro ? `Día ${c.dia}: aún no se abre` : `Día ${c.dia}: ${n} ${n === 1 ? "persona" : "personas"}`}>
              {n > 0 && <span className="hidden font-mono text-[10px] text-muted-foreground sm:block">{n}</span>}
              <span className={cn("w-full rounded-sm",
                futuro ? "bg-border/40" : n > 0 ? (c.dia === actual ? "bg-primary" : "bg-primary/60") : "bg-border")}
                style={{ height: futuro || n === 0 ? "3px" : `${Math.max(8, (n / max) * 100)}%` }} />
              <span className={cn("font-mono text-[9px]", c.dia === actual ? "font-bold text-primary" : "text-muted-foreground", c.dia % 5 !== 0 && c.dia !== 1 && c.dia !== actual && "max-sm:invisible")}>{c.dia}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Tarjeta({ e, actual }: { e: EntradaMuro; actual: number }) {
  const nivel = nivelGraduacion(e.dias);
  const dias = new Set(e.diasCommit);
  const racha = rachaActual(e.diasCommit, actual);
  const hoyListo = actual > 0 && dias.has(actual);
  return (
    <li className={cn("pattern-andino rounded-xl border bg-card p-4", e.nivel > 0 ? "border-primary/40" : "border-border")}>
      <div className="flex items-center gap-4">
        {e.avatar
          ? <img src={e.avatar} alt="" width={48} height={48} loading="lazy" className="size-12 shrink-0 rounded-full border border-border" />
          : <span className="grid size-12 shrink-0 place-items-center rounded-full border border-border"><Users className="size-5 text-muted-foreground" aria-hidden /></span>}
        <div className="min-w-0 flex-1">
          <a href={`https://github.com/${e.login}`} target="_blank" rel="noreferrer" className="block truncate font-mono text-sm hover:text-primary">@{e.login}</a>
          {e.nombre && <p className="truncate text-xs text-muted-foreground">{e.nombre}</p>}
          <p className={cn("mt-1 font-serif text-base", e.nivel > 0 ? "text-primary" : "text-muted-foreground")}>
            {e.nivel > 0 ? `${nivel.emoji} ${nivel.nombre}` : "✦ En camino"}
          </p>
        </div>
      </div>
      <ol className="mt-3 grid grid-cols-10 gap-1" aria-label={`Días con commit de ${e.login}`}>
        {CHALLENGES.map((c) => {
          const hecho = dias.has(c.dia);
          const futuro = c.dia > actual;
          return (
            <li key={c.dia} title={`Día ${c.dia}: ${hecho ? "con commit" : futuro ? "aún no se abre" : "sin commit"}`}
              className={cn("aspect-square rounded-[3px] border",
                hecho ? "border-primary bg-primary" : futuro ? "border-border/40" : "border-border bg-muted/40",
                c.dia === actual && "ring-1 ring-foreground/60 ring-offset-1 ring-offset-card")}>
              <span className="sr-only">Día {c.dia}{hecho ? ", con commit" : ""}</span>
            </li>
          );
        })}
      </ol>
      <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] uppercase text-muted-foreground">
        <span>{e.dias} {e.dias === 1 ? "día" : "días"} con commit</span>
        {racha > 1 && <span className="inline-flex items-center gap-1 text-secondary"><Flame className="size-3" aria-hidden /> racha {racha}</span>}
        {hoyListo && <span className="text-primary">✓ hoy</span>}
      </p>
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
