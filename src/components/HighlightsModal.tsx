import React, { useMemo, useState } from 'react';
import {
  HIGHLIGHT_COLOR_META,
  HighlightColor,
  HighlightEntry,
  deleteHighlight,
  exportHighlightsAsJson,
  exportHighlightsAsMarkdown,
  exportHighlightsAsText,
  loadAllHighlights,
  printHighlightsAsPdf
} from '../services/highlightsDb';
import { Download, FileText, Image as ImageIcon, Printer, Trash2, X } from 'lucide-react';

interface HighlightsModalProps {
  isOpen: boolean;
  bookIdFilter?: string;
  onClose: () => void;
  onJumpToPage?: (bookId: string, pageIndex: number) => void;
  onOpenQuoteCard: (entry: HighlightEntry) => void;
}

function triggerDownload(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const HighlightsModal: React.FC<HighlightsModalProps> = ({
  isOpen,
  bookIdFilter,
  onClose,
  onJumpToPage,
  onOpenQuoteCard
}) => {
  const [items, setItems] = useState<HighlightEntry[]>(() => loadAllHighlights());
  const [colorFilter, setColorFilter] = useState<HighlightColor | 'all'>('all');
  const [tagFilter, setTagFilter] = useState('');
  const [onlyCurrentBook, setOnlyCurrentBook] = useState(Boolean(bookIdFilter));

  const refresh = () => setItems(loadAllHighlights());

  const filtered = useMemo(() => {
    const q = tagFilter.trim().toLowerCase();
    return items.filter((h) => {
      if (onlyCurrentBook && bookIdFilter && h.bookId !== bookIdFilter) return false;
      if (colorFilter !== 'all' && h.color !== colorFilter) return false;
      if (q) {
        const hay = `${h.text} ${h.note} ${h.tags.join(' ')} ${h.bookTitle}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, onlyCurrentBook, bookIdFilter, colorFilter, tagFilter]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-3 sm:p-5">
      <div className="w-full max-w-4xl max-h-[88vh] flex flex-col rounded-3xl border border-slate-800 bg-slate-900 text-slate-100 shadow-2xl overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-4 border-b border-slate-800 bg-slate-950/60">
          <div>
            <h2 className="text-lg font-bold text-amber-300">
              🖍️ Altı Çizili Alıntılar, Notlar & İkinci Beyin Dışa Aktarımı
            </h2>
            <p className="text-xs text-slate-400">
              Markdown (.md), JSON, Metin veya PDF olarak dışa aktarın.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Export & Filter Bar */}
        <div className="px-5 py-3 border-b border-slate-800 space-y-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                triggerDownload(
                  'kitabim-alintilar.md',
                  exportHighlightsAsMarkdown(filtered),
                  'text/markdown;charset=utf-8'
                )
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3 py-2 font-bold text-slate-950 hover:bg-amber-400"
            >
              <Download className="h-3.5 w-3.5" />
              Markdown (.md)
            </button>
            <button
              type="button"
              onClick={() =>
                triggerDownload(
                  'kitabim-alintilar.json',
                  exportHighlightsAsJson(filtered),
                  'application/json'
                )
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-semibold text-sky-300"
            >
              <FileText className="h-3.5 w-3.5" />
              JSON
            </button>
            <button
              type="button"
              onClick={() =>
                triggerDownload(
                  'kitabim-alintilar.txt',
                  exportHighlightsAsText(filtered),
                  'text/plain;charset=utf-8'
                )
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-semibold text-slate-200"
            >
              TXT İndir
            </button>
            <button
              type="button"
              onClick={() => printHighlightsAsPdf(filtered)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 font-semibold text-rose-300"
            >
              <Printer className="h-3.5 w-3.5" />
              PDF Kaydet / Yazdır
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={tagFilter}
              onChange={(e) => setTagFilter(e.target.value)}
              placeholder="#etiket, not veya kelime ara..."
              className="flex-1 min-w-[180px] rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-white focus:border-amber-400 focus:outline-none"
            />
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setColorFilter('all')}
                className={`rounded-lg px-2 py-1 border ${
                  colorFilter === 'all' ? 'border-amber-400 bg-amber-500/20' : 'border-slate-700'
                }`}
              >
                Tümü
              </button>
              {(Object.keys(HIGHLIGHT_COLOR_META) as HighlightColor[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColorFilter(c)}
                  className={`h-6 w-6 rounded-full border-2 ${
                    colorFilter === c ? 'border-white scale-110' : 'border-transparent opacity-70'
                  }`}
                  style={{ backgroundColor: HIGHLIGHT_COLOR_META[c].hex }}
                  title={HIGHLIGHT_COLOR_META[c].label}
                />
              ))}
            </div>
            {bookIdFilter && (
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyCurrentBook}
                  onChange={(e) => setOnlyCurrentBook(e.target.checked)}
                  className="accent-amber-500"
                />
                <span>Sadece bu kitap</span>
              </label>
            )}
          </div>
        </div>

        {/* Highlights List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {filtered.length === 0 ? (
            <div className="text-center py-10 text-xs text-slate-400">
              Henüz altı çizili alıntı yok. Okuma ekranında herhangi bir cümleyi seçip renkli işaretleyebilirsiniz.
            </div>
          ) : (
            filtered.map((h) => {
              const meta = HIGHLIGHT_COLOR_META[h.color];
              return (
                <div
                  key={h.id}
                  className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4 space-y-2"
                  style={{ borderLeftWidth: 5, borderLeftColor: meta.hex }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                    <span>
                      <strong className="text-slate-200">{h.bookTitle}</strong> • Sayfa {h.pageIndex + 1} •{' '}
                      <code className="text-sky-300">{h.cfi}</code>
                    </span>
                    <div className="flex items-center gap-2">
                      {onJumpToPage && (
                        <button
                          type="button"
                          onClick={() => {
                            onJumpToPage(h.bookId, h.pageIndex);
                            onClose();
                          }}
                          className="text-amber-300 hover:underline"
                        >
                          Sayfaya Git
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onOpenQuoteCard(h)}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2 py-1 text-sky-300 hover:bg-slate-700"
                      >
                        <ImageIcon className="h-3 w-3" />
                        Görsel Kart
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          deleteHighlight(h.id);
                          refresh();
                        }}
                        className="rounded-lg p-1 text-rose-400 hover:bg-rose-950"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-sm font-serif italic text-white leading-relaxed">“{h.text}”</p>
                  {h.note && <p className="text-xs text-amber-200/90">📝 Not: {h.note}</p>}
                  {h.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {h.tags.map((t, i) => (
                        <span
                          key={i}
                          className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] text-sky-300"
                        >
                          {t.startsWith('#') ? t : `#${t}`}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
