import { contract } from "@stellar/stellar-sdk";
import { stellarConfig } from "./stellar";

/** Interfaz del contrato `advent` (ver ../contracts/contracts/advent/src/lib.rs). */
export interface AdventContract {
  completar: (args: { participante: string; dia: number }) => Promise<contract.AssembledTransaction<number>>;
  progreso: (args: { participante: string }) => Promise<contract.AssembledTransaction<number>>;
  dias: (args: { participante: string }) => Promise<contract.AssembledTransaction<number[]>>;
  total: (args: { participante: string }) => Promise<contract.AssembledTransaction<number>>;
}

type Signer = contract.ClientOptions["signTransaction"];

/** Crea un cliente tipado leyendo la especificación del contrato desde RPC. */
export function adventClient(publicKey: string, signTransaction?: Signer) {
  if (!stellarConfig.adventContractId) throw new Error("Configura VITE_ADVENT_CONTRACT_ID para usar el registro on-chain.");
  return contract.Client.from({
    contractId: stellarConfig.adventContractId,
    rpcUrl: stellarConfig.rpcUrl,
    networkPassphrase: stellarConfig.networkPassphrase,
    publicKey,
    ...(signTransaction ? { signTransaction } : {}),
  }) as Promise<contract.Client & AdventContract>;
}

/** Días completados on-chain (solo lectura: simulación, sin firma). */
export async function leerDiasOnchain(participante: string): Promise<number[]> {
  const client = await adventClient(participante);
  const tx = await client.dias({ participante });
  return (tx.result ?? []).map(Number);
}

/** Registra una puerta: simula, pide la firma a la wallet y envía. Devuelve el hash. */
export async function registrarPuerta(participante: string, dia: number, signTransaction: Signer) {
  const client = await adventClient(participante, signTransaction);
  const tx = await client.completar({ participante, dia });
  const sent = await tx.signAndSend();
  return sent.sendTransactionResponse?.hash ?? sent.getTransactionResponse?.txHash ?? "";
}
