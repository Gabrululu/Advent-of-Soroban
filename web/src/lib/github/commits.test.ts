import { describe, expect, it } from "vitest";
import { MAX_REPOS, agregarRepo, agruparPorDia, diaDelReto, normalizarRepo, quitarRepo, rachaCommits, rangoDiciembreUtc, unirCommits } from "./commits";
import { CHALLENGES } from "@/data/challenges";

const c = (fecha: string, repo = "ana/reto") => ({ repo, sha: fecha, mensaje: "x", url: "u", fecha });

describe("récord de commits", () => {
  it("usa la hora de Lima (UTC-5) para asignar el día", () => {
    expect(diaDelReto("2026-12-02T04:59:59Z")).toBe(1); // 23:59 del 1 en Lima
    expect(diaDelReto("2026-12-02T05:00:00Z")).toBe(2);
    expect(diaDelReto("2026-12-01T04:59:59Z")).toBeNull(); // aún 30 de noviembre
    expect(diaDelReto("2026-12-31T12:00:00Z")).toBeNull(); // día 31 fuera del reto
  });
  it("el rango de consulta cubre diciembre en hora de Lima", () => {
    expect(rangoDiciembreUtc()).toEqual({ since: "2026-12-01T05:00:00.000Z", until: "2026-12-31T05:00:00.000Z" });
  });
  it("agrupa commits por día", () => {
    const dias = agruparPorDia([c("2026-12-03T15:00:00Z"), c("2026-12-03T20:00:00Z"), c("2026-12-05T15:00:00Z")]);
    expect(Object.keys(dias)).toEqual(["3", "5"]);
    expect(dias[3]).toHaveLength(2);
  });
  it("calcula la racha sin que el día de hoy la rompa", () => {
    const dias = agruparPorDia(["01", "02", "03", "05", "06"].map((d) => c(`2026-12-${d}T15:00:00Z`)));
    expect(rachaCommits(dias, 7)).toEqual({ racha: 2, mejor: 3 });
  });
  it("normaliza el repo", () => {
    expect(normalizarRepo("https://github.com/ana/advent-of-soroban.git")).toBe("ana/advent-of-soroban");
    expect(normalizarRepo("ana/advent")).toBe("ana/advent");
    expect(normalizarRepo("no es un repo")).toBeNull();
  });
});

describe("contenido de los retos", () => {
  it("cada día tiene concepto, tres rutas, pistas, entrega y criterio", () => {
    for (const ch of CHALLENGES) {
      expect(ch.concepto.length, `día ${ch.dia}`).toBeGreaterThan(200);
      expect(ch.pistas.length, `día ${ch.dia}`).toBeGreaterThanOrEqual(2);
      expect(ch.entrega, `día ${ch.dia}`).not.toBe("");
      expect(ch.criterioExito, `día ${ch.dia}`).not.toBe("");
      for (const r of ["pena", "builder", "legendaria"] as const) expect(ch.retos[r].descripcion.length, `día ${ch.dia} ${r}`).toBeGreaterThan(30);
      expect(ch.concepto, `día ${ch.dia}`).not.toMatch(/Concepto del día|TODO del contenido/);
    }
  });
  it("los días de repaso caen en domingo", () => {
    for (const ch of CHALLENGES.filter((x) => x.esDiaDePena)) expect(new Date(2026, 11, ch.dia).getDay()).toBe(0);
  });
  it("vincula hasta 5 repos sin duplicados", () => {
    const cinco = ["a/1", "a/2", "a/3", "a/4", "a/5"];
    expect(MAX_REPOS).toBe(5);
    expect(agregarRepo(["a/1"], "a/2")).toEqual(["a/1", "a/2"]);
    expect(agregarRepo(["Ana/Reto"], "ana/reto")).toEqual(["Ana/Reto"]);
    expect(agregarRepo(cinco, "a/6")).toBeNull();
    expect(agregarRepo(cinco, "a/5")).toEqual(cinco);
    expect(quitarRepo(cinco, "A/3")).toEqual(["a/1", "a/2", "a/4", "a/5"]);
  });
  it("une commits de varios repos y cuenta una vez el mismo sha", () => {
    const unidos = unirCommits([[c("2026-12-03T15:00:00Z", "ana/reto")], [c("2026-12-03T15:00:00Z", "ana/fork"), c("2026-12-04T15:00:00Z", "ana/dapp")]]);
    expect(unidos.map((x) => x.repo)).toEqual(["ana/reto", "ana/dapp"]);
    expect(Object.keys(agruparPorDia(unidos))).toEqual(["3", "4"]);
  });
});
