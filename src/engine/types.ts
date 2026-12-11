/**
 * Identity of the two central targets the player has to discriminate between.
 * For v1 we use abstract glyphs (a chevron vs. a diamond) rather than cars,
 * keeping the cognitive task identical while avoiding BrainHQ's specific theme.
 */
export type CentralTarget = 'A' | 'B' | 'C' | 'D';

/** Central options in order; Classic uses the first two, Hard mode all four. */
export const CENTRAL_ORDER: readonly CentralTarget[] = ['A', 'B', 'C', 'D'];

/**
 * Position of the peripheral target. Indexed slot in the radial layout.
 * Stage difficulty controls how many slots exist (4, 8, 16) and the eccentricity.
 */
export type PeripheralPosition = number;

export interface StimulusSpec {
  central: CentralTarget;
  peripheralPosition: PeripheralPosition;
  /** Slots that contain a distractor (hollow star — same shape as the target, different fill). */
  distractorPositions: PeripheralPosition[];
}

export interface TrialResult {
  durationMs: number;
  stimulus: StimulusSpec;
  centralResponse: CentralTarget;
  centralCorrect: boolean;
  /** Slot the player tapped, or null when the stage has a single slot (locate step skipped). */
  peripheralResponse: PeripheralPosition | null;
  peripheralCorrect: boolean;
  /** Both parts correct — this is what the staircase adapts on. */
  correct: boolean;
  /** Central choice time, measured from when the response cards appear (ms). */
  reactionTimeMs: number;
}

export type StaircaseDirection = 'down' | 'up' | 'none';

export interface StaircaseState {
  /** Current stimulus duration in ms that should be shown for the next trial. */
  durationMs: number;
  /** Consecutive correct since last incorrect (or since start). */
  consecutiveCorrect: number;
  /** Consecutive incorrect since last correct (or since start). */
  consecutiveIncorrect: number;
  /** Reversal durations recorded in chronological order. */
  reversals: number[];
  /** Direction of most recent step ('none' before any step). */
  lastStepDirection: StaircaseDirection;
  /** Current multiplicative step factor (shrinks at reversals). */
  stepFactor: number;
}

export interface SessionAttempt {
  id: string;
  stageId: number;
  startedAt: number;
  finishedAt: number;
  trials: TrialResult[];
  /** Threshold in ms estimated from the staircase (null if too few reversals). */
  thresholdMs: number | null;
  /** All reversal durations across the staircase, oldest first. */
  reversals: number[];
  /** True when played in Hard mode (4 centre choices). Bests are kept separately. */
  hard?: boolean;
  /** Scene the level was played in. */
  scene?: string;
}

export interface StageBest {
  thresholdMs: number;
  attemptId: string;
  achievedAt: number;
}

export interface TrainingPlan {
  /** First day of the plan, YYYY-MM-DD (local). */
  startDate: string;
  /** Minutes of play that make a day count as a session. */
  minutesPerSession: number;
}

/** One finished level with a measured threshold, for the progress chart. */
export interface ProgressPoint {
  id: string;
  at: number;
  stage: number;
  ms: number;
  hard: boolean;
}

export interface Player {
  totalAttempts: number;
  lastAttemptDate: string | null;
  currentStreak: number;
  longestStreak: number;
  /** Per-stage best (lowest) threshold ever achieved, Classic mode. */
  bestThresholdByStage: Record<number, StageBest>;
  /** Per-stage best threshold in Hard mode (4 centre choices). */
  bestHardByStage: Record<number, StageBest>;
  /** Threshold of every finished level, oldest first (for the progress chart). */
  progress: ProgressPoint[];
  /** Minutes of play per local day, YYYY-MM-DD (for the training plan). */
  playByDay: Record<string, number>;
}

export type ThemeId = 'light' | 'mono' | 'indigo' | 'forest' | 'amber';

export interface Settings {
  theme: ThemeId;
  /** Whether the post-stimulus mask is enabled (default true; off matches BrainHQ Double Decision). */
  useMask: boolean;
  /** Trials per level attempt. */
  trialsPerLevel: number;
  /** Visual scene: abstract shapes, or car/truck + road sign on a road backdrop. */
  scene: SceneId;
  /** Colour of the central item ('' = theme default). Both central options share it. */
  centralColor: string;
  /** Colour of the peripheral target and distractors ('' = theme default). */
  targetColor: string;
  /** Play short sounds for right / wrong answers. */
  sound: boolean;
  /** Hard mode: 4 look-alike centre choices instead of 2 (where the scene supports it). */
  hard: boolean;
  /** Surprise me: draw from every theme, or only the ones in surprisePool. */
  surpriseMode: 'all' | 'specific';
  surprisePool: SceneId[];
  /** ACTIVE-style training plan, or null when not started. */
  plan: TrainingPlan | null;
}

export type SceneId =
  | 'shapes'
  | 'road'
  | 'garden'
  | 'fruit'
  | 'birds'
  | 'sea'
  | 'space'
  | 'cards'
  | 'butterflies'
  | 'surprise';

export const SCENE_IDS: readonly SceneId[] = [
  'shapes',
  'road',
  'garden',
  'fruit',
  'birds',
  'sea',
  'space',
  'cards',
  'butterflies',
  'surprise',
];

/** A saved scene this edition doesn't have (e.g. from another edition) falls back to Shapes. */
export function validScene(id: unknown): SceneId {
  return SCENE_IDS.includes(id as SceneId) ? (id as SceneId) : 'shapes';
}

export interface PersistedState {
  schemaVersion: 1;
  settings: Settings;
  player: Player;
  history: SessionAttempt[];
}
