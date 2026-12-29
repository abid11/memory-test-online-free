import {
  CookieConsentState,
  DailyRecord,
  MemoryMode,
  TestResult,
  ThemePreference,
} from '../types/memory';
import { getPreviousDateKey, getTodayDateKey } from './prng';

const KEYS = {
  HISTORY: 'mt_history_v1',
  BESTS: 'mt_bests_v1',
  DAILY: 'mt_daily_v1',
  THEME: 'mt_theme',
  SOUND: 'mt_sound',
  COOKIE: 'mt_cookie_consent',
};

const MAX_HISTORY = 120;

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage quota or privacy mode fallback
  }
}

export type BestsMap = Partial<Record<MemoryMode | 'daily', { score: number; level: number; percentile: number }>>;

export function loadHistory(): TestResult[] {
  const data = safeRead<TestResult[]>(KEYS.HISTORY, []);
  return Array.isArray(data) ? data : [];
}

export function loadBests(): BestsMap {
  return safeRead<BestsMap>(KEYS.BESTS, {});
}

export function saveTestResult(result: Omit<TestResult, 'id' | 'timestamp'>): {
  history: TestResult[];
  bests: BestsMap;
  isNewBest: boolean;
  saved: TestResult;
} {
  const entry: TestResult = {
    ...result,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: Date.now(),
  };

  const prevHistory = loadHistory();
  const history = [entry, ...prevHistory].slice(0, MAX_HISTORY);
  safeWrite(KEYS.HISTORY, history);

  const bests = loadBests();
  const prevBest = bests[entry.mode];
  const isNewBest = !prevBest || entry.score > prevBest.score || (entry.score === prevBest.score && entry.level > prevBest.level);

  if (isNewBest) {
    bests[entry.mode] = {
      score: entry.score,
      level: entry.level,
      percentile: entry.percentile,
    };
    safeWrite(KEYS.BESTS, bests);
  }

  return { history, bests, isNewBest, saved: entry };
}

export function clearHistoryData(): void {
  try {
    window.localStorage.removeItem(KEYS.HISTORY);
    window.localStorage.removeItem(KEYS.BESTS);
  } catch {
    // ignore
  }
}

export function loadDailyRecords(): Record<string, DailyRecord> {
  return safeRead<Record<string, DailyRecord>>(KEYS.DAILY, {});
}

export function saveDailyRecord(record: DailyRecord): Record<string, DailyRecord> {
  const existing = loadDailyRecords();
  const prev = existing[record.dateKey];
  if (!prev || record.score >= prev.score) {
    existing[record.dateKey] = record;
    safeWrite(KEYS.DAILY, existing);
  }
  return existing;
}

export function calculateDailyStreak(records: Record<string, DailyRecord>): number {
  const today = getTodayDateKey();
  const yesterday = getPreviousDateKey(today);
  let cursor = records[today] ? today : records[yesterday] ? yesterday : null;
  if (!cursor) return 0;

  let streak = 0;
  while (cursor && records[cursor]) {
    streak += 1;
    cursor = getPreviousDateKey(cursor);
  }
  return streak;
}

export function loadTheme(): ThemePreference {
  try {
    const raw = window.localStorage.getItem(KEYS.THEME);
    if (raw === 'dark' || raw === 'light') return raw;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // ignore
  }
  return 'light';
}

export function saveTheme(theme: ThemePreference): void {
  try {
    window.localStorage.setItem(KEYS.THEME, theme);
  } catch {
    // ignore
  }
}

export function loadSoundEnabled(): boolean {
  try {
    const raw = window.localStorage.getItem(KEYS.SOUND);
    if (raw === 'false') return false;
    return true;
  } catch {
    return true;
  }
}

export function saveSoundEnabled(enabled: boolean): void {
  try {
    window.localStorage.setItem(KEYS.SOUND, enabled ? 'true' : 'false');
  } catch {
    // ignore
  }
}

export function loadCookieConsent(): CookieConsentState {
  try {
    const raw = window.localStorage.getItem(KEYS.COOKIE);
    if (raw === 'accepted' || raw === 'declined') return raw;
    return null;
  } catch {
    return null;
  }
}

export function saveCookieConsent(state: 'accepted' | 'declined'): void {
  try {
    window.localStorage.setItem(KEYS.COOKIE, state);
  } catch {
    // ignore
  }
}
