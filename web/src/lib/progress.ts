import { useEffect, useState, useCallback } from "react";
import { ANIO, CHALLENGES, FECHA_SIMULADA, MES_DICIEMBRE } from "@/data/challenges";

export type Ruta = "pena" | "builder" | "legendaria";
export interface Progreso {
  completadas: number[];
  legendarias: number[];
}

const KEY = "advent-of-soroban:progreso";
const VACIO: Progreso = { completadas: [], legendarias: [] };

export function hoy(): Date {
  return FECHA_SIMULADA ? new Date(`${FECHA_SIMULADA}T12:00:00`) : new Date();
}

/** Último día disponible (0 si aún no empieza diciembre de 2026). */
export function diaActual(fecha: Date = hoy()): number {
  const inicio = new Date(ANIO, MES_DICIEMBRE, 1);
  if (fecha < inicio) return 0;
  if (fecha.getFullYear() > ANIO) return 30;
  return Math.min(30, fecha.getDate());
}

export type EstadoPuerta = "bloqueada" | "disponible" | "completada";
export function estadoPuerta(dia: number, actual: number, p: Progreso): EstadoPuerta {
  if (p.completadas.includes(dia)) return "completada";
  return dia <= actual ? "disponible" : "bloqueada";
}

const esPena = (d: number) => CHALLENGES[d - 1]?.esDiaDePena;

/** Racha: días de reto seguidos completados (los días de repaso no rompen la racha). */
export function calcularRachas(completadas: number[], actual: number) {
  const set = new Set(completadas);
  let mejor = 0, run = 0;
  for (let d = 1; d <= 30; d++) {
    if (esPena(d) && !set.has(d)) continue;
    if (set.has(d)) { run++; mejor = Math.max(mejor, run); } else if (d < actual) run = 0;
  }
  let racha = 0;
  for (let d = actual; d >= 1; d--) {
    if (set.has(d)) racha++;
    else if (esPena(d) || d === actual) continue;
    else break;
  }
  return { racha, mejor };
}

/** Comodines: días de reto pasados sin completar (máximo 2). */
export function comodinesUsados(completadas: number[], actual: number) {
  let n = 0;
  for (let d = 1; d < actual; d++) if (!esPena(d) && !completadas.includes(d)) n++;
  return Math.min(2, n);
}

export function nivelGraduacion(total: number) {
  if (total >= 24) return { nivel: 3, nombre: "Leyenda de Adviento", emoji: "🥇" };
  if (total >= 16) return { nivel: 2, nombre: "Builder de Adviento", emoji: "🥈" };
  if (total >= 8) return { nivel: 1, nombre: "Aprendiz de Adviento", emoji: "🥉" };
  return { nivel: 0, nombre: "Sin medalla aún", emoji: "✦" };
}

/** Puertas completadas = marcadas a mano ∪ días con commit en el repo del reto. */
export function completadasEfectivas(p: Progreso, diasConCommit: Record<number, unknown[]>): number[] {
  const set = new Set(p.completadas);
  for (const d of Object.keys(diasConCommit)) if (diasConCommit[Number(d)]?.length) set.add(Number(d));
  return [...set].sort((a, b) => a - b);
}

export function useProgreso() {
  const [p, setP] = useState<Progreso>(VACIO);
  useEffect(() => {
    try { const raw = localStorage.getItem(KEY); if (raw) setP({ ...VACIO, ...JSON.parse(raw) }); } catch { /* noop */ }
  }, []);
  const save = useCallback((next: Progreso) => { setP(next); localStorage.setItem(KEY, JSON.stringify(next)); }, []);
  const toggle = useCallback((dia: number, legendaria = false) => {
    setP((prev) => {
      const done = prev.completadas.includes(dia);
      const next: Progreso = done
        ? { completadas: prev.completadas.filter((d) => d !== dia), legendarias: prev.legendarias.filter((d) => d !== dia) }
        : { completadas: [...prev.completadas, dia], legendarias: legendaria ? [...prev.legendarias, dia] : prev.legendarias };
      localStorage.setItem(KEY, JSON.stringify(next));
      return next;
    });
  }, []);
  return { progreso: p, toggle, save };
}
