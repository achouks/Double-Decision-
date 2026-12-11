import { useCallback, useEffect, useRef, useState } from 'react';
import { createLocalStorageAdapter } from '../storage/localStorage';
import type { AppStorage } from '../storage/Storage';
import { HISTORY_CAP } from '../engine/constants';
import type {
  PersistedState,
  Player,
  SessionAttempt,
  Settings,
} from '../engine/types';
import { createDefaultState } from './defaultState';
import { validScene } from '../engine/types';
import { connectCloud, mergePlayer, type CloudSync } from '../storage/cloudSync';
import { attemptMinutes, dayKey, mergeProgress, progressPointFrom } from '../engine/training';

const SAVE_DEBOUNCE_MS = 500;

// One adapter for the whole app. Creating it as a default parameter would
// mint a new object identity every render and churn the save effect's deps.
const defaultStorage = createLocalStorageAdapter();

export interface UsePlayerState {
  state: PersistedState;
  updateSettings: (patch: Partial<Settings>) => void;
  recordAttempt: (attempt: SessionAttempt) => void;
  resetAll: () => void;
}

export function usePlayerState(storage: AppStorage = defaultStorage): UsePlayerState {
  const [state, setState] = useState<PersistedState>(() => withBackfill(storage.load() ?? createDefaultState()));
  const stateRef = useRef(state);
  stateRef.current = state;
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => storage.save(state), SAVE_DEBOUNCE_MS);
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [state, storage]);

  // Cloud sync (only inside Claude). Writes are enabled only after the stored
  // copy has been read, so a slow or failed read never overwrites real progress.
  const cloudRef = useRef<CloudSync | null>(null);
  const cloudReady = useRef(false);
  const pushCloud = useCallback((s: PersistedState) => {
    if (cloudReady.current && cloudRef.current) {
      cloudRef.current.save({ settings: s.settings, player: s.player, updatedAt: Date.now() });
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const cloud = await connectCloud();
      if (!cloud || cancelled) return;
      try {
        const remote = await cloud.load();
        if (cancelled) return;
        cloudRef.current = cloud;
        cloudReady.current = true;
        if (remote) {
          setState((prev) => ({
            ...prev,
            settings: (() => {
              const st = { ...createDefaultState().settings, ...remote.settings };
              return { ...st, scene: validScene(st.scene) };
            })(),
            player: mergePlayer(prev.player, remote.player),
          }));
        } else if (stateRef.current.player.totalAttempts > 0) {
          pushCloud(stateRef.current);
        }
      } catch {
        // Read failed or timed out: stay local-only this session.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [pushCloud]);

  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    pushCloud(state);
  }, [state, pushCloud]);

  // The debounce above would lose the final write if the tab closes within
  // 500ms of the last change — flush synchronously when the page is hidden.
  useEffect(() => {
    const flush = () => storage.save(stateRef.current);
    window.addEventListener('pagehide', flush);
    return () => window.removeEventListener('pagehide', flush);
  }, [storage]);

  useEffect(() => {
    document.documentElement.dataset.theme = state.settings.theme;
  }, [state.settings.theme]);

  useEffect(() => {
    const root = document.documentElement.style;
    const apply = (name: string, value: string) =>
      value ? root.setProperty(name, value) : root.removeProperty(name);
    apply('--stim-central', state.settings.centralColor);
    apply('--stim-target', state.settings.targetColor);
  }, [state.settings.centralColor, state.settings.targetColor]);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const recordAttempt = useCallback((attempt: SessionAttempt) => {
    setState((prev) => {
      const history = [attempt, ...prev.history].slice(0, HISTORY_CAP);
      const player = updatePlayerWithAttempt(prev.player, attempt);
      return { ...prev, history, player };
    });
  }, []);

  const resetAll = useCallback(() => {
    setState(createDefaultState());
    storage.clear();
  }, [storage]);

  return { state, updateSettings, recordAttempt, resetAll };
}

function updatePlayerWithAttempt(prev: Player, attempt: SessionAttempt): Player {
  const today = localDateKey(attempt.finishedAt);
  let currentStreak = prev.currentStreak;
  if (prev.lastAttemptDate === today) {
    /* same day, no streak change */
  } else if (prev.lastAttemptDate && isYesterday(prev.lastAttemptDate, today)) {
    currentStreak = prev.currentStreak + 1;
  } else {
    currentStreak = 1;
  }

  const bestThresholdByStage = { ...prev.bestThresholdByStage };
  const bestHardByStage = { ...(prev.bestHardByStage ?? {}) };
  const bests = attempt.hard ? bestHardByStage : bestThresholdByStage;
  if (attempt.thresholdMs !== null) {
    const existing = bests[attempt.stageId];
    if (!existing || attempt.thresholdMs < existing.thresholdMs) {
      bests[attempt.stageId] = {
        thresholdMs: attempt.thresholdMs,
        attemptId: attempt.id,
        achievedAt: attempt.finishedAt,
      };
    }
  }

  const point = progressPointFrom(attempt);
  const progress = point ? mergeProgress(prev.progress, [point]) : prev.progress ?? [];
  const day = dayKey(attempt.finishedAt);
  const playByDay = { ...(prev.playByDay ?? {}) };
  playByDay[day] = Math.round(((playByDay[day] ?? 0) + attemptMinutes(attempt)) * 100) / 100;

  return {
    ...prev,
    progress,
    playByDay,
    totalAttempts: prev.totalAttempts + 1,
    lastAttemptDate: today,
    currentStreak,
    longestStreak: Math.max(prev.longestStreak, currentStreak),
    bestThresholdByStage,
    bestHardByStage,
  };
}

function localDateKey(epochMs: number): string {
  const d = new Date(epochMs);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function isYesterday(prev: string, today: string): boolean {
  const t = new Date(today + 'T00:00:00Z').getTime();
  const p = new Date(prev + 'T00:00:00Z').getTime();
  return t - p === 24 * 60 * 60 * 1000;
}

/** Older saves have attempt history but no progress log / minutes yet: build them once. */
function withBackfill(state: PersistedState): PersistedState {
  const p = state.player;
  if ((p.progress?.length ?? 0) > 0 || state.history.length === 0) {
    return { ...state, player: { ...p, progress: p.progress ?? [], playByDay: p.playByDay ?? {} } };
  }
  const points = state.history.map(progressPointFrom).filter((x): x is NonNullable<typeof x> => x !== null);
  const playByDay: Record<string, number> = { ...(p.playByDay ?? {}) };
  if (!p.playByDay || Object.keys(p.playByDay).length === 0) {
    for (const a of state.history) {
      const d = dayKey(a.finishedAt);
      playByDay[d] = Math.round(((playByDay[d] ?? 0) + attemptMinutes(a)) * 100) / 100;
    }
  }
  return { ...state, player: { ...p, progress: mergeProgress([], points), playByDay } };
}
