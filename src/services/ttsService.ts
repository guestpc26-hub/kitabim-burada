import { Capacitor, registerPlugin } from '@capacitor/core';
import { LanguageCode, VoiceProfile } from '../types/book';

interface NativeTtsPlugin {
  speak(options: {
    text: string;
    lang: string;
    pitch: number;
    rate: number;
    volume?: number;
    voiceGender?: string;
    voiceIndex?: number;
  }): Promise<{ ok: boolean }>;
  stop(): Promise<void>;
  setVolumeKeyPageTurn?(options: { enabled: boolean }): Promise<{ enabled: boolean }>;
  adjustSystemVolume?(options: { direction: 'up' | 'down' }): Promise<void>;
  addListener(
    eventName: 'speechDone',
    listenerFunc: () => void
  ): Promise<{ remove: () => Promise<void> }>;
}

const NativeTts = Capacitor.isNativePlatform()
  ? registerPlugin<NativeTtsPlugin>('NativeTts')
  : null;

export async function setVolumeKeyPageTurnNative(enabled: boolean): Promise<void> {
  if (NativeTts && Capacitor.isNativePlatform() && NativeTts.setVolumeKeyPageTurn) {
    try {
      await NativeTts.setVolumeKeyPageTurn({ enabled });
    } catch {
      // Ignore bridge error
    }
  }
}

export async function adjustDeviceVolumeNative(direction: 'up' | 'down'): Promise<void> {
  if (NativeTts && Capacitor.isNativePlatform() && NativeTts.adjustSystemVolume) {
    try {
      await NativeTts.adjustSystemVolume({ direction });
    } catch {
      // Ignore bridge error
    }
  }
}

const CUSTOM_VOICE_KEY = 'kitabim_burada_custom_voice_v1';

/**
 * 15 Natural, non-robotic character & narrator voices powered by Microsoft Edge Neural Voices
 * with studio EQ and natural SSML prosody (no OLA robotic time-scaling).
 */
export const BUILTIN_VOICES: VoiceProfile[] = [
  {
    id: 'v-01-bariton-belgesel',
    name: '1. Bariton Belgesel & Tarih Ustası (Erkek)',
    category: 'Anlatıcı',
    description: 'Doğal, tok ve güven veren tarih & belgesel anlatıcısı',
    gender: 'male',
    tone: 'kalin',
    pitch: 0.90,
    rate: 0.95,
    neuralVoiceTr: 'tr-TR-AhmetNeural',
    pitchHz: '-12Hz',
    ratePercent: '-6%',
    lowGainDb: 3.5,
    midGainDb: 0.5,
    highGainDb: -1,
    volume: 1.0,
    androidVoiceIndex: 0
  },
  {
    id: 'v-02-klasik-roman-erkek',
    name: '2. Klasik Roman Anlatıcısı (Doğal Erkek)',
    category: 'Roman',
    description: 'Dengeli, akıcı ve yormayan klasik roman sesi',
    gender: 'male',
    tone: 'orta',
    pitch: 0.98,
    rate: 1.0,
    neuralVoiceTr: 'tr-TR-AhmetNeural',
    pitchHz: '-2Hz',
    ratePercent: '0%',
    lowGainDb: 1.5,
    midGainDb: 1,
    highGainDb: 0,
    volume: 1.0,
    androidVoiceIndex: 1
  },
  {
    id: 'v-03-genc-podcast-erkek',
    name: '3. Genç Podcast & Macera Anlatıcısı (Erkek)',
    category: 'Gençlik',
    description: 'Canlı, enerjik ve modern podcast tonu',
    gender: 'male',
    tone: 'ince',
    pitch: 1.05,
    rate: 1.06,
    neuralVoiceTr: 'tr-TR-AhmetNeural',
    pitchHz: '+8Hz',
    ratePercent: '+6%',
    lowGainDb: 0,
    midGainDb: 2,
    highGainDb: 1.5,
    volume: 1.0,
    androidVoiceIndex: 2
  },
  {
    id: 'v-04-zarif-kadin',
    name: '4. Zarif & Sıcak Kadın Anlatıcı',
    category: 'Roman',
    description: 'Aşk, şiir ve duygusal anlatımlar için doğal kadın sesi',
    gender: 'female',
    tone: 'sicak',
    pitch: 1.0,
    rate: 0.98,
    neuralVoiceTr: 'tr-TR-EmelNeural',
    pitchHz: '0Hz',
    ratePercent: '-2%',
    lowGainDb: 1,
    midGainDb: 1.5,
    highGainDb: 0.5,
    volume: 1.0,
    androidVoiceIndex: 3
  },
  {
    id: 'v-05-standup-komedyen',
    name: '5. Stand-Up Komedyen Tarzı (Esprili & Hızlı)',
    category: 'Komedyen',
    description: 'Türk stand-up sahnelerinden esinlenen kıvrak ve neşeli anlatım',
    gender: 'male',
    tone: 'neseli',
    pitch: 1.04,
    rate: 1.12,
    neuralVoiceTr: 'tr-TR-AhmetNeural',
    pitchHz: '+7Hz',
    ratePercent: '+12%',
    lowGainDb: 0,
    midGainDb: 2.5,
    highGainDb: 2,
    volume: 1.0,
    androidVoiceIndex: 4
  },
  {
    id: 'v-06-yesilcam-usta',
    name: '6. Yeşilçam Usta Oyuncu (Nostaljik & Sıcak)',
    category: 'Oyuncu',
    description: 'Eski Türk sineması dublaj sıcaklığında babacan ve samimi ton',
    gender: 'male',
    tone: 'kalin',
    pitch: 0.91,
    rate: 0.90,
    neuralVoiceTr: 'tr-TR-AhmetNeural',
    pitchHz: '-10Hz',
    ratePercent: '-10%',
    lowGainDb: 4,
    midGainDb: 2,
    highGainDb: -2,
    volume: 1.0,
    androidVoiceIndex: 5
  },
  {
    id: 'v-07-dizi-basrol-erkek',
    name: '7. Dizi Dram Başrol Erkek (Karizmatik)',
    category: 'Oyuncu',
    description: 'Polisiye ve dram dizilerinin ağırbaşlı, etkileyici başrol tonu',
    gender: 'male',
    tone: 'dramatik',
    pitch: 0.88,
    rate: 0.92,
    neuralVoiceTr: 'tr-TR-AhmetNeural',
    pitchHz: '-14Hz',
    ratePercent: '-8%',
    lowGainDb: 4.5,
    midGainDb: 1,
    highGainDb: -1.5,
    volume: 1.0,
    androidVoiceIndex: 6
  },
  {
    id: 'v-08-dizi-basrol-kadin',
    name: '8. Dizi Dram Başrol Kadın (İçten & Duygusal)',
    category: 'Oyuncu',
    description: 'Duygu yüklü Türk dizi sahnelerinin içli ve etkileyici kadın sesi',
    gender: 'female',
    tone: 'dramatik',
    pitch: 0.94,
    rate: 0.93,
    neuralVoiceTr: 'tr-TR-EmelNeural',
    pitchHz: '-7Hz',
    ratePercent: '-7%',
    lowGainDb: 2.5,
    midGainDb: 1.5,
    highGainDb: -1,
    volume: 1.0,
    androidVoiceIndex: 7
  },
  {
    id: 'v-09-arabesk-sarkici',
    name: '9. Arabesk & Damar Şarkıcı Tonu (İçli & Tok)',
    category: 'Şarkıcı',
    description: 'Ağır, duygulu ve gönle işleyen sanatçı anlatımı',
    gender: 'male',
    tone: 'kalin',
    pitch: 0.89,
    rate: 0.86,
    neuralVoiceTr: 'tr-TR-AhmetNeural',
    pitchHz: '-13Hz',
    ratePercent: '-14%',
    lowGainDb: 4,
    midGainDb: 2,
    highGainDb: -2.5,
    volume: 1.0,
    androidVoiceIndex: 8
  },
  {
    id: 'v-10-pop-sarkici-kadin',
    name: '10. Pop Şarkıcı Kadın (Enerjik & Parlak)',
    category: 'Şarkıcı',
    description: 'Modern pop sahne enerjisi taşıyan canlı ve akıcı kadın sesi',
    gender: 'female',
    tone: 'neseli',
    pitch: 1.07,
    rate: 1.08,
    neuralVoiceTr: 'tr-TR-EmelNeural',
    pitchHz: '+10Hz',
    ratePercent: '+8%',
    lowGainDb: -1,
    midGainDb: 2,
    highGainDb: 3,
    volume: 1.0,
    androidVoiceIndex: 9
  },
  {
    id: 'v-11-devlet-tiyatrosu',
    name: '11. Devlet Tiyatrosu Sanatçısı (Vurgulu Diksiyon)',
    category: 'Oyuncu',
    description: 'Kusursuz İstanbul Türkçesi ve sahne vurgusuyla tiyatro & klasik okuma',
    gender: 'male',
    tone: 'dramatik',
    pitch: 0.96,
    rate: 0.97,
    neuralVoiceTr: 'tr-TR-AhmetNeural',
    pitchHz: '-5Hz',
    ratePercent: '-3%',
    lowGainDb: 2,
    midGainDb: 3,
    highGainDb: 1,
    volume: 1.0,
    androidVoiceIndex: 10
  },
  {
    id: 'v-12-anadolu-masal-dedesi',
    name: '12. Anadolu Masal Ustası (Bilge Dede)',
    category: 'Masal',
    description: 'Sakin, sevecen ve dinlendiren geleneksel masal anlatıcısı',
    gender: 'male',
    tone: 'masalsi',
    pitch: 0.93,
    rate: 0.85,
    neuralVoiceTr: 'tr-TR-AhmetNeural',
    pitchHz: '-8Hz',
    ratePercent: '-15%',
    lowGainDb: 3,
    midGainDb: 1,
    highGainDb: -2,
    volume: 1.0,
    androidVoiceIndex: 11
  },
  {
    id: 'v-13-komedi-aktrisi',
    name: '13. Komedi Aktrisi (Neşeli & Canlı Kadın)',
    category: 'Komedyen',
    description: 'Durum komedisi ve romantik komedi kitapları için kıpır kıpır kadın sesi',
    gender: 'female',
    tone: 'neseli',
    pitch: 1.06,
    rate: 1.10,
    neuralVoiceTr: 'tr-TR-EmelNeural',
    pitchHz: '+9Hz',
    ratePercent: '+10%',
    lowGainDb: 0,
    midGainDb: 2,
    highGainDb: 2.5,
    volume: 1.0,
    androidVoiceIndex: 12
  },
  {
    id: 'v-14-gece-radyo-siir',
    name: '14. Gece Radyo & Şiir Programcısı (Yumuşak)',
    category: 'Radyo & Şiir',
    description: 'Gece okumaları, şiir ve uyku öncesi için kadife ses tonu',
    gender: 'female',
    tone: 'fisilti',
    pitch: 0.92,
    rate: 0.88,
    neuralVoiceTr: 'tr-TR-EmelNeural',
    pitchHz: '-9Hz',
    ratePercent: '-12%',
    lowGainDb: 2,
    midGainDb: -1,
    highGainDb: -3,
    lowpassHz: 4200,
    volume: 0.88,
    androidVoiceIndex: 13
  },
  {
    id: 'v-15-cocuk-masal-ablasi',
    name: '15. Çocuk Masal Ablası (Sevecen & Berrak)',
    category: 'Çocuk & Masal',
    description: '0-10 yaş çocuk kitapları ve fabllar için güler yüzlü berrak ton',
    gender: 'female',
    tone: 'ince',
    pitch: 1.10,
    rate: 0.96,
    neuralVoiceTr: 'tr-TR-EmelNeural',
    pitchHz: '+13Hz',
    ratePercent: '-4%',
    lowGainDb: -1,
    midGainDb: 2,
    highGainDb: 2.5,
    volume: 1.0,
    androidVoiceIndex: 14
  },
  {
    id: 'v-16-japon-sesi',
    name: '16. Japon Sesi (Özel Sentez · Japonca)',
    category: 'Japon Sentez',
    description: 'japon sesi.zip paketiyle entegre edilmiş özel Japon sesi sentezi ve doğal Japonca anlatım',
    gender: 'female',
    tone: 'ince',
    pitch: 1.06,
    rate: 0.98,
    neuralVoiceTr: 'ja-JP-NanamiNeural',
    preferredNeuralVoice: 'ja-JP-NanamiNeural',
    sampleAudioUrl: './voices/japon-sesi.mp3',
    forceLangBcp47: 'ja-JP',
    pitchHz: '+6Hz',
    ratePercent: '-2%',
    lowGainDb: -1.5,
    midGainDb: 2.5,
    highGainDb: 3.0,
    volume: 1.0,
    androidVoiceIndex: 15
  }
];

const MULTILINGUAL_NEURAL_VOICES: Record<LanguageCode, { male: string; female: string }> = {
  tr: { male: 'tr-TR-AhmetNeural', female: 'tr-TR-EmelNeural' },
  en: { male: 'en-US-GuyNeural', female: 'en-US-JennyNeural' },
  de: { male: 'de-DE-ConradNeural', female: 'de-DE-KatjaNeural' },
  fr: { male: 'fr-FR-HenriNeural', female: 'fr-FR-DeniseNeural' },
  es: { male: 'es-ES-AlvaroNeural', female: 'es-ES-ElviraNeural' },
  ru: { male: 'ru-RU-DmitryNeural', female: 'ru-RU-SvetlanaNeural' },
  ja: { male: 'ja-JP-KeitaNeural', female: 'ja-JP-NanamiNeural' },
  it: { male: 'it-IT-DiegoNeural', female: 'it-IT-ElsaNeural' },
  ar: { male: 'ar-SA-HamedNeural', female: 'ar-SA-ZariyahNeural' }
};

export const LANG_TO_BCP47: Record<LanguageCode, string> = {
  tr: 'tr-TR',
  en: 'en-US',
  de: 'de-DE',
  fr: 'fr-FR',
  es: 'es-ES',
  ru: 'ru-RU',
  ja: 'ja-JP',
  it: 'it-IT',
  ar: 'ar-SA'
};

export function loadCustomVoiceProfile(): VoiceProfile | null {
  try {
    const raw = localStorage.getItem(CUSTOM_VOICE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as VoiceProfile;
  } catch {
    return null;
  }
}

export function saveCustomVoiceProfile(profile: VoiceProfile): void {
  localStorage.setItem(CUSTOM_VOICE_KEY, JSON.stringify(profile));
}

export function getAllVoices(): VoiceProfile[] {
  const custom = loadCustomVoiceProfile();
  return custom ? [...BUILTIN_VOICES, custom] : BUILTIN_VOICES;
}

export interface SpeechSegment {
  index: number;
  text: string;
  paragraphIndex: number;
  estDurationSec: number;
}

function splitLongPhrase(phrase: string, maxChars = 128): string[] {
  const clean = phrase.replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  if (clean.length <= maxChars) return [clean];

  const subClauses = clean.split(/(?<=[,;:])\s+/);
  const out: string[] = [];
  let buf = '';
  for (const clause of subClauses) {
    if (!clause) continue;
    if ((buf ? `${buf} ${clause}` : clause).length <= maxChars) {
      buf = buf ? `${buf} ${clause}` : clause;
    } else {
      if (buf) out.push(buf);
      if (clause.length <= maxChars) {
        buf = clause;
      } else {
        const words = clause.split(' ');
        let wBuf = '';
        for (const w of words) {
          if ((wBuf ? `${wBuf} ${w}` : w).length <= maxChars) {
            wBuf = wBuf ? `${wBuf} ${w}` : w;
          } else {
            if (wBuf) out.push(wBuf);
            wBuf = w;
          }
        }
        buf = wBuf;
      }
    }
  }
  if (buf) out.push(buf);
  return out;
}

export function splitPageIntoSpeechSegments(
  pageTitle: string | undefined,
  content: string,
  isImageOnly?: boolean,
  audioCaption?: string,
  fallbackTitle?: string
): SpeechSegment[] {
  const estimateDuration = (txt: string) => {
    const words = txt.trim().split(/\s+/).filter(Boolean).length;
    return Math.max(1.8, Number((words / 2.4).toFixed(1)));
  };

  if (isImageOnly) {
    const line = (audioCaption || `${fallbackTitle || 'Görsel sayfa'}.`).replace(/\s+/g, ' ').trim();
    return [
      {
        index: 0,
        text: line,
        paragraphIndex: 0,
        estDurationSec: estimateDuration(line)
      }
    ];
  }

  const rawSegments: Omit<SpeechSegment, 'index'>[] = [];
  if (pageTitle && pageTitle.trim()) {
    const titleText = pageTitle.trim();
    rawSegments.push({
      text: titleText,
      paragraphIndex: -1,
      estDurationSec: estimateDuration(titleText)
    });
  }

  const paragraphs = (content || '').split('\n\n');
  paragraphs.forEach((para, pIdx) => {
    const cleanPara = para.replace(/\s+/g, ' ').trim();
    if (!cleanPara) return;
    const sentences = cleanPara.split(/(?<=[.!?…])\s+/);
    for (const sentence of sentences) {
      const parts = splitLongPhrase(sentence, 128);
      for (const part of parts) {
        if (!part.trim()) continue;
        rawSegments.push({
          text: part.trim(),
          paragraphIndex: pIdx,
          estDurationSec: estimateDuration(part)
        });
      }
    }
  });

  if (rawSegments.length === 0) {
    const fallback = (fallbackTitle || 'Sayfa içeriği').trim();
    rawSegments.push({
      text: fallback,
      paragraphIndex: 0,
      estDurationSec: estimateDuration(fallback)
    });
  }

  return rawSegments.map((seg, index) => ({
    ...seg,
    index
  }));
}

function splitTextIntoChunks(text: string, maxLen = 420): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const sentences = clean.split(/(?<=[.!?…:;])\s+/);
  const chunks: string[] = [];
  let current = '';

  for (const s of sentences) {
    if ((current + ' ' + s).trim().length <= maxLen) {
      current = (current + ' ' + s).trim();
    } else {
      if (current) chunks.push(current);
      if (s.length <= maxLen) {
        current = s;
      } else {
        const words = s.split(' ');
        let wBuf = '';
        for (const w of words) {
          if ((wBuf + ' ' + w).trim().length <= maxLen) {
            wBuf = (wBuf + ' ' + w).trim();
          } else {
            if (wBuf) chunks.push(wBuf);
            wBuf = w.slice(0, maxLen);
          }
        }
        current = wBuf;
      }
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

function computeCombinedRatePercent(profileRatePercent: string | undefined, speedMultiplier: number): string {
  const basePct = profileRatePercent ? parseInt(profileRatePercent.replace('%', ''), 10) || 0 : 0;
  const speedPct = Math.round((speedMultiplier - 1) * 100);
  const total = Math.max(-40, Math.min(60, basePct + speedPct));
  return `${total >= 0 ? '+' : ''}${total}%`;
}

class TtsManager {
  private nativeListenerCleanup: (() => void) | null = null;
  private isSpeakingFlag = false;
  private playbackToken = 0;
  private audioCtx: AudioContext | null = null;
  private activeSource: AudioBufferSourceNode | null = null;
  private activeGain: GainNode | null = null;
  private activeAudioEl: HTMLAudioElement | null = null;
  private activeClipTimer: number | null = null;
  private segmentProgressTimer: number | null = null;
  private masterVolume = 1.0;

  public getMasterVolume(): number {
    return this.masterVolume;
  }

  public setMasterVolume(vol: number): number {
    this.masterVolume = Math.max(0, Math.min(1.0, Number(vol.toFixed(2))));
    if (this.activeGain && this.audioCtx) {
      this.activeGain.gain.setTargetAtTime(this.masterVolume, this.audioCtx.currentTime, 0.04);
    }
    if (this.activeAudioEl) {
      this.activeAudioEl.volume = this.masterVolume;
    }
    return this.masterVolume;
  }

  private getAudioContext(): AudioContext {
    if (!this.audioCtx || this.audioCtx.state === 'closed') {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.audioCtx = new Ctx();
    }
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  private resolveNeuralVoice(language: LanguageCode, profile: VoiceProfile): string {
    if (profile.preferredNeuralVoice) {
      return profile.preferredNeuralVoice;
    }
    if (language === 'tr' && profile.neuralVoiceTr) {
      return profile.neuralVoiceTr;
    }
    const pair = MULTILINGUAL_NEURAL_VOICES[language] || MULTILINGUAL_NEURAL_VOICES.tr;
    return profile.gender === 'female' ? pair.female : pair.male;
  }

  public async playBundledSampleClip(
    url: string,
    startSec = 0,
    durationSec = 10,
    token?: number
  ): Promise<boolean> {
    const activeToken = token ?? this.playbackToken;
    if (typeof Audio === 'undefined') return false;

    return new Promise((resolve) => {
      try {
        const audio = new Audio(url);
        audio.volume = this.masterVolume;
        this.activeAudioEl = audio;

        const finish = (ok: boolean) => {
          if (this.segmentProgressTimer !== null) {
      window.clearInterval(this.segmentProgressTimer);
      this.segmentProgressTimer = null;
    }

    if (this.activeClipTimer !== null) {
            window.clearTimeout(this.activeClipTimer);
            this.activeClipTimer = null;
          }
          if (this.activeAudioEl === audio) {
            try {
              audio.pause();
            } catch {
              // Ignore
            }
            this.activeAudioEl = null;
          }
          resolve(ok && activeToken === this.playbackToken);
        };

        audio.onloadedmetadata = () => {
          if (startSec > 0 && audio.duration && startSec < audio.duration) {
            audio.currentTime = startSec;
          }
        };
        audio.onended = () => finish(true);
        audio.onerror = () => finish(false);

        audio
          .play()
          .then(() => {
            if (activeToken !== this.playbackToken) {
              finish(false);
              return;
            }
            if (durationSec > 0) {
              this.activeClipTimer = window.setTimeout(() => finish(true), durationSec * 1000);
            }
          })
          .catch(() => finish(false));
      } catch {
        resolve(false);
      }
    });
  }

  public async playSampleAudio(url: string): Promise<void> {
    await this.stop();
    const token = ++this.playbackToken;
    this.isSpeakingFlag = true;
    await this.playBundledSampleClip(url, 0, 12, token);
    if (token === this.playbackToken) {
      this.isSpeakingFlag = false;
    }
  }

  private async fetchNeuralEdgeBytes(
    chunk: string,
    language: LanguageCode,
    profile: VoiceProfile,
    speedMultiplier: number
  ): Promise<Uint8Array | null> {
    const win = window as unknown as {
      kitabimElectron?: {
        synthesizeEdge?: (payload: {
          text: string;
          lang: string;
          neuralVoice: string;
          pitchHz?: string;
          ratePercent?: string;
        }) => Promise<Uint8Array | null>;
        fetchTtsAudio?: (text: string, lang: string) => Promise<Uint8Array | null>;
      };
    };

    if (win.kitabimElectron?.synthesizeEdge) {
      try {
        const res = await win.kitabimElectron.synthesizeEdge({
          text: chunk,
          lang: language,
          neuralVoice: this.resolveNeuralVoice(language, profile),
          pitchHz: profile.pitchHz || '0Hz',
          ratePercent: computeCombinedRatePercent(profile.ratePercent, speedMultiplier)
        });
        if (res && res.length > 100) return res;
      } catch {
        // Fallback below
      }
    }

    if (win.kitabimElectron?.fetchTtsAudio) {
      try {
        const res = await win.kitabimElectron.fetchTtsAudio(chunk.slice(0, 180), language);
        if (res && res.length > 100) return res;
      } catch {
        // Fallback below
      }
    }

    try {
      const url = `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(
        language
      )}&q=${encodeURIComponent(chunk.slice(0, 180))}`;
      const res = await fetch(url);
      if (res.ok) {
        const ab = await res.arrayBuffer();
        if (ab.byteLength > 100) return new Uint8Array(ab);
      }
    } catch {
      // Offline / CORS
    }
    return null;
  }

  /**
   * Plays decoded natural MP3 audio cleanly WITHOUT robotic pitch-shifting.
   * Only gentle studio EQ and volume are applied.
   */
  private async playNaturalStudioBuffer(
    rawBytes: Uint8Array,
    profile: VoiceProfile,
    token: number,
    onProgress?: (fraction: number) => void
  ): Promise<boolean> {
    if (token !== this.playbackToken) return false;
    const ctx = this.getAudioContext();
    const copy = rawBytes.slice().buffer;
    const decoded = await ctx.decodeAudioData(copy);
    if (token !== this.playbackToken) return false;

    const source = ctx.createBufferSource();
    source.buffer = decoded;
    source.playbackRate.value = 1.0; // Never distort pitch robotically

    const lowShelf = ctx.createBiquadFilter();
    lowShelf.type = 'lowshelf';
    lowShelf.frequency.value = 200;
    lowShelf.gain.value = profile.lowGainDb ?? 0;

    const midPeak = ctx.createBiquadFilter();
    midPeak.type = 'peaking';
    midPeak.frequency.value = 1500;
    midPeak.Q.value = 0.9;
    midPeak.gain.value = profile.midGainDb ?? 0;

    const highShelf = ctx.createBiquadFilter();
    highShelf.type = 'highshelf';
    highShelf.frequency.value = 4200;
    highShelf.gain.value = profile.highGainDb ?? 0;

    const gain = ctx.createGain();
    gain.gain.value = (profile.volume ?? 1.0) * this.masterVolume;

    source.connect(lowShelf);
    lowShelf.connect(midPeak);
    midPeak.connect(highShelf);

    if (profile.lowpassHz) {
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = profile.lowpassHz;
      highShelf.connect(lp);
      lp.connect(gain);
    } else {
      highShelf.connect(gain);
    }
    gain.connect(ctx.destination);

    this.activeSource = source;
    this.activeGain = gain;

    const totalDur = Math.max(0.4, decoded.duration || 1);
    const startWall = Date.now();
    if (this.segmentProgressTimer !== null) {
      window.clearInterval(this.segmentProgressTimer);
      this.segmentProgressTimer = null;
    }
    if (onProgress) {
      this.segmentProgressTimer = window.setInterval(() => {
        if (token !== this.playbackToken || !this.isSpeakingFlag) return;
        const frac = Math.min(0.98, (Date.now() - startWall) / 1000 / totalDur);
        onProgress(frac);
      }, 150);
    }

    return new Promise((resolve) => {
      source.onended = () => {
        if (this.segmentProgressTimer !== null) {
          window.clearInterval(this.segmentProgressTimer);
          this.segmentProgressTimer = null;
        }
        if (this.activeSource === source) {
          this.activeSource = null;
          this.activeGain = null;
        }
        resolve(token === this.playbackToken);
      };
      source.start(0);
    });
  }

  private pickWebVoice(bcp47: string, gender: VoiceProfile['gender']): SpeechSynthesisVoice | null {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return null;

    const shortLang = bcp47.split('-')[0].toLowerCase();
    const langMatches = voices.filter(
      (v) => v.lang.toLowerCase() === bcp47.toLowerCase() || v.lang.toLowerCase().startsWith(shortLang)
    );
    const pool = langMatches.length ? langMatches : voices;

    const femaleHints = ['emel', 'eda', 'seda', 'female', 'woman', 'zira', 'helena', 'hortense', 'amelie', 'kyoko', 'elsa'];
    const maleHints = ['ahmet', 'tolga', 'mehmet', 'male', 'man', 'david', 'mark', 'thomas', 'pablo', 'stefan'];

    if (gender === 'female') {
      const match = pool.find((v) => femaleHints.some((h) => v.name.toLowerCase().includes(h)));
      if (match) return match;
    } else if (gender === 'male') {
      const match = pool.find((v) => maleHints.some((h) => v.name.toLowerCase().includes(h)));
      if (match) return match;
    }

    return pool[0] || null;
  }

  private speakViaWebSpeech(
    text: string,
    bcp47: string,
    profile: VoiceProfile,
    speedMultiplier: number,
    token: number,
    onDone?: () => void
  ): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this.isSpeakingFlag = false;
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = bcp47;
    utterance.pitch = Math.max(0.84, Math.min(1.18, profile.pitch));
    utterance.rate = Math.max(0.65, Math.min(1.6, profile.rate * speedMultiplier));
    utterance.volume = (profile.volume ?? 1.0) * this.masterVolume;
    const chosen = this.pickWebVoice(bcp47, profile.gender);
    if (chosen) utterance.voice = chosen;
    utterance.onend = () => {
      if (this.isSpeakingFlag && token === this.playbackToken) {
        this.isSpeakingFlag = false;
        onDone?.();
      }
    };
    utterance.onerror = () => {
      this.isSpeakingFlag = false;
    };
    window.speechSynthesis.speak(utterance);
  }

  public async speak(
    text: string,
    language: LanguageCode,
    profile: VoiceProfile,
    speedMultiplier = 1,
    onDone?: () => void
  ): Promise<void> {
    await this.stop();
    const token = ++this.playbackToken;
    const effectiveLanguage: LanguageCode = profile.forceLangBcp47 === 'ja-JP' ? 'ja' : language;
    const bcp47 = profile.forceLangBcp47 || LANG_TO_BCP47[language] || 'tr-TR';
    const rate = Math.max(0.65, Math.min(1.6, profile.rate * speedMultiplier));
    const pitch = Math.max(0.84, Math.min(1.20, profile.pitch));

    this.isSpeakingFlag = true;

    // 1. Native Android APK path
    if (NativeTts && Capacitor.isNativePlatform()) {
      try {
        const handle = await NativeTts.addListener('speechDone', () => {
          if (this.isSpeakingFlag && token === this.playbackToken) {
            this.isSpeakingFlag = false;
            onDone?.();
          }
        });
        this.nativeListenerCleanup = () => {
          handle.remove().catch(() => {});
        };
        await NativeTts.speak({
          text,
          lang: bcp47,
          pitch,
          rate,
          volume: this.masterVolume,
          voiceGender: profile.gender,
          voiceIndex: profile.androidVoiceIndex ?? 0
        });
        return;
      } catch {
        // Fallback below
      }
    }

    // 2. Microsoft Edge Natural Neural Voice (Zero robotic pitch distortion)
    const chunks = splitTextIntoChunks(text, 420);
    if (chunks.length > 0) {
      let playedAtLeastOne = false;
      for (const chunk of chunks) {
        if (token !== this.playbackToken || !this.isSpeakingFlag) return;
        const audioBytes = await this.fetchNeuralEdgeBytes(
          chunk,
          effectiveLanguage,
          profile,
          speedMultiplier
        );
        if (!audioBytes) {
          break;
        }
        try {
          const keepGoing = await this.playNaturalStudioBuffer(audioBytes, profile, token);
          playedAtLeastOne = true;
          if (!keepGoing) return;
        } catch {
          break;
        }
      }

      if (playedAtLeastOne && token === this.playbackToken && this.isSpeakingFlag) {
        this.isSpeakingFlag = false;
        onDone?.();
        return;
      }
    }

    // 3. Offline Japanese bundled voice sample fallback when neural TTS is offline
    if (profile.sampleAudioUrl && token === this.playbackToken && this.isSpeakingFlag) {
      const ok = await this.playBundledSampleClip(profile.sampleAudioUrl, 0, 12, token);
      if (ok && token === this.playbackToken) {
        this.isSpeakingFlag = false;
        onDone?.();
        return;
      }
    }

    // 4. Offline fallback: Natural Web Speech API
    if (token === this.playbackToken && this.isSpeakingFlag) {
      this.speakViaWebSpeech(text, bcp47, profile, speedMultiplier, token, onDone);
    }
  }

  public async speakSegments(
    segments: SpeechSegment[],
    startIndex: number,
    language: LanguageCode,
    profile: VoiceProfile,
    speedMultiplier = 1,
    callbacks?: {
      onSegmentStart?: (segmentIndex: number, estDurationSec: number) => void;
      onSegmentProgress?: (segmentIndex: number, fraction: number) => void;
      onComplete?: () => void;
    }
  ): Promise<void> {
    await this.stop();
    if (!segments.length) {
      callbacks?.onComplete?.();
      return;
    }

    const token = ++this.playbackToken;
    const effectiveLanguage: LanguageCode = profile.forceLangBcp47 === 'ja-JP' ? 'ja' : language;
    const bcp47 = profile.forceLangBcp47 || LANG_TO_BCP47[language] || 'tr-TR';
    const rate = Math.max(0.65, Math.min(1.6, profile.rate * speedMultiplier));
    const pitch = Math.max(0.84, Math.min(1.20, profile.pitch));

    this.isSpeakingFlag = true;
    const startIdx = Math.max(0, Math.min(segments.length - 1, startIndex));

    const speakSingleNative = async (text: string, segIdx: number, scaledDur: number): Promise<boolean> => {
      if (!NativeTts || !Capacitor.isNativePlatform()) return false;
      return new Promise<boolean>(async (resolve) => {
        let settled = false;
        let handleRemove: (() => Promise<void>) | null = null;
        const startTime = Date.now();

        if (this.segmentProgressTimer !== null) {
          window.clearInterval(this.segmentProgressTimer);
        }
        this.segmentProgressTimer = window.setInterval(() => {
          if (token !== this.playbackToken || !this.isSpeakingFlag) {
            if (!settled) {
              settled = true;
              if (this.segmentProgressTimer !== null) {
                window.clearInterval(this.segmentProgressTimer);
                this.segmentProgressTimer = null;
              }
              handleRemove?.().catch(() => {});
              resolve(false);
            }
            return;
          }
          const frac = Math.min(0.95, (Date.now() - startTime) / 1000 / Math.max(1.2, scaledDur));
          callbacks?.onSegmentProgress?.(segIdx, frac);
        }, 200);

        const finish = (ok: boolean) => {
          if (settled) return;
          settled = true;
          if (this.segmentProgressTimer !== null) {
            window.clearInterval(this.segmentProgressTimer);
            this.segmentProgressTimer = null;
          }
          handleRemove?.().catch(() => {});
          this.nativeListenerCleanup = null;
          resolve(ok && token === this.playbackToken && this.isSpeakingFlag);
        };

        try {
          const handle = await NativeTts.addListener('speechDone', () => finish(true));
          handleRemove = handle.remove;
          this.nativeListenerCleanup = () => finish(false);
          if (token !== this.playbackToken || !this.isSpeakingFlag) {
            finish(false);
            return;
          }
          await NativeTts.speak({
            text,
            lang: bcp47,
            pitch,
            rate,
            volume: this.masterVolume,
            voiceGender: profile.gender,
            voiceIndex: profile.androidVoiceIndex ?? 0
          });
        } catch {
          finish(false);
        }
      });
    };

    const speakSingleWebSpeech = (text: string, segIdx: number, scaledDur: number): Promise<boolean> => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        return Promise.resolve(false);
      }
      return new Promise((resolve) => {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = bcp47;
        utterance.pitch = Math.max(0.84, Math.min(1.18, profile.pitch));
        utterance.rate = Math.max(0.65, Math.min(1.6, profile.rate * speedMultiplier));
        utterance.volume = (profile.volume ?? 1.0) * this.masterVolume;
        const chosen = this.pickWebVoice(bcp47, profile.gender);
        if (chosen) utterance.voice = chosen;

        const startTime = Date.now();
        if (this.segmentProgressTimer !== null) {
          window.clearInterval(this.segmentProgressTimer);
        }
        this.segmentProgressTimer = window.setInterval(() => {
          if (token !== this.playbackToken || !this.isSpeakingFlag) return;
          const frac = Math.min(0.95, (Date.now() - startTime) / 1000 / Math.max(1.2, scaledDur));
          callbacks?.onSegmentProgress?.(segIdx, frac);
        }, 200);

        const cleanupAndResolve = (ok: boolean) => {
          if (this.segmentProgressTimer !== null) {
            window.clearInterval(this.segmentProgressTimer);
            this.segmentProgressTimer = null;
          }
          resolve(ok && token === this.playbackToken && this.isSpeakingFlag);
        };

        utterance.onend = () => cleanupAndResolve(true);
        utterance.onerror = () => cleanupAndResolve(false);
        window.speechSynthesis.speak(utterance);
      });
    };

    let prefetchedBytesPromise: Promise<Uint8Array | null> | null = null;
    if (!(NativeTts && Capacitor.isNativePlatform())) {
      prefetchedBytesPromise = this.fetchNeuralEdgeBytes(
        segments[startIdx].text,
        effectiveLanguage,
        profile,
        speedMultiplier
      );
    }

    for (let i = startIdx; i < segments.length; i++) {
      if (token !== this.playbackToken || !this.isSpeakingFlag) return;
      const seg = segments[i];
      const scaledDur = Math.max(1.2, seg.estDurationSec / Math.max(0.5, speedMultiplier));
      callbacks?.onSegmentStart?.(i, scaledDur);
      callbacks?.onSegmentProgress?.(i, 0);

      // 1. Native Android APK path
      if (NativeTts && Capacitor.isNativePlatform()) {
        const ok = await speakSingleNative(seg.text, i, scaledDur);
        if (token !== this.playbackToken || !this.isSpeakingFlag) return;
        if (!ok) {
          // Fallback to WebSpeech if native plugin errored
          await speakSingleWebSpeech(seg.text, i, scaledDur);
          if (token !== this.playbackToken || !this.isSpeakingFlag) return;
        }
        continue;
      }

      // 2. Neural Edge Voice with lookahead prefetch for gapless transitions
      const currentBytesPromise =
        prefetchedBytesPromise ||
        this.fetchNeuralEdgeBytes(seg.text, effectiveLanguage, profile, speedMultiplier);

      if (i + 1 < segments.length) {
        prefetchedBytesPromise = this.fetchNeuralEdgeBytes(
          segments[i + 1].text,
          effectiveLanguage,
          profile,
          speedMultiplier
        );
      } else {
        prefetchedBytesPromise = null;
      }

      const audioBytes = await currentBytesPromise;
      if (token !== this.playbackToken || !this.isSpeakingFlag) return;

      if (audioBytes) {
        try {
          const keepGoing = await this.playNaturalStudioBuffer(audioBytes, profile, token, (frac) => {
            callbacks?.onSegmentProgress?.(i, frac);
          });
          if (!keepGoing || token !== this.playbackToken || !this.isSpeakingFlag) return;
          callbacks?.onSegmentProgress?.(i, 1);
          continue;
        } catch {
          // Fallback below
        }
      }

      // 3. Offline Japanese bundled voice sample fallback
      if (profile.sampleAudioUrl && i === startIdx) {
        const ok = await this.playBundledSampleClip(
          profile.sampleAudioUrl,
          0,
          Math.min(10, Math.max(3, scaledDur)),
          token
        );
        if (ok && token === this.playbackToken && this.isSpeakingFlag) {
          callbacks?.onSegmentProgress?.(i, 1);
          continue;
        }
      }

      // 4. Offline Web Speech API fallback
      await speakSingleWebSpeech(seg.text, i, scaledDur);
      if (token !== this.playbackToken || !this.isSpeakingFlag) return;
      callbacks?.onSegmentProgress?.(i, 1);
    }

    if (token === this.playbackToken && this.isSpeakingFlag) {
      this.isSpeakingFlag = false;
      callbacks?.onComplete?.();
    }
  }

  public async previewVoice(profile: VoiceProfile, language: LanguageCode = 'tr'): Promise<void> {
    if (profile.sampleAudioUrl) {
      await this.playSampleAudio(profile.sampleAudioUrl);
      return;
    }
    const samples: Partial<Record<LanguageCode, string>> = {
      tr: `Merhaba! Ben ${profile.name.replace(/^\d+\.\s*/, '')}. Kitabım Burada uygulamasında size doğal ses tonumla eşlik edeceğim.`,
      en: 'Hello! I will read your books with this natural voice in Kitabım Burada.',
      de: 'Hallo! Ich werde Ihre Bücher mit dieser natürlichen Stimme vorlesen.',
      fr: 'Bonjour! Je vais lire vos livres avec cette voix naturelle.',
      ja: 'こんにちは！私は日本語の音声ナレーターです。Kitabım Buradaでお会いしましょう。'
    };
    const text = samples[language] || samples.tr!;
    await this.speak(text, language, profile, 1.0);
  }

  public async stop(): Promise<void> {
    this.playbackToken++;
    this.isSpeakingFlag = false;

    if (this.segmentProgressTimer !== null) {
      window.clearInterval(this.segmentProgressTimer);
      this.segmentProgressTimer = null;
    }

    if (this.activeClipTimer !== null) {
      window.clearTimeout(this.activeClipTimer);
      this.activeClipTimer = null;
    }

    if (this.activeAudioEl) {
      try {
        this.activeAudioEl.onended = null;
        this.activeAudioEl.onerror = null;
        this.activeAudioEl.pause();
        this.activeAudioEl.src = '';
      } catch {
        // Ignore
      }
      this.activeAudioEl = null;
    }

    if (this.activeSource) {
      try {
        this.activeSource.onended = null;
        this.activeSource.stop();
      } catch {
        // Ignore
      }
      this.activeSource = null;
      this.activeGain = null;
    }

    if (this.nativeListenerCleanup) {
      this.nativeListenerCleanup();
      this.nativeListenerCleanup = null;
    }
    if (NativeTts && Capacitor.isNativePlatform()) {
      try {
        await NativeTts.stop();
      } catch {
        // Ignore
      }
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }
}

export const ttsManager = new TtsManager();
