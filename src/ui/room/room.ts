/**
 * The things of Plusi's room (screens/RoomScreen.tsx): furniture and toys that
 * open with the stars she collects (their drawings: roomArt.tsx). A thing
 * stands on the floor or hangs on the wall; she puts it where she likes.
 */
export type RoomZone = 'floor' | 'wall';

export interface RoomSpot {
  /** Per cent of the room's width and height: the middle of a thing on the wall, the feet of one on the floor. */
  x: number;
  y: number;
}

/** Where everything she put in the room stands: a thing's id, 'plusi', or 'pal:<friend>'. */
export type RoomLayout = Record<string, RoomSpot>;

export interface RoomItem {
  id: RoomItemId;
  zone: RoomZone;
  /** Stars needed to open it. */
  stars: number;
  /** Width, in per cent of the room's. */
  width: number;
  /** Lies flat on the floor: everything else stands over it. */
  flat?: boolean;
  /** Where it goes when she first takes it out. */
  home: RoomSpot;
  /** Its drawing box: width, height. */
  box: readonly [number, number];
}

/** Every thing of the room, in the order it opens. */
export const ROOM_IDS = [
  'rug',
  'bed',
  'picture',
  'ball',
  'plant',
  'lamp',
  'garland',
  'books',
  'clock',
  'toys',
  'slide',
  'rocket',
] as const;

export type RoomItemId = (typeof ROOM_IDS)[number];

export const ROOM_ITEMS: readonly RoomItem[] = [
  {
    id: 'rug',
    zone: 'floor',
    stars: 0,
    width: 40,
    flat: true,
    home: { x: 50, y: 95 },
    box: [100, 40],
  },
  {
    id: 'bed',
    zone: 'floor',
    stars: 0,
    width: 32,
    home: { x: 21, y: 80 },
    box: [100, 62],
  },
  {
    id: 'picture',
    zone: 'wall',
    stars: 0,
    width: 15,
    home: { x: 72, y: 26 },
    box: [100, 80],
  },
  {
    id: 'ball',
    zone: 'floor',
    stars: 5,
    width: 9,
    home: { x: 64, y: 90 },
    box: [100, 100],
  },
  {
    id: 'plant',
    zone: 'floor',
    stars: 10,
    width: 11,
    home: { x: 89, y: 74 },
    box: [100, 130],
  },
  {
    id: 'lamp',
    zone: 'floor',
    stars: 20,
    width: 11,
    home: { x: 41, y: 72 },
    box: [100, 210],
  },
  {
    id: 'garland',
    zone: 'wall',
    stars: 30,
    width: 44,
    home: { x: 50, y: 11 },
    box: [200, 44],
  },
  {
    id: 'books',
    zone: 'floor',
    stars: 45,
    width: 17,
    home: { x: 75, y: 72 },
    box: [100, 140],
  },
  {
    id: 'clock',
    zone: 'wall',
    stars: 60,
    width: 10,
    home: { x: 30, y: 24 },
    box: [100, 100],
  },
  {
    id: 'toys',
    zone: 'floor',
    stars: 80,
    width: 17,
    home: { x: 60, y: 76 },
    box: [100, 96],
  },
  {
    id: 'slide',
    zone: 'floor',
    stars: 100,
    width: 27,
    home: { x: 28, y: 94 },
    box: [130, 100],
  },
  {
    id: 'rocket',
    zone: 'floor',
    stars: 130,
    width: 12,
    home: { x: 90, y: 93 },
    box: [100, 170],
  },
];

/** Plusi and a friend, standing in the room: per cent of its width. */
export const PLUSI_WIDTH = 13;
export const PAL_WIDTH = 10;
export const PLUSI_HOME: RoomSpot = { x: 50, y: 82 };

/** A place inside the room for something of this kind, nearest to where she let go. */
export function roomSpot(zone: RoomZone, x: number, y: number): RoomSpot {
  const within = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
  const round = (v: number) => Math.round(v * 10) / 10;
  return zone === 'wall'
    ? { x: round(within(x, 6, 94)), y: round(within(y, 8, 44)) }
    : { x: round(within(x, 5, 95)), y: round(within(y, 64, 98)) };
}

/** The things these stars opened just now: more than she had before, no more than she has. */
export function roomOpened(before: number, after: number): RoomItem[] {
  return ROOM_ITEMS.filter((i) => i.stars > before && i.stars <= after);
}

export function roomItem(id: string): RoomItem | undefined {
  return ROOM_ITEMS.find((i) => i.id === id);
}

const MAX_PLACED = 80;

/** What a saved room holds, read safely: anything this version does not know is left out. */
export function parseRoom(value: unknown): RoomLayout | undefined {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return undefined;
  const room: RoomLayout = {};
  let n = 0;
  for (const [id, raw] of Object.entries(value as Record<string, unknown>)) {
    if (n >= MAX_PLACED) break;
    const known = id === 'plusi' || roomItem(id) !== undefined || /^pal:[a-z]{1,24}$/.test(id);
    if (!known || typeof raw !== 'object' || raw === null) continue;
    const { x, y } = raw as { x?: unknown; y?: unknown };
    if (typeof x !== 'number' || typeof y !== 'number') continue;
    if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
    const zone = roomItem(id)?.zone ?? 'floor';
    room[id] = roomSpot(zone, x, y);
    n += 1;
  }
  return n > 0 ? room : undefined;
}
