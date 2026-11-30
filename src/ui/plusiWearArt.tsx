import type { PlusiWearId } from './plusiWear';

/** The drawings of what Plusi wears (plusiWear.ts), in his 120×120 box. */
const INK = '#3a2f2a';

/** Drawn under Plusi's body (in his 120×120 box): only the cape. */
export function WearBehind({ wear }: { wear: PlusiWearId }) {
  if (wear !== 'cape') return null;
  return (
    <path
      d="M34 50 12 108q24-10 48 2 24-12 48-2L86 50z"
      fill="#e5484d"
      stroke="#a8282d"
      strokeWidth="3"
      strokeLinejoin="round"
    />
  );
}

/** Drawn over Plusi's body and face. */
export function WearFront({ wear }: { wear: PlusiWearId }) {
  switch (wear) {
    case 'none':
      return null;
    case 'bow':
      return (
        <g stroke="#b03a6e" strokeWidth="2.5" strokeLinejoin="round">
          <path d="M60 12 42 2v20zM60 12 78 2v20z" fill="#ff7fb0" />
          <circle cx="60" cy="12" r="5.5" fill="#ffa9c9" />
        </g>
      );
    case 'cap':
      return (
        <g stroke="#1f5fa8" strokeWidth="2.5" strokeLinejoin="round">
          <path d="M42 24q0-21 18-21t18 21z" fill="#3d8fe0" />
          <path d="M42 24H20q4-9 22-8z" fill="#2f7acb" />
          <circle cx="60" cy="4" r="3" fill="#ffd45c" stroke="#d99a1e" strokeWidth="1.5" />
        </g>
      );
    case 'glasses':
      return (
        <g stroke="#7a2fb8" strokeWidth="3.5" fill="none" strokeLinecap="round">
          <circle cx="49" cy="55" r="9.5" fill="#ffffff" fillOpacity="0.18" />
          <circle cx="71" cy="55" r="9.5" fill="#ffffff" fillOpacity="0.18" />
          <path d="M58.5 54h3M39.5 54l-7-3M80.5 54l7-3" />
        </g>
      );
    case 'scarf':
      return (
        <g stroke="#b9772f" strokeWidth="2.5" strokeLinejoin="round">
          <path d="M66 86h12l3 24-12 2z" fill="#ffb347" />
          <rect x="40" y="78" width="40" height="11" rx="5.5" fill="#ffd45c" />
          <path d="M50 79v9M60 79v9M70 79v9" stroke="#e5484d" strokeWidth="3" />
        </g>
      );
    case 'party':
      return (
        <g strokeLinejoin="round">
          <path d="M43 26 60 0l17 26z" fill="#8f6be8" stroke="#5d3fb8" strokeWidth="2.5" />
          <path d="M51 14l14 8M47 20l8 5" stroke="#ffd45c" strokeWidth="3" strokeLinecap="round" />
          <circle cx="60" cy="2" r="4.5" fill="#ff7fb0" stroke="#b03a6e" strokeWidth="2" />
        </g>
      );
    case 'cape':
      return (
        <g stroke="#a8282d" strokeWidth="2.5" strokeLinejoin="round">
          <path d="M44 80q16 9 32 0v7q-16 9-32 0z" fill="#e5484d" />
          <circle cx="60" cy="88" r="4.5" fill="#ffd45c" stroke="#d99a1e" />
        </g>
      );
    case 'crown':
      return (
        <g strokeLinejoin="round">
          <path
            d="M41 26V6l10 9 9-13 9 13 10-9v20z"
            fill="#ffd45c"
            stroke="#d99a1e"
            strokeWidth="2.5"
          />
          <circle cx="60" cy="19" r="3.2" fill="#e5484d" />
          <circle cx="49" cy="20" r="2.4" fill="#3d8fe0" />
          <circle cx="71" cy="20" r="2.4" fill="#3d8fe0" />
          <path d="M41 26h38" stroke={INK} strokeOpacity="0.25" strokeWidth="2" />
        </g>
      );
  }
}
