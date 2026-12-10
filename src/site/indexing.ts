import { canonicalUrl, isProductionHost, isPublicPath } from './paths';

/**
 * Keeps the robots meta and the canonical link in step with the screen.
 *
 * The shell ships with noindex (so a preview, or a service worker serving the
 * built file, is not indexable). On the production hosts the worker rewrites
 * that tag to "index, follow" for the public pages; this does the same after a
 * client-side navigation, and puts noindex back on the practice app and the
 * parent area.
 */
export function syncDocumentIndexing(
  pathname: string,
  host: string,
  doc: Document = document,
): void {
  const indexable = isProductionHost(host) && isPublicPath(pathname);
  const head = doc.head;
  let robots = head.querySelector('meta[name="robots"]');
  if (indexable) {
    if (!robots) {
      robots = doc.createElement('meta');
      robots.setAttribute('name', 'robots');
      head.appendChild(robots);
    }
    robots.setAttribute('content', 'index, follow');
    let canonical = head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = doc.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl(pathname));
    return;
  }
  if (!robots) {
    robots = doc.createElement('meta');
    robots.setAttribute('name', 'robots');
    head.appendChild(robots);
  }
  robots.setAttribute('content', 'noindex');
  head.querySelector('link[rel="canonical"]')?.remove();
}
