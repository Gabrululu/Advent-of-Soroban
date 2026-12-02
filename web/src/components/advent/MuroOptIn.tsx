import { Link } from "@tanstack/react-router";
import { LoaderCircle, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMiMuro } from "@/lib/use-muro";

/** Aparecer (o no) en el muro de la comunidad. Solo para quien ya entró con GitHub y vinculó un repo. */
export function MuroOptIn() {
  const { disponible, publicado, cargando, unirse, salir } = useMiMuro(true);
  if (cargando || !disponible) return null;
  const ocupado = unirse.isPending || salir.isPending;
  const error = unirse.error ?? salir.error;

  return (
    <div className="mt-5 flex flex-col gap-3 rounded-lg border border-border bg-background/40 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <Users className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
        <div>
          <p className="text-sm font-medium">{publicado ? "Estás en el muro de la comunidad" : "Muro de la comunidad"}</p>
          <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
            {publicado
              ? <>Se ve tu usuario, avatar, nivel y días con commit. Se actualiza cada vez que entras. <Link to="/comunidad" className="text-primary underline-offset-4 hover:underline">Ver el muro</Link></>
              : "Muestra tu usuario de GitHub, avatar, nivel y días con commit. Puedes salir cuando quieras."}
          </p>
          {error && <p role="alert" className="mt-1 text-xs text-secondary">{error.message}</p>}
        </div>
      </div>
      <Button className="h-11 shrink-0" variant={publicado ? "ghost" : "default"} disabled={ocupado}
        onClick={() => (publicado ? salir.mutate() : unirse.mutate())}>
        {ocupado && <LoaderCircle className="animate-spin" />} {publicado ? "Salir del muro" : "Aparecer en el muro"}
      </Button>
    </div>
  );
}
