export interface VoiceSampleRecord {
  id: string;
  promptId: string;
  promptLabel: string;
  category: 'Harfler & Heceler' | 'Fonetik Kelimeler' | 'Cümleler & Paragraflar';
  durationSec: number;
  estimatedPitchHz: number;
  createdAt: string;
  wavBuffer?: ArrayBuffer;
  audioBlob?: Blob;
  mimeType: string;
}

const DB_NAME = 'kitabim_burada_voice_studio_v1';
const DB_VERSION = 2;
const STORE_NAME = 'samples';
export const TARGET_TRAINING_SECONDS = 20 * 60; // 20 dakika = 1200 saniye

export interface TrainingPromptCard {
  id: string;
  category: VoiceSampleRecord['category'];
  title: string;
  text: string;
  tip: string;
}

export const VOICE_TRAINING_PROMPTS: TrainingPromptCard[] = [
  {
    id: 'p-01',
    category: 'Harfler & Heceler',
    title: 'Türkçe Ünlü & Ünsüz Temel Sesler',
    text: 'A - E - I - İ - O - Ö - U - Ü. Ba, Be, Bı, Bi, Bo, Bö, Bu, Bü. Ça, Çe, Çı, Çi, Şa, Şe, Şı, Şi, Ğa, Ğe.',
    tip: 'Her harfi net ve eşit ses seviyesinde telaffuz edin.'
  },
  {
    id: 'p-02',
    category: 'Harfler & Heceler',
    title: 'Vurgulu Hece Geçişleri',
    text: 'Ka, Ke, Kı, Ki, Ko, Kö, Ku, Kü — Ra, Re, Rı, Ri, Ro, Rö, Ru, Rü — Sa, Se, Sı, Si, So, Sö, Su, Sü — Za, Ze, Zı, Zi.',
    tip: 'Nefesinizi zorlamadan doğal konuşma ritminizle okuyun.'
  },
  {
    id: 'p-03',
    category: 'Fonetik Kelimeler',
    title: 'Zengin Ünsüzlü Kelime Seti',
    text: 'Kütüphane, gökyüzü, yıldızlar, şefkat, rüzgâr, yapraklar, pencere, merdiven, kahvaltı, özgürlük, sonbahar, serüven.',
    tip: 'Kelimeler arasında yarım saniye doğal duraksama bırakın.'
  },
  {
    id: 'p-04',
    category: 'Fonetik Kelimeler',
    title: 'Duygu & Tonlama Kelimeleri',
    text: 'Mutluluk, hüzün, heyecan, merak, sükûnet, cesaret, umut, nostalji, fısıltı, kahkaha, fırtına, güneş ışığı.',
    tip: 'Her kelimenin anlamına uygun hafif bir ses rengi verin.'
  },
  {
    id: 'p-05',
    category: 'Cümleler & Paragraflar',
    title: 'Roman Anlatımı (Doğal Ton)',
    text: 'Akşam güneşi Boğaz’ın sularında altın izler bırakırken, eski ahşap iskelenin ucunda oturan genç adam elindeki mektubu son kez açtı.',
    tip: 'Bir sesli kitap dinleyicisine hikâye anlatır gibi akıcı okuyun.'
  },
  {
    id: 'p-06',
    category: 'Cümleler & Paragraflar',
    title: 'Soru & Şaşkınlık Tonlaması',
    text: 'Gerçekten bütün bu yolculuğu tek başına mı tamamladın? İnanamıyorum! Peki o gizli kapının ardında ne gördün?',
    tip: 'Soru ve ünlem cümlelerindeki ses yükselmelerini belirginleştirin.'
  },
  {
    id: 'p-07',
    category: 'Cümleler & Paragraflar',
    title: 'Masal Anlatıcısı Paragrafı',
    text: 'Bir varmış, bir yokmuş; bulutların ötesindeki minik yıldızlar her gece dünyadaki çocuklara güzel rüyalar gönderirmiş.',
    tip: 'Sıcak, yumuşak ve sakin bir masal ritmi kullanın.'
  },
  {
    id: 'p-08',
    category: 'Cümleler & Paragraflar',
    title: 'Bilim & Kültür Metni',
    text: 'İnsan hafızası yalnızca geçmişi saklayan bir arşiv değil; aynı zamanda geleceği hayal etmemizi sağlayan yaratıcı bir laboratuvardır.',
    tip: 'Belgesel anlatıcısı gibi net ve anlaşılır okuyun.'
  },
  {
    id: 'p-09',
    category: 'Cümleler & Paragraflar',
    title: 'Tekerleme & Akıcılık Egzersizi',
    text: 'Şu köşe yaz köşesi, şu köşe kış köşesi, ortada su şişesi. Bir berber bir berbere gel beraber bir berber dükkânı açalım demiş.',
    tip: 'Hızınızı kaybetmeden harfleri yuvarlamadan okumaya çalışın.'
  },
  {
    id: 'p-10',
    category: 'Cümleler & Paragraflar',
    title: 'Şiirsel Vurgu Paragrafı',
    text: 'Zaman usulca akıp giderken penceremden içeri dolan sabah rüzgârı, yeni bir günün ve yeni bir sayfanın habercisiydi.',
    tip: 'Virgüllerde hafifçe nefes alın, cümle sonunu yumuşak kapatın.'
  }
];

function writeAscii(view: DataView, offset: number, text: string): void {
  for (let i = 0; i < text.length; i++) {
    view.setUint8(offset + i, text.charCodeAt(i));
  }
}

/**
 * Encodes mono Float32 PCM samples into a universal 16-bit RIFF/WAVE ArrayBuffer
 * that plays cleanly in Electron, Chrome, and Android WebView.
 */
export function encodeWav(samples: Float32Array, sampleRate: number): ArrayBuffer {
  const numSamples = samples.length;
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  writeAscii(view, 0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeAscii(view, 8, 'WAVE');
  writeAscii(view, 12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // byte rate
  view.setUint16(32, 2, true); // block align
  view.setUint16(34, 16, true); // bits per sample
  writeAscii(view, 36, 'data');
  view.setUint32(40, numSamples * 2, true);

  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }
  return buffer;
}

export function getSampleBlob(sample: VoiceSampleRecord): Blob | null {
  if (sample.wavBuffer && sample.wavBuffer.byteLength > 44) {
    return new Blob([sample.wavBuffer], { type: 'audio/wav' });
  }
  if (sample.audioBlob && sample.audioBlob.size > 0) {
    return sample.audioBlob;
  }
  return null;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveVoiceSample(sample: VoiceSampleRecord): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(sample);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function listVoiceSamples(): Promise<VoiceSampleRecord[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).getAll();
    req.onsuccess = () => {
      const rows = (req.result || []) as VoiceSampleRecord[];
      rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      resolve(rows);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function deleteVoiceSample(id: string): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export function estimatePitchHz(buffer: Float32Array, sampleRate: number): number {
  let rms = 0;
  for (let i = 0; i < buffer.length; i++) {
    rms += buffer[i] * buffer[i];
  }
  rms = Math.sqrt(rms / buffer.length);
  if (rms < 0.01) return 0;

  const minLag = Math.floor(sampleRate / 340);
  const maxLag = Math.floor(sampleRate / 70);
  let bestLag = 0;
  let bestCorr = 0;

  for (let lag = minLag; lag <= maxLag && lag < buffer.length / 2; lag++) {
    let corr = 0;
    for (let i = 0; i < buffer.length - lag; i++) {
      corr += buffer[i] * buffer[i + lag];
    }
    if (corr > bestCorr) {
      bestCorr = corr;
      bestLag = lag;
    }
  }

  if (bestLag === 0) return 0;
  return Math.round(sampleRate / bestLag);
}
