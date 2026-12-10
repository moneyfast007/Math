import { canonicalUrl, isProductionHost, isPublicPath, normalizePath } from '../src/site/paths';

/**
 * What a crawler is allowed to see.
 *
 * The built shell carries `<meta name="robots" content="noindex">`, and
 * public/robots.txt disallows everything. That is the safe default for a
 * preview hostname and for any deploy that serves the files without this
 * worker. On plusi.app and www.plusi.app the worker replaces both: public
 * pages become indexable, and robots.txt allows them while the practice app,
 * the parent area and the API stay disallowed.
 */

const PREVIEW_ROBOTS = ['User-agent: *', 'Disallow: /', ''].join('\n');

const PRODUCTION_ROBOTS = [
  'User-agent: *',
  'Disallow: /api/',
  'Disallow: /parents',
  'Disallow: /play',
  'Disallow: /practice',
  'Disallow: /album',
  'Disallow: /room',
  'Disallow: /worlds',
  'Disallow: /playground',
  'Disallow: /audio/',
  'Allow: /',
  '',
  'Sitemap: https://plusi.app/sitemap.xml',
  '',
].join('\n');

const SITEMAP_PATHS = ['/', '/install', '/info'] as const;

const SITEMAP = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...SITEMAP_PATHS.map((path) => `  <url><loc>${canonicalUrl(path)}</loc></url>`),
  '</urlset>',
  '',
].join('\n');

/** Titles already used by the app, so a non-JS crawler sees the same words. */
const PUBLIC_TITLES: Record<(typeof SITEMAP_PATHS)[number], string> = {
  '/': 'פלוסי · תרגול חשבון לילדים',
  '/install': 'הוספה למסך הבית · פלוסי',
  '/info': 'נגישות, פרטיות ותנאי שימוש · פלוסי',
};

export function robotsTxt(host: string): string {
  return isProductionHost(host) ? PRODUCTION_ROBOTS : PREVIEW_ROBOTS;
}

export function sitemapXml(host: string): string | null {
  return isProductionHost(host) ? SITEMAP : null;
}

export function robotsResponse(host: string): Response {
  return new Response(robotsTxt(host), {
    headers: {
      'content-type': 'text/plain; charset=utf-8',
      'cache-control': isProductionHost(host) ? 'public, max-age=300' : 'no-store',
      'x-robots-tag': 'noindex',
    },
  });
}

export function sitemapResponse(host: string): Response {
  const xml = sitemapXml(host);
  if (!xml) {
    return new Response('Not found', {
      status: 404,
      headers: {
        'content-type': 'text/plain; charset=utf-8',
        'cache-control': 'no-store',
        'x-robots-tag': 'noindex',
      },
    });
  }
  return new Response(xml, {
    headers: {
      'content-type': 'application/xml; charset=utf-8',
      'cache-control': 'public, max-age=300',
    },
  });
}

function escapeAttr(text: string): string {
  return text.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c,
  );
}

/**
 * The HTML a crawler gets for this request. Public production pages lose the
 * built-in noindex and point their canonical URL at themselves. Every other
 * HTML response keeps noindex and gains an X-Robots-Tag to match.
 */
export async function adjustIndexing(url: URL, response: Response): Promise<Response> {
  const type = response.headers.get('content-type') ?? '';
  if (!type.includes('text/html') || response.body === null) return response;
  const indexable = isProductionHost(url.host) && isPublicPath(url.pathname);
  const headers = new Headers(response.headers);
  if (indexable) headers.delete('x-robots-tag');
  else headers.set('x-robots-tag', 'noindex');
  const html = await response.text();
  const next = indexable ? indexableHtml(html, url.pathname) : html;
  if (next !== html) {
    headers.delete('content-length');
    headers.delete('etag');
  }
  return new Response(next, { status: response.status, statusText: response.statusText, headers });
}

function indexableHtml(html: string, pathname: string): string {
  const path = normalizePath(pathname);
  const title = PUBLIC_TITLES[path as keyof typeof PUBLIC_TITLES] ?? PUBLIC_TITLES['/'];
  const canonical = canonicalUrl(path);
  const safeTitle = escapeAttr(title);
  return html
    .replace(
      '<meta name="robots" content="noindex" />',
      '<meta name="robots" content="index, follow" />',
    )
    .replace(/<title>[^<]*<\/title>/, `<title>${safeTitle}</title>`)
    .replace(
      /<meta property="og:title" content="[^"]*"\s*\/?>/,
      `<meta property="og:title" content="${safeTitle}" />`,
    )
    .replace(
      /<meta name="twitter:title" content="[^"]*"\s*\/?>/,
      `<meta name="twitter:title" content="${safeTitle}" />`,
    )
    .replace(
      /<link rel="canonical" href="[^"]*"\s*\/?>/,
      `<link rel="canonical" href="${canonical}" />`,
    )
    .replace(
      /<meta property="og:url" content="[^"]*"\s*\/?>/,
      `<meta property="og:url" content="${canonical}" />`,
    );
}
