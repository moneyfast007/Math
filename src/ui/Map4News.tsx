import { useState } from 'react';
import { navigate } from '@/app/router';
import { MAP4_VERSION } from '@/engine/topics/map4extra';
import { t, type TranslationKey } from '@/i18n';
import { openPrepNext } from '@/screens/TestPrep';

/**
 * Grade 4's test practice grows a little every day (engine/topics/map4extra.ts).
 * A child who comes back after something was added is told what, once: a card
 * in the middle of the screen, with the way there.
 *
 * What she last saw is kept in this browser, per child. Without storage she is
 * not told at all: better quiet than the same news every time.
 */

const PREFIX = 'plusi:map4seen:';

function seen(profileId: string): string | null | undefined {
  try {
    return localStorage.getItem(PREFIX + profileId);
  } catch {
    return undefined;
  }
}

function markSeen(profileId: string): void {
  try {
    localStorage.setItem(PREFIX + profileId, MAP4_VERSION);
  } catch {
    // Storage blocked: she will not be told again in this visit anyway.
  }
}

/** The start of a day ("2026-12-16"), on this device's clock. */
const dayStart = (date: string) => new Date(`${date}T00:00:00`).getTime();

/**
 * Whether to tell her now. Not on her very first visit (the journey's own welcome
 * is open then, and nothing is "new" to her): that visit only remembers the day.
 * A child from before the practice was first counted (no record yet) is told
 * once, if she was there before the newest day.
 */
function tellNow(profileId: string, createdAt: number, quiet: boolean): boolean {
  if (MAP4_VERSION === '') return false;
  const last = seen(profileId);
  if (last === undefined) return false;
  if (quiet || (last === null && createdAt >= dayStart(MAP4_VERSION))) {
    markSeen(profileId);
    return false;
  }
  return last === null || last < MAP4_VERSION;
}

export function Map4News({
  profileId,
  createdAt,
  quiet,
}: {
  profileId: string;
  /** When the child was added: one added after the newest day has nothing new to hear. */
  createdAt: number;
  /** Her first visit to the journey: remember the day, say nothing. */
  quiet: boolean;
}) {
  const [show, setShow] = useState(() => tellNow(profileId, createdAt, quiet));
  if (!show) return null;
  const close = () => {
    markSeen(profileId);
    setShow(false);
  };
  return (
    <div className="map4-news" role="dialog" aria-labelledby="map4-news-title">
      <div className="map4-news__card">
        <span className="map4-news__star" aria-hidden="true">
          ★
        </span>
        <h2 id="map4-news-title" className="map4-news__title">
          {t('map4.news.title')}
        </h2>
        <p className="map4-news__what">{t(`map4.news.${MAP4_VERSION}` as TranslationKey)}</p>
        <div className="map4-news__actions">
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => {
              close();
              openPrepNext();
              navigate({ name: 'worlds' });
            }}
          >
            {t('map4.news.go')}
          </button>
          <button type="button" className="btn btn--secondary" onClick={close}>
            {t('map4.news.later')}
          </button>
        </div>
      </div>
    </div>
  );
}
