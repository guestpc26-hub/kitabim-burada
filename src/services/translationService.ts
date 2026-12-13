import { BookPage, LANGUAGE_LABELS, LanguageCode } from '../types/book';

const CACHE_KEY = 'kitabim_burada_tr_cache_v1';

function getCache(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) || '{}') as Record<string, string>;
  } catch {
    return {};
  }
}

function setCache(key: string, value: string): void {
  try {
    const current = getCache();
    const keys = Object.keys(current);
    if (keys.length > 400) {
      delete current[keys[0]];
    }
    current[key] = value;
    localStorage.setItem(CACHE_KEY, JSON.stringify(current));
  } catch {
    // Storage full
  }
}

export async function translateText(
  text: string,
  sourceLang: LanguageCode,
  targetLang: LanguageCode
): Promise<{ text: string; translatedOnline: boolean }> {
  if (!text.trim() || sourceLang === targetLang) {
    return { text, translatedOnline: true };
  }

  const cacheKey = `${sourceLang}:${targetLang}:${text.slice(0, 80)}:${text.length}`;
  const cache = getCache();
  if (cache[cacheKey]) {
    return { text: cache[cacheKey], translatedOnline: true };
  }

  // Primary endpoint: Google Translate GTX public endpoint
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sourceLang}&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`;
    const res = await fetch(url);
    if (res.ok) {
      const data = (await res.json()) as Array<Array<[string]>>;
      if (Array.isArray(data) && Array.isArray(data[0])) {
        const joined = data[0].map((part) => part[0]).join('');
        if (joined.trim()) {
          setCache(cacheKey, joined);
          return { text: joined, translatedOnline: true };
        }
      }
    }
  } catch {
    // Try secondary endpoint
  }

  // Secondary endpoint: MyMemory Translation API
  try {
    const mmUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
      text.slice(0, 480)
    )}&langpair=${sourceLang}|${targetLang}`;
    const res = await fetch(mmUrl);
    if (res.ok) {
      const json = (await res.json()) as { responseData?: { translatedText?: string } };
      const out = json.responseData?.translatedText;
      if (out && out.trim()) {
        setCache(cacheKey, out);
        return { text: out, translatedOnline: true };
      }
    }
  } catch {
    // Offline fallback
  }

  return {
    text: `[${LANGUAGE_LABELS[targetLang]} Çevrimdışı Önizleme — Canlı çeviri için internet bağlantısı gereklidir; seslendirme seçili dil motoruyla çalışmaya devam eder.]\n\n${text}`,
    translatedOnline: false
  };
}

export async function translateBookPage(
  page: BookPage,
  sourceLang: LanguageCode,
  targetLang: LanguageCode
): Promise<{ page: BookPage; translatedOnline: boolean }> {
  if (sourceLang === targetLang) {
    return { page, translatedOnline: true };
  }

  const [titleRes, contentRes] = await Promise.all([
    page.title ? translateText(page.title, sourceLang, targetLang) : Promise.resolve({ text: '', translatedOnline: true }),
    translateText(page.content, sourceLang, targetLang)
  ]);

  return {
    translatedOnline: contentRes.translatedOnline,
    page: {
      ...page,
      title: page.title ? titleRes.text : undefined,
      content: contentRes.text
    }
  };
}
