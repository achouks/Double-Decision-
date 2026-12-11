import type { Player, Settings } from '../engine/types';
import { mergeDays, mergeProgress } from '../engine/training';

/**
 * Optional sync to the Claude artifact database, so progress survives when
 * browser storage is wiped (e.g. in the installed desktop app). Only settings
 * and player stats (bests, streaks) are synced — the raw trial history stays
 * local, since it can grow past document size limits and isn't displayed.
 *
 * Everything here degrades to a no-op when the page isn't running inside
 * Claude (e.g. opened as a plain .html file).
 */

export interface CloudSnapshot {
  settings: Settings;
  player: Player;
  updatedAt: number;
}

export interface CloudSync {
  /** Resolves the stored snapshot (or null if none). Rejects if the read failed. */
  load(): Promise<CloudSnapshot | null>;
  save(snap: CloudSnapshot): void;
}

type ClaudeGlobal = { use?: (name: string) => Promise<any> };

export async function connectCloud(): Promise<CloudSync | null> {
  const claude = (window as unknown as { claude?: ClaudeGlobal }).claude;
  if (!claude || typeof claude.use !== 'function') return null;
  try {
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
    if (!db || !user) return null;
    const id: string | null = await user.id();
    if (!id) return null;
    const ref = db.doc(`data/users/${id}/progress`);

    let writing = false;
    let pending: CloudSnapshot | null = null;
    const flush = async () => {
      if (writing || !pending) return;
      writing = true;
      const next = pending;
      pending = null;
      try {
        await ref.set(JSON.parse(JSON.stringify(next)));
      } catch {
        // Ignore; local storage still holds the state.
      } finally {
        writing = false;
        if (pending) void flush();
      }
    };

    return {
      async load() {
        const snap = await withTimeout<any>(ref.get(), 10000);
        if (!snap || !snap.exists) {
          if (snap?.metadata?.fromCache) throw new Error('cache-only read');
          return null;
        }
        const d = snap.data() as Partial<CloudSnapshot>;
        if (!d || !d.settings || !d.player) return null;
        return {
          settings: { ...d.settings },
          player: {
            ...d.player,
            bestThresholdByStage: { ...(d.player.bestThresholdByStage ?? {}) },
            bestHardByStage: { ...(d.player.bestHardByStage ?? {}) },
            progress: [...(d.player.progress ?? [])],
            playByDay: { ...(d.player.playByDay ?? {}) },
          },
          updatedAt: Number(d.updatedAt) || 0,
        };
      },
      save(snap) {
        pending = snap;
        void flush();
      },
    };
  } catch {
    return null;
  }
}

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('timeout')), ms);
    p.then(
      (v) => {
        clearTimeout(t);
        resolve(v);
      },
      (e) => {
        clearTimeout(t);
        reject(e);
      },
    );
  });
}

/** Combine local and cloud progress without losing either side's bests. */
function mergeBests(x: Player['bestThresholdByStage'] = {}, y: Player['bestThresholdByStage'] = {}) {
  const best = { ...x };
  for (const [k, v] of Object.entries(y)) {
    const key = Number(k);
    const cur = best[key];
    if (!cur || v.thresholdMs < cur.thresholdMs) best[key] = v;
  }
  return best;
}

export function mergePlayer(a: Player, b: Player): Player {
  const newer = (a.lastAttemptDate ?? '') >= (b.lastAttemptDate ?? '') ? a : b;
  return {
    totalAttempts: Math.max(a.totalAttempts, b.totalAttempts),
    lastAttemptDate: newer.lastAttemptDate,
    currentStreak: newer.currentStreak,
    longestStreak: Math.max(a.longestStreak, b.longestStreak),
    bestThresholdByStage: mergeBests(a.bestThresholdByStage, b.bestThresholdByStage),
    bestHardByStage: mergeBests(a.bestHardByStage, b.bestHardByStage),
    progress: mergeProgress(a.progress, b.progress),
    playByDay: mergeDays(a.playByDay, b.playByDay),
  };
}
