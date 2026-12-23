import type { PersistedStats } from './types';

const STORAGE_KEY = 'roshambo_state_v1';

export const EMPTY_STATS: PersistedStats = {
  wins: 0,
  losses: 0,
  ties: 0,
  currentStreak: 0,
  bestStreak: 0,
  validThrows: 0,
  invalidAttempts: 0,
  roundHistory: [],
  invalidHistory: [],
};

export function loadStats(): PersistedStats {
  if (typeof window === 'undefined') return EMPTY_STATS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_STATS;
    const parsed = JSON.parse(raw) as Partial<PersistedStats>;
    return {
      wins: typeof parsed.wins === 'number' ? parsed.wins : 0,
      losses: typeof parsed.losses === 'number' ? parsed.losses : 0,
      ties: typeof parsed.ties === 'number' ? parsed.ties : 0,
      currentStreak:
        typeof parsed.currentStreak === 'number' ? parsed.currentStreak : 0,
      bestStreak: typeof parsed.bestStreak === 'number' ? parsed.bestStreak : 0,
      validThrows:
        typeof parsed.validThrows === 'number' ? parsed.validThrows : 0,
      invalidAttempts:
        typeof parsed.invalidAttempts === 'number' ? parsed.invalidAttempts : 0,
      roundHistory: Array.isArray(parsed.roundHistory)
        ? parsed.roundHistory.slice(0, 30)
        : [],
      invalidHistory: Array.isArray(parsed.invalidHistory)
        ? parsed.invalidHistory.slice(0, 30)
        : [],
    };
  } catch {
    return EMPTY_STATS;
  }
}

export function saveStats(stats: PersistedStats): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}
