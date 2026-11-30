import { createFileRoute } from "@tanstack/react-router";
import { ProgressBar } from "@/components/advent/ProgressBar";
import { LevelMedal } from "@/components/advent/LevelMedal";
import { useEffect, useState } from "react";
import { calcularRachas, comodinesUsados, completadasEfectivas, diaActual, useProgreso } from "@/lib/progress";
import { useGithub } from "@/lib/github/use-github";
import { CommitRecord } from "@/components/advent/CommitRecord";
import { useWallet } from "@/lib/wallet";
import { contractUrl, isOnchainEnabled, stellarConfig } from "@/lib/stellar";
import { leerDiasOnchain } from "@/lib/advent-contract";

export const Route = createFileRoute("/progreso")({
  head: () => ({
    meta: [
      { title: "Mi progreso · Advent of Soroban" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "description", content: "Tu racha, tus comodines y tu nivel de graduación en el Advent of Soroban." },
      { property: "og:title", content: "Mi progreso · Advent of Soroban" },
      { property: "og:description", content: "Racha, comodines y medalla de graduación." },
    ],
  }),
  component: Progreso,
});

function Progreso() {
  const { progreso } = useProgreso();
  const { diasConCommit } = useGithub();
  const actual = diaActual();
  const completadas = completadasEfectivas(progreso, diasConCommit);
  const total = completadas.length;
  const { racha, mejor } = calcularRachas(completadas, actual);
  const comodines = comodinesUsados(completadas, actual);
  const card = "rounded-xl border border-border bg-card p-5";

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="font-serif text-4xl sm:text-5xl">Mi progreso</h1>
      <CommitRecord actual={actual} className={`${card} mt-8`} />
      <div className={`${card} mt-4`}><ProgressBar total={total} /><p className="mt-2 text-xs text-muted-foreground">Una puerta cuenta como completada si tiene un commit ese día o si la marcaste a mano.</p></div>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <div className={card}><p className="font-mono text-xs uppercase text-muted-foreground">Racha actual</p><p className="font-serif text-4xl text-primary">{racha}</p></div>
        <div className={card}><p className="font-mono text-xs uppercase text-muted-foreground">Mejor racha</p><p className="font-serif text-4xl">{mejor}</p></div>
        <div className={card}>
          <p className="font-mono text-xs uppercase text-muted-foreground">Comodines</p>
          <p className="font-serif text-4xl text-secondary">{comodines}<span className="text-lg text-muted-foreground"> / 2</span></p>
          <p className="mt-1 text-xs text-muted-foreground">Atrasarte no te saca; abandonar sí.</p>
        </div>
      </div>
      <OnchainResumen className={`${card} mt-4`} />
      <div className={`${card} mt-4 grid items-center gap-6 sm:grid-cols-2`}>
        <LevelMedal total={total} legendaria={progreso.legendarias.length > 0} />
        <ul className="space-y-2 text-sm">
          {[["🥉", "Aprendiz de Adviento", 8], ["🥈", "Builder de Adviento", 16], ["🥇", "Leyenda de Adviento", 24]].map(([e, n, m]) => (
            <li key={n as string} className={total >= (m as number) ? "text-foreground" : "text-muted-foreground"}>{e} {n} · {m}+ puertas</li>
          ))}
          <li className="text-secondary">✦ Insignia extra por completar una Puerta Legendaria</li>
        </ul>
      </div>
    </main>
  );
}

function OnchainResumen({ className }: { className: string }) {
  const { address } = useWallet();
  const [dias, setDias] = useState<number[] | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!address || !isOnchainEnabled()) return;
    let vivo = true;
    setDias(null); setError("");
    leerDiasOnchain(address).then((d) => vivo && setDias(d)).catch((e: unknown) => vivo && setError(e instanceof Error ? e.message : "Error leyendo el contrato."));
    return () => { vivo = false; };
  }, [address]);

  if (!isOnchainEnabled()) return null;
  return (
    <div className={className}>
      <p className="font-mono text-xs uppercase text-muted-foreground">On-chain · Stellar {stellarConfig.network}</p>
      {!address ? <p className="mt-2 text-sm text-muted-foreground">Conecta tu wallet para ver las puertas registradas en el contrato Soroban.</p>
        : error ? <p className="mt-2 text-sm text-secondary">{error}</p>
        : dias === null ? <p className="mt-2 text-sm text-muted-foreground">Leyendo el contrato…</p>
        : <p className="mt-1 font-serif text-4xl text-primary">{dias.length}<span className="text-lg text-muted-foreground"> / 30 puertas registradas</span></p>}
      <a className="mt-2 inline-block font-mono text-[11px] text-muted-foreground underline-offset-4 hover:underline" href={contractUrl(stellarConfig.adventContractId)} target="_blank" rel="noreferrer">Ver contrato en Stellar Expert ↗</a>
    </div>
  );
}
