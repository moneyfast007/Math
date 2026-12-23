import { useEffect, useMemo, useState } from 'react';
import { navigate } from '@/app/router';
import { worldsFor } from '@/engine/journey';
import { t, type TranslationKey } from '@/i18n';
import type { Profile } from '@/state/schema';
import { useActiveProfile, useApp } from '@/state/store';
import { ageBandForGrade, applyAgeBand } from '@/ui/ageBand';
import { BrandMark } from '@/ui/BrandMark';
import { buildBrain, colorOf, VIEW, type Region } from '@/ui/brain/brain';
import { applyPlusi } from '@/ui/plusiColor';
import './brain.css';

/**
 * "המוח שלי": her progress as a brain that makes connections (ui/brain/brain.ts).
 * What lit up since her last look here sparks once when she comes in. A touch
 * on a region names its world and how far she is in it.
 */
export function BrainScreen() {
  const profile = useActiveProfile();
  useEffect(() => {
    if (!profile) navigate({ name: 'home' }, { replace: true });
    else {
      applyAgeBand(ageBandForGrade(profile.grade));
      applyPlusi(profile);
    }
  }, [profile]);
  if (!profile) return null;
  return <BrainView key={profile.id} profile={profile} />;
}

const SEEN = 'plusi:brainSeen:';

/** What was lit at her last look here (in this browser): what lit up since sparks. */
function lastSeen(profileId: string): Set<string> | null {
  try {
    const raw = localStorage.getItem(SEEN + profileId);
    const list: unknown = raw ? JSON.parse(raw) : null;
    return Array.isArray(list) ? new Set(list.filter((x) => typeof x === 'string')) : null;
  } catch {
    return null;
  }
}

function remember(profileId: string, lit: string[]): void {
  try {
    localStorage.setItem(SEEN + profileId, JSON.stringify(lit));
  } catch {
    // Storage blocked: next time everything is simply shown, without sparks.
  }
}

function BrainView({ profile }: { profile: Profile }) {
  const progress = useApp((s) => s.data.progress[profile.id]);
  const brain = useMemo(
    () => buildBrain(worldsFor(profile.grade, progress)),
    [profile.grade, progress],
  );
  const litIds = useMemo(
    () => [
      ...brain.regions.flatMap((r) => r.neurons.filter((n) => n.lit).map((n) => n.id)),
      ...brain.links.filter((l) => l.lit).map((l) => l.id),
    ],
    [brain],
  );
  // Decided once when she comes in: what is new since her last look.
  const [fresh] = useState(() => {
    const before = lastSeen(profile.id);
    return new Set(before ? litIds.filter((id) => !before.has(id)) : []);
  });
  useEffect(() => remember(profile.id, litIds), [profile.id, litIds]);
  const [picked, setPicked] = useState<Region | null>(null);
  const label = (r: Region) => t(r.world.topic.labelKey as TranslationKey);

  return (
    <main className="screen brain" data-screen="brain">
      <BrandMark />
      <header className="screen__header">
        <h1 className="brain__title">{t('brain.title', { params: { name: profile.name } })}</h1>
        <button
          type="button"
          className="btn btn--secondary"
          onClick={() => navigate({ name: 'album' })}
        >
          {t('room.back')}
        </button>
      </header>

      <p className="brain__count">
        {brain.litNeurons === 0
          ? t('brain.empty')
          : t('brain.count', { params: { lights: brain.litNeurons, links: brain.litLinks } })}
      </p>

      <div className="brain__stage">
        <svg
          className="brain__svg"
          viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
          role="img"
          aria-label={t('brain.count', {
            params: { lights: brain.litNeurons, links: brain.litLinks },
          })}
        >
          <defs>
            <filter id="brain-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="2.4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <BrainShape />
          <g className="brain__links">
            {/* A bridge between worlds shows only once it is lit; a path inside a world, faintly before. */}
            {brain.links
              .filter((l) => l.lit || !l.bridge)
              .map((l) => {
                const color = colorOf(l.from.world);
                const isNew = fresh.has(l.id);
                return (
                  <line
                    key={l.id}
                    x1={l.from.x}
                    y1={l.from.y}
                    x2={l.to.x}
                    y2={l.to.y}
                    className={[
                      'brain__link',
                      l.bridge ? 'brain__link--bridge' : '',
                      l.lit ? 'brain__link--lit' : '',
                      l.strong ? 'brain__link--strong' : '',
                      isNew ? 'brain__link--new' : '',
                    ].join(' ')}
                    style={l.lit ? { stroke: l.bridge ? '#fff3b0' : color } : undefined}
                    pathLength={1}
                  />
                );
              })}
          </g>
          {brain.regions.map((r, i) => (
            <g key={r.world.topic.id} className="brain__region">
              {r.neurons.map((n) => (
                <circle
                  key={n.id}
                  cx={n.x}
                  cy={n.y}
                  r={n.lit ? 2.6 + n.stars * 0.7 : 1.8}
                  className={[
                    'brain__neuron',
                    n.lit ? 'brain__neuron--lit' : '',
                    fresh.has(n.id) ? 'brain__neuron--new' : '',
                  ].join(' ')}
                  style={n.lit ? { fill: colorOf(i) } : undefined}
                  filter={n.lit ? 'url(#brain-glow)' : undefined}
                />
              ))}
              <circle
                className="brain__hit"
                cx={r.x}
                cy={r.y}
                r={r.radius + 4}
                role="button"
                tabIndex={0}
                aria-label={`${label(r)}: ${t('brain.stations', { params: { lit: r.lit, all: r.neurons.length } })}`}
                onClick={() => setPicked(r)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setPicked(r);
                  }
                }}
              />
            </g>
          ))}
        </svg>
      </div>

      {picked ? (
        <section className="card brain__about" aria-live="polite">
          <h2 className="brain__about-title">
            <span
              className="brain__dot"
              style={{ background: colorOf(brain.regions.indexOf(picked)) }}
              aria-hidden="true"
            />
            {label(picked)}
          </h2>
          <p>{t('brain.stations', { params: { lit: picked.lit, all: picked.neurons.length } })}</p>
          {picked.joined.length > 0 ? (
            <p className="muted">
              {t('brain.joined', {
                params: {
                  worlds: picked.joined
                    .map((id) => brain.regions.find((r) => r.world.topic.id === id))
                    .filter((r): r is Region => r !== undefined)
                    .map(label)
                    .join(', '),
                },
              })}
            </p>
          ) : null}
        </section>
      ) : (
        <p className="muted brain__hint">{t('brain.hint')}</p>
      )}
    </main>
  );
}

/** The outline of a brain, two soft halves of folds, behind the points. */
function BrainShape() {
  return (
    <g className="brain__shape" aria-hidden="true">
      <path
        className="brain__outline"
        d="M62 150 C40 98 82 44 140 40 C170 18 230 16 262 36 C322 34 364 76 360 128 C380 168 352 214 308 222 C296 252 252 266 222 250 C204 268 166 268 150 248 C106 258 68 232 70 198 C46 186 44 166 62 150 Z"
      />
      <path
        className="brain__fold"
        d="M200 34 C192 80 214 120 198 160 C186 196 204 226 196 252 M104 80 C130 96 128 120 152 128 M118 196 C144 180 160 196 178 182 M252 70 C266 96 296 92 306 112 M262 196 C278 176 306 186 324 170 M86 140 C104 132 120 146 136 140 M262 140 C284 130 300 146 330 136"
      />
      <path
        className="brain__stem"
        d="M232 250 C236 272 248 286 262 292 L282 292 C270 280 264 262 266 244 Z"
      />
    </g>
  );
}
