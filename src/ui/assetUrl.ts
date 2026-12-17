/**
 * Resolves a public asset path against Vite's configured base URL so the same build
 * works at the site root (local preview, Tauri) and under a subpath (GitHub Pages).
 */
export function resolveAssetUrl(path: string, base: string): string {
  if (!path) return path;
  if (/^(?:[a-z][a-z0-9+.-]*:)?\/\//i.test(path)) return path;
  if (/^(?:data|blob):/i.test(path)) return path;
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${path.replace(/^\/+/, '')}`;
}

export function assetUrl(path: string): string {
  const env = (import.meta as unknown as { env?: { BASE_URL?: string } }).env;
  return resolveAssetUrl(path, env?.BASE_URL ?? '/');
}
