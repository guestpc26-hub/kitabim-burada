import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Book, SubGenre, UserProfile } from '../types/book';
import { ALL_BOOKS } from '../data/catalogBuilder';
import { buildReelsFeed, EducationalSlide, ReelItem } from '../data/reelsData';
import { BUILTIN_VOICES, ttsManager } from '../services/ttsService';
import { BookCoverArt } from './BookCoverArt';
import {
  Bookmark,
  BookOpen,
  Building2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clapperboard,
  FileText,
  Globe2,
  GraduationCap,
  Heart,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Volume2,
  VolumeX,
  X
} from 'lucide-react';

function formatReelClock(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

const EduSlideInfographic: React.FC<{ slide: EducationalSlide }> = ({ slide }) => {
  const items = slide.visualItems.slice(0, 4);

  if (slide.visualType === 'shield') {
    return (
      <div className="rounded-2xl border border-emerald-400/30 bg-black/45 p-3 backdrop-blur-md space-y-2">
        <div className="flex items-center justify-between text-[10px] font-bold text-emerald-300">
          <span className="inline-flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5" />
            {slide.visualTitle}
          </span>
          <span>{slide.emoji}</span>
        </div>
        <div className="grid grid-cols-1 gap-1.5">
          {items.map((it, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between rounded-xl bg-white/10 px-2.5 py-1.5 text-[11px]"
            >
              <span className="font-semibold text-white truncate">{it.label}</span>
              {it.badge && (
                <span className="shrink-0 rounded-md bg-emerald-400/20 border border-emerald-400/40 px-1.5 py-0.5 text-[9px] font-extrabold text-emerald-200">
                  {it.badge}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (slide.visualType === 'data-bars') {
    const widths = ['92%', '74%', '38%', '24%'];
    return (
      <div className="rounded-2xl border border-sky-400/30 bg-black/45 p-3 backdrop-blur-md space-y-2">
        <div className="flex items-center justify-between text-[10px] font-bold text-sky-300">
          <span>📊 {slide.visualTitle}</span>
          <span>{slide.emoji}</span>
        </div>
        <div className="space-y-1.5">
          {items.map((it, idx) => (
            <div key={idx} className="space-y-0.5 text-[10px]">
              <div className="flex items-center justify-between text-white/90 font-semibold">
                <span className="truncate">{it.label}</span>
                <span className="text-sky-300 font-bold shrink-0">{it.value}</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-400"
                  style={{ width: widths[idx % widths.length] }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (slide.visualType === 'pyramid') {
    const rowWidths = ['w-[68%]', 'w-[84%]', 'w-full'];
    return (
      <div className="rounded-2xl border border-amber-400/30 bg-black/45 p-3 backdrop-blur-md space-y-2">
        <div className="flex items-center justify-between text-[10px] font-bold text-amber-300">
          <span>🔺 {slide.visualTitle}</span>
          <span>{slide.emoji}</span>
        </div>
        <div className="flex flex-col items-center gap-1.5">
          {items.slice(0, 3).map((it, idx) => (
            <div
              key={idx}
              className={`${rowWidths[idx] || 'w-full'} rounded-xl border border-amber-300/30 bg-amber-500/15 px-2.5 py-1.5 flex items-center justify-between gap-2 text-[10px]`}
            >
              <span className="font-bold text-white truncate">{it.label}</span>
              {it.badge && (
                <span className="shrink-0 text-[9px] font-extrabold text-amber-200">{it.badge}</span>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (slide.visualType === 'diagram-cycle') {
    return (
      <div className="rounded-2xl border border-violet-400/30 bg-black/45 p-3 backdrop-blur-md space-y-2">
        <div className="flex items-center justify-between text-[10px] font-bold text-violet-300">
          <span>🔁 {slide.visualTitle}</span>
          <span>{slide.emoji}</span>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {items.map((it, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-violet-400/25 bg-violet-500/15 p-2 flex items-center justify-between gap-1 text-[10px]"
            >
              <span className="font-semibold text-white truncate">{it.label}</span>
              {it.badge && (
                <span className="shrink-0 rounded bg-black/40 px-1.5 py-0.5 text-[9px] font-bold text-violet-200">
                  {it.badge}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 'steps-flow' & 'checklist'
  return (
    <div className="rounded-2xl border border-white/20 bg-black/45 p-3 backdrop-blur-md space-y-2">
      <div className="flex items-center justify-between text-[10px] font-bold text-amber-300">
        <span>{slide.visualType === 'checklist' ? '☑️' : '🧭'} {slide.visualTitle}</span>
        <span>{slide.emoji}</span>
      </div>
      <div className="grid grid-cols-2 gap-1.5">
        {items.map((it, idx) => (
          <div
            key={idx}
            className="rounded-xl border border-white/15 bg-white/10 px-2.5 py-1.5 flex items-center justify-between gap-1.5 text-[10px]"
          >
            <span className="font-semibold text-white truncate">{it.label}</span>
            {(it.badge || it.value) && (
              <span className="shrink-0 rounded bg-white/15 px-1.5 py-0.5 text-[9px] font-extrabold text-amber-200">
                {it.badge || it.value}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

interface ReelsModalProps {
  isOpen: boolean;
  initialFilter?: 'all' | ReelItem['filterGroup'];
  user: UserProfile;
  foreignEnabled: boolean;
  likedBookIds: string[];
  savedBookIds: string[];
  onToggleLike: (bookId: string) => void;
  onToggleSave: (bookId: string) => void;
  onReelWatched?: (payload: {
    reelId: string;
    bookId?: string;
    subGenre?: SubGenre;
    watchedSec: number;
    completed: boolean;
  }) => void;
  onBookInterestFeedback?: (book: Book, interested: boolean) => void;
  onOpenPublisher: (publisherId: string) => void;
  onEnableForeignContent?: () => void;
  onSelectBook: (book: Book) => void;
  onClose: () => void;
}

export const ReelsModal: React.FC<ReelsModalProps> = ({
  isOpen,
  initialFilter = 'all',
  user,
  foreignEnabled,
  likedBookIds,
  savedBookIds,
  onToggleLike,
  onToggleSave,
  onReelWatched,
  onBookInterestFeedback,
  onOpenPublisher,
  onEnableForeignContent,
  onSelectBook,
  onClose
}) => {
  const [groupFilter, setGroupFilter] = useState<'all' | ReelItem['filterGroup']>(initialFilter);
  const [showWrittenGuide, setShowWrittenGuide] = useState(false);

  const allReels = useMemo(() => buildReelsFeed(ALL_BOOKS), []);
  const visibleReels = useMemo(() => {
    const ageFiltered =
      user.ageGroup === '0-5' || user.ageGroup === '5-10'
        ? allReels.filter((r) => r.kind === 'app-intro' || r.ageSafeForKids)
        : allReels;
    if (groupFilter === 'all') return ageFiltered;
    return ageFiltered.filter((r) => r.filterGroup === groupFilter);
  }, [allReels, user.ageGroup, groupFilter]);

  const [index, setIndex] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const touchStartYRef = useRef<number | null>(null);

  const safeIndex = visibleReels.length > 0 ? index % visibleReels.length : 0;
  const currentReel: ReelItem | undefined = visibleReels[safeIndex] || visibleReels[0];
  const currentElapsedSec = elapsedMs / 1000;
  const activeEduSlide =
    currentReel?.kind === 'education-video' && currentReel.eduSlides?.length
      ? currentReel.eduSlides.find(
          (sl) => currentElapsedSec >= sl.startSec && currentElapsedSec < sl.endSec
        ) || currentReel.eduSlides[currentReel.eduSlides.length - 1]
      : undefined;

  useEffect(() => {
    if (!isOpen) {
      ttsManager.stop().catch(() => {});
      return;
    }
    setGroupFilter(initialFilter || 'all');
    setIndex(0);
    setElapsedMs(0);
    setIsPlaying(true);
    setShowWrittenGuide(false);
  }, [isOpen, initialFilter]);

  // Reset elapsed & guide sheet when switching reel
  useEffect(() => {
    setElapsedMs(0);
    setShowWrittenGuide(false);
  }, [index]);

  // Voice narration per reel or per educational video slide
  useEffect(() => {
    if (!isOpen || !currentReel) return;
    if (isMuted || !isPlaying || showWrittenGuide) {
      ttsManager.stop().catch(() => {});
      return;
    }

    const japaneseVoice =
      BUILTIN_VOICES.find((v) => v.id === 'v-16-japon-sesi') || BUILTIN_VOICES[0];
    const narratorVoice =
      currentReel.narrationLang === 'ja' ? japaneseVoice : BUILTIN_VOICES[0];
    const spokenScript =
      currentReel.kind === 'education-video' && activeEduSlide
        ? `${activeEduSlide.headline}. ${activeEduSlide.narration}`
        : currentReel.narrationText;

    if (currentReel.narrationLang === 'ja' && japaneseVoice.sampleAudioUrl) {
      ttsManager.speak(spokenScript, 'ja', japaneseVoice, 1.0).catch(() => {});
    } else {
      ttsManager
        .speak(spokenScript, currentReel.narrationLang, narratorVoice, 1.02)
        .catch(() => {});
    }

    return () => {
      ttsManager.stop().catch(() => {});
    };
  }, [
    isOpen,
    currentReel?.id,
    activeEduSlide?.stepNumber,
    isMuted,
    isPlaying,
    showWrittenGuide
  ]);

  // Exact countdown timer (30s for App Intro, 5s for each Book Preview)
  useEffect(() => {
    if (!isOpen || !isPlaying || !currentReel) return;
    const totalMs = currentReel.durationSec * 1000;
    const stepMs = 100;

    const timer = window.setInterval(() => {
      setElapsedMs((prev) => {
        const next = prev + stepMs;
        if (next >= totalMs) {
          onReelWatched?.({
            reelId: currentReel.id,
            bookId: currentReel.bookId,
            subGenre: currentReel.book?.subGenre,
            watchedSec: currentReel.durationSec,
            completed: true
          });
          setIndex((curIdx) => (curIdx + 1) % visibleReels.length);
          return 0;
        }
        return next;
      });
    }, stepMs);

    return () => window.clearInterval(timer);
  }, [isOpen, isPlaying, currentReel?.id, currentReel?.durationSec, visibleReels.length, onReelWatched]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        setIndex((i) => (i + 1) % visibleReels.length);
      }
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        setIndex((i) => (i - 1 + visibleReels.length) % visibleReels.length);
      }
      if (e.key === ' ') {
        e.preventDefault();
        setIsPlaying((p) => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, visibleReels.length, onClose]);

  if (!isOpen || !currentReel) return null;

  const elapsedSec = elapsedMs / 1000;
  const pct = Math.min(100, (elapsedMs / (currentReel.durationSec * 1000)) * 100);
  const currentSecDisplay = Math.min(currentReel.durationSec, Math.floor(elapsedSec));

  // Sliding window of up to 14 progress bars so 70 Reels look crisp and readable
  const windowSize = Math.min(14, visibleReels.length);
  const windowStart = Math.max(
    0,
    Math.min(safeIndex - Math.floor(windowSize / 2), visibleReels.length - windowSize)
  );
  const windowedReels = visibleReels.slice(windowStart, windowStart + windowSize);

  const activeIntroScene =
    currentReel.scenes?.find(
      (sc) => elapsedSec >= sc.startSec && elapsedSec < sc.endSec
    ) || currentReel.scenes?.[currentReel.scenes.length - 1];

  const book = currentReel.book;
  const isLiked = Boolean(book && likedBookIds.includes(book.id));
  const isSaved = Boolean(book && savedBookIds.includes(book.id));

  const handleOpenBookFromReel = () => {
    if (!book) return;
    ttsManager.stop().catch(() => {});
    if (currentReel.isForeignReel && !foreignEnabled) {
      onEnableForeignContent?.();
    }
    onSelectBook(book);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-md p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[430px] h-[90vh] max-h-[820px] rounded-3xl overflow-hidden border border-white/15 bg-slate-950 shadow-2xl flex flex-col justify-between text-white"
        style={{
          background: `linear-gradient(155deg, ${currentReel.gradient[0]}dd, #09090b 65%, ${currentReel.gradient[1]}aa)`
        }}
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => {
          touchStartYRef.current = e.touches[0]?.clientY ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchStartYRef.current === null) return;
          const endY = e.changedTouches[0]?.clientY ?? touchStartYRef.current;
          const dy = touchStartYRef.current - endY;
          if (dy > 45) setIndex((i) => (i + 1) % visibleReels.length);
          if (dy < -45) setIndex((i) => (i - 1 + visibleReels.length) % visibleReels.length);
          touchStartYRef.current = null;
        }}
      >
          {/* Optional atmospheric backdrop for Educational Video Reels */}
          {currentReel.kind === 'education-video' && currentReel.coverArtUrl && (
            <img
              src={currentReel.coverArtUrl}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
            />
          )}

          {/* Top Segmented Reels Progress Bars + Quick Category Chips + Header */}
        <div className="relative z-20 p-3.5 space-y-2 bg-gradient-to-b from-black/85 via-black/45 to-transparent">
          <div className="flex items-center gap-1">
            {windowedReels.map((r, offsetIdx) => {
              const absIdx = windowStart + offsetIdx;
              const barPct = absIdx < safeIndex ? 100 : absIdx === safeIndex ? pct : 0;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setIndex(absIdx)}
                  aria-label={r.title}
                  className="h-1 flex-1 rounded-full bg-white/25 overflow-hidden"
                >
                  <div
                    className="h-full bg-white transition-all duration-100"
                    style={{ width: `${barPct}%` }}
                  />
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1 overflow-x-auto pb-0.5 text-[10px]">
            {[
              { id: 'all', label: `Tümü (${visibleReels.length || allReels.length})` },
              { id: 'egitim-video', label: '🎓 Eğitim Videoları (2-5 dk)' },
              { id: 'yabanci', label: '🌍 Yabancı (10)' },
              { id: 'klasik', label: '📜 Klasik' },
              { id: 'film', label: '🎬 Film' },
              { id: 'kurgu', label: '💖 Kurgu' },
              { id: 'egitim', label: '📚 Ders' },
              { id: 'dini', label: '🕌 Dini' },
              { id: 'yeni', label: '💻 Yeni & Teknoloji' }
            ].map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => {
                  setGroupFilter(chip.id as 'all' | ReelItem['filterGroup']);
                  setIndex(0);
                  setElapsedMs(0);
                }}
                className={`shrink-0 rounded-full px-2 py-0.5 font-bold border transition ${
                  groupFilter === chip.id
                    ? 'bg-white text-slate-950 border-white'
                    : 'bg-black/45 text-white/80 border-white/20 hover:bg-black/70'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] shadow">
                <Clapperboard className="h-4 w-4 text-white" />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-extrabold truncate flex items-center gap-1.5">
                  <span>Reels</span>
                  <span className="rounded bg-white/15 px-1.5 py-0.5 text-[10px] font-mono">
                    {safeIndex + 1}/{visibleReels.length}
                  </span>
                </div>
                <div className="text-[10px] text-white/80 truncate">{currentReel.categoryLabel}</div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <span className="rounded-full bg-black/50 border border-white/20 px-2 py-0.5 font-mono text-[10px] font-bold">
                {formatReelClock(currentSecDisplay)} / {formatReelClock(currentReel.durationSec)}
              </span>
              <button
                type="button"
                onClick={() => setIsMuted((m) => !m)}
                className="rounded-full bg-black/50 p-1.5 hover:bg-white/20 transition"
                title={isMuted ? 'Sesi Aç' : 'Sesi Kapat'}
              >
                {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4 text-emerald-300" />}
              </button>
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="rounded-full bg-black/50 p-1.5 hover:bg-white/20 transition"
                title={isPlaying ? 'Duraklat' : 'Oynat'}
              >
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full bg-black/50 p-1.5 hover:bg-rose-500/70 transition"
                title="Kapat"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Center Interactive Stage (Tap to Pause/Resume) */}
        <div
          className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-2 cursor-pointer overflow-y-auto"
          onClick={() => setIsPlaying((p) => !p)}
        >
          {currentReel.kind === 'education-video' && activeEduSlide ? (
            <div
              className="w-full space-y-2.5 pr-9 text-left"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-200">
                  <GraduationCap className="h-3.5 w-3.5" />
                  Adım {activeEduSlide.stepNumber}/{currentReel.eduSlides?.length || 1} • Resmî Kaynaklı
                </span>
                <span className="rounded-full bg-black/45 border border-white/15 px-2 py-0.5 text-[10px] font-bold text-amber-200">
                  {currentReel.badge}
                </span>
              </div>

              <div className="space-y-1">
                <h3 className="text-base sm:text-lg font-black leading-snug text-white drop-shadow">
                  {currentReel.title}
                </h3>
                <p className="text-xs font-extrabold text-amber-200">
                  {activeEduSlide.emoji} {activeEduSlide.headline}
                </p>
                <p className="text-[11px] text-white/90 leading-relaxed">
                  {activeEduSlide.summary}
                </p>
              </div>

              <EduSlideInfographic slide={activeEduSlide} />

              <ul className="space-y-1 text-[11px] text-white/90">
                {activeEduSlide.bullets.slice(0, 3).map((b, bIdx) => (
                  <li key={bIdx} className="flex items-start gap-1.5 leading-snug">
                    <span className="text-emerald-300 font-black mt-0.5">•</span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>

              {currentReel.officialSources && currentReel.officialSources.length > 0 && (
                <div className="rounded-xl bg-black/50 border border-white/15 px-2.5 py-1.5 text-[10px] text-sky-200">
                  <strong className="text-sky-300">🏛️ Resmî Kaynak:</strong>{' '}
                  {currentReel.officialSources.map((s) => s.institution).join(' • ')}
                </div>
              )}

              {/* Video Scrubber + Prev/Next Slide Controls */}
              <div className="pt-1 space-y-1">
                <input
                  type="range"
                  min={0}
                  max={currentReel.durationSec}
                  value={Math.min(currentReel.durationSec, Math.floor(elapsedMs / 1000))}
                  onChange={(e) => setElapsedMs(Number(e.target.value) * 1000)}
                  aria-label="Eğitim videosu zaman çubuğu"
                  className="w-full accent-emerald-400 cursor-pointer h-1.5"
                />
                <div className="flex items-center justify-between gap-2 text-[10px]">
                  <button
                    type="button"
                    disabled={activeEduSlide.stepNumber <= 1}
                    onClick={() => {
                      const prevSlide = currentReel.eduSlides?.find(
                        (s) => s.stepNumber === activeEduSlide.stepNumber - 1
                      );
                      if (prevSlide) setElapsedMs(prevSlide.startSec * 1000);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-black/50 border border-white/15 px-2.5 py-1 font-bold disabled:opacity-40 hover:bg-black/75"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Önceki Adım
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsPlaying((p) => !p)}
                    className="rounded-lg bg-white/15 border border-white/20 px-3 py-1 font-bold hover:bg-white/25"
                  >
                    {isPlaying ? '⏸ Duraklat' : '▶ Devam Et'}
                  </button>
                  <button
                    type="button"
                    disabled={activeEduSlide.stepNumber >= (currentReel.eduSlides?.length || 1)}
                    onClick={() => {
                      const nextSlide = currentReel.eduSlides?.find(
                        (s) => s.stepNumber === activeEduSlide.stepNumber + 1
                      );
                      if (nextSlide) setElapsedMs(nextSlide.startSec * 1000);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-black/50 border border-white/15 px-2.5 py-1 font-bold disabled:opacity-40 hover:bg-black/75"
                  >
                    Sonraki Adım
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ) : currentReel.kind === 'app-intro' && activeIntroScene ? (
            <div className="w-full space-y-4 text-center">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/25 px-3 py-1 text-[11px] font-bold backdrop-blur">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                {activeIntroScene.highlight}
              </div>

              <div className="mx-auto w-24 h-24 rounded-3xl bg-black/35 border border-white/20 flex items-center justify-center text-5xl shadow-2xl">
                {activeIntroScene.emoji}
              </div>

              <div className="space-y-2 px-2">
                <h3 className="text-2xl font-black leading-tight drop-shadow">
                  {activeIntroScene.headline}
                </h3>
                <p className="text-sm text-white/90 leading-relaxed max-w-sm mx-auto">
                  {activeIntroScene.body}
                </p>
              </div>

              {/* 6-Step Intro Timeline Pills */}
              <div className="grid grid-cols-3 gap-1.5 pt-2 text-[10px]">
                {currentReel.scenes?.map((sc, sIdx) => {
                  const active = sc.startSec === activeIntroScene.startSec;
                  return (
                    <button
                      key={sc.startSec}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setElapsedMs(sc.startSec * 1000);
                      }}
                      className={`rounded-xl border px-2 py-1.5 font-bold transition ${
                        active
                          ? 'bg-white text-slate-950 border-white shadow'
                          : 'bg-black/35 text-white/80 border-white/15 hover:bg-black/55'
                      }`}
                    >
                      {sIdx + 1}. {sc.emoji} {sc.startSec}–{sc.endSec}sn
                    </button>
                  );
                })}
              </div>
            </div>
          ) : book ? (
            <div className="w-full flex flex-col items-center text-center space-y-3 pr-10">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-black/45 border border-white/20 px-3 py-1 text-[11px] font-bold">
                {currentReel.badge}
              </div>

              <div className="w-44 h-64 sm:w-48 sm:h-72 rounded-2xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.75)] ring-1 ring-white/25">
                <BookCoverArt book={book} variant="card" className="w-full h-full" />
              </div>

              <div className="space-y-1 max-w-xs">
                <h3 className="text-lg font-extrabold leading-snug line-clamp-2 drop-shadow">
                  {book.title}
                </h3>
                <p className="text-xs font-semibold text-amber-200">{book.author}</p>
                <p className="text-[11px] text-white/85 line-clamp-2 leading-relaxed">
                  {book.synopsis}
                </p>
              </div>
            </div>
          ) : null}

          {!isPlaying && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="h-16 w-16 rounded-full bg-black/65 border border-white/30 flex items-center justify-center">
                <Play className="h-8 w-8 text-white ml-1" />
              </div>
            </div>
          )}
        </div>

        {/* Right Floating Reels Action Rail */}
        <div className="absolute right-3 bottom-24 z-20 flex flex-col items-center gap-3">
          {book && (
            <>
              <button
                type="button"
                onClick={() => onToggleLike(book.id)}
                className="flex flex-col items-center gap-0.5 text-[10px] font-bold"
              >
                <span className="h-10 w-10 rounded-full bg-black/55 border border-white/20 flex items-center justify-center hover:scale-105 transition">
                  <Heart className={`h-5 w-5 ${isLiked ? 'fill-rose-500 text-rose-500' : 'text-white'}`} />
                </span>
                <span>{isLiked ? 'Beğenildi' : 'Beğen'}</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleSave(book.id)}
                className="flex flex-col items-center gap-0.5 text-[10px] font-bold"
              >
                <span className="h-10 w-10 rounded-full bg-black/55 border border-white/20 flex items-center justify-center hover:scale-105 transition">
                  <Bookmark className={`h-5 w-5 ${isSaved ? 'fill-amber-400 text-amber-400' : 'text-white'}`} />
                </span>
                <span>{isSaved ? 'Kaydedildi' : 'Kaydet'}</span>
              </button>

              {onBookInterestFeedback && (
                <>
                  <button
                    type="button"
                    onClick={() => onBookInterestFeedback(book, true)}
                    className="flex flex-col items-center gap-0.5 text-[10px] font-bold"
                    title="Benzer kitapları akışımda artır"
                  >
                    <span className="h-10 w-10 rounded-full bg-black/55 border border-white/20 flex items-center justify-center hover:bg-emerald-500/30 transition">
                      <ThumbsUp className="h-4 w-4 text-emerald-300" />
                    </span>
                    <span>İlgili</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onBookInterestFeedback(book, false);
                      setIndex((i) => (i + 1) % visibleReels.length);
                    }}
                    className="flex flex-col items-center gap-0.5 text-[10px] font-bold"
                    title="İlgilenmiyorum — azalt"
                  >
                    <span className="h-10 w-10 rounded-full bg-black/55 border border-white/20 flex items-center justify-center hover:bg-rose-500/30 transition">
                      <ThumbsDown className="h-4 w-4 text-rose-300" />
                    </span>
                    <span>Azalt</span>
                  </button>
                </>
              )}

              {book.publisherId && (
                <button
                  type="button"
                  onClick={() => {
                    ttsManager.stop().catch(() => {});
                    onOpenPublisher(book.publisherId!);
                  }}
                  className="flex flex-col items-center gap-0.5 text-[10px] font-bold"
                >
                  <span className="h-10 w-10 rounded-full bg-black/55 border border-white/20 flex items-center justify-center hover:scale-105 transition">
                    <Building2 className="h-5 w-5 text-sky-300" />
                  </span>
                  <span>Yayıncı</span>
                </button>
              )}
            </>
          )}

          <div className="flex flex-col gap-1.5 pt-1">
            <button
              type="button"
              onClick={() => setIndex((i) => (i - 1 + visibleReels.length) % visibleReels.length)}
              className="h-9 w-9 rounded-full bg-black/55 border border-white/20 flex items-center justify-center hover:bg-white/20"
              title="Önceki Reel"
            >
              <ChevronUp className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setIndex((i) => (i + 1) % visibleReels.length)}
              className="h-9 w-9 rounded-full bg-black/55 border border-white/20 flex items-center justify-center hover:bg-white/20"
              title="Sonraki Reel"
            >
              <ChevronDown className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Bottom CTA Footer */}
        <div className="relative z-20 p-4 bg-gradient-to-t from-black/85 via-black/50 to-transparent space-y-2">
          {currentReel.kind === 'education-video' ? (
            <button
              type="button"
              onClick={() => setShowWrittenGuide((v) => !v)}
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-400 text-slate-950 py-3 text-xs sm:text-sm font-extrabold shadow-lg hover:bg-emerald-300 transition"
            >
              <FileText className="h-4 w-4" />
              {showWrittenGuide
                ? 'Videoya Geri Dön'
                : 'Yazılı Özeti & Resmî Kaynakları Oku'}
            </button>
          ) : currentReel.kind === 'app-intro' ? (
            <button
              type="button"
              onClick={() => setIndex(1 % visibleReels.length)}
              className="w-full rounded-2xl bg-gradient-to-r from-[#f09433] via-[#dc2743] to-[#bc1888] py-3 text-xs sm:text-sm font-extrabold text-white shadow-lg hover:opacity-95 transition"
            >
              Kitap Tanıtım Reellerine Geç (10’ar Saniye) →
            </button>
          ) : book ? (
            <button
              type="button"
              onClick={handleOpenBookFromReel}
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-white text-slate-950 py-3 text-xs sm:text-sm font-extrabold shadow-lg hover:bg-amber-200 transition"
            >
              {currentReel.isForeignReel && !foreignEnabled ? (
                <>
                  <Globe2 className="h-4 w-4 text-sky-600" />
                  Yabancı İçerikleri Etkinleştir & Kitabı Aç
                </>
              ) : (
                <>
                  <BookOpen className="h-4 w-4" />
                  Kitabı Hemen Oku / Dinle ({book.pageCount} syf)
                </>
              )}
            </button>
          ) : null}
        </div>

        {/* Full Written Guide & Official Sources Drawer for Educational Video Reels */}
        {showWrittenGuide && currentReel.kind === 'education-video' && (
          <div
            className="absolute inset-0 z-30 bg-slate-950/96 backdrop-blur-md flex flex-col p-4 text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/15">
              <div className="min-w-0">
                <p className="text-[10px] font-bold text-emerald-300 uppercase">
                  Yazılı Özet & Resmî Kaynakça
                </p>
                <h4 className="text-sm font-extrabold truncate">{currentReel.title}</h4>
              </div>
              <button
                type="button"
                onClick={() => setShowWrittenGuide(false)}
                className="rounded-full bg-white/10 p-1.5 hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-3 space-y-4 text-xs">
              {currentReel.writtenSummary && (
                <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-3 leading-relaxed text-slate-100">
                  {currentReel.writtenSummary}
                </div>
              )}

              {currentReel.officialSources && currentReel.officialSources.length > 0 && (
                <div className="space-y-1.5">
                  <p className="font-extrabold text-sky-300 text-[11px]">
                    🏛️ Kullanılan Resmî & Kurumsal Kaynaklar
                  </p>
                  {currentReel.officialSources.map((src, sIdx) => (
                    <div
                      key={sIdx}
                      className="rounded-xl border border-white/15 bg-white/5 p-2.5 space-y-0.5"
                    >
                      <div className="font-bold text-white">
                        {src.institution} {src.year ? `(${src.year})` : ''}
                      </div>
                      <div className="text-[11px] text-slate-300">{src.documentTitle}</div>
                      {src.url && <div className="text-[10px] text-sky-300">{src.url}</div>}
                    </div>
                  ))}
                </div>
              )}

              {currentReel.eduSlides && (
                <div className="space-y-2">
                  <p className="font-extrabold text-amber-300 text-[11px]">
                    📋 Tüm Video Adımları
                  </p>
                  {currentReel.eduSlides.map((sl) => (
                    <div
                      key={sl.stepNumber}
                      className="rounded-xl border border-white/10 bg-white/5 p-2.5 space-y-1"
                    >
                      <div className="font-bold text-amber-200">
                        {sl.emoji} {sl.headline} ({formatReelClock(sl.startSec)}–
                        {formatReelClock(sl.endSec)})
                      </div>
                      <p className="text-[11px] text-slate-200">{sl.summary}</p>
                      <ul className="space-y-0.5 text-[11px] text-slate-300 pl-2">
                        {sl.bullets.map((b, bi) => (
                          <li key={bi}>• {b}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
