# Advent of Soroban · web

30 puertas, 30 días de Rust, Stellar y Smart Contracts (diciembre 2026).

## Requisitos

- Node.js ≥ 22.12 y pnpm 10
- Opcional: una wallet Stellar (Freighter, xBull, Lobstr, Albedo…) en testnet

## Desarrollo

```sh
pnpm install
cp .env.example .env   # y completa lo que necesites
pnpm dev               # http://localhost:3000
```

Otros scripts: `pnpm build`, `pnpm preview`, `pnpm test`, `pnpm typecheck`, `pnpm lint`.

## Stellar

- Configuración de red: `src/lib/stellar.ts` (testnet por defecto).
- Conexión de wallets: `src/lib/wallet.tsx` con Stellar Wallets Kit v2 (JSR).
- Contrato `advent`: `src/lib/advent-contract.ts`. Para activarlo, despliega `../contracts` y pon el ID en `VITE_ADVENT_CONTRACT_ID`.

## Login con GitHub (récord de commits)

Lo que mide el reto es **un commit por día** en los repos públicos del participante (hasta 5). Al entrar con GitHub, la app lee los commits del autor en la rama principal de cada repo durante diciembre (hora de Lima, UTC−5) y marca la puerta de cada día con commit en cualquiera de ellos. Un mismo commit (por ejemplo, en un fork) cuenta una sola vez.

1. Crea una OAuth App en https://github.com/settings/developers con callback `http://localhost:3005/api/auth/github/callback` (y otra URL para producción).
2. Completa `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` y `SESSION_SECRET` (≥ 32 caracteres) en `.env`.

Scope pedido: `read:user` (solo datos públicos). El token vive en una cookie cifrada HttpOnly; el navegador nunca lo ve. Los repos deben ser públicos.

## Muro de la comunidad

`/comunidad` muestra a quienes eligieron aparecer (botón «Aparecer en el muro» en Progreso, tras entrar con GitHub y vincular un repo). Se ve el usuario de GitHub, su avatar, el nivel (🥉 8, 🥈 16, 🥇 24 días) y los días con commit, leídos por el servidor desde GitHub; el progreso marcado a mano no cuenta. Los días se recalculan cada vez que la persona abre la app, y puede salir cuando quiera.

Los datos viven en Cloudflare D1 (binding `MURO` en `wrangler.jsonc`). La tabla se crea sola en el primer uso. Para producción, crea la base una vez y pega su `database_id` en `wrangler.jsonc`:

```sh
pnpm exec wrangler d1 create advent-of-soroban-muro
```

En `pnpm dev` se usa una base local (`.wrangler/state`), sin configurar nada. Sin el binding, el muro aparece vacío y el botón no se muestra.

## Evaluación con IA

`/api/evaluar` envía el código del participante a la API de Claude (`@anthropic-ai/sdk`, streaming con salida estructurada) y muestra la evaluación mientras llega. Configura `ANTHROPIC_API_KEY` (créala en https://platform.claude.com/settings/keys). Opcionales: `AI_MODEL` (por defecto `claude-haiku-5-5`) y `AI_EFFORT` (`low`…`max`, por defecto `medium`). Sin clave, el resto de la app funciona igual.

## Despliegue en Cloudflare Workers

La app corre en Workers con `@cloudflare/vite-plugin` (SSR en workerd también en `pnpm dev` y `pnpm preview`). Configuración: [`wrangler.jsonc`](wrangler.jsonc).

### Con Workers Builds (Git conectado en el dashboard)

El código vive en `web/`, no en la raíz del repo. En **Workers → advent-of-soroban → Settings → Build**:

| Campo | Valor |
| --- | --- |
| Root directory | `web` |
| Build command | `pnpm run build` |
| Deploy command | `npx wrangler deploy` |
| Build variables | `VITE_STELLAR_NETWORK=testnet`, `VITE_ADVENT_CONTRACT_ID=…`, `VITE_SITE_URL=https://…` |

Los secretos de runtime van en **Settings → Variables and Secrets** (tipo Secret). El nombre del Worker debe coincidir con `name` en `wrangler.jsonc`.

### Desde tu máquina

1. **Inicia sesión** en Cloudflare: `pnpm exec wrangler login` (o define `CLOUDFLARE_API_TOKEN` en CI).
2. **Variables de build (`VITE_*`)**: se incrustan al compilar, así que deben estar en `.env` (o en el entorno de CI) antes de `pnpm run deploy`:
   - `VITE_ADVENT_CONTRACT_ID`, `VITE_STELLAR_NETWORK=testnet`
   - `VITE_SITE_URL=https://<tu-dominio>` (para que `og:image` sea absoluta)
   - `VITE_FECHA_SIMULADA` **no** debe ir en producción (está en `.env.development`, que solo usa `pnpm dev`).
3. **GitHub OAuth**: una OAuth App solo admite una URL de callback, así que crea una para producción con `https://<tu-dominio>/api/auth/github/callback`.
4. **Secretos** (se piden uno a uno, nunca en la línea de comandos):
   ```sh
   pnpm exec wrangler secret put SESSION_SECRET
   pnpm exec wrangler secret put GITHUB_CLIENT_ID
   pnpm exec wrangler secret put GITHUB_CLIENT_SECRET
   pnpm exec wrangler secret put ANTHROPIC_API_KEY   # opcional
   ```
   Sin ellos el sitio funciona, pero el login con GitHub y la evaluación con IA responden 503. El primer `secret put` crea el Worker si aún no existe.
5. **Desplegar**: `pnpm run deploy` (no `pnpm deploy`, que es otro comando de pnpm). Antes puedes probar el build con `pnpm preview` o `pnpm exec wrangler deploy --dry-run`.

En local, `pnpm dev` y `pnpm preview` leen los secretos de `.env` (no subas ese archivo).

## Stack

TanStack Start (Cloudflare Workers) · React 19 · TypeScript · Tailwind CSS 4 · shadcn/ui · @stellar/stellar-sdk · Stellar Wallets Kit
