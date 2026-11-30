import Anthropic from "@anthropic-ai/sdk";
import { describe, expect, it } from "vitest";
import { apiFailure } from "./evaluation.server";

const error = (status: number) => Anthropic.APIError.generate(status, { type: "error", error: { type: "x", message: "x" } }, "x", new Headers());

describe("errores de la API de Claude", () => {
  it("bloquea tras una clave inválida o sin acceso", () => {
    expect(apiFailure(error(401)).providerDenied).toBe(true);
    expect(apiFailure(error(403)).providerDenied).toBe(true);
  });
  it("no bloquea por límites o saturación", () => {
    expect(apiFailure(error(429))).toMatchObject({ status: 429, providerDenied: false });
    expect(apiFailure(error(529))).toMatchObject({ status: 503, providerDenied: false });
  });
});
