import React, { useState } from 'react';
import { DURATION_LABELS, DurationLength, MOOD_LABELS, MoodTag } from '../types/book';
import { Check, ChevronRight, Sparkles, X } from 'lucide-react';

interface CustomizeModalProps {
  isOpen: boolean;
  initialMoods: MoodTag[];
  initialDuration: DurationLength | 'all';
  onClose: () => void;
  onApply: (moods: MoodTag[], duration: DurationLength | 'all') => void;
}

export const CustomizeModal: React.FC<CustomizeModalProps> = ({
  isOpen,
  initialMoods,
  initialDuration,
  onClose,
  onApply
}) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedMoods, setSelectedMoods] = useState<MoodTag[]>(initialMoods);
  const [selectedDuration, setSelectedDuration] = useState<DurationLength | 'all'>(initialDuration);

  if (!isOpen) return null;

  const toggleMood = (mood: MoodTag) => {
    setSelectedMoods((prev) =>
      prev.includes(mood) ? prev.filter((m) => m !== mood) : [...prev, mood]
    );
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-xl rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-5">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-amber-400" />
            <h2 className="text-lg font-bold text-white">
              {step === 1 ? '1. Özelleştirme: Bugün Nasıl Hissetmek İstersin?' : '2. Özelleştirme: Okuma / Dinleme Süresi'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {step === 1 && (
          <div className="space-y-4">
            <p className="text-xs text-slate-400">
              Komik, duygusal, dram gibi birden fazla duygu seçerek kütüphaneyi ruh hâlinize göre şekillendirebilirsiniz.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {(Object.keys(MOOD_LABELS) as MoodTag[]).map((mood) => {
                const info = MOOD_LABELS[mood];
                const active = selectedMoods.includes(mood);
                return (
                  <button
                    key={mood}
                    type="button"
                    onClick={() => toggleMood(mood)}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-sm font-medium transition ${
                      active
                        ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                        : 'border-slate-800 bg-slate-950/70 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <span>
                      {info.emoji} {info.label}
                    </span>
                    {active && <Check className="h-4 w-4 text-amber-400" />}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-3">
              <button
                type="button"
                onClick={() => setSelectedMoods([])}
                className="text-xs text-slate-400 hover:text-white underline"
              >
                Seçimi Temizle
              </button>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-400"
              >
                2. Aşamaya Geç (Süre)
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <p className="text-xs text-slate-400">
              Kısa, orta veya uzun süreli kitaplardan hangisini tercih edersiniz?
            </p>

            <div className="space-y-2.5">
              {(['all', 'kisa', 'orta', 'uzun'] as Array<DurationLength | 'all'>).map((dur) => {
                const active = selectedDuration === dur;
                const title = dur === 'all' ? 'Tüm Süreler (Fark Etmez)' : DURATION_LABELS[dur].label;
                const desc =
                  dur === 'all' ? 'Kısa, orta ve uzun tüm kitapları göster' : DURATION_LABELS[dur].desc;
                return (
                  <button
                    key={dur}
                    type="button"
                    onClick={() => setSelectedDuration(dur)}
                    className={`w-full flex items-center justify-between rounded-2xl border p-4 text-left transition ${
                      active
                        ? 'border-amber-400 bg-amber-500/15'
                        : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-sm text-white">{title}</div>
                      <div className="text-xs text-slate-400 mt-0.5">{desc}</div>
                    </div>
                    {active && <Check className="h-5 w-5 text-amber-400" />}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
              >
                Geri (Duygular)
              </button>
              <button
                type="button"
                onClick={() => {
                  onApply(selectedMoods, selectedDuration);
                  setStep(1);
                  onClose();
                }}
                className="rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-6 py-2.5 text-sm font-bold text-slate-950 hover:from-amber-400 hover:to-orange-400"
              >
                Özelleştirmeyi Uygula
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
