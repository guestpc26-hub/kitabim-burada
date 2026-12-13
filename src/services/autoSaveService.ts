export type SessionActiveTab = 'library' | 'voice' | 'analytics' | 'settings';

export type AutoSaveReason = 'interval' | 'manual' | 'unload' | 'navigation' | 'hidden';

export interface AutoSaveSnapshot {
  activeTab: SessionActiveTab;
  openBookId: string | null;
  openBookTitle?: string;
  openBookPageIndex: number;
  openBookCfi?: string;
  savedAt: string;
  reason: AutoSaveReason;
}

export interface AutoSaveConfig {
  enabled: boolean;
  autoResumeOnStart: boolean;
  intervalMinutes: number;
}

export const AUTO_SAVE_INTERVAL_MS = 3 * 60 * 1000; // 3 dakika (180.000 ms)

const SNAPSHOT_KEY = 'kitabim_burada_autosave_snapshot_v1';
const CONFIG_KEY = 'kitabim_burada_autosave_config_v2';

export const DEFAULT_AUTO_SAVE_CONFIG: AutoSaveConfig = {
  enabled: true,
  autoResumeOnStart: false,
  intervalMinutes: 3
};

const memoryFallback = new Map<string, string>();

function readRaw(key: string): string | null {
  try {
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem(key);
    }
  } catch {
    // ignore
  }
  return memoryFallback.get(key) ?? null;
}

function writeRaw(key: string, value: string): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, value);
    }
  } catch {
    // ignore
  }
  memoryFallback.set(key, value);
}

function removeRaw(key: string): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(key);
    }
  } catch {
    // ignore
  }
  memoryFallback.delete(key);
}

export function loadAutoSaveConfig(): AutoSaveConfig {
  const raw = readRaw(CONFIG_KEY);
  if (!raw) return DEFAULT_AUTO_SAVE_CONFIG;
  try {
    const parsed = JSON.parse(raw) as Partial<AutoSaveConfig>;
    return {
      ...DEFAULT_AUTO_SAVE_CONFIG,
      ...parsed,
      intervalMinutes:
        typeof parsed.intervalMinutes === 'number' && parsed.intervalMinutes >= 1
          ? parsed.intervalMinutes
          : 3
    };
  } catch {
    return DEFAULT_AUTO_SAVE_CONFIG;
  }
}

export function saveAutoSaveConfig(config: AutoSaveConfig): AutoSaveConfig {
  const normalized: AutoSaveConfig = {
    enabled: Boolean(config.enabled),
    autoResumeOnStart: Boolean(config.autoResumeOnStart),
    intervalMinutes: Math.max(1, Math.round(config.intervalMinutes || 3))
  };
  writeRaw(CONFIG_KEY, JSON.stringify(normalized));
  return normalized;
}

export function saveSessionSnapshot(
  input: Omit<AutoSaveSnapshot, 'savedAt'> & { savedAt?: string }
): AutoSaveSnapshot {
  const snapshot: AutoSaveSnapshot = {
    activeTab: input.activeTab,
    openBookId: input.openBookId ?? null,
    openBookTitle: input.openBookTitle,
    openBookPageIndex: Math.max(0, Math.floor(input.openBookPageIndex || 0)),
    openBookCfi: input.openBookCfi,
    reason: input.reason,
    savedAt: input.savedAt ?? new Date().toISOString()
  };
  writeRaw(SNAPSHOT_KEY, JSON.stringify(snapshot));
  return snapshot;
}

export function loadSessionSnapshot(): AutoSaveSnapshot | null {
  const raw = readRaw(SNAPSHOT_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<AutoSaveSnapshot>;
    if (!parsed || typeof parsed !== 'object') return null;
    const validTabs: SessionActiveTab[] = ['library', 'voice', 'analytics', 'settings'];
    const activeTab = validTabs.includes(parsed.activeTab as SessionActiveTab)
      ? (parsed.activeTab as SessionActiveTab)
      : 'library';
    return {
      activeTab,
      openBookId: typeof parsed.openBookId === 'string' && parsed.openBookId ? parsed.openBookId : null,
      openBookTitle: typeof parsed.openBookTitle === 'string' ? parsed.openBookTitle : undefined,
      openBookPageIndex:
        typeof parsed.openBookPageIndex === 'number' && parsed.openBookPageIndex >= 0
          ? Math.floor(parsed.openBookPageIndex)
          : 0,
      openBookCfi: typeof parsed.openBookCfi === 'string' ? parsed.openBookCfi : undefined,
      savedAt: typeof parsed.savedAt === 'string' ? parsed.savedAt : new Date().toISOString(),
      reason: (parsed.reason as AutoSaveReason) || 'interval'
    };
  } catch {
    return null;
  }
}

export function clearSessionSnapshot(): void {
  removeRaw(SNAPSHOT_KEY);
}
