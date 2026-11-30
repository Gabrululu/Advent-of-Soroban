import { Networks, rpc } from "@stellar/stellar-sdk";

/**
 * Configuración única de red Stellar para la app.
 * Por defecto todo apunta a testnet; mainnet exige un RPC propio (VITE_STELLAR_RPC_URL).
 */
export type StellarNetwork = "testnet" | "mainnet";

const network: StellarNetwork = import.meta.env.VITE_STELLAR_NETWORK === "mainnet" ? "mainnet" : "testnet";

const DEFAULTS = {
  testnet: {
    rpcUrl: "https://soroban-testnet.stellar.org",
    horizonUrl: "https://horizon-testnet.stellar.org",
    passphrase: Networks.TESTNET,
    friendbotUrl: "https://friendbot.stellar.org",
    explorer: "https://stellar.expert/explorer/testnet",
  },
  mainnet: {
    rpcUrl: "",
    horizonUrl: "https://horizon.stellar.org",
    passphrase: Networks.PUBLIC,
    friendbotUrl: null,
    explorer: "https://stellar.expert/explorer/public",
  },
} as const;

const base = DEFAULTS[network];

export const stellarConfig = {
  network,
  rpcUrl: import.meta.env.VITE_STELLAR_RPC_URL || base.rpcUrl,
  horizonUrl: base.horizonUrl,
  networkPassphrase: base.passphrase,
  friendbotUrl: base.friendbotUrl,
  explorer: base.explorer,
  /** Contrato `advent` desplegado (ver ../contracts). Vacío = registro on-chain desactivado. */
  adventContractId: import.meta.env.VITE_ADVENT_CONTRACT_ID || "",
};

if (network === "mainnet" && !stellarConfig.rpcUrl) {
  console.warn("VITE_STELLAR_RPC_URL es obligatorio en mainnet: https://developers.stellar.org/docs/data/apis/rpc/providers");
}

let rpcServer: rpc.Server | undefined;
export function getRpc() {
  rpcServer ??= new rpc.Server(stellarConfig.rpcUrl);
  return rpcServer;
}

export const isOnchainEnabled = () => Boolean(stellarConfig.adventContractId);

export const shortAddress = (a: string) => `${a.slice(0, 4)}…${a.slice(-4)}`;
export const txUrl = (hash: string) => `${stellarConfig.explorer}/tx/${hash}`;
export const contractUrl = (id: string) => `${stellarConfig.explorer}/contract/${id}`;
