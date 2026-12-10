import { describe, expect, it } from 'vitest';
import { claimOnce, pageViewBody, SHARE_URL } from './usage';

describe('usage counts', () => {
  it('counts a production visit and keeps only the referral label', () => {
    expect(pageViewBody(new URL('https://plusi.app/?ref=share'))).toEqual({
      event: 'pageview',
      path: 'home',
      ref: 'share',
    });
    expect(pageViewBody(new URL('https://www.plusi.app/info?utm_source=facebook'))).toEqual({
      event: 'pageview',
      path: 'info',
      ref: 'facebook',
    });
    expect(pageViewBody(new URL(SHARE_URL))?.ref).toBe('share');
  });

  it('does not count a preview, localhost, or a workers.dev host', () => {
    expect(pageViewBody(new URL('http://localhost:5173/'))).toBeNull();
    expect(pageViewBody(new URL('https://math-preview.pages.dev/'))).toBeNull();
    expect(pageViewBody(new URL('https://branch.math.workers.dev/?ref=share'))).toBeNull();
  });

  it('claims a session flag only once', () => {
    const storage = memoryStorage();
    expect(claimOnce(storage, 'plusi-usage-start')).toBe(true);
    expect(claimOnce(storage, 'plusi-usage-start')).toBe(false);
    expect(claimOnce(storage, 'plusi-usage-exercise')).toBe(true);
  });
});

function memoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (key) => map.get(key) ?? null,
    key: () => null,
    removeItem: (key) => {
      map.delete(key);
    },
    setItem: (key, value) => {
      map.set(key, value);
    },
  };
}
