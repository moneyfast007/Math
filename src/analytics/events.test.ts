import { describe, expect, it } from 'vitest';
import { cleanReferralLabel, pathBucket, referralLabel } from './events';

describe('referral labels', () => {
  it('prefers ref, lowercased, and ignores the rest of the query', () => {
    expect(referralLabel('?ref=Share&utm_source=whatsapp&email=a@b.com')).toBe('share');
    expect(referralLabel('?ref=parent-group_2')).toBe('parent-group_2');
  });

  it('falls back to utm_source, utm_medium and utm_campaign', () => {
    expect(referralLabel('?utm_source=whatsapp&utm_medium=social')).toBe('whatsapp_social');
    expect(referralLabel('?utm_campaign=spring')).toBe('spring');
  });

  it('drops labels that are empty or not a label', () => {
    expect(referralLabel('')).toBeNull();
    expect(referralLabel('?q=hello')).toBeNull();
    expect(referralLabel('?ref=')).toBeNull();
    expect(cleanReferralLabel('!!!')).toBeNull();
    expect(cleanReferralLabel('https://evil.example/a')).toBe('httpsevilexamplea');
    expect(cleanReferralLabel('https://evil.example/a')).not.toContain('://');
  });

  it('buckets public pages and folds the app into one path', () => {
    expect(pathBucket('/')).toBe('home');
    expect(pathBucket('/index.html')).toBe('home');
    expect(pathBucket('/install/')).toBe('install');
    expect(pathBucket('/info')).toBe('info');
    expect(pathBucket('/play')).toBe('app');
    expect(pathBucket('/parents')).toBe('app');
  });
});
