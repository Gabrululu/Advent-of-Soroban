/** URL pública del sitio (para og:image y callbacks). Ej: https://adventofsoroban.dev */
export const SITE_URL = (import.meta.env.VITE_SITE_URL || "").replace(/\/+$/, "");

/** Las redes sociales exigen URLs absolutas en og:image; sin VITE_SITE_URL se usa la ruta relativa. */
export const absoluteUrl = (path: string) => `${SITE_URL}${path}`;
