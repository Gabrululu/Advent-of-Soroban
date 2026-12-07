# Advent of Soroban · web

Calendario de adviento de 30 días para aprender Rust, Soroban y Stellar (TanStack Start + React 19 + Tailwind 4). Gestor de paquetes: **pnpm**.

## Contexto Stellar (léelo antes de tocar código on-chain)

- Guía oficial para agentes: https://skills.stellar.org (dApp: `/skills/dapp/SKILL.md`, contratos: `/skills/smart-contracts/SKILL.md`, datos/RPC: `/skills/data/SKILL.md`).
- Red por defecto: **testnet** (`src/lib/stellar.ts` es la única fuente de configuración: RPC, Horizon, passphrase, explorer). Usa las constantes `Networks.*` del SDK, nunca literales.
- SDK: `@stellar/stellar-sdk` v17 (ESM, Node ≥ 22.12). No instales `@stellar/stellar-base` por separado.
- Wallets: Stellar Wallets Kit **v2 desde JSR** (`@creit-tech/stellar-wallets-kit`, alias en `.npmrc`). Es un singleton que toca APIs del navegador: se carga con `import()` en el cliente (`src/lib/wallet.tsx`), nunca en SSR.
- Llamadas a contratos: `contract.Client.from(...)` (`src/lib/advent-contract.ts`). Lectura = simulación (`tx.result`), escritura = `tx.signAndSend()` con la firma de la wallet.
- Una transacción Soroban lleva exactamente una operación; no mezcles operaciones clásicas con la invocación.
- El registro on-chain solo aparece si `VITE_ADVENT_CONTRACT_ID` está definido.

## Retos y récord

- El contenido de los 30 retos está en `src/data/challenges.ts` (concepto, 3 rutas, pistas, criterio, entrega, recursos). Hilo: semana 1 Rust, semana 2 "Libro de visitas", semana 3 "La Chanchita" (colecta con tokens), semana 4 la dApp. Los snippets Soroban siguen soroban-sdk 28 (`#[contractevent]`, `env.register`, `register_stellar_asset_contract_v2`).
- Login con GitHub: `src/lib/github/` (OAuth App, sesión sellada con `useSession` de TanStack Start). Cada participante vincula hasta 5 repos públicos (`MAX_REPOS`, guardados en la sesión); se leen en paralelo (rama principal) y se unen sin duplicar sha. Las lecturas públicas (`ghPublico`) usan el token de la persona y, si GitHub lo rechaza (401, o 403 por restricciones OAuth de una organización), reintentan con `GITHUB_CLIENT_ID:GITHUB_CLIENT_SECRET` (Basic auth, permitido para datos públicos). Los fallos se registran con su código en los logs del Worker. Una puerta está completada si tiene un commit ese día (hora de Lima) en cualquiera de esos repos o si se marcó a mano (`completadasEfectivas`).
- Muro de la comunidad: opt-in desde `MuroOptIn` (Progreso). D1 con binding `MURO` (`src/lib/muro.server.ts`, tabla `muro` creada con `CREATE TABLE IF NOT EXISTS`; tipos mínimos en `src/cloudflare-env.d.ts`). Los días salen de `calcularRegistro` en `github.server.ts` (commits verificados), nunca del `localStorage`; `leerCommits` (Calendario y Progreso) los actualiza para quien ya está en el muro. Se guarda qué días tienen commit (`dias_lista`, JSON; la columna se añade sola a tablas viejas) para mostrar la actividad día a día y la tira de 30 días de cada persona. Niveles = `nivelGraduacion`.
- `VITE_FECHA_SIMULADA` solo para desarrollo; en producción va vacío.

## Decisiones

- El contenido de los retos vive solo en `src/data/challenges.ts`; el progreso local en `localStorage` (`src/lib/progress.ts`). El registro on-chain es opcional y complementario.
- La evaluación con IA es una ruta de servidor same-origin (`/api/evaluar`) que llama a la API de Claude con el SDK oficial `@anthropic-ai/sdk` (`src/lib/ai/claude.server.ts`: streaming, `output_config.format` con esquema JSON, `fallbacks: "default"` en modelos que lo admiten). Variables: `ANTHROPIC_API_KEY` (secreto), `AI_MODEL` (por defecto `claude-haiku-5-5`), `AI_EFFORT`. Es efímera y nunca marca progreso.
- Si Anthropic rechaza la clave (401/403) el servidor deja de llamar hasta reiniciarse, para evitar llamadas facturables repetidas.
- Despliegue: Cloudflare Workers con `@cloudflare/vite-plugin` y `wrangler.jsonc` (main `src/server.ts`, `nodejs_compat` para `process.env`). Sin nitro. `VITE_FECHA_SIMULADA` vive solo en `.env.development`.
- Los diálogos a pantalla completa usan un layout dedicado sin transformaciones de centrado.
