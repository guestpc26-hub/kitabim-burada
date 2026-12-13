import React, { useEffect, useRef, useState } from 'react';
import { Download, Sparkles, X } from 'lucide-react';

interface QuoteCardModalProps {
  isOpen: boolean;
  quoteText: string;
  bookTitle: string;
  bookAuthor: string;
  onClose: () => void;
}

const CARD_THEMES = [
  { id: 'aura', label: 'Modern Aura', bg1: '#070b14', bg2: '#1e1b4b', accent: '#38bdf8', text: '#f8fafc' },
  { id: 'amber', label: 'Altın Gece', bg1: '#1c1917', bg2: '#451a03', accent: '#f59e0b', text: '#fffbeb' },
  { id: 'paper', label: 'Kırık Kâğıt', bg1: '#fbf9f2', bg2: '#ede6d3', accent: '#b45309', text: '#1f1c18' },
  { id: 'emerald', label: 'Orman', bg1: '#052e16', bg2: '#064e3b', accent: '#34d399', text: '#ecfdf5' },
  { id: 'crimson', label: 'Kadife Bordo', bg1: '#2a0812', bg2: '#4c0519', accent: '#fb7185', text: '#fff1f2' }
];

export const QuoteCardModal: React.FC<QuoteCardModalProps> = ({
  isOpen,
  quoteText,
  bookTitle,
  bookAuthor,
  onClose
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [selectedThemeId, setSelectedThemeId] = useState('aura');

  useEffect(() => {
    if (!isOpen || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const theme = CARD_THEMES.find((t) => t.id === selectedThemeId) || CARD_THEMES[0];
    const w = canvas.width;
    const h = canvas.height;

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, theme.bg1);
    grad.addColorStop(1, theme.bg2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle frame border
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 4;
    ctx.strokeRect(44, 44, w - 88, h - 88);

    // Big quotation mark
    ctx.fillStyle = theme.accent;
    ctx.font = 'bold 120px Georgia, serif';
    ctx.fillText('“', 84, 175);

    // Word-wrap quote text
    ctx.fillStyle = theme.text;
    ctx.font = 'italic 34px Georgia, serif';
    const maxLineW = w - 180;
    const words = quoteText.slice(0, 360).split(/\s+/);
    const lines: string[] = [];
    let currentLine = '';

    for (const word of words) {
      const test = currentLine ? `${currentLine} ${word}` : word;
      if (ctx.measureText(test).width > maxLineW && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = test;
      }
    }
    if (currentLine) lines.push(currentLine);

    let y = 240;
    for (const line of lines.slice(0, 11)) {
      ctx.fillText(line, 92, y);
      y += 52;
    }

    // Footer: Book Title, Author & Brand
    ctx.fillStyle = theme.accent;
    ctx.fillRect(92, h - 200, 120, 4);

    ctx.fillStyle = theme.text;
    ctx.font = 'bold 30px "Segoe UI", sans-serif';
    ctx.fillText(bookTitle.slice(0, 44), 92, h - 145);

    ctx.globalAlpha = 0.8;
    ctx.font = '24px "Segoe UI", sans-serif';
    ctx.fillText(bookAuthor.slice(0, 44), 92, h - 105);
    ctx.globalAlpha = 1;

    ctx.fillStyle = theme.accent;
    ctx.font = 'bold 20px "Segoe UI", sans-serif';
    ctx.fillText('📚 Kitabım Burada', w - 290, h - 84);
  }, [isOpen, quoteText, bookTitle, bookAuthor, selectedThemeId]);

  if (!isOpen) return null;

  const handleDownload = () => {
    if (!canvasRef.current) return;
    const url = canvasRef.current.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `alinti-${bookTitle.slice(0, 20).replace(/[^a-z0-9]/gi, '-')}.png`;
    a.click();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4">
      <div className="w-full max-w-2xl rounded-3xl border border-slate-800 bg-slate-900 p-5 text-slate-100 shadow-2xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="font-bold text-base flex items-center gap-2 text-amber-300">
            <Sparkles className="h-4 w-4" />
            Paylaşılabilir Görsel Alıntı Kartı
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {CARD_THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSelectedThemeId(t.id)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                selectedThemeId === t.id
                  ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                  : 'border-slate-700 bg-slate-950 text-slate-300'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex justify-center">
          <canvas
            ref={canvasRef}
            width={1080}
            height={1080}
            className="w-full max-w-sm aspect-square rounded-2xl border border-slate-700 shadow-xl"
          />
        </div>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-700 px-4 py-2 text-xs text-slate-300"
          >
            Kapat
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400"
          >
            <Download className="h-4 w-4" />
            PNG Görseli İndir
          </button>
        </div>
      </div>
    </div>
  );
};
