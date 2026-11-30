import { Github, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGithub } from "@/lib/github/use-github";

export function GithubButton() {
  const { perfil, configurado, cargando, entrar, salir } = useGithub();
  if (cargando || (!perfil && !configurado)) return null;

  if (perfil) {
    return (
      <Button variant="outline" size="sm" className="gap-1.5 font-mono text-xs" onClick={() => salir.mutate()} title={`Salir de GitHub (@${perfil.login})`} aria-label={`Salir de GitHub (@${perfil.login})`}>
        {perfil.avatar ? <img src={perfil.avatar} alt="" className="size-4 rounded-full" /> : <Github />}
        <span className="hidden max-w-24 truncate md:inline">@{perfil.login}</span>
        <LogOut className="hidden size-3.5 md:inline" />
      </Button>
    );
  }

  return (
    <Button size="sm" className="font-mono text-xs" onClick={entrar} aria-label="Entrar con GitHub">
      <Github /> <span className="hidden md:inline">Entrar con GitHub</span>
    </Button>
  );
}
