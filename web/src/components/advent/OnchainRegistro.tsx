import { useState } from "react";
import { ExternalLink, LoaderCircle, Orbit } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useWallet } from "@/lib/wallet";
import { isOnchainEnabled, stellarConfig, txUrl } from "@/lib/stellar";
import { registrarPuerta } from "@/lib/advent-contract";

/** Deja constancia de una puerta completada en el contrato `advent` de Soroban. */
export function OnchainRegistro({ dia }: { dia: number }) {
  const { address, connect, signTransaction } = useWallet();
  const [estado, setEstado] = useState<"idle" | "firmando" | "ok">("idle");
  const [hash, setHash] = useState("");

  if (!isOnchainEnabled()) return null;

  const registrar = async () => {
    if (estado === "firmando") return;
    try {
      if (!address) { await connect(); return; }
      setEstado("firmando");
      const h = await registrarPuerta(address, dia, signTransaction);
      setHash(h); setEstado("ok");
      toast.success(`Puerta ${dia} registrada en Stellar ${stellarConfig.network}.`);
    } catch (e) {
      setEstado("idle");
      const msg = e instanceof Error ? e.message : String(e);
      toast.error(msg.includes("#2") ? "Esta puerta ya estaba registrada on-chain." : `No se pudo registrar: ${msg.slice(0, 160)}`);
    }
  };

  if (estado === "ok") {
    return (
      <a href={txUrl(hash)} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center gap-2 px-3 font-mono text-xs text-secondary underline-offset-4 hover:underline">
        <Orbit className="size-4" /> Registrada on-chain <ExternalLink className="size-3.5" />
      </a>
    );
  }

  return (
    <Button variant="outline" className="h-11 min-w-0 whitespace-normal" disabled={estado === "firmando"} onClick={registrar}>
      {estado === "firmando" ? <LoaderCircle className="animate-spin" /> : <Orbit />}
      {estado === "firmando" ? "Firmando…" : address ? `Registrar en ${stellarConfig.network}` : "Conecta tu wallet para registrar"}
    </Button>
  );
}
