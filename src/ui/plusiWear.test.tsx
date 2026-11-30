import { act, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { createMemoryStorage } from '@/state/storage';
import { createAppStore } from '@/state/store';
import { makeData, makeProfile } from '@/state/testData';
import { parseAppData } from '@/state/validate';
import { Plusi } from './Plusi';
import { PLUSI_COLORS } from './plusiColor';
import { applyPlusiWear, isPlusiWear, PLUSI_WEAR } from './plusiWear';

afterEach(() => applyPlusiWear(undefined));

function worn(container: HTMLElement): string | null {
  return container.querySelector('svg')?.getAttribute('data-wear') ?? null;
}

describe("Plusi's clothes", () => {
  it('opens three from the start and the others with the same medals as the colours', () => {
    expect(PLUSI_WEAR.filter((w) => w.medals === 0).map((w) => w.id)).toEqual([
      'none',
      'bow',
      'cap',
    ]);
    expect(PLUSI_WEAR.map((w) => w.medals)).toEqual(PLUSI_COLORS.map((c) => c.medals));
    expect(isPlusiWear('crown')).toBe(true);
    expect(isPlusiWear('wings')).toBe(false);
  });

  it("dresses every Plusi on the child's screens, and undresses him again", () => {
    const { container } = render(<Plusi decorative />);
    expect(worn(container)).toBeNull();
    act(() => applyPlusiWear('crown'));
    expect(worn(container)).toBe('crown');
    act(() => applyPlusiWear(undefined));
    expect(worn(container)).toBeNull();
  });

  it('a Plusi told what to wear ignores her choice (the logo, the picker)', () => {
    applyPlusiWear('cape');
    const plain = render(<Plusi decorative wear="none" />);
    expect(worn(plain.container)).toBeNull();
    const scarf = render(<Plusi decorative wear="scarf" />);
    expect(worn(scarf.container)).toBe('scarf');
  });

  it('draws something for every choice but "none", in every mood', () => {
    for (const w of PLUSI_WEAR) {
      for (const mood of ['happy', 'thinking', 'cheering', 'calm'] as const) {
        const plain = render(<Plusi decorative mood={mood} wear="none" />);
        const dressed = render(<Plusi decorative mood={mood} wear={w.id} />);
        const more =
          dressed.container.querySelectorAll('svg *').length -
          plain.container.querySelectorAll('svg *').length;
        if (w.id === 'none') expect(more).toBe(0);
        else expect(more).toBeGreaterThan(0);
        plain.unmount();
        dressed.unmount();
      }
    }
  });

  it('is saved with the child, and "none" takes the field away', async () => {
    const store = createAppStore(createMemoryStorage(makeData({ profiles: [makeProfile()] })));
    await store.getState().hydrate();
    store.getState().setPlusiWear('p1', 'glasses');
    expect(store.getState().data.profiles[0]?.plusiWear).toBe('glasses');
    store.getState().setPlusiWear('p1', 'none');
    expect(store.getState().data.profiles[0]).not.toHaveProperty('plusiWear');
    store.getState().setPlusiWear('nobody', 'cap');
    expect(store.getState().data.profiles).toHaveLength(1);
  });

  it('comes back from saved data; an unknown one, or "none", is left out', () => {
    const data = makeData({
      profiles: [
        makeProfile({ plusiWear: 'party' }),
        { ...makeProfile({ id: 'p2' }), plusiWear: 'wings' } as never,
        makeProfile({ id: 'p3', plusiWear: 'none' }),
        makeProfile({ id: 'p4' }),
      ],
    });
    const result = parseAppData(JSON.parse(JSON.stringify(data)));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.profiles[0]?.plusiWear).toBe('party');
    for (const i of [1, 2, 3]) expect(result.data.profiles[i]).not.toHaveProperty('plusiWear');
  });
});
