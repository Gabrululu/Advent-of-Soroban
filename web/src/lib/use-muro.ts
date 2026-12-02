import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { MuroRespuesta } from "./muro";

async function pedir<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, headers: { "Content-Type": "application/json", ...init?.headers } });
  const data = (await res.json().catch(() => ({}))) as T & { message?: string };
  if (!res.ok) throw new Error(data.message ?? "No pudimos conectar con el muro.");
  return data;
}

/** Muro público de la comunidad. */
export function useMuro() {
  return useQuery({ queryKey: ["muro", "lista"], queryFn: () => pedir<MuroRespuesta>("/api/muro"), staleTime: 60_000 });
}

/** Estado propio en el muro (requiere sesión de GitHub) y acciones para entrar o salir. */
export function useMiMuro(activo: boolean) {
  const qc = useQueryClient();
  const yo = useQuery({
    queryKey: ["muro", "yo"],
    queryFn: () => pedir<{ disponible: boolean; publicado: boolean }>("/api/muro/yo"),
    enabled: activo,
    staleTime: 60_000,
  });
  const refrescar = () => qc.invalidateQueries({ queryKey: ["muro"] });
  const unirse = useMutation({ mutationFn: () => pedir<{ publicado: boolean; dias: number }>("/api/muro", { method: "POST" }), onSuccess: refrescar });
  const salir = useMutation({ mutationFn: () => pedir<{ publicado: boolean }>("/api/muro", { method: "DELETE" }), onSuccess: refrescar });
  return { disponible: yo.data?.disponible ?? false, publicado: yo.data?.publicado ?? false, cargando: yo.isPending, unirse, salir };
}
