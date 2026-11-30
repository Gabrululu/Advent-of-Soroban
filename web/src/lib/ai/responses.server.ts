import { createOpenAI } from "@ai-sdk/openai";
import { streamText, Output, type ModelMessage } from "ai";
import { evaluationSchema } from "../evaluation";

export interface AiConfig {
  baseURL: string;
  apiKey: string;
  model: string;
  reasoningEffort?: "minimal" | "low" | "medium" | "high";
  inspectResponse: (response: Response) => Promise<void>;
}

/** Lee la configuración del proveedor (cualquier API compatible con OpenAI Responses). */
export function readAiEnv() {
  const apiKey = process.env["AI_API_KEY"];
  const baseURL = process.env["AI_BASE_URL"] || "https://api.openai.com/v1";
  const model = process.env["AI_MODEL"] || "gpt-5-mini";
  const effort = process.env["AI_REASONING_EFFORT"];
  const efforts = ["minimal", "low", "medium", "high"] as const;
  const reasoningEffort: AiConfig["reasoningEffort"] = efforts.find((e) => e === effort);
  return { apiKey, baseURL, model, reasoningEffort };
}

export function createResponsesCall(
  request: Request,
  config: AiConfig,
  messages: ModelMessage[],
  instructions?: string,
) {
  const provider = createOpenAI({
    baseURL: `${config.baseURL.replace(/\/+$/, "").replace(/\/v1$/, "")}/v1`,
    apiKey: config.apiKey,
    fetch: async (input, init) => {
      const response = await fetch(input, init);
      await config.inspectResponse(response);
      return response;
    },
  });
  const result = streamText({
    model: provider.responses(config.model),
    ...(instructions ? { instructions } : {}),
    output: Output.object({ schema: evaluationSchema }),
    maxRetries: 0,
    messages,
    abortSignal: request.signal,
    providerOptions: {
      openai: {
        store: false,
        ...(config.reasoningEffort ? { reasoningEffort: config.reasoningEffort } : {}),
      },
    },
  });
  return { result };
}
