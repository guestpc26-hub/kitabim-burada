/**
 * Web Audio API ile tamamen çevrimdışı gerçekçi kâğıt sayfa çevirme sesi sentezleyicisi.
 */

let pageTurnCtx: AudioContext | null = null;

function getPageTurnAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!pageTurnCtx || pageTurnCtx.state === 'closed') {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    pageTurnCtx = new Ctx();
  }
  if (pageTurnCtx.state === 'suspended') {
    pageTurnCtx.resume().catch(() => {});
  }
  return pageTurnCtx;
}

export function playPageTurnSound(direction: 'next' | 'prev' = 'next', volume = 0.65): void {
  const ctx = getPageTurnAudioContext();
  if (!ctx) return;

  const vol = Math.max(0.05, Math.min(1, volume));
  const now = ctx.currentTime;
  const dur = 0.34;
  const sampleLen = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, sampleLen, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  // Textured paper-rustle noise buffer (slight soft envelope inside)
  let last = 0;
  for (let i = 0; i < sampleLen; i++) {
    const t = i / sampleLen;
    const white = Math.random() * 2 - 1;
    // Slight high-frequency crispness mixed with warm paper body
    const body = (last + 0.18 * white) / 1.18;
    last = body;
    const crisp = white * 0.45 + body * 0.55;
    // Natural paper-lift -> slide -> settle envelope
    const env =
      t < 0.14
        ? (t / 0.14) * 0.55
        : t < 0.68
        ? 0.55 + Math.sin(((t - 0.14) / 0.54) * Math.PI) * 0.45
        : Math.max(0, 1 - (t - 0.68) / 0.32) * 0.6;
    data[i] = crisp * env;
  }

  const src = ctx.createBufferSource();
  src.buffer = buffer;

  // Sweeping bandpass filter simulating page motion across the air
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.Q.value = 1.35;
  if (direction === 'next') {
    bp.frequency.setValueAtTime(1150, now);
    bp.frequency.exponentialRampToValueAtTime(2950, now + 0.16);
    bp.frequency.exponentialRampToValueAtTime(1450, now + dur);
  } else {
    bp.frequency.setValueAtTime(2350, now);
    bp.frequency.exponentialRampToValueAtTime(1250, now + 0.17);
    bp.frequency.exponentialRampToValueAtTime(2100, now + dur);
  }

  // Warm paper thump settle
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 340;

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.001, now);
  master.gain.linearRampToValueAtTime(0.42 * vol, now + 0.05);
  master.gain.exponentialRampToValueAtTime(0.002, now + dur);

  src.connect(hp);
  hp.connect(bp);
  bp.connect(master);
  master.connect(ctx.destination);

  src.start(now);
  src.stop(now + dur + 0.02);
}
