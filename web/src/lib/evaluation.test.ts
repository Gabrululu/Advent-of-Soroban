import { describe, expect, it } from "vitest";
import { resolveSubmission, evaluationSchema, normalizeEvaluation } from "./evaluation";

describe("evaluación de soluciones", () => {
  it("usa el criterio de éxito del reto y la ruta elegida", () => {
    const { challenge, submission } = resolveSubmission({ dia: 2, ruta: "builder", codigo: "pub fn resolver(x: u32) -> u32 { x * 2 }" }, 10);
    expect(challenge.criterioExito).toContain("cargo test");
    expect(challenge.retos[submission.ruta].descripcion).toContain("STROOPS_POR_XLM");
  });
  it("rechaza puertas bloqueadas", () => {
    expect(() => resolveSubmission({ dia: 11, ruta: "pena", codigo: "fn main() {}" }, 10)).toThrow("bloqueada");
  });
  it("no evalúa días sin reto nuevo", () => {
    expect(() => resolveSubmission({ dia: 6, ruta: "pena", codigo: "fn main() {}" }, 10)).toThrow("reto de código");
  });
  it("exige código no vacío", () => {
    expect(() => resolveSubmission({ dia: 1, ruta: "pena", codigo: "   " }, 10)).toThrow();
  });
  it("exige una evaluación y una pista personalizada", () => {
    expect(evaluationSchema.safeParse({ puntaje: 60, resultado: "parcial", evaluacion: "Faltan tests", evidencia: ["No hay tests"], pista: "Prueba una entrada cero" }).success).toBe(true);
    expect(evaluationSchema.safeParse({ resultado: "parcial", evaluacion: "Faltan tests", evidencia: [] }).success).toBe(false);
  });
  it("normaliza el puntaje a un entero entre 0 y 100 sin cambiar el cumplimiento", () => {
    const base = { resultado: "parcial" as const, evaluacion: "Faltan tests", evidencia: [], pista: "Prueba cero" };
    expect(normalizeEvaluation({ ...base, puntaje: 101 }).puntaje).toBe(100);
    expect(normalizeEvaluation({ ...base, puntaje: -1 }).puntaje).toBe(0);
    expect(normalizeEvaluation({ ...base, puntaje: 65.7 }).puntaje).toBe(66);
    expect(normalizeEvaluation({ ...base, puntaje: 100 }).resultado).toBe("parcial");
  });
});