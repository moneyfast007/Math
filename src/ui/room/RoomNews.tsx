import { useEffect, useMemo, useState } from 'react';
import { navigate } from '@/app/router';
import { t, type TranslationKey } from '@/i18n';
import { appStore, useApp } from '@/state/store';
import { roomOpened, type RoomItemId } from './room';
import { ROOM_ART } from './roomArt';

/** How long the news stays before it goes away by itself. */
export const ROOM_NEWS_MS = 6500;

/** How a thing comes in: the ball rolls, the rocket flies, everything else hops. */
function entrance(id: RoomItemId): 'roll' | 'fly' | 'hop' {
  return id === 'ball' ? 'roll' : id === 'rocket' ? 'fly' : 'hop';
}

/**
 * After a round whose stars opened something for Plusi's room: the thing comes
 * in from the right in its own way, and a small card in the middle of the screen
 * names it. It has already joined the room, at its usual place; a touch on the
 * card goes there, and left alone the card goes away. Nothing opened: nothing
 * shown. It floats over the screen, so the screen under it keeps its shape.
 */
export function RoomNews({
  profileId,
  before,
  after,
}: {
  profileId: string;
  /** Her stars before this round, and now. */
  before: number;
  after: number;
}) {
  const setRoom = useApp((s) => s.setRoom);
  const items = useMemo(() => roomOpened(before, after), [before, after]);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (items.length === 0) return;
    // What opened goes into her room, unless it is there already.
    const profile = appStore.getState().data.profiles.find((p) => p.id === profileId);
    if (profile) {
      const room = { ...profile.room };
      const fresh = items.filter((i) => room[i.id] === undefined);
      for (const i of fresh) room[i.id] = i.home;
      if (fresh.length > 0) setRoom(profileId, room);
    }
    const timer = window.setTimeout(() => setGone(true), ROOM_NEWS_MS);
    return () => window.clearTimeout(timer);
  }, [items, profileId, setRoom]);

  const first = items[0];
  if (!first || gone) return null;
  const names = items.map((i) => t(`room.item.${i.id}` as TranslationKey)).join(', ');
  return (
    <div className="room-news" aria-live="polite">
      <button
        type="button"
        className={`room-news__card room-news__card--${entrance(first.id)}`}
        onClick={() => navigate({ name: 'room' })}
      >
        <span className="room-news__run" aria-hidden="true">
          <svg
            className="room-news__art"
            viewBox={`0 0 ${first.box[0]} ${first.box[1]}`}
            focusable="false"
          >
            {ROOM_ART[first.id]}
          </svg>
        </span>
        <span className="room-news__text">
          <strong>{t('room.news', { params: { name: names } })}</strong>
          <span className="room-news__go">{t('room.news.go')}</span>
        </span>
      </button>
    </div>
  );
}
