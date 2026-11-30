import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { navigate } from '@/app/router';
import { worldsFor } from '@/engine/journey';
import { t, type TranslationKey } from '@/i18n';
import { totalStars } from '@/state/progress';
import type { Profile } from '@/state/schema';
import { useActiveProfile, useApp } from '@/state/store';
import { ageBandForGrade, applyAgeBand } from '@/ui/ageBand';
import { BrandMark } from '@/ui/BrandMark';
import { Plusi } from '@/ui/Plusi';
import { applyPlusi } from '@/ui/plusiColor';
import {
  PAL_WIDTH,
  PLUSI_HOME,
  PLUSI_WIDTH,
  ROOM_ITEMS,
  roomSpot,
  type RoomLayout,
  type RoomSpot,
  type RoomZone,
} from '@/ui/room/room';
import { ROOM_ART } from '@/ui/room/roomArt';
import {
  CompanionArt,
  companionFor,
  sceneStyleForGrade,
  type CompanionId,
} from '@/ui/scenes/companions';
import './room.css';

/**
 * "החדר של פלוסי": a room of her own to arrange. Furniture and toys open with
 * the stars she collects, and every world she finishes brings its friend to
 * visit. She drags each thing to where she wants it; the row underneath says
 * what is in the room and what is still to come.
 */
export function RoomScreen() {
  const profile = useActiveProfile();
  useEffect(() => {
    if (!profile) navigate({ name: 'home' }, { replace: true });
    else {
      applyAgeBand(ageBandForGrade(profile.grade));
      applyPlusi(profile);
    }
  }, [profile]);
  if (!profile) return null;
  return <Room key={profile.id} profile={profile} />;
}

/** One thing standing in the room: what it is, how wide, and how to draw it. */
interface Piece {
  id: string;
  name: string;
  zone: RoomZone;
  width: number;
  flat: boolean;
  home: RoomSpot;
  art: ReactNode;
}

/** The arrow keys move a thing a little, for a child (or a tester) without a finger on it. */
const STEPS: Record<string, readonly [number, number]> = {
  ArrowLeft: [-2, 0],
  ArrowRight: [2, 0],
  ArrowUp: [0, -2],
  ArrowDown: [0, 2],
};

/** A friend first comes in at the front of the floor, each a step along from the last. */
function palHome(i: number): RoomSpot {
  return roomSpot('floor', 40 + ((i * 9) % 54), 97 - (i % 2) * 5);
}

function Room({ profile }: { profile: Profile }) {
  const progress = useApp((s) => s.data.progress[profile.id]);
  const setRoom = useApp((s) => s.setRoom);
  const stars = totalStars(progress);
  // Hers while she is here; saved whenever she lets go of something.
  const [layout, setLayout] = useState<RoomLayout>(() => profile.room ?? {});
  const stage = useRef<HTMLDivElement>(null);

  const style = sceneStyleForGrade(profile.grade);
  const pals: { id: CompanionId; name: string }[] = [];
  for (const w of worldsFor(profile.grade, progress)) {
    const friend = w.completed ? companionFor(style, w.index - 1) : null;
    if (friend) pals.push({ id: friend.id, name: t(`pals.${friend.id}`) });
  }

  const pieces: Piece[] = [
    ...ROOM_ITEMS.filter((i) => stars >= i.stars).map((i) => ({
      id: i.id,
      name: t(`room.item.${i.id}` as TranslationKey),
      zone: i.zone,
      width: i.width,
      flat: i.flat === true,
      home: i.home,
      art: (
        <svg viewBox={`0 0 ${i.box[0]} ${i.box[1]}`} aria-hidden="true" focusable="false">
          {ROOM_ART[i.id]}
        </svg>
      ),
    })),
    ...pals.map((p, n) => ({
      id: `pal:${p.id}`,
      name: p.name,
      zone: 'floor' as const,
      width: PAL_WIDTH,
      flat: false,
      home: palHome(n),
      art: <CompanionArt id={p.id} size="100%" />,
    })),
  ];
  const plusi: Piece = {
    id: 'plusi',
    name: t('room.plusi'),
    zone: 'floor',
    width: PLUSI_WIDTH,
    flat: false,
    home: PLUSI_HOME,
    art: <Plusi size="100%" decorative mood="happy" />,
  };

  const save = (next: RoomLayout) => {
    setLayout(next);
    setRoom(profile.id, next);
  };
  const toggle = (piece: Piece) => {
    if (layout[piece.id]) {
      save(Object.fromEntries(Object.entries(layout).filter(([id]) => id !== piece.id)));
    } else save({ ...layout, [piece.id]: piece.home });
  };

  // Plusi is always at home; the rest only once she has put them in.
  const inRoom = [plusi, ...pieces.filter((p) => layout[p.id] !== undefined)];

  return (
    <main className="screen room" data-screen="room">
      <BrandMark />
      <header className="screen__header">
        <h1 className="room__title">{t('room.title')}</h1>
        <button
          type="button"
          className="btn btn--secondary room__back"
          onClick={() => navigate({ name: 'album' })}
        >
          {t('room.back')}
        </button>
      </header>

      <div className="room__body">
        <div className="room__stage" ref={stage} role="group" aria-label={t('room.stage')}>
          <Walls />
          {inRoom.map((p) => (
            <Standing
              key={p.id}
              piece={p}
              spot={layout[p.id] ?? p.home}
              stage={stage}
              onMove={(spot) => setLayout((l) => ({ ...l, [p.id]: spot }))}
              onDrop={(spot) => save({ ...layout, [p.id]: spot })}
            />
          ))}
        </div>

        <section className="card room__tray" aria-labelledby="room-things">
          <p className="muted room__intro">{t('room.intro')}</p>
          <h2 id="room-things" className="room__tray-title">
            {t('room.things')}
          </h2>
          <ul className="room__row" role="list">
            {ROOM_ITEMS.map((i) => {
              const piece = pieces.find((p) => p.id === i.id);
              const name = t(`room.item.${i.id}` as TranslationKey);
              const placed = layout[i.id] !== undefined;
              return (
                <li key={i.id}>
                  <button
                    type="button"
                    className={placed ? 'room__thing room__thing--in' : 'room__thing'}
                    disabled={!piece}
                    aria-pressed={piece ? placed : undefined}
                    aria-label={
                      !piece
                        ? t('room.locked', { params: { name, n: i.stars } })
                        : t(placed ? 'room.take' : 'room.put', { params: { name } })
                    }
                    onClick={() => {
                      if (piece) toggle(piece);
                    }}
                  >
                    <svg
                      viewBox={`0 0 ${i.box[0]} ${i.box[1]}`}
                      aria-hidden="true"
                      focusable="false"
                    >
                      {ROOM_ART[i.id]}
                    </svg>
                    {piece ? null : (
                      <span className="room__need" aria-hidden="true">
                        ★ {i.stars}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
          <h2 className="room__tray-title">{t('room.pals')}</h2>
          {pals.length === 0 ? (
            <p className="muted room__none">{t('room.pals.none')}</p>
          ) : (
            <ul className="room__row" role="list">
              {pieces
                .filter((p) => p.id.startsWith('pal:'))
                .map((p) => {
                  const placed = layout[p.id] !== undefined;
                  return (
                    <li key={p.id}>
                      <button
                        type="button"
                        className={placed ? 'room__thing room__thing--in' : 'room__thing'}
                        aria-pressed={placed}
                        aria-label={t(placed ? 'room.take' : 'room.put', {
                          params: { name: p.name },
                        })}
                        onClick={() => toggle(p)}
                      >
                        {p.art}
                      </button>
                    </li>
                  );
                })}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}

/** The empty room: a striped wall with a window, a skirting board and a wooden floor. */
function Walls() {
  return (
    <svg
      className="room__walls"
      viewBox="0 0 400 300"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <rect width="400" height="176" fill="#ffe9c9" />
      {Array.from({ length: 10 }, (_, i) => (
        <rect key={i} x={i * 40} width="20" height="176" fill="#ffdfb3" />
      ))}
      <rect y="176" width="400" height="124" fill="#e3b98a" />
      <path
        d="M0 206h400M0 238h400M0 270h400M70 176v30M190 206v32M310 176v30M120 238v32M260 238v32M40 270v30M330 270v30"
        stroke="#c99866"
        strokeWidth="2"
      />
      <rect y="168" width="400" height="10" fill="#fffaf0" stroke="#d8c3a5" strokeWidth="1" />
      <rect
        x="160"
        y="28"
        width="80"
        height="88"
        rx="8"
        fill="#bfe6ff"
        stroke="#fffaf0"
        strokeWidth="8"
      />
      <path d="M200 28v88M160 72h80" stroke="#fffaf0" strokeWidth="5" />
      <circle cx="222" cy="48" r="9" fill="#ffd45c" />
      <path d="M168 104q10-12 22-2 8-8 16 0" fill="#ffffff" opacity="0.9" />
    </svg>
  );
}

/**
 * A thing in the room, dragged with a finger (or moved with the arrow keys).
 * It follows the finger while it is held; where it is let go is saved.
 */
function Standing({
  piece,
  spot,
  stage,
  onMove,
  onDrop,
}: {
  piece: Piece;
  spot: RoomSpot;
  stage: RefObject<HTMLDivElement | null>;
  onMove: (spot: RoomSpot) => void;
  onDrop: (spot: RoomSpot) => void;
}) {
  // Where the finger took hold of it, measured from its own spot, so it does not jump.
  const grip = useRef<{ dx: number; dy: number } | null>(null);
  const [held, setHeld] = useState(false);

  const at = (e: PointerEvent): RoomSpot | null => {
    const box = stage.current?.getBoundingClientRect();
    if (!box || !grip.current || box.width === 0 || box.height === 0) return null;
    const x = ((e.clientX - box.left) / box.width) * 100 - grip.current.dx;
    const y = ((e.clientY - box.top) / box.height) * 100 - grip.current.dy;
    return roomSpot(piece.zone, x, y);
  };

  const onKey = (e: KeyboardEvent) => {
    const step = STEPS[e.key];
    if (!step) return;
    e.preventDefault();
    onDrop(roomSpot(piece.zone, spot.x + step[0], spot.y + step[1]));
  };

  return (
    <button
      type="button"
      className={`room__piece room__piece--${piece.zone}${held ? ' room__piece--held' : ''}`}
      aria-label={piece.name}
      style={{
        left: `${spot.x}%`,
        top: `${spot.y}%`,
        width: `${piece.width}%`,
        // Nearer the front of the floor is drawn over what stands behind it.
        zIndex: held ? 400 : piece.flat ? 1 : piece.zone === 'wall' ? 2 : 100 + Math.round(spot.y),
      }}
      onPointerDown={(e) => {
        const box = stage.current?.getBoundingClientRect();
        if (!box || box.width === 0 || box.height === 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        grip.current = {
          dx: ((e.clientX - box.left) / box.width) * 100 - spot.x,
          dy: ((e.clientY - box.top) / box.height) * 100 - spot.y,
        };
        setHeld(true);
      }}
      onPointerMove={(e) => {
        const next = at(e);
        if (next) onMove(next);
      }}
      onPointerUp={(e) => {
        const next = at(e);
        grip.current = null;
        setHeld(false);
        if (next) onDrop(next);
      }}
      onPointerCancel={() => {
        grip.current = null;
        setHeld(false);
        onDrop(spot);
      }}
      onKeyDown={onKey}
    >
      {piece.art}
    </button>
  );
}
