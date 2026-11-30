import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { stellarConfig } from "./stellar";

type Kit = typeof import("@creit-tech/stellar-wallets-kit").StellarWalletsKit;

const STORAGE_KEY = "advent-of-soroban:wallet";

/** Stellar Wallets Kit v2 usa APIs del navegador: se carga solo en el cliente y una vez. */
let kitPromise: Promise<Kit> | undefined;
function loadKit(): Promise<Kit> {
  kitPromise ??= (async () => {
    // Lista explícita en vez de `defaultModules()`: ese helper importa el módulo de MetaMask,
    // que depende del paquete v1 de npm (`@creit.tech/stellar-wallets-kit`) y rompe el build.
    // Freighter ahora se llama Varial (FREIGHTER_ID === VARIAL_ID).
    const [{ StellarWalletsKit, Networks }, varial, albedo, xbull, lobstr, rabet, hana] = await Promise.all([
      import("@creit-tech/stellar-wallets-kit"),
      import("@creit-tech/stellar-wallets-kit/modules/varial"),
      import("@creit-tech/stellar-wallets-kit/modules/albedo"),
      import("@creit-tech/stellar-wallets-kit/modules/xbull"),
      import("@creit-tech/stellar-wallets-kit/modules/lobstr"),
      import("@creit-tech/stellar-wallets-kit/modules/rabet"),
      import("@creit-tech/stellar-wallets-kit/modules/hana"),
    ]);
    StellarWalletsKit.init({
      modules: [
        new varial.VarialModule(),
        new xbull.xBullModule(),
        new lobstr.LobstrModule(),
        new albedo.AlbedoModule(),
        new rabet.RabetModule(),
        new hana.HanaModule(),
      ],
      network: stellarConfig.network === "mainnet" ? Networks.PUBLIC : Networks.TESTNET,
    });
    return StellarWalletsKit;
  })();
  return kitPromise;
}

interface WalletState {
  address: string | null;
  connecting: boolean;
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  /** Firma un XDR con la wallet conectada (formato esperado por `contract.Client`). */
  signTransaction: (xdr: string, opts?: { networkPassphrase?: string }) => Promise<{ signedTxXdr: string; signerAddress?: string }>;
}

const WalletContext = createContext<WalletState | null>(null);

export function WalletProvider({ children }: { children: ReactNode }) {
  const [address, setAddress] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);

  // Recupera la sesión previa sin abrir el modal.
  useEffect(() => {
    let saved: string | null = null;
    try { saved = localStorage.getItem(STORAGE_KEY); } catch { /* noop */ }
    if (!saved) return;
    loadKit()
      .then((kit) => kit.getAddress())
      .then(({ address: a }) => setAddress(a || null))
      .catch(() => { try { localStorage.removeItem(STORAGE_KEY); } catch { /* noop */ } });
  }, []);

  const connect = useCallback(async () => {
    setConnecting(true);
    try {
      const kit = await loadKit();
      const { address: a } = await kit.authModal();
      setAddress(a);
      try { localStorage.setItem(STORAGE_KEY, "1"); } catch { /* noop */ }
    } finally {
      setConnecting(false);
    }
  }, []);

  const disconnect = useCallback(async () => {
    const kit = await loadKit();
    await kit.disconnect().catch(() => {});
    setAddress(null);
    try { localStorage.removeItem(STORAGE_KEY); } catch { /* noop */ }
  }, []);

  const signTransaction = useCallback<WalletState["signTransaction"]>(async (xdr, opts) => {
    const kit = await loadKit();
    return kit.signTransaction(xdr, {
      networkPassphrase: opts?.networkPassphrase ?? stellarConfig.networkPassphrase,
      ...(address ? { address } : {}),
    });
  }, [address]);

  const value = useMemo(() => ({ address, connecting, connect, disconnect, signTransaction }), [address, connecting, connect, disconnect, signTransaction]);
  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet debe usarse dentro de <WalletProvider>.");
  return ctx;
}
