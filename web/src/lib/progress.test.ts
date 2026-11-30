import { describe, expect, it } from "vitest";
import { diaActual, estadoPuerta, nivelGraduacion, comodinesUsados } from "./progress";

describe("reglas del calendario", () => {
  it("no abre puertas antes del 1 de diciembre de 2026", () => {
    expect(diaActual(new Date(2026, 10, 30))).toBe(0);
  });
  it("la puerta N se abre el N de diciembre", () => {
    const actual = diaActual(new Date(2026, 11, 10, 12));
    expect(estadoPuerta(10, actual, { completadas: [], legendarias: [] })).toBe("disponible");
    expect(estadoPuerta(11, actual, { completadas: [], legendarias: [] })).toBe("bloqueada");
  });
  it("niveles de graduación en 8, 16 y 24 puertas", () => {
    expect(nivelGraduacion(7).nivel).toBe(0);
    expect(nivelGraduacion(8).nivel).toBe(1);
    expect(nivelGraduacion(16).nivel).toBe(2);
    expect(nivelGraduacion(24).nivel).toBe(3);
  });
  it("máximo 2 comodines", () => {
    expect(comodinesUsados([], 12)).toBe(2);
  });
});
