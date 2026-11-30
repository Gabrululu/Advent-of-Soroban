export function ProgressBar({ total, max = 30 }: { total: number; max?: number }) {
  const pct = Math.round((total / max) * 100);
  return (
    <div>
      <div className="mb-2 flex justify-between font-mono text-xs text-muted-foreground">
        <span>{total} de {max} puertas</span><span>{pct}%</span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={total} aria-valuemax={max}>
        <div className="glow-gold h-full rounded-full bg-primary transition-all duration-700" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
