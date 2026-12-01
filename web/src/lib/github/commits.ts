import { ANIO, MES_DICIEMBRE } from "@/data/challenges";

/** Zona horaria del reto: Lima (UTC−5, sin horario de verano). */
export const OFFSET_LIMA_HORAS = -5;

export interface CommitResumen {
  /** Repo `owner/name` donde está el commit. */
  repo: string;
  sha: string;
  mensaje: string;
  url: string;
  fecha: string; // ISO UTC
}

/** Commits del participante agrupados por día de diciembre (1–30). */
export type CommitsPorDia = Record<number, CommitResumen[]>;

export interface Perfil {
  login: string;
  nombre: string | null;
  avatar: string;
  /** Repos públicos vinculados (máximo MAX_REPOS). */
  repos: string[];
}

export interface RegistroCommits {
  repos: string[];
  dias: CommitsPorDia;
  /** true si en algún repo GitHub devolvió más páginas de las que leímos. */
  truncado: boolean;
  /** Repos que no se pudieron leer (borrados, privados, vacíos con error…). */
  errores: { repo: string; mensaje: string }[];
}

/** Máximo de repos que un participante puede vincular. */
export const MAX_REPOS = 5;

const mismoRepo = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/** Añade un repo a la lista (sin duplicados, sin distinguir mayúsculas). Devuelve null si ya hay MAX_REPOS. */
export function agregarRepo(repos: string[], nuevo: string): string[] | null {
  if (repos.some((r) => mismoRepo(r, nuevo))) return repos;
  if (repos.length >= MAX_REPOS) return null;
  return [...repos, nuevo];
}

export function quitarRepo(repos: string[], repo: string): string[] {
  return repos.filter((r) => !mismoRepo(r, repo));
}

/** Une los commits de varios repos; un mismo commit (sha) en un fork cuenta una sola vez. */
export function unirCommits(listas: CommitResumen[][]): CommitResumen[] {
  const vistos = new Set<string>();
  const out: CommitResumen[] = [];
  for (const c of listas.flat()) {
    if (vistos.has(c.sha)) continue;
    vistos.add(c.sha);
    out.push(c);
  }
  return out.sort((a, b) => a.fecha.localeCompare(b.fecha));
}

const REPO_RE = /^[A-Za-z0-9-]{1,39}\/[A-Za-z0-9._-]{1,100}$/;

/** Acepta `owner/repo` o una URL de GitHub y devuelve `owner/repo`, o null si no es válido. */
export function normalizarRepo(input: string): string | null {
  const limpio = input
    .trim()
    .replace(/^https?:\/\/(www\.)?github\.com\//i, "")
    .replace(/\.git$/i, "")
    .replace(/\/+$/, "");
  return REPO_RE.test(limpio) ? limpio : null;
}

/** Rango [inicio, fin) de diciembre en hora de Lima, expresado en UTC ISO. */
export function rangoDiciembreUtc() {
  const desde = new Date(Date.UTC(ANIO, MES_DICIEMBRE, 1, -OFFSET_LIMA_HORAS));
  const hasta = new Date(Date.UTC(ANIO, MES_DICIEMBRE, 31, -OFFSET_LIMA_HORAS));
  return { since: desde.toISOString(), until: hasta.toISOString() };
}

/** Día de diciembre (1–30) en hora de Lima para una fecha UTC, o null si cae fuera del reto. */
export function diaDelReto(fechaIso: string): number | null {
  const t = new Date(fechaIso).getTime();
  if (Number.isNaN(t)) return null;
  const lima = new Date(t + OFFSET_LIMA_HORAS * 3600_000);
  if (lima.getUTCFullYear() !== ANIO || lima.getUTCMonth() !== MES_DICIEMBRE) return null;
  const dia = lima.getUTCDate();
  return dia >= 1 && dia <= 30 ? dia : null;
}

export function agruparPorDia(commits: CommitResumen[]): CommitsPorDia {
  const out: CommitsPorDia = {};
  for (const c of commits) {
    const dia = diaDelReto(c.fecha);
    if (dia === null) continue;
    (out[dia] ??= []).push(c);
  }
  return out;
}

/** Racha de días seguidos con commit hasta `actual` (el día de hoy aún no rompe la racha). */
export function rachaCommits(dias: CommitsPorDia, actual: number) {
  let mejor = 0, run = 0;
  for (let d = 1; d <= Math.min(30, actual); d++) {
    if (dias[d]?.length) { run++; mejor = Math.max(mejor, run); } else if (d < actual) run = 0;
  }
  let racha = 0;
  for (let d = actual; d >= 1; d--) {
    if (dias[d]?.length) racha++;
    else if (d === actual) continue;
    else break;
  }
  return { racha, mejor };
}
