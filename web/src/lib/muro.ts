import { nivelGraduacion } from "./progress";

/** Una persona en el muro de la comunidad (datos públicos de GitHub y días con commit verificados). */
export interface EntradaMuro {
  login: string;
  nombre: string | null;
  avatar: string;
  /** Días del reto con al menos un commit en sus repos vinculados. */
  dias: number;
  /** 0 = en camino, 1 = Aprendiz, 2 = Builder, 3 = Leyenda (mismos cortes que la medalla). */
  nivel: number;
  /** Última vez que se recalcularon sus días (ISO). */
  actualizado: string;
}

export interface MuroRespuesta {
  disponible: boolean;
  entradas: EntradaMuro[];
}

export function conNivel(e: Omit<EntradaMuro, "nivel">): EntradaMuro {
  return { ...e, nivel: nivelGraduacion(e.dias).nivel };
}

/** Orden del muro: más días primero; a igualdad, quien llegó antes a esa cifra. */
export function ordenarMuro(entradas: EntradaMuro[]): EntradaMuro[] {
  return [...entradas].sort((a, b) => b.dias - a.dias || a.actualizado.localeCompare(b.actualizado) || a.login.localeCompare(b.login));
}
