import { z } from "zod";
import { CHALLENGES } from "@/data/challenges";
import { diaActual } from "@/lib/progress";

export const submissionSchema = z.object({
  dia: z.number().int().min(1).max(30),
  ruta: z.enum(["pena", "builder", "legendaria"]),
  codigo: z.string().trim().min(1, "Escribe tu solución antes de enviarla.").max(20000, "La solución supera los 20 000 caracteres."),
});
export const evaluationSchema = z.object({
  puntaje: z.number(),
  resultado: z.enum(["cumple", "parcial", "no_cumple"]),
  evaluacion: z.string(),
  evidencia: z.array(z.string()),
  pista: z.string(),
}).strict();
export type Evaluation = z.infer<typeof evaluationSchema>;
export type Submission = z.infer<typeof submissionSchema>;
export type EvaluationEvent = { tipo: "parcial"; datos: Partial<Evaluation> } | { tipo: "resultado"; datos: Evaluation } | { tipo: "error"; mensaje: string };

export function normalizeEvaluation(evaluation: Evaluation): Evaluation {
  return { ...evaluation, puntaje: Math.max(0, Math.min(100, Math.round(evaluation.puntaje))) };
}

export function resolveSubmission(input: unknown, actual = diaActual()) {
  const submission = submissionSchema.parse(input);
  const challenge = CHALLENGES.find((c) => c.dia === submission.dia);
  if (!challenge || challenge.esDiaDePena) throw new Error("Selecciona un día con reto de código.");
  if (submission.dia > actual) throw new Error("Esta puerta todavía está bloqueada.");
  return { submission, challenge };
}