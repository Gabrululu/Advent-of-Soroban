import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { CommitsPorDia, Perfil, RegistroCommits } from "./commits";

async function pedir<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, headers: { "Content-Type": "application/json", ...init?.headers } });
  const data = (await res.json().catch(() => ({}))) as T & { message?: string };
  if (!res.ok) throw Object.assign(new Error(data.message ?? "Error de GitHub."), { status: res.status });
  return data;
}

const KEY_ME = ["github", "me"] as const;
const KEY_COMMITS = ["github", "commits"] as const;

export function useGithub() {
  const qc = useQueryClient();
  const me = useQuery({
    queryKey: KEY_ME,
    queryFn: () => pedir<{ perfil: Perfil | null; configurado: boolean }>("/api/github/me"),
    staleTime: 5 * 60_000,
  });
  const perfil = me.data?.perfil ?? null;

  const commits = useQuery({
    queryKey: [...KEY_COMMITS, perfil?.login, perfil?.repos.join(",")],
    queryFn: () => pedir<RegistroCommits>("/api/github/commits"),
    enabled: Boolean(perfil?.repos.length),
    staleTime: 2 * 60_000,
    retry: false,
  });

  const guardarRepo = useMutation({
    mutationFn: (repo: string) => pedir<{ repos: string[] }>("/api/github/repo", { method: "POST", body: JSON.stringify({ repo }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["github"] }),
  });

  const quitarRepo = useMutation({
    mutationFn: (repo: string) => pedir<{ repos: string[] }>("/api/github/repo", { method: "DELETE", body: JSON.stringify({ repo }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["github"] }),
  });

  const salir = useMutation({
    mutationFn: () => pedir("/api/auth/logout", { method: "POST" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["github"] }),
  });

  return {
    cargando: me.isPending,
    configurado: me.data?.configurado ?? false,
    perfil,
    commits,
    diasConCommit: (commits.data?.dias ?? {}) as CommitsPorDia,
    entrar: () => { window.location.href = "/api/auth/github"; },
    salir,
    guardarRepo,
    quitarRepo,
  };
}
