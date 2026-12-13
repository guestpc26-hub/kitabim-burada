export interface ValidationResult {
  ok: boolean;
  reason?: 'profanity' | 'gibberish';
  message?: string;
}

const PROFANITY_LIST = [
  'amk',
  'aq',
  'amq',
  'mk',
  'oc',
  'oç',
  'orospu',
  'orosbu',
  'oruspu',
  'piç',
  'pic',
  'siktir',
  'siktr',
  'sikim',
  'sikeyim',
  'sikerim',
  'yarrak',
  'yarak',
  'yarrag',
  'göt',
  'got',
  'gotveren',
  'götveren',
  'kahpe',
  'pezevenk',
  'puşt',
  'pust',
  'ibne',
  'amcık',
  'amcik',
  'taşak',
  'tasak',
  'kaltak',
  'sürtük',
  'surtuk',
  'gerizekali',
  'gerizekalı',
  'salak',
  'aptal',
  'mal',
  'fuck',
  'shit',
  'bitch',
  'asshole',
  'dick',
  'cock',
  'pussy',
  'bastard',
  'whore',
  'slut',
  'motherfucker'
];

const KEYBOARD_ROWS = [
  'qwertyuiop',
  'asdfghjkl',
  'zxcvbnm',
  'qwertzuiop',
  'poiuytrewq',
  'lkjhgfdsa',
  'mnbvcxz',
  '1234567890'
];

function normalizeForProfanity(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/ç/g, 'c')
    .replace(/ğ/g, 'g')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ş/g, 's')
    .replace(/ü/g, 'u')
    .replace(/0/g, 'o')
    .replace(/1/g, 'i')
    .replace(/3/g, 'e')
    .replace(/4/g, 'a')
    .replace(/5/g, 's')
    .replace(/7/g, 't')
    .replace(/@/g, 'a')
    .replace(/\$/g, 's')
    .trim();
}

export function containsProfanity(text: string): boolean {
  const normalized = normalizeForProfanity(text);
  const tokens = normalized.split(/[^a-z0-9]+/).filter(Boolean);
  const compact = normalized.replace(/[^a-z0-9]/g, '');

  for (const bad of PROFANITY_LIST) {
    const cleanBad = normalizeForProfanity(bad);
    if (tokens.includes(cleanBad)) return true;
    if (cleanBad.length >= 4 && compact.includes(cleanBad)) return true;
  }
  return false;
}

export function looksLikeGibberish(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed) return false;
  // Skip strict gibberish check for email addresses unless clearly spammy local-part
  const target = trimmed.includes('@') ? trimmed.split('@')[0] : trimmed;
  const clean = normalizeForProfanity(target).replace(/[^a-z]/g, '');
  if (clean.length < 3) return false;

  // 1. Same letter repeated 3+ times (e.g. aaaa, kkkkk, sssss)
  if (/(.)\1\1/.test(clean)) return true;

  // 2. Keyboard mashing sequences of length >= 4 (asdf, qwer, zxcv, etc.)
  for (const row of KEYBOARD_ROWS) {
    for (let i = 0; i <= row.length - 4; i++) {
      const seq = row.slice(i, i + 4);
      if (clean.includes(seq)) return true;
    }
  }

  // 3. 5+ consecutive consonants without a vowel
  if (/[bcdfghjklmnpqrstvwxyz]{5,}/.test(clean)) return true;

  // 4. Token of length >= 5 with zero vowels
  const words = normalizeForProfanity(target).split(/[^a-z]+/).filter(Boolean);
  const vowels = /[aeiou]/;
  for (const w of words) {
    if (w.length >= 5 && !vowels.test(w)) {
      return true;
    }
  }

  // 5. Very low character diversity on long strings (e.g. asdasdasd)
  if (clean.length >= 7) {
    const uniqueChars = new Set(clean.split('')).size;
    if (uniqueChars <= 2) return true;
  }

  return false;
}

export function validateUserInput(text: string, allowProfanity = false): ValidationResult {
  if (!text.trim()) return { ok: true };
  if (!allowProfanity && containsProfanity(text)) {
    return {
      ok: false,
      reason: 'profanity',
      message: 'Küfür, hakaret veya uygunsuz ifade tespit edildi.'
    };
  }
  if (looksLikeGibberish(text)) {
    return {
      ok: false,
      reason: 'gibberish',
      message: 'Rastgele veya anlamsız harf dizisi tespit edildi.'
    };
  }
  return { ok: true };
}

export interface LockoutInstruction {
  seconds: number;
  title: string;
  body: string;
  emoji: string;
}

export function getLockoutInstruction(
  violationCount: number,
  reason: 'profanity' | 'gibberish'
): LockoutInstruction {
  const reasonLabel =
    reason === 'profanity'
      ? 'uygunsuz veya küfürlü ifade'
      : 'rastgele ve anlamsız harf dizisi';

  if (violationCount <= 1) {
    return {
      seconds: 5,
      emoji: '⚠️',
      title: 'Resmî Uyarı — Geçici Kısıtlama (5 Saniye)',
      body: `⚠️ Sayın Kullanıcımız, kayıt/giriş alanında ${reasonLabel} tespit edilmiştir. Lütfen doğru, saygılı ve anlamlı bilgiler giriniz. 5 saniye sonra tekrar deneyebilirsiniz.`
    };
  }

  if (violationCount === 2) {
    return {
      seconds: 10,
      emoji: '🚫',
      title: 'İkinci İhlal — Dur Artık! (10 Saniye)',
      body: `🚫 Lütfen artık durun! Dur artık! Sistem kurallarına aykırı şekilde tekrar ${reasonLabel} girdiniz. Güvenlik politikamız gereği erişiminiz 10 saniye süreyle durdurulmuştur.`
    };
  }

  const seconds = 10 + (violationCount - 2) * 5;
  return {
    seconds,
    emoji: '🛑',
    title: `Tekrarlanan İhlal — Dur Artık! (${seconds} Saniye)`,
    body: `🛑 Dur artık! Tekrarlanan ${reasonLabel} nedeniyle hesabınız geçici olarak ${seconds} saniye süreyle kilitlenmiştir. Lütfen sürenin dolmasını bekleyiniz ve yalnızca geçerli bilgiler yazınız.`
  };
}
