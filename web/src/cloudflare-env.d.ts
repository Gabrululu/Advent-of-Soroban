// Tipos mínimos de los bindings del Worker (ver wrangler.jsonc). Solo lo que usa la app.
declare module "cloudflare:workers" {
  interface D1Result<T> {
    results: T[];
    success: boolean;
  }
  interface D1PreparedStatement {
    bind(...values: unknown[]): D1PreparedStatement;
    first<T = Record<string, unknown>>(): Promise<T | null>;
    all<T = Record<string, unknown>>(): Promise<D1Result<T>>;
    run(): Promise<D1Result<unknown>>;
  }
  export interface D1Database {
    prepare(query: string): D1PreparedStatement;
  }
  export const env: {
    /** Muro de la comunidad. Sin el binding, el muro responde como "no disponible". */
    MURO?: D1Database;
  };
}
