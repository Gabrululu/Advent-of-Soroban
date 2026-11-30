import { useSession } from "@tanstack/react-start/server";
import { agruparPorDia, normalizarRepo, rangoDiciembreUtc, type CommitResumen, type Perfil, type RegistroCommits } from "./commits";

/**
 * Login con GitHub (OAuth App) y lectura de commits del repo del participante.
 * El token vive solo en una cookie de sesión cifrada (HttpOnly); el cliente nunca lo ve.
 */

interface SesionGithub {
  token?: string;
  login?: string;
  nombre?: string;
  avatar?: string;
  repo?: string;
  oauthState?: string;
}


const GITHUB_API = "https://api.github.com";
const MAX_PAGINAS = 5; // 500 commits en diciembre es más que suficiente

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

  const repoPrevio = s.data.login === user.login ? s.data.repo : undefined;
  await s.clear();
  await s.update({
    token: tokenBody.access_token,
    login: user.login,
    ...(user.name ? { nombre: user.name } : {}),
    avatar: user.avatar_url,
    ...(repoPrevio ? { repo: repoPrevio } : {}),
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
  const p: Perfil = { login: s.data.login, nombre: s.data.nombre ?? null, avatar: s.data.avatar ?? "", repo: s.data.repo ?? null };
  return json({ perfil: p, configurado });
}

/** POST /api/github/repo { repo: "owner/name" } → valida que exista y sea público. */
export async function guardarRepo(request: Request) {
  if (!mismoOrigen(request)) return json({ message: "Solicitud no permitida." }, 403);
  const s = await sesion();
  if (!s.data.token) return json({ message: "Inicia sesión con GitHub." }, 401);
  const body = (await request.json().catch(() => ({}))) as { repo?: unknown };
  const repo = typeof body.repo === "string" ? normalizarRepo(body.repo) : null;
  if (!repo) return json({ message: "Escribe el repo como usuario/nombre-del-repo." }, 400);
  const res = await gh(s.data.token, `/repos/${repo}`);
  if (res.status === 404) return json({ message: "No encontramos ese repo. Debe existir y ser público." }, 404);
  if (!res.ok) return json({ message: "GitHub no respondió. Intenta de nuevo." }, 502);
  const info = (await res.json()) as { full_name: string; private: boolean };
  if (info.private) return json({ message: "El repo debe ser público para contar tus commits." }, 400);
  await s.update({ repo: info.full_name });
  return json({ repo: info.full_name });
}

/** GET /api/github/commits → commits del participante en su repo, agrupados por día del reto. */
export async function leerCommits() {
  const s = await sesion();
  if (!s.data.token || !s.data.login) return json({ message: "Inicia sesión con GitHub." }, 401);
  if (!s.data.repo) return json({ message: "Elige tu repo del reto." }, 409);
  const { since, until } = rangoDiciembreUtc();
  const commits: CommitResumen[] = [];
  let truncado = false;
  for (let page = 1; page <= MAX_PAGINAS; page++) {
    const q = new URLSearchParams({ author: s.data.login, since, until, per_page: "100", page: String(page) });
    const res = await gh(s.data.token, `/repos/${s.data.repo}/commits?${q}`);
    if (res.status === 409) break; // repo vacío
    if (res.status === 401) { await s.clear(); return json({ message: "Tu sesión de GitHub expiró. Vuelve a entrar." }, 401); }
    if (res.status === 403 || res.status === 429) return json({ message: "GitHub limitó las consultas. Intenta en unos minutos." }, 429);
    if (!res.ok) return json({ message: "No pudimos leer los commits del repo." }, 502);
    const items = (await res.json()) as { sha: string; html_url: string; commit: { message: string; author: { date: string } | null; committer: { date: string } | null } }[];
    for (const it of items) {
      // La fecha de autor es la del momento en que escribiste el commit (no la del push).
      const fecha = it.commit.author?.date ?? it.commit.committer?.date;
      if (fecha) commits.push({ sha: it.sha, mensaje: it.commit.message.split("\n")[0]!.slice(0, 140), url: it.html_url, fecha });
    }
    if (items.length < 100) break;
    if (page === MAX_PAGINAS) truncado = true;
  }
  const registro: RegistroCommits = { repo: s.data.repo, repoUrl: `https://github.com/${s.data.repo}`, dias: agruparPorDia(commits), truncado };
  return json(registro);
}
