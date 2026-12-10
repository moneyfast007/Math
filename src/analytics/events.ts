import { normalizePath } from '../site/paths';

/**
 * What an anonymous usage count is allowed to say. Shared by the page and the
 * worker so a label the page sends is the same label the server stores.
 *
 * A visit can carry a referral label from `?ref=` or from the standard UTM
 * parameters. Nothing else from the address is kept: no full URL, no name,
 * no identifier.
 */

export const USAGE_EVENTS = ['pageview', 'start', 'exercise'] as const;
export type UsageEvent = (typeof USAGE_EVENTS)[number];

/** Where the visit landed, coarse on purpose: four buckets, not the raw path. */
export const USAGE_PATHS = ['home', 'install', 'info', 'app'] as const;
export type UsagePath = (typeof USAGE_PATHS)[number];

const LABEL = /^[a-z0-9][a-z0-9_-]{0,31}$/;

export function isUsageEvent(value: unknown): value is UsageEvent {
  return typeof value === 'string' && (USAGE_EVENTS as readonly string[]).includes(value);
}

export function isUsagePath(value: unknown): value is UsagePath {
  return typeof value === 'string' && (USAGE_PATHS as readonly string[]).includes(value);
}

/** A short referral label, or null when the text has nothing usable in it. */
export function cleanReferralLabel(value: string | null | undefined): string | null {
  if (!value) return null;
  const clean = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '')
    .slice(0, 32);
  return LABEL.test(clean) ? clean : null;
}

/**
 * The referral label of a visit: `ref` when it is present, otherwise
 * utm_source, utm_medium and utm_campaign joined. Other parameters are ignored.
 */
export function referralLabel(search: string): string | null {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const ref = cleanReferralLabel(params.get('ref'));
  if (ref) return ref;
  const parts = ['utm_source', 'utm_medium', 'utm_campaign']
    .map((key) => cleanReferralLabel(params.get(key)))
    .filter((part): part is string => part !== null);
  if (parts.length === 0) return null;
  return cleanReferralLabel(parts.join('_'));
}

/** The path bucket of a visit. Practice screens share one bucket. */
export function pathBucket(pathname: string): UsagePath {
  switch (normalizePath(pathname)) {
    case '/':
      return 'home';
    case '/install':
      return 'install';
    case '/info':
      return 'info';
    default:
      return 'app';
  }
}
