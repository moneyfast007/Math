import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { emptyProgress, emptyTopicStats } from '@/state/schema';
import { appStore } from '@/state/store';
import { makeData, makeProfile } from '@/state/testData';
import { RoomScreen } from './RoomScreen';

/** A gan hova child who finished her first world with three stars everywhere: 33 stars. */
function open() {
  const profile = makeProfile({ grade: 0 });
  const progress = emptyProgress();
  const stars: Record<string, number> = { review: 3 };
  for (let level = 1; level <= 10; level++) stars[String(level)] = 3;
  progress.topics['count-10'] = {
    ...emptyTopicStats(10),
    completedLevels: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    reviewPassed: true,
    stars,
  };
  act(() => {
    appStore.setState({
      status: 'ready',
      data: makeData({ profiles: [profile], progress: { [profile.id]: progress } }),
      activeProfileId: profile.id,
    });
  });
  return render(<RoomScreen />);
}

const saved = () => appStore.getState().data.profiles[0];

describe('<RoomScreen>', () => {
  it('starts with Plusi alone; her stars open things, and her world brought a friend', () => {
    const { container } = open();
    expect(screen.getByRole('heading', { level: 1, name: 'החדר של פלוסי' })).toBeInTheDocument();
    expect(container.querySelectorAll('.room__piece')).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'פלוסי' })).toBeInTheDocument();
    // 33 stars: the rug, the bed, the picture, the ball, the plant, the lamp and the flags; and one friend.
    expect(screen.getAllByRole('button', { name: /: להכניס לחדר$/ })).toHaveLength(8);
    const closed = screen.getAllByRole('button', { name: /נפתח ב־\d+ כוכבים$/ });
    expect(closed).toHaveLength(5);
    for (const thing of closed) expect(thing).toBeDisabled();
    expect(screen.getByRole('button', { name: 'כוננית ספרים, נפתח ב־45 כוכבים' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'חזרה לאלבום' })).toBeInTheDocument();
  });

  it('a touch puts a thing in the room, the arrows move it, and a second touch takes it out', () => {
    open();
    fireEvent.click(screen.getByRole('button', { name: 'מיטה: להכניס לחדר' }));
    expect(saved()?.room).toEqual({ bed: { x: 21, y: 80 } });
    const bed = screen.getByRole('button', { name: 'מיטה' });
    expect(bed).toHaveStyle({ left: '21%', top: '80%' });

    fireEvent.keyDown(bed, { key: 'ArrowRight' });
    fireEvent.keyDown(bed, { key: 'ArrowDown' });
    expect(saved()?.room).toEqual({ bed: { x: 23, y: 82 } });
    // A thing on the floor cannot be walked up the wall.
    for (let i = 0; i < 20; i++) fireEvent.keyDown(bed, { key: 'ArrowUp' });
    expect(saved()?.room?.['bed']).toEqual({ x: 23, y: 64 });

    const take = screen.getByRole('button', { name: 'מיטה: להוציא מהחדר' });
    expect(take).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(take);
    expect(screen.queryByRole('button', { name: 'מיטה' })).not.toBeInTheDocument();
    expect(saved()).not.toHaveProperty('room');
  });

  it('a friend comes in too, and Plusi himself can be moved', () => {
    open();
    const things = screen.getAllByRole('button', { name: /: להכניס לחדר$/ });
    const friend = things[things.length - 1];
    if (!friend) throw new Error('no friend');
    fireEvent.click(friend);
    const ids = Object.keys(saved()?.room ?? {});
    expect(ids).toHaveLength(1);
    expect(ids[0]).toMatch(/^pal:[a-z]+$/);

    fireEvent.keyDown(screen.getByRole('button', { name: 'פלוסי' }), { key: 'ArrowLeft' });
    expect(saved()?.room?.['plusi']).toEqual({ x: 48, y: 82 });
  });

  it('opens with the room she left', () => {
    const profile = makeProfile({ grade: 0, room: { rug: { x: 30, y: 90 } } });
    act(() => {
      appStore.setState({
        status: 'ready',
        data: makeData({ profiles: [profile] }),
        activeProfileId: profile.id,
      });
    });
    render(<RoomScreen />);
    expect(screen.getByRole('button', { name: 'שטיח' })).toHaveStyle({ left: '30%', top: '90%' });
    expect(screen.getByRole('button', { name: 'שטיח: להוציא מהחדר' })).toBeInTheDocument();
  });
});
