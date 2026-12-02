import { env, type D1Database } from "cloudflare:workers";
import { conNivel, normalizarDias, ordenarMuro, type EntradaMuro } from "./muro";

/**
 * Muro de la comunidad en D1. Solo aparece quien lo pide (opt-in) y sus días salen de sus
 * commits en GitHub, leídos por el servidor; el progreso del navegador nunca cuenta aquí.
 */

let tablaLista: Promise<unknown> | null = null;

async function prepararTabla(d: D1Database) {
  await d
    .prepare("CREATE TABLE IF NOT EXISTS muro (login TEXT PRIMARY KEY, nombre TEXT, avatar TEXT NOT NULL, dias INTEGER NOT NULL, dias_lista TEXT NOT NULL DEFAULT '[]', actualizado TEXT NOT NULL)")
    .run();
  // Las tablas creadas antes de guardar el detalle por día no tienen `dias_lista`.
  const { results } = await d.prepare("PRAGMA table_info(muro)").all<{ name: string }>();
  if (!results.some((c) => c.name === "dias_lista")) {
    await d.prepare("ALTER TABLE muro ADD COLUMN dias_lista TEXT NOT NULL DEFAULT '[]'").run();
  }
}

async function db(): Promise<D1Database | null> {
  const d = env.MURO;
  if (!d) return null;
  // La tabla se crea sola la primera vez: no hace falta correr migraciones al desplegar.
  tablaLista ??= prepararTabla(d).catch((error: unknown) => { tablaLista = null; throw error; });
  await tablaLista;
  return d;
}

export const muroDisponible = () => Boolean(env.MURO);

interface Fila { login: string; nombre: string | null; avatar: string; dias_lista: string; actualizado: string }

function leerDias(texto: string): number[] {
  try { return normalizarDias(JSON.parse(texto)); } catch { return []; }
}

export async function listarMuro(): Promise<EntradaMuro[]> {
  const d = await db();
  if (!d) return [];
  const { results } = await d.prepare("SELECT login, nombre, avatar, dias_lista, actualizado FROM muro ORDER BY dias DESC LIMIT 500").all<Fila>();
  return ordenarMuro(results.map((f) => conNivel({ login: f.login, nombre: f.nombre, avatar: f.avatar, diasCommit: leerDias(f.dias_lista), actualizado: f.actualizado })));
}

export async function estaEnMuro(login: string): Promise<boolean> {
  const d = await db();
  if (!d) return false;
  return Boolean(await d.prepare("SELECT 1 AS si FROM muro WHERE login = ?").bind(login).first());
}

export async function publicarEnMuro(e: { login: string; nombre: string | null; avatar: string; diasCommit: number[] }) {
  const d = await db();
  if (!d) return;
  const dias = normalizarDias(e.diasCommit);
  await d
    .prepare(
      "INSERT INTO muro (login, nombre, avatar, dias, dias_lista, actualizado) VALUES (?, ?, ?, ?, ?, ?) " +
        "ON CONFLICT(login) DO UPDATE SET nombre = excluded.nombre, avatar = excluded.avatar, dias = excluded.dias, dias_lista = excluded.dias_lista, " +
        "actualizado = CASE WHEN muro.dias = excluded.dias THEN muro.actualizado ELSE excluded.actualizado END",
    )
    .bind(e.login, e.nombre, e.avatar, dias.length, JSON.stringify(dias), new Date().toISOString())
    .run();
}

/** Recalcula los días de quien ya está en el muro (no añade a nadie). */
export async function actualizarDiasMuro(login: string, diasCommit: number[]) {
  const d = await db();
  if (!d) return;
  const dias = normalizarDias(diasCommit);
  const lista = JSON.stringify(dias);
  // `actualizado` solo cambia si cambia la cifra: así el desempate premia a quien llegó antes.
  await d
    .prepare(
      "UPDATE muro SET dias_lista = ?1, actualizado = CASE WHEN dias = ?2 THEN actualizado ELSE ?3 END, dias = ?2 " +
        "WHERE login = ?4 AND dias_lista <> ?1",
    )
    .bind(lista, dias.length, new Date().toISOString(), login)
    .run();
}

export async function quitarDelMuro(login: string) {
  const d = await db();
  if (!d) return;
  await d.prepare("DELETE FROM muro WHERE login = ?").bind(login).run();
}
