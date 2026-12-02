import { env, type D1Database } from "cloudflare:workers";
import { conNivel, ordenarMuro, type EntradaMuro } from "./muro";

/**
 * Muro de la comunidad en D1. Solo aparece quien lo pide (opt-in) y sus días salen de sus
 * commits en GitHub, leídos por el servidor; el progreso del navegador nunca cuenta aquí.
 */

let tablaLista: Promise<unknown> | null = null;

async function db(): Promise<D1Database | null> {
  const d = env.MURO;
  if (!d) return null;
  // La tabla se crea sola la primera vez: no hace falta correr migraciones al desplegar.
  tablaLista ??= d
    .prepare("CREATE TABLE IF NOT EXISTS muro (login TEXT PRIMARY KEY, nombre TEXT, avatar TEXT NOT NULL, dias INTEGER NOT NULL, actualizado TEXT NOT NULL)")
    .run()
    .catch((error: unknown) => { tablaLista = null; throw error; });
  await tablaLista;
  return d;
}

export const muroDisponible = () => Boolean(env.MURO);

interface Fila { login: string; nombre: string | null; avatar: string; dias: number; actualizado: string }

export async function listarMuro(): Promise<EntradaMuro[]> {
  const d = await db();
  if (!d) return [];
  const { results } = await d.prepare("SELECT login, nombre, avatar, dias, actualizado FROM muro ORDER BY dias DESC LIMIT 500").all<Fila>();
  return ordenarMuro(results.map(conNivel));
}

export async function estaEnMuro(login: string): Promise<boolean> {
  const d = await db();
  if (!d) return false;
  return Boolean(await d.prepare("SELECT 1 AS si FROM muro WHERE login = ?").bind(login).first());
}

export async function publicarEnMuro(e: { login: string; nombre: string | null; avatar: string; dias: number }) {
  const d = await db();
  if (!d) return;
  await d
    .prepare(
      "INSERT INTO muro (login, nombre, avatar, dias, actualizado) VALUES (?, ?, ?, ?, ?) " +
        "ON CONFLICT(login) DO UPDATE SET nombre = excluded.nombre, avatar = excluded.avatar, dias = excluded.dias, " +
        "actualizado = CASE WHEN muro.dias = excluded.dias THEN muro.actualizado ELSE excluded.actualizado END",
    )
    .bind(e.login, e.nombre, e.avatar, e.dias, new Date().toISOString())
    .run();
}

/** Recalcula los días de quien ya está en el muro (no añade a nadie). */
export async function actualizarDiasMuro(login: string, dias: number) {
  const d = await db();
  if (!d) return;
  await d.prepare("UPDATE muro SET dias = ?, actualizado = ? WHERE login = ? AND dias <> ?").bind(dias, new Date().toISOString(), login, dias).run();
}

export async function quitarDelMuro(login: string) {
  const d = await db();
  if (!d) return;
  await d.prepare("DELETE FROM muro WHERE login = ?").bind(login).run();
}
