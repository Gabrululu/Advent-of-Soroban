# Advent of Soroban

Calendario de adviento de 30 días para aprender Rust, Soroban y Stellar — diciembre 2026.

| Carpeta | Qué hay |
| --- | --- |
| [`web/`](web/) | Frontend (TanStack Start + React, pnpm). Calendario, progreso, evaluación con IA y conexión de wallets Stellar. |
| [`contracts/`](contracts/) | Workspace Soroban (Rust). Contrato `advent` que registra on-chain las puertas completadas por cada participante. |

## Inicio rápido

```sh
# Frontend
cd web && pnpm install && pnpm dev

# Contrato
cd contracts && cargo test && stellar contract build
```

## Desplegar el contrato en testnet

```sh
cd contracts
stellar keys generate advent-admin --network testnet --fund
stellar contract deploy \
  --wasm target/wasm32v1-none/release/advent.wasm \
  --source-account advent-admin --network testnet --alias advent
```

Copia el ID (`C...`) a `web/.env` como `VITE_ADVENT_CONTRACT_ID` y reinicia `pnpm dev`.

## Contexto Stellar para agentes

Guía oficial: <https://skills.stellar.org>. Cada subcarpeta tiene su `AGENTS.md`.

## Despliegue actual (testnet)

- Contrato `advent`: [`CADP7WGDJTGODO6ECFZHEI3EJGNGLG76BGY4AFIZEC6UVDQ7KR524KKE`](https://stellar.expert/explorer/testnet/contract/CADP7WGDJTGODO6ECFZHEI3EJGNGLG76BGY4AFIZEC6UVDQ7KR524KKE) (alias CLI `advent`)
- Cuenta de despliegue: identidad CLI `advent-admin`
