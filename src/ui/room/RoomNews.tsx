import { navigate } from '@/app/router';
import { t, type TranslationKey } from '@/i18n';
import type { RoomItem } from './room';
import { ROOM_ART } from './roomArt';

/**
 * After a round whose stars opened something for Plusi's room: one small line
 * with its picture and name; a touch takes her there to put it in place.
 * Nothing opened: nothing shown.
 */
export function RoomNews({ items }: { items: readonly RoomItem[] }) {
  const first = items[0];
  if (!first) return null;
  const names = items.map((i) => t(`room.item.${i.id}` as TranslationKey)).join(', ');
  return (
    <button type="button" className="room-news" onClick={() => navigate({ name: 'room' })}>
      <svg
        className="room-news__art"
        viewBox={`0 0 ${first.box[0]} ${first.box[1]}`}
        aria-hidden="true"
        focusable="false"
      >
        {ROOM_ART[first.id]}
      </svg>
      {t('room.news', { params: { name: names } })}
    </button>
  );
}
