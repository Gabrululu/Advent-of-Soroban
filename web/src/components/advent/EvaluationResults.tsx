import { CheckCircle2, CircleAlert, Lightbulb } from "lucide-react";
import type { Evaluation } from "@/lib/evaluation";

const ESTADOS = { cumple: "Cumple el criterio", parcial: "Cumple parcialmente", no_cumple: "No cumple el criterio todavía" };
export function EvaluationResults({ evaluation }: { evaluation: Evaluation }) {
  return <main className="mx-auto w-full min-w-0 max-w-4xl space-y-8 px-4 py-8 sm:px-8 sm:py-12">
    <h2 tabIndex={-1} autoFocus className="font-serif text-3xl sm:text-4xl">Resultado de tu solución</h2>
    <div className="grid min-w-0 gap-6 border-y border-border py-6 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center">
      <div className="min-w-0"><p className="font-mono text-xs text-muted-foreground">PUNTAJE</p><p className="font-serif text-6xl text-primary">{evaluation.puntaje}<span className="text-xl text-muted-foreground"> / 100</span></p></div>
      <div className="min-w-0 space-y-3">
        <h3 className="flex items-start gap-2 font-semibold text-secondary">{evaluation.resultado === "cumple" ? <CheckCircle2 className="size-5 shrink-0" /> : <CircleAlert className="size-5 shrink-0" />}{ESTADOS[evaluation.resultado]}</h3>
        <p className="break-words text-base leading-7">{evaluation.evaluacion}</p>
      </div>
    </div>
    <section className="min-w-0 space-y-3 border-l-2 border-primary pl-4">
      <h3 className="flex items-center gap-2 font-serif text-2xl text-primary"><Lightbulb className="size-5 shrink-0" /> Pista personalizada</h3>
      <p className="break-words text-base leading-7">{evaluation.pista}</p>
    </section>
    {!!evaluation.evidencia.length && <section className="space-y-3"><h3 className="font-serif text-xl">Evidencia de la revisión</h3><ul className="list-disc space-y-2 break-words pl-5 text-base leading-7">{evaluation.evidencia.map((item, i) => <li key={i}>{item}</li>)}</ul></section>}
    <p className="text-sm leading-relaxed text-muted-foreground">Evaluación orientativa generada por IA. No se ejecutaron tests ni se modificó tu progreso.</p>
  </main>;
}