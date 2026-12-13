import React, { useMemo, useState } from 'react';
import { Book } from '../types/book';
import { PUBLISHERS, PublisherAccount } from '../data/publishers';
import { BookCoverArt } from './BookCoverArt';
import { BookOpen, Building2, Check, Search, ShieldBan, Star, UserCheck, UserPlus, VolumeX, X } from 'lucide-react';

interface PublisherProfileModalProps {
  isOpen: boolean;
  initialPublisherId: string | null;
  accessibleBooks: Book[];
  followedIds: string[];
  favoriteIds?: string[];
  mutedIds?: string[];
  blockedIds?: string[];
  showForeignPublishers?: boolean;
  onToggleFollow: (publisherId: string) => void;
  onToggleFavorite?: (publisherId: string) => void;
  onToggleMute?: (publisherId: string) => void;
  onToggleBlock?: (publisherId: string) => void;
  onSelectBook: (book: Book) => void;
  onClose: () => void;
}

export const PublisherProfileModal: React.FC<PublisherProfileModalProps> = ({
  isOpen,
  initialPublisherId,
  accessibleBooks,
  followedIds,
  favoriteIds = [],
  mutedIds = [],
  blockedIds = [],
  showForeignPublishers = false,
  onToggleFollow,
  onToggleFavorite,
  onToggleMute,
  onToggleBlock,
  onSelectBook,
  onClose
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(initialPublisherId);
  const [query, setQuery] = useState('');
  const [directoryQuery, setDirectoryQuery] = useState('');
  const [pubFilter, setPubFilter] = useState<'all' | 'official' | 'indie'>('all');
  const [visiblePubLimit, setVisiblePubLimit] = useState(60);

  React.useEffect(() => {
    setSelectedId(initialPublisherId);
    setQuery('');
    setDirectoryQuery('');
    setVisiblePubLimit(60);
  }, [initialPublisherId, isOpen]);

  const visiblePublishers = useMemo(
    () =>
      (showForeignPublishers ? PUBLISHERS : PUBLISHERS.filter((p) => !p.isForeign)).sort(
        (a, b) => a.popularityRank - b.popularityRank
      ),
    [showForeignPublishers]
  );

  const filteredDirectory = useMemo(() => {
    const q = directoryQuery.trim().toLowerCase();
    return visiblePublishers.filter((p) => {
      if (pubFilter === 'official' && !p.isOfficial) return false;
      if (pubFilter === 'indie' && p.isOfficial) return false;
      if (!q) return true;
      return `${p.name} ${p.handle} ${p.specialty} ${p.country || ''} ${p.bio}`.toLowerCase().includes(q);
    });
  }, [visiblePublishers, pubFilter, directoryQuery]);

  const activePublisher: PublisherAccount | null = useMemo(
    () => (selectedId ? visiblePublishers.find((p) => p.id === selectedId) || null : null),
    [selectedId, visiblePublishers]
  );

  const publisherBookCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const b of accessibleBooks) {
      if (b.publisherId) {
        map[b.publisherId] = (map[b.publisherId] || 0) + 1;
      }
    }
    return map;
  }, [accessibleBooks]);

  const publisherBooks = useMemo(() => {
    if (!activePublisher) return [];
    const q = query.trim().toLowerCase();
    return accessibleBooks.filter((b) => {
      if (b.publisherId !== activePublisher.id) return false;
      if (!q) return true;
      return `${b.title} ${b.author} ${b.subGenre}`.toLowerCase().includes(q);
    });
  }, [activePublisher, accessibleBooks, query]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-2 sm:p-5"
      onClick={onClose}
    >
      <div
        className="kb-surface border w-full max-w-4xl max-h-[90vh] flex flex-col rounded-2xl overflow-hidden shadow-2xl"
        style={{ borderColor: 'var(--kb-border)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div
          className="px-4 sm:px-5 py-3.5 border-b flex items-center justify-between gap-3 shrink-0"
          style={{ borderColor: 'var(--kb-border)' }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <Building2 className="h-5 w-5 text-sky-400 shrink-0" />
            <h2 className="text-sm sm:text-base font-bold truncate">
              {activePublisher
                ? activePublisher.name
                : `Tüm Yayın & Yayıncı Hesapları (${visiblePublishers.length})`}
            </h2>
            {activePublisher && (
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className="ml-2 rounded-lg border px-2 py-0.5 text-[11px] font-semibold kb-muted hover:opacity-100"
                style={{ borderColor: 'var(--kb-border)' }}
              >
                Tüm Yayıncılar ({visiblePublishers.length})
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="kb-surface-2 rounded-xl border p-1.5 hover:opacity-80"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
          {!activePublisher ? (
            /* Directory of 200+ Publisher Accounts with Top Search Bar & Popularity Ranking */
            <div className="space-y-4">
              {/* Top Search Bar + Filter Chips */}
              <div className="sticky top-0 z-20 kb-surface pb-3 pt-1 border-b space-y-2.5" style={{ borderColor: 'var(--kb-border)' }}>
                <div className="relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 kb-muted" />
                  <input
                    type="text"
                    value={directoryQuery}
                    onChange={(e) => {
                      setDirectoryQuery(e.target.value);
                      setVisiblePubLimit(60);
                    }}
                    placeholder="Yayın veya yayınevi ara... (Örn: İş Bankası, Can, Doğan, Everest, Ketebe, Akademi...)"
                    className="kb-surface-2 w-full rounded-xl border pl-10 pr-4 py-2.5 text-xs sm:text-sm outline-none focus:border-sky-400"
                    style={{ color: 'var(--kb-text)' }}
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {[
                      { id: 'all', label: `Tümü (${visiblePublishers.length})` },
                      {
                        id: 'official',
                        label: `✓ Resmî Yayıncılar (${visiblePublishers.filter((p) => p.isOfficial).length})`
                      },
                      {
                        id: 'indie',
                        label: `📚 Diğer Yayınlar (${visiblePublishers.filter((p) => !p.isOfficial).length})`
                      }
                    ].map((chip) => (
                      <button
                        key={chip.id}
                        type="button"
                        onClick={() => {
                          setPubFilter(chip.id as 'all' | 'official' | 'indie');
                          setVisiblePubLimit(60);
                        }}
                        className={`rounded-full px-3 py-1 font-bold border transition ${
                          pubFilter === chip.id
                            ? 'kb-accent-btn border-transparent'
                            : 'kb-surface-2 hover:opacity-90'
                        }`}
                      >
                        {chip.label}
                      </button>
                    ))}
                  </div>
                  <span className="text-[11px] kb-muted">
                    En bilinenden az bilinene sıralı • {filteredDirectory.length} sonuç
                  </span>
                </div>
              </div>

              {filteredDirectory.length === 0 ? (
                <div className="kb-surface-2 border rounded-2xl p-8 text-center text-xs kb-muted">
                  Aramanıza uygun yayın veya yayınevi bulunamadı.
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {filteredDirectory.slice(0, visiblePubLimit).map((pub) => {
                      const isFollowed = followedIds.includes(pub.id);
                      const count = publisherBookCounts[pub.id] || 0;
                      return (
                        <div
                          key={pub.id}
                          className="kb-surface-2 border rounded-2xl p-4 flex flex-col justify-between gap-3 hover:border-sky-400/50 transition"
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedId(pub.id)}
                            className="text-left space-y-2"
                          >
                            <div className="flex items-center gap-3">
                              <div
                                className="p-[2px] rounded-full shrink-0"
                                style={{ background: `linear-gradient(45deg, ${pub.palette[0]}, ${pub.palette[1]})` }}
                              >
                                <div className="h-12 w-12 rounded-full bg-slate-950 flex items-center justify-center text-2xl">
                                  {pub.avatarEmoji}
                                </div>
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1 font-bold text-xs sm:text-sm truncate">
                                  <span className="rounded bg-white/10 px-1 py-0.5 text-[9px] font-mono text-amber-300 shrink-0">
                                    #{pub.popularityRank}
                                  </span>
                                  <span className="truncate">{pub.name}</span>
                                  {pub.verified && (
                                    <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#1877F2] text-white text-[9px] font-black">
                                      <Check className="h-2.5 w-2.5" />
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11px] kb-muted truncate">
                                  @{pub.handle} • {count} kitap • {pub.followerLabel}
                                </div>
                              </div>
                            </div>
                            <p className="text-[11px] kb-muted line-clamp-2">{pub.bio}</p>
                          </button>

                          <div className="flex items-center justify-between gap-2 pt-2 border-t" style={{ borderColor: 'var(--kb-border)' }}>
                            <button
                              type="button"
                              onClick={() => setSelectedId(pub.id)}
                              className="text-xs font-bold hover:underline"
                              style={{ color: 'var(--kb-accent)' }}
                            >
                              Kitapları Gör ({count}) →
                            </button>
                            <button
                              type="button"
                              onClick={() => onToggleFollow(pub.id)}
                              className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-[11px] font-bold transition ${
                                isFollowed
                                  ? 'border border-white/20 bg-white/10 text-white'
                                  : 'bg-[#0095F6] text-white hover:bg-[#1877F2]'
                              }`}
                            >
                              {isFollowed ? <UserCheck className="h-3.5 w-3.5" /> : <UserPlus className="h-3.5 w-3.5" />}
                              <span>{isFollowed ? 'Takip Ediliyor' : 'Takip Et'}</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {visiblePubLimit < filteredDirectory.length && (
                    <div className="flex justify-center pt-2">
                      <button
                        type="button"
                        onClick={() => setVisiblePubLimit((n) => n + 60)}
                        className="kb-accent-btn rounded-xl px-5 py-2.5 text-xs font-bold shadow"
                      >
                        Daha Fazla Yayıncı Göster ({filteredDirectory.length - visiblePubLimit} tane daha var)
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          ) : (
            /* Single Instagram-Style Publisher Profile Page */
            <>
              <div
                className="rounded-2xl border p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                style={{
                  borderColor: 'var(--kb-border)',
                  background: `linear-gradient(135deg, ${activePublisher.palette[0]}28, transparent)`
                }}
              >
                <div className="flex items-start gap-4">
                  <div
                    className="p-[3px] rounded-full shrink-0 shadow-lg"
                    style={{
                      background: `linear-gradient(45deg, ${activePublisher.palette[0]}, ${activePublisher.palette[1]})`
                    }}
                  >
                    <div className="h-16 w-16 sm:h-20 sm:w-20 rounded-full bg-slate-950 flex items-center justify-center text-3xl sm:text-4xl">
                      {activePublisher.avatarEmoji}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h3 className="text-base sm:text-xl font-extrabold">{activePublisher.name}</h3>
                      {activePublisher.verified && (
                        <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#1877F2] text-white text-[10px]">
                          <Check className="h-3 w-3" />
                        </span>
                      )}
                      <span className="text-xs kb-muted">@{activePublisher.handle}</span>
                    </div>
                    <p className="text-xs text-sky-300 font-semibold">{activePublisher.specialty}</p>
                    <p className="text-xs kb-muted max-w-xl leading-relaxed">{activePublisher.bio}</p>
                    <div className="flex flex-wrap items-center gap-4 pt-1 text-xs">
                      <span>
                        <strong>{publisherBookCounts[activePublisher.id] || 0}</strong>{' '}
                        <span className="kb-muted">Kitap</span>
                      </span>
                      <span>
                        <strong>{activePublisher.followerLabel}</strong>{' '}
                        <span className="kb-muted">Takipçi</span>
                      </span>
                      <span>
                        <strong>{activePublisher.foundedYear}</strong>{' '}
                        <span className="kb-muted">Kuruluş</span>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleFollow(activePublisher.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition shadow ${
                      followedIds.includes(activePublisher.id)
                        ? 'border border-white/25 bg-white/10 text-white'
                        : 'bg-[#0095F6] text-white hover:bg-[#1877F2]'
                    }`}
                  >
                    {followedIds.includes(activePublisher.id) ? (
                      <>
                        <UserCheck className="h-4 w-4" /> Takip Ediliyor
                      </>
                    ) : (
                      <>
                        <UserPlus className="h-4 w-4" /> Takip Et
                      </>
                    )}
                  </button>

                  {onToggleFavorite && (
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(activePublisher.id)}
                      className={`inline-flex items-center gap-1 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                        favoriteIds.includes(activePublisher.id)
                          ? 'border-amber-400 bg-amber-500/20 text-amber-300'
                          : 'kb-surface-2 hover:opacity-90'
                      }`}
                      title="Favoriler / Yakın Arkadaşlar listesine ekle"
                    >
                      <Star className={`h-3.5 w-3.5 ${favoriteIds.includes(activePublisher.id) ? 'fill-amber-400' : ''}`} />
                      {favoriteIds.includes(activePublisher.id) ? 'Favori' : 'Favorile'}
                    </button>
                  )}

                  {onToggleMute && (
                    <button
                      type="button"
                      onClick={() => onToggleMute(activePublisher.id)}
                      className={`inline-flex items-center gap-1 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                        mutedIds.includes(activePublisher.id)
                          ? 'border-sky-400 bg-sky-500/20 text-sky-300'
                          : 'kb-surface-2 hover:opacity-90'
                      }`}
                      title="Takipten çıkmadan gönderilerini akışta gizle"
                    >
                      <VolumeX className="h-3.5 w-3.5" />
                      {mutedIds.includes(activePublisher.id) ? 'Sessizde' : 'Sessize Al'}
                    </button>
                  )}

                  {onToggleBlock && (
                    <button
                      type="button"
                      onClick={() => onToggleBlock(activePublisher.id)}
                      className={`inline-flex items-center gap-1 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                        blockedIds.includes(activePublisher.id)
                          ? 'border-rose-500 bg-rose-500/25 text-rose-300'
                          : 'kb-surface-2 hover:text-rose-300'
                      }`}
                      title="Hesabı engelle ve akıştan tamamen gizle"
                    >
                      <ShieldBan className="h-3.5 w-3.5" />
                      {blockedIds.includes(activePublisher.id) ? 'Engelli' : 'Engelle'}
                    </button>
                  )}
                </div>
              </div>

              {/* Search inside publisher catalog */}
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 kb-muted" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={`${activePublisher.name} kitapları içinde ara...`}
                  className="kb-surface-2 w-full rounded-xl border pl-10 pr-4 py-2 text-xs sm:text-sm outline-none"
                  style={{ color: 'var(--kb-text)' }}
                />
              </div>

              {publisherBooks.length === 0 ? (
                <div className="kb-surface-2 border rounded-2xl p-8 text-center text-xs kb-muted">
                  Bu yayıncıya ait yaş grubunuza veya aramanıza uygun kitap bulunamadı.
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
                  {publisherBooks.slice(0, 60).map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => {
                        onSelectBook(b);
                        onClose();
                      }}
                      className="kb-surface-2 border rounded-2xl overflow-hidden text-left hover:-translate-y-0.5 hover:border-amber-400/60 transition flex flex-col"
                    >
                      <BookCoverArt book={b} variant="card" className="h-44 w-full" />
                      <div className="p-2.5 space-y-1 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-1">
                            <p className="text-xs font-bold line-clamp-2 flex-1">{b.title}</p>
                            {b.isOriginalBook && (
                              <span className="shrink-0 rounded bg-emerald-500/20 px-1 py-0.5 text-[9px] font-bold text-emerald-300">
                                ✅ Orijinal
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] kb-muted truncate mt-0.5">{b.author}</p>
                        </div>
                        <div className="flex items-center justify-between text-[10px] pt-1 border-t" style={{ borderColor: 'var(--kb-border)' }}>
                          <span className="kb-muted">{b.pageCount} syf</span>
                          <span className="inline-flex items-center gap-1 font-bold" style={{ color: 'var(--kb-accent)' }}>
                            <BookOpen className="h-3 w-3" /> Aç
                          </span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
