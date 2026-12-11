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
];

export function getScene(id: SceneId): SceneDef {
  return SCENES.find((s) => s.id === id) ?? SCENES[0];
}

/** Resolve the scene for one level: "surprise" picks at random, and
 * multi-variant scenes pick one look-alike set. */
export function pickScene(id: SceneId, hardWanted = false, random: () => number = Math.random): ActiveScene {
  // In Hard mode, "Surprise me" only draws from scenes that support it.
  const pool = hardWanted ? SCENES.filter((s) => s.hardVariants > 0) : SCENES;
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
