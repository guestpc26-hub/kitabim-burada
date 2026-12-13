export type AmbientSoundId =
  | 'rain'
  | 'wind'
  | 'thunder'
  | 'fireplace'
  | 'ocean'
  | 'forest'
  | 'night'
  | 'library'
  | 'cafe'
  | 'piano'
  | 'lofi';

export interface AmbientSoundMeta {
  id: AmbientSoundId;
  name: string;
  emoji: string;
  desc: string;
  group: 'nature' | 'space' | 'music';
}

export interface AmbientParams {
  rainIntensity: number; // 10 - 100
  rainFrequency: number; // 1 - 10 damla yoğunluğu
  windIntervalSec: number; // 3 - 30 saniyede bir rüzgar gelişi
  windIntensity: number; // 10 - 100
  thunderIntervalSec: number; // 12 - 60 saniyede bir gök gürültüsü
  oceanIntervalSec: number; // 5 - 18 saniyelik dalga periyodu
  musicTempo: number; // 0.6 - 1.4
}

export const DEFAULT_AMBIENT_PARAMS: AmbientParams = {
  rainIntensity: 60,
  rainFrequency: 5,
  windIntervalSec: 8,
  windIntensity: 60,
  thunderIntervalSec: 25,
  oceanIntervalSec: 9,
  musicTempo: 1.0
};

export const AMBIENT_SOUNDS: AmbientSoundMeta[] = [
  { id: 'rain', name: 'Gerçekçi Yağmur', emoji: '🌧️', desc: 'Çiselemeden sağanağa ayarlanabilir yağış + damla', group: 'nature' },
  { id: 'wind', name: 'Rüzgâr Esintisi', emoji: '🌬️', desc: 'Saniyelik aralığı ve şiddeti ayarlanabilir rüzgâr', group: 'nature' },
  { id: 'thunder', name: 'Uzak Gök Gürültüsü', emoji: '⛈️', desc: 'Aralıklı derin gök gürültüsü yankısı', group: 'nature' },
  { id: 'ocean', name: 'Deniz Dalgaları', emoji: '🌊', desc: 'Periyodu ayarlanabilir ritmik kıyı dalgaları', group: 'nature' },
  { id: 'forest', name: 'Orman & Kuş Sesleri', emoji: '🌲', desc: 'Hafif yaprak hışırtısı ve kuş cıvıltıları', group: 'nature' },
  { id: 'night', name: 'Gece Cırcır Böcekleri', emoji: '🌙', desc: 'Sakin yaz gecesi doğa atmosferi', group: 'nature' },
  { id: 'fireplace', name: 'Şömine Çıtırtısı', emoji: '🔥', desc: 'Sıcak odun ateşi ve doğal çıtırtı', group: 'space' },
  { id: 'library', name: 'Kütüphane Sessizliği', emoji: '📚', desc: 'Odaklanmayı artıran derin salon akustiği', group: 'space' },
  { id: 'cafe', name: 'Kafe Uğultusu', emoji: '☕', desc: 'Sıcak kahve dükkânı ortam uğultusu', group: 'space' },
  { id: 'piano', name: 'Fon Müziği: Piyano', emoji: '🎹', desc: 'Yumuşak arpejli dinlendirici piyano melodisi', group: 'music' },
  { id: 'lofi', name: 'Fon Müziği: Lo-Fi Pad', emoji: '🎼', desc: 'Sıcak armonili ambient okuma fon müziği', group: 'music' }
];

interface ActiveAmbientChannel {
  gainNode: GainNode;
  cleanup: () => void;
  onParamUpdate?: (params: AmbientParams) => void;
}

class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private channels: Partial<Record<AmbientSoundId, ActiveAmbientChannel>> = {};
  private params: AmbientParams = { ...DEFAULT_AMBIENT_PARAMS };
  private volumes: Record<AmbientSoundId, number> = {
    rain: 0.45,
    wind: 0.42,
    thunder: 0.35,
    fireplace: 0.38,
    ocean: 0.38,
    forest: 0.36,
    night: 0.32,
    library: 0.28,
    cafe: 0.32,
    piano: 0.36,
    lofi: 0.34
  };

  // Auto-stop sleep timer
  private autoStopMinutes = 0;
  private timerEndsAtMs: number | null = null;
  private timerIntervalId: number | null = null;

  // Custom local audio track
  private customAudioEl: HTMLAudioElement | null = null;
  private customObjectUrl: string | null = null;
  private customTrackName = '';
  private customTrackPlaying = false;
  private customTrackVolume = 0.45;

  private listeners = new Set<() => void>();

  public subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private emitChange(): void {
    this.listeners.forEach((fn) => {
      try {
        fn();
      } catch {
        // Ignore subscriber errors
      }
    });
  }

  private ensureContext(): AudioContext {
    if (!this.ctx || this.ctx.state === 'closed') {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new Ctx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private createPinkNoiseBuffer(ctx: AudioContext, seconds = 5): AudioBuffer {
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
      b6 = white * 0.115926;
    }
    return buf;
  }

  private createBrownNoiseBuffer(ctx: AudioContext, seconds = 5): AudioBuffer {
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 2.8;
    }
    return buf;
  }

  public getParams(): AmbientParams {
    return { ...this.params };
  }

  public setParams(partial: Partial<AmbientParams>): AmbientParams {
    this.params = {
      ...this.params,
      ...partial,
      rainIntensity: Math.max(10, Math.min(100, partial.rainIntensity ?? this.params.rainIntensity)),
      rainFrequency: Math.max(1, Math.min(10, partial.rainFrequency ?? this.params.rainFrequency)),
      windIntervalSec: Math.max(3, Math.min(30, partial.windIntervalSec ?? this.params.windIntervalSec)),
      windIntensity: Math.max(10, Math.min(100, partial.windIntensity ?? this.params.windIntensity)),
      thunderIntervalSec: Math.max(12, Math.min(60, partial.thunderIntervalSec ?? this.params.thunderIntervalSec)),
      oceanIntervalSec: Math.max(5, Math.min(18, partial.oceanIntervalSec ?? this.params.oceanIntervalSec)),
      musicTempo: Math.max(0.6, Math.min(1.4, partial.musicTempo ?? this.params.musicTempo))
    };

    Object.values(this.channels).forEach((ch) => ch?.onParamUpdate?.(this.params));

    // Re-start timed channels cleanly when interval/tempo changes significantly
    if (partial.windIntervalSec !== undefined && this.channels.wind) {
      this.stop('wind');
      this.start('wind');
    }
    if (partial.rainFrequency !== undefined && this.channels.rain) {
      this.stop('rain');
      this.start('rain');
    }
    if (partial.thunderIntervalSec !== undefined && this.channels.thunder) {
      this.stop('thunder');
      this.start('thunder');
    }
    if (partial.musicTempo !== undefined && this.channels.piano) {
      this.stop('piano');
      this.start('piano');
    }
    if (partial.musicTempo !== undefined && this.channels.lofi) {
      this.stop('lofi');
      this.start('lofi');
    }

    this.emitChange();
    return this.getParams();
  }

  public isPlaying(id: AmbientSoundId): boolean {
    return Boolean(this.channels[id]);
  }

  public getActiveCount(): number {
    return Object.keys(this.channels).length + (this.customTrackPlaying ? 1 : 0);
  }

  public getVolume(id: AmbientSoundId): number {
    return this.volumes[id];
  }

  public setVolume(id: AmbientSoundId, vol: number): void {
    const clamped = Math.max(0, Math.min(1, vol));
    this.volumes[id] = clamped;
    const ch = this.channels[id];
    if (ch && this.ctx) {
      ch.gainNode.gain.setTargetAtTime(clamped * 0.65, this.ctx.currentTime, 0.08);
    }
    this.emitChange();
  }

  public toggle(id: AmbientSoundId): boolean {
    if (this.channels[id]) {
      this.stop(id);
      return false;
    }
    this.start(id);
    return true;
  }

  public setAutoStopTimer(minutes: number): void {
    const cleanMin = Math.max(0, Math.min(240, Math.round(minutes)));
    this.autoStopMinutes = cleanMin;

    if (this.timerIntervalId !== null && typeof window !== 'undefined') {
      window.clearInterval(this.timerIntervalId);
      this.timerIntervalId = null;
    }

    if (cleanMin === 0) {
      this.timerEndsAtMs = null;
      this.emitChange();
      return;
    }

    this.timerEndsAtMs = Date.now() + cleanMin * 60 * 1000;
    if (typeof window !== 'undefined') {
      this.timerIntervalId = window.setInterval(() => {
        if (!this.timerEndsAtMs) return;
        const remMs = this.timerEndsAtMs - Date.now();
        if (remMs <= 5000 && remMs > 0 && this.ctx) {
          // Smooth fade-out over the last 5 seconds
          const factor = Math.max(0.05, remMs / 5000);
          Object.entries(this.channels).forEach(([k, ch]) => {
            if (ch && this.ctx) {
              const base = this.volumes[k as AmbientSoundId] * 0.65;
              ch.gainNode.gain.setTargetAtTime(base * factor, this.ctx.currentTime, 0.2);
            }
          });
          if (this.customAudioEl) {
            this.customAudioEl.volume = Math.max(0.02, this.customTrackVolume * factor);
          }
        }
        if (remMs <= 0) {
          this.stopAll();
          this.setAutoStopTimer(0);
        } else {
          this.emitChange();
        }
      }, 1000);
    }
    this.emitChange();
  }

  public getAutoStopMinutes(): number {
    return this.autoStopMinutes;
  }

  public getTimerRemainingSec(): number {
    if (!this.timerEndsAtMs) return 0;
    return Math.max(0, Math.ceil((this.timerEndsAtMs - Date.now()) / 1000));
  }

  public loadCustomTrack(file: File): void {
    if (typeof Audio === 'undefined') return;
    this.stopCustomTrack();
    if (this.customObjectUrl) {
      URL.revokeObjectURL(this.customObjectUrl);
    }
    this.customObjectUrl = URL.createObjectURL(file);
    this.customTrackName = file.name;
    const el = new Audio(this.customObjectUrl);
    el.loop = true;
    el.volume = this.customTrackVolume;
    this.customAudioEl = el;
    el.play()
      .then(() => {
        this.customTrackPlaying = true;
        this.emitChange();
      })
      .catch(() => {
        this.customTrackPlaying = false;
        this.emitChange();
      });
  }

  public toggleCustomTrack(): boolean {
    if (!this.customAudioEl) return false;
    if (this.customTrackPlaying) {
      this.customAudioEl.pause();
      this.customTrackPlaying = false;
    } else {
      this.customAudioEl.volume = this.customTrackVolume;
      this.customAudioEl.play().catch(() => {});
      this.customTrackPlaying = true;
    }
    this.emitChange();
    return this.customTrackPlaying;
  }

  public stopCustomTrack(): void {
    if (this.customAudioEl) {
      this.customAudioEl.pause();
      this.customAudioEl.currentTime = 0;
    }
    this.customTrackPlaying = false;
    this.emitChange();
  }

  public setCustomTrackVolume(v: number): void {
    this.customTrackVolume = Math.max(0, Math.min(1, v));
    if (this.customAudioEl) {
      this.customAudioEl.volume = this.customTrackVolume;
    }
    this.emitChange();
  }

  public getCustomTrackInfo(): { name: string; playing: boolean; volume: number } {
    return {
      name: this.customTrackName,
      playing: this.customTrackPlaying,
      volume: this.customTrackVolume
    };
  }

  public start(id: AmbientSoundId): void {
    if (this.channels[id] || typeof window === 'undefined') return;
    const ctx = this.ensureContext();
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.001, ctx.currentTime);
    masterGain.gain.linearRampToValueAtTime(this.volumes[id] * 0.65, ctx.currentTime + 0.45);
    masterGain.connect(ctx.destination);

    const nodesToStop: AudioScheduledSourceNode[] = [];
    const intervals: number[] = [];
    let onParamUpdate: ((p: AmbientParams) => void) | undefined;

    if (id === 'rain') {
      // Layer 1: Continuous natural rain body
      const pinkSrc = ctx.createBufferSource();
      pinkSrc.buffer = this.createPinkNoiseBuffer(ctx, 6);
      pinkSrc.loop = true;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 650 + (this.params.rainIntensity / 100) * 2300;

      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 180;

      const bedGain = ctx.createGain();
      bedGain.gain.value = 0.35 + (this.params.rainIntensity / 100) * 0.75;

      pinkSrc.connect(hp);
      hp.connect(lp);
      lp.connect(bedGain);
      bedGain.connect(masterGain);
      pinkSrc.start();
      nodesToStop.push(pinkSrc);

      // Layer 2: Realistic individual rain droplets controlled by rainFrequency & rainIntensity
      const dropDelayMs = Math.max(70, Math.round(580 / this.params.rainFrequency));
      const iv = window.setInterval(() => {
        if (!this.channels.rain) return;
        const dropsCount = this.params.rainIntensity > 65 ? 2 : 1;
        for (let k = 0; k < dropsCount; k++) {
          const osc = ctx.createOscillator();
          const dropGain = ctx.createGain();
          const now = ctx.currentTime + k * 0.04;
          const startFreq = 1100 + Math.random() * 1900;
          osc.type = 'sine';
          osc.frequency.setValueAtTime(startFreq, now);
          osc.frequency.exponentialRampToValueAtTime(startFreq * 0.42, now + 0.045);

          const amp = 0.025 * (0.4 + this.params.rainIntensity / 100) * this.volumes.rain;
          dropGain.gain.setValueAtTime(0.001, now);
          dropGain.gain.linearRampToValueAtTime(amp, now + 0.006);
          dropGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.055);

          osc.connect(dropGain);
          dropGain.connect(masterGain);
          osc.start(now);
          osc.stop(now + 0.06);
        }
      }, dropDelayMs);
      intervals.push(iv);

      onParamUpdate = (p) => {
        lp.frequency.setTargetAtTime(650 + (p.rainIntensity / 100) * 2300, ctx.currentTime, 0.2);
        bedGain.gain.setTargetAtTime(0.35 + (p.rainIntensity / 100) * 0.75, ctx.currentTime, 0.2);
      };
    } else if (id === 'wind') {
      // Continuous soft ambient air + periodic realistic gusts every windIntervalSec seconds
      const airSrc = ctx.createBufferSource();
      airSrc.buffer = this.createBrownNoiseBuffer(ctx, 6);
      airSrc.loop = true;

      const bpAir = ctx.createBiquadFilter();
      bpAir.type = 'bandpass';
      bpAir.frequency.value = 260;
      bpAir.Q.value = 1.6;

      const airGain = ctx.createGain();
      airGain.gain.value = 0.18 + (this.params.windIntensity / 100) * 0.25;

      airSrc.connect(bpAir);
      bpAir.connect(airGain);
      airGain.connect(masterGain);
      airSrc.start();
      nodesToStop.push(airSrc);

      const triggerWindGust = () => {
        if (!this.channels.wind) return;
        const gustSrc = ctx.createBufferSource();
        gustSrc.buffer = this.createPinkNoiseBuffer(ctx, 5);
        gustSrc.loop = true;

        const bpGust = ctx.createBiquadFilter();
        bpGust.type = 'bandpass';
        bpGust.Q.value = 3.2;

        const gustGain = ctx.createGain();
        const now = ctx.currentTime;
        const intensity = this.params.windIntensity / 100;
        const dur = Math.min(4.8, Math.max(2.0, this.params.windIntervalSec * 0.65));

        bpGust.frequency.setValueAtTime(190, now);
        bpGust.frequency.exponentialRampToValueAtTime(420 + intensity * 380, now + dur * 0.42);
        bpGust.frequency.exponentialRampToValueAtTime(210, now + dur);

        gustGain.gain.setValueAtTime(0.001, now);
        gustGain.gain.linearRampToValueAtTime(0.25 + intensity * 0.65, now + dur * 0.4);
        gustGain.gain.linearRampToValueAtTime(0.001, now + dur);

        gustSrc.connect(bpGust);
        bpGust.connect(gustGain);
        gustGain.connect(masterGain);
        gustSrc.start(now);
        gustSrc.stop(now + dur + 0.05);
      };

      triggerWindGust();
      const iv = window.setInterval(triggerWindGust, this.params.windIntervalSec * 1000);
      intervals.push(iv);

      onParamUpdate = (p) => {
        airGain.gain.setTargetAtTime(0.18 + (p.windIntensity / 100) * 0.25, ctx.currentTime, 0.2);
      };
    } else if (id === 'thunder') {
      const rumble = () => {
        if (!this.channels.thunder) return;
        const src = ctx.createBufferSource();
        src.buffer = this.createBrownNoiseBuffer(ctx, 5);
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 140;
        const g = ctx.createGain();
        const now = ctx.currentTime;
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.95, now + 0.35);
        g.gain.exponentialRampToValueAtTime(0.002, now + 4.4);
        src.connect(lp);
        lp.connect(g);
        g.connect(masterGain);
        src.start(now);
        src.stop(now + 4.5);
      };
      rumble();
      intervals.push(window.setInterval(rumble, this.params.thunderIntervalSec * 1000));
    } else if (id === 'fireplace') {
      const src = ctx.createBufferSource();
      src.buffer = this.createBrownNoiseBuffer(ctx, 5);
      src.loop = true;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 480;
      src.connect(lp);
      lp.connect(masterGain);
      src.start();
      nodesToStop.push(src);

      const t = window.setInterval(() => {
        if (!this.channels.fireplace || Math.random() > 0.5) return;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = 850 + Math.random() * 1700;
        g.gain.setValueAtTime(0.09 * this.volumes.fireplace, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.045);
        osc.connect(g);
        g.connect(masterGain);
        osc.start();
        osc.stop(ctx.currentTime + 0.05);
      }, 240);
      intervals.push(t);
    } else if (id === 'ocean') {
      const src = ctx.createBufferSource();
      src.buffer = this.createPinkNoiseBuffer(ctx, 6);
      src.loop = true;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 520;

      const lfo = ctx.createOscillator();
      lfo.frequency.value = 1 / this.params.oceanIntervalSec;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 340;
      lfo.connect(lfoGain);
      lfoGain.connect(lp.frequency);

      src.connect(lp);
      lp.connect(masterGain);
      src.start();
      lfo.start();
      nodesToStop.push(src, lfo);

      onParamUpdate = (p) => {
        lfo.frequency.setTargetAtTime(1 / p.oceanIntervalSec, ctx.currentTime, 0.2);
      };
    } else if (id === 'forest') {
      const src = ctx.createBufferSource();
      src.buffer = this.createPinkNoiseBuffer(ctx, 6);
      src.loop = true;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 950;
      bp.Q.value = 0.7;
      const bed = ctx.createGain();
      bed.gain.value = 0.25;
      src.connect(bp);
      bp.connect(bed);
      bed.connect(masterGain);
      src.start();
      nodesToStop.push(src);

      const chirp = window.setInterval(() => {
        if (!this.channels.forest || Math.random() > 0.48) return;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        const now = ctx.currentTime;
        const base = 2400 + Math.random() * 1400;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(base, now);
        osc.frequency.exponentialRampToValueAtTime(base * 1.28, now + 0.08);
        osc.frequency.exponentialRampToValueAtTime(base * 0.92, now + 0.16);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.055 * this.volumes.forest, now + 0.03);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.connect(g);
        g.connect(masterGain);
        osc.start(now);
        osc.stop(now + 0.2);
      }, 1100);
      intervals.push(chirp);
    } else if (id === 'night') {
      const src = ctx.createBufferSource();
      src.buffer = this.createBrownNoiseBuffer(ctx, 5);
      src.loop = true;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 260;
      const bed = ctx.createGain();
      bed.gain.value = 0.22;
      src.connect(lp);
      lp.connect(bed);
      bed.connect(masterGain);
      src.start();
      nodesToStop.push(src);

      const cricket = window.setInterval(() => {
        if (!this.channels.night) return;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        const now = ctx.currentTime;
        osc.type = 'sine';
        osc.frequency.value = 4150 + (Math.random() - 0.5) * 180;
        for (let p = 0; p < 3; p++) {
          const t0 = now + p * 0.07;
          g.gain.setValueAtTime(0.001, t0);
          g.gain.linearRampToValueAtTime(0.035 * this.volumes.night, t0 + 0.015);
          g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.05);
        }
        osc.connect(g);
        g.connect(masterGain);
        osc.start(now);
        osc.stop(now + 0.25);
      }, 1450);
      intervals.push(cricket);
    } else if (id === 'library') {
      const src = ctx.createBufferSource();
      src.buffer = this.createBrownNoiseBuffer(ctx, 5);
      src.loop = true;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 280;
      src.connect(lp);
      lp.connect(masterGain);
      src.start();
      nodesToStop.push(src);
    } else if (id === 'cafe') {
      const src = ctx.createBufferSource();
      src.buffer = this.createPinkNoiseBuffer(ctx, 6);
      src.loop = true;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 680;
      bp.Q.value = 0.75;
      src.connect(bp);
      bp.connect(masterGain);
      src.start();
      nodesToStop.push(src);
    } else if (id === 'piano') {
      // Gentle arpeggiated ambient piano progression
      const notesHz = [
        261.63, 329.63, 392.0, 493.88, // Cmaj7
        220.0, 261.63, 329.63, 392.0,  // Am7
        174.61, 220.0, 261.63, 329.63, // Fmaj7
        196.0, 246.94, 293.66, 392.0   // G6
      ];
      let step = 0;
      const stepMs = Math.round(920 / this.params.musicTempo);
      const playNote = () => {
        if (!this.channels.piano) return;
        const freq = notesHz[step % notesHz.length];
        step++;
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const lp = ctx.createBiquadFilter();
        const g = ctx.createGain();
        const now = ctx.currentTime;

        osc1.type = 'triangle';
        osc1.frequency.value = freq;
        osc2.type = 'sine';
        osc2.frequency.value = freq * 2;
        const harmGain = ctx.createGain();
        harmGain.gain.value = 0.16;

        lp.type = 'lowpass';
        lp.frequency.value = 1400;

        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.18, now + 0.04);
        g.gain.exponentialRampToValueAtTime(0.0015, now + 2.4);

        osc1.connect(lp);
        osc2.connect(harmGain);
        harmGain.connect(lp);
        lp.connect(g);
        g.connect(masterGain);

        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + 2.5);
        osc2.stop(now + 2.5);
      };
      playNote();
      intervals.push(window.setInterval(playNote, stepMs));
    } else if (id === 'lofi') {
      // Warm breathing ambient chord pad
      const chords = [
        [174.61, 220.0, 261.63, 329.63], // Fmaj7
        [164.81, 196.0, 246.94, 293.66], // Em7
        [146.83, 174.61, 220.0, 261.63], // Dm7
        [130.81, 164.81, 196.0, 246.94]  // Cmaj7
      ];
      let cIdx = 0;
      const chordMs = Math.round(4800 / this.params.musicTempo);
      const playChord = () => {
        if (!this.channels.lofi) return;
        const chord = chords[cIdx % chords.length];
        cIdx++;
        const now = ctx.currentTime;
        const dur = chordMs / 1000 + 0.6;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 620;
        const chordGain = ctx.createGain();
        chordGain.gain.setValueAtTime(0.001, now);
        chordGain.gain.linearRampToValueAtTime(0.08, now + 1.1);
        chordGain.gain.linearRampToValueAtTime(0.001, now + dur);

        lp.connect(chordGain);
        chordGain.connect(masterGain);

        chord.forEach((f) => {
          const osc = ctx.createOscillator();
          osc.type = 'sawtooth';
          osc.frequency.value = f;
          osc.connect(lp);
          osc.start(now);
          osc.stop(now + dur + 0.05);
        });
      };
      playChord();
      intervals.push(window.setInterval(playChord, chordMs));
    }

    this.channels[id] = {
      gainNode: masterGain,
      onParamUpdate,
      cleanup: () => {
        intervals.forEach((iv) => window.clearInterval(iv));
        nodesToStop.forEach((n) => {
          try {
            n.stop();
          } catch {
            // Ignore
          }
        });
        try {
          masterGain.disconnect();
        } catch {
          // Ignore
        }
      }
    };
    this.emitChange();
  }

  public stop(id: AmbientSoundId): void {
    const ch = this.channels[id];
    if (!ch) return;
    ch.cleanup();
    delete this.channels[id];
    this.emitChange();
  }

  public stopAll(): void {
    (Object.keys(this.channels) as AmbientSoundId[]).forEach((k) => this.stop(k));
    this.stopCustomTrack();
  }
}

export const ambientAudioEngine = new AmbientAudioEngine();
