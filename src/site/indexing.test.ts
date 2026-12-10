import { describe, expect, it } from 'vitest';
import { syncDocumentIndexing } from './indexing';

describe('document indexing', () => {
  it('indexes public production pages and hides the app and every other host', () => {
    document.head.innerHTML =
      '<meta name="robots" content="noindex"><link rel="canonical" href="https://plusi.app/">';

    syncDocumentIndexing('/', 'plusi.app');
    expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe(
      'index, follow',
    );
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
      'https://plusi.app/',
    );

    syncDocumentIndexing('/info', 'www.plusi.app');
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
      'https://plusi.app/info',
    );

    syncDocumentIndexing('/parents', 'plusi.app');
    expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex');
    expect(document.querySelector('link[rel="canonical"]')).toBeNull();

    syncDocumentIndexing('/', 'preview.pages.dev');
    expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex');
    expect(document.querySelector('link[rel="canonical"]')).toBeNull();
  });
});
