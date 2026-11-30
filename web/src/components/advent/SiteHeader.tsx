import { Link } from "@tanstack/react-router";
import { StellarStar } from "./Starfield";
import { WalletButton } from "./WalletButton";
import { GithubButton } from "./GithubButton";

export function SiteHeader() {
  const cls = "font-mono text-xs uppercase tracking-widest text-muted-foreground transition-colors hover:text-primary";
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2 font-serif text-lg">
          <StellarStar className="size-4 text-primary" /> <span className="hidden sm:inline">Advent of Soroban</span>
        </Link>
        <div className="flex items-center gap-3 sm:gap-6">
          <Link to="/calendario" className={cls} activeProps={{ className: "text-primary" }}>Calendario</Link>
          <Link to="/progreso" className={cls} activeProps={{ className: "text-primary" }}>Progreso</Link>
          <Link to="/comunidad" className={cls} activeProps={{ className: "text-primary" }}>Comunidad</Link>
          <div className="flex items-center gap-1.5">
            <GithubButton />
            <WalletButton />
          </div>
        </div>
      </nav>
    </header>
  );
}
