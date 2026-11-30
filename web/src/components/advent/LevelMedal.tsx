import { nivelGraduacion } from "@/lib/progress";
import { cn } from "@/lib/utils";
import { StellarStar } from "./Starfield";

export function LevelMedal({ total, legendaria }: { total: number; legendaria: boolean }) {
  const n = nivelGraduacion(total);
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <div className={cn(
        "relative grid size-32 place-items-center rounded-full border-2 transition-all",
        n.nivel === 0 && "border-border bg-muted",
        n.nivel === 1 && "border-primary/40 bg-primary/5",
        n.nivel === 2 && "border-primary/70 bg-primary/10",
        n.nivel === 3 && "glow-gold border-primary bg-primary/20",
      )}>
        <span className="text-5xl">{n.emoji}</span>
        {legendaria && (
          <span title="Completó una Puerta Legendaria" className="absolute -right-1 -top-1 grid size-9 place-items-center rounded-full bg-secondary text-secondary-foreground">
            <StellarStar className="size-5" />
          </span>
        )}
      </div>
      <div>
        <p className="font-serif text-xl">{n.nombre}</p>
        {legendaria && <p className="font-mono text-xs text-secondary">+ Insignia Legendaria</p>}
      </div>
    </div>
  );
}
