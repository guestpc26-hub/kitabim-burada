import React, { useEffect, useState } from 'react';
import { LockoutInstruction } from '../utils/inputGuard';

interface LockoutOverlayProps {
  instruction: LockoutInstruction | null;
  onFinish: () => void;
}

export const LockoutOverlay: React.FC<LockoutOverlayProps> = ({ instruction, onFinish }) => {
  const [remaining, setRemaining] = useState(0);

  useEffect(() => {
    if (!instruction) {
      setRemaining(0);
      return;
    }
    setRemaining(instruction.seconds);
    const interval = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          onFinish();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [instruction, onFinish]);

  if (!instruction || remaining <= 0) return null;

  const progressPct = Math.round(((instruction.seconds - remaining) / instruction.seconds) * 100);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-md p-4">
      <div className="w-full max-w-md rounded-2xl border border-rose-500/50 bg-slate-900 p-6 shadow-2xl shadow-rose-950/60 text-center">
        <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-rose-500/15 border border-rose-500/40 text-5xl">
          {instruction.emoji}
        </div>
        <h2 className="text-xl font-bold text-rose-300 mb-2">{instruction.title}</h2>
        <p className="text-sm text-slate-200 leading-relaxed mb-6">{instruction.body}</p>

        <div className="mb-3 flex items-center justify-center">
          <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-rose-500/70 bg-slate-950 text-3xl font-extrabold text-amber-300 tabular-nums">
            {remaining}s
          </div>
        </div>

        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full bg-gradient-to-r from-rose-500 to-amber-400 transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <p className="mt-3 text-xs text-slate-400">
          Geri sayım tamamlandığında kayıt ekranına otomatik olarak döneceksiniz.
        </p>
      </div>
    </div>
  );
};
