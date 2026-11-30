/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_STELLAR_NETWORK?: "testnet" | "mainnet";
  readonly VITE_STELLAR_RPC_URL?: string;
  readonly VITE_ADVENT_CONTRACT_ID?: string;
  readonly VITE_SITE_URL?: string;
  readonly VITE_FECHA_SIMULADA?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
