import { describe, expect, it } from "vitest";
import { actividadPorDia, conNivel, normalizarDias, ordenarMuro, rachaActual } from "./muro";

const rango = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
const e = (login: string, dias: number | number[], actualizado = "2026-12-10T00:00:00.000Z") =>
  conNivel({ login, nombre: null, avatar: "", diasCommit: Array.isArray(dias) ? dias : rango(dias), actualizado });

describe("muro de la comunidad", () => {
  it("usa los mismos cortes que la medalla", () => {
    expect([e("a", 7).nivel, e("a", 8).nivel, e("a", 16).nivel, e("a", 24).nivel]).toEqual([0, 1, 2, 3]);
  });
  it("ordena por días y, a igualdad, por quien llegó antes", () => {
    const muro = ordenarMuro([
      e("tarde", 10, "2026-12-12T00:00:00.000Z"),
      e("poco", 3),
      e("temprano", 10, "2026-12-11T00:00:00.000Z"),
      e("lider", 20),
    ]);
    expect(muro.map((x) => x.login)).toEqual(["lider", "temprano", "tarde", "poco"]);
  });
  it("limpia la lista de días y cuenta desde ella", () => {
    expect(normalizarDias([3, 1, 3, 0, 31, 2.5, "4", 30])).toEqual([1, 3, 30]);
    expect(normalizarDias(null)).toEqual([]);
    expect(e("a", [5, 2, 2]).dias).toBe(2);
  });
  it("cuenta cuántas personas hicieron commit cada día", () => {
    const a = actividadPorDia([e("a", [1, 2]), e("b", [2, 30])]);
    expect([a[0], a[1], a[2], a[29]]).toEqual([1, 2, 0, 1]);
  });
  it("la racha no se corta si hoy todavía no hay commit", () => {
    expect(rachaActual([3, 4, 5], 6)).toBe(3);
    expect(rachaActual([3, 4, 5, 6], 6)).toBe(4);
    expect(rachaActual([3, 4], 6)).toBe(0);
  });
});
