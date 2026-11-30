import Anthropic from "@anthropic-ai/sdk";

/** Modelos que aceptan `fallbacks` del lado del servidor (si un clasificador rechaza, otro modelo continúa). */
const MODELOS_CON_FALLBACK = new Set(["claude-fable-5-2", "claude-fable-5-1", "claude-opus-5-5", "claude-opus-5", "claude-sonnet-5-5"]);
const ESFUERZOS = ["low", "medium", "high", "xhigh", "max"] as const;
export type Esfuerzo = (typeof ESFUERZOS)[number];

export function readAiEnv() {
  const apiKey = process.env["ANTHROPIC_API_KEY"];
  const model = process.env["AI_MODEL"] || "claude-haiku-5-5";
  const effortEnv = process.env["AI_EFFORT"];
  const effort: Esfuerzo | undefined = ESFUERZOS.find((e) => e === effortEnv);
  return { apiKey, model, effort };
}

/** Esquema JSON de la evaluación (espejo de `evaluationSchema` en ../evaluation.ts). */
const EVALUATION_JSON_SCHEMA = {
  type: "object",
  properties: {
    puntaje: { type: "integer", description: "Entero entre 0 y 100" },
    resultado: { type: "string", enum: ["cumple", "parcial", "no_cumple"] },
    evaluacion: { type: "string" },
    evidencia: { type: "array", items: { type: "string" } },
    pista: { type: "string" },
  },
  required: ["puntaje", "resultado", "evaluacion", "evidencia", "pista"],
  additionalProperties: false,
} as const;

export interface ClaudeCall {
  apiKey: string;
  model: string;
  effort?: Esfuerzo;
  system: string;
  user: string;
  signal: AbortSignal;
}

/** Inicia una llamada en streaming con salida estructurada (JSON validado por el esquema). */
export function streamEvaluation(call: ClaudeCall) {
  const client = new Anthropic({ apiKey: call.apiKey });
  const fallback = MODELOS_CON_FALLBACK.has(call.model);
  return client.beta.messages.stream(
    {
      model: call.model,
      max_tokens: 16000,
      system: call.system,
      messages: [{ role: "user", content: call.user }],
      output_config: {
        format: { type: "json_schema", schema: EVALUATION_JSON_SCHEMA },
        ...(call.effort ? { effort: call.effort } : {}),
      },
      ...(fallback ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const } : {}),
    },
    { signal: call.signal },
  );
}
