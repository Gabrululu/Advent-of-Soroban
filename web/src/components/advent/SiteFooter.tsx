import { BookOpen, Github, MessageCircle, type LucideIcon } from "lucide-react";
import { StellarStar } from "./Starfield";

const ENLACES: { nombre: string; url: string; Icono: LucideIcon }[] = [
  { nombre: "Discord", url: "https://discord.com/invite/stellardev", Icono: MessageCircle },
  { nombre: "GitHub", url: "https://github.com/stellar", Icono: Github },
  { nombre: "Docs", url: "https://developers.stellar.org", Icono: BookOpen },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-background/80">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 py-6 sm:flex-row sm:justify-between">
        <p className="flex items-center gap-2 font-serif text-sm text-muted-foreground">
          <StellarStar className="size-3.5 text-primary" /> Advent of Soroban · Minted in PE
        </p>
        <nav aria-label="Comunidad Stellar">
          <ul className="flex items-center gap-1">
            {ENLACES.map(({ nombre, url, Icono }) => (
              <li key={nombre}>
                <a href={url} target="_blank" rel="noreferrer"
                  className="inline-flex h-11 items-center gap-1.5 rounded-md px-3 font-mono text-xs uppercase tracking-widest text-muted-foreground transition-colors hover:text-primary">
                  <Icono className="size-4" aria-hidden /> {nombre}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
