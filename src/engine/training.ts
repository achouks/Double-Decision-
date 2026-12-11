/**
 * Training plan (ACTIVE-style) and progress log helpers. Pure functions so they
 * can be unit tested; dates are local calendar days written as YYYY-MM-DD.
 *
 * The ACTIVE speed-training arm gave 10 sessions of 60–75 minutes over 5–6
 * weeks, with booster sessions roughly 11 and 35 months later. A "session"
 * here is any calendar day on which the player reaches their chosen minutes.
 */
import type { ProgressPoint, SessionAttempt, TrainingPlan } from './types';

export const CORE_SESSIONS = 10;
export const BOOSTER_SESSIONS = 4;
export const BOOSTER_MONTHS: readonly [number, number] = [11, 35];
/** A single level counts for at most this many minutes (guards against an idle tab). */
export const MAX_LEVEL_MINUTES = 20;
export const PROGRESS_CAP = 600;

export function dayKey(epochMs: number): string {
  const d = new Date(epochMs);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Local noon of a day key, to stay clear of DST edges. */
export function dayDate(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
}

export function addDays(key: string, n: number): string {
  const d = dayDate(key);
  d.setDate(d.getDate() + n);
  return dayKey(d.getTime());
}

export function addMonths(key: string, n: number): string {
  const d = dayDate(key);
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + n);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, last));
  return dayKey(d.getTime());
}

export function daysBetween(a: string, b: string): number {
  return Math.round((dayDate(b).getTime() - dayDate(a).getTime()) / 86_400_000);
}

export function formatDay(key: string, withYear = false): string {
  return dayDate(key).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    ...(withYear ? { year: 'numeric' } : {}),
  });
}

/** Minutes a finished level adds to its day. */
export function attemptMinutes(a: Pick<SessionAttempt, 'startedAt' | 'finishedAt'>): number {
  const m = (a.finishedAt - a.startedAt) / 60_000;
  return Math.max(0, Math.min(MAX_LEVEL_MINUTES, Number.isFinite(m) ? m : 0));
}

export type PlanPhase = 'core' | 'rest' | 'booster1' | 'between' | 'booster2' | 'done';

export interface PlanStatus {
  todayMinutes: number;
  todayDone: boolean;
  core: string[];
  booster1: string[];
  booster2: string[];
  boosterStarts: [string, string];
  phase: PlanPhase;
  /** Suggested day for the next session (may be today). */
  nextDay: string | null;
}

export function planStatus(plan: TrainingPlan, playByDay: Record<string, number>, today: string): PlanStatus {
  const target = plan.minutesPerSession;
  const sessionDays = Object.keys(playByDay)
    .filter((d) => d >= plan.startDate && (playByDay[d] ?? 0) >= target)
    .sort();
  const core = sessionDays.slice(0, CORE_SESSIONS);
  const after = sessionDays.slice(CORE_SESSIONS);
  const b1 = addMonths(plan.startDate, BOOSTER_MONTHS[0]);
  const b2 = addMonths(plan.startDate, BOOSTER_MONTHS[1]);
  const booster1 = after.filter((d) => d >= b1 && d < b2).slice(0, BOOSTER_SESSIONS);
  const booster2 = after.filter((d) => d >= b2).slice(0, BOOSTER_SESSIONS);

  let phase: PlanPhase;
  if (core.length < CORE_SESSIONS) phase = 'core';
  else if (today < b1) phase = 'rest';
  else if (today < b2) phase = booster1.length < BOOSTER_SESSIONS ? 'booster1' : 'between';
  else phase = booster2.length < BOOSTER_SESSIONS ? 'booster2' : 'done';

  const todayMinutes = playByDay[today] ?? 0;
  const todayDone = todayMinutes >= target;

  // Roughly two sessions a week: suggest 3 days after the last one.
  let nextDay: string | null = null;
  if (phase === 'core' || phase === 'booster1' || phase === 'booster2') {
    const last = sessionDays[sessionDays.length - 1];
    if (todayDone) nextDay = addDays(today, 3);
    else if (!last) nextDay = today;
    else {
      const due = addDays(last, 3);
      nextDay = due > today ? due : today;
    }
  } else if (phase === 'rest') nextDay = b1;
  else if (phase === 'between') nextDay = b2;

  return { todayMinutes, todayDone, core, booster1, booster2, boosterStarts: [b1, b2], phase, nextDay };
}

export function progressPointFrom(a: SessionAttempt): ProgressPoint | null {
  if (a.thresholdMs === null) return null;
  return { id: a.id, at: a.finishedAt, stage: a.stageId, ms: Math.round(a.thresholdMs), hard: !!a.hard };
}

/** Union of two logs by id, oldest first, capped to the most recent entries. */
export function mergeProgress(a: ProgressPoint[] = [], b: ProgressPoint[] = []): ProgressPoint[] {
  const byId = new Map<string, ProgressPoint>();
  for (const p of [...a, ...b]) byId.set(p.id, p);
  return [...byId.values()].sort((x, y) => x.at - y.at).slice(-PROGRESS_CAP);
}

export function mergeDays(a: Record<string, number> = {}, b: Record<string, number> = {}): Record<string, number> {
  const out = { ...a };
  for (const [k, v] of Object.entries(b)) out[k] = Math.max(out[k] ?? 0, v);
  return out;
}
