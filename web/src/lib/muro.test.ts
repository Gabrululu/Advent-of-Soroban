import { describe, expect, it } from "vitest";
import { conNivel, ordenarMuro } from "./muro";

const e = (login: string, dias: number, actualizado = "2026-12-10T00:00:00.000Z") => conNivel({ login, nombre: null, avatar: "", dias, actualizado });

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
});
