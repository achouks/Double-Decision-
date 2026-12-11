/**
 * Scene registry. Every scene keeps the same task structure:
 *  - two look-alike central items (A / B), drawn in ONE colour so the player
 *    must judge by shape, never by colour;
 *  - a solid peripheral target among hollow decoys of the same shape;
 *  - an optional faint backdrop that never competes with the stimuli.
 */
import type { ReactElement } from 'react';
import type { CentralTarget, SceneId } from '../engine/types';
import {
  CarIcon,
  RoadScene,
  SignIcon,
  SignOutline,
  SquareIcon,
  StarIcon,
  StarOutline,
  TriangleIcon,
  TruckIcon,
} from '../components/Glyphs';

const DARK = '#1d1d1f';

export interface SceneDef {
  id: Exclude<SceneId, 'surprise'>;
  label: string;
  /** Number of central-set variants (1 for every scene in this edition). */
  variants: number;
  /** Hard mode: number of 4-item look-alike sets, or 0 if unsupported. */
  hardVariants: number;
  Central: (p: { which: CentralTarget; variant: number; hard: boolean }) => ReactElement;
  /** Names of the central items for a variant, in A, B, C, D order. */
  names: (variant: number, hard: boolean) => string[];
  Target: () => ReactElement;
  Decoy: () => ReactElement;
  Backdrop?: () => ReactElement;
  defaultCentral?: string;
  defaultTarget?: string;
  words: {
    centreDesc: string; // "a tulip or a sunflower"
    centreKind: string; // "flower" — used in "Tap the flower you saw"
    target: string; // "ladybug"
    targetLong: string; // "solid red ladybug"
    decoys: string; // "outlined ladybugs"
  };
}

export interface ActiveScene {
  def: SceneDef;
  variant: number;
  /** True when this level runs with 4 centre choices. */
  hard: boolean;
  /** Number of centre choices this level (2 or 4). */
  choices: number;
}

const IDX: Record<CentralTarget, number> = { A: 0, B: 1, C: 2, D: 3 };

// ---------- shared pieces ----------

function Svg({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden>
      {children}
    </svg>
  );
}

function Backdrop({ children, opacity = 0.38 }: { children: React.ReactNode; opacity?: number }) {
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity, pointerEvents: 'none' }}
      aria-hidden
    >
      {children}
    </svg>
  );
}

// ---------- garden ----------

function Stem({ leafSide }: { leafSide: 1 | -1 }) {
  const lx = 50 - leafSide * 22;
  return (
    <>
      <rect x="47" y="56" width="6" height="38" rx="3" fill="currentColor" />
      <path d={`M50 86 Q${lx} 82 ${lx} 64 Q${50 - leafSide * 8} 68 50 80 Z`} fill="currentColor" />
    </>
  );
}

function Tulip() {
  return (
    <Svg>
      <Stem leafSide={1} />
      <path d="M28 20 L39 34 L50 14 L61 34 L72 20 Q78 52 50 60 Q22 52 28 20 Z" fill="currentColor" />
      <path d="M50 22 L50 52" stroke="#ffffff" strokeWidth="2.5" opacity="0.45" strokeLinecap="round" />
    </Svg>
  );
}

function Sunflower() {
  const petals = Array.from({ length: 12 }, (_, i) => i * 30);
  return (
    <Svg>
      <Stem leafSide={-1} />
      {petals.map((a) => (
        <ellipse key={a} cx="50" cy="20" rx="6.5" ry="12" fill="currentColor" transform={`rotate(${a} 50 37)`} />
      ))}
      <circle cx="50" cy="37" r="12" fill="#4a3222" />
      <circle cx="50" cy="37" r="12" fill="none" stroke="currentColor" strokeWidth="2" />
    </Svg>
  );
}

function Ladybug() {
  return (
    <Svg>
      <path d="M42 24 L32 10 M58 24 L68 10" stroke={DARK} strokeWidth="3" strokeLinecap="round" />
      <circle cx="50" cy="30" r="13" fill={DARK} />
      <ellipse cx="50" cy="60" rx="34" ry="32" fill="currentColor" />
      <path d="M50 29 L50 92" stroke={DARK} strokeWidth="3" />
      <circle cx="35" cy="50" r="6" fill={DARK} />
      <circle cx="65" cy="50" r="6" fill={DARK} />
      <circle cx="31" cy="70" r="5" fill={DARK} />
      <circle cx="69" cy="70" r="5" fill={DARK} />
      <circle cx="44" cy="80" r="4" fill={DARK} />
      <circle cx="56" cy="80" r="4" fill={DARK} />
    </Svg>
  );
}

function LadybugOutline() {
  return (
    <Svg>
      <path d="M42 24 L32 10 M58 24 L68 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <circle cx="50" cy="30" r="11" fill="none" stroke="currentColor" strokeWidth="5" />
      <ellipse cx="50" cy="60" rx="31" ry="29" fill="none" stroke="currentColor" strokeWidth="6" />
      <path d="M50 33 L50 88" stroke="currentColor" strokeWidth="3" />
    </Svg>
  );
}

function GardenBackdrop() {
  return (
    <Backdrop>
      <defs>
        <linearGradient id="g-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8fd0f5" />
          <stop offset="1" stopColor="#e3f4fc" />
        </linearGradient>
      </defs>
      <rect width="100" height="62" fill="url(#g-sky)" />
      <circle cx="84" cy="14" r="8" fill="#ffd34d" />
      <ellipse cx="20" cy="14" rx="10" ry="3.5" fill="#ffffff" />
      <ellipse cx="27" cy="12" rx="7" ry="3" fill="#ffffff" />
      <rect y="60" width="100" height="40" fill="#8bc86a" />
      <path
        d="M0 62 L3 56 L6 62 L9 55 L12 62 L15 57 L18 62 L21 55 L24 62 L27 56 L30 62 L33 55 L36 62 L39 57 L42 62 L45 55 L48 62 L51 56 L54 62 L57 55 L60 62 L63 57 L66 62 L69 55 L72 62 L75 56 L78 62 L81 55 L84 62 L87 57 L90 62 L93 55 L96 62 L100 56 L100 64 L0 64 Z"
        fill="#74b553"
      />
      {[8, 22, 78, 92].map((x, i) => (
        <g key={x}>
          <rect x={x - 0.6} y={84 - (i % 2) * 4} width="1.2" height="16" fill="#4e8a36" />
          <circle cx={x} cy={84 - (i % 2) * 4} r="2.6" fill={['#f26b8a', '#ffd34d', '#b47cf2', '#ff8c42'][i]} />
        </g>
      ))}
    </Backdrop>
  );
}

// ---------- fruit stand ----------

function Apple() {
  return (
    <Svg>
      <path d="M50 30 C36 18 12 24 14 52 C16 80 36 94 50 86 C64 94 84 80 86 52 C88 24 64 18 50 30 Z" fill="currentColor" />
      <path d="M50 30 Q49 18 54 10" stroke={DARK} strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M54 18 Q66 8 74 16 Q64 24 54 18 Z" fill={DARK} opacity="0.55" />
      <ellipse cx="30" cy="48" rx="5" ry="10" fill="#ffffff" opacity="0.35" transform="rotate(-20 30 48)" />
    </Svg>
  );
}

function Pear() {
  return (
    <Svg>
      <path
        d="M50 16 C59 16 61 28 61 36 C61 46 80 54 80 72 C80 88 66 95 50 95 C34 95 20 88 20 72 C20 54 39 46 39 36 C39 28 41 16 50 16 Z"
        fill="currentColor"
      />
      <path d="M50 17 Q50 10 55 5" stroke={DARK} strokeWidth="4" fill="none" strokeLinecap="round" />
      <ellipse cx="34" cy="70" rx="5" ry="10" fill="#ffffff" opacity="0.35" transform="rotate(-10 34 70)" />
    </Svg>
  );
}

function Cherries() {
  return (
    <Svg>
      <path d="M54 10 Q44 40 34 58 M54 10 Q62 40 66 62" stroke="#3d6b2c" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M54 10 Q70 4 78 14 Q66 20 54 10 Z" fill="#4f8a37" />
      <circle cx="33" cy="70" r="17" fill="currentColor" />
      <circle cx="67" cy="74" r="17" fill="currentColor" />
      <circle cx="27" cy="64" r="4" fill="#ffffff" opacity="0.45" />
      <circle cx="61" cy="68" r="4" fill="#ffffff" opacity="0.45" />
    </Svg>
  );
}

function CherriesOutline() {
  return (
    <Svg>
      <path d="M54 10 Q44 40 34 55 M54 10 Q62 40 66 59" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="33" cy="70" r="14.5" fill="none" stroke="currentColor" strokeWidth="5" />
      <circle cx="67" cy="74" r="14.5" fill="none" stroke="currentColor" strokeWidth="5" />
    </Svg>
  );
}

function FruitBackdrop() {
  const stripes = Array.from({ length: 10 }, (_, i) => i * 10);
  return (
    <Backdrop>
      <rect width="100" height="100" fill="#fbf3e4" />
      {stripes.map((x, i) => (
        <rect key={x} x={x} y="0" width="10" height="16" fill={i % 2 ? '#ffffff' : '#e0474c'} />
      ))}
      {stripes.map((x, i) => (
        <path key={`s${x}`} d={`M${x} 16 Q${x + 5} 23 ${x + 10} 16 Z`} fill={i % 2 ? '#ffffff' : '#e0474c'} />
      ))}
      <rect y="74" width="100" height="26" fill="#b7814a" />
      {[78, 86, 94].map((y) => (
        <rect key={y} y={y} width="100" height="0.8" fill="#8a5a2b" />
      ))}
      {[12, 50, 88].map((x) => (
        <rect key={x} x={x - 0.5} y="74" width="1" height="26" fill="#8a5a2b" />
      ))}
    </Backdrop>
  );
}

// ---------- hard-mode look-alikes ----------

function Pentagon() {
  return (
    <Svg>
      <polygon points="50,8 92,39 76,89 24,89 8,39" fill="currentColor" />
    </Svg>
  );
}

function Hexagon() {
  return (
    <Svg>
      <polygon points="50,7 88,28 88,72 50,93 12,72 12,28" fill="currentColor" />
    </Svg>
  );
}

/** Van: one tall box with a short sloped nose — close to the truck's outline. */
function VanIcon() {
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden>
      <path d="M8 26 H70 Q76 26 80 32 L92 48 V64 H8 Z" fill="currentColor" />
      <path d="M72 32 H76 L86 47 H72 Z" fill="#ffffff" opacity="0.75" />
      <rect x="16" y="33" width="14" height="10" rx="2" fill="#ffffff" opacity="0.5" />
      <rect x="36" y="33" width="14" height="10" rx="2" fill="#ffffff" opacity="0.5" />
      <circle cx="26" cy="66" r="9" fill="#1d1d1f" />
      <circle cx="74" cy="66" r="9" fill="#1d1d1f" />
      <circle cx="26" cy="66" r="3.5" fill="#bdbdbd" />
      <circle cx="74" cy="66" r="3.5" fill="#bdbdbd" />
    </svg>
  );
}

/** Bus: long box with a row of windows — close to the truck's cargo box. */
function BusIcon() {
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden>
      <rect x="4" y="24" width="90" height="40" rx="6" fill="currentColor" />
      {[10, 26, 42, 58].map((x) => (
        <rect key={x} x={x} y="30" width="12" height="11" rx="2" fill="#ffffff" opacity="0.6" />
      ))}
      <rect x="76" y="30" width="13" height="26" rx="2" fill="#ffffff" opacity="0.75" />
      <circle cx="22" cy="66" r="9" fill="#1d1d1f" />
      <circle cx="74" cy="66" r="9" fill="#1d1d1f" />
      <circle cx="22" cy="66" r="3.5" fill="#bdbdbd" />
      <circle cx="74" cy="66" r="3.5" fill="#bdbdbd" />
    </svg>
  );
}

/** Lime: round citrus, close to the apple's outline, with a small nub and pores. */
function Lime() {
  return (
    <Svg>
      <ellipse cx="50" cy="56" rx="36" ry="33" fill="currentColor" />
      <path d="M84 50 Q92 52 90 58 Q86 60 84 58 Z" fill="currentColor" />
      {[[34, 66], [46, 74], [62, 70], [70, 54], [56, 44], [40, 50], [28, 54]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="1.4" fill={DARK} opacity="0.22" />
      ))}
      <ellipse cx="36" cy="42" rx="9" ry="5" fill="#ffffff" opacity="0.4" transform="rotate(-25 36 42)" />
    </Svg>
  );
}

/** Avocado half: pear-like outline, pale flesh and a round pit. */
function Avocado() {
  return (
    <Svg>
      <path
        d="M50 8 C60 8 64 20 66 30 C70 44 84 54 84 70 C84 86 68 95 50 95 C32 95 16 86 16 70 C16 54 30 44 34 30 C36 20 40 8 50 8 Z"
        fill="currentColor"
      />
      <path
        d="M50 15 C57 15 60 25 61 33 C64 46 77 55 77 70 C77 82 65 88 50 88 C35 88 23 82 23 70 C23 55 36 46 39 33 C40 25 43 15 50 15 Z"
        fill="#ffffff"
        opacity="0.45"
      />
      <circle cx="50" cy="66" r="14" fill="#6b3e1f" />
      <ellipse cx="45" cy="61" rx="4" ry="3" fill="#ffffff" opacity="0.3" />
    </Svg>
  );
}

/** Rose: rounded layered bloom on a stem with a thorn — a cousin of the tulip's outline. */
function Rose() {
  return (
    <Svg>
      <Stem leafSide={-1} />
      <path d="M57 70 L63 66 L58 74 Z" fill="currentColor" />
      <path d="M26 34 Q24 18 38 16 Q44 8 50 14 Q58 8 64 16 Q78 18 74 34 Q72 54 50 60 Q28 54 26 34 Z" fill="currentColor" />
      <path d="M50 24 Q60 24 60 33 Q60 42 50 42 Q42 42 42 35 Q42 29 49 29 Q54 30 53 35" stroke="#ffffff" strokeWidth="2.5" fill="none" opacity="0.5" strokeLinecap="round" />
      <path d="M32 36 Q36 50 50 54 Q64 50 68 36" stroke="#ffffff" strokeWidth="2" fill="none" opacity="0.35" strokeLinecap="round" />
    </Svg>
  );
}

/** Daisy: many slim petals and a small centre — close to the sunflower's outline. */
function Daisy() {
  const petals = Array.from({ length: 16 }, (_, i) => i * 22.5);
  return (
    <Svg>
      <Stem leafSide={1} />
      {petals.map((a) => (
        <ellipse key={a} cx="50" cy="20" rx="4" ry="12.5" fill="currentColor" transform={`rotate(${a} 50 37)`} />
      ))}
      <circle cx="50" cy="37" r="7" fill="#f2c230" />
      <circle cx="50" cy="37" r="7" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </Svg>
  );
}

const pick4 = (items: (() => ReactElement)[]) =>
  ({ which }: { which: CentralTarget }) => {
    const C = items[IDX[which]];
    return <C />;
  };

// ---------- birdwatching ----------

function Legs({ x1, x2, y, len = 12 }: { x1: number; x2: number; y: number; len?: number }) {
  return <path d={`M${x1} ${y} L${x1 - 2} ${y + len} M${x2} ${y} L${x2 + 1} ${y + len}`} stroke={DARK} strokeWidth="2.6" strokeLinecap="round" />;
}

/** Robin: plump, perched UPRIGHT, big pale breast, short tail. */
function Robin() {
  return (
    <Svg>
      <path d="M36 78 L24 94 L40 86 Z" fill="currentColor" />
      <ellipse cx="46" cy="58" rx="24" ry="28" fill="currentColor" transform="rotate(-18 46 58)" />
      <circle cx="58" cy="24" r="15" fill="currentColor" />
      <ellipse cx="56" cy="60" rx="14" ry="18" fill="#ffffff" opacity="0.4" transform="rotate(-18 56 60)" />
      <path d="M72 22 L86 26 L72 30 Z" fill="#f2b233" />
      <circle cx="63" cy="20" r="2.8" fill={DARK} />
      <Legs x1={42} x2={52} y={84} len={10} />
    </Svg>
  );
}

/** Cardinal: tall pointed crest, black face mask, long straight tail. */
function Cardinal() {
  return (
    <Svg>
      <path d="M30 60 L2 78 L8 86 L34 70 Z" fill="currentColor" />
      <ellipse cx="46" cy="58" rx="24" ry="18" fill="currentColor" />
      <circle cx="68" cy="40" r="14" fill="currentColor" />
      <path d="M58 32 L60 4 L76 30 Z" fill="currentColor" />
      <path d="M70 36 Q82 38 84 48 Q74 52 68 44 Z" fill={DARK} />
      <path d="M80 40 L96 44 L80 49 Z" fill="#f2b233" />
      <circle cx="70" cy="37" r="2.4" fill="#ffffff" />
      <Legs x1={42} x2={52} y={74} />
    </Svg>
  );
}

/** Sparrow (hard): small, low and HORIZONTAL, streaked back, stubby tail. */
function Sparrow() {
  return (
    <Svg>
      <path d="M18 62 L4 58 L8 70 Z" fill="currentColor" />
      <ellipse cx="44" cy="64" rx="28" ry="14" fill="currentColor" />
      <circle cx="74" cy="56" r="11" fill="currentColor" />
      {[0, 1, 2, 3].map((k) => (
        <path key={k} d={`M${26 + k * 9} 56 L${33 + k * 9} 66`} stroke="#ffffff" strokeWidth="2.6" opacity="0.6" strokeLinecap="round" />
      ))}
      <path d="M84 54 L92 57 L84 60 Z" fill="#f2b233" />
      <circle cx="77" cy="53" r="2.3" fill={DARK} />
      <path d="M70 60 Q76 64 82 60" stroke="#ffffff" strokeWidth="2" opacity="0.5" fill="none" />
      <Legs x1={40} x2={50} y={76} len={9} />
    </Svg>
  );
}

/** Blue jay (hard): crest swept BACK, white face and wing bars, very long barred tail. */
function BlueJay() {
  return (
    <Svg>
      <path d="M28 56 L0 50 L2 64 L30 66 Z" fill="currentColor" />
      {[6, 12, 18].map((x) => (
        <path key={x} d={`M${x} 52 L${x} 64`} stroke="#ffffff" strokeWidth="2" opacity="0.6" />
      ))}
      <ellipse cx="48" cy="58" rx="24" ry="17" fill="currentColor" />
      <path d="M38 52 L60 52 M40 58 L60 58" stroke="#ffffff" strokeWidth="2.4" opacity="0.6" />
      <circle cx="72" cy="40" r="13" fill="currentColor" />
      <path d="M66 32 L40 18 L64 26 Z" fill="currentColor" />
      <ellipse cx="76" cy="45" rx="9" ry="7" fill="#ffffff" opacity="0.7" />
      <path d="M84 38 L97 41 L84 44 Z" fill={DARK} />
      <circle cx="75" cy="37" r="2.4" fill={DARK} />
      <Legs x1={44} x2={54} y={73} />
    </Svg>
  );
}

function Birdhouse() {
  return (
    <Svg>
      <rect x="47" y="70" width="6" height="26" fill={DARK} opacity="0.6" />
      <path d="M18 40 L50 10 L82 40 Z" fill="currentColor" />
      <path d="M14 42 L50 8 L86 42" stroke={DARK} strokeWidth="5" fill="none" strokeLinejoin="round" opacity="0.55" />
      <rect x="24" y="40" width="52" height="34" fill="currentColor" />
      <circle cx="50" cy="54" r="8" fill={DARK} />
      <rect x="47" y="64" width="6" height="2.5" fill={DARK} />
    </Svg>
  );
}

function BirdhouseOutline() {
  return (
    <Svg>
      <path d="M16 42 L50 10 L84 42 Z" fill="none" stroke="currentColor" strokeWidth="5" strokeLinejoin="round" />
      <rect x="26" y="42" width="48" height="32" fill="none" stroke="currentColor" strokeWidth="5" />
    </Svg>
  );
}

function BirdBackdrop() {
  return (
    <Backdrop>
      <defs>
        <linearGradient id="b-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a9d8f2" />
          <stop offset="1" stopColor="#eaf6fb" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill="url(#b-sky)" />
      <path d="M0 86 Q20 78 40 84 T80 82 T100 84 V100 H0 Z" fill="#7fb069" />
      <path d="M0 12 Q18 16 30 10" stroke="#7a5230" strokeWidth="2.5" fill="none" />
      <path d="M100 88 Q84 82 70 90" stroke="#7a5230" strokeWidth="2.5" fill="none" />
      {[[8, 10, -30], [16, 16, 30], [24, 9, -20], [92, 84, 20], [84, 90, -30], [76, 86, 30]].map(([x, y, r], k) => (
        <ellipse key={k} cx={x} cy={y} rx="2.4" ry="5" fill="#5f9a4a" transform={`rotate(${r} ${x} ${y})`} />
      ))}
    </Backdrop>
  );
}

// ---------- under the sea ----------

/** Fish, side view: oval body and forked tail. */
function Fish() {
  return (
    <Svg>
      <path d="M22 50 L4 32 L8 50 L4 68 Z" fill="currentColor" />
      <ellipse cx="52" cy="50" rx="36" ry="21" fill="currentColor" />
      <path d="M44 30 Q52 18 62 30 Z" fill="currentColor" />
      <path d="M40 34 Q34 50 40 66" stroke="#ffffff" strokeWidth="2.5" opacity="0.45" fill="none" />
      <circle cx="74" cy="46" r="4.5" fill="#ffffff" />
      <circle cx="75" cy="46" r="2.2" fill={DARK} />
    </Svg>
  );
}

/** Angelfish (hard): fish-like but tall, with long fins and stripes. */
function Angelfish() {
  return (
    <Svg>
      <path d="M26 50 L10 40 L12 50 L10 60 Z" fill="currentColor" />
      <path d="M26 50 Q40 26 62 32 L54 4 Q72 22 76 40 Q86 46 86 50 Q86 54 76 60 Q72 78 54 96 L62 68 Q40 74 26 50 Z" fill="currentColor" />
      <path d="M46 30 L46 70 M60 32 L60 68" stroke="#ffffff" strokeWidth="3" opacity="0.45" />
      <circle cx="74" cy="47" r="3.5" fill="#ffffff" />
      <circle cx="75" cy="47" r="1.7" fill={DARK} />
    </Svg>
  );
}

/** Sea turtle, top view: domed shell, head and four flippers. */
function Turtle() {
  return (
    <Svg>
      <circle cx="50" cy="14" r="9" fill="currentColor" />
      <path d="M30 34 Q10 24 6 34 Q16 42 28 42 Z M70 34 Q90 24 94 34 Q84 42 72 42 Z" fill="currentColor" />
      <path d="M32 70 Q20 80 22 88 Q32 84 38 74 Z M68 70 Q80 80 78 88 Q68 84 62 74 Z" fill="currentColor" />
      <ellipse cx="50" cy="52" rx="24" ry="30" fill="currentColor" />
      <path d="M50 30 L60 40 L60 56 L50 66 L40 56 L40 40 Z M50 22 V30 M60 40 L72 34 M40 40 L28 34 M60 56 L72 64 M40 56 L28 64 M50 66 V80" stroke="#ffffff" strokeWidth="2" opacity="0.45" fill="none" />
    </Svg>
  );
}

/** Stingray (hard): turtle-like top view, wide diamond body and whip tail. */
function Stingray() {
  return (
    <Svg>
      <path d="M50 12 Q74 26 96 44 Q74 60 54 66 L50 70 L46 66 Q26 60 4 44 Q26 26 50 12 Z" fill="currentColor" />
      <path d="M50 68 Q52 82 60 96" stroke="currentColor" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <circle cx="44" cy="30" r="2.6" fill="#ffffff" />
      <circle cx="56" cy="30" r="2.6" fill="#ffffff" />
      <path d="M30 44 Q50 52 70 44" stroke="#ffffff" strokeWidth="2" opacity="0.4" fill="none" />
    </Svg>
  );
}

const STARFISH = 'M50 6 L61 36 L94 38 L68 58 L77 92 L50 72 L23 92 L32 58 L6 38 L39 36 Z';
function Starfish() {
  return (
    <Svg>
      <path d={STARFISH} fill="currentColor" stroke="currentColor" strokeWidth="6" strokeLinejoin="round" />
      {[[50, 22], [74, 42], [64, 74], [36, 74], [26, 42], [50, 50]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="2.4" fill="#ffffff" opacity="0.5" />
      ))}
    </Svg>
  );
}

function StarfishOutline() {
  return (
    <Svg>
      <path d={STARFISH} fill="none" stroke="currentColor" strokeWidth="6" strokeLinejoin="round" />
    </Svg>
  );
}

function SeaBackdrop() {
  return (
    <Backdrop opacity={0.42}>
      <defs>
        <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4fc3e8" />
          <stop offset="1" stopColor="#0b5e8a" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill="url(#sea)" />
      {[10, 30, 70, 88].map((x) => (
        <polygon key={x} points={`${x},0 ${x + 6},0 ${x - 10},70 ${x - 14},70`} fill="#ffffff" opacity="0.12" />
      ))}
      <path d="M0 90 Q25 84 50 90 T100 88 V100 H0 Z" fill="#e8d3a0" />
      <path d="M6 92 Q2 80 8 70 Q4 62 9 52 M12 92 Q16 80 11 70 M92 92 Q96 82 90 72 Q95 64 90 56" stroke="#2f8f5b" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      {[[20, 20], [24, 14], [80, 30], [84, 22], [16, 60]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="1.4" fill="none" stroke="#ffffff" strokeWidth="0.6" />
      ))}
    </Backdrop>
  );
}

// ---------- outer space ----------

/** Rocket: upright body, pointed nose, round window and fins. */
function Rocket() {
  return (
    <Svg>
      <path d="M50 4 Q66 20 66 50 V72 H34 V50 Q34 20 50 4 Z" fill="currentColor" />
      <path d="M34 54 L18 76 L34 72 Z M66 54 L82 76 L66 72 Z" fill="currentColor" />
      <path d="M40 72 H60 L56 84 H44 Z" fill="currentColor" />
      <circle cx="50" cy="36" r="8" fill="#ffffff" opacity="0.75" />
      <circle cx="50" cy="36" r="8" fill="none" stroke={DARK} strokeWidth="2" opacity="0.4" />
    </Svg>
  );
}

/** Space shuttle (hard): upright like the rocket, with wide delta wings. */
function Shuttle() {
  return (
    <Svg>
      <path d="M50 4 Q60 14 60 34 L86 78 L60 76 L58 88 H42 L40 76 L14 78 L40 34 Q40 14 50 4 Z" fill="currentColor" />
      <path d="M45 20 Q50 14 55 20 L55 26 H45 Z" fill="#ffffff" opacity="0.7" />
      <path d="M50 34 V70" stroke="#ffffff" strokeWidth="2" opacity="0.35" />
    </Svg>
  );
}

/** Satellite: body with two gridded solar panels and a dish. */
function Satellite() {
  return (
    <Svg>
      <rect x="38" y="36" width="24" height="28" rx="3" fill="currentColor" />
      <rect x="4" y="40" width="30" height="20" fill="currentColor" />
      <rect x="66" y="40" width="30" height="20" fill="currentColor" />
      <path d="M14 40 V60 M24 40 V60 M4 50 H34 M76 40 V60 M86 40 V60 M66 50 H96" stroke="#ffffff" strokeWidth="1.6" opacity="0.5" />
      <path d="M34 50 H38 M62 50 H66" stroke="currentColor" strokeWidth="3" />
      <path d="M40 36 Q50 18 60 36 Z" fill="currentColor" />
      <path d="M50 28 V16" stroke="currentColor" strokeWidth="2.5" />
      <circle cx="50" cy="14" r="3" fill="currentColor" />
    </Svg>
  );
}

/** Flying saucer (hard): wide like the satellite, domed with lights. */
function Saucer() {
  return (
    <Svg>
      <path d="M32 46 Q34 24 50 24 Q66 24 68 46 Z" fill="currentColor" />
      <path d="M36 44 Q38 30 50 30 Q56 30 60 36" stroke="#ffffff" strokeWidth="2.5" opacity="0.5" fill="none" />
      <ellipse cx="50" cy="52" rx="44" ry="12" fill="currentColor" />
      {[20, 35, 50, 65, 80].map((x) => (
        <circle key={x} cx={x} cy="53" r="2.6" fill="#ffffff" opacity="0.7" />
      ))}
      <path d="M36 62 L30 74 M64 62 L70 74" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </Svg>
  );
}

function Planet() {
  return (
    <Svg>
      <path d="M8 60 Q4 46 50 40 Q96 34 92 48" stroke="currentColor" strokeWidth="5" fill="none" opacity="0.6" />
      <circle cx="50" cy="50" r="26" fill="currentColor" />
      <path d="M30 40 Q50 34 70 38 M26 54 Q50 48 74 52" stroke="#ffffff" strokeWidth="2" opacity="0.3" fill="none" />
      <path d="M92 48 Q96 62 50 66 Q4 70 8 60" stroke="currentColor" strokeWidth="5" fill="none" />
    </Svg>
  );
}

function PlanetOutline() {
  return (
    <Svg>
      <circle cx="50" cy="50" r="24" fill="none" stroke="currentColor" strokeWidth="5" />
      <ellipse cx="50" cy="53" rx="44" ry="12" fill="none" stroke="currentColor" strokeWidth="4" transform="rotate(-8 50 53)" />
    </Svg>
  );
}

function SpaceBackdrop() {
  const stars: [number, number, number][] = [
    [8, 8, 0.9], [22, 18, 0.6], [36, 6, 0.8], [62, 10, 0.6], [78, 20, 1], [92, 8, 0.7], [12, 34, 0.7], [88, 38, 0.6],
    [6, 62, 0.8], [94, 60, 0.9], [18, 84, 0.6], [40, 92, 0.8], [64, 88, 0.6], [30, 28, 0.5], [70, 30, 0.5],
  ];
  return (
    <Backdrop opacity={0.5}>
      <defs>
        <radialGradient id="neb" cx="0.2" cy="0.25" r="0.5">
          <stop offset="0" stopColor="#8a5cf6" stopOpacity="0.7" />
          <stop offset="1" stopColor="#8a5cf6" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="100" height="100" fill="#0e1330" />
      <rect width="100" height="100" fill="url(#neb)" />
      {stars.map(([x, y, r]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#ffffff" />
      ))}
      <circle cx="86" cy="86" r="10" fill="#d9dce6" />
      <circle cx="82" cy="83" r="2" fill="#b7bccb" />
      <circle cx="89" cy="90" r="1.5" fill="#b7bccb" />
    </Backdrop>
  );
}

// ---------- card suits ----------

function Spade() {
  return (
    <Svg>
      <path d="M50 6 C62 24 90 36 90 58 C90 72 78 80 66 78 C60 77 56 74 53 70 Q54 84 64 94 H36 Q46 84 47 70 C44 74 40 77 34 78 C22 80 10 72 10 58 C10 36 38 24 50 6 Z" fill="currentColor" />
    </Svg>
  );
}

function Club() {
  return (
    <Svg>
      <circle cx="50" cy="26" r="19" fill="currentColor" />
      <circle cx="28" cy="58" r="19" fill="currentColor" />
      <circle cx="72" cy="58" r="19" fill="currentColor" />
      <circle cx="50" cy="52" r="10" fill="currentColor" />
      <path d="M47 56 Q46 82 36 94 H64 Q54 82 53 56 Z" fill="currentColor" />
    </Svg>
  );
}

/** Diamond (hard) — completes the standard deck. */
function DiamondPip() {
  return (
    <Svg>
      <path d="M50 4 Q64 30 86 50 Q64 70 50 96 Q36 70 14 50 Q36 30 50 4 Z" fill="currentColor" />
    </Svg>
  );
}

/** Heart (hard) — completes the standard deck. */
function HeartPip() {
  return (
    <Svg>
      <path d={HEART} fill="currentColor" />
    </Svg>
  );
}

const HEART = 'M50 90 C42 82 8 60 8 34 C8 18 20 8 32 8 C42 8 48 14 50 22 C52 14 58 8 68 8 C80 8 92 18 92 34 C92 60 58 82 50 90 Z';
/** Poker chip target: solid disc with edge stripes. */
function Chip() {
  return (
    <Svg>
      <circle cx="50" cy="50" r="40" fill="currentColor" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <rect key={a} x="46" y="10" width="8" height="12" rx="1.5" fill="#ffffff" opacity="0.85" transform={`rotate(${a} 50 50)`} />
      ))}
      <circle cx="50" cy="50" r="22" fill="none" stroke="#ffffff" strokeWidth="3" opacity="0.7" strokeDasharray="5 4" />
    </Svg>
  );
}

function ChipOutline() {
  return (
    <Svg>
      <circle cx="50" cy="50" r="37" fill="none" stroke="currentColor" strokeWidth="6" />
      <circle cx="50" cy="50" r="20" fill="none" stroke="currentColor" strokeWidth="3" />
    </Svg>
  );
}

function FeltBackdrop() {
  return (
    <Backdrop opacity={0.42}>
      <defs>
        <radialGradient id="felt" cx="0.5" cy="0.5" r="0.7">
          <stop offset="0" stopColor="#2f8a55" />
          <stop offset="1" stopColor="#17573a" />
        </radialGradient>
      </defs>
      <rect width="100" height="100" fill="url(#felt)" />
      <rect x="3" y="3" width="94" height="94" rx="8" fill="none" stroke="#c9a54a" strokeWidth="0.8" />
      <g transform="rotate(-14 12 14)">
        <rect x="4" y="4" width="16" height="22" rx="2" fill="#fafafa" />
      </g>
      <g transform="rotate(12 88 86)">
        <rect x="80" y="76" width="16" height="22" rx="2" fill="#fafafa" />
      </g>
    </Backdrop>
  );
}

// ---------- butterflies ----------

type WingShape = 'round' | 'swallow' | 'broad' | 'pointed';

const WINGS: Record<WingShape, string> = {
  // Round: soft, rounded upper and lower wings.
  round:
    'M48 44 Q30 8 14 18 Q2 30 16 46 Q28 54 48 50 Z M52 44 Q70 8 86 18 Q98 30 84 46 Q72 54 52 50 Z ' +
    'M47 52 Q26 56 22 70 Q24 84 36 80 Q46 72 48 56 Z M53 52 Q74 56 78 70 Q76 84 64 80 Q54 72 52 56 Z',
  // Swallowtail: angular upper wings, lower wings ending in long tails.
  swallow:
    'M48 44 L22 10 L6 22 L18 44 Q30 52 48 50 Z M52 44 L78 10 L94 22 L82 44 Q70 52 52 50 Z ' +
    'M47 52 Q28 56 26 68 L30 96 L38 74 Q46 66 48 56 Z M53 52 Q72 56 74 68 L70 96 L62 74 Q54 66 52 56 Z',
  // Broad: wide moth-like wings, one big curve on each side.
  broad:
    'M48 40 Q20 12 4 30 Q0 52 14 62 Q30 70 48 58 Z M52 40 Q80 12 96 30 Q100 52 86 62 Q70 70 52 58 Z ' +
    'M47 60 Q34 70 32 82 Q40 88 48 72 Z M53 60 Q66 70 68 82 Q60 88 52 72 Z',
  // Pointed: narrow upper wings that sweep up to points.
  pointed:
    'M48 44 Q38 24 26 4 Q18 24 22 40 Q30 50 48 50 Z M52 44 Q62 24 74 4 Q82 24 78 40 Q70 50 52 50 Z ' +
    'M47 52 Q30 54 18 66 Q26 80 38 76 Q46 70 48 56 Z M53 52 Q70 54 82 66 Q74 80 62 76 Q54 70 52 56 Z',
};

/** Butterfly: each type has its own wing shape AND its own pattern. */
function ButterflyBase({ shape, children }: { shape: WingShape; children?: React.ReactNode }) {
  return (
    <Svg>
      <path d={WINGS[shape]} fill="currentColor" />
      {children}
      <ellipse cx="50" cy="52" rx="3.5" ry="22" fill={DARK} />
      <path d="M49 32 Q44 18 38 14 M51 32 Q56 18 62 14" stroke={DARK} strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </Svg>
  );
}

const W = '#ffffff';
function ButterflySpots() {
  return (
    <ButterflyBase shape="round">
      {[[26, 28, 5], [20, 40, 3.5], [74, 28, 5], [80, 40, 3.5], [32, 70, 4], [68, 70, 4]].map(([x, y, r]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={W} opacity="0.65" />
      ))}
    </ButterflyBase>
  );
}

function ButterflyStripes() {
  return (
    <ButterflyBase shape="swallow">
      <path d="M16 22 L36 46 M26 16 L44 42 M84 22 L64 46 M74 16 L56 42 M30 64 L34 84 M70 64 L66 84" stroke={W} strokeWidth="3.5" opacity="0.65" strokeLinecap="round" />
    </ButterflyBase>
  );
}

function ButterflyEyes() {
  return (
    <ButterflyBase shape="broad">
      {[[24, 38], [76, 38]].map(([x, y]) => (
        <g key={x}>
          <circle cx={x} cy={y} r="10" fill={W} opacity="0.75" />
          <circle cx={x} cy={y} r="5" fill={DARK} />
        </g>
      ))}
    </ButterflyBase>
  );
}

function ButterflyChecks() {
  const sq: [number, number][] = [
    [28, 16], [30, 28], [24, 38], [36, 40], [72, 16], [70, 28], [76, 38], [64, 40],
    [26, 64], [36, 70], [74, 64], [64, 70],
  ];
  return (
    <ButterflyBase shape="pointed">
      {sq.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x - 3.5} y={y - 3.5} width="7" height="7" fill={W} opacity="0.7" />
      ))}
    </ButterflyBase>
  );
}

function Blossom() {
  const petals = [0, 72, 144, 216, 288];
  return (
    <Svg>
      {petals.map((a) => (
        <ellipse key={a} cx="50" cy="26" rx="14" ry="20" fill="currentColor" transform={`rotate(${a} 50 50)`} />
      ))}
      <circle cx="50" cy="50" r="11" fill="#f6c343" />
      <circle cx="50" cy="50" r="11" fill="none" stroke={DARK} strokeWidth="1.5" opacity="0.3" />
    </Svg>
  );
}

function BlossomOutline() {
  const petals = [0, 72, 144, 216, 288];
  return (
    <Svg>
      {petals.map((a) => (
        <ellipse key={a} cx="50" cy="27" rx="12" ry="18" fill="none" stroke="currentColor" strokeWidth="4.5" transform={`rotate(${a} 50 50)`} />
      ))}
    </Svg>
  );
}

function MeadowBackdrop() {
  return (
    <Backdrop>
      <defs>
        <linearGradient id="m-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#cdeffd" />
          <stop offset="1" stopColor="#fdf6e3" />
        </linearGradient>
      </defs>
      <rect width="100" height="70" fill="url(#m-sky)" />
      <path d="M0 70 Q30 62 60 68 T100 66 V100 H0 Z" fill="#a8d672" />
      {[[8, 80, '#f28ab2'], [18, 90, '#ffd166'], [84, 82, '#b99af2'], [92, 92, '#f28ab2'], [70, 94, '#ffd166'], [30, 94, '#b99af2']].map(([x, y, c]) => (
        <circle key={`${x}-${y}`} cx={Number(x)} cy={Number(y)} r="2.2" fill={String(c)} />
      ))}
      <path d="M0 6 Q8 2 14 8 M86 10 Q92 4 100 8" stroke="#ffffff" strokeWidth="2" fill="none" />
    </Backdrop>
  );
}

// ---------- registry ----------

export const SCENES: SceneDef[] = [
  {
    id: 'shapes',
    label: 'Shapes',
    variants: 1,
    hardVariants: 1,
    Central: pick4([TriangleIcon, SquareIcon, Pentagon, Hexagon]),
    names: () => ['Triangle', 'Square', 'Pentagon', 'Hexagon'],
    Target: StarIcon,
    Decoy: StarOutline,
    words: { centreDesc: 'a triangle or a square', centreKind: 'shape', target: 'star', targetLong: 'a filled star', decoys: 'hollow stars' },
  },
  {
    id: 'road',
    label: 'Road trip',
    variants: 1,
    hardVariants: 1,
    Central: pick4([CarIcon, TruckIcon, VanIcon, BusIcon]),
    names: () => ['Car', 'Truck', 'Van', 'Bus'],
    Target: SignIcon,
    Decoy: SignOutline,
    Backdrop: RoadScene,
    words: { centreDesc: 'a car or a truck', centreKind: 'vehicle', target: 'sign', targetLong: 'a solid road sign', decoys: 'hollow signs' },
  },
  {
    id: 'garden',
    label: 'Garden',
    variants: 1,
    hardVariants: 1,
    Central: pick4([Tulip, Sunflower, Rose, Daisy]),
    names: () => ['Tulip', 'Sunflower', 'Rose', 'Daisy'],
    Target: Ladybug,
    Decoy: LadybugOutline,
    Backdrop: GardenBackdrop,
    defaultCentral: '#7b3fbf',
    defaultTarget: '#d62828',
    words: { centreDesc: 'a tulip or a sunflower', centreKind: 'flower', target: 'ladybug', targetLong: 'a spotted ladybug', decoys: 'outlined ladybugs' },
  },
  {
    id: 'fruit',
    label: 'Fruit stand',
    variants: 1,
    hardVariants: 1,
    Central: pick4([Apple, Pear, Lime, Avocado]),
    names: () => ['Apple', 'Pear', 'Lime', 'Avocado'],
    Target: Cherries,
    Decoy: CherriesOutline,
    Backdrop: FruitBackdrop,
    defaultCentral: '#7aa82e',
    defaultTarget: '#c1121f',
    words: { centreDesc: 'an apple or a pear', centreKind: 'fruit', target: 'cherries', targetLong: 'a bunch of cherries', decoys: 'outlined cherries' },
  },
  {
    id: 'birds',
    label: 'Birdwatching',
    variants: 1,
    hardVariants: 1,
    Central: pick4([Robin, Cardinal, Sparrow, BlueJay]),
    names: () => ['Robin', 'Cardinal', 'Sparrow', 'Blue jay'],
    Target: Birdhouse,
    Decoy: BirdhouseOutline,
    Backdrop: BirdBackdrop,
    defaultCentral: '#b5452e',
    defaultTarget: '#7a4f2a',
    words: { centreDesc: 'a robin or a cardinal', centreKind: 'bird', target: 'birdhouse', targetLong: 'a solid birdhouse', decoys: 'outlined birdhouses' },
  },
  {
    id: 'sea',
    label: 'Under the sea',
    variants: 1,
    hardVariants: 1,
    Central: pick4([Fish, Turtle, Angelfish, Stingray]),
    names: () => ['Fish', 'Turtle', 'Angelfish', 'Stingray'],
    Target: Starfish,
    Decoy: StarfishOutline,
    Backdrop: SeaBackdrop,
    defaultCentral: '#13a8a8',
    defaultTarget: '#e0457b',
    words: { centreDesc: 'a fish or a turtle', centreKind: 'sea creature', target: 'starfish', targetLong: 'a solid starfish', decoys: 'outlined starfish' },
  },
  {
    id: 'space',
    label: 'Outer space',
    variants: 1,
    hardVariants: 1,
    Central: pick4([Rocket, Satellite, Shuttle, Saucer]),
    names: () => ['Rocket', 'Satellite', 'Space shuttle', 'Flying saucer'],
    Target: Planet,
    Decoy: PlanetOutline,
    Backdrop: SpaceBackdrop,
    defaultCentral: '#5b6ee1',
    defaultTarget: '#f08a24',
    words: { centreDesc: 'a rocket or a satellite', centreKind: 'spacecraft', target: 'planet', targetLong: 'a solid ringed planet', decoys: 'hollow planets' },
  },
  {
    id: 'cards',
    label: 'Card suits',
    variants: 1,
    hardVariants: 1,
    Central: pick4([Spade, Club, DiamondPip, HeartPip]),
    names: () => ['Spade', 'Club', 'Diamond', 'Heart'],
    Target: Chip,
    Decoy: ChipOutline,
    Backdrop: FeltBackdrop,
    defaultCentral: '#1d1d1f',
    defaultTarget: '#c62828',
    words: { centreDesc: 'a spade or a club', centreKind: 'suit', target: 'poker chip', targetLong: 'a solid poker chip', decoys: 'outlined chips' },
  },
  {
    id: 'butterflies',
    label: 'Butterflies',
    variants: 1,
    hardVariants: 1,
    Central: pick4([ButterflySpots, ButterflyStripes, ButterflyEyes, ButterflyChecks]),
    names: () => ['Spotted', 'Striped', 'Eyespots', 'Checkered'],
    Target: Blossom,
    Decoy: BlossomOutline,
    Backdrop: MeadowBackdrop,
    defaultCentral: '#c2378a',
    defaultTarget: '#3f9b4f',
    words: { centreDesc: 'a spotted or a striped butterfly', centreKind: 'butterfly', target: 'flower', targetLong: 'a solid flower', decoys: 'outlined flowers' },
  },
];

export function getScene(id: SceneId): SceneDef {
  return SCENES.find((s) => s.id === id) ?? SCENES[0];
}

/** Resolve the scene for one level: "surprise" picks at random, and
 * multi-variant scenes pick one look-alike set. */
export function pickScene(
  id: SceneId,
  hardWanted = false,
  random: () => number = Math.random,
  only: readonly SceneId[] = [],
): ActiveScene {
  // "Surprise me" draws from the chosen themes (all when none are chosen);
  // in Hard mode, only from scenes that support it.
  const chosen = only.length ? SCENES.filter((s) => only.includes(s.id)) : SCENES;
  const pool0 = chosen.length ? chosen : SCENES;
  const pool = hardWanted ? pool0.filter((s) => s.hardVariants > 0) : pool0;
  const def = id === 'surprise' ? pool[Math.floor(random() * pool.length)] : getScene(id);
  const hard = hardWanted && def.hardVariants > 0;
  const variant = Math.floor(random() * (hard ? def.hardVariants : def.variants));
  return { def, variant, hard, choices: hard ? 4 : 2 };
}

export const HARD_SCENE_LABELS = SCENES.filter((s) => s.hardVariants > 0).map((s) => s.label);

export function centralColor(scene: ActiveScene): string {
  return `var(--stim-central, ${scene.def.defaultCentral ?? 'var(--accent)'})`;
}

export function targetColor(scene: ActiveScene): string {
  return `var(--stim-target, ${scene.def.defaultTarget ?? 'var(--accent-warm)'})`;
}
