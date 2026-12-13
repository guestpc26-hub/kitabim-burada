import { AgeGroup } from '../types/book';

export type ColorblindType = 'deuteranopia' | 'protanopia' | 'tritanopia' | 'achromatopsia';

export interface AccessibilitySettings {
  easyMode: boolean;
  easyModeAutoReason?: 'child-age' | 'senior-age' | 'ai-chat' | 'manual';
  colorblindMode: boolean;
  colorblindType: ColorblindType;
}

export const COLORBLIND_TYPE_LABELS: Record<
  ColorblindType,
  { label: string; description: string; recommendedThemeId: string }
> = {
  deuteranopia: {
    label: 'Kırmızı-Yeşil (Deuteranopia)',
    description: 'En yaygın renk körlüğü; kırmızı/yeşil yerine yüksek kontrastlı mavi ve kehribar tonları kullanılır.',
    recommendedThemeId: 'cb-okabe-ito-dark'
  },
  protanopia: {
    label: 'Kırmızı Zayıflığı (Protanopia)',
    description: 'Kırmızı tonlarını ayırt etmeyi kolaylaştıran kobalt mavi, altın ve net beyaz kontrast.',
    recommendedThemeId: 'cb-cobalt-paper'
  },
  tritanopia: {
    label: 'Mavi-Sarı (Tritanopia)',
    description: 'Mavi-sarı yerine camgöbeği, mercan ve yüksek kontrastlı koyu yüzeyler kullanılır.',
    recommendedThemeId: 'cb-cyan-coral'
  },
  achromatopsia: {
    label: 'Tam Renk Körü / Yüksek Kontrast',
    description: 'Renk bağımsız, maksimum parlaklık kontrastlı siyah-beyaz net arayüz.',
    recommendedThemeId: 'cb-monochrome-hc'
  }
};

const ACCESSIBILITY_STORAGE_KEY = 'kitabim_burada_accessibility_v1';

export const DEFAULT_ACCESSIBILITY_SETTINGS: AccessibilitySettings = {
  easyMode: false,
  colorblindMode: false,
  colorblindType: 'deuteranopia'
};

export function loadAccessibilitySettings(): AccessibilitySettings {
  try {
    const raw = localStorage.getItem(ACCESSIBILITY_STORAGE_KEY);
    if (!raw) return DEFAULT_ACCESSIBILITY_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AccessibilitySettings>;
    return {
      ...DEFAULT_ACCESSIBILITY_SETTINGS,
      ...parsed
    };
  } catch {
    return DEFAULT_ACCESSIBILITY_SETTINGS;
  }
}

export function saveAccessibilitySettings(next: AccessibilitySettings): void {
  try {
    localStorage.setItem(ACCESSIBILITY_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
}

export function applyAccessibilityToDocument(settings: AccessibilitySettings): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.classList.toggle('kb-easy-mode', Boolean(settings.easyMode));
  root.classList.toggle('kb-colorblind-mode', Boolean(settings.colorblindMode));
  if (settings.colorblindMode) {
    root.setAttribute('data-cb-type', settings.colorblindType);
  } else {
    root.removeAttribute('data-cb-type');
  }
}

export function shouldAutoEnableEasyModeForAge(ageGroup: AgeGroup): boolean {
  return ageGroup === '0-5' || ageGroup === '5-10' || ageGroup === '50+';
}

export interface ChatAccessibilityDetection {
  enableColorblind: boolean;
  enableEasyMode: boolean;
  colorblindType?: ColorblindType;
}

export function detectAccessibilityIntentFromChat(rawText: string): ChatAccessibilityDetection {
  const normalized = rawText
    .toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c');

  const enableColorblind =
    /renk\s*koru|renk\s*koruyum|renk\s*korlug|renkleri\s*ayirt\s*edemiyorum|renkleri\s*goremiyorum|deuteranop|protanop|tritanop|dalton/.test(
      normalized
    );

  const enableEasyMode =
    /engelliyim|engelim\s*var|gorme\s*engelli|isitsel|kolay\s*mod|kolay\s*arayuz|buyuk\s*yazi|yazilar\s*kucuk|zor\s*okuyorum|okumakta\s*zorlaniyorum|yasliyim|50\s*yas|60\s*yas|70\s*yas|erisilebilir/.test(
      normalized
    );

  let colorblindType: ColorblindType | undefined;
  if (enableColorblind) {
    if (/mavi\s*sari|tritanop/.test(normalized)) colorblindType = 'tritanopia';
    else if (/tam\s*renk|siyah\s*beyaz|monokrom|akromat/.test(normalized)) colorblindType = 'achromatopsia';
    else if (/protanop/.test(normalized)) colorblindType = 'protanopia';
    else colorblindType = 'deuteranopia';
  }

  return {
    enableColorblind,
    enableEasyMode,
    colorblindType
  };
}
