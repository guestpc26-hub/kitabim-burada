import React, { useState } from 'react';
import { PageReactionEmoji } from '../types/book';
import { LockoutInstruction, getLockoutInstruction, validateUserInput } from '../utils/inputGuard';
import { LockoutOverlay } from './LockoutOverlay';
import { MessageSquarePlus } from 'lucide-react';

interface PageReactionBarProps {
  currentReaction?: PageReactionEmoji;
  onReact: (emoji: PageReactionEmoji, note?: string) => void;
  allowProfanity?: boolean;
}

const REACTIONS: Array<{ emoji: PageReactionEmoji; label: string }> = [
  { emoji: '❤️', label: 'Sevdim' },
  { emoji: '😂', label: 'Komik' },
  { emoji: '😢', label: 'Duygusal' },
  { emoji: '🔥', label: 'Heyecanlı' },
  { emoji: '🤯', label: 'Şaşırtıcı' },
  { emoji: '😴', label: 'Durgun' }
];

export const PageReactionBar: React.FC<PageReactionBarProps> = ({
  currentReaction,
  onReact,
  allowProfanity = false
}) => {
  const [showNote, setShowNote] = useState(false);
  const [note, setNote] = useState('');
  const [violationCount, setViolationCount] = useState(0);
  const [lockout, setLockout] = useState<LockoutInstruction | null>(null);

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!note.trim()) {
      setShowNote(false);
      return;
    }
    const check = validateUserInput(note, allowProfanity);
    if (!check.ok && check.reason) {
      const next = violationCount + 1;
      setViolationCount(next);
      setLockout(getLockoutInstruction(next, check.reason));
      return;
    }
    onReact(currentReaction || '❤️', note.trim());
    setNote('');
    setShowNote(false);
  };

  return (
    <div className="relative flex flex-col items-end">
      <LockoutOverlay instruction={lockout} onFinish={() => setLockout(null)} />

      <div className="flex items-center gap-1 rounded-2xl border border-slate-700/70 bg-slate-900/90 px-2 py-1 shadow-lg">
        {REACTIONS.map((r) => {
          const active = currentReaction === r.emoji;
          return (
            <button
              key={r.emoji}
              type="button"
              title={r.label}
              onClick={() => onReact(r.emoji)}
              className={`flex h-8 w-8 items-center justify-center rounded-xl text-base transition ${
                active
                  ? 'bg-amber-500/30 ring-1 ring-amber-400 scale-110'
                  : 'hover:bg-slate-800'
              }`}
            >
              {r.emoji}
            </button>
          );
        })}
        <button
          type="button"
          title="Sayfa geri bildirimi ekle"
          onClick={() => setShowNote((v) => !v)}
          className="ml-1 flex h-8 items-center gap-1 rounded-xl border border-slate-700 px-2 text-xs text-slate-300 hover:bg-slate-800"
        >
          <MessageSquarePlus className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Not</span>
        </button>
      </div>

      {showNote && (
        <form
          onSubmit={handleSaveNote}
          className="mt-2 w-64 rounded-2xl border border-slate-700 bg-slate-900 p-3 shadow-xl z-20"
        >
          <p className="text-[11px] text-slate-400 mb-1.5">
            Bu sayfa hakkında kısa geri bildiriminiz (öneri motorunu geliştirir):
          </p>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Örn: Diyaloglar çok akıcıydı"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white focus:border-amber-400 focus:outline-none"
          />
          <div className="mt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNote(false)}
              className="text-xs text-slate-400 hover:text-white"
            >
              İptal
            </button>
            <button
              type="submit"
              className="rounded-lg bg-amber-500 px-3 py-1 text-xs font-bold text-slate-950"
            >
              Gönder
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
