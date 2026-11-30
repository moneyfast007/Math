import type { ReactNode } from 'react';
import type { RoomItemId } from './room';

/** The drawings of the room's things (room.ts), each in its own box. */
const INK = '#3a2f2a';

export const ROOM_ART: Record<RoomItemId, ReactNode> = {
  rug: (
    <>
      <ellipse cx="50" cy="20" rx="49" ry="19" fill="#ff7fb0" />
      <ellipse cx="50" cy="20" rx="39" ry="14.5" fill="#ffd45c" />
      <ellipse cx="50" cy="20" rx="29" ry="10.5" fill="#5fc4b8" />
      <ellipse cx="50" cy="20" rx="18" ry="6.5" fill="#8f6be8" />
      <ellipse cx="50" cy="20" rx="8" ry="3" fill="#fffaf0" />
    </>
  ),
  bed: (
    <>
      <rect
        x="2"
        y="6"
        width="12"
        height="54"
        rx="5"
        fill="#c98a4b"
        stroke="#8f5a2a"
        strokeWidth="2"
      />
      <rect
        x="88"
        y="26"
        width="10"
        height="34"
        rx="4"
        fill="#c98a4b"
        stroke="#8f5a2a"
        strokeWidth="2"
      />
      <rect
        x="10"
        y="34"
        width="82"
        height="18"
        rx="6"
        fill="#fffaf0"
        stroke="#c9c2b4"
        strokeWidth="2"
      />
      <rect
        x="14"
        y="24"
        width="24"
        height="14"
        rx="7"
        fill="#ffffff"
        stroke="#c9c2b4"
        strokeWidth="2"
      />
      <path d="M40 30h46q6 0 6 6v16H40z" fill="#5b8def" stroke="#2f5fb8" strokeWidth="2" />
      <path
        d="M54 36l1.8 3.8 4.2.5-3.1 2.9.8 4.1-3.7-2-3.7 2 .8-4.1-3.1-2.9 4.2-.5z"
        fill="#ffd45c"
      />
      <path d="M74 38l1.3 2.7 3 .4-2.2 2 .6 3-2.7-1.5-2.7 1.5.6-3-2.2-2 3-.4z" fill="#ffd45c" />
    </>
  ),
  picture: (
    <>
      <rect
        x="3"
        y="3"
        width="94"
        height="74"
        rx="6"
        fill="#e9a54a"
        stroke="#b9772f"
        strokeWidth="3"
      />
      <rect x="12" y="12" width="76" height="56" rx="3" fill="#bfe6ff" />
      <circle cx="70" cy="28" r="9" fill="#ffd45c" />
      <path d="M12 68V52q16-16 32 0 14-12 44-2v18z" fill="#6cc070" />
    </>
  ),
  ball: (
    <>
      <circle cx="50" cy="50" r="46" fill="#fffaf0" stroke="#c9c2b4" strokeWidth="3" />
      <path d="M50 4q-34 20-34 46t34 46q-14-22-14-46T50 4z" fill="#e5484d" />
      <path d="M50 4q34 20 34 46T50 96q14-22 14-46T50 4z" fill="#3d8fe0" />
      <path d="M50 4q-8 22-8 46t8 46q8-22 8-46T50 4z" fill="#ffd45c" />
    </>
  ),
  plant: (
    <>
      <path
        d="M50 78q-6-40-34-52 30 2 34 30 2-34 22-50 4 30-14 54 16-16 30-14-10 22-38 32z"
        fill="#4caf63"
        stroke="#2f7d44"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M22 78h56l-8 48H30z"
        fill="#e8793a"
        stroke="#b9552a"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <rect
        x="18"
        y="72"
        width="64"
        height="12"
        rx="5"
        fill="#f2924f"
        stroke="#b9552a"
        strokeWidth="3"
      />
    </>
  ),
  lamp: (
    <>
      <ellipse cx="50" cy="52" rx="48" ry="46" fill="#ffe58a" opacity="0.35" />
      <rect x="46" y="70" width="8" height="126" fill="#8a7f78" />
      <ellipse cx="50" cy="198" rx="26" ry="8" fill="#6f655f" />
      <path
        d="M30 14h40l16 60H14z"
        fill="#ffd45c"
        stroke="#d99a1e"
        strokeWidth="3"
        strokeLinejoin="round"
      />
    </>
  ),
  garland: (
    <>
      <path d="M2 4q98 34 196 0" stroke={INK} strokeOpacity="0.45" strokeWidth="2" fill="none" />
      <path d="M14 9l16 5-11 18z" fill="#e5484d" />
      <path d="M42 17l16 3-9 20z" fill="#ffd45c" />
      <path d="M71 21l16 1-7 21z" fill="#3d8fe0" />
      <path d="M100 22l16-1-9 21z" fill="#6cc070" />
      <path d="M128 20l16-3-7 21z" fill="#ff7fb0" />
      <path d="M156 15l15-5-5 22z" fill="#8f6be8" />
      <path d="M180 8l12-5-2 20z" fill="#f2924f" />
    </>
  ),
  books: (
    <>
      <rect
        x="4"
        y="4"
        width="92"
        height="132"
        rx="5"
        fill="#c98a4b"
        stroke="#8f5a2a"
        strokeWidth="3"
      />
      <rect x="12" y="12" width="76" height="34" fill="#f4e3c8" />
      <rect x="12" y="54" width="76" height="34" fill="#f4e3c8" />
      <rect x="12" y="96" width="76" height="32" fill="#f4e3c8" />
      <path d="M16 46V18h9v28zM27 46V22h8v24zM37 46V16h10v30zM50 46V24h7v22z" fill="#e5484d" />
      <path d="M27 46V22h8v24zM50 46V24h7v22z" fill="#3d8fe0" />
      <path d="M37 46V16h10v30z" fill="#ffd45c" />
      <path d="M62 46l8-26 8 3-7 23z" fill="#6cc070" />
      <path d="M16 88V60h8v28zM46 88V62h9v26zM68 88V58h8v30z" fill="#8f6be8" />
      <path d="M26 88V64h9v24zM57 88V66h9v22z" fill="#ff7fb0" />
      <path d="M36 88V60h8v28zM78 88V64h7v24z" fill="#5fc4b8" />
      <circle cx="30" cy="114" r="11" fill="#ffd45c" stroke="#d99a1e" strokeWidth="2" />
      <path d="M52 128v-20h30v20z" fill="#3d8fe0" />
      <path d="M56 108v-8h22v8z" fill="#e5484d" />
    </>
  ),
  clock: (
    <>
      <circle cx="50" cy="50" r="46" fill="#5fc4b8" stroke="#2f8f84" strokeWidth="4" />
      <circle cx="50" cy="50" r="35" fill="#fffaf0" />
      <path d="M50 50V26M50 50l16 10" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      <circle cx="50" cy="50" r="4" fill="#e5484d" />
      <path
        d="M50 18v5M50 77v5M18 50h5M77 50h5"
        stroke={INK}
        strokeOpacity="0.5"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </>
  ),
  toys: (
    <>
      <circle cx="34" cy="20" r="7" fill="#b9814f" />
      <circle cx="62" cy="20" r="7" fill="#b9814f" />
      <circle cx="48" cy="32" r="18" fill="#c9905c" stroke="#8f5a2a" strokeWidth="2" />
      <circle cx="42" cy="29" r="2.5" fill={INK} />
      <circle cx="54" cy="29" r="2.5" fill={INK} />
      <ellipse cx="48" cy="37" rx="5" ry="3.5" fill="#f4e3c8" />
      <path
        d="M74 44V16l14 8-14 8"
        fill="#e5484d"
        stroke="#a8282d"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <rect
        x="6"
        y="44"
        width="88"
        height="48"
        rx="6"
        fill="#8f6be8"
        stroke="#5d3fb8"
        strokeWidth="3"
      />
      <path
        d="M34 62l4.5 9.5 10.5 1.3-7.7 7.2 2 10.3-9.3-5-9.3 5 2-10.3-7.7-7.200 10.500-1.300z"
        fill="#ffd45c"
        transform="translate(16 -6)"
      />
    </>
  ),
  slide: (
    <>
      <path
        d="M22 96V26M44 96V26M22 44h22M22 62h22M22 80h22"
        stroke="#3d8fe0"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path d="M16 26h34" stroke="#e5484d" strokeWidth="8" strokeLinecap="round" />
      <path
        d="M44 28q30 6 50 48t32 16"
        stroke="#ffd45c"
        strokeWidth="14"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M44 28q30 6 50 48t32 16"
        stroke="#d99a1e"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
        transform="translate(0 8)"
      />
    </>
  ),
  rocket: (
    <>
      <path
        d="M22 118 4 158l26-14zM78 118l18 40-26-14z"
        fill="#e5484d"
        stroke="#a8282d"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M50 4q32 34 28 114l-8 26H30l-8-26Q18 38 50 4z"
        fill="#fffaf0"
        stroke="#8a7f78"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M50 4q14 15 21 36H29Q36 19 50 4z" fill="#e5484d" />
      <circle cx="50" cy="72" r="14" fill="#7fd0ff" stroke="#3d8fe0" strokeWidth="4" />
      <path d="M36 146h28l-14 22z" fill="#ffb347" />
    </>
  ),
};
