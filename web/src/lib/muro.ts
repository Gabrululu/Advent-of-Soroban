import { nivelGraduacion } from "./progress";

/** Una persona en el muro de la comunidad (datos públicos de GitHub y días con commit verificados). */
export interface EntradaMuro {
  login: string;
  nombre: string | null;
  avatar: string;
  /** Días del reto con al menos un commit en sus repos vinculados. */
  dias: number;
  /** Qué días del reto (1–30) tienen commit, en orden. */
  diasCommit: number[];
  /** 0 = en camino, 1 = Aprendiz, 2 = Builder, 3 = Leyenda (mismos cortes que la medalla). */
  nivel: number;
  /** Última vez que cambiaron sus días (ISO). */
  actualizado: string;
}

export interface MuroRespuesta {
  disponible: boolean;
  entradas: EntradaMuro[];
}

/** Días válidos del reto, sin repetir y en orden. */
export function normalizarDias(dias: unknown): number[] {
  if (!Array.isArray(dias)) return [];
  return [...new Set(dias.filter((d): d is number => Number.isInteger(d) && d >= 1 && d <= 30))].sort((a, b) => a - b);
}

export function conNivel(e: Omit<EntradaMuro, "nivel" | "dias">): EntradaMuro {
  const diasCommit = normalizarDias(e.diasCommit);
  return { ...e, diasCommit, dias: diasCommit.length, nivel: nivelGraduacion(diasCommit.length).nivel };
}

/** Orden del muro: más días primero; a igualdad, quien llegó antes a esa cifra. */
export function ordenarMuro(entradas: EntradaMuro[]): EntradaMuro[] {
  return [...entradas].sort((a, b) => b.dias - a.dias || a.actualizado.localeCompare(b.actualizado) || a.login.localeCompare(b.login));
}

/** Cuántas personas del muro hicieron commit cada día del reto (índice 0 = día 1). */
export function actividadPorDia(entradas: EntradaMuro[]): number[] {
  const conteo = Array.from({ length: 30 }, () => 0);
  for (const e of entradas) for (const d of e.diasCommit) conteo[d - 1]! += 1;
  return conteo;
}

/** Días seguidos con commit que terminan hoy o ayer (hoy aún puede llegar el commit). */
export function rachaActual(diasCommit: number[], actual: number): number {
  const set = new Set(diasCommit);
  let dia = set.has(actual) ? actual : actual - 1;
  let racha = 0;
  while (dia >= 1 && set.has(dia)) { racha++; dia--; }
  return racha;
}
