import React from 'react';
import { LANGUAGE_LABELS, LanguageCode, VoiceProfile } from '../types/book';
import { Check, Headphones, Mic, Minus, Plus, Volume2, X } from 'lucide-react';

interface VoicePickerModalProps {
  isOpen: boolean;
  voices: VoiceProfile[];
  selectedVoiceId: string;
  onSelectVoice: (voiceId: string) => void;
  onPreviewVoice: (voice: VoiceProfile) => void;
  volume: number;
  onChangeVolume: (nextVol: number, direction?: 'up' | 'down') => void;
  speed: number;
  onChangeSpeed: (nextSpeed: number) => void;
  targetLang: LanguageCode;
  onChangeLang: (lang: LanguageCode) => void;
  autoAdvance: boolean;
  onToggleAutoAdvance: (next: boolean) => void;
  volumeKeyPageTurn: boolean;
  onToggleVolumeKeyPageTurn: (next: boolean) => void;
  onOpenVoiceStudio: () => void;
  onClose: () => void;
}

export const VoicePickerModal: React.FC<VoicePickerModalProps> = ({
  isOpen,
  voices,
  selectedVoiceId,
  onSelectVoice,
  onPreviewVoice,
  volume,
  onChangeVolume,
  speed,
  onChangeSpeed,
  targetLang,
  onChangeLang,
  autoAdvance,
  onToggleAutoAdvance,
  volumeKeyPageTurn,
  onToggleVolumeKeyPageTurn,
  onOpenVoiceStudio,
  onClose
}) => {
  if (!isOpen) return null;

  const volPct = Math.round(volume * 100);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-md p-0 sm:p-4">
      <div
        className="w-full sm:max-w-2xl max-h-[88vh] flex flex-col rounded-t-3xl sm:rounded-3xl border border-[#282828] bg-[#121212] text-white shadow-2xl overflow-hidden"
      >
        {/* Sesli Anlatıcı Header */}
        <div
          className="flex items-center justify-between px-5 py-4 border-b border-[#282828]"
          style={{
            background: 'linear-gradient(135deg, rgba(29,185,84,0.28), #181818)'
          }}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#1DB954] text-black flex items-center justify-center shadow-lg">
              <Headphones className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                Sesli Anlatıcı Çalma Listesi
              </h2>
              <p className="text-[11px] text-[#b3b3b3]">
                Konuşma sesini, ses seviyesini, okuma hızını ve ses tuşu davranışını seçin.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-[#282828] p-2 text-white hover:bg-[#3e3e3e]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 text-xs">
          {/* 1. Ses Seviyesi Artır / Kıs */}
          <div className="rounded-2xl border border-[#282828] bg-[#181818] p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-bold flex items-center gap-1.5 text-white">
                <Volume2 className="w-4 h-4 text-[#1DB954]" />
                Okuma Sesi Seviyesi
              </span>
              <strong className="font-mono text-[#1DB954]">%{volPct}</strong>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onChangeVolume(Math.max(0.1, volume - 0.15), 'down')}
                className="rounded-full border border-[#333] bg-[#242424] px-3 py-2 font-bold text-white flex items-center gap-1 hover:border-[#1DB954]"
                title="Sesi Kıs"
              >
                <Minus className="w-3.5 h-3.5" /> Kıs
              </button>
              <input
                type="range"
                min={10}
                max={100}
                step={5}
                value={volPct}
                onChange={(e) => onChangeVolume(Number(e.target.value) / 100)}
                className="flex-1"
              />
              <button
                type="button"
                onClick={() => onChangeVolume(Math.min(1, volume + 0.15), 'up')}
                className="kb-accent-btn rounded-xl px-3 py-2 font-bold flex items-center gap-1"
                title="Sesi Artır"
              >
                <Plus className="w-3.5 h-3.5" /> Artır
              </button>
            </div>
          </div>

          {/* 2. Okuma Hızı + Dinleme Dili */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="kb-surface-2 rounded-2xl border p-3.5 space-y-2">
              <div className="font-bold" style={{ color: 'var(--kb-text)' }}>Okuma Hızı</div>
              <div className="grid grid-cols-4 gap-1.5">
                {[0.85, 1.0, 1.15, 1.35].map((sp) => (
                  <button
                    key={sp}
                    type="button"
                    onClick={() => onChangeSpeed(sp)}
                    className={`rounded-xl border py-2 font-bold ${
                      speed === sp ? 'kb-accent-btn border-transparent' : 'kb-surface'
                    }`}
                  >
                    {sp}x
                  </button>
                ))}
              </div>
            </div>

            <div className="kb-surface-2 rounded-2xl border p-3.5 space-y-2">
              <div className="font-bold" style={{ color: 'var(--kb-text)' }}>Seslendirme Dili & Geçiş</div>
              <div className="flex items-center gap-2">
                <select
                  value={targetLang}
                  onChange={(e) => onChangeLang(e.target.value as LanguageCode)}
                  className="kb-surface flex-1 rounded-xl border px-3 py-2 font-semibold outline-none"
                  style={{ color: 'var(--kb-text)' }}
                >
                  {(Object.keys(LANGUAGE_LABELS) as LanguageCode[]).map((code) => (
                    <option key={code} value={code}>
                      {LANGUAGE_LABELS[code]}
                    </option>
                  ))}
                </select>
                <label className="kb-surface flex items-center gap-1.5 rounded-xl border px-3 py-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoAdvance}
                    onChange={(e) => onToggleAutoAdvance(e.target.checked)}
                  />
                  <span className="font-semibold">Oto Geçiş</span>
                </label>
              </div>
            </div>
          </div>

          {/* 3. Telefon Fiziksel Ses Tuşu Davranışı */}
          <div className="kb-surface-2 rounded-2xl border p-3.5 space-y-2">
            <div className="font-bold" style={{ color: 'var(--kb-text)' }}>
              Cihaz Ses Tuşları (+/-) Ne Yapsın?
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onToggleVolumeKeyPageTurn(false)}
                className={`rounded-xl border py-2.5 px-3 font-semibold text-center ${
                  !volumeKeyPageTurn ? 'kb-accent-btn border-transparent' : 'kb-surface'
                }`}
              >
                🔊 Sesi Artır / Kıs (Varsayılan)
              </button>
              <button
                type="button"
                onClick={() => onToggleVolumeKeyPageTurn(true)}
                className={`rounded-xl border py-2.5 px-3 font-semibold text-center ${
                  volumeKeyPageTurn ? 'kb-accent-btn border-transparent' : 'kb-surface'
                }`}
              >
                📖 Ses Tuşuna Basınca Sayfa Kaydır
              </button>
            </div>
          </div>

          {/* 4. 15 Doğal Ses + Kendi Sesin */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm" style={{ color: 'var(--kb-text)' }}>
                Konuşmacı Sesleri ({voices.length})
              </span>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenVoiceStudio();
                }}
                className="inline-flex items-center gap-1 rounded-full bg-[#1DB954] px-3.5 py-1.5 font-extrabold text-black hover:bg-[#1ed760] transition"
              >
                <Mic className="w-3.5 h-3.5" />
                Kendi Sesini Eğit
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {voices.map((v) => {
                const selected = v.id === selectedVoiceId;
                return (
                  <div
                    key={v.id}
                    className={`rounded-2xl border p-3 flex items-center justify-between gap-2 transition ${
                      selected
                        ? 'border-[#1DB954] bg-[#1DB954]/15'
                        : 'border-[#282828] bg-[#181818] hover:border-[#3e3e3e]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectVoice(v.id)}
                      className="flex-1 text-left min-w-0"
                    >
                      <div className="font-bold flex items-center gap-1.5 truncate text-white">
                        {selected && <Check className="w-3.5 h-3.5 shrink-0 text-[#1DB954]" />}
                        {v.sampleAudioUrl && (
                          <span className="shrink-0 rounded bg-rose-500/25 border border-rose-400/50 px-1.5 py-0.5 text-[9px] font-extrabold text-rose-200">
                            🇯🇵 Japon Sentez
                          </span>
                        )}
                        <span className="truncate">{v.name}</span>
                      </div>
                      <div className="text-[11px] text-[#b3b3b3] truncate mt-0.5">{v.description}</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onPreviewVoice(v)}
                      className="rounded-full border border-[#1DB954]/50 bg-[#121212] px-2.5 py-1.5 font-bold text-[#1DB954] shrink-0 hover:bg-[#1DB954] hover:text-black transition"
                    >
                      🔊 Test
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
