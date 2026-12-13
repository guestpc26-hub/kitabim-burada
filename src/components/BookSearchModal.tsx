import React, { useMemo, useState } from 'react';
import { Book } from '../types/book';
import { getBookPage } from '../data/bookContentGenerator';
import { Search, Users, X } from 'lucide-react';

interface BookSearchModalProps {
  isOpen: boolean;
  book: Book;
  allowSlang: boolean;
  onJumpToPage: (pageIndex: number) => void;
  onClose: () => void;
}

export const BookSearchModal: React.FC<BookSearchModalProps> = ({
  isOpen,
  book,
  allowSlang,
  onJumpToPage,
  onClose
}) => {
  const [tab, setTab] = useState<'search' | 'characters'>('search');
  const [query, setQuery] = useState('');

  // Search up to first 120 pages immediately (fast & responsive)
  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q || q.length < 2) return [];
    const hits: Array<{ pageIndex: number; snippet: string }> = [];
    const limit = Math.min(book.pageCount, 240);

    for (let i = 0; i < limit; i++) {
      const p = getBookPage(book, i, allowSlang);
      const full = `${p.title || ''} ${p.content}`;
      const idx = full.toLowerCase().indexOf(q);
      if (idx >= 0) {
        const start = Math.max(0, idx - 55);
        const end = Math.min(full.length, idx + 125);
        hits.push({
          pageIndex: i,
          snippet: `...${full.slice(start, end)}...`
        });
        if (hits.length >= 30) break;
      }
    }
    return hits;
  }, [book, allowSlang, query]);

  // Character Index ("Bu karakter kimdi?")
  const characterIndex = useMemo(() => {
    const names = book.storyBible?.characters || [book.author];
    return names.map((name) => {
      const firstPages: number[] = [];
      const limit = Math.min(book.pageCount, 120);
      for (let i = 0; i < limit; i++) {
        const p = getBookPage(book, i, allowSlang);
        if (p.content.toLowerCase().includes(name.toLowerCase())) {
          firstPages.push(i);
          if (firstPages.length >= 5) break;
        }
      }
      return {
        name,
        firstPages: firstPages.length > 0 ? firstPages : [0]
      };
    });
  }, [book, allowSlang]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-3 sm:p-5">
      <div className="w-full max-w-2xl max-h-[85vh] flex flex-col rounded-3xl border border-slate-800 bg-slate-900 text-slate-100 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTab('search')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold ${
                tab === 'search' ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300'
              }`}
            >
              <Search className="h-3.5 w-3.5" />
              Tam Metin Arama
            </button>
            <button
              type="button"
              onClick={() => setTab('characters')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold ${
                tab === 'characters' ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300'
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              Karakter Dizini
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
          {tab === 'search' ? (
            <>
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Kitap içinde kelime veya cümle ara (en az 2 harf)..."
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
              />
              {query.trim().length < 2 ? (
                <p className="text-slate-400 text-center py-8">
                  Aramak istediğiniz kelimeyi yazın (ör. karakter adı, şehir, duygu).
                </p>
              ) : searchResults.length === 0 ? (
                <p className="text-slate-400 text-center py-8">Eşleşen sonuç bulunamadı.</p>
              ) : (
                <div className="space-y-2">
                  {searchResults.map((hit, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        onJumpToPage(hit.pageIndex);
                        onClose();
                      }}
                      className="w-full text-left rounded-xl border border-slate-800 bg-slate-950/80 p-3 hover:border-amber-400/60 transition"
                    >
                      <div className="font-bold text-amber-300 mb-1">Sayfa {hit.pageIndex + 1}</div>
                      <p className="text-slate-300 leading-relaxed">{hit.snippet}</p>
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="space-y-3">
              <p className="text-slate-400">
                "Bu karakter kimdi?" — İlk geçtiği sayfalara tek tıkla atlayabilirsiniz:
              </p>
              {characterIndex.map((c) => (
                <div
                  key={c.name}
                  className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3.5 flex flex-wrap items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-sm text-white">👤 {c.name}</div>
                    <div className="text-[11px] text-slate-400">
                      İlk geçtiği sayfa: {c.firstPages[0] + 1}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {c.firstPages.map((pIdx) => (
                      <button
                        key={pIdx}
                        type="button"
                        onClick={() => {
                          onJumpToPage(pIdx);
                          onClose();
                        }}
                        className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 text-amber-300 font-semibold hover:bg-amber-500/20"
                      >
                        Syf {pIdx + 1}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
