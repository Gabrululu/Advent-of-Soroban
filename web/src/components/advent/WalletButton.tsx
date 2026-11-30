import { LoaderCircle, LogOut, Wallet } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useWallet } from "@/lib/wallet";
import { shortAddress, stellarConfig } from "@/lib/stellar";

export function WalletButton() {
  const { address, connecting, connect, disconnect } = useWallet();

  if (address) {
    return (
      <div className="flex items-center gap-1">
        <span className="hidden rounded-full border border-secondary/40 px-2 py-0.5 font-mono text-[10px] uppercase text-secondary sm:inline">{stellarConfig.network}</span>
        <Button variant="outline" size="sm" className="font-mono text-xs" onClick={() => disconnect()} title="Desconectar wallet" aria-label={`Desconectar wallet ${address}`}>
          {shortAddress(address)} <LogOut className="size-3.5" />
        </Button>
      </div>
    );
  }

  return (
    <Button size="sm" variant="outline" className="font-mono text-xs" disabled={connecting}
      onClick={() => connect().catch((e: unknown) => toast.error(e instanceof Error ? e.message : "No se pudo conectar la wallet."))}>
      {connecting ? <LoaderCircle className="animate-spin" /> : <Wallet />} <span className="hidden sm:inline">Conectar wallet</span>
    </Button>
  );
}
