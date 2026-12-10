import { pathBucket, referralLabel, type UsageEvent, type UsagePath } from './events';
import { isProductionHost } from '@/site/paths';

/**
 * Anonymous usage counts for the owner's own page (/api/stats). Cookieless:
 * nothing is stored in the browser except two session flags so one visit is
 * not counted again on every screen of that visit. Sent only to this origin,
 * and only from the production hosts, so a preview deploy does not add to the
 * production totals and local development stays silent.
 *
 * Three counts:
 * - pageview: one per full page load (a visit), with the path bucket and,
 *   when the link had one, the referral label.
 * - start: the child entered the journey or an exercise, once per visit.
 * - exercise: the first exercise screen of the visit.
 */

/** The link a parent shares. A visit through it is counted under the label "share". */
export const SHARE_URL = 'https://plusi.app/?ref=share';

const SESSION_START = 'plusi-usage-start';
const SESSION_EXERCISE = 'plusi-usage-exercise';

export interface PageViewBody {
  event: 'pageview';
  path: UsagePath;
  ref?: string;
}

/** The body of a page-view count, or null when this host must not be counted. */
export function pageViewBody(url: URL): PageViewBody | null {
  if (!isProductionHost(url.host)) return null;
  const ref = referralLabel(url.search);
  return { event: 'pageview', path: pathBucket(url.pathname), ...(ref ? { ref } : {}) };
}

/** True the first time `key` is claimed in this tab. A thrown storage still counts. */
export function claimOnce(storage: Storage, key: string): boolean {
  try {
    if (storage.getItem(key)) return false;
    storage.setItem(key, '1');
    return true;
  } catch {
    return true;
  }
}

function postUsage(body: { event: UsageEvent; path?: UsagePath; ref?: string }): void {
  try {
    void fetch('/api/collect', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
      keepalive: true,
    }).catch(() => {
      // Offline, or the server declined: one visit goes uncounted.
    });
  } catch {
    // fetch itself threw: the count is skipped.
  }
}

/** One visit, counted when the page loads. No-op off the production hosts. */
export function trackPageView(): void {
  const body = pageViewBody(new URL(location.href));
  if (body) postUsage(body);
}

const START_ROUTES = new Set(['play', 'practice', 'review', 'replay', 'daily', 'worldMix']);
const EXERCISE_ROUTES = new Set(['practice', 'review', 'replay', 'daily', 'worldMix']);

/**
 * App start and first exercise for the screen just opened. Each fires at most
 * once per tab session, and never off the production hosts.
 */
export function trackRoute(name: string): void {
  if (!isProductionHost(location.host)) return;
  if (START_ROUTES.has(name) && claimOnce(sessionStorage, SESSION_START)) {
    postUsage({ event: 'start' });
  }
  if (EXERCISE_ROUTES.has(name) && claimOnce(sessionStorage, SESSION_EXERCISE)) {
    postUsage({ event: 'exercise' });
  }
}
