import { InteractiveSoundItem } from '../types/book';
import { getAllVoices, ttsManager } from './ttsService';

let fxCtx: AudioContext | null = null;

function ensureFxContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!fxCtx || fxCtx.state === 'closed') {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    fxCtx = new Ctx();
  }
  if (fxCtx.state === 'suspended') {
    fxCtx.resume().catch(() => {});
  }
  return fxCtx;
}

function playNoiseBurst(
  ctx: AudioContext,
  duration: number,
  filterType: BiquadFilterType,
  freqStart: number,
  freqEnd: number,
  gainPeak = 0.25,
  delay = 0
): void {
  const len = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;

  const filt = ctx.createBiquadFilter();
  filt.type = filterType;
  const t0 = ctx.currentTime + delay;
  filt.frequency.setValueAtTime(freqStart, t0);
  filt.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t0 + duration);
  filt.Q.value = 1.6;

  const g = ctx.createGain();
  g.gain.setValueAtTime(0.001, t0);
  g.gain.linearRampToValueAtTime(gainPeak, t0 + Math.min(0.08, duration * 0.25));
  g.gain.exponentialRampToValueAtTime(0.001, t0 + duration);

  src.connect(filt);
  filt.connect(g);
  g.connect(ctx.destination);
  src.start(t0);
  src.stop(t0 + duration + 0.02);
}

function playToneGlide(
  ctx: AudioContext,
  type: OscillatorType,
  fStart: number,
  fEnd: number,
  duration: number,
  gainPeak = 0.22,
  delay = 0
): void {
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(fStart, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(40, fEnd), t0 + duration);

  g.gain.setValueAtTime(0.001, t0);
  g.gain.linearRampToValueAtTime(gainPeak, t0 + Math.min(0.05, duration * 0.2));
  g.gain.exponentialRampToValueAtTime(0.001, t0 + duration);

  osc.connect(g);
  g.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.02);
}

function triggerWebAudioEffect(item: InteractiveSoundItem): void {
  const ctx = ensureFxContext();
  if (!ctx) return;

  const k = item.soundEffectKey.toLowerCase();

  // Farm & Wild Animals
  if (k === 'cow') {
    playToneGlide(ctx, 'sawtooth', 145, 115, 0.72, 0.22, 0);
  } else if (k === 'sheep' || k === 'goat') {
    for (let i = 0; i < 4; i++) {
      playToneGlide(ctx, 'triangle', 310 - i * 12, 260, 0.14, 0.2, i * 0.14);
    }
  } else if (k === 'rooster') {
    playToneGlide(ctx, 'sawtooth', 520, 760, 0.16, 0.18, 0);
    playToneGlide(ctx, 'sawtooth', 620, 880, 0.16, 0.18, 0.17);
    playToneGlide(ctx, 'sawtooth', 860, 620, 0.34, 0.2, 0.35);
  } else if (k === 'chick' || k === 'bird') {
    playToneGlide(ctx, 'sine', 2200, 3200, 0.11, 0.2, 0);
    playToneGlide(ctx, 'sine', 2500, 3400, 0.11, 0.2, 0.16);
    playToneGlide(ctx, 'sine', 2400, 3100, 0.14, 0.18, 0.33);
  } else if (k === 'duck') {
    playToneGlide(ctx, 'sawtooth', 390, 290, 0.18, 0.22, 0);
    playToneGlide(ctx, 'sawtooth', 380, 270, 0.18, 0.22, 0.23);
  } else if (k === 'cat') {
    playToneGlide(ctx, 'triangle', 580, 920, 0.22, 0.2, 0);
    playToneGlide(ctx, 'triangle', 920, 520, 0.3, 0.2, 0.22);
  } else if (k === 'dog') {
    playToneGlide(ctx, 'sawtooth', 260, 140, 0.16, 0.25, 0);
    playToneGlide(ctx, 'sawtooth', 290, 145, 0.18, 0.25, 0.22);
  } else if (k === 'horse') {
    for (let i = 0; i < 4; i++) {
      playToneGlide(ctx, 'sawtooth', 640 - i * 85, 420 - i * 50, 0.14, 0.18, i * 0.13);
    }
  } else if (k === 'lion' || k === 'bear') {
    playToneGlide(ctx, 'sawtooth', 165, 82, 0.65, 0.28, 0);
    playNoiseBurst(ctx, 0.55, 'lowpass', 480, 180, 0.22, 0.05);
  } else if (k === 'elephant') {
    playToneGlide(ctx, 'sawtooth', 340, 680, 0.35, 0.22, 0);
    playToneGlide(ctx, 'sawtooth', 680, 460, 0.3, 0.2, 0.35);
  } else if (k === 'frog') {
    playToneGlide(ctx, 'square', 190, 360, 0.12, 0.16, 0);
    playToneGlide(ctx, 'square', 210, 410, 0.15, 0.16, 0.18);
  } else if (k === 'bee') {
    playToneGlide(ctx, 'sawtooth', 220, 255, 0.55, 0.14, 0);
  } else if (k === 'owl') {
    playToneGlide(ctx, 'sine', 520, 460, 0.28, 0.24, 0);
    playToneGlide(ctx, 'sine', 490, 410, 0.36, 0.24, 0.34);
  } else if (k === 'whale') {
    playToneGlide(ctx, 'sine', 340, 150, 0.78, 0.25, 0);
  } else if (k === 'monkey' || k === 'fox' || k === 'rabbit') {
    playToneGlide(ctx, 'sine', 780, 1250, 0.14, 0.2, 0);
    playToneGlide(ctx, 'sine', 850, 1320, 0.14, 0.2, 0.18);

    // Vehicles
  } else if (k === 'car') {
    // Biip-biip horn!
    playToneGlide(ctx, 'square', 440, 440, 0.15, 0.18, 0);
    playToneGlide(ctx, 'square', 554, 554, 0.15, 0.18, 0);
    playToneGlide(ctx, 'square', 440, 440, 0.22, 0.18, 0.22);
    playToneGlide(ctx, 'square', 554, 554, 0.22, 0.18, 0.22);
  } else if (k === 'motorcycle') {
    playToneGlide(ctx, 'sawtooth', 95, 290, 0.45, 0.22, 0);
    playToneGlide(ctx, 'sawtooth', 290, 140, 0.35, 0.18, 0.45);
  } else if (k === 'truck') {
    // Low air horn
    playToneGlide(ctx, 'sawtooth', 165, 162, 0.55, 0.24, 0);
    playToneGlide(ctx, 'sawtooth', 208, 205, 0.55, 0.22, 0);
  } else if (k === 'train') {
    // Çuf-çuf steam + whistle!
    playNoiseBurst(ctx, 0.18, 'bandpass', 1100, 750, 0.24, 0);
    playNoiseBurst(ctx, 0.18, 'bandpass', 1100, 750, 0.24, 0.22);
    playToneGlide(ctx, 'triangle', 587, 587, 0.35, 0.2, 0.42);
    playToneGlide(ctx, 'triangle', 740, 740, 0.35, 0.2, 0.42);
  } else if (k === 'airplane' || k === 'helicopter') {
    playNoiseBurst(ctx, 0.85, 'bandpass', 240, 1200, 0.28, 0);
  } else if (k === 'ship' || k === 'sailboat') {
    playToneGlide(ctx, 'sawtooth', 135, 130, 0.72, 0.26, 0);
  } else if (k === 'firetruck') {
    playToneGlide(ctx, 'sine', 650, 920, 0.32, 0.22, 0);
    playToneGlide(ctx, 'sine', 920, 620, 0.32, 0.22, 0.33);
  } else if (k === 'bicycle') {
    playToneGlide(ctx, 'sine', 2400, 2400, 0.18, 0.22, 0);
    playToneGlide(ctx, 'sine', 2400, 2400, 0.22, 0.22, 0.16);

    // Nature Events
  } else if (k === 'rain' || k === 'waterfall') {
    playNoiseBurst(ctx, 0.9, 'lowpass', 2200, 1400, 0.26, 0);
  } else if (k === 'wind' || k === 'snow') {
    playNoiseBurst(ctx, 0.9, 'bandpass', 260, 720, 0.28, 0);
  } else if (k === 'thunder') {
    playNoiseBurst(ctx, 0.9, 'lowpass', 190, 70, 0.36, 0);
  } else if (k === 'ocean') {
    playNoiseBurst(ctx, 0.9, 'lowpass', 320, 920, 0.26, 0);
  } else if (k === 'forest' || k === 'sun' || k === 'rainbow' || k === 'night') {
    playToneGlide(ctx, 'sine', 1800, 2600, 0.15, 0.16, 0);
    playToneGlide(ctx, 'sine', 2100, 2900, 0.16, 0.16, 0.18);

    // Letters & Numbers: gentle xylophone chime
  } else {
    const pitch = 523.25 + (item.label.charCodeAt(0) % 12) * 42;
    playToneGlide(ctx, 'sine', pitch, pitch * 1.01, 0.24, 0.22, 0);
  }
}

export async function playInteractiveItemSound(item: InteractiveSoundItem): Promise<void> {
  try {
    await ttsManager.stop();
  } catch {
    // ignore
  }
  triggerWebAudioEffect(item);

  const voices = getAllVoices();
  const voice = voices[3] || voices[0]; // Zarif & neşeli kadın/çocuk sesi
  const waitMs = item.soundType === 'letter' || item.soundType === 'number' ? 160 : 620;

  if (typeof window !== 'undefined') {
    window.setTimeout(() => {
      ttsManager.speak(item.spokenText, 'tr', voice, 1.0).catch(() => {});
    }, waitMs);
  }
}
