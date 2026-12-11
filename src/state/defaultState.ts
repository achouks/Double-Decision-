import { DEFAULT_TRIALS_PER_LEVEL } from '../engine/constants';
import type { PersistedState } from '../engine/types';

export function createDefaultState(): PersistedState {
  return {
    schemaVersion: 1,
    settings: {
      theme: 'light',
      useMask: true,
      trialsPerLevel: DEFAULT_TRIALS_PER_LEVEL,
      scene: 'shapes',
      centralColor: '',
      targetColor: '',
      sound: true,
      hard: false,
      surpriseMode: 'all',
      surprisePool: [],
      plan: null,
    },
    player: {
      totalAttempts: 0,
      lastAttemptDate: null,
      currentStreak: 0,
      longestStreak: 0,
      bestThresholdByStage: {},
      bestHardByStage: {},
      progress: [],
      playByDay: {},
    },
    history: [],
  };
}
