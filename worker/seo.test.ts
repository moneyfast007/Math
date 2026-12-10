// @vitest-environment node
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { adjustIndexing, robotsTxt, sitemapXml } from './seo';

const SHELL = `<!doctype html>
<html lang="he" dir="rtl">
  <head>
    <title>פלוסי · תרגול חשבון לילדים</title>
    <meta name="robots" content="noindex" />
    <link rel="canonical" href="https://plusi.app/" />
    <meta property="og:url" content="https://plusi.app/" />
    <meta property="og:title" content="פלוסי · תרגול חשבון לילדים" />
    <meta name="twitter:title" content="פלוסי · תרגול חשבון לילדים" />
  </head>
</html>`;

describe('search indexing', () => {
  it('opens robots.txt only on the production hosts, and points at the sitemap', () => {
    const open = robotsTxt('plusi.app');
    expect(open).toContain('Allow: /');
    expect(open).toContain('Disallow: /parents');
    expect(open).toContain('Disallow: /api/');
    expect(open).toContain('Disallow: /play');
    expect(open).toContain('Sitemap: https://plusi.app/sitemap.xml');
    expect(open).not.toMatch(/^Disallow: \/$/m);

    expect(robotsTxt('www.plusi.app')).toBe(open);
    expect(robotsTxt('localhost:4173')).toBe('User-agent: *\nDisallow: /\n');
    expect(robotsTxt('feat.math.workers.dev')).toBe('User-agent: *\nDisallow: /\n');
  });

  it('publishes a sitemap of the public pages only on production', () => {
    const xml = sitemapXml('plusi.app');
    expect(xml).toContain('https://plusi.app/</loc>');
    expect(xml).toContain('https://plusi.app/install</loc>');
    expect(xml).toContain('https://plusi.app/info</loc>');
    expect(xml).not.toContain('/parents');
    expect(sitemapXml('preview.pages.dev')).toBeNull();
  });

  it('strips noindex on a public production page and sets that page as canonical', async () => {
    const res = await adjustIndexing(
      new URL('https://plusi.app/install'),
      htmlResponse(SHELL, { 'x-robots-tag': 'noindex' }),
    );
    const html = await res.text();
    expect(html).toContain('<meta name="robots" content="index, follow" />');
    expect(html).not.toContain('content="noindex"');
    expect(html).toContain('<link rel="canonical" href="https://plusi.app/install" />');
    expect(html).toContain('<title>הוספה למסך הבית · פלוסי</title>');
    expect(res.headers.get('x-robots-tag')).toBeNull();
  });

  it('keeps noindex for the parent area and for every non-production host', async () => {
    const parents = await adjustIndexing(new URL('https://plusi.app/parents'), htmlResponse(SHELL));
    expect(await parents.text()).toContain('content="noindex"');
    expect(parents.headers.get('x-robots-tag')).toBe('noindex');

    const preview = await adjustIndexing(new URL('https://abc.workers.dev/'), htmlResponse(SHELL));
    expect(await preview.text()).toContain('content="noindex"');
    expect(preview.headers.get('x-robots-tag')).toBe('noindex');
  });

  it('allows the JSON-LD block by the hash in the CSP, and states only claims already on the site', () => {
    const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
    const body = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
    expect(body).toBeTruthy();
    const hash = createHash('sha256')
      .update(body ?? '')
      .digest('base64');
    const headers = readFileSync(new URL('../public/_headers', import.meta.url), 'utf8');
    expect(headers).toContain(`'sha256-${hash}'`);
    expect(html).toContain('name="robots" content="noindex"');
    expect(html).toContain('lang="he"');
    expect(html).toContain('dir="rtl"');
    expect(html).toContain(
      'תרגול חשבון לילדים מגן חובה עד כיתה ו׳, חינם ובלי פרסומות. עם הקראה קולית, בלי הרשמה.',
    );
    expect(html).not.toContain('משרד החינוך');
    expect(body).not.toContain('aggregateRating');
  });
});

function htmlResponse(body: string, extra: Record<string, string> = {}): Response {
  return new Response(body, {
    headers: { 'content-type': 'text/html; charset=utf-8', ...extra },
  });
}
