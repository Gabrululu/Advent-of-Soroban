import { useEffect, useRef, useState } from "react";
import { Lightbulb, LoaderCircle, Send, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { Ruta } from "@/lib/progress";
import type { Evaluation, EvaluationEvent } from "@/lib/evaluation";

const LABELS = { cumple: "Cumple según la revisión", parcial: "Cumple parcialmente", no_cumple: "Aún no cumple" };
export function CodeSubmission({ dia, ruta, onResult }: { dia: number; ruta: Ruta; onResult: (evaluation: Evaluation) => void }) {
  const [codigo, setCodigo] = useState("");
  const [evaluacion, setEvaluacion] = useState<Partial<Evaluation> | null>(null);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);
  const controller = useRef<AbortController | null>(null);
  useEffect(() => () => controller.current?.abort(), []);

  const enviar = async (event: React.FormEvent) => {
    event.preventDefault();
    if (cargando || !codigo.trim()) return;
    const abort = new AbortController();
    controller.current = abort;
    setCargando(true); setError(""); setEvaluacion(null);
    let final = false;
    try {
      const response = await fetch("/api/evaluar", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ dia, ruta, codigo }), signal: abort.signal });
      if (!response.ok) { const data = await response.json(); throw new Error(data.message ?? "La evaluación no está disponible."); }
      if (!response.body) throw new Error("No se recibió una evaluación.");
      const reader = response.body.getReader();
      const decoder = new TextDecoder(); let buffer = "";
      while (true) {
        const { done, value } = await reader.read();
        buffer += decoder.decode(value, { stream: !done });
        const lines = buffer.split("\n"); buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.trim()) continue;
          const event = JSON.parse(line) as EvaluationEvent;
          if (event.tipo === "error") { final = true; setError(event.mensaje); }
          else { setEvaluacion(event.datos); if (event.tipo === "resultado") { final = true; onResult(event.datos); } }
        }
        if (done) break;
      }
      if (!final) setError("La evaluación se interrumpió. Tu código se conserva.");
    } catch (error) {
      setError(abort.signal.aborted ? "Evaluación detenida. Tu código se conserva." : error instanceof Error ? error.message : "No se pudo evaluar la solución.");
    } finally { setCargando(false); controller.current = null; }
  };
  return (
    <section className="min-w-0 space-y-4 border-t border-border pt-5 lg:border-t-0 lg:pt-0">
      <h3 className="font-serif text-2xl">Tu solución</h3>
      <form onSubmit={enviar} className="space-y-3">
        <label htmlFor={`codigo-${dia}`} className="font-mono text-xs text-muted-foreground">Código · Ruta {ruta === "pena" ? "Aprendiz" : ruta === "builder" ? "Builder" : "Legendaria"}</label>
        <Textarea id={`codigo-${dia}`} value={codigo} onChange={(e) => { setCodigo(e.target.value); setEvaluacion(null); setError(""); }} disabled={cargando} maxLength={20000} spellCheck={false} autoCapitalize="off" autoCorrect="off" className="min-h-72 w-full min-w-0 resize-y font-mono text-base leading-7 md:text-base lg:min-h-96" placeholder="pub fn resolver(entrada: u32) -> u32 { ... }" />
        <p className="text-xs text-muted-foreground">Tu código se envía a un modelo de IA para revisión. Revisión orientativa, sin ejecutar código ni tests.</p>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 sm:flex">
          <Button className="h-11" type="submit" disabled={cargando || !codigo.trim()}>{cargando ? <LoaderCircle className="animate-spin motion-reduce:animate-none" /> : <Send />} {cargando ? "Evaluando…" : "Evaluar solución"}</Button>
          {cargando && <Button className="h-11" type="button" variant="outline" onClick={() => controller.current?.abort()}><Square /> Detener</Button>}
        </div>
      </form>
      {error && <p role="alert" className="text-sm text-secondary">{error}</p>}
      {evaluacion && <div aria-live="polite" className="space-y-3 break-words border-l-2 border-secondary pl-4 text-sm">
        {evaluacion.resultado && <h4 className="font-semibold text-secondary">{LABELS[evaluacion.resultado]}</h4>}
        <p className="whitespace-pre-wrap leading-relaxed">{evaluacion.evaluacion}</p>
        {!!evaluacion.evidencia?.length && <ul className="list-disc space-y-1 pl-4">{evaluacion.evidencia.map((item, i) => <li key={i}>{item}</li>)}</ul>}
        {evaluacion.pista && <div><h4 className="mb-1 flex items-center gap-2 font-semibold text-primary"><Lightbulb className="size-4" /> Pista personalizada</h4><p className="whitespace-pre-wrap leading-relaxed">{evaluacion.pista}</p></div>}
      </div>}
    </section>
  );
}