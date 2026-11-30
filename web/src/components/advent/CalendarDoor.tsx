import { Check, GitCommitHorizontal, Lock, Pause } from "lucide-react";
import type { Challenge } from "@/data/challenges";
import type { EstadoPuerta } from "@/lib/progress";
import { cn } from "@/lib/utils";
import { StellarStar } from "./Starfield";

interface Props { challenge: Challenge; estado: EstadoPuerta; onOpen: () => void; dimmed?: boolean; commits?: number }

export function CalendarDoor({ challenge, estado, onOpen, dimmed, commits = 0 }: Props) {
  const { dia, esDiaDePena, titulo } = challenge;
  const bloqueada = estado === "bloqueada";
  return (
    <button
      type="button"
      disabled={bloqueada}
      onClick={onOpen}
      aria-label={`Día ${dia}: ${bloqueada ? "bloqueada" : titulo}${estado === "completada" ? " (completada)" : ""}${commits ? `, ${commits} commit${commits === 1 ? "" : "s"}` : ""}`}
      className={cn(
        "group relative aspect-[3/4] overflow-hidden rounded-xl border text-left transition-all duration-300 [perspective:600px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        bloqueada && "cursor-not-allowed border-border bg-muted/40 opacity-50",
        estado === "disponible" && !esDiaDePena && "animate-door-pulse border-primary/60 bg-card hover:-translate-y-1",
        estado === "disponible" && esDiaDePena && "border-secondary/60 bg-accent/60 hover:-translate-y-1",
        estado === "completada" && "border-primary bg-primary/10 hover:-translate-y-1",
        dimmed && "opacity-25",
      )}
    >
      <div className={cn("pattern-andino absolute inset-0", bloqueada && "opacity-30")} />
      {/* Hoja de la puerta que se abre */}
      {!bloqueada && (
        <div className="absolute inset-y-0 left-0 w-1/2 origin-left border-r border-primary/30 bg-gradient-to-r from-primary/10 to-transparent transition-transform duration-500 group-hover:[transform:rotateY(-35deg)]" />
      )}
      <div className="relative flex h-full flex-col justify-between p-2 sm:p-3">
        <span className={cn("font-serif text-2xl font-semibold sm:text-4xl", bloqueada ? "text-muted-foreground" : esDiaDePena ? "text-secondary" : "text-primary")}>
          {dia}
        </span>
        <div className="flex items-end justify-between gap-1">
          <span className="line-clamp-2 font-mono text-[9px] uppercase leading-tight tracking-wide text-muted-foreground sm:text-[10px]">
            {esDiaDePena ? "Ponte al día" : bloqueada ? "Pronto" : titulo}
          </span>
          <span className="shrink-0">
            {bloqueada && (esDiaDePena ? <Pause className="size-4 text-secondary" /> : <Lock className="size-4 text-muted-foreground" />)}
            {estado === "completada" && (
              <span className="grid size-6 place-items-center rounded-full bg-primary text-primary-foreground" title={commits ? `${commits} commit${commits === 1 ? "" : "s"}` : "Marcada a mano"}>{commits ? <GitCommitHorizontal className="size-4" /> : <Check className="size-4" />}</span>
            )}
            {estado === "disponible" && (esDiaDePena ? <Pause className="size-4 text-secondary" /> : <StellarStar className="size-4 text-primary" />)}
          </span>
        </div>
      </div>
    </button>
  );
}
