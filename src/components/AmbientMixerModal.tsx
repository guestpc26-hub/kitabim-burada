import React, { useEffect, useRef, useState } from 'react';
import {
  AMBIENT_SOUNDS,
  AmbientSoundId,
  ambientAudioEngine
} from '../services/ambientAudioService';
import { Clock, Music, Pause, Play, Sliders, Upload, Volume2, X } from 'lucide-react';

interface AmbientMixerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

function formatSec(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const AmbientMixerModal: React.FC<AmbientMixerModalProps> = ({ isOpen, onClose }) => {
  const [, setTick] = useState(0);
  const [customMinInput, setCustomMinInput] = useState('15');
  const fileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    return ambientAudioEngine.subscribe(() => setTick((t) => t + 1));
  }, [isOpen]);

  if (!isOpen) return null;

  const params = ambientAudioEngine.getParams();
  const remSec = ambientAudioEngine.getTimerRemainingSec();
  const timerMin = ambientAudioEngine.getAutoStopMinutes();
  const customTrack = ambientAudioEngine.getCustomTrackInfo();
  const activeCount = ambientAudioEngine.getActiveCount();

  const applyPresetMix = (ids: AmbientSoundId[]) => {
    ambientAudioEngine.stopAll();
    ids.forEach((id) => ambientAudioEngine.start(id));
    setTick((t) => t + 1);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-3 sm:p-5">
      <div
        className="kb-surface w-full max-w-4xl max-h-[90vh] flex flex-col border shadow-2xl overflow-hidden"
        style={{ borderColor: 'var(--kb-border)' }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-5 py-4 border-b"
          style={{ borderColor: 'var(--kb-border)' }}
        >
          <div className="flex items-center gap-2.5">
            <div className="kb-accent-btn w-9 h-9 rounded-xl flex items-center justify-center">
              <Music className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold" style={{ color: 'var(--kb-text)' }}>
                Fon Müzikleri & Gerçekçi Doğa Ambiyans Mikseri ({activeCount} aktif)
              </h2>
              <p className="text-xs kb-muted">
                Yağmur yoğunluğu, rüzgârın kaç saniyede bir eseceği, özel müzik ve otomatik kapanma süresini dilediğiniz gibi ayarlayın.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="kb-surface-2 rounded-xl p-1.5 hover:opacity-80"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
          {/* Quick Mood Mixes + Stop All */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => applyPresetMix(['rain', 'wind'])}
                className="kb-surface-2 rounded-xl border px-3 py-1.5 font-semibold hover:opacity-90"
              >
                🌧️ Yağmurlu Gece (Yağmur + Rüzgâr)
              </button>
              <button
                type="button"
                onClick={() => applyPresetMix(['rain', 'piano'])}
                className="kb-surface-2 rounded-xl border px-3 py-1.5 font-semibold hover:opacity-90"
              >
                🎹 Yağmur & Piyano
              </button>
              <button
                type="button"
                onClick={() => applyPresetMix(['rain', 'wind', 'thunder', 'fireplace'])}
                className="kb-surface-2 rounded-xl border px-3 py-1.5 font-semibold hover:opacity-90"
              >
                ⛈️ Fırtına & Şömine
              </button>
              <button
                type="button"
                onClick={() => applyPresetMix(['forest', 'ocean', 'lofi'])}
                className="kb-surface-2 rounded-xl border px-3 py-1.5 font-semibold hover:opacity-90"
              >
                🌲 Orman & Lo-Fi
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                ambientAudioEngine.stopAll();
                ambientAudioEngine.setAutoStopTimer(0);
              }}
              className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 font-bold text-rose-400 hover:bg-rose-500/20"
            >
              🔇 Tümünü Durdur
            </button>
          </div>

          {/* 1. Rüzgar, Yağmur, Dalga Sıklığı ve Yoğunluk Ayarları */}
          <div className="kb-surface-2 rounded-2xl border p-4 space-y-3">
            <div className="flex items-center gap-2 font-bold text-sm" style={{ color: 'var(--kb-accent)' }}>
              <Sliders className="w-4 h-4" />
              Gerçekçi Ses Sıklığı ve Yoğunluk İnce Ayarları
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {/* Rain intensity */}
              <div className="kb-surface rounded-xl border p-3 space-y-1">
                <div className="flex justify-between">
                  <span className="font-semibold">🌧️ Yağmur Yoğunluğu</span>
                  <strong style={{ color: 'var(--kb-accent)' }}>%{params.rainIntensity}</strong>
                </div>
                <input
                  type="range"
                  min={10}
                  max={100}
                  value={params.rainIntensity}
                  onChange={(e) => ambientAudioEngine.setParams({ rainIntensity: Number(e.target.value) })}
                  className="w-full"
                />
                <div className="text-[10px] kb-muted">Hafif çiselemeden güçlü sağanağa</div>
              </div>

              {/* Rain droplet frequency */}
              <div className="kb-surface rounded-xl border p-3 space-y-1">
                <div className="flex justify-between">
                  <span className="font-semibold">💧 Yağmur Damla Sıklığı</span>
                  <strong style={{ color: 'var(--kb-accent)' }}>{params.rainFrequency}/10</strong>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={params.rainFrequency}
                  onChange={(e) => ambientAudioEngine.setParams({ rainFrequency: Number(e.target.value) })}
                  className="w-full"
                />
                <div className="text-[10px] kb-muted">Cama/yaprağa düşen damla ritmi</div>
              </div>

              {/* Wind interval seconds */}
              <div className="kb-surface rounded-xl border p-3 space-y-1">
                <div className="flex justify-between">
                  <span className="font-semibold">🌬️ Rüzgâr Geliş Sıklığı</span>
                  <strong style={{ color: 'var(--kb-accent)' }}>Her {params.windIntervalSec} sn</strong>
                </div>
                <input
                  type="range"
                  min={3}
                  max={30}
                  value={params.windIntervalSec}
                  onChange={(e) => ambientAudioEngine.setParams({ windIntervalSec: Number(e.target.value) })}
                  className="w-full"
                />
                <div className="text-[10px] kb-muted">Kaç saniyede bir rüzgâr dalgası essin</div>
              </div>

              {/* Wind intensity */}
              <div className="kb-surface rounded-xl border p-3 space-y-1">
                <div className="flex justify-between">
                  <span className="font-semibold">💨 Rüzgâr Şiddeti</span>
                  <strong style={{ color: 'var(--kb-accent)' }}>%{params.windIntensity}</strong>
                </div>
                <input
                  type="range"
                  min={10}
                  max={100}
                  value={params.windIntensity}
                  onChange={(e) => ambientAudioEngine.setParams({ windIntensity: Number(e.target.value) })}
                  className="w-full"
                />
                <div className="text-[10px] kb-muted">Hafif meltemden sert fırtınaya</div>
              </div>

              {/* Thunder interval */}
              <div className="kb-surface rounded-xl border p-3 space-y-1">
                <div className="flex justify-between">
                  <span className="font-semibold">⛈️ Gök Gürültüsü Sıklığı</span>
                  <strong style={{ color: 'var(--kb-accent)' }}>Her {params.thunderIntervalSec} sn</strong>
                </div>
                <input
                  type="range"
                  min={12}
                  max={60}
                  value={params.thunderIntervalSec}
                  onChange={(e) => ambientAudioEngine.setParams({ thunderIntervalSec: Number(e.target.value) })}
                  className="w-full"
                />
                <div className="text-[10px] kb-muted">Gök gürültüleri arasındaki bekleme</div>
              </div>

              {/* Music tempo */}
              <div className="kb-surface rounded-xl border p-3 space-y-1">
                <div className="flex justify-between">
                  <span className="font-semibold">🎹 Fon Müziği Temposu</span>
                  <strong style={{ color: 'var(--kb-accent)' }}>{params.musicTempo.toFixed(1)}x</strong>
                </div>
                <input
                  type="range"
                  min={0.6}
                  max={1.4}
                  step={0.1}
                  value={params.musicTempo}
                  onChange={(e) => ambientAudioEngine.setParams({ musicTempo: Number(e.target.value) })}
                  className="w-full"
                />
                <div className="text-[10px] kb-muted">Piyano ve Lo-Fi akış hızı</div>
              </div>
            </div>
          </div>

          {/* 2. Otomatik Bitiş Zamanlayıcısı ("Kaç Dakika Sonra Sona Ersin?") */}
          <div className="kb-surface-2 rounded-2xl border p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-bold text-sm" style={{ color: 'var(--kb-text)' }}>
                <Clock className="w-4 h-4" style={{ color: 'var(--kb-accent)' }} />
                Otomatik Kapanma Süresi (Kaç Dakika Sonra Sona Ersin?)
              </div>
              {remSec > 0 ? (
                <span className="rounded-full bg-emerald-500/20 border border-emerald-500/40 px-3 py-1 font-mono font-bold text-emerald-300">
                  Kalan: {formatSec(remSec)}
                </span>
              ) : (
                <span className="kb-muted">Süresiz çalıyor</span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {[0, 5, 10, 15, 20, 30, 45, 60].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => ambientAudioEngine.setAutoStopTimer(m)}
                  className={`rounded-xl border px-3 py-1.5 font-semibold ${
                    timerMin === m ? 'kb-accent-btn border-transparent' : 'kb-surface'
                  }`}
                >
                  {m === 0 ? 'Süresiz' : `${m} dk`}
                </button>
              ))}
              <div className="flex items-center gap-1 ml-1">
                <input
                  type="number"
                  min={1}
                  max={240}
                  value={customMinInput}
                  onChange={(e) => setCustomMinInput(e.target.value)}
                  className="kb-surface w-16 rounded-xl border px-2 py-1.5 text-center"
                  style={{ color: 'var(--kb-text)' }}
                />
                <button
                  type="button"
                  onClick={() => ambientAudioEngine.setAutoStopTimer(Number(customMinInput) || 15)}
                  className="kb-surface rounded-xl border px-2.5 py-1.5 font-semibold"
                >
                  Dk Ayarla
                </button>
              </div>
            </div>
          </div>

          {/* 3. Ses Kanalları Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {AMBIENT_SOUNDS.map((snd) => {
              const active = ambientAudioEngine.isPlaying(snd.id);
              const vol = Math.round(ambientAudioEngine.getVolume(snd.id) * 100);
              return (
                <div
                  key={snd.id}
                  className="kb-surface-2 rounded-2xl border p-3.5 space-y-2 transition"
                  style={{
                    borderColor: active ? 'var(--kb-accent)' : 'var(--kb-border)',
                    boxShadow: active ? '0 0 0 1px var(--kb-accent)' : undefined
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-bold text-sm truncate" style={{ color: 'var(--kb-text)' }}>
                        {snd.emoji} {snd.name}
                      </div>
                      <div className="text-[11px] kb-muted line-clamp-1">{snd.desc}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => ambientAudioEngine.toggle(snd.id)}
                      className={`rounded-xl px-3 py-1.5 font-bold shrink-0 ${
                        active ? 'kb-accent-btn' : 'kb-surface border'
                      }`}
                    >
                      {active ? 'Açık' : 'Başlat'}
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <Volume2 className="w-3.5 h-3.5 kb-muted" />
                    <input
                      type="range"
                      min={5}
                      max={100}
                      value={vol}
                      onChange={(e) => ambientAudioEngine.setVolume(snd.id, Number(e.target.value) / 100)}
                      className="flex-1"
                    />
                    <span className="w-8 text-right font-mono text-[11px] kb-muted">%{vol}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 4. Kendi Fon Müziğini Yükle (.mp3 / .wav) */}
          <div className="kb-surface-2 rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="font-bold text-sm" style={{ color: 'var(--kb-text)' }}>
                🎵 Özel Fon Müziği Ekle (.mp3 / .wav / .ogg)
              </div>
              <div className="text-[11px] kb-muted">
                {customTrack.name
                  ? `Seçili Parça: ${customTrack.name}`
                  : 'Cihazınızdan kendi fon müziğinizi yükleyip okuma boyunca döngüde çalabilirsiniz.'}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={fileRef}
                type="file"
                accept="audio/*"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) ambientAudioEngine.loadCustomTrack(f);
                  e.target.value = '';
                }}
                className="hidden"
              />
              {customTrack.name && (
                <>
                  <input
                    type="range"
                    min={5}
                    max={100}
                    value={Math.round(customTrack.volume * 100)}
                    onChange={(e) => ambientAudioEngine.setCustomTrackVolume(Number(e.target.value) / 100)}
                    className="w-24"
                  />
                  <button
                    type="button"
                    onClick={() => ambientAudioEngine.toggleCustomTrack()}
                    className="kb-accent-btn inline-flex items-center gap-1 rounded-xl px-3 py-1.5 font-bold"
                  >
                    {customTrack.playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    {customTrack.playing ? 'Duraklat' : 'Çal'}
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="kb-surface inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 font-semibold"
              >
                <Upload className="w-3.5 h-3.5" />
                Müzik Dosyası Seç
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
