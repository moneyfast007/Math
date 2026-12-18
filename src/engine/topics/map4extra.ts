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
