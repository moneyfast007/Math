import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { appStore } from '@/state/store';
import { makeData, makeProfile } from '@/state/testData';
import type { RoomLayout } from './room';
import { ROOM_NEWS_MS, RoomNews } from './RoomNews';

function child(room?: RoomLayout) {
  const profile = makeProfile(room ? { room } : {});
  act(() => {
    appStore.setState({
      status: 'ready',
      data: makeData({ profiles: [profile] }),
      activeProfileId: profile.id,
    });
  });
  return profile.id;
}

const news = () => document.querySelector('.room-news');
const saved = () => appStore.getState().data.profiles[0]?.room;

afterEach(() => vi.useRealTimers());

describe('<RoomNews>', () => {
  it('shows nothing, and changes nothing, when the round opened nothing', () => {
    const id = child();
    const { container } = render(<RoomNews profileId={id} before={6} after={9} />);
    expect(container).toBeEmptyDOMElement();
    expect(saved()).toBeUndefined();
  });

  it('names what opened and puts it in her room; a touch goes there', () => {
    const id = child({ bed: { x: 30, y: 80 } });
    render(<RoomNews profileId={id} before={3} after={6} />);
    expect(news()).toHaveTextContent('חדש בחדר של פלוסי: כדור!');
    // The ball joined at its usual place; what she had arranged stays as it was.
    expect(saved()).toEqual({ bed: { x: 30, y: 80 }, ball: { x: 64, y: 90 } });
    expect(document.querySelector('.room-news__card--roll')).not.toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /חדש בחדר של פלוסי: כדור!/ }));
    expect(window.location.pathname).toBe('/room');
  });

  it('names every thing when one round opened two, and leaves alone one she already placed', () => {
    const id = child({ ball: { x: 20, y: 70 } });
    render(<RoomNews profileId={id} before={4} after={12} />);
    expect(news()).toHaveTextContent('חדש בחדר של פלוסי: כדור, עציץ!');
    expect(saved()).toEqual({ ball: { x: 20, y: 70 }, plant: { x: 89, y: 74 } });
  });

  it('goes away by itself after a while', () => {
    vi.useFakeTimers();
    const id = child();
    render(<RoomNews profileId={id} before={3} after={6} />);
    expect(news()).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(ROOM_NEWS_MS - 1);
    });
    expect(news()).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(news()).toBeNull();
  });
});
