import { useSession } from "@tanstack/react-start/server";
import { actualizarDiasMuro, estaEnMuro, listarMuro, muroDisponible, publicarEnMuro, quitarDelMuro } from "../muro.server";
import type { MuroRespuesta } from "../muro";
import { MAX_REPOS, agregarRepo, agruparPorDia, normalizarRepo, quitarRepo, rangoDiciembreUtc, unirCommits, type CommitResumen, type Perfil, type RegistroCommits } from "./commits";

/**
 * Login con GitHub (OAuth App) y lectura de commits de los repos del participante (hasta MAX_REPOS).
 * El token vive solo en una cookie de sesión cifrada (HttpOnly); el cliente nunca lo ve.
 */

interface SesionGithub {
  token?: string;
  login?: string;
  nombre?: string;
  avatar?: string;
  repos?: string[];
  /** Formato anterior (un solo repo); se lee como `repos: [repo]`. */
  repo?: string | undefined;
  oauthState?: string;
}

const reposDe = (data: SesionGithub) => data.repos ?? (data.repo ? [data.repo] : []);


const GITHUB_API = "https://api.github.com";
const MAX_PAGINAS = 5; // 500 commits por repo en diciembre es más que suficiente

function sessionConfig() {
  const password = process.env["SESSION_SECRET"];
  if (!password || password.length < 32) throw new Error("SESSION_SECRET debe tener al menos 32 caracteres.");
  return {
    name: "aos_github",
    password,
    maxAge: 60 * 60 * 24 * 45,
    sessionHeader: false as const,
    cookie: { httpOnly: true, sameSite: "lax" as const, secure: process.env["NODE_ENV"] === "production", path: "/" },
  };
}

const sesion = () => useSession<SesionGithub>(sessionConfig());

function oauthConfig(request: Request) {
  const clientId = process.env["GITHUB_CLIENT_ID"];
  const clientSecret = process.env["GITHUB_CLIENT_SECRET"];
  if (!clientId || !clientSecret) return null;
  const redirectUri = process.env["GITHUB_REDIRECT_URI"] || `${new URL(request.url).origin}/api/auth/github/callback`;
  return { clientId, clientSecret, redirectUri };
}

/** Redirección con headers mutables (Response.redirect los congela y Start no podría añadir la cookie). */
const redirigir = (url: string) => new Response(null, { status: 302, headers: { Location: url, "Cache-Control": "no-store" } });

const json = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store" } });

const mismoOrigen = (request: Request) => request.headers.get("origin") === new URL(request.url).origin;

async function gh(token: string, path: string) {
  return fetch(`${GITHUB_API}${path}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "advent-of-soroban",
    },
  });
}

/** GitHub limitó las consultas (primaria o secundaria): 429, o 403 sin cupo o con retry-after. */
const limitado = (res: Response) =>
  res.status === 429 || (res.status === 403 && (res.headers.get("x-ratelimit-remaining") === "0" || res.headers.has("retry-after")));

/**
 * Lectura de datos públicos (repos y commits). Primero con el token de la persona; si GitHub lo
 * rechaza (401 token revocado, 403 por restricciones de OAuth de una organización), reintenta con
 * las credenciales de la OAuth App, que GitHub permite para datos públicos (5.000 consultas/hora).
 */
async function ghPublico(token: string, path: string) {
  const res = await gh(token, path);
  if ((res.status !== 401 && res.status !== 403) || limitado(res)) return res;
  const clientId = process.env["GITHUB_CLIENT_ID"];
  const clientSecret = process.env["GITHUB_CLIENT_SECRET"];
  if (!clientId || !clientSecret) return res;
  console.warn("github", res.status, path, "→ reintento con credenciales de la app");
  return fetch(`${GITHUB_API}${path}`, {
    headers: {
      Authorization: `Basic ${btoa(`${clientId}:${clientSecret}`)}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "advent-of-soroban",
    },
  });
}

/** Deja en los logs del Worker qué respondió GitHub, para poder diagnosticar. */
async function registrarFallo(res: Response, contexto: string) {
  const cuerpo = (await res.clone().json().catch(() => ({}))) as { message?: string };
  console.error("github", contexto, res.status, cuerpo.message ?? "");
}

/** GET /api/auth/github → redirige a GitHub. */
export async function iniciarLogin(request: Request) {
  const cfg = oauthConfig(request);
  if (!cfg) return json({ message: "Falta configurar GITHUB_CLIENT_ID y GITHUB_CLIENT_SECRET." }, 503);
  const state = crypto.randomUUID();
  const s = await sesion();
  await s.update({ oauthState: state });
  const url = new URL("https://github.com/login/oauth/authorize");
  url.searchParams.set("client_id", cfg.clientId);
  url.searchParams.set("redirect_uri", cfg.redirectUri);
  // Sin scopes de repo: solo leemos datos públicos (perfil y commits de repos públicos).
  url.searchParams.set("scope", "read:user");
  url.searchParams.set("state", state);
  url.searchParams.set("allow_signup", "true");
  return redirigir(url.toString());
}

/** GET /api/auth/github/callback → canjea el code por un token y guarda el perfil. */
export async function completarLogin(request: Request) {
  const cfg = oauthConfig(request);
  const volver = (q: string) => redirigir(new URL(`/progreso${q}`, request.url).toString());
  if (!cfg) return volver("?github=no-configurado");
  const params = new URL(request.url).searchParams;
  const code = params.get("code");
  const state = params.get("state");
  const s = await sesion();
  if (!code || !state || state !== s.data.oauthState) return volver("?github=error");

  const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({ client_id: cfg.clientId, client_secret: cfg.clientSecret, code, redirect_uri: cfg.redirectUri }),
  });
  const tokenBody = (await tokenRes.json().catch(() => ({}))) as { access_token?: string };
  if (!tokenRes.ok || !tokenBody.access_token) return volver("?github=error");

  const userRes = await gh(tokenBody.access_token, "/user");
  if (!userRes.ok) return volver("?github=error");
  const user = (await userRes.json()) as { login: string; name: string | null; avatar_url: string };

  const reposPrevios = s.data.login === user.login ? reposDe(s.data) : [];
  await s.clear();
  await s.update({
    token: tokenBody.access_token,
    login: user.login,
    ...(user.name ? { nombre: user.name } : {}),
    avatar: user.avatar_url,
    ...(reposPrevios.length ? { repos: reposPrevios } : {}),
  });
  return volver("?github=ok");
}

/** POST /api/auth/logout */
export async function cerrarSesion(request: Request) {
  if (!mismoOrigen(request)) return json({ message: "Solicitud no permitida." }, 403);
  const s = await sesion();
  await s.clear();
  return json({ ok: true });
}

/** GET /api/github/me */
export async function perfil(): Promise<Response> {
  if (!process.env["SESSION_SECRET"]) return json({ perfil: null, configurado: false });
  const s = await sesion();
  const configurado = Boolean(process.env["GITHUB_CLIENT_ID"] && process.env["GITHUB_CLIENT_SECRET"]);
  if (!s.data.token || !s.data.login) return json({ perfil: null, configurado });
  const p: Perfil = { login: s.data.login, nombre: s.data.nombre ?? null, avatar: s.data.avatar ?? "", repos: reposDe(s.data) };
  return json({ perfil: p, configurado });
}

/** POST /api/github/repo { repo: "owner/name" } → valida que exista y sea público, y lo añade (máximo MAX_REPOS). */
export async function guardarRepo(request: Request) {
  if (!mismoOrigen(request)) return json({ message: "Solicitud no permitida." }, 403);
  const s = await sesion();
  if (!s.data.token) return json({ message: "Inicia sesión con GitHub." }, 401);
  const body = (await request.json().catch(() => ({}))) as { repo?: unknown };
  const repo = typeof body.repo === "string" ? normalizarRepo(body.repo) : null;
  if (!repo) return json({ message: "Escribe el repo como usuario/nombre-del-repo." }, 400);
  const actuales = reposDe(s.data);
  if (!agregarRepo(actuales, repo)) return json({ message: `Puedes vincular hasta ${MAX_REPOS} repos. Quita uno para añadir otro.` }, 400);
  const res = await ghPublico(s.data.token, `/repos/${repo}`);
  if (res.status === 404) return json({ message: "No encontramos ese repo. Revisa que el nombre esté bien escrito (usuario/repo) y que sea público." }, 404);
  if (limitado(res)) return json({ message: "GitHub limitó las consultas. Intenta en unos minutos." }, 429);
  if (res.status === 451) return json({ message: "GitHub bloqueó el acceso a ese repo." }, 400);
  if (!res.ok) {
    await registrarFallo(res, `repo ${repo}`);
    if (res.status === 401) { await s.clear(); return json({ message: "Tu sesión de GitHub expiró. Sal y vuelve a entrar con GitHub." }, 401); }
    return json({ message: `GitHub no respondió (código ${res.status}). Intenta de nuevo en un momento.` }, 502);
  }
  const info = (await res.json()) as { full_name: string; private: boolean };
  if (info.private) return json({ message: "El repo debe ser público para contar tus commits." }, 400);
  const repos = agregarRepo(actuales, info.full_name) ?? actuales;
  await s.update({ repos, repo: undefined });
  return json({ repos });
}

/** DELETE /api/github/repo { repo: "owner/name" } → deja de contar ese repo. */
export async function quitarRepoDeSesion(request: Request) {
  if (!mismoOrigen(request)) return json({ message: "Solicitud no permitida." }, 403);
  const s = await sesion();
  if (!s.data.token) return json({ message: "Inicia sesión con GitHub." }, 401);
  const body = (await request.json().catch(() => ({}))) as { repo?: unknown };
  if (typeof body.repo !== "string") return json({ message: "Indica qué repo quitar." }, 400);
  const repos = quitarRepo(reposDe(s.data), body.repo);
  await s.update({ repos, repo: undefined });
  return json({ repos });
}

type LecturaRepo =
  | { ok: true; commits: CommitResumen[]; truncado: boolean }
  | { ok: false; status: number; mensaje: string };

/** Commits del autor en la rama principal de un repo durante diciembre (hora de Lima). */
async function commitsDeRepo(token: string, login: string, repo: string): Promise<LecturaRepo> {
  const { since, until } = rangoDiciembreUtc();
  const commits: CommitResumen[] = [];
  for (let page = 1; page <= MAX_PAGINAS; page++) {
    const q = new URLSearchParams({ author: login, since, until, per_page: "100", page: String(page) });
    const res = await ghPublico(token, `/repos/${repo}/commits?${q}`);
    if (res.status === 409) break; // repo vacío
    if (!res.ok) {
      if (limitado(res)) return { ok: false, status: 429, mensaje: "GitHub limitó las consultas. Intenta en unos minutos." };
      if (res.status === 404) return { ok: false, status: 404, mensaje: "Ya no existe o dejó de ser público." };
      await registrarFallo(res, `commits ${repo}`);
      if (res.status === 401) return { ok: false, status: 401, mensaje: "Tu sesión de GitHub expiró. Vuelve a entrar." };
      return { ok: false, status: 502, mensaje: `No pudimos leer sus commits (código ${res.status}).` };
    }
    const items = (await res.json()) as { sha: string; html_url: string; commit: { message: string; author: { date: string } | null; committer: { date: string } | null } }[];
    for (const it of items) {
      // La fecha de autor es la del momento en que escribiste el commit (no la del push).
      const fecha = it.commit.author?.date ?? it.commit.committer?.date;
      if (fecha) commits.push({ repo, sha: it.sha, mensaje: it.commit.message.split("\n")[0]!.slice(0, 140), url: it.html_url, fecha });
    }
    if (items.length < 100) return { ok: true, commits, truncado: false };
  }
  return { ok: true, commits, truncado: commits.length >= MAX_PAGINAS * 100 };
}

/** Commits del participante en todos sus repos, o la respuesta de error que corresponde. */
async function calcularRegistro(s: Awaited<ReturnType<typeof sesion>>): Promise<RegistroCommits | Response> {
  if (!s.data.token || !s.data.login) return json({ message: "Inicia sesión con GitHub." }, 401);
  const repos = reposDe(s.data);
  if (!repos.length) return json({ message: "Elige tu repo del reto." }, 409);
  const { token, login } = s.data;
  const lecturas = await Promise.all(repos.map((repo) => commitsDeRepo(token, login, repo)));
  if (lecturas.some((l) => !l.ok && l.status === 401)) { await s.clear(); return json({ message: "Tu sesión de GitHub expiró. Vuelve a entrar." }, 401); }
  if (lecturas.every((l) => !l.ok)) {
    const limitado = lecturas.some((l) => !l.ok && l.status === 429);
    return json({ message: limitado ? "GitHub limitó las consultas. Intenta en unos minutos." : "No pudimos leer los commits de tus repos." }, limitado ? 429 : 502);
  }
  return {
    repos,
    dias: agruparPorDia(unirCommits(lecturas.flatMap((l) => (l.ok ? [l.commits] : [])))),
    truncado: lecturas.some((l) => l.ok && l.truncado),
    errores: lecturas.flatMap((l, i) => (l.ok ? [] : [{ repo: repos[i]!, mensaje: l.mensaje }])),
  };
}

/** Días del reto con al menos un commit. */
const diasConCommit = (r: RegistroCommits) =>
  Object.entries(r.dias).filter(([, lista]) => lista.length > 0).map(([dia]) => Number(dia));

/** GET /api/github/commits → commits del participante en todos sus repos, agrupados por día del reto. */
export async function leerCommits() {
  const s = await sesion();
  const registro = await calcularRegistro(s);
  if (registro instanceof Response) return registro;
  // Si la persona está en el muro, sus días se recalculan cada vez que entra a la app.
  if (s.data.login) await actualizarDiasMuro(s.data.login, diasConCommit(registro)).catch((e: unknown) => console.error("muro", e));
  return json(registro);
}

/** GET /api/muro → muro público. */
export async function verMuro(): Promise<Response> {
  if (!muroDisponible()) return json({ disponible: false, entradas: [] } satisfies MuroRespuesta);
  try {
    return json({ disponible: true, entradas: await listarMuro() } satisfies MuroRespuesta);
  } catch (error) {
    console.error("muro", error);
    return json({ message: "No pudimos cargar el muro." }, 502);
  }
}

/** GET /api/muro/yo → si la persona con sesión aparece en el muro. */
export async function miMuro(): Promise<Response> {
  if (!muroDisponible() || !process.env["SESSION_SECRET"]) return json({ disponible: false, publicado: false });
  const s = await sesion();
  if (!s.data.login) return json({ disponible: true, publicado: false });
  return json({ disponible: true, publicado: await estaEnMuro(s.data.login) });
}

/** POST /api/muro → aparece en el muro con los días verificados en GitHub. */
export async function unirseAlMuro(request: Request): Promise<Response> {
  if (!mismoOrigen(request)) return json({ message: "Solicitud no permitida." }, 403);
  if (!muroDisponible()) return json({ message: "El muro aún no está disponible en este servidor." }, 503);
  const s = await sesion();
  const registro = await calcularRegistro(s);
  if (registro instanceof Response) return registro;
  const diasCommit = diasConCommit(registro);
  await publicarEnMuro({ login: s.data.login!, nombre: s.data.nombre ?? null, avatar: s.data.avatar ?? "", diasCommit });
  return json({ publicado: true, dias: diasCommit.length });
}

/** DELETE /api/muro → deja de aparecer en el muro. */
export async function salirDelMuro(request: Request): Promise<Response> {
  if (!mismoOrigen(request)) return json({ message: "Solicitud no permitida." }, 403);
  const s = await sesion();
  if (!s.data.login) return json({ message: "Inicia sesión con GitHub." }, 401);
  await quitarDelMuro(s.data.login);
  return json({ publicado: false });
}
