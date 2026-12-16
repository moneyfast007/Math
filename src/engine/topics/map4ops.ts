import { displayFraction as f, displayMixed } from '@/lang/fractions';
import {
  CHARACTERS,
  closed,
  defineTopic,
  exercise,
  labelledChoices,
  numpad,
  open,
  range,
} from '../build';
import type { Character } from '../build';
import { pick } from '../rng';
import type { Exercise, Hint, Rng } from '../types';
import { fractionMulDiv } from './fractionMulDiv';
import { extraFractionFacts } from './map4extra';
import { borrowed, choicesOf, either, note, said, solved, tx } from './map4';

/**
 * Grade 4's test practice, part 2 of three (beside the journey, Topic.track):
 * "חיבור, חיסור וכפל שברים", for the winter test. What the first part (fractions
 * and mixed numbers) and the year worlds leave out: fractions in sequences,
 * adding and taking away fractions, mixed numbers and wholes (same parts), a
 * fraction times a whole, and word problems with all of them.
 *
 * Silent, like the other two: shown only. A number is kept in its own parts
 * (2/4 stays 2/4, 1 4/4 is 2), as the grade-4 books write sums of the same parts.
 */

const ID = 'map4-ops';
const L = (n: number) => `level.map4o.${n}`;
const DENS = [2, 3, 4, 5, 6, 8, 10];

/** A number counted in parts of `d` (11 quarters: "2 3/4"), as the screen writes it. */
export function label(units: number, d: number): string {
  const whole = Math.floor(units / d);
  const rest = units % d;
  if (rest === 0) return String(whole);
  return whole === 0 ? f(rest, d) : displayMixed(whole, rest, d);
}

/** What a worked example ends with (after its last "="). */
const end = (example: string) => (example.split('=').pop() ?? '').replace(/[\s,]/g, '');

/** A worked example that does not end with this answer (the first that does not). */
function exampleNot(answer: string, ...examples: string[]): string {
  const right = answer.replace(/[\s,]/g, '');
  return examples.find((x) => end(x) !== right) ?? (examples[0] as string);
}

/** Wrong labels: other numbers of parts, never zero or below, never the right one. */
const others = (right: number, d: number, units: readonly number[]) =>
  units.filter((u) => u > 0 && u !== right).map((u) => label(u, d));

/** Choices for an answer counted in parts of `d`, with the slips given first. */
function partsChoices(rng: Rng, right: number, d: number, slips: readonly string[]) {
  return choicesOf(rng, label(right, d), [
    ...slips,
    ...others(right, d, [right + 1, right - 1, right + d, right - d]),
  ]);
}

/* ---------- 1–2. Fractions in sequences ---------- */

interface SeqFact {
  d: number;
  /** The step, in parts. */
  s: number;
  /** The smallest number of the sequence, in parts. */
  a: number;
  up: boolean;
}

const SEQ_FACTS: SeqFact[] = DENS.flatMap((d) =>
  (d >= 6 ? [1, 2, 3] : d >= 3 ? [1, 2] : [1]).flatMap((s) =>
    range(1, d).flatMap((a) => [
      { d, s, a, up: true },
      { d, s, a, up: false },
    ]),
  ),
);

/** The five numbers, in parts, in the order the sequence goes. */
const termsOf = ({ s, a, up }: SeqFact) =>
  range(0, 4).map((i) => ({ u: up ? a + i * s : a + (4 - i) * s }));

/**
 * The next number of a sequence of fractions (`gap` 4), or one in its middle
 * (`gap` 1 to 3): 1/4, 2/4, 3/4, 1, ?. The slips: the step taken twice, the
 * sequence turned round, a part too many or too few.
 */
function fractionSequence(fact: SeqFact, gap: number, rng: Rng): Exercise {
  const { d, s, up } = fact;
  const all = termsOf(fact).map((x) => x.u);
  const right = all[gap] as number;
  const sign = up ? 1 : -1;
  const prev = all[gap - 1] as number;
  const { labels, answer } = partsChoices(rng, right, d, [
    ...others(right, d, [prev + 2 * s * sign, prev - s * sign]),
  ]);
  const display = all.map((u, i) => (i === gap ? '?' : label(u, d))).join(' ,  ');
  const prompt = tx(gap === 4 ? 'r4.seq.next.prompt' : 'r4.seq.gap.prompt');
  // A sequence of other parts, never this one (its cards are not an equation).
  const ex = d === 5 ? '1/3 ,  2/3 ,  1 ,  1 1/3' : '1/5 ,  2/5 ,  3/5 ,  4/5 ,  1';
  return exercise({
    factId: `r4fseq:${gap === 4 ? 'next' : gap}:${all.join(',')}/${d}`,
    topicId: ID,
    level: gap === 4 ? 1 : 2,
    prompt,
    display,
    spoken: said(`${prompt} ${display}`),
    answer,
    input: labelledChoices(labels),
    hints: [
      note('r4.seq.hint1'),
      note(up ? 'r4.seq.hint2Up' : 'r4.seq.hint2Down', { step: label(s, d) }),
      solved(ex),
    ],
    solution: said(display.replace('?', label(right, d))),
  });
}

/* ---------- 3–4. Adding and taking away fractions with the same parts ---------- */

/** 3/5 + 4/5: on the pad when the sum is under one (?/5), else chosen (1 2/5). */
function sameParts(x: number, y: number, d: number, add: boolean, rng: Rng): Exercise {
  const right = add ? x + y : x - y;
  const sym = add ? '+' : '−';
  const pad = right < d;
  // Adding the denominators too is the slip of slips.
  const choice = pad ? null : partsChoices(rng, right, d, [f(x + y, 2 * d)]);
  const display = `${f(x, d)} ${sym} ${f(y, d)} = ${pad ? `?/${d}` : '?'}`;
  const ex = add
    ? exampleNot(f(right, d), '1/5 + 2/5 = 3/5', '2/7 + 3/7 = 5/7')
    : exampleNot(f(right, d), '5/6 − 2/6 = 3/6', '7/8 − 3/8 = 4/8');
  const exMore = exampleNot(label(right, d), '3/4 + 3/4 = 6/4 = 1 2/4', '4/5 + 3/5 = 7/5 = 1 2/5');
  return exercise({
    factId: `r4same:${x}${sym}${y}/${d}`,
    topicId: ID,
    level: add ? 3 : 4,
    prompt: tx('r4.ops.prompt'),
    display,
    spoken: said(display),
    answer: choice ? choice.answer : right,
    operation: add ? 'add' : 'sub',
    input: choice ? labelledChoices(choice.labels) : numpad(2),
    hints: [
      note('r4.story.hint1'),
      pad ? note('r4.ops.hintParts', { d }) : note('r4.ops.hintWhole', { whole: f(d, d) }),
      solved(pad ? ex : exMore),
    ],
    solution: said(display.replace(pad ? `?/${d}` : '?', pad ? f(right, d) : label(right, d))),
  });
}

const SAME_ADD = DENS.filter((d) => d > 2).flatMap((d) =>
  range(1, d - 1).flatMap((x) =>
    range(1, d - 1)
      .filter((y) => y <= x)
      .map((y) => ({ x, y, d })),
  ),
);
const SAME_SUB = DENS.filter((d) => d > 2).flatMap((d) =>
  range(2, d - 1).flatMap((x) => range(1, x - 1).map((y) => ({ x, y, d }))),
);

/* ---------- 5–7. Mixed numbers and wholes ---------- */

interface MixedFact {
  /** Both numbers, in parts of `d`. */
  p: number;
  q: number;
  d: number;
  add: boolean;
}

/**
 * 2 3/4 + 1 2/4, 3 1/4 − 1 3/4, 4 − 1 2/3. The slips: the wholes not carried
 * (or not borrowed), the small part taken from the big one.
 */
function mixedSum({ p, q, d, add }: MixedFact, level: number, rng: Rng): Exercise {
  const right = add ? p + q : p - q;
  const sym = add ? '+' : '−';
  const [pw, pr] = [Math.floor(p / d), p % d];
  const [qw, qr] = [Math.floor(q / d), q % d];
  // Adding: the whole the parts made, left out. Taking away: the small part taken from
  // the big one, or the whole not broken into parts.
  let slips: string[] = [];
  if (add && pr + qr >= d) slips = others(right, d, [right - d]);
  if (!add && pr < qr) slips = others(right, d, [(pw - qw) * d + (qr - pr), right + d]);
  const { labels, answer } = partsChoices(rng, right, d, slips);
  const display = `${label(p, d)} ${sym} ${label(q, d)} = ?`;
  const borrow = !add && pr < qr;
  const carry = add && pr + qr >= d;
  const hint2 = borrow
    ? note('r4.mix.hintBorrow', { whole: f(d, d) })
    : carry
      ? note('r4.ops.hintWhole', { whole: f(d, d) })
      : note('r4.mix.hintApart');
  const ex = exampleNot(
    label(right, d),
    ...(add
      ? ['1 3/5 + 2 4/5 = 3 7/5 = 4 2/5', '2 2/3 + 1 2/3 = 3 4/3 = 4 1/3']
      : level === 7
        ? ['3 − 1 1/4 = 2 4/4 − 1 1/4 = 1 3/4', '4 − 2 2/5 = 3 5/5 − 2 2/5 = 1 3/5']
        : ['4 1/5 − 1 3/5 = 3 6/5 − 1 3/5 = 2 3/5', '3 1/4 − 1 3/4 = 2 5/4 − 1 3/4 = 1 2/4']),
  );
  return exercise({
    factId: `r4mix${level}:${label(p, d)}${sym}${label(q, d)}`,
    topicId: ID,
    level,
    prompt: tx('r4.ops.prompt'),
    display,
    spoken: said(display),
    answer,
    operation: add ? 'add' : 'sub',
    input: labelledChoices(labels),
    hints: [note(level === 7 ? 'r4.whole.hint1' : 'r4.mix.hint1'), hint2, solved(ex)],
    solution: said(display.replace('?', label(right, d))),
  });
}

const MIXED_DENS = [2, 3, 4, 5, 6, 8];
const parts = (whole: number, rest: number, d: number) => whole * d + rest;

const MIXED_ADD: MixedFact[] = MIXED_DENS.flatMap((d) =>
  range(1, 3).flatMap((a) =>
    range(1, 2).flatMap((c) =>
      range(1, d - 1).flatMap((b) =>
        range(1, d - 1)
          // Every second pair of parts: enough of both kinds, not hundreds.
          .filter((e) => (b + e + a + c) % 2 === 0)
          .map((e) => ({ p: parts(a, b, d), q: parts(c, e, d), d, add: true })),
      ),
    ),
  ),
);

const MIXED_SUB: MixedFact[] = MIXED_DENS.flatMap((d) =>
  range(2, 4).flatMap((a) =>
    range(1, a - 1).flatMap((c) =>
      range(1, d - 1).flatMap((b) =>
        range(1, d - 1)
          .filter((e) => e !== b && (b + e + a + c) % 2 === 0)
          .map((e) => ({ p: parts(a, b, d), q: parts(c, e, d), d, add: false })),
      ),
    ),
  ),
);

/** A whole and a fraction: 3 − 1/4, 4 − 1 2/3, 2 + 1 3/5. */
const WHOLE_FACTS: MixedFact[] = MIXED_DENS.flatMap((d) =>
  range(1, d - 1).flatMap((b) => [
    { p: parts(1 + (b % 3), 0, d), q: b, d, add: false },
    { p: parts(3 + (b % 2), 0, d), q: parts(1 + (b % 2), b, d), d, add: false },
    { p: parts(2 + (b % 3), 0, d), q: parts(1, b, d), d, add: true },
  ]),
);

/* ---------- 9. A fraction times a whole, in wholes ---------- */

/**
 * 3 × 2/5 = 1 1/5. The slips: both numbers times the whole (6/15), the whole
 * written in front (3 2/5), a part too many or too few.
 */
function timesWhole(k: number, n: number, d: number, rng: Rng): Exercise {
  const right = k * n;
  const { labels, answer } = partsChoices(rng, right, d, [
    f(k * n, k * d),
    ...others(right, d, [parts(k, n, d)]),
  ]);
  const display = `${k} × ${f(n, d)} = ?`;
  const ex = exampleNot(label(right, d), '3 × 3/4 = 9/4 = 2 1/4', '2 × 2/3 = 4/3 = 1 1/3');
  return exercise({
    factId: `r4times:${k}x${n}/${d}`,
    topicId: ID,
    level: 9,
    prompt: tx('r4.ops.prompt'),
    display,
    spoken: said(display),
    answer,
    operation: 'mul',
    input: labelledChoices(labels),
    hints: [
      note('r4.times.hint1', { k, frac: f(n, d) }),
      note('r4.times.hint2', { all: f(k * n, d), whole: f(d, d) }),
      solved(ex),
    ],
    solution: said(`${display.replace('?', `${f(right, d)} = ${label(right, d)}`)}`),
  });
}

const TIMES_FACTS = MIXED_DENS.flatMap((d) =>
  range(1, d - 1).flatMap((n) =>
    range(2, 5)
      .filter((k) => k * n > d && k * n <= 4 * d)
      .map((k) => ({ k, n, d })),
  ),
);

/* ---------- 10. Word problems ---------- */

/** The first stories, and those added day by day (map4extra.ts) as `x:<id>`. */
type StoryKind = 'walk' | 'rope' | 'water' | 'juice' | 'pizza' | `x:${string}`;

interface StoryFact {
  kind: StoryKind;
  /** A story added later: how it counts. */
  op?: 'add' | 'sub' | 'times';
  /** The numbers of the story, in parts of `d` (the juice: k glasses of n parts). */
  p: number;
  q: number;
  d: number;
}

const WALKED: Record<'f' | 'm', string> = { f: 'הלכה', m: 'הלך' };

function storyOf(fact: StoryFact, rng: Rng): Exercise {
  const { kind, p, q, d } = fact;
  const who: Character = pick(rng, CHARACTERS);
  const g = who.gender;
  const add = kind === 'walk' || kind === 'pizza' || fact.op === 'add';
  const times = kind === 'juice' || fact.op === 'times';
  const right = times ? p * q : add ? p + q : p - q;
  const prompt = kind.startsWith('x:')
    ? tx(`r4.x.${kind.slice(2)}`, {
        a: who.name,
        x: label(p, d),
        y: times ? f(q, d) : label(q, d),
        k: p,
      })
    : kind === 'walk'
      ? tx('r4.wp.walk', { a: who.name, v: WALKED[g], x: label(p, d), y: label(q, d) })
      : kind === 'pizza'
        ? tx('r4.wp.pizza', { a: who.name, x: label(p, d), y: label(q, d) })
        : kind === 'rope'
          ? tx('r4.wp.rope', { x: label(p, d), y: label(q, d) })
          : kind === 'water'
            ? tx('r4.wp.water', { x: label(p, d), y: label(q, d) })
            : tx('r4.wp.juice', { k: p, y: f(q, d) });
  const display = times
    ? `${p} × ${f(q, d)} = ?`
    : `${label(p, d)} ${add ? '+' : '−'} ${label(q, d)} = ?`;
  const slips = times ? [f(p * q, p * d)] : add ? [] : others(right, d, [right + d]);
  const { labels, answer } = partsChoices(rng, right, d, slips);
  const hint1: Hint = note(times ? 'r4.wp.hintTimes' : add ? 'r4.wp.hintAdd' : 'r4.wp.hintSub');
  return exercise({
    factId: `r4wp:${kind}:${p},${q}/${d}`,
    topicId: ID,
    level: 10,
    prompt,
    display: '',
    spoken: said(prompt),
    answer,
    operation: times ? 'mul' : add ? 'add' : 'sub',
    input: labelledChoices(labels),
    hints: [
      hint1,
      { ...note('r4.wp.hintExercise'), example: { display, spoken: display } },
      solved(
        exampleNot(
          label(right, d),
          ...(times
            ? ['4 × 3/4 = 12/4 = 3', '3 × 2/5 = 6/5 = 1 1/5']
            : add
              ? ['1 1/4 + 2 2/4 = 3 3/4', '2 1/3 + 1 1/3 = 3 2/3']
              : ['5 − 2 1/3 = 2 2/3', '4 1/4 − 1 2/4 = 2 3/4']),
        ),
      ),
    ],
    solution: said(display.replace('?', label(right, d))),
  });
}

/** Another number of parts, 1 to d − 1, that moves with `b`. */
const other = (b: number, d: number) => 1 + ((b * 2) % (d - 1));

const STORY_FACTS: StoryFact[] = [
  ...extraFractionFacts().map(({ id, op, p, q, d }) => ({ kind: `x:${id}` as const, op, p, q, d })),
  ...[2, 3, 4, 5, 10].flatMap((d) =>
    range(1, d - 1).flatMap((b) => [
      { kind: 'walk' as const, p: parts(1 + (b % 2), b, d), q: parts(2, other(b, d), d), d },
      { kind: 'water' as const, p: parts(4 + (b % 2), b, d), q: parts(1 + (b % 3), d - b, d), d },
      { kind: 'rope' as const, p: parts(3 + (b % 4), 0, d), q: parts(1 + (b % 2), b, d), d },
    ]),
  ),
  ...[2, 3, 4, 8].flatMap((d) =>
    range(1, d - 1).map((b) => ({ kind: 'pizza' as const, p: parts(1, b, d), q: other(b, d), d })),
  ),
  ...[2, 3, 4, 5, 10].flatMap((d) =>
    range(1, d - 1).flatMap((n) =>
      range(3, 6)
        .filter((k) => k * n >= d)
        .map((k) => ({ kind: 'juice' as const, p: k, q: n, d })),
    ),
  ),
];

/* ---------- The world ---------- */

/**
 * Grade 4's test practice, part 2: "חיבור, חיסור וכפל שברים". Ten stations: the
 * next number and a missing one in a sequence of fractions, adding and taking
 * away fractions of the same parts, adding and taking away mixed numbers, wholes
 * and fractions, a fraction times a whole (in parts, then in wholes), and word
 * problems with all of them.
 */
export const map4Ops = defineTopic({
  id: ID,
  labelKey: 'topic.map4.ops',
  grades: [4],
  startLevel: () => 1,
  silent: true,
  track: 'map4',
  levels: [
    closed(
      L(1),
      () => SEQ_FACTS,
      (x, rng) => fractionSequence(x, 4, rng),
    ),
    closed(
      L(2),
      () => SEQ_FACTS.map((x, i) => ({ ...x, gap: 1 + (i % 3) })),
      (x, rng) => fractionSequence(x, x.gap, rng),
    ),
    closed(
      L(3),
      () => SAME_ADD,
      (x, rng) => sameParts(x.x, x.y, x.d, true, rng),
    ),
    closed(
      L(4),
      () => SAME_SUB,
      (x, rng) => sameParts(x.x, x.y, x.d, false, rng),
    ),
    closed(
      L(5),
      () => MIXED_ADD,
      (x, rng) => mixedSum(x, 5, rng),
    ),
    closed(
      L(6),
      () => MIXED_SUB,
      (x, rng) => mixedSum(x, 6, rng),
    ),
    closed(
      L(7),
      () => WHOLE_FACTS,
      (x, rng) => mixedSum(x, 7, rng),
    ),
    // 3 × 2/5 = ?/5, and 6 × 1/3 in wholes: grade 6's first two stations, the ones grade 4 meets.
    open(L(8), either(borrowed(fractionMulDiv, 1, ID, 8), borrowed(fractionMulDiv, 2, ID, 8))),
    closed(
      L(9),
      () => TIMES_FACTS,
      (x, rng) => timesWhole(x.k, x.n, x.d, rng),
    ),
    closed(
      L(10),
      () => STORY_FACTS,
      (x, rng) => storyOf(x, rng),
    ),
  ],
});
