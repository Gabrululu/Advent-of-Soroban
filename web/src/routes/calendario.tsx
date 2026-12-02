import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CHALLENGES, SEMANAS, type Semana } from "@/data/challenges";
import { CalendarDoor } from "@/components/advent/CalendarDoor";
import { ChallengeDetail } from "@/components/advent/ChallengeDetail";
import { completadasEfectivas, diaActual, estadoPuerta, useProgreso } from "@/lib/progress";
import { useGithub } from "@/lib/github/use-github";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/calendario")({
  head: () => ({
    meta: [
      { title: "Calendario · Advent of Soroban" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "description", content: "Las 30 puertas del Advent of Soroban. Abre la del día y resuelve el reto." },
      { property: "og:title", content: "Calendario · Advent of Soroban" },
      { property: "og:description", content: "Las 30 puertas del Advent of Soroban." },
    ],
  }),
  component: Calendario,
});

function Calendario() {
  const { progreso: manual, toggle } = useProgreso();
  const { diasConCommit } = useGithub();
  const progreso = { ...manual, completadas: completadasEfectivas(manual, diasConCommit) };
  const [abierta, setAbierta] = useState<number | null>(null);
  const [semana, setSemana] = useState<Semana | null>(null);
  const actual = diaActual();
  const challenge = abierta ? CHALLENGES[abierta - 1] : null;

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-serif text-4xl sm:text-5xl">El calendario</h1>
      <p className="mt-2 text-muted-foreground">
        {actual === 0 ? "Las puertas se abren el 1 de diciembre de 2026." : `Hoy está abierta la puerta ${actual}. Los domingos son día de repaso. Un commit al día en tu repo completa la puerta.`}
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        {(Object.keys(SEMANAS) as unknown as Semana[]).map((k) => {
          const s = Number(k) as Semana;
          const on = semana === s;
          return (
            <button key={s} onClick={() => setSemana(on ? null : s)}
              className={cn("rounded-full border px-3 py-1.5 text-left font-mono text-xs transition-colors", on ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:border-primary/60")}>
              S{s} · {SEMANAS[s].nombre}
            </button>
          );
        })}
      </div>

      <div className="mt-8 grid grid-cols-3 gap-2 sm:grid-cols-5 sm:gap-4 lg:grid-cols-6">
        {CHALLENGES.map((c) => (
          <CalendarDoor key={c.dia} challenge={c} estado={estadoPuerta(c.dia, actual, progreso)} commits={diasConCommit[c.dia]?.length ?? 0}
            dimmed={semana !== null && c.semana !== semana} onOpen={() => setAbierta(c.dia)} />
        ))}
      </div>

      {challenge && (
        <ChallengeDetail key={challenge.dia} challenge={challenge} completada={progreso.completadas.includes(challenge.dia)} commits={diasConCommit[challenge.dia] ?? []}
          onClose={() => setAbierta(null)} onToggle={(leg) => toggle(challenge.dia, leg)} />
      )}
    </main>
  );
}
