import { useState } from "react";
import { ExternalLink, GitCommitHorizontal, Github, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CHALLENGES } from "@/data/challenges";
import { rachaCommits } from "@/lib/github/commits";
import { useGithub } from "@/lib/github/use-github";
import { cn } from "@/lib/utils";

/** Récord de commits: lo que cuenta en el Advent of Soroban es un commit por día. */
export function CommitRecord({ actual, className }: { actual: number; className?: string }) {
  const { perfil, configurado, cargando, entrar, commits, diasConCommit, guardarRepo } = useGithub();
  const [repo, setRepo] = useState("");
  const [editando, setEditando] = useState(false);

  if (cargando) return null;

  if (!perfil) {
    return (
      <section className={className}>
        <Encabezado />
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Tu récord se mide en commits: uno por día en tu repo del reto. Entra con GitHub para contarlos automáticamente.
        </p>
        {configurado
          ? <Button className="mt-4 h-11" onClick={entrar}><Github /> Entrar con GitHub</Button>
          : <p className="mt-3 font-mono text-xs text-secondary">El login con GitHub aún no está configurado en este servidor.</p>}
      </section>
    );
  }

  if (!perfil.repo || editando) {
    return (
      <section className={className}>
        <Encabezado />
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Crea un repo <strong className="text-foreground">público</strong> para el reto (por ejemplo <code className="font-mono text-secondary">{perfil.login}/advent-of-soroban</code>) y escríbelo aquí.
        </p>
        <form className="mt-4 flex flex-col gap-2 sm:flex-row" onSubmit={(e) => { e.preventDefault(); guardarRepo.mutate(repo, { onSuccess: () => setEditando(false) }); }}>
          <label htmlFor="repo-reto" className="sr-only">Repo del reto</label>
          <Input id="repo-reto" value={repo} onChange={(e) => setRepo(e.target.value)} placeholder={`${perfil.login}/advent-of-soroban`} className="h-11 font-mono" autoComplete="off" spellCheck={false} />
          <Button className="h-11" type="submit" disabled={!repo.trim() || guardarRepo.isPending}>
            {guardarRepo.isPending && <LoaderCircle className="animate-spin" />} Guardar repo
          </Button>
        </form>
        {guardarRepo.error && <p role="alert" className="mt-2 text-sm text-secondary">{guardarRepo.error.message}</p>}
      </section>
    );
  }

  const dias = diasConCommit;
  const total = Object.keys(dias).length;
  const { racha, mejor } = rachaCommits(dias, actual);

  return (
    <section className={className}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <Encabezado />
        <div className="flex items-center gap-3 font-mono text-xs">
          <a href={`https://github.com/${perfil.repo}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-muted-foreground hover:text-primary">
            {perfil.repo} <ExternalLink className="size-3" />
          </a>
          <button type="button" className="text-muted-foreground underline-offset-4 hover:underline" onClick={() => { setRepo(perfil.repo ?? ""); setEditando(true); }}>cambiar</button>
        </div>
      </div>

      {commits.isPending ? (
        <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle className="size-4 animate-spin" /> Leyendo tus commits…</p>
      ) : commits.error ? (
        <p role="alert" className="mt-4 text-sm text-secondary">{commits.error.message}</p>
      ) : (
        <>
          <div className="mt-4 grid grid-cols-3 gap-4">
            <Dato valor={total} etiqueta="días con commit" destacado />
            <Dato valor={racha} etiqueta="racha actual" />
            <Dato valor={mejor} etiqueta="mejor racha" />
          </div>
          <ol className="mt-5 grid grid-cols-10 gap-1.5" aria-label="Commits por día">
            {CHALLENGES.map((c) => {
              const n = dias[c.dia]?.length ?? 0;
              const futuro = c.dia > actual;
              return (
                <li key={c.dia} title={`Día ${c.dia}: ${n} commit${n === 1 ? "" : "s"}`}
                  className={cn("grid aspect-square place-items-center rounded-md border font-mono text-[10px]",
                    n > 0 ? "border-primary bg-primary text-primary-foreground" : futuro ? "border-border/50 text-muted-foreground/40" : c.esDiaDePena ? "border-secondary/40 text-secondary" : "border-border text-muted-foreground")}>
                  {c.dia}
                </li>
              );
            })}
          </ol>
          <p className="mt-3 text-xs text-muted-foreground">Cuenta la fecha de autor del commit en hora de Lima (UTC−5). Los Días de Peña no rompen la racha si te pones al día.</p>
          {commits.data?.truncado && <p className="mt-1 text-xs text-secondary">Mostramos tus primeros 500 commits de diciembre.</p>}
        </>
      )}
    </section>
  );
}

function Encabezado() {
  return <h2 className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-muted-foreground"><GitCommitHorizontal className="size-4 text-primary" /> Récord de commits</h2>;
}

function Dato({ valor, etiqueta, destacado }: { valor: number; etiqueta: string; destacado?: boolean }) {
  return (
    <div>
      <p className={cn("font-serif text-4xl", destacado && "text-primary")}>{valor}</p>
      <p className="font-mono text-[11px] uppercase text-muted-foreground">{etiqueta}</p>
    </div>
  );
}
