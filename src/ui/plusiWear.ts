/**
 * What Plusi wears, with one child everywhere on her side of the app, like his
 * colour (plusiColor.ts): one thing at a time. Three choices are open from the
 * start; the others open one by one with the star medals. Logo, entry screen
 * and parents' area keep the plain Plusi.
 */
export const PLUSI_WEAR = [
  { id: 'none', medals: 0 },
  { id: 'bow', medals: 0 },
  { id: 'cap', medals: 0 },
  { id: 'glasses', medals: 1 },
  { id: 'scarf', medals: 2 },
  { id: 'party', medals: 3 },
  { id: 'cape', medals: 4 },
  { id: 'crown', medals: 5 },
] as const;

export type PlusiWearId = (typeof PLUSI_WEAR)[number]['id'];

export function isPlusiWear(value: unknown): value is PlusiWearId {
  return PLUSI_WEAR.some((w) => w.id === value);
}

let current: PlusiWearId = 'none';
const listeners = new Set<() => void>();

/** Dresses every Plusi on the child's screens (absent: the plain one). */
export function applyPlusiWear(id: PlusiWearId | undefined): void {
  const next = id ?? 'none';
  if (next === current) return;
  current = next;
  listeners.forEach((l) => l());
}

/** For the Plusi component: told whenever what he wears changes. */
export function subscribePlusiWear(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** What the child's Plusi wears now. */
export function currentPlusiWear(): PlusiWearId {
  return current;
}
