import { ArrowLeft, Check, ExternalLink, GitCommitHorizontal, Share2, Sparkles } from "lucide-react";
import { useState } from "react";
import { CodeSubmission } from "./CodeSubmission";
import { EvaluationResults } from "./EvaluationResults";
import { OnchainRegistro } from "./OnchainRegistro";
import type { Evaluation } from "@/lib/evaluation";
import type { Ruta } from "@/lib/progress";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { SEMANAS, type Challenge, type NivelReto } from "@/data/challenges";
import type { CommitResumen } from "@/lib/github/commits";

interface Props {
  challenge: Challenge | null;
  completada: boolean;
  /** Commits de este día en el repo del participante (si inició sesión con GitHub). */
  commits?: CommitResumen[];
  onClose: () => void;
  onToggle: (legendaria: boolean) => void;
}

const RUTAS = [
  { key: "pena", label: "Aprendiz" },
  { key: "builder", label: "Builder" },
  { key: "legendaria", label: "Legendaria" },
] as const;

/** Renderiza `código` en línea dentro de los textos de los retos. */
function Inline({ texto }: { texto: string }) {
  return (
    <>
      {texto.split(/(`[^`]+`)/g).map((parte, i) =>
        parte.startsWith("`") && parte.endsWith("`") && parte.length > 2
          ? <code key={i} className="rounded bg-muted px-1 py-0.5 font-mono text-[0.9em] text-secondary">{parte.slice(1, -1)}</code>
          : <span key={i}>{parte}</span>,
      )}
    </>
  );
}

function Bloque({ nivel }: { nivel: NivelReto }) {
  return (
    <div className="min-w-0 space-y-4">
      <p className="text-base leading-relaxed"><Inline texto={nivel.descripcion} /></p>
      {nivel.codigo && (
        <pre className="max-w-full overflow-x-auto rounded-lg border border-border bg-background p-4 font-mono text-sm leading-7 text-secondary sm:p-5">
          <code>{nivel.codigo}</code>
        </pre>
      )}
    </div>
  );
}

export function ChallengeDetail({ challenge, completada, commits = [], onClose, onToggle }: Props) {
  const [ruta, setRuta] = useState<Ruta>("pena");
  const [resultado, setResultado] = useState<Evaluation | null>(null);
  if (!challenge) return null;
  const c = challenge;
  const compartir = async () => {
    const texto = `Abrí la puerta ${c.dia}/30 de #AdventOfSoroban: "${c.titulo}" ✨ Aprendiendo Rust y smart contracts en Stellar con #MintedInPE @BuildOnStellar @StarMaker_LATAM`;
    try { await navigator.clipboard.writeText(texto); toast.success("Texto copiado. ¡Pégalo en X o LinkedIn!"); } catch { /* noop */ }
    window.open(`https://x.com/intent/tweet?text=${encodeURIComponent(texto)}`, "_blank", "noopener");
  };
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent layout="fullscreen" showCloseButton={false}>
        <header className="shrink-0 border-b border-border bg-popover px-4 pb-4 pt-[max(1rem,env(safe-area-inset-top))] sm:px-8">
          <div className="mx-auto grid max-w-6xl grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
            <Button variant="outline" size="icon" className="size-11 shrink-0" onClick={() => resultado ? setResultado(null) : onClose()} aria-label={resultado ? "Volver al reto" : "Volver al calendario"} title={resultado ? "Volver al reto" : "Volver al calendario"}><ArrowLeft /></Button>
            <div className="min-w-0 font-mono text-xs text-muted-foreground">El calendario <span className="text-primary">/ Puerta {c.dia}</span></div>
          </div>
        </header>
        {resultado && <div className="min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain"><EvaluationResults evaluation={resultado} /></div>}
        <div hidden={!!resultado} className={resultado ? "hidden" : "min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain"}>
        <div className="mx-auto w-full min-w-0 max-w-6xl px-4 py-6 sm:px-8 sm:py-10">
        <DialogHeader className="mb-8 text-left">
          <p className="font-mono text-xs uppercase tracking-widest text-primary">Puerta {c.dia} · diciembre</p>
          <DialogTitle className="break-words font-serif text-3xl leading-tight sm:text-5xl">{c.titulo}</DialogTitle>
          <DialogDescription asChild>
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="rounded-full border border-primary/40 px-2.5 py-0.5 font-mono text-[11px] text-primary">{c.dificultad}</span>
              <span className="rounded-full border border-secondary/40 px-2.5 py-0.5 font-mono text-[11px] text-secondary">Semana {c.semana} · {SEMANAS[c.semana].nombre}</span>
            </div>
          </DialogDescription>
        </DialogHeader>

        <div className="grid min-w-0 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12">
        <div className="min-w-0 space-y-8">
        <section className="border-l-2 border-secondary pl-4">
          <h3 className="mb-1 font-mono text-xs uppercase tracking-widest text-muted-foreground">Concepto en 5 minutos</h3>
          <div className="space-y-3">
            {c.concepto.split(/\n\s*\n/).map((parrafo, i) => (
              <p key={i} className="whitespace-pre-line text-base leading-7"><Inline texto={parrafo} /></p>
            ))}
          </div>
        </section>

        <section>
          <h3 className="mb-2 font-mono text-xs uppercase tracking-widest text-muted-foreground">El reto</h3>
          <Tabs value={ruta} onValueChange={(value) => { if (value === "pena" || value === "builder" || value === "legendaria") setRuta(value); }}>
            <TabsList aria-label="Ruta del reto" className="grid h-auto w-full grid-cols-3 rounded-md">
              {RUTAS.map((r) => <TabsTrigger key={r.key} value={r.key} className="min-h-11 min-w-0 px-1 text-sm">{r.label}</TabsTrigger>)}
            </TabsList>
            {RUTAS.map((r) => <TabsContent key={r.key} value={r.key} className="pt-3"><Bloque nivel={c.retos[r.key]} /></TabsContent>)}
          </Tabs>
        </section>

        <Accordion type="single" collapsible>
          {c.pistas.map((p, i) => (
            <AccordionItem key={i} value={`p${i}`}>
              <AccordionTrigger className="min-h-12 text-base">Pista {i + 1}</AccordionTrigger>
              <AccordionContent className="text-base leading-7 text-muted-foreground"><Inline texto={p} /></AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>

        <section className="border-y border-primary/30 py-5">
          <h3 className="mb-1 font-mono text-xs uppercase tracking-widest text-primary">¿Cómo sé que lo logré?</h3>
          <p className="text-base leading-7"><Inline texto={c.criterioExito} /></p>
        </section>

        <section className="space-y-3">
          <h3 className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-muted-foreground"><GitCommitHorizontal className="size-4 text-primary" /> Tu commit de hoy</h3>
          <p className="text-base leading-7"><Inline texto={c.entrega} /></p>
          {commits.length > 0 && (
            <ul className="space-y-1 border-l-2 border-primary pl-3 font-mono text-xs">
              {commits.map((cm) => (
                <li key={cm.sha}><a href={cm.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">{cm.sha.slice(0, 7)} <ExternalLink className="size-3" /></a> <span className="text-muted-foreground/70">{cm.repo.split("/")[1]}</span> <span className="text-muted-foreground">{cm.mensaje}</span></li>
              ))}
            </ul>
          )}
        </section>

        {c.recursos.length > 0 && (
          <section>
            <h3 className="mb-2 font-mono text-xs uppercase tracking-widest text-muted-foreground">Para leer</h3>
            <ul className="space-y-1.5">
              {c.recursos.map((r) => (
                <li key={r.url}><a href={r.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-base text-secondary underline-offset-4 hover:underline">{r.titulo} <ExternalLink className="size-3.5" /></a></li>
              ))}
            </ul>
          </section>
        )}
        </div>
        <div className="min-w-0">
        {!c.esDiaDePena && <CodeSubmission key={`${c.dia}-${ruta}`} dia={c.dia} ruta={ruta} onResult={setResultado} />}
        </div>
        </div>
        </div>
        </div>
        <footer className="shrink-0 border-t border-border bg-popover px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-8">
        {resultado ? <div className="mx-auto max-w-4xl"><Button className="h-11 w-full sm:w-auto" onClick={() => setResultado(null)}><ArrowLeft /> Volver al reto</Button></div> : <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] gap-2 sm:flex sm:flex-wrap">
          {commits.length > 0 ? (
            <p className="flex h-11 min-w-0 items-center gap-2 px-1 font-mono text-xs text-primary sm:flex-1"><GitCommitHorizontal className="size-4 shrink-0" /> Completada con {commits.length} commit{commits.length === 1 ? "" : "s"} en GitHub</p>
          ) : (
            <Button className="h-11 min-w-0 whitespace-normal px-3 text-sm sm:flex-1" variant={completada ? "outline" : "default"} onClick={() => onToggle(false)}>
              <Check /> {completada ? "Desmarcar puerta" : "Marcar como completada"}
            </Button>
          )}
          <Button variant="ghost" className="col-start-2 row-start-1 size-11 shrink-0 sm:order-3 sm:w-auto sm:px-4" onClick={compartir} aria-label="Compartir mi avance" title="Compartir mi avance"><Share2 /><span className="hidden sm:inline">Compartir mi avance</span></Button>
          {!completada && !c.esDiaDePena && (
            <Button className="col-span-2 h-11 min-w-0 whitespace-normal sm:order-2" variant="secondary" onClick={() => onToggle(true)}><Sparkles /> Completé la Legendaria</Button>
          )}
          {completada && <div className="col-span-2 sm:order-4"><OnchainRegistro dia={c.dia} /></div>}
        </div>}
        </footer>
      </DialogContent>
    </Dialog>
  );
}
