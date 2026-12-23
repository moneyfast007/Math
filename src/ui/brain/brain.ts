import type { World } from '@/engine/journey';

/**
 * "המוח שלי" (screens/BrainScreen.tsx): her progress drawn as a brain that
 * makes connections. Every world is a region of the brain, every station in it
 * a point of light that turns on when she finishes the station (bigger with
 * more stars), and the stations of a world join up one after the other. Worlds
 * that belong together (multiplying and fractions, say) are joined across the
 * brain once she has gone far enough in both.
 *
 * All of it comes from her real progress, and nothing ever goes dark again.
 */

/**
 * What a world is about, the main thing first: two worlds are joined in the brain
 * when the main thing of one is part of the other.
 */
export type Domain = 'numbers' | 'addsub' | 'muldiv' | 'fractions' | 'shapes' | 'measure' | 'data';

const DOMAINS: Record<string, readonly Domain[]> = {
  'count-10': ['numbers'],
  'count-20': ['numbers'],
  'sort-0': ['numbers', 'data'],
  'bonds-0': ['numbers', 'addsub'],
  'numbers-100': ['numbers'],
  'numbers-1000': ['numbers'],
  'numbers-10000': ['numbers'],
  'big-numbers': ['numbers'],
  'patterns-1': ['numbers'],
  'add-sub-20': ['addsub'],
  'add-sub-100': ['addsub'],
  'vertical-2': ['addsub', 'numbers'],
  'vertical-3': ['addsub', 'numbers'],
  'vertical-4': ['addsub', 'muldiv', 'numbers'],
  'story-0': ['addsub'],
  'mult-intro': ['muldiv'],
  'mult-table': ['muldiv'],
  'long-mul-div': ['muldiv'],
  divisibility: ['muldiv', 'fractions'],
  'order-ops': ['muldiv', 'addsub'],
  'share-0': ['muldiv', 'fractions'],
  'fractions-1': ['fractions'],
  'fraction-ops': ['fractions', 'muldiv'],
  decimals: ['fractions', 'numbers'],
  'percent-intro': ['fractions'],
  'fraction-mul-div': ['fractions', 'muldiv'],
  'decimal-ops': ['fractions', 'numbers'],
  percent: ['fractions'],
  ratio: ['fractions', 'muldiv'],
  shapes: ['shapes'],
  'space-0': ['shapes'],
  'solids-0': ['shapes'],
  'solids-1': ['shapes'],
  polygons: ['shapes'],
  'polygons-2': ['shapes', 'measure'],
  angles: ['shapes'],
  'angles-4': ['shapes'],
  'perimeter-area': ['shapes', 'measure', 'muldiv'],
  areas: ['shapes', 'measure', 'muldiv'],
  'circle-volume': ['shapes', 'measure'],
  'build-0': ['shapes', 'fractions'],
  'measure-0': ['measure'],
  'measure-1': ['measure'],
  measure: ['measure'],
  'time-0': ['measure'],
  'week-0': ['measure'],
  clock: ['measure'],
  'clock-money-1': ['measure'],
  'money-0': ['measure', 'addsub'],
  money: ['measure', 'addsub'],
  'data-0': ['data'],
  data: ['data'],
  'data-stats': ['data', 'muldiv'],
};

export function domainsOf(topicId: string): readonly Domain[] {
  return DOMAINS[topicId] ?? [];
}

export interface Neuron {
  /** `<topic>:<level>` */
  id: string;
  world: number;
  level: number;
  x: number;
  y: number;
  lit: boolean;
  /** 0–3 */
  stars: number;
}

export interface Link {
  /** `<neuron>~<neuron>` */
  id: string;
  from: Neuron;
  to: Neuron;
  lit: boolean;
  /** Across two worlds (not along one). */
  bridge: boolean;
  /** Both worlds finished: the bridge is at its brightest. */
  strong: boolean;
}

export interface Region {
  world: World;
  x: number;
  y: number;
  /** How far the points spread around the middle. */
  radius: number;
  neurons: Neuron[];
  lit: number;
  /** The worlds it is joined to (their topic ids), lit or not yet. */
  joined: string[];
}

export interface Brain {
  regions: Region[];
  links: Link[];
  litNeurons: number;
  litLinks: number;
}

/** The drawing's box: a brain seen from the side, its front to the right. */
export const VIEW = { width: 400, height: 300 } as const;
const MIDDLE = { x: 200, y: 142 };
const SPREAD = { x: 140, y: 88 };

/** A number from a word, the same every time: the points sit still between visits. */
function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967296;
}

const round = (v: number) => Math.round(v * 10) / 10;

/** Where each of `n` regions sits: spread evenly over the brain (a sunflower in an oval). */
export function regionCenters(n: number): { x: number; y: number }[] {
  const golden = Math.PI * (3 - Math.sqrt(5));
  return Array.from({ length: n }, (_, i) => {
    const r = Math.sqrt((i + 0.5) / n);
    const a = i * golden + 0.6;
    return {
      x: round(MIDDLE.x + Math.cos(a) * r * SPREAD.x),
      y: round(MIDDLE.y + Math.sin(a) * r * SPREAD.y),
    };
  });
}

/** A world's stations in the brain: the needed ones, and a warm-up only once it is done. */
function shownStations(world: World) {
  return world.stations.filter((s) => !s.warmup || s.state === 'done');
}

const isLit = (state: string) => state === 'done' || state === 'skipped';

/** Worlds far enough along to light a bridge: half their stations or more. */
const halfway = (r: Region) => r.neurons.length > 0 && r.lit * 2 >= r.neurons.length;

export function buildBrain(worlds: readonly World[]): Brain {
  const centers = regionCenters(worlds.length);
  const radius = Math.max(14, Math.min(30, 95 / Math.sqrt(Math.max(1, worlds.length))));
  const regions: Region[] = worlds.map((world, i) => {
    const c = centers[i] ?? MIDDLE;
    const stations = shownStations(world);
    const turn = hash(world.topic.id) * Math.PI * 2;
    const neurons = stations.map((s, k) => {
      // A little curl from the middle outwards, turned its own way for each world:
      // each station sits next to the one before, so the path between them reads.
      const r = radius * (0.38 + (0.62 * k) / Math.max(1, stations.length - 1));
      const a = turn + k * 0.8;
      const wobble = (hash(`${world.topic.id}:${s.level}`) - 0.5) * 4;
      return {
        id: `${world.topic.id}:${s.level}`,
        world: i,
        level: s.level,
        x: round(c.x + Math.cos(a) * r + wobble),
        y: round(c.y + Math.sin(a) * r * 0.85 + wobble),
        lit: isLit(s.state),
        stars: s.stars,
      };
    });
    return {
      world,
      x: c.x,
      y: c.y,
      radius,
      neurons,
      lit: neurons.filter((n) => n.lit).length,
      joined: [],
    };
  });

  const links: Link[] = [];
  // Along a world: each station to the next.
  for (const r of regions) {
    for (let k = 1; k < r.neurons.length; k++) {
      const from = r.neurons[k - 1] as Neuron;
      const to = r.neurons[k] as Neuron;
      links.push({
        id: `${from.id}~${to.id}`,
        from,
        to,
        lit: from.lit && to.lit,
        bridge: false,
        strong: false,
      });
    }
  }
  // Across the brain: worlds that share what they are about, between their nearest points.
  for (let i = 0; i < regions.length; i++) {
    for (let j = i + 1; j < regions.length; j++) {
      const a = regions[i] as Region;
      const b = regions[j] as Region;
      const da = domainsOf(a.world.topic.id);
      const db = domainsOf(b.world.topic.id);
      // What one of them is mainly about (its first domain) is part of the other.
      const shared =
        (da[0] !== undefined && db.includes(da[0])) || (db[0] !== undefined && da.includes(db[0]));
      if (!shared || a.neurons.length === 0 || b.neurons.length === 0) continue;
      a.joined.push(b.world.topic.id);
      b.joined.push(a.world.topic.id);
      let best: [Neuron, Neuron] | null = null;
      let bestD = Infinity;
      for (const p of a.neurons)
        for (const q of b.neurons) {
          const d = (p.x - q.x) ** 2 + (p.y - q.y) ** 2;
          if (d < bestD) {
            bestD = d;
            best = [p, q];
          }
        }
      if (!best) continue;
      links.push({
        id: `${best[0].id}~${best[1].id}`,
        from: best[0],
        to: best[1],
        lit: halfway(a) && halfway(b),
        bridge: true,
        strong: a.world.completed && b.world.completed,
      });
    }
  }
  return {
    regions,
    links,
    litNeurons: regions.reduce((n, r) => n + r.lit, 0),
    litLinks: links.filter((l) => l.lit).length,
  };
}

/** The colours of the regions, one after another. */
export const REGION_COLORS = [
  '#ff7a59',
  '#ffc23d',
  '#5cc8a0',
  '#4fa8f0',
  '#a77bf3',
  '#ff6fae',
  '#7fd14a',
  '#36c5d6',
] as const;

export const colorOf = (world: number) => REGION_COLORS[world % REGION_COLORS.length] as string;
