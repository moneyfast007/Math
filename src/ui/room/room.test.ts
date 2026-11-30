import { describe, expect, it } from 'vitest';
import { createMemoryStorage } from '@/state/storage';
import { createAppStore } from '@/state/store';
import { makeData, makeProfile } from '@/state/testData';
import { parseAppData } from '@/state/validate';
import { parseRoom, ROOM_IDS, ROOM_ITEMS, roomItem, roomOpened, roomSpot } from './room';

describe("Plusi's room", () => {
  it('has three things from the start, and the rest open with more and more stars', () => {
    expect(ROOM_ITEMS.filter((i) => i.stars === 0).map((i) => i.id)).toEqual([
      'rug',
      'bed',
      'picture',
    ]);
    const stars = ROOM_ITEMS.map((i) => i.stars);
    expect([...stars].sort((a, b) => a - b)).toEqual(stars);
    expect(ROOM_ITEMS.map((i) => i.id)).toEqual([...ROOM_IDS]);
  });

  it('knows what a round opened: more stars than before, no more than now', () => {
    const ids = (before: number, after: number) => roomOpened(before, after).map((i) => i.id);
    expect(ids(3, 6)).toEqual(['ball']);
    expect(ids(4, 12)).toEqual(['ball', 'plant']);
    expect(ids(5, 9)).toEqual([]);
    expect(ids(0, 0)).toEqual([]);
    expect(ids(129, 132)).toEqual(['rocket']);
    // What was open from the start is never news.
    expect(ids(0, 3)).toEqual([]);
  });

  it('every thing first stands inside its own part of the room', () => {
    for (const i of ROOM_ITEMS) expect(roomSpot(i.zone, i.home.x, i.home.y)).toEqual(i.home);
  });

  it('keeps a thing on the wall on the wall, and one on the floor on the floor', () => {
    expect(roomSpot('wall', 50, 90)).toEqual({ x: 50, y: 44 });
    expect(roomSpot('wall', -20, 0)).toEqual({ x: 6, y: 8 });
    expect(roomSpot('floor', 50, 10)).toEqual({ x: 50, y: 64 });
    expect(roomSpot('floor', 300, 300)).toEqual({ x: 95, y: 98 });
    expect(roomSpot('floor', 33.3333, 77.7777)).toEqual({ x: 33.3, y: 77.8 });
  });

  it('reads a saved room, leaving out what it does not know', () => {
    expect(
      parseRoom({
        bed: { x: 30, y: 80 },
        clock: { x: 30, y: 99 },
        plusi: { x: 10, y: 70 },
        'pal:spark': { x: 60, y: 90 },
        piano: { x: 50, y: 80 },
        'pal:<script>': { x: 50, y: 80 },
        ball: { x: 'left', y: 80 },
        lamp: { x: Number.NaN, y: 80 },
        rug: null,
      }),
    ).toEqual({
      bed: { x: 30, y: 80 },
      clock: { x: 30, y: 44 },
      plusi: { x: 10, y: 70 },
      'pal:spark': { x: 60, y: 90 },
    });
    for (const nothing of [undefined, null, 'room', 7, [], {}, { piano: { x: 1, y: 1 } }]) {
      expect(parseRoom(nothing)).toBeUndefined();
    }
    expect(roomItem('bed')?.zone).toBe('floor');
    expect(roomItem('piano')).toBeUndefined();
  });

  it('is saved with the child, and an empty room takes the field away', async () => {
    const store = createAppStore(createMemoryStorage(makeData({ profiles: [makeProfile()] })));
    await store.getState().hydrate();
    store.getState().setRoom('p1', { bed: { x: 30, y: 80 } });
    expect(store.getState().data.profiles[0]?.room).toEqual({ bed: { x: 30, y: 80 } });
    const same = store.getState().data;
    store.getState().setRoom('p1', { bed: { x: 30, y: 80 } });
    expect(store.getState().data).toBe(same);
    store.getState().setRoom('p1', {});
    expect(store.getState().data.profiles[0]).not.toHaveProperty('room');
  });

  it('comes back from saved data; older profiles without a room stay valid', () => {
    const data = makeData({
      profiles: [
        makeProfile({ room: { bed: { x: 30, y: 80 }, picture: { x: 70, y: 20 } } }),
        { ...makeProfile({ id: 'p2' }), room: 'a mess' } as never,
        makeProfile({ id: 'p3' }),
      ],
    });
    const result = parseAppData(JSON.parse(JSON.stringify(data)));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.profiles[0]?.room).toEqual({
      bed: { x: 30, y: 80 },
      picture: { x: 70, y: 20 },
    });
    expect(result.data.profiles[1]).not.toHaveProperty('room');
    expect(result.data.profiles[2]).not.toHaveProperty('room');
  });
});
