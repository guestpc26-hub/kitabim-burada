import { SubGenre } from '../types/book';

export const MAX_AVATAR_BYTES = 25 * 1024 * 1024; // 25 MB

export const ALLOWED_PHOTO_EXTENSIONS = [
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.gif',
  '.bmp',
  '.avif',
  '.heic',
  '.heif',
  '.svg'
];

export const BLOCKED_VIDEO_EXTENSIONS = [
  '.mp4',
  '.mov',
  '.avi',
  '.mkv',
  '.webm',
  '.wmv',
  '.flv',
  '.3gp',
  '.m4v',
  '.mpeg',
  '.mpg',
  '.ogv'
];

export type AvatarCategory =
  | 'hayvanlar'
  | 'araclar'
  | 'manzara'
  | 'kitap-turleri'
  | 'tema-duygu'
  | 'doga-yasam';

export interface PresetAvatar {
  id: string;
  name: string;
  category: AvatarCategory;
  categoryLabel: string;
  emoji: string;
  palette: [string, string];
  relatedGenres?: SubGenre[];
  imageUrl: string;
}

export const AVATAR_CATEGORY_LABELS: Record<'all' | AvatarCategory, string> = {
  all: 'Tümü (50)',
  hayvanlar: '🐾 Hayvanlar',
  araclar: '🚗 Araba, Uçak, Gemi & Bisiklet',
  manzara: '🏡 Ev, Manzara & Güneş',
  'kitap-turleri': '📚 Kitap Türleri',
  'tema-duygu': '🕊️ Barış, Savaş, Komedi & Sanat',
  'doga-yasam': '🌿 Doğa, Spor & Teknoloji'
};

export function validateAvatarImageFile(file: {
  name: string;
  type: string;
  size: number;
}): { ok: boolean; error?: string } {
  const lowerName = (file.name || '').toLowerCase().trim();
  const mime = (file.type || '').toLowerCase().trim();

  if (
    mime.startsWith('video/') ||
    BLOCKED_VIDEO_EXTENSIONS.some((ext) => lowerName.endsWith(ext))
  ) {
    return {
      ok: false,
      error:
        'Video uzantılarına (.mp4, .mov, .avi, .mkv vb.) izin verilmez! Yalnızca fotoğraf dosyası yükleyebilirsiniz.'
    };
  }

  const hasAllowedExt = ALLOWED_PHOTO_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  const hasImageMime = mime.startsWith('image/');
  if (!hasImageMime && !hasAllowedExt) {
    return {
      ok: false,
      error:
        'Geçersiz dosya biçimi! Yalnızca fotoğraf uzantılarına (.jpg, .jpeg, .png, .webp, .gif vb.) izin verilir.'
    };
  }

  if (hasAllowedExt === false && !mime.startsWith('image/')) {
    return {
      ok: false,
      error: 'Lütfen geçerli bir fotoğraf dosyası seçin.'
    };
  }

  if (file.size > MAX_AVATAR_BYTES) {
    const mb = (file.size / (1024 * 1024)).toFixed(1);
    return {
      ok: false,
      error: `Fotoğraf boyutu en fazla 25 MB olabilir (Seçilen dosya: ${mb} MB).`
    };
  }

  return { ok: true };
}

function buildAvatarSvgDataUri(
  emoji: string,
  title: string,
  c1: string,
  c2: string,
  motif: string
): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${c1}"/>
      <stop offset="100%" stop-color="${c2}"/>
    </linearGradient>
  </defs>
  <rect width="200" height="200" rx="44" fill="url(#g)"/>
  ${motif}
  <circle cx="100" cy="96" r="56" fill="#000000" fill-opacity="0.22" stroke="#ffffff" stroke-opacity="0.32" stroke-width="2.5"/>
  <text x="100" y="114" text-anchor="middle" font-size="68">${emoji}</text>
  <rect x="24" y="160" width="152" height="24" rx="12" fill="#000000" fill-opacity="0.45"/>
  <text x="100" y="176" text-anchor="middle" font-family="Arial, sans-serif" font-weight="800" font-size="11" fill="#ffffff">${title}</text>
</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

interface PresetSeed {
  id: string;
  name: string;
  category: AvatarCategory;
  emoji: string;
  palette: [string, string];
  relatedGenres?: SubGenre[];
}

const AVATAR_SEEDS: PresetSeed[] = [
  // 1. Hayvanlar (8)
  { id: 'av-lion', name: 'Aslan', category: 'hayvanlar', emoji: '🦁', palette: ['#b45309', '#f59e0b'] },
  { id: 'av-fox', name: 'Kızıl Tilki', category: 'hayvanlar', emoji: '🦊', palette: ['#c2410c', '#fb923c'] },
  { id: 'av-cat', name: 'Sevimli Kedi', category: 'hayvanlar', emoji: '🐱', palette: ['#be185d', '#f472b6'] },
  { id: 'av-owl', name: 'Bilge Baykuş', category: 'hayvanlar', emoji: '🦉', palette: ['#4c1d95', '#8b5cf6'] },
  { id: 'av-wolf', name: 'Bozkurt', category: 'hayvanlar', emoji: '🐺', palette: ['#1e293b', '#64748b'] },
  { id: 'av-whale', name: 'Mavi Balina', category: 'hayvanlar', emoji: '🐳', palette: ['#0369a1', '#38bdf8'] },
  { id: 'av-butterfly', name: 'Kelebek', category: 'hayvanlar', emoji: '🦋', palette: ['#0f766e', '#2dd4bf'] },
  { id: 'av-eagle', name: 'Kartal', category: 'hayvanlar', emoji: '🦅', palette: ['#7c2d12', '#d97706'] },

  // 2. Araçlar: Araba, Bisiklet, Uçak, Gemi vb. (8)
  { id: 'av-car', name: 'Spor Araba', category: 'araclar', emoji: '🏎️', palette: ['#991b1b', '#ef4444'] },
  { id: 'av-bike', name: 'Bisiklet', category: 'araclar', emoji: '🚲', palette: ['#065f46', '#10b981'] },
  { id: 'av-plane', name: 'Yolcu Uçağı', category: 'araclar', emoji: '✈️', palette: ['#1d4ed8', '#38bdf8'] },
  { id: 'av-ship', name: 'Yelkenli Gemi', category: 'araclar', emoji: '⛵', palette: ['#0c4a6e', '#0ea5e9'] },
  { id: 'av-cruise', name: 'Okyanus Gemisi', category: 'araclar', emoji: '🚢', palette: ['#1e3a8a', '#6366f1'] },
  { id: 'av-train', name: 'Hızlı Tren', category: 'araclar', emoji: '🚄', palette: ['#334155', '#22d3ee'] },
  { id: 'av-moto', name: 'Motosiklet', category: 'araclar', emoji: '🏍️', palette: ['#7f1d1d', '#f97316'] },
  { id: 'av-rocket', name: 'Uzay Roketi', category: 'araclar', emoji: '🚀', palette: ['#312e81', '#ec4899'] },

  // 3. Ev, Manzara & Güneş (8)
  { id: 'av-home', name: 'Sıcak Ev', category: 'manzara', emoji: '🏡', palette: ['#92400e', '#fbbf24'] },
  { id: 'av-sun', name: 'Altın Güneş', category: 'manzara', emoji: '☀️', palette: ['#ea580c', '#facc15'] },
  { id: 'av-mountain', name: 'Dağ Manzarası', category: 'manzara', emoji: '🏔️', palette: ['#1e3a8a', '#38bdf8'] },
  { id: 'av-sunset', name: 'Gün Batımı', category: 'manzara', emoji: '🌅', palette: ['#be123c', '#f59e0b'] },
  { id: 'av-rainbow', name: 'Gökkuşağı', category: 'manzara', emoji: '🌈', palette: ['#4f46e5', '#ec4899'] },
  { id: 'av-moon', name: 'Dolunay Gece', category: 'manzara', emoji: '🌕', palette: ['#0f172a', '#4338ca'] },
  { id: 'av-beach', name: 'Sahil Manzarası', category: 'manzara', emoji: '🏝️', palette: ['#0284c7', '#10b981'] },
  { id: 'av-lighthouse', name: 'Deniz Feneri', category: 'manzara', emoji: '🗼', palette: ['#7c2d12', '#0ea5e9'] },

  // 4. En Sevdiğin Kitap Türlerine Özel Görseller (10)
  { id: 'av-genre-love', name: 'Aşk Romanı', category: 'kitap-turleri', emoji: '💖', palette: ['#9f1239', '#fb7185'], relatedGenres: ['Roman - Aşk'] },
  { id: 'av-genre-crime', name: 'Polisiye & Gizem', category: 'kitap-turleri', emoji: '🕵️', palette: ['#111827', '#f59e0b'], relatedGenres: ['Roman - Polisiye', 'Roman - Gerilim'] },
  { id: 'av-genre-fantasy', name: 'Fantastik Dünya', category: 'kitap-turleri', emoji: '🐉', palette: ['#4c1d95', '#c084fc'], relatedGenres: ['Roman - Fantastik'] },
  { id: 'av-genre-scifi', name: 'Bilim Kurgu', category: 'kitap-turleri', emoji: '🪐', palette: ['#020617', '#06b6d4'], relatedGenres: ['Roman - Bilim Kurgu'] },
  { id: 'av-genre-poetry', name: 'Şiir & Kalem', category: 'kitap-turleri', emoji: '🪶', palette: ['#7c2d12', '#fbbf24'], relatedGenres: ['Şiir', 'Deneme'] },
  { id: 'av-genre-history', name: 'Tarih & Destan', category: 'kitap-turleri', emoji: '🏰', palette: ['#78350f', '#d97706'], relatedGenres: ['Roman - Tarihi', 'Tarih ve Araştırma-İnceleme'] },
  { id: 'av-genre-bio', name: 'Biyografi & Anı', category: 'kitap-turleri', emoji: '📜', palette: ['#1e3a8a', '#60a5fa'], relatedGenres: ['Biyografi ve Otobiyografi', 'Anı (Hatırat)'] },
  { id: 'av-genre-science', name: 'Bilim & Felsefe', category: 'kitap-turleri', emoji: '🔭', palette: ['#0f766e', '#22d3ee'], relatedGenres: ['Bilim ve Felsefe', 'Kişisel Gelişim ve Psikoloji'] },
  { id: 'av-genre-travel', name: 'Gezi & Seyahat', category: 'kitap-turleri', emoji: '🧭', palette: ['#065f46', '#34d399'], relatedGenres: ['Gezi Yazısı (Seyahatname)'] },
  { id: 'av-genre-kids', name: 'Masal & Çocuk', category: 'kitap-turleri', emoji: '🧸', palette: ['#db2777', '#fbbf24'], relatedGenres: ['Çocuk Kitapları', 'Masal ve Fabl'] },

  // 5. Savaş, Barış, Komedi, Dram & Sanat (10)
  { id: 'av-peace', name: 'Barış Güvercini', category: 'tema-duygu', emoji: '🕊️', palette: ['#0284c7', '#a7f3d0'] },
  { id: 'av-war', name: 'Savaş & Kahramanlık', category: 'tema-duygu', emoji: '⚔️', palette: ['#7f1d1d', '#94a3b8'] },
  { id: 'av-shield', name: 'Kalkan & Onur', category: 'tema-duygu', emoji: '🛡️', palette: ['#1e293b', '#f59e0b'] },
  { id: 'av-comedy', name: 'Komedi & Mizah', category: 'tema-duygu', emoji: '😂', palette: ['#d97706', '#fde047'] },
  { id: 'av-drama', name: 'Tiyatro & Dram', category: 'tema-duygu', emoji: '🎭', palette: ['#581c87', '#e879f9'] },
  { id: 'av-cinema', name: 'Sinema Klaketi', category: 'tema-duygu', emoji: '🎬', palette: ['#881337', '#f43f5e'] },
  { id: 'av-music', name: 'Müzik & Nota', category: 'tema-duygu', emoji: '🎵', palette: ['#065f46', '#1DB954'] },
  { id: 'av-art', name: 'Sanat & Palet', category: 'tema-duygu', emoji: '🎨', palette: ['#be185d', '#818cf8'] },
  { id: 'av-crown', name: 'Klasik Taç', category: 'tema-duygu', emoji: '👑', palette: ['#92400e', '#facc15'] },
  { id: 'av-olive', name: 'Huzur & Denge', category: 'tema-duygu', emoji: '🌿', palette: ['#064e3b', '#6ee7b7'] },

  // 6. Doğa, Spor & Teknoloji (6)
  { id: 'av-football', name: 'Futbol & Spor', category: 'doga-yasam', emoji: '⚽', palette: ['#15803d', '#84cc16'] },
  { id: 'av-trophy', name: 'Şampiyon Kupa', category: 'doga-yasam', emoji: '🏆', palette: ['#b45309', '#fde047'] },
  { id: 'av-tech', name: 'Teknoloji & Kod', category: 'doga-yasam', emoji: '💻', palette: ['#0f172a', '#22d3ee'] },
  { id: 'av-ai', name: 'Yapay Zekâ', category: 'doga-yasam', emoji: '🤖', palette: ['#312e81', '#06b6d4'] },
  { id: 'av-camp', name: 'Kamp & Doğa', category: 'doga-yasam', emoji: '⛺', palette: ['#7c2d12', '#10b981'] },
  { id: 'av-coffee', name: 'Kitap & Kahve', category: 'doga-yasam', emoji: '☕', palette: ['#451a03', '#d97706'] }
];

export const PRESET_AVATARS: PresetAvatar[] = AVATAR_SEEDS.map((s, idx) => {
  const motif = `<circle cx="${35 + (idx % 5) * 12}" cy="34" r="24" fill="#ffffff" fill-opacity="0.12"/><circle cx="170" cy="52" r="16" fill="#ffffff" fill-opacity="0.1"/>`;
  return {
    ...s,
    categoryLabel: AVATAR_CATEGORY_LABELS[s.category],
    imageUrl: buildAvatarSvgDataUri(s.emoji, s.name, s.palette[0], s.palette[1], motif)
  };
});

export function getPresetAvatarById(id?: string): PresetAvatar | undefined {
  return id ? PRESET_AVATARS.find((a) => a.id === id) : undefined;
}

export function getRecommendedPresetAvatars(favoriteGenres: SubGenre[]): PresetAvatar[] {
  const favSet = new Set(favoriteGenres);
  return [...PRESET_AVATARS].sort((a, b) => {
    const aHit = a.relatedGenres?.some((g) => favSet.has(g)) ? 1 : 0;
    const bHit = b.relatedGenres?.some((g) => favSet.has(g)) ? 1 : 0;
    return bHit - aHit;
  });
}

// IndexedDB persistence for user-uploaded custom profile photos (up to 25 MB)
const AVATAR_DB_NAME = 'kitabim_burada_avatar_db_v1';
const AVATAR_STORE = 'avatars';
const AVATAR_RECORD_KEY = 'current_profile_avatar';

function openAvatarDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(AVATAR_DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(AVATAR_STORE)) {
        db.createObjectStore(AVATAR_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export function readFileAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(reader.error || new Error('Dosya okunamadı'));
    reader.readAsDataURL(file);
  });
}

export async function saveCustomAvatarFile(file: File): Promise<{
  ok: boolean;
  dataUrl?: string;
  error?: string;
}> {
  const check = validateAvatarImageFile(file);
  if (!check.ok) {
    return { ok: false, error: check.error };
  }

  const dataUrl = await readFileAsDataUrl(file);
  try {
    const db = await openAvatarDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(AVATAR_STORE, 'readwrite');
      tx.objectStore(AVATAR_STORE).put(dataUrl, AVATAR_RECORD_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Fallback to session/local memory if IDB is blocked
  }
  return { ok: true, dataUrl };
}

export async function loadCustomAvatarDataUrl(): Promise<string | null> {
  try {
    const db = await openAvatarDb();
    const val = await new Promise<string | null>((resolve, reject) => {
      const tx = db.transaction(AVATAR_STORE, 'readonly');
      const req = tx.objectStore(AVATAR_STORE).get(AVATAR_RECORD_KEY);
      req.onsuccess = () => resolve(typeof req.result === 'string' ? req.result : null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return val;
  } catch {
    return null;
  }
}

export async function clearCustomAvatar(): Promise<void> {
  try {
    const db = await openAvatarDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(AVATAR_STORE, 'readwrite');
      tx.objectStore(AVATAR_STORE).delete(AVATAR_RECORD_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore
  }
}
