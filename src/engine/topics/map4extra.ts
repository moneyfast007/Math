import { range } from '../build';
import { pick, randInt } from '../rng';
import type { Rng } from '../types';

/**
 * Grade 4's test practice grows a little every day until the test (27/12): new
 * word problems are added here, and the child is told about them when she
 * comes back (ui/Map4News.tsx).
 *
 * To add a day: put new stories in the lists below (their texts in
 * i18n/extra/map4.ts, under 'r4.x.<id>'), and a line at the top of
 * MAP4_UPDATES with the date and a short text under 'map4.news.<date>'.
 * Texts never say "he" or "she" (no {a}'s gender is known), and never hold
 * the signs + − × ÷ = (they are not read as math).
 */

/** The days something was added, the newest first. Its text: 'map4.news.<date>'. */
export const MAP4_UPDATES: readonly { date: string }[] = [
  { date: '2026-12-26' },
  { date: '2026-12-25' },
  { date: '2026-12-24' },
  { date: '2026-12-23' },
  { date: '2026-12-21' },
  { date: '2026-12-19' },
  { date: '2026-12-18' },
  { date: '2026-12-17' },
  { date: '2026-12-16' },
];

/** The newest day: a child who saw an older one is told what is new. */
export const MAP4_VERSION: string = MAP4_UPDATES[0]?.date ?? '';

/**
 * A word problem with fractions (part 2, station 10). Its text, 'r4.x.<id>',
 * may use {a} (a child's name), {x} and {y} (numbers, written in parts of the
 * same size), and for 'times' {k} (how many times) and {y} (the fraction).
 */
export interface ExtraFractionStory {
  id: string;
  op: 'add' | 'sub' | 'times';
  /** The sizes of parts its numbers come in (2 halves, 3 thirds…). */
  dens: readonly number[];
}

export const EXTRA_FRACTION_STORIES: readonly ExtraFractionStory[] = [
  // 16/12
  { id: 'ribbon', op: 'sub', dens: [2, 3, 4, 5] },
  { id: 'trip', op: 'add', dens: [2, 4, 5, 10] },
  { id: 'cake', op: 'times', dens: [2, 3, 4] },
  // 17/12
  { id: 'lemonade', op: 'sub', dens: [2, 4, 10] },
  { id: 'soil', op: 'times', dens: [2, 3, 4] },
  // 18/12
  { id: 'run', op: 'add', dens: [2, 4, 5, 10] },
  { id: 'fishfood', op: 'times', dens: [2, 3, 4] },
  // 19/12
  { id: 'paint', op: 'sub', dens: [2, 4, 5, 10] },
  { id: 'pizza', op: 'times', dens: [2, 4, 8] },
  // 21/12
  { id: 'fruitsalad', op: 'add', dens: [2, 4, 5, 10] },
  { id: 'dogfood', op: 'times', dens: [2, 3, 4] },
  // 23/12
  { id: 'bakery', op: 'sub', dens: [2, 4, 5, 10] },
  { id: 'bike', op: 'times', dens: [2, 4, 5] },
  // 24/12
  { id: 'soup', op: 'sub', dens: [2, 4, 5, 10] },
  { id: 'honey', op: 'add', dens: [2, 4, 5, 10] },
  { id: 'kites', op: 'times', dens: [2, 3, 4, 5] },
  // 25/12
  { id: 'kayak', op: 'add', dens: [2, 4, 5, 10] },
  { id: 'rice', op: 'times', dens: [2, 3, 4] },
  // 26/12
  { id: 'watering', op: 'sub', dens: [2, 4, 5, 10] },
  { id: 'chess', op: 'times', dens: [2, 3, 4] },
];

/** What one two-step story asks, and how it is solved. */
export interface TwoStepMade {
  /** For the text 'r4.x.<id>'. */
  params: Record<string, string | number>;
  /** The first step, shown as the second hint (6 × 8 = 48). */
  first: string;
  /** The whole exercise, with "?" for the answer. */
  display: string;
  answer: number;
  /** Two solved stories of the same kind with other answers (one is shown). */
  examples: readonly [string, string];
}

/** A word problem in two steps (natural numbers, station 10). Its answer is below 1000. */
export interface ExtraTwoStep {
  id: string;
  make: (rng: Rng) => TwoStepMade;
}

export const EXTRA_TWO_STEP: readonly ExtraTwoStep[] = [
  // 16/12
  {
    id: 'cookies',
    make: (rng) => {
      const k = randInt(rng, 2, 6);
      const n = pick(rng, [6, 8, 9, 10, 12]);
      const m = randInt(rng, 3, k * n - 4);
      return {
        params: { k, n, m },
        first: `${k} × ${n} = ${k * n}`,
        display: `${k} × ${n} − ${m} = ?`,
        answer: k * n - m,
        examples: ['3 × 10 − 7 = 23', '4 × 6 − 5 = 19'],
      };
    },
  },
  {
    id: 'tickets',
    make: (rng) => {
      const p = pick(rng, [15, 20, 25, 30, 35, 40]);
      const k = randInt(rng, 2, 5);
      const paid = Math.ceil((k * p + 1) / 50) * 50;
      return {
        params: { p, k, c: paid },
        first: `${k} × ${p} = ${k * p}`,
        display: `${paid} − ${k} × ${p} = ?`,
        answer: paid - k * p,
        examples: ['100 − 3 × 20 = 40', '200 − 4 × 35 = 60'],
      };
    },
  },
  // 17/12
  {
    id: 'library',
    make: (rng) => {
      const k = randInt(rng, 3, 6);
      const q = randInt(rng, 6, 25);
      const x = randInt(rng, 5, k * q - 5);
      const y = k * q - x;
      return {
        params: { x, y, k },
        first: `${x} + ${y} = ${k * q}`,
        display: `(${x} + ${y}) ÷ ${k} = ?`,
        answer: q,
        examples: ['(20 + 16) ÷ 4 = 9', '(25 + 17) ÷ 6 = 7'],
      };
    },
  },
  {
    id: 'rabbits',
    make: (rng) => {
      const k = randInt(rng, 2, 6);
      const n = pick(rng, [3, 4, 5, 6, 8]);
      const m = randInt(rng, 2, 12);
      return {
        params: { k, n, m },
        first: `${k} × ${n} = ${k * n}`,
        display: `${k} × ${n} + ${m} = ?`,
        answer: k * n + m,
        examples: ['3 × 4 + 5 = 17', '5 × 6 + 3 = 33'],
      };
    },
  },
  // 18/12
  {
    id: 'eggs',
    make: (rng) => {
      const k = pick(rng, [6, 10, 12]);
      const q = randInt(rng, 3, 20);
      const y = randInt(rng, 2, 15);
      const x = k * q + y;
      return {
        params: { x, y, k },
        first: `${x} − ${y} = ${k * q}`,
        display: `(${x} − ${y}) ÷ ${k} = ?`,
        answer: q,
        examples: ['(40 − 4) ÷ 6 = 6', '(130 − 10) ÷ 12 = 10'],
      };
    },
  },
  {
    id: 'sportshop',
    make: (rng) => {
      const k = randInt(rng, 2, 6);
      const p = pick(rng, [15, 20, 25, 30, 40, 45]);
      const m = randInt(rng, 10, 40);
      return {
        params: { k, p, m },
        first: `${k} × ${p} = ${k * p}`,
        display: `${k} × ${p} + ${m} = ?`,
        answer: k * p + m,
        examples: ['3 × 20 + 15 = 75', '4 × 25 + 30 = 130'],
      };
    },
  },
  // 19/12
  {
    id: 'chairs',
    make: (rng) => {
      const k = randInt(rng, 3, 9);
      const q = randInt(rng, 8, 25);
      const m = randInt(rng, 1, q - 1);
      return {
        params: { x: k * q, k, m },
        first: `${k * q} ÷ ${k} = ${q}`,
        display: `${k * q} ÷ ${k} − ${m} = ?`,
        answer: q - m,
        examples: ['40 ÷ 5 − 3 = 5', '60 ÷ 6 − 4 = 6'],
      };
    },
  },
  {
    id: 'cards',
    make: (rng) => {
      const x = randInt(rng, 10, 40);
      const y = randInt(rng, 2, x - 3);
      const k = pick(rng, [4, 5, 6, 8, 10]);
      return {
        params: { x, y, k },
        first: `${x} − ${y} = ${x - y}`,
        display: `(${x} − ${y}) × ${k} = ?`,
        answer: (x - y) * k,
        examples: ['(12 − 4) × 5 = 40', '(20 − 13) × 6 = 42'],
      };
    },
  },
  // 21/12
  {
    id: 'museum',
    make: (rng) => {
      const k = randInt(rng, 4, 8);
      const q = randInt(rng, 4, 12);
      const p = randInt(rng, 2, 5);
      return {
        params: { x: k * q, k, p },
        first: `${k * q} ÷ ${k} = ${q}`,
        display: `(${k * q} ÷ ${k}) × ${p} = ?`,
        answer: q * p,
        examples: ['(24 ÷ 6) × 3 = 12', '(30 ÷ 5) × 4 = 24'],
      };
    },
  },
  {
    id: 'lockers',
    make: (rng) => {
      const k = randInt(rng, 3, 8);
      const n = pick(rng, [6, 8, 10, 12]);
      const m = randInt(rng, 3, k * n - 2);
      return {
        params: { k, n, m },
        first: `${k} × ${n} = ${k * n}`,
        display: `${k} × ${n} − ${m} = ?`,
        answer: k * n - m,
        examples: ['4 × 8 − 9 = 23', '5 × 10 − 12 = 38'],
      };
    },
  },
  // 23/12
  {
    id: 'flowers',
    make: (rng) => {
      const x = randInt(rng, 3, 20);
      const y = randInt(rng, 3, 20);
      const k = pick(rng, [5, 6, 7, 8, 10]);
      return {
        params: { x, y, k },
        first: `${x} + ${y} = ${x + y}`,
        display: `(${x} + ${y}) × ${k} = ?`,
        answer: (x + y) * k,
        examples: ['(4 + 3) × 5 = 35', '(6 + 2) × 8 = 64'],
      };
    },
  },
  {
    id: 'camp',
    make: (rng) => {
      const k = randInt(rng, 3, 8);
      const q = randInt(rng, 6, 15);
      const m = randInt(rng, 2, 6);
      return {
        params: { x: k * q, k, m },
        first: `${k * q} ÷ ${k} = ${q}`,
        display: `${k * q} ÷ ${k} + ${m} = ?`,
        answer: q + m,
        examples: ['40 ÷ 5 + 3 = 11', '36 ÷ 4 + 5 = 14'],
      };
    },
  },
  // 24/12
  {
    id: 'beads',
    make: (rng) => {
      const k = randInt(rng, 3, 8);
      const n = pick(rng, [10, 12, 15, 20]);
      const left = randInt(rng, 5, 60);
      const x = k * n + left;
      return {
        params: { x, k, n },
        first: `${k} × ${n} = ${k * n}`,
        display: `${x} − ${k} × ${n} = ?`,
        answer: left,
        examples: ['50 − 4 × 10 = 10', '70 − 3 × 15 = 25'],
      };
    },
  },
  {
    id: 'choir',
    make: (rng) => {
      const k = randInt(rng, 3, 6);
      const q = randInt(rng, 7, 15);
      const x = randInt(rng, 8, k * q - 8);
      const y = k * q - x;
      return {
        params: { x, y, k },
        first: `${x} + ${y} = ${k * q}`,
        display: `(${x} + ${y}) ÷ ${k} = ?`,
        answer: q,
        examples: ['(15 + 17) ÷ 4 = 8', '(24 + 26) ÷ 5 = 10'],
      };
    },
  },
  {
    id: 'photos',
    make: (rng) => {
      const k = pick(rng, [4, 6, 8]);
      const q = randInt(rng, 5, 20);
      const y = randInt(rng, 3, 20);
      const x = k * q + y;
      return {
        params: { x, y, k },
        first: `${x} − ${y} = ${k * q}`,
        display: `(${x} − ${y}) ÷ ${k} = ?`,
        answer: q,
        examples: ['(45 − 9) ÷ 4 = 9', '(77 − 5) ÷ 6 = 12'],
      };
    },
  },
  // 25/12
  {
    id: 'market',
    make: (rng) => {
      const k = randInt(rng, 2, 6);
      const n = pick(rng, [5, 8, 10, 12, 15]);
      const m = randInt(rng, 3, 12);
      return {
        params: { k, n, m },
        first: `${k} × ${n} = ${k * n}`,
        display: `${k} × ${n} + ${m} = ?`,
        answer: k * n + m,
        examples: ['3 × 10 + 4 = 34', '5 × 8 + 6 = 46'],
      };
    },
  },
  {
    id: 'penguins',
    make: (rng) => {
      const k = randInt(rng, 3, 8);
      const q = randInt(rng, 6, 15);
      const m = randInt(rng, 1, 5);
      return {
        params: { x: k * q, k, m },
        first: `${k * q} ÷ ${k} = ${q}`,
        display: `${k * q} ÷ ${k} − ${m} = ?`,
        answer: q - m,
        examples: ['30 ÷ 5 − 2 = 4', '48 ÷ 6 − 3 = 5'],
      };
    },
  },
  // 26/12
  {
    id: 'pencils',
    make: (rng) => {
      const k = pick(rng, [6, 8, 10, 12]);
      const q = randInt(rng, 5, 20);
      const m = randInt(rng, 1, q - 1);
      return {
        params: { x: k * q, k, m },
        first: `${k * q} ÷ ${k} = ${q}`,
        display: `${k * q} ÷ ${k} − ${m} = ?`,
        answer: q - m,
        examples: ['48 ÷ 6 − 3 = 5', '80 ÷ 10 − 2 = 6'],
      };
    },
  },
  {
    id: 'oranges',
    make: (rng) => {
      const k = pick(rng, [4, 5, 6, 8, 10]);
      const q = randInt(rng, 5, 20);
      const x = randInt(rng, 5, k * q - 5);
      const y = k * q - x;
      return {
        params: { x, y, k },
        first: `${x} + ${y} = ${k * q}`,
        display: `(${x} + ${y}) ÷ ${k} = ?`,
        answer: q,
        examples: ['(18 + 22) ÷ 5 = 8', '(30 + 24) ÷ 6 = 9'],
      };
    },
  },
];

/** Sizes of parts in a story's numbers: one of its own, by a number that moves. */
export const storyDens = (s: ExtraFractionStory): readonly number[] =>
  s.dens.filter((d) => d >= 2 && d <= 10);

/** The numbers of the stories in parts (all of them, for the station's list). */
export function extraFractionFacts(): {
  id: string;
  op: ExtraFractionStory['op'];
  p: number;
  q: number;
  d: number;
}[] {
  const other = (b: number, d: number) => 1 + ((b * 2) % (d - 1 || 1));
  return EXTRA_FRACTION_STORIES.flatMap((s) =>
    storyDens(s).flatMap((d) =>
      range(1, d - 1).flatMap((b) => {
        if (s.op === 'times')
          return range(3, 6)
            .filter((k) => k * b >= d)
            .map((k) => ({ id: s.id, op: s.op, p: k, q: b, d }));
        if (s.op === 'add')
          return [{ id: s.id, op: s.op, p: (1 + (b % 2)) * d + b, q: d + other(b, d), d }];
        return [
          { id: s.id, op: s.op, p: (3 + (b % 3)) * d + b, q: (1 + (b % 2)) * d + other(b, d), d },
        ];
      }),
    ),
  );
}
