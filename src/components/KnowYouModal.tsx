import React, { useMemo, useState } from 'react';
import {
  AnalyticsStore,
  Book,
  MOOD_LABELS,
  MoodTag,
  SubGenre,
  UserProfile
} from '../types/book';
import { PUBLISHERS } from '../data/publishers';
import {
  AlgorithmSignalsStore,
  ColdStartProfile
} from '../services/algorithmSignalsService';
import { buildSmartMixPlaylists } from '../services/recommendationEngine';
import { getAllowedSubGenresForAge } from '../utils/ageAccess';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Disc3,
  Heart,
  Radio,
  Search,
  Sparkles,
  Star,
  Users,
  X
} from 'lucide-react';

interface KnowYouModalProps {
  isOpen: boolean;
  user: UserProfile;
  analytics: AnalyticsStore;
  accessibleBooks: Book[];
  signals: AlgorithmSignalsStore;
  foreignEnabled: boolean;
  onSaveColdStart: (
    coldStart: ColdStartProfile,
    alsoFavoritePubIds: string[]
  ) => void;
  onClose: () => void;
}

export const KnowYouModal: React.FC<KnowYouModalProps> = ({
  isOpen,
  user,
  analytics,
  accessibleBooks,
  signals,
  foreignEnabled,
  onSaveColdStart,
  onClose
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [authorQuery, setAuthorQuery] = useState('');
  const [selectedAuthors, setSelectedAuthors] = useState<string[]>(
    () => signals.coldStart.selectedAuthors || []
  );
  const [selectedPublishers, setSelectedPublishers] = useState<string[]>(
    () => signals.coldStart.selectedPublishers || []
  );
  const [markPubsAsFavorite, setMarkPubsAsFavorite] = useState(true);
  const [selectedGenres, setSelectedGenres] = useState<SubGenre[]>(() =>
    signals.coldStart.selectedGenres.length > 0
      ? signals.coldStart.selectedGenres
      : user.favoriteGenres
  );
  const [selectedMoods, setSelectedMoods] = useState<MoodTag[]>(() =>
    signals.coldStart.selectedMoods.length > 0
      ? signals.coldStart.selectedMoods
      : ['ilham-verici', 'duygusal']
  );

  React.useEffect(() => {
    if (isOpen) {
      setStep(1);
      setAuthorQuery('');
      setSelectedAuthors(signals.coldStart.selectedAuthors || []);
      setSelectedPublishers(signals.coldStart.selectedPublishers || []);
      setSelectedGenres(
        signals.coldStart.selectedGenres.length > 0
          ? signals.coldStart.selectedGenres
          : user.favoriteGenres
      );
      setSelectedMoods(
        signals.coldStart.selectedMoods.length > 0
          ? signals.coldStart.selectedMoods
          : ['ilham-verici', 'duygusal']
      );
    }
  }, [isOpen]);

  const authorCatalog = useMemo(() => {
    const counts = new Map<string, { count: number; sampleGenre: string; emoji: string; isOriginal: boolean }>();
    for (const b of accessibleBooks) {
      const prev = counts.get(b.author);
      if (!prev) {
        counts.set(b.author, {
          count: 1,
          sampleGenre: b.subGenre,
          emoji: b.coverEmoji,
          isOriginal: Boolean(b.isOriginalBook)
        });
      } else {
        prev.count += 1;
        if (b.isOriginalBook) prev.isOriginal = true;
      }
    }
    const list = Array.from(counts.entries())
      .map(([author, meta]) => ({ author, ...meta }))
      .sort((a, b) => Number(b.isOriginal) - Number(a.isOriginal) || b.count - a.count);

    const q = authorQuery.trim().toLowerCase();
    if (!q) return list.slice(0, 36);
    return list
      .filter((x) => x.author.toLowerCase().includes(q) || x.sampleGenre.toLowerCase().includes(q))
      .slice(0, 36);
  }, [accessibleBooks, authorQuery]);

  const visiblePublishers = useMemo(
    () => (foreignEnabled ? PUBLISHERS : PUBLISHERS.filter((p) => !p.isForeign)),
    [foreignEnabled]
  );

  const allowedGenres = useMemo(
    () =>
      getAllowedSubGenresForAge(user.ageGroup, user.adult18Unlocked).filter(
        (g) => foreignEnabled || g !== 'Yabancı Edebiyat'
      ),
    [user.ageGroup, user.adult18Unlocked, foreignEnabled]
  );

  const previewSignals: AlgorithmSignalsStore = useMemo(
    () => ({
      ...signals,
      favoritePublisherIds: markPubsAsFavorite
        ? Array.from(new Set([...signals.favoritePublisherIds, ...selectedPublishers]))
        : signals.favoritePublisherIds,
      coldStart: {
        completed: true,
        selectedAuthors,
        selectedPublishers,
        selectedGenres,
        selectedMoods
      }
    }),
    [signals, markPubsAsFavorite, selectedAuthors, selectedPublishers, selectedGenres, selectedMoods]
  );

  const previewMixes = useMemo(
    () => buildSmartMixPlaylists(accessibleBooks, user, analytics, previewSignals),
    [accessibleBooks, user, analytics, previewSignals]
  );

  if (!isOpen) return null;

  const toggleItem = <T,>(arr: T[], item: T): T[] =>
    arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item];

  const handleApply = () => {
    const profile: ColdStartProfile = {
      completed: true,
      selectedAuthors,
      selectedPublishers,
      selectedGenres,
      selectedMoods,
      updatedAt: new Date().toISOString()
    };
    onSaveColdStart(profile, markPubsAsFavorite ? selectedPublishers : []);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-3xl border border-[#282828] bg-[#121212] text-white shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header (Spotify Cold Start Style) */}
        <div
          className="px-5 py-4 border-b border-[#282828] flex items-center justify-between gap-3 shrink-0"
          style={{
            background: 'linear-gradient(135deg, rgba(29,185,84,0.32), #181818)'
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-10 w-10 rounded-full bg-[#1DB954] text-black flex items-center justify-center shrink-0 shadow-lg">
              <Sparkles className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-extrabold truncate">
                🎯 Seni Tanıyalım — Algoritmanı Başlat
              </h2>
              <p className="text-[11px] text-[#b3b3b3] truncate">
                Adım {step}/3 • Zevkini haritalandır, Günlük Karışım &amp; Haftalık Keşif listelerini anında kur!
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-[#282828] p-2 text-white hover:bg-[#3e3e3e]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* 3-Benefit Info Pills */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
            <div
              className={`rounded-xl border p-2.5 ${
                step === 1 ? 'border-[#1DB954] bg-[#1DB954]/15' : 'border-[#282828] bg-[#181818]'
              }`}
            >
              <div className="font-bold text-[#1DB954] flex items-center gap-1">
                <Users className="h-3.5 w-3.5" /> 1. Cold Start Haritası
              </div>
              <p className="text-[#b3b3b3] mt-0.5">
                Geçmişin yokken seçtiğin yazar &amp; sanatçılarla zevk haritan çizilir.
              </p>
            </div>
            <div
              className={`rounded-xl border p-2.5 ${
                step === 2 ? 'border-[#1DB954] bg-[#1DB954]/15' : 'border-[#282828] bg-[#181818]'
              }`}
            >
              <div className="font-bold text-[#1DB954] flex items-center gap-1">
                <Radio className="h-3.5 w-3.5" /> 2. İlk Karışım &amp; Radyo
              </div>
              <p className="text-[#b3b3b3] mt-0.5">
                Günlük Karışım, Haftalık Keşif ve yayıncı radyoları hemen oluşturulur.
              </p>
            </div>
            <div
              className={`rounded-xl border p-2.5 ${
                step === 3 ? 'border-[#1DB954] bg-[#1DB954]/15' : 'border-[#282828] bg-[#181818]'
              }`}
            >
              <div className="font-bold text-[#1DB954] flex items-center gap-1">
                <Disc3 className="h-3.5 w-3.5" /> 3. Ana Sayfa Özelleştirme
              </div>
              <p className="text-[#b3b3b3] mt-0.5">
                Rastgele popülerler yerine tam ilgi alanına uygun eserler öne çıkar.
              </p>
            </div>
          </div>

          {/* STEP 1: AUTHORS */}
          {step === 1 && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-extrabold">
                    Sevdiğin Yazarları &amp; Anlatıcıları Seç ({selectedAuthors.length} seçili)
                  </h3>
                  <p className="text-xs text-[#b3b3b3]">
                    En az 2–3 yazar seçersen algoritma okuma zevkini çok daha isabetli çıkarır.
                  </p>
                </div>
              </div>

              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#b3b3b3]" />
                <input
                  type="text"
                  value={authorQuery}
                  onChange={(e) => setAuthorQuery(e.target.value)}
                  placeholder="Yazar veya tür ara... (Örn: Sabahattin Ali, Tolkien, Tanpınar)"
                  className="w-full rounded-xl border border-[#333] bg-[#181818] pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white outline-none focus:border-[#1DB954]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 max-h-72 overflow-y-auto pr-1">
                {authorCatalog.map((item) => {
                  const active = selectedAuthors.includes(item.author);
                  return (
                    <button
                      key={item.author}
                      type="button"
                      onClick={() => setSelectedAuthors((prev) => toggleItem(prev, item.author))}
                      className={`rounded-2xl border p-3 text-left flex items-center gap-2.5 transition ${
                        active
                          ? 'border-[#1DB954] bg-[#1DB954]/20 shadow'
                          : 'border-[#282828] bg-[#181818] hover:border-[#444]'
                      }`}
                    >
                      <span className="h-9 w-9 rounded-full bg-black/50 flex items-center justify-center text-lg shrink-0">
                        {item.emoji}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold truncate flex items-center gap-1">
                          <span className="truncate">{item.author}</span>
                          {active && <Check className="h-3.5 w-3.5 text-[#1DB954] shrink-0" />}
                        </div>
                        <div className="text-[10px] text-[#b3b3b3] truncate">
                          {item.sampleGenre} • {item.count} eser
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 2: PUBLISHERS & FAVORITES */}
          {step === 2 && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-extrabold">
                    Hangi Yayıncıları Takip Etmek İstersin? ({selectedPublishers.length} seçili)
                  </h3>
                  <p className="text-xs text-[#b3b3b3]">
                    Seçtiklerin “Takip Edilenler (Kronolojik)” akışına ve radyona eklenir.
                  </p>
                </div>
                <label className="inline-flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-bold text-amber-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={markPubsAsFavorite}
                    onChange={(e) => setMarkPubsAsFavorite(e.target.checked)}
                  />
                  <Star className="h-3.5 w-3.5 text-amber-400" />
                  Favorilere (En Üste) Ekle
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto pr-1">
                {visiblePublishers.map((pub) => {
                  const active = selectedPublishers.includes(pub.id);
                  return (
                    <button
                      key={pub.id}
                      type="button"
                      onClick={() => setSelectedPublishers((prev) => toggleItem(prev, pub.id))}
                      className={`rounded-2xl border p-3 text-left flex items-center gap-3 transition ${
                        active
                          ? 'border-[#1DB954] bg-[#1DB954]/20'
                          : 'border-[#282828] bg-[#181818] hover:border-[#444]'
                      }`}
                    >
                      <div
                        className="p-[1.5px] rounded-full shrink-0"
                        style={{ background: `linear-gradient(45deg, ${pub.palette[0]}, ${pub.palette[1]})` }}
                      >
                        <div className="h-10 w-10 rounded-full bg-slate-950 flex items-center justify-center text-lg">
                          {pub.avatarEmoji}
                        </div>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold truncate flex items-center gap-1">
                          <span className="truncate">{pub.name}</span>
                          {active && <Check className="h-3.5 w-3.5 text-[#1DB954] shrink-0" />}
                        </div>
                        <div className="text-[10px] text-[#b3b3b3] truncate">{pub.specialty}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 3: GENRES, MOODS & LIVE MIX PREVIEW */}
          {step === 3 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-xs font-bold text-[#b3b3b3] uppercase tracking-wider mb-2">
                  Tür Tercihlerin ({selectedGenres.length} seçili)
                </h3>
                <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1">
                  {allowedGenres.map((g) => {
                    const active = selectedGenres.includes(g);
                    return (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setSelectedGenres((prev) => toggleItem(prev, g))}
                        className={`rounded-full px-3 py-1 text-xs font-semibold border transition ${
                          active
                            ? 'bg-[#1DB954] text-black border-[#1DB954]'
                            : 'bg-[#181818] text-white border-[#333] hover:border-[#555]'
                        }`}
                      >
                        {g}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold text-[#b3b3b3] uppercase tracking-wider mb-2">
                  Ruh Hali &amp; Duygu ({selectedMoods.length} seçili)
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {(Object.keys(MOOD_LABELS) as MoodTag[]).map((m) => {
                    const active = selectedMoods.includes(m);
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setSelectedMoods((prev) => toggleItem(prev, m))}
                        className={`rounded-full px-3 py-1 text-xs font-semibold border transition ${
                          active
                            ? 'bg-pink-500 text-white border-pink-400'
                            : 'bg-[#181818] text-white border-[#333] hover:border-[#555]'
                        }`}
                      >
                        {MOOD_LABELS[m].emoji} {MOOD_LABELS[m].label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl border border-[#282828] bg-[#181818] p-3.5 space-y-2.5">
                <div className="text-xs font-extrabold text-[#1DB954] flex items-center gap-1.5">
                  <Heart className="h-3.5 w-3.5" /> Hazırlanacak İlk Listelerin (Canlı Önizleme)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {previewMixes.map((mix) => (
                    <div
                      key={mix.id}
                      className="rounded-xl border border-white/10 p-2.5 flex items-center gap-2.5"
                      style={{
                        background: `linear-gradient(135deg, ${mix.gradient[0]}33, #121212)`
                      }}
                    >
                      <span className="h-9 w-9 rounded-lg bg-black/50 flex items-center justify-center text-lg shrink-0">
                        {mix.emoji}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">{mix.title}</div>
                        <div className="text-[10px] text-[#b3b3b3] truncate">
                          {mix.books.length} eser • {mix.books[0]?.title || mix.badge}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-[#282828] bg-[#181818] flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={() => (step > 1 ? setStep((s) => (s - 1) as 1 | 2 | 3) : onClose())}
            className="inline-flex items-center gap-1 rounded-full border border-[#3e3e3e] px-4 py-2 text-xs font-bold text-white hover:bg-white/10"
          >
            <ChevronLeft className="h-4 w-4" />
            {step > 1 ? 'Geri' : 'Vazgeç'}
          </button>

          {step < 3 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s + 1) as 1 | 2 | 3)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1DB954] px-6 py-2 text-xs sm:text-sm font-extrabold text-black hover:bg-[#1ed760] transition"
            >
              Devam Et
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleApply}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1DB954] px-6 py-2 text-xs sm:text-sm font-extrabold text-black hover:bg-[#1ed760] shadow-lg transition"
            >
              <Sparkles className="h-4 w-4" />
              Algoritmayı Başlat &amp; Listeleri Oluştur
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
