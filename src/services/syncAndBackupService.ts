import { loadSavedAppTheme, saveAppTheme } from '../types/appTheme';
import { loadReaderSettings, saveReaderSettings } from '../types/readerSettings';
import { loadAllHighlights, saveAllHighlights } from './highlightsDb';
import { loadAnalytics, loadUserProfile, saveAnalytics, saveUserProfile } from '../utils/storage';

/**
 * Generates an EPUB Canonical Fragment Identifier (CFI) independent of font size or screen width.
 */
export function buildEpubCfi(pageIndex: number, paragraphIndex = 0, charOffset = 0): string {
  const spineStep = (pageIndex + 1) * 2;
  const paraStep = (paragraphIndex + 1) * 2;
  return `epubcfi(/6/${spineStep}!/4/${paraStep}:${charOffset})`;
}

export function parseEpubCfi(cfi: string): { pageIndex: number; paragraphIndex: number; charOffset: number } | null {
  const m = cfi.match(/^epubcfi\(\/6\/(\d+)!\/4\/(\d+):(\d+)\)$/);
  if (!m) return null;
  return {
    pageIndex: Math.max(0, Math.floor(Number(m[1]) / 2) - 1),
    paragraphIndex: Math.max(0, Math.floor(Number(m[2]) / 2) - 1),
    charOffset: Number(m[3]) || 0
  };
}

export interface FullBackupPayload {
  app: 'Kitabım Burada';
  version: 2;
  exportedAt: string;
  user: ReturnType<typeof loadUserProfile>;
  analytics: ReturnType<typeof loadAnalytics>;
  highlights: ReturnType<typeof loadAllHighlights>;
  readerSettings: ReturnType<typeof loadReaderSettings>;
  appTheme: ReturnType<typeof loadSavedAppTheme>;
}

export function createFullBackupPayload(): FullBackupPayload {
  return {
    app: 'Kitabım Burada',
    version: 2,
    exportedAt: new Date().toISOString(),
    user: loadUserProfile(),
    analytics: loadAnalytics(),
    highlights: loadAllHighlights(),
    readerSettings: loadReaderSettings(),
    appTheme: loadSavedAppTheme()
  };
}

export function restoreFullBackupPayload(rawJson: string): { ok: boolean; message: string } {
  try {
    const data = JSON.parse(rawJson) as Partial<FullBackupPayload>;
    if (data.app !== 'Kitabım Burada') {
      return { ok: false, message: 'Geçersiz yedek dosyası formatı.' };
    }
    if (data.user) saveUserProfile(data.user);
    if (data.analytics) saveAnalytics(data.analytics);
    if (Array.isArray(data.highlights)) saveAllHighlights(data.highlights);
    if (data.readerSettings) saveReaderSettings(data.readerSettings);
    if (data.appTheme) saveAppTheme(data.appTheme);
    return {
      ok: true,
      message: 'Tüm okuma geçmişiniz (CFI konumları), vurgularınız, raflarınız ve tema ayarlarınız geri yüklendi!'
    };
  } catch (err) {
    return {
      ok: false,
      message: `Yedek okunamadı: ${err instanceof Error ? err.message : 'Bozuk JSON'}`
    };
  }
}

export function generateCrossDeviceSyncCode(): string {
  const analytics = loadAnalytics();
  const compact = {
    p: analytics.readingProgress,
    s: analytics.shelves || {},
    d: analytics.dailyMinutes || {},
    k: analytics.streakDays || 0,
    t: new Date().toISOString()
  };
  const json = JSON.stringify(compact);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  return `KB-SYNC-${btoa(bin)}`;
}

export function applyCrossDeviceSyncCode(code: string): { ok: boolean; message: string } {
  try {
    const clean = code.trim();
    if (!clean.startsWith('KB-SYNC-')) {
      return { ok: false, message: 'Senkronizasyon kodu "KB-SYNC-" ile başlamalıdır.' };
    }
    const b64 = clean.slice(8);
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const parsed = JSON.parse(new TextDecoder().decode(bytes)) as {
      p?: ReturnType<typeof loadAnalytics>['readingProgress'];
      s?: Record<string, string[]>;
      d?: Record<string, number>;
      k?: number;
    };

    const current = loadAnalytics();
    const merged = {
      ...current,
      readingProgress: { ...current.readingProgress, ...(parsed.p || {}) },
      shelves: { ...(current.shelves || {}), ...(parsed.s || {}) },
      dailyMinutes: { ...(current.dailyMinutes || {}), ...(parsed.d || {}) },
      streakDays: Math.max(current.streakDays || 0, parsed.k || 0)
    };
    saveAnalytics(merged);
    return {
      ok: true,
      message: 'Cihazlar arası okuma konumları (EPUB CFI), raflar ve seri verileri senkronize edildi!'
    };
  } catch {
    return { ok: false, message: 'Senkronizasyon kodu çözümlenemedi.' };
  }
}
