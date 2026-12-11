/** Stimulus artwork shared by the playfield and the response cards. */

export function TriangleIcon() {
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden>
      <polygon points="50,10 90,85 10,85" fill="currentColor" />
    </svg>
  );
}

export function SquareIcon() {
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden>
      <rect x="12" y="12" width="76" height="76" fill="currentColor" />
    </svg>
  );
}

/** Compact car, side view: one short body with a rounded cabin. */
export function CarIcon() {
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden>
      <path d="M30 40 Q34 28 46 28 H58 Q68 28 74 40 Z" fill="currentColor" />
      <path d="M10 62 Q10 46 24 42 L30 40 H74 L86 46 Q92 50 92 62 Z" fill="currentColor" />
      <path d="M37 39 Q40 32 47 32 H52 V39 Z M56 39 V32 H58 Q65 32 69 39 Z" fill="#ffffff" opacity="0.75" />
      <circle cx="28" cy="64" r="10" fill="#1d1d1f" />
      <circle cx="74" cy="64" r="10" fill="#1d1d1f" />
      <circle cx="28" cy="64" r="4" fill="#bdbdbd" />
      <circle cx="74" cy="64" r="4" fill="#bdbdbd" />
    </svg>
  );
}

/** Truck, side view: separate cab and tall cargo box. */
export function TruckIcon() {
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden>
      <rect x="6" y="22" width="58" height="42" rx="3" fill="currentColor" />
      <path d="M67 36 H82 L94 50 V64 H67 Z" fill="currentColor" />
      <path d="M71 40 H80 L88 50 H71 Z" fill="#ffffff" opacity="0.75" />
      <circle cx="22" cy="68" r="9" fill="#1d1d1f" />
      <circle cx="46" cy="68" r="9" fill="#1d1d1f" />
      <circle cx="82" cy="68" r="9" fill="#1d1d1f" />
      <circle cx="22" cy="68" r="3.5" fill="#bdbdbd" />
      <circle cx="46" cy="68" r="3.5" fill="#bdbdbd" />
      <circle cx="82" cy="68" r="3.5" fill="#bdbdbd" />
    </svg>
  );
}

export function CircleOutline() {
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden>
      <circle cx="50" cy="50" r="38" fill="none" stroke="currentColor" strokeWidth="10" />
    </svg>
  );
}

const STAR_POINTS = '50,5 61,38 96,38 68,59 79,93 50,72 21,93 32,59 4,38 39,38';
export function StarIcon() {
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden>
      <polygon points={STAR_POINTS} fill="currentColor" />
    </svg>
  );
}
export function StarOutline() {
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden>
      <polygon points={STAR_POINTS} fill="none" stroke="currentColor" strokeWidth="7" strokeLinejoin="round" />
    </svg>
  );
}

const SIGN_POINTS = '50,4 96,50 50,96 4,50';
/** Diamond road sign: solid face, dark rim, inner border line. */
export function SignIcon() {
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden>
      <polygon points={SIGN_POINTS} fill="currentColor" stroke="#1d1d1f" strokeWidth="5" strokeLinejoin="round" />
      <polygon points="50,16 84,50 50,84 16,50" fill="none" stroke="#1d1d1f" strokeWidth="3" strokeLinejoin="round" />
      <rect x="44" y="34" width="12" height="32" rx="3" fill="#1d1d1f" />
    </svg>
  );
}
/** Distractor: same diamond, hollow, so the player must resolve fill. */
export function SignOutline() {
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden>
      <polygon points={SIGN_POINTS} fill="none" stroke="currentColor" strokeWidth="8" strokeLinejoin="round" />
    </svg>
  );
}

/** Road backdrop for the playfield, drawn faintly so stimuli stay clear. */
export function RoadScene() {
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.38, pointerEvents: 'none' }}
      aria-hidden
    >
      <defs>
        <linearGradient id="dd-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7cc4ef" />
          <stop offset="1" stopColor="#d9effa" />
        </linearGradient>
      </defs>
      <rect width="100" height="46" fill="url(#dd-sky)" />
      <path d="M0 46 Q14 38 28 44 T58 42 T100 45 V46 H0 Z" fill="#8fb89a" />
      <rect y="46" width="100" height="54" fill="#9ccf7f" />
      <polygon points="47,46 53,46 94,100 6,100" fill="#6b6f74" />
      <polygon points="49.6,46 50.4,46 51.5,100 48.5,100" fill="#f4d35e" opacity="0.9" />
    </svg>
  );
}
