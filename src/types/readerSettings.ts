export type ReaderFontFamily = 'serif' | 'sans' | 'cambria' | 'verdana' | 'mono' | 'palatino';
export type ReaderThemePreset =
  | 'paper'
  | 'sepia'
  | 'dark'
  | 'amoled'
  | 'forest'
  | 'midnight'
  | 'custom';
export type ReaderTextAlign = 'left' | 'justify' | 'center';
export type PageTransitionMode = 'flip' | 'scroll' | 'two-column';
export type PageTurnEffect = '3d-curl' | 'slide' | 'fade' | 'none';

export interface ReaderSettings {
  themePreset: ReaderThemePreset;
  autoThemeByTime: boolean;
  pageTransition: PageTransitionMode;
  pageTurnEffect: PageTurnEffect;
  pageTurnSound: boolean;
  pageTurnSoundVolume: number;
  volumeKeyPageTurn: boolean;
  bionicReading: boolean;
  focusMode: boolean;
  readingRuler: boolean;
  zenMode: boolean;
  pdfCropPercent: number;
  pdfReflow: boolean;
  fontSize: number;
  fontFamily: ReaderFontFamily;
  fontWeight: number;
  lineHeight: number;
  letterSpacing: number;
  paragraphSpacing: number;
  textAlign: ReaderTextAlign;
  pageMaxWidth: number;
  pagePaddingX: number;
  pagePaddingY: number;
  borderWidth: number;
  borderRadius: number;
  textColor: string;
  pageBgColor: string;
  outerBgColor: string;
  accentColor: string;
  borderColor: string;
  blueLightWarmth: number;
  brightness: number;
  dropCap: boolean;
  showProgressBar: boolean;
  showDwellTimer: boolean;
  showReactionBar: boolean;
  sleepTimerMinutes: number;
}

const SETTINGS_KEY = 'kitabim_burada_reader_settings_v2';

export const READER_THEME_PRESETS: Record<
  Exclude<ReaderThemePreset, 'custom'>,
  {
    label: string;
    emoji: string;
    textColor: string;
    pageBgColor: string;
    outerBgColor: string;
    accentColor: string;
    borderColor: string;
  }
> = {
  paper: {
    label: 'Kırık Beyaz (Kâğıt)',
    emoji: '📄',
    textColor: '#1f1c18',
    pageBgColor: '#fbf9f2',
    outerBgColor: '#f3efe4',
    accentColor: '#b45309',
    borderColor: '#e2dac8'
  },
  sepia: {
    label: 'Sepya',
    emoji: '📜',
    textColor: '#3d2c1e',
    pageBgColor: '#efe4c8',
    outerBgColor: '#e7d8b5',
    accentColor: '#9a3412',
    borderColor: '#d3be94'
  },
  dark: {
    label: 'Koyu Mod',
    emoji: '🌙',
    textColor: '#f1f5f9',
    pageBgColor: '#0f172a',
    outerBgColor: '#060a14',
    accentColor: '#38bdf8',
    borderColor: '#1e293b'
  },
  amoled: {
    label: 'Tam Siyah (AMOLED)',
    emoji: '🖤',
    textColor: '#e5e7eb',
    pageBgColor: '#000000',
    outerBgColor: '#000000',
    accentColor: '#facc15',
    borderColor: '#1f2937'
  },
  forest: {
    label: 'Zümrüt Orman',
    emoji: '🌿',
    textColor: '#e2f3ea',
    pageBgColor: '#0b2920',
    outerBgColor: '#051a14',
    accentColor: '#34d399',
    borderColor: '#134e3a'
  },
  midnight: {
    label: 'Derin Lacivert',
    emoji: '🌌',
    textColor: '#e0e7ff',
    pageBgColor: '#111936',
    outerBgColor: '#070b1e',
    accentColor: '#60a5fa',
    borderColor: '#1e2952'
  }
};

export const FONT_FAMILY_CSS: Record<ReaderFontFamily, { label: string; css: string }> = {
  serif: { label: 'Georgia (Kitap Serif)', css: 'Georgia, "Times New Roman", serif' },
  sans: { label: 'Segoe UI (Modern Sans)', css: '"Segoe UI", system-ui, Arial, sans-serif' },
  cambria: { label: 'Cambria (Klasik Baskı)', css: 'Cambria, Georgia, serif' },
  verdana: { label: 'Verdana (Geniş & Net)', css: 'Verdana, Geneva, sans-serif' },
  palatino: { label: 'Palatino (Edebiyat)', css: '"Palatino Linotype", "Book Antiqua", serif' },
  mono: { label: 'Consolas (Daktilo)', css: 'Consolas, "Courier New", monospace' }
};

export const DEFAULT_READER_SETTINGS: ReaderSettings = {
  themePreset: 'paper',
  autoThemeByTime: false,
  pageTransition: 'flip',
  pageTurnEffect: '3d-curl',
  pageTurnSound: true,
  pageTurnSoundVolume: 0.65,
  volumeKeyPageTurn: false,
  bionicReading: false,
  focusMode: false,
  readingRuler: false,
  zenMode: false,
  pdfCropPercent: 0,
  pdfReflow: true,
  fontSize: 19,
  fontFamily: 'serif',
  fontWeight: 400,
  lineHeight: 1.85,
  letterSpacing: 0.2,
  paragraphSpacing: 18,
  textAlign: 'justify',
  pageMaxWidth: 980,
  pagePaddingX: 44,
  pagePaddingY: 40,
  borderWidth: 1,
  borderRadius: 22,
  textColor: READER_THEME_PRESETS.paper.textColor,
  pageBgColor: READER_THEME_PRESETS.paper.pageBgColor,
  outerBgColor: READER_THEME_PRESETS.paper.outerBgColor,
  accentColor: READER_THEME_PRESETS.paper.accentColor,
  borderColor: READER_THEME_PRESETS.paper.borderColor,
  blueLightWarmth: 0,
  brightness: 100,
  dropCap: false,
  showProgressBar: true,
  showDwellTimer: true,
  showReactionBar: true,
  sleepTimerMinutes: 0
};

export function loadReaderSettings(): ReaderSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_READER_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<ReaderSettings>;
    // Migrate legacy 'light' or 'contrast' preset names cleanly
    const migratedPreset: ReaderThemePreset =
      (parsed.themePreset as string) === 'light'
        ? 'paper'
        : (parsed.themePreset as string) === 'contrast'
        ? 'amoled'
        : parsed.themePreset || 'paper';
    return { ...DEFAULT_READER_SETTINGS, ...parsed, themePreset: migratedPreset };
  } catch {
    return DEFAULT_READER_SETTINGS;
  }
}

export function saveReaderSettings(settings: ReaderSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage error
  }
}
