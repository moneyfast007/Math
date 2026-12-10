import { DurableObject } from 'cloudflare:workers';
import {
  FamilyCore,
  PairingCore,
  handleApi,
  type Credentials,
  type FamilyApi,
  type PairingApi,
} from './core';
import type { SyncRequest } from '../src/sync/protocol';
import { AccountsCore, type AccountsApi } from './accounts';
import { adjustIndexing, robotsResponse, sitemapResponse } from './seo';
import {
  StatsCore,
  type FamilySummary,
  type StatsApi,
  type StatsEvent,
  type UsageHit,
} from './stats';

/**
 * The Cloudflare Worker in front of the app. Requests under /api/ (sync) come
 * here, and so do robots.txt, the sitemap and HTML navigations, so a preview
 * host can stay out of search (seo.ts). Hashed build assets are served
 * directly (wrangler.json: run_worker_first). Each family is a Durable Object
 * with its own storage; pairing codes live in one more, shared by all.
 */

interface Env {
  ASSETS: Fetcher;
  /** The audio clips (/audio/<id>.mp3), too many files for the static assets. */
  AUDIO?: R2Bucket;
  FAMILY: DurableObjectNamespace<Family>;
  PAIRING: DurableObjectNamespace<Pairing>;
  ACCOUNTS: DurableObjectNamespace<Accounts>;
  STATS: DurableObjectNamespace<Stats>;
  /** Opens the usage page, /api/stats?key=… (a secret set in Cloudflare, never in the repo). */
  STATS_KEY?: string;
}

export class Family extends DurableObject<Env> {
  private readonly core = new FamilyCore(this.ctx.storage);

  create(familyId: string, deviceName: string, req: SyncRequest) {
    return this.core.create(familyId, deviceName, req);
  }
  join(deviceName: string) {
    return this.core.join(deviceName);
  }
  sync(auth: Credentials, req: SyncRequest) {
    return this.core.sync(auth, req);
  }
  verify(auth: Credentials) {
    return this.core.verify(auth);
  }
  removeDevice(auth: Credentials, deviceId: string) {
    return this.core.removeDevice(auth, deviceId);
  }
  destroy(auth: Credentials) {
    return this.core.destroy(auth);
  }
}

export class Pairing extends DurableObject<Env> {
  private readonly core = new PairingCore(this.ctx.storage);

  start(familyId: string) {
    return this.core.start(familyId);
  }
  redeem(code: string, address: string) {
    return this.core.redeem(code, address);
  }
  allowFamily(address: string) {
    return this.core.allowFamily(address);
  }
}

export class Accounts extends DurableObject<Env> {
  private readonly core = new AccountsCore(this.ctx.storage);

  set(familyId: string, email: string, key: string) {
    return this.core.set(familyId, email, key);
  }
  login(email: string, key: string, address: string) {
    return this.core.login(email, key, address);
  }
  has(familyId: string) {
    return this.core.has(familyId);
  }
  remove(familyId: string) {
    return this.core.remove(familyId);
  }
}

export class Stats extends DurableObject<Env> {
  private readonly core = new StatsCore(this.ctx.storage);

  active(familyId: string, summary: FamilySummary, created: boolean) {
    return this.core.active(familyId, summary, created);
  }
  event(kind: StatsEvent) {
    return this.core.event(kind);
  }
  usage(hit: UsageHit, address: string) {
    return this.core.usage(hit, address);
  }
  setAccount(familyId: string, on: boolean) {
    return this.core.setAccount(familyId, on);
  }
  want(id: string, address: string) {
    return this.core.want(id, address);
  }
  forget(familyId: string) {
    return this.core.forget(familyId);
  }
  report() {
    return this.core.report();
  }
}

/** /audio/<16 hex>.mp3: a clip in the bucket (the per-grade index files stay static assets). */
const CLIP_PATH = /^\/audio\/[0-9a-f]{16}\.mp3$/;

/**
 * A clip from R2, with byte ranges (Safari plays audio only from servers that
 * answer them) and conditional requests. Cached for a day: a clip's name comes
 * from its text, and a new voice keeps the name, so it must not be cached forever.
 */
async function serveClip(
  request: Request,
  bucket: R2Bucket,
  key: string,
): Promise<Response | null> {
  const object = await bucket.get(key, { range: request.headers, onlyIf: request.headers });
  if (!object) return null;
  const headers = new Headers({
    'content-type': 'audio/mpeg',
    'accept-ranges': 'bytes',
    'cache-control': 'public, max-age=86400',
    etag: object.httpEtag,
  });
  if (!('body' in object) || !object.body) return new Response(null, { status: 304, headers });
  const range = object.range;
  if (range && request.headers.has('range')) {
    const suffix = range.suffix;
    const offset = suffix !== undefined ? object.size - suffix : (range.offset ?? 0);
    const length = suffix ?? range.length ?? object.size - offset;
    headers.set('content-range', `bytes ${offset}-${offset + length - 1}/${object.size}`);
    headers.set('content-length', String(length));
    return new Response(object.body, { status: 206, headers });
  }
  headers.set('content-length', String(object.size));
  return new Response(object.body, { status: 200, headers });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const { pathname } = url;
    // robots.txt and sitemap.xml are per host: a preview must not advertise
    // the production site, and must not be crawlable itself (seo.ts).
    if (pathname === '/robots.txt') return robotsResponse(url.host);
    if (pathname === '/sitemap.xml') return sitemapResponse(url.host);
    if (env.AUDIO && CLIP_PATH.test(pathname)) {
      // Not in the bucket (yet): the static assets may still have it.
      return (await serveClip(request, env.AUDIO, pathname.slice(1))) ?? env.ASSETS.fetch(request);
    }
    if (!pathname.startsWith('/api/')) return adjustIndexing(url, await env.ASSETS.fetch(request));
    try {
      return await handleApi(request, {
        family: (id) => env.FAMILY.get(env.FAMILY.idFromName(id)) as unknown as FamilyApi,
        pairing: () => env.PAIRING.get(env.PAIRING.idFromName('pairing')) as unknown as PairingApi,
        accounts: () =>
          env.ACCOUNTS.get(env.ACCOUNTS.idFromName('accounts')) as unknown as AccountsApi,
        stats: () => env.STATS.get(env.STATS.idFromName('stats')) as unknown as StatsApi,
        ...(env.STATS_KEY ? { statsKey: env.STATS_KEY } : {}),
      });
    } catch {
      return new Response(JSON.stringify({ error: 'unavailable' }), {
        status: 503,
        headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
      });
    }
  },
};
