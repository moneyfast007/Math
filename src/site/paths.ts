/**
 * Which addresses a search engine may index.
 *
 * The same build is served for production and for any preview hostname, so the
 * decision is the hostname, not a build flag: only the public marketing pages
 * on the production hosts are indexable. Every other host (a Workers preview,
 * localhost, a staging name) stays noindex, and its robots.txt disallows
 * everything. See worker/seo.ts, which is what a crawler actually receives.
 */

export const CANONICAL_ORIGIN = 'https://plusi.app';

/** Hosts whose public pages may be indexed. Anything else is a preview. */
export const PRODUCTION_HOSTS = ['plusi.app', 'www.plusi.app'] as const;

/**
 * Marketing and legal pages. The practice app and the parent area are not
 * here: they are disallowed in robots.txt and stay noindex.
 */
export const PUBLIC_PATHS = ['/', '/install', '/info'] as const;

export function normalizePath(pathname: string): string {
  const path = pathname.split('?')[0] ?? '/';
  const bare = path === '/index.html' ? '/' : path.replace(/\/+$/, '');
  return bare || '/';
}

export function isProductionHost(host: string): boolean {
  const name = host.toLowerCase().replace(/:\d+$/, '');
  return (PRODUCTION_HOSTS as readonly string[]).includes(name);
}

export function isPublicPath(pathname: string): boolean {
  const path = normalizePath(pathname);
  return (PUBLIC_PATHS as readonly string[]).includes(path);
}

/** The canonical URL of a public path, always on the apex host, without a query. */
export function canonicalUrl(pathname: string): string {
  const path = normalizePath(pathname);
  return path === '/' ? `${CANONICAL_ORIGIN}/` : `${CANONICAL_ORIGIN}${path}`;
}
