import React, { useMemo, useRef, useState } from 'react';
import {
  AnalyticsStore,
  Book,
  DURATION_LABELS,
  DurationLength,
  LANGUAGE_LABELS,
  LanguageFilter,
  MAIN_CATEGORY_LABELS,
  MOOD_LABELS,
  MainCategory,
  MoodTag,
  ReadingStatus,
  SubGenre,
  UserProfile
} from '../types/book';
import { ALL_BOOKS } from '../data/catalogBuilder';
import {
  PUBLISHERS,
  getPublisherById,
  loadFollowedPublisherIds,
  toggleFollowPublisher
} from '../data/publishers';
import {
  buildSmartMixPlaylists,
  getPersonalizedRecommendations,
  applyAlgorithmFilters,
  sortBooksChronologically
} from '../services/recommendationEngine';
import {
  AlgorithmSignalsStore,
  addBookComment,
  addMutedKeyword,
  createDefaultAlgorithmSignals,
  markBookInterested,
  markBookNotInterested,
  recordReelWatch,
  saveColdStartProfile,
  toggleBlockPublisher,
  toggleFavoritePublisher,
  toggleMutePublisher,
  undoBookFeedback
} from '../services/algorithmSignalsService';
import { KnowYouModal } from './KnowYouModal';
import {
  canUseAiFeatures,
  getAllowedCategoriesForAge,
  getAllowedSubGenresForAge,
  isBookAccessibleForUser
} from '../utils/ageAccess';
import {
  ALL_SPECIAL_DAYS,
  SpecialDayItem,
  getActiveSpecialDay
} from '../services/specialDaysService';
import { buildPersonalizedGreeting } from '../services/greetingService';
import { getUnreadInboxCount } from '../services/emailService';
import { CustomizeModal } from './CustomizeModal';
import { ImportAndCloudModal } from './ImportAndCloudModal';
import { AiAuthorModal } from './AiAuthorModal';
import { MessagesHubModal } from './MessagesHubModal';
import { PublisherProfileModal } from './PublisherProfileModal';
import { HighlightsModal } from './HighlightsModal';
import { QuoteCardModal } from './QuoteCardModal';
import { ReelsModal } from './ReelsModal';
import { HighlightEntry } from '../services/highlightsDb';
import { BookCoverArt } from './BookCoverArt';
import {
  BookOpen,
  Bookmark,
  Building2,
  CalendarHeart,
  Check,
  Clapperboard,
  Clock,
  Compass,
  Dices,
  FileUp,
  Film,
  Filter,
  Flame,
  Heart,
  Highlighter,
  Home,
  Mail,
  Menu,
  MessageCircle,
  MessageSquarePlus,
  MoreHorizontal,
  PlayCircle,
  PlusSquare,
  Search,
  Send,
  ShieldBan,
  Sparkles,
  Star,
  ThumbsDown,
  ThumbsUp,
  User,
  VolumeX,
  Wand2,
  X
} from 'lucide-react';

const TurkishFlagSvg: React.FC<{ className?: string }> = ({ className = 'w-11 h-7' }) => (
  <svg
    viewBox="0 0 36 24"
    className={`${className} shrink-0 rounded-md shadow-sm ring-1 ring-white/25`}
    aria-label="Türk Bayrağı"
  >
    <rect width="36" height="24" fill="#E30A17" />
    <circle cx="13.2" cy="12" r="6" fill="#FFFFFF" />
    <circle cx="14.7" cy="12" r="4.8" fill="#E30A17" />
    <path
      d="M19.3 12 L21.0 12.6 L21.1 14.3 L22.1 12.9 L23.8 13.4 L22.8 12.0 L23.8 10.6 L22.1 11.1 L21.1 9.7 L21.0 11.4 Z"
      fill="#FFFFFF"
    />
  </svg>
);

interface LibraryViewProps {
  user: UserProfile;
  analytics: AnalyticsStore;
  localBooks: Book[];
  avatarSrc?: string | null;
  languageFilter?: LanguageFilter;
  algoSignals?: AlgorithmSignalsStore;
  knowYouTrigger?: number;
  onUpdateAlgoSignals?: (next: AlgorithmSignalsStore) => void;
  onChangeLanguageFilter?: (lang: LanguageFilter) => void;
  onEnableForeignContent?: () => void;
  onLocalBookAdded: (book: Book) => void;
  onToggleShelf: (shelfName: string, bookId: string) => void;
  onNavigateTab?: (tab: 'library' | 'voice' | 'analytics' | 'settings') => void;
  onSelectBook: (book: Book, jumpPageIndex?: number) => void;
}

const PAGE_SIZE = 48;

export const LibraryView: React.FC<LibraryViewProps> = ({
  user,
  analytics,
  localBooks,
  avatarSrc,
  languageFilter: externalLangFilter,
  algoSignals: externalAlgoSignals,
  knowYouTrigger = 0,
  onUpdateAlgoSignals,
  onChangeLanguageFilter,
  onEnableForeignContent,
  onLocalBookAdded,
  onToggleShelf,
  onNavigateTab,
  onSelectBook
}) => {
  const [viewTab, setViewTab] = useState<'for-you' | 'following' | 'favorites' | 'all'>('for-you');
  const [internalSignals, setInternalSignals] = useState<AlgorithmSignalsStore>(() =>
    createDefaultAlgorithmSignals()
  );
  const signals = externalAlgoSignals ?? internalSignals;
  const updateSignals = (next: AlgorithmSignalsStore) => {
    setInternalSignals(next);
    onUpdateAlgoSignals?.(next);
  };
  const [knowYouOpen, setKnowYouOpen] = useState(false);
  const [selectedMixId, setSelectedMixId] = useState<string | null>(null);
  const [openMenuBookId, setOpenMenuBookId] = useState<string | null>(null);
  const [openCommentBookId, setOpenCommentBookId] = useState<string | null>(null);
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [feedbackToast, setFeedbackToast] = useState<{
    message: string;
    undoBookId?: string;
  } | null>(null);

  React.useEffect(() => {
    if (knowYouTrigger > 0) {
      setKnowYouOpen(true);
    }
  }, [knowYouTrigger]);
  const [internalLangFilter, setInternalLangFilter] = useState<LanguageFilter>('tr');
  const langFilter = externalLangFilter ?? internalLangFilter;
  const setLangFilter = (lang: LanguageFilter) => {
    setInternalLangFilter(lang);
    onChangeLanguageFilter?.(lang);
  };
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyOriginalBooks, setOnlyOriginalBooks] = useState(false);
  const [mainCategoryFilter, setMainCategoryFilter] = useState<MainCategory | 'all'>('all');
  const [subGenreFilter, setSubGenreFilter] = useState<SubGenre | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | ReadingStatus>('all');
  const [shelfFilter, setShelfFilter] = useState<string>('all');
  const [selectedMoods, setSelectedMoods] = useState<MoodTag[]>([]);
  const [selectedDuration, setSelectedDuration] = useState<DurationLength | 'all'>('all');
  const [strictAgeFilter, setStrictAgeFilter] = useState(true);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [aiAuthorOpen, setAiAuthorOpen] = useState(false);
  const [messagesHubOpen, setMessagesHubOpen] = useState(false);
  const [messagesTab, setMessagesTab] = useState<'ai' | 'founder' | 'inbox'>('ai');
  const [unreadInboxCount, setUnreadInboxCount] = useState<number>(() => getUnreadInboxCount());
  const [publisherModalId, setPublisherModalId] = useState<string | null>(null);
  const [publisherModalOpen, setPublisherModalOpen] = useState(false);
  const [followedPublisherIds, setFollowedPublisherIds] = useState<string[]>(() =>
    loadFollowedPublisherIds()
  );
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const [highlightsOpen, setHighlightsOpen] = useState(false);
  const [quoteCardTarget, setQuoteCardTarget] = useState<HighlightEntry | null>(null);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [greetingSeed, setGreetingSeed] = useState(0);
  const [specialDaysOpen, setSpecialDaysOpen] = useState(false);
  const [selectedSpecialDay, setSelectedSpecialDay] = useState<SpecialDayItem | null>(null);
  const [reelsOpen, setReelsOpen] = useState(false);
  const [reelsInitialFilter, setReelsInitialFilter] = useState<'all' | 'egitim-video'>('all');

  const handleToggleFollowPublisher = (pubId: string) => {
    setFollowedPublisherIds(toggleFollowPublisher(pubId));
  };

  const openPublisherModal = (pubId: string | null) => {
    setPublisherModalId(pubId);
    setPublisherModalOpen(true);
  };

  const openMessagesHub = (tab: 'ai' | 'founder' | 'inbox') => {
    setMessagesTab(tab);
    setMessagesHubOpen(true);
  };
  const [dismissedContinueIds, setDismissedContinueIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('kitabim_burada_dismissed_continue_v1');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const dismissContinueBook = (bookId: string) => {
    setDismissedContinueIds((prev) => {
      if (prev.includes(bookId)) return prev;
      const next = [bookId, ...prev].slice(0, 50);
      try {
        localStorage.setItem('kitabim_burada_dismissed_continue_v1', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const foreignEnabled = Boolean(user.enableForeignContent ?? user.allowForeignGenres);
  const visiblePublishers = useMemo(
    () => (foreignEnabled ? PUBLISHERS : PUBLISHERS.filter((p) => !p.isForeign)),
    [foreignEnabled]
  );

  const combinedCatalog = useMemo(() => [...localBooks, ...ALL_BOOKS], [localBooks]);
  const activeSpecialDay = useMemo(() => getActiveSpecialDay(new Date()), []);
  const greeting = useMemo(
    () => buildPersonalizedGreeting(user, analytics, new Date(), greetingSeed),
    [user, analytics, greetingSeed]
  );
  const continueReadingItems = useMemo(() => {
    const progressEntries = Object.entries(analytics.readingProgress || {});
    return progressEntries
      .filter(
        ([bookId, prog]) =>
          !prog.completed && prog.status !== 'bitti' && !dismissedContinueIds.includes(bookId)
      )
      .map(([bookId, prog]) => {
        const book = combinedCatalog.find((b) => b.id === bookId);
        if (!book) return null;
        if (!isBookAccessibleForUser(book, user, strictAgeFilter)) return null;
        return { book, progress: prog };
      })
      .filter((item): item is { book: Book; progress: NonNullable<AnalyticsStore['readingProgress'][string]> } => item !== null)
      .sort((a, b) => (b.progress.lastReadAt || '').localeCompare(a.progress.lastReadAt || ''));
  }, [analytics.readingProgress, combinedCatalog, user, strictAgeFilter, dismissedContinueIds]);
  const shelves = analytics.shelves || {
    Favorilerim: [],
    'Sonra Okuyacaklarım': [],
    'Gece Okumaları': []
  };

  const baseCatalog = useMemo(() => {
    const ageAndLangFiltered = combinedCatalog.filter((book) => {
      if (book.isAdult18Plus && !user.adult18Unlocked) return false;
      if (!book.isLocalImport) {
        if (
          !foreignEnabled &&
          (book.language !== 'tr' || book.isForeignOrigin || book.mainCategory === 'yabanci-kaynak')
        ) {
          return false;
        }
        if (!user.allowTurkishSlang && book.hasTurkishSlang && !user.adult18Unlocked) {
          return false;
        }
      }
      return isBookAccessibleForUser(book, user, strictAgeFilter);
    });
    return applyAlgorithmFilters(ageAndLangFiltered, signals);
  }, [combinedCatalog, user, foreignEnabled, strictAgeFilter, signals]);

  const smartMixes = useMemo(
    () => buildSmartMixPlaylists(baseCatalog, user, analytics, signals),
    [baseCatalog, user, analytics, signals]
  );

  const selectedMix = useMemo(
    () => (selectedMixId ? smartMixes.find((m) => m.id === selectedMixId) || null : null),
    [selectedMixId, smartMixes]
  );

  const showFeedbackToast = (message: string, undoBookId?: string) => {
    setFeedbackToast({ message, undoBookId });
    window.setTimeout(() => {
      setFeedbackToast((cur) => (cur?.message === message ? null : cur));
    }, 5000);
  };

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return baseCatalog.filter((book) => {
      if (!book.isLocalImport) {
        if (langFilter === 'tr' && book.language !== 'tr') return false;
        if (langFilter === 'en' && book.language !== 'en') return false;
        if (langFilter === 'other' && (book.language === 'tr' || book.language === 'en')) return false;
      }

      if (mainCategoryFilter !== 'all' && book.mainCategory !== mainCategoryFilter) return false;
      if (onlyOriginalBooks && !book.isOriginalBook) return false;
      if (subGenreFilter !== 'all' && book.subGenre !== subGenreFilter) return false;
      if (selectedDuration !== 'all' && book.duration !== selectedDuration) return false;
      if (selectedMoods.length > 0 && !selectedMoods.some((m) => book.moods.includes(m))) {
        return false;
      }

      if (statusFilter !== 'all') {
        const prog = analytics.readingProgress[book.id];
        const bookStatus: ReadingStatus = !prog
          ? 'okunacak'
          : prog.completed || prog.status === 'bitti'
          ? 'bitti'
          : 'okunuyor';
        if (bookStatus !== statusFilter) return false;
      }

      if (shelfFilter !== 'all') {
        const ids = shelves[shelfFilter] || [];
        if (!ids.includes(book.id)) return false;
      }

      if (viewTab === 'following' && (!book.publisherId || !followedPublisherIds.includes(book.publisherId))) {
        return false;
      }

      if (viewTab === 'favorites' && (!book.publisherId || !signals.favoritePublisherIds.includes(book.publisherId))) {
        return false;
      }

      if (selectedMix && !selectedMix.books.some((mb) => mb.id === book.id)) {
        return false;
      }

      if (q) {
        const haystack = `${book.title} ${book.author} ${book.publisher || ''} ${book.subGenre} ${
          book.tvSeriesInfo?.seriesName || ''
        } ${book.tags.join(' ')}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [
    baseCatalog,
    langFilter,
    mainCategoryFilter,
    onlyOriginalBooks,
    subGenreFilter,
    selectedDuration,
    selectedMoods,
    statusFilter,
    shelfFilter,
    shelves,
    analytics.readingProgress,
    searchQuery,
    viewTab,
    followedPublisherIds,
    signals.favoritePublisherIds,
    selectedMix
  ]);

  const rankedList = useMemo(() => {
    const extractSeriesBase = (title: string) =>
      title.replace(/\s*\(\d+\.\s*Kitap\)|\s*Vol\.\s*\d+|\s*#\d+$/i, '').trim().toLowerCase();
    const hasQuery = searchQuery.trim().length > 0;

    if (viewTab === 'for-you') {
      const items = getPersonalizedRecommendations(filteredBooks, user, analytics, signals);
      if (hasQuery) {
        return [...items].sort((a, b) => {
          const baseA = extractSeriesBase(a.book.title);
          const baseB = extractSeriesBase(b.book.title);
          if (baseA === baseB) {
            return a.book.title.localeCompare(b.book.title, 'tr', { numeric: true });
          }
          return (
            b.score - a.score ||
            a.book.title.localeCompare(b.book.title, 'tr', { numeric: true })
          );
        });
      }
      return items;
    }

    if (viewTab === 'following') {
      const chrono = sortBooksChronologically(filteredBooks);
      return chrono.map((book) => ({
        book,
        score: Math.round(book.rating * 20),
        reason: `🕒 Kronolojik • ${book.tvSeriesInfo?.year ? `${book.tvSeriesInfo.year} • ` : ''}${book.publisher || book.subGenre}`
      }));
    }

    if (viewTab === 'favorites') {
      return sortBooksChronologically(filteredBooks).map((book) => ({
        book,
        score: 99,
        reason: `⭐ Favori Hesabınız • ${book.publisher || book.subGenre}`
      }));
    }

    const baseItems = filteredBooks.map((book) => ({
      book,
      score: Math.round(book.rating * 20),
      reason: book.tvSeriesInfo
        ? `${book.tvSeriesInfo.seriesName} (${book.tvSeriesInfo.year})`
        : book.subGenre
    }));
    if (hasQuery) {
      return [...baseItems].sort((a, b) =>
        a.book.title.localeCompare(b.book.title, 'tr', { numeric: true })
      );
    }
    return baseItems;
  }, [viewTab, filteredBooks, user, analytics, signals, searchQuery]);

  const displayedItems = rankedList.slice(0, visibleCount);

  const aiAllowed = canUseAiFeatures(user.ageGroup);
  const availableCategories = getAllowedCategoriesForAge(user.ageGroup, user.adult18Unlocked).filter(
    (c) => foreignEnabled || c !== 'yabanci-kaynak'
  );
  const availableSubGenres = getAllowedSubGenresForAge(user.ageGroup, user.adult18Unlocked).filter(
    (g) => foreignEnabled || g !== 'Yabancı Edebiyat'
  );
  const cleanTotalCount = useMemo(() => ALL_BOOKS.filter((b) => !b.isAdult18Plus).length, []);

  // Light stats
  const todayKey = new Date().toISOString().slice(0, 10);
  const todayMinutes = analytics.dailyMinutes?.[todayKey] || 0;
  const streakDays = analytics.streakDays || 1;
  const finishedCount = Object.values(analytics.readingProgress).filter(
    (p) => p.completed || p.status === 'bitti'
  ).length;

  return (
    <div className="mx-auto max-w-[1400px] px-2 sm:px-5 py-4">
      <CustomizeModal
        isOpen={customizeOpen}
        initialMoods={selectedMoods}
        initialDuration={selectedDuration}
        onClose={() => setCustomizeOpen(false)}
        onApply={(moods, duration) => {
          setSelectedMoods(moods);
          setSelectedDuration(duration);
          setVisibleCount(PAGE_SIZE);
        }}
      />

      <ImportAndCloudModal
        isOpen={importOpen}
        onImported={(b, openNow) => {
          onLocalBookAdded(b);
          if (openNow) onSelectBook(b, 0);
        }}
        onClose={() => setImportOpen(false)}
      />

      <AiAuthorModal
        isOpen={aiAuthorOpen}
        userAgeGroup={user.ageGroup}
        onCreated={(b, openNow) => {
          onLocalBookAdded(b);
          if (openNow) onSelectBook(b, 0);
        }}
        onClose={() => setAiAuthorOpen(false)}
      />

      <MessagesHubModal
        isOpen={messagesHubOpen}
        initialTab={messagesTab}
        user={user}
        localBooks={localBooks}
        onUnreadCountChange={setUnreadInboxCount}
        onBookCreated={(b, openNow) => {
          onLocalBookAdded(b);
          if (openNow) onSelectBook(b, 0);
        }}
        onClose={() => {
          setMessagesHubOpen(false);
          setUnreadInboxCount(getUnreadInboxCount());
        }}
      />

      <PublisherProfileModal
        isOpen={publisherModalOpen}
        initialPublisherId={publisherModalId}
        accessibleBooks={baseCatalog}
        followedIds={followedPublisherIds}
        favoriteIds={signals.favoritePublisherIds}
        mutedIds={signals.mutedPublisherIds}
        blockedIds={signals.blockedPublisherIds}
        showForeignPublishers={foreignEnabled}
        onToggleFollow={handleToggleFollowPublisher}
        onToggleFavorite={(pubId) => updateSignals(toggleFavoritePublisher(signals, pubId))}
        onToggleMute={(pubId) => updateSignals(toggleMutePublisher(signals, pubId))}
        onToggleBlock={(pubId) => updateSignals(toggleBlockPublisher(signals, pubId))}
        onSelectBook={(b) => onSelectBook(b, 0)}
        onClose={() => setPublisherModalOpen(false)}
      />

      <KnowYouModal
        isOpen={knowYouOpen}
        user={user}
        analytics={analytics}
        accessibleBooks={baseCatalog}
        signals={signals}
        foreignEnabled={foreignEnabled}
        onSaveColdStart={(coldStart, alsoFavoritePubIds) => {
          let nextSignals = saveColdStartProfile(signals, coldStart);
          for (const pubId of coldStart.selectedPublishers) {
            if (!followedPublisherIds.includes(pubId)) {
              setFollowedPublisherIds(toggleFollowPublisher(pubId));
            }
            if (
              alsoFavoritePubIds.includes(pubId) &&
              !nextSignals.favoritePublisherIds.includes(pubId)
            ) {
              nextSignals = toggleFavoritePublisher(nextSignals, pubId);
            }
          }
          updateSignals(nextSignals);
          setViewTab('for-you');
          showFeedbackToast('🎯 Seni Tanıyalım profili güncellendi ve ilk listelerin oluşturuldu!');
        }}
        onClose={() => setKnowYouOpen(false)}
      />

      <HighlightsModal
        isOpen={highlightsOpen}
        onClose={() => setHighlightsOpen(false)}
        onJumpToPage={(bid, pIdx) => {
          const found = combinedCatalog.find((x) => x.id === bid);
          if (found) onSelectBook(found, pIdx);
        }}
        onOpenQuoteCard={(entry) => setQuoteCardTarget(entry)}
      />

      <QuoteCardModal
        isOpen={Boolean(quoteCardTarget)}
        quoteText={quoteCardTarget?.text || ''}
        bookTitle={quoteCardTarget?.bookTitle || ''}
        bookAuthor={quoteCardTarget?.bookAuthor || ''}
        onClose={() => setQuoteCardTarget(null)}
      />

      <ReelsModal
        isOpen={reelsOpen}
        initialFilter={reelsInitialFilter}
        user={user}
        foreignEnabled={foreignEnabled}
        likedBookIds={shelves.Favorilerim || []}
        savedBookIds={shelves['Sonra Okuyacaklarım'] || []}
        onToggleLike={(bid) => onToggleShelf('Favorilerim', bid)}
        onToggleSave={(bid) => onToggleShelf('Sonra Okuyacaklarım', bid)}
        onReelWatched={(payload) => updateSignals(recordReelWatch(signals, payload))}
        onBookInterestFeedback={(book, interested) => {
          if (interested) {
            updateSignals(markBookInterested(signals, book));
            showFeedbackToast(`👍 "${book.title}" türü önerilerde artırıldı.`);
          } else {
            updateSignals(markBookNotInterested(signals, book));
            showFeedbackToast(`👎 "${book.title}" ilgilenmiyorum olarak işaretlendi.`, book.id);
          }
        }}
        onOpenPublisher={(pubId) => {
          setReelsOpen(false);
          openPublisherModal(pubId);
        }}
        onEnableForeignContent={onEnableForeignContent}
        onSelectBook={(b) => onSelectBook(b, 0)}
        onClose={() => setReelsOpen(false)}
      />

      {/* Image 1: 3-Column Instagram Desktop Layout + Responsive Mobile Stack */}
      <div className="flex gap-5 items-start">
        {/* LEFT INSTAGRAM SIDEBAR (Desktop) */}
        <aside
          className="hidden lg:flex w-52 xl:w-56 shrink-0 sticky top-20 flex-col justify-between min-h-[calc(100vh-6.5rem)] border-r pr-3 py-2"
          style={{ borderColor: 'var(--kb-border)' }}
        >
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => {
                setMainCategoryFilter('all');
                setSubGenreFilter('all');
                setOnlyOriginalBooks(false);
                setViewTab('for-you');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold hover:bg-white/10 transition text-left"
            >
              <Home className="h-5 w-5" />
              <span>Ana Sayfa</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setReelsInitialFilter('all');
                setReelsOpen(true);
              }}
              className="w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm font-bold hover:bg-white/10 transition text-left"
            >
              <span className="flex items-center gap-3">
                <Clapperboard className="h-5 w-5 text-pink-400" />
                <span>Reels &amp; Eğitim (2-5dk)</span>
              </span>
              <span className="rounded-full bg-gradient-to-r from-[#f09433] to-[#bc1888] px-1.5 py-0.5 text-[10px] font-extrabold text-white leading-none">
                82
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMainCategoryFilter((prev) =>
                  prev === 'turk-film' ? 'oyun-eglence' : 'turk-film'
                );
                setVisibleCount(PAGE_SIZE);
              }}
              className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-white/10 transition text-left"
            >
              <Compass className="h-5 w-5 text-pink-400" />
              <span>Filmler & Oyun</span>
            </button>

            <button
              type="button"
              onClick={() => openMessagesHub('ai')}
              className="w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-white/10 transition text-left"
            >
              <span className="flex items-center gap-3">
                <MessageCircle className="h-5 w-5 text-[#00a884]" />
                <span>Mesajlar &amp; Gelen Kutusu</span>
              </span>
              {unreadInboxCount > 0 && (
                <span className="rounded-full bg-rose-600 px-1.5 py-0.5 text-[10px] font-extrabold text-white leading-none">
                  {unreadInboxCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                searchInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                setTimeout(() => searchInputRef.current?.focus(), 180);
              }}
              className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-white/10 transition text-left"
            >
              <Search className="h-5 w-5 text-sky-400" />
              <span>Ara</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedSpecialDay(activeSpecialDay || ALL_SPECIAL_DAYS[0]);
                setSpecialDaysOpen(true);
              }}
              className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-white/10 transition text-left"
            >
              <Heart className="h-5 w-5 text-rose-400" />
              <span>Bildirimler</span>
            </button>

            {/* Left + (Oluştur) directly opens PDF / EPUB / Link import */}
            <button
              type="button"
              onClick={() => setImportOpen(true)}
              className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold hover:bg-white/10 transition text-left"
            >
              <PlusSquare className="h-5 w-5 text-amber-400" />
              <span>Oluştur (PDF)</span>
            </button>

            {aiAllowed && (
              <button
                type="button"
                onClick={() => setAiAuthorOpen(true)}
                className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-white/10 transition text-left"
              >
                <Wand2 className="h-5 w-5 text-violet-400" />
                <span>YZ Kitap Yaz</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => openPublisherModal(null)}
              className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-white/10 transition text-left"
            >
              <Building2 className="h-5 w-5 text-emerald-400" />
              <span>Yayıncılar ({visiblePublishers.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setKnowYouOpen(true)}
              className="w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm font-bold hover:bg-white/10 transition text-left text-[#1DB954]"
            >
              <span className="flex items-center gap-3">
                <Sparkles className="h-5 w-5" />
                <span>Seni Tanıyalım</span>
              </span>
              {!signals.coldStart.completed && (
                <span className="rounded-full bg-[#1DB954] px-1.5 py-0.5 text-[9px] font-black text-black">
                  YENİ
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab?.('analytics')}
              className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-white/10 transition text-left"
            >
              <User className="h-5 w-5 text-sky-300" />
              <span>Profil</span>
            </button>
          </div>

          <div className="space-y-1 pt-4 border-t" style={{ borderColor: 'var(--kb-border)' }}>
            <button
              type="button"
              onClick={() => openMessagesHub('founder')}
              className="w-full flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-bold text-[#00a884] hover:bg-white/10 transition text-left"
            >
              <Mail className="h-4 w-4" />
              <span>Kurucuya E-posta</span>
            </button>
            <button
              type="button"
              onClick={() => setHighlightsOpen(true)}
              className="w-full flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium hover:bg-white/10 transition text-left"
            >
              <Highlighter className="h-4 w-4 text-amber-400" />
              <span>Alıntılarım</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab?.('settings')}
              className="w-full flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium hover:bg-white/10 transition text-left"
            >
              <Menu className="h-4 w-4" />
              <span>Daha fazla</span>
            </button>
          </div>
        </aside>

        {/* CENTER FEED COLUMN (Top Search width === Stories width) */}
        <div className="flex-1 min-w-0 max-w-[740px] mx-auto space-y-4">
          {/* Top Switcher Tabs (Senin için / Takip Edilenler Kronolojik / Favoriler / Tümü) */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-1 border-b" style={{ borderColor: 'var(--kb-border)' }}>
            <div className="flex items-center gap-3.5 sm:gap-5 text-xs sm:text-sm font-bold overflow-x-auto">
              <button
                type="button"
                onClick={() => {
                  setViewTab('for-you');
                  setVisibleCount(PAGE_SIZE);
                }}
                className={`pb-2 border-b-2 transition shrink-0 ${
                  viewTab === 'for-you'
                    ? 'border-white text-white'
                    : 'border-transparent kb-muted hover:opacity-100'
                }`}
                style={viewTab === 'for-you' ? { borderColor: 'var(--kb-accent)', color: 'var(--kb-text)' } : undefined}
              >
                ✨ Senin için
              </button>
              <button
                type="button"
                onClick={() => {
                  setViewTab('following');
                  setVisibleCount(PAGE_SIZE);
                }}
                className={`pb-2 border-b-2 transition shrink-0 ${
                  viewTab === 'following'
                    ? 'border-white text-white'
                    : 'border-transparent kb-muted hover:opacity-100'
                }`}
                style={viewTab === 'following' ? { borderColor: 'var(--kb-accent)', color: 'var(--kb-text)' } : undefined}
              >
                🕒 Takip ({followedPublisherIds.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setViewTab('favorites');
                  setVisibleCount(PAGE_SIZE);
                }}
                className={`pb-2 border-b-2 transition shrink-0 ${
                  viewTab === 'favorites'
                    ? 'border-white text-white'
                    : 'border-transparent kb-muted hover:opacity-100'
                }`}
                style={viewTab === 'favorites' ? { borderColor: 'var(--kb-accent)', color: 'var(--kb-text)' } : undefined}
              >
                ⭐ Favoriler ({signals.favoritePublisherIds.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setViewTab('all');
                  setVisibleCount(PAGE_SIZE);
                }}
                className={`pb-2 border-b-2 transition shrink-0 ${
                  viewTab === 'all'
                    ? 'border-white text-white'
                    : 'border-transparent kb-muted hover:opacity-100'
                }`}
                style={viewTab === 'all' ? { borderColor: 'var(--kb-accent)', color: 'var(--kb-text)' } : undefined}
              >
                Tümü
              </button>
            </div>

            <div className="flex items-center gap-1.5 pb-1.5">
              <span className="text-[11px] font-bold text-orange-300 inline-flex items-center gap-1">
                <Flame className="h-3.5 w-3.5" /> {streakDays}g
              </span>
              <span className="text-[11px] kb-muted">• {cleanTotalCount}+ eser</span>
            </div>
          </div>

          {/* Horizontal Top Search Bar (Matches exact width of Stories directly beneath) */}
          <div className="w-full space-y-2.5">
            <div className="relative w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 kb-muted" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                placeholder="Ara: Kitap, yazar, yayıncı, eğitim, dini, oyun veya film ara..."
                className="w-full rounded-2xl border pl-11 pr-4 py-2.5 text-sm focus:outline-none shadow-sm"
                style={{
                  backgroundColor: 'var(--kb-surface-2)',
                  borderColor: 'var(--kb-border)',
                  color: 'var(--kb-text)'
                }}
              />
            </div>

            {/* Compact Filter Pills Row (same horizontal width) */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {(foreignEnabled
                ? [
                    { id: 'tr', label: '🇹🇷 Türkçe' },
                    { id: 'en', label: '🇬🇧 EN' },
                    { id: 'other', label: '🌍 Diğer' },
                    { id: 'all', label: 'Tümü' }
                  ]
                : [{ id: 'tr', label: '🇹🇷 Türkçe (Varsayılan)' }]
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setLangFilter(item.id as LanguageFilter);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  className={`shrink-0 rounded-xl px-2.5 py-1.5 text-xs font-semibold border transition ${
                    langFilter === item.id ? 'kb-accent-btn border-transparent' : 'kb-surface-2 hover:opacity-90'
                  }`}
                >
                  {item.label}
                </button>
              ))}

              {!foreignEnabled && (
                <button
                  type="button"
                  onClick={() => onNavigateTab?.('settings')}
                  className="shrink-0 inline-flex items-center gap-1 rounded-xl border border-amber-500/40 bg-amber-500/10 px-2.5 py-1.5 text-xs font-semibold text-amber-300 hover:bg-amber-500/20"
                  title="Türkçe olmayan ve yabancı kitapları Ayarlardan etkinleştirin"
                >
                  🔒 Yabancı Kitaplar Kapalı (Ayarlardan Aç)
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setOnlyOriginalBooks((v) => !v);
                  setVisibleCount(PAGE_SIZE);
                }}
                className={`shrink-0 inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-bold transition ${
                  onlyOriginalBooks
                    ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300 shadow'
                    : 'kb-surface-2 hover:opacity-90'
                }`}
              >
                ✅ Orijinal Kitaplar
              </button>

              <button
                type="button"
                onClick={() => openPublisherModal(null)}
                className="shrink-0 inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-semibold kb-surface-2 hover:opacity-90"
              >
                <Building2 className="h-3.5 w-3.5 text-sky-400" />
                Yayıncılar
              </button>

              <button
                type="button"
                onClick={() => setShowAdvancedFilters((v) => !v)}
                className="shrink-0 inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition"
                style={{
                  backgroundColor: showAdvancedFilters ? 'var(--kb-accent)' : 'var(--kb-surface-2)',
                  borderColor: showAdvancedFilters ? 'var(--kb-accent)' : 'var(--kb-border)',
                  color: showAdvancedFilters ? 'var(--kb-accent-text)' : 'var(--kb-text)'
                }}
              >
                <Filter className="h-3.5 w-3.5" />
                <span>Filtreler</span>
              </button>
            </div>
          </div>

          {/* Instagram Circular Stories Bar (w-full directly under Horizontal Search Bar) */}
          <div className="w-full flex items-center gap-3 overflow-x-auto pb-1.5 pt-0.5">
            <button
              type="button"
              onClick={() => {
                setReelsInitialFilter('all');
                setReelsOpen(true);
              }}
              className="flex flex-col items-center gap-1 shrink-0 group"
            >
              <div
                className="p-[2.5px] rounded-full shadow-lg group-hover:scale-105 transition"
                style={{ background: 'linear-gradient(45deg, #f09433, #e6683c, #dc2743, #cc2366, #bc1888)' }}
              >
                <div className="h-14 w-14 rounded-full bg-slate-950 border-2 border-slate-950 flex items-center justify-center text-2xl">
                  🎬
                </div>
              </div>
              <span className="text-[11px] font-extrabold text-pink-400 max-w-[66px] truncate">
                Reels
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setReelsInitialFilter('egitim-video');
                setReelsOpen(true);
              }}
              className="flex flex-col items-center gap-1 shrink-0 group"
            >
              <div
                className="p-[2.5px] rounded-full shadow-lg group-hover:scale-105 transition"
                style={{ background: 'linear-gradient(45deg, #10b981, #06b6d4, #3b82f6)' }}
              >
                <div className="h-14 w-14 rounded-full bg-slate-950 border-2 border-slate-950 flex items-center justify-center text-2xl">
                  🎞️
                </div>
              </div>
              <span className="text-[11px] font-extrabold text-emerald-400 max-w-[74px] truncate">
                Eğitim 2-5dk
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (subGenreFilter === 'Teknoloji ve Yazılım') {
                  setSubGenreFilter('all');
                } else {
                  setMainCategoryFilter('all');
                  setSubGenreFilter('Teknoloji ve Yazılım');
                }
                setVisibleCount(PAGE_SIZE);
              }}
              className="flex flex-col items-center gap-1 shrink-0 group"
            >
              <div
                className={`p-[2.5px] rounded-full transition group-hover:scale-105 ${
                  subGenreFilter === 'Teknoloji ve Yazılım' ? 'shadow-lg' : 'opacity-90 hover:opacity-100'
                }`}
                style={{
                  background:
                    subGenreFilter === 'Teknoloji ve Yazılım'
                      ? 'linear-gradient(45deg, #38bdf8, #2563eb, #6366f1)'
                      : 'linear-gradient(45deg, rgba(56,189,248,0.55), rgba(37,99,235,0.55))'
                }}
              >
                <div className="h-14 w-14 rounded-full bg-slate-950 border-2 border-slate-950 flex items-center justify-center text-2xl">
                  💻
                </div>
              </div>
              <span
                className={`text-[11px] max-w-[66px] truncate ${
                  subGenreFilter === 'Teknoloji ve Yazılım' ? 'font-extrabold text-sky-400' : 'kb-muted font-medium'
                }`}
              >
                Teknoloji
              </span>
            </button>

            {[
              { id: 'all', label: 'Tümü', emoji: '🌟' },
              { id: 'dini-eserler', label: 'Dini', emoji: '🕌' },
              { id: 'egitim', label: 'Eğitim', emoji: '🎓' },
              { id: 'oyun-eglence', label: 'Oyun/Fıkra', emoji: '🎲' },
              { id: 'turk-film', label: 'Filmler', emoji: '🎬' },
              { id: 'orijinal-klasik', label: 'Klasikler', emoji: '📜' },
              { id: 'yapay-zeka', label: 'Yapay Zeka', emoji: '🤖' },
              { id: 'yabanci-kaynak', label: 'Yabancı', emoji: '🌍' },
              { id: 'hedef-kitle', label: 'Çocuk', emoji: '🧸' }
            ]
              .filter(
                (pill) =>
                  (pill.id !== 'yabanci-kaynak' || foreignEnabled) &&
                  (pill.id === 'all' || availableCategories.includes(pill.id as MainCategory))
              )
              .map((pill) => {
                const active = mainCategoryFilter === pill.id && subGenreFilter === 'all';
                return (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => {
                      setMainCategoryFilter(pill.id as MainCategory | 'all');
                      setSubGenreFilter('all');
                      setVisibleCount(PAGE_SIZE);
                    }}
                    className="flex flex-col items-center gap-1 shrink-0 group"
                  >
                    <div
                      className={`p-[2.5px] rounded-full transition group-hover:scale-105 ${
                        active ? 'shadow-lg' : 'opacity-90 hover:opacity-100'
                      }`}
                      style={{
                        background: active
                          ? 'linear-gradient(45deg, #f09433, #e6683c, #dc2743, #cc2366, #bc1888)'
                          : 'linear-gradient(45deg, rgba(240,148,51,0.55), rgba(220,39,67,0.55), rgba(188,24,136,0.55))'
                      }}
                    >
                      <div className="h-14 w-14 rounded-full bg-slate-950 border-2 border-slate-950 flex items-center justify-center text-2xl">
                        {pill.emoji}
                      </div>
                    </div>
                    <span
                      className={`text-[11px] max-w-[66px] truncate ${active ? 'font-extrabold' : 'kb-muted font-medium'}`}
                      style={active ? { color: '#f43f5e' } : undefined}
                    >
                      {pill.label}
                    </span>
                  </button>
                );
              })}

            {/* Mobile / Tablet Quick-Action Stories */}
            <button
              type="button"
              onClick={() => setImportOpen(true)}
              className="flex lg:hidden flex-col items-center gap-1 shrink-0"
            >
              <div
                className="p-[2.5px] rounded-full"
                style={{ background: 'linear-gradient(45deg, #38bdf8, #818cf8)' }}
              >
                <div className="h-14 w-14 rounded-full bg-slate-950 flex items-center justify-center text-sky-400">
                  <FileUp className="h-6 w-6" />
                </div>
              </div>
              <span className="text-[11px] font-semibold">PDF Ekle</span>
            </button>

            <button
              type="button"
              onClick={() => openMessagesHub('ai')}
              className="flex lg:hidden flex-col items-center gap-1 shrink-0"
            >
              <div
                className="p-[2.5px] rounded-full"
                style={{ background: 'linear-gradient(45deg, #25D366, #008069)' }}
              >
                <div className="h-14 w-14 rounded-full bg-slate-950 flex items-center justify-center text-[#25D366]">
                  <MessageCircle className="h-6 w-6" />
                </div>
              </div>
              <span className="text-[11px] font-semibold">Mesaj/YZ</span>
            </button>

            <button
              type="button"
              onClick={() => setCustomizeOpen(true)}
              className="flex flex-col items-center gap-1 shrink-0"
            >
              <div
                className="p-[2.5px] rounded-full"
                style={{ background: 'linear-gradient(45deg, #ec4899, #8b5cf6)' }}
              >
                <div className="h-14 w-14 rounded-full bg-slate-950 flex items-center justify-center text-pink-400">
                  <Sparkles className="h-6 w-6" />
                </div>
              </div>
              <span className="text-[11px] font-semibold">Duygu/Süre</span>
            </button>
          </div>

          {/* Inbox Reply Notification Banner */}
          {unreadInboxCount > 0 && (
            <button
              type="button"
              onClick={() => openMessagesHub('inbox')}
              className="w-full rounded-2xl border border-[#00a884]/50 bg-[#00a884]/15 px-4 py-2.5 flex items-center justify-between gap-2 text-xs font-bold text-emerald-200 hover:bg-[#00a884]/25 transition text-left"
            >
              <span>📬 Gelen Kutunuzda {unreadInboxCount} okunmamış kurucu mesajı / yanıt bildirimi var!</span>
              <span className="shrink-0 rounded-full bg-[#00a884] px-2.5 py-0.5 text-[10px] font-black text-slate-950">
                Görüntüle →
              </span>
            </button>
          )}

          {/* Personalized Greeting Compact Card */}
          <div
            className="kb-surface border p-3.5 sm:p-4 shadow space-y-2"
            style={{
              background:
                'linear-gradient(135deg, var(--kb-surface), color-mix(in srgb, #e1306c 6%, var(--kb-surface-2)))'
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="rounded-full bg-amber-500/15 border border-amber-500/35 px-2.5 py-0.5 text-[10px] font-bold text-amber-300">
                  {greeting.timeBadge}
                </span>
                {greeting.kidEmoji && <span className="text-sm">{greeting.kidEmoji}</span>}
                <button
                  type="button"
                  onClick={() => setGreetingSeed((s) => s + 1)}
                  className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[10px] kb-muted hover:opacity-100"
                >
                  <Dices className="h-3 w-3" /> Yeni Mesaj
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSpecialDay(activeSpecialDay || ALL_SPECIAL_DAYS[0]);
                    setSpecialDaysOpen(true);
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-rose-500/35 bg-rose-500/10 px-2 py-0.5 text-[10px] font-bold text-rose-300"
                >
                  <CalendarHeart className="h-3 w-3" /> Özel Günler ({ALL_SPECIAL_DAYS.length})
                </button>
              </div>
              <span className="text-[11px] kb-muted">Bugün {todayMinutes} dk • Biten: {finishedCount}</span>
            </div>
            <h2 className="text-base sm:text-lg font-bold">{greeting.headline}</h2>
            <p className="text-xs leading-relaxed kb-muted">{greeting.mainLine}</p>
            {greeting.personalBadgeLine && (
              <p className="text-[11px] leading-relaxed rounded-xl border border-white/10 bg-black/15 px-3 py-1.5 text-amber-200/95">
                {greeting.personalBadgeLine}
              </p>
            )}

        {/* Collapsible Advanced Filters (Subgenre / Status / Shelves / Age) */}
        {showAdvancedFilters && (
          <div className="pt-2 border-t grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs" style={{ borderColor: 'var(--kb-border)' }}>
            <select
              value={mainCategoryFilter}
              onChange={(e) => {
                setMainCategoryFilter(e.target.value as MainCategory | 'all');
                setVisibleCount(PAGE_SIZE);
              }}
              className="rounded-xl border px-3 py-2 text-xs outline-none"
              style={{
                backgroundColor: 'var(--kb-surface-2)',
                borderColor: 'var(--kb-border)',
                color: 'var(--kb-text)'
              }}
            >
              <option value="all">Tüm Ana Kategoriler</option>
              {availableCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {MAIN_CATEGORY_LABELS[cat]}
                </option>
              ))}
            </select>

            <select
              value={subGenreFilter}
              onChange={(e) => {
                setSubGenreFilter(e.target.value as SubGenre | 'all');
                setVisibleCount(PAGE_SIZE);
              }}
              className="rounded-xl border px-3 py-2 text-xs outline-none"
              style={{
                backgroundColor: 'var(--kb-surface-2)',
                borderColor: 'var(--kb-border)',
                color: 'var(--kb-text)'
              }}
            >
              <option value="all">Tüm Alt Türler</option>
              {availableSubGenres.map((sg) => (
                <option key={sg} value={sg}>
                  {sg}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as 'all' | ReadingStatus);
                setVisibleCount(PAGE_SIZE);
              }}
              className="rounded-xl border px-3 py-2 text-xs outline-none"
              style={{
                backgroundColor: 'var(--kb-surface-2)',
                borderColor: 'var(--kb-border)',
                color: 'var(--kb-text)'
              }}
            >
              <option value="all">Okuma Durumu: Tümü</option>
              <option value="okunacak">📌 Okunacak</option>
              <option value="okunuyor">📖 Okunuyor</option>
              <option value="bitti">✅ Bitti</option>
            </select>

            <select
              value={shelfFilter}
              onChange={(e) => {
                setShelfFilter(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              className="rounded-xl border px-3 py-2 text-xs outline-none"
              style={{
                backgroundColor: 'var(--kb-surface-2)',
                borderColor: 'var(--kb-border)',
                color: 'var(--kb-text)'
              }}
            >
              <option value="all">Raflar: Tümü</option>
              {Object.keys(shelves).map((sName) => (
                <option key={sName} value={sName}>
                  🗂️ {sName} ({shelves[sName].length})
                </option>
              ))}
            </select>

            {!user.adult18Unlocked && user.ageGroup !== '0-5' && user.ageGroup !== '5-10' && (
              <label
                className="sm:col-span-2 lg:col-span-4 flex items-center gap-2 rounded-xl border px-3 py-2 cursor-pointer"
                style={{
                  backgroundColor: 'var(--kb-surface-2)',
                  borderColor: 'var(--kb-border)',
                  color: 'var(--kb-text)'
                }}
              >
                <input
                  type="checkbox"
                  checked={strictAgeFilter}
                  onChange={(e) => {
                    setStrictAgeFilter(e.target.checked);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  className="accent-amber-500"
                />
                <span>Yalnızca yaş grubuma uygun kitapları göster ({user.ageGroup})</span>
              </label>
            )}
          </div>
        )}

        {(selectedMoods.length > 0 || selectedDuration !== 'all') && (
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            {selectedMoods.map((m) => (
              <span
                key={m}
                className="rounded-full bg-amber-500/20 border border-amber-500/40 px-2.5 py-0.5 text-[11px] text-amber-200"
              >
                {MOOD_LABELS[m].emoji} {MOOD_LABELS[m].label}
              </span>
            ))}
            {selectedDuration !== 'all' && (
              <span className="rounded-full bg-emerald-500/20 border border-emerald-500/40 px-2.5 py-0.5 text-[11px] text-emerald-200">
                ⏱️ {DURATION_LABELS[selectedDuration].label}
              </span>
            )}
          </div>
        )}
          </div>

      {/* Active Special Day / Mourning Commemoration Banner */}
      {activeSpecialDay && (
        <div
          className={`kb-surface border p-4 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            activeSpecialDay.kind === 'mourning' || activeSpecialDay.kind === 'commemoration'
              ? 'border-rose-500/40 bg-slate-950/75'
              : 'border-red-500/40 bg-red-950/20'
          }`}
        >
          <div className="flex items-start gap-3">
            {activeSpecialDay.showTurkishFlag && <TurkishFlagSvg className="w-12 h-8 mt-0.5" />}
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-white">{activeSpecialDay.headline}</span>
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
                  📅 {activeSpecialDay.exactDateLabel}
                </span>
              </div>
              <p className="text-xs text-slate-200/90 mt-1 leading-relaxed">
                {activeSpecialDay.meaningAndImportance}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setSelectedSpecialDay(activeSpecialDay);
              setSpecialDaysOpen(true);
            }}
            className="shrink-0 rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20 transition"
          >
            Tüm Özel Günler →
          </button>
        </div>
      )}

      {/* Okumaya Devam Et (Unfinished Books Shelf) */}
      {continueReadingItems.length > 0 && (
        <div className="kb-surface border p-4 shadow-md space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm sm:text-base font-bold flex items-center gap-2">
              <PlayCircle className="h-4 w-4 text-amber-400" />
              <span>Okumaya Devam Et</span>
              <span className="text-xs font-normal kb-muted">({continueReadingItems.length} yarım kalan kitap)</span>
            </h3>
            <span className="text-[11px] kb-muted hidden sm:inline">Kaldığın sayfadan tek dokunuşla aç</span>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-1.5">
            {continueReadingItems.map(({ book, progress }) => {
              const totalPg = Math.max(1, book.pageCount || 1);
              const curPg = Math.min(totalPg, (progress.pageIndex || 0) + 1);
              const pct = Math.min(100, Math.max(1, Math.round((curPg / totalPg) * 100)));
              return (
                <div
                  key={`continue_${book.id}`}
                  className="kb-surface-2 relative min-w-[230px] max-w-[260px] shrink-0 rounded-2xl border p-3 transition hover:border-amber-500/50"
                >
                  <button
                    type="button"
                    aria-label="Kaldığım yerden devam et kartını kapat"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      dismissContinueBook(book.id);
                    }}
                    onTouchEnd={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      dismissContinueBook(book.id);
                    }}
                    className="absolute top-2 right-2 z-10 h-7 w-7 rounded-lg bg-white/10 hover:bg-white/25 active:scale-95 flex items-center justify-center text-slate-300 touch-manipulation cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onSelectBook(book, progress.pageIndex || 0)}
                    className="w-full text-left flex items-center gap-3 pr-7"
                  >
                    <BookCoverArt book={book} variant="mini" className="h-14 w-11 rounded-xl shrink-0" />
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <span className="inline-block rounded-full bg-amber-500/20 border border-amber-500/40 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                        %{pct} • S.{curPg}/{totalPg}
                      </span>
                      <div>
                        <p className="text-xs font-bold line-clamp-1">{book.title}</p>
                        <p className="text-[11px] kb-muted line-clamp-1">
                          {book.author}
                          {book.isOriginalBook ? ' • ✅ Orijinal' : ''}
                        </p>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-black/25 overflow-hidden">
                        <div className="h-full rounded-full bg-amber-500" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs kb-muted px-1">
        <span>
          Gösterilen: <strong style={{ color: 'var(--kb-accent)' }}>{displayedItems.length}</strong> /{' '}
          <strong>{rankedList.length}</strong> eser
        </span>
        <span>Okumaya veya sesli dinlemeye başlamak için bir esere tıklayın</span>
      </div>

      {/* Seni Tanıyalım (Cold Start) + İlk Çalma/Okuma Listeleri (Daily Mix, Haftalık Keşif, Radyo) */}
      <div className="kb-surface border rounded-2xl p-4 space-y-3 shadow">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-extrabold flex items-center gap-1.5">
              <span>🎧 Senin İçin İlk Karışım Listeleri</span>
              {signals.coldStart.completed && (
                <span className="rounded-full bg-[#1DB954]/20 border border-[#1DB954]/40 px-2 py-0.5 text-[10px] font-bold text-[#1DB954]">
                  ✓ Kişiselleştirildi
                </span>
              )}
            </h3>
            <p className="text-[11px] kb-muted">
              {signals.coldStart.completed
                ? 'Seçtiğiniz yazarlar, ruh hali ve etkileşimlerinize göre hazırlanan listeler.'
                : 'Algoritmayı başlatmak ve zevk haritanızı çizmek için “Seni Tanıyalım” sihirbazını çalıştırın.'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {selectedMixId && (
              <button
                type="button"
                onClick={() => setSelectedMixId(null)}
                className="rounded-xl border px-2.5 py-1.5 text-[11px] font-bold kb-surface-2"
              >
                Listeyi Kapat
              </button>
            )}
            <button
              type="button"
              onClick={() => setKnowYouOpen(true)}
              className="rounded-full bg-[#1DB954] px-3.5 py-1.5 text-xs font-extrabold text-black hover:bg-[#1ed760] transition shadow"
            >
              🎯 {signals.coldStart.completed ? 'Zevkini Güncelle' : 'Seni Tanıyalım (Başlat)'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {smartMixes.map((mix) => {
            const active = selectedMixId === mix.id;
            return (
              <button
                key={mix.id}
                type="button"
                onClick={() => setSelectedMixId((cur) => (cur === mix.id ? null : mix.id))}
                className={`rounded-2xl border p-3 text-left transition ${
                  active ? 'ring-2 ring-[#1DB954] border-[#1DB954]' : 'border-white/10 hover:border-white/25'
                }`}
                style={{
                  background: `linear-gradient(145deg, ${mix.gradient[0]}38, var(--kb-surface-2))`
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xl">{mix.emoji}</span>
                  <span className="rounded bg-black/40 px-1.5 py-0.5 text-[9px] font-bold text-white/90">
                    {mix.books.length} eser
                  </span>
                </div>
                <div className="text-xs font-extrabold mt-2 line-clamp-1">{mix.title}</div>
                <div className="text-[10px] kb-muted line-clamp-1 mt-0.5">{mix.subtitle}</div>
              </button>
            );
          })}
        </div>
      </div>

      {feedbackToast && (
        <div className="kb-surface border border-amber-400/50 rounded-2xl px-4 py-2.5 flex items-center justify-between gap-3 text-xs shadow-lg">
          <span className="font-semibold">{feedbackToast.message}</span>
          <div className="flex items-center gap-2 shrink-0">
            {feedbackToast.undoBookId && (
              <button
                type="button"
                onClick={() => {
                  updateSignals(undoBookFeedback(signals, feedbackToast.undoBookId!));
                  setFeedbackToast(null);
                }}
                className="rounded-lg bg-amber-400 px-2.5 py-1 text-[11px] font-extrabold text-slate-950"
              >
                Geri Al
              </button>
            )}
            <button
              type="button"
              onClick={() => setFeedbackToast(null)}
              className="kb-muted hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Book Grid */}
      {displayedItems.length === 0 ? (
        <div className="kb-surface border p-10 text-center">
          <p className="text-lg font-semibold">Seçtiğiniz filtrelere uygun kitap bulunamadı.</p>
          <p className="text-xs kb-muted mt-1">
            Dil veya raf filtresini genişleterek tüm kitaplara dönebilirsiniz.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {displayedItems.map(({ book, score, reason }) => {
            const progress = analytics.readingProgress[book.id];
            const isFav = (shelves.Favorilerim || []).includes(book.id);
            const isSavedLater = (shelves['Sonra Okuyacaklarım'] || []).includes(book.id);
            const pub = getPublisherById(book.publisherId);
            const isFavoriteAccount = signals.favoritePublisherIds.includes(pub.id);
            const isInterested = signals.interestedBookIds.includes(book.id);
            const bookComments = signals.commentsByBookId[book.id] || [];
            const menuOpen = openMenuBookId === book.id;
            const commentsOpen = openCommentBookId === book.id;

            return (
              <div
                key={book.id}
                className="kb-surface group relative flex flex-col border rounded-2xl overflow-hidden text-left hover:-translate-y-0.5 transition shadow-lg"
              >
                {/* Instagram Post Header: Clickable Publisher Account + Three-Dot Feedback Menu */}
                <div className="px-3.5 py-2.5 flex items-center justify-between gap-2 border-b" style={{ borderColor: 'var(--kb-border)' }}>
                  <button
                    type="button"
                    onClick={() => openPublisherModal(pub.id)}
                    className="flex items-center gap-2 min-w-0 text-left hover:opacity-85 transition"
                    title={`${pub.name} hesabını aç ve diğer kitaplarını gör`}
                  >
                    <div
                      className="p-[1.5px] rounded-full shrink-0"
                      style={{ background: `linear-gradient(45deg, ${pub.palette[0]}, ${pub.palette[1]})` }}
                    >
                      <div className="h-8 w-8 rounded-full bg-slate-950 flex items-center justify-center text-sm font-bold text-white">
                        {pub.avatarEmoji}
                      </div>
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate flex items-center gap-1">
                        <span className="truncate">{book.publisher || pub.name}</span>
                        {pub.verified && (
                          <span className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full bg-[#1877F2] text-white">
                            <Check className="h-2.5 w-2.5" />
                          </span>
                        )}
                        {isFavoriteAccount && (
                          <span className="rounded bg-amber-500/20 border border-amber-400/50 px-1 py-0.5 text-[9px] font-extrabold text-amber-300 shrink-0">
                            ⭐ Favori
                          </span>
                        )}
                      </p>
                      <p className="text-[10px] kb-muted truncate">{book.author} • {book.subGenre}</p>
                    </div>
                  </button>

                  <div className="flex items-center gap-1 shrink-0 relative">
                    {viewTab === 'for-you' ? (
                      <span className="rounded-full bg-pink-500/15 border border-pink-500/35 px-2 py-0.5 text-[10px] font-bold text-pink-300">
                        %{score} Uyum
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-500/15 border border-amber-500/35 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        {book.rating}
                      </span>
                    )}

                    <button
                      type="button"
                      aria-label="Gönderi geri bildirim menüsü"
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenMenuBookId((cur) => (cur === book.id ? null : book.id));
                      }}
                      className="rounded-lg p-1.5 hover:bg-white/10 transition"
                      title="İlgileniyorum / İlgilenmiyorum / Sessize Al / Engelle"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </button>

                    {menuOpen && (
                      <div
                        className="kb-surface absolute right-0 top-9 z-40 w-64 rounded-2xl border p-1.5 shadow-2xl text-xs space-y-0.5"
                        style={{ borderColor: 'var(--kb-border)' }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            updateSignals(markBookInterested(signals, book));
                            setOpenMenuBookId(null);
                            showFeedbackToast(`👍 "${book.subGenre}" benzeri eserler akışta artırılacak.`);
                          }}
                          className="w-full flex items-center gap-2 rounded-xl px-2.5 py-2 hover:bg-emerald-500/15 text-emerald-300 font-semibold text-left"
                        >
                          <ThumbsUp className="h-3.5 w-3.5 shrink-0" />
                          <span>{isInterested ? 'İlgileniyorum (İşaretli)' : 'İlgileniyorum (Artır)'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            updateSignals(markBookNotInterested(signals, book));
                            setOpenMenuBookId(null);
                            showFeedbackToast(`👎 "${book.title}" gizlendi ve benzerleri azaltıldı.`, book.id);
                          }}
                          className="w-full flex items-center gap-2 rounded-xl px-2.5 py-2 hover:bg-rose-500/15 text-rose-300 font-semibold text-left"
                        >
                          <ThumbsDown className="h-3.5 w-3.5 shrink-0" />
                          <span>İlgilenmiyorum (Gizle &amp; Azalt)</span>
                        </button>
                        <div className="my-1 border-t" style={{ borderColor: 'var(--kb-border)' }} />
                        <button
                          type="button"
                          onClick={() => {
                            updateSignals(toggleFavoritePublisher(signals, pub.id));
                            setOpenMenuBookId(null);
                            showFeedbackToast(
                              isFavoriteAccount
                                ? `${pub.name} Favorilerden çıkarıldı.`
                                : `⭐ ${pub.name} Favorilere eklendi (en üstte gösterilecek).`
                            );
                          }}
                          className="w-full flex items-center gap-2 rounded-xl px-2.5 py-2 hover:bg-amber-500/15 text-amber-300 font-semibold text-left"
                        >
                          <Star className="h-3.5 w-3.5 shrink-0" />
                          <span>{isFavoriteAccount ? 'Favorilerden Çıkar' : 'Hesabı Favorilere Ekle'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            updateSignals(toggleMutePublisher(signals, pub.id));
                            setOpenMenuBookId(null);
                            showFeedbackToast(`🔇 ${pub.name} sessize alındı (takipten çıkmadan gizlendi).`);
                          }}
                          className="w-full flex items-center gap-2 rounded-xl px-2.5 py-2 hover:bg-white/10 text-left"
                        >
                          <VolumeX className="h-3.5 w-3.5 shrink-0 text-sky-300" />
                          <span>Hesabı Sessize Al</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            updateSignals(toggleBlockPublisher(signals, pub.id));
                            setOpenMenuBookId(null);
                            showFeedbackToast(`🚫 ${pub.name} engellendi.`);
                          }}
                          className="w-full flex items-center gap-2 rounded-xl px-2.5 py-2 hover:bg-rose-500/15 text-rose-400 text-left"
                        >
                          <ShieldBan className="h-3.5 w-3.5 shrink-0" />
                          <span>Hesabı Engelle</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            updateSignals(addMutedKeyword(signals, book.subGenre));
                            setOpenMenuBookId(null);
                            showFeedbackToast(`🏷️ "${book.subGenre}" etiketi filtreye eklendi.`);
                          }}
                          className="w-full flex items-center gap-2 rounded-xl px-2.5 py-2 hover:bg-white/10 text-left"
                        >
                          <Filter className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                          <span className="truncate">"{book.subGenre}" Kelimesini Filtrele</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Instagram Post Media: Custom Illustrated Book Cover */}
                <button
                  type="button"
                  onClick={() => onSelectBook(book)}
                  className="relative w-full text-left overflow-hidden focus:outline-none"
                >
                  <BookCoverArt book={book} variant="card" className="h-60 w-full transition duration-300 group-hover:scale-[1.02]" />
                  <div className="pointer-events-none absolute bottom-2.5 right-2.5 z-20 flex flex-wrap gap-1 justify-end">
                    <span className="rounded-md bg-slate-950/75 backdrop-blur-sm px-2 py-0.5 text-[10px] font-bold text-white uppercase">
                      {book.isLocalImport
                        ? book.sourceFormat?.toUpperCase() || 'YEREL'
                        : LANGUAGE_LABELS[book.language]}
                    </span>
                    {book.tvSeriesInfo && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-rose-950/85 px-2 py-0.5 text-[10px] font-semibold text-rose-200">
                        <Film className="h-3 w-3" />
                        Film
                      </span>
                    )}
                    {book.isAiGenerated && (
                      <span className="rounded-md bg-violet-950/85 px-2 py-0.5 text-[10px] font-semibold text-violet-200">
                        🤖 YZ
                      </span>
                    )}
                    {book.isImageOnly && (
                      <span className="rounded-md bg-pink-950/85 px-2 py-0.5 text-[10px] font-bold text-pink-200">
                        🖼️ Görsel
                      </span>
                    )}
                    {!book.isImageOnly && book.illustratedPageCount && book.illustratedPageCount > 0 && (
                      <span className="rounded-md bg-emerald-950/85 px-2 py-0.5 text-[10px] font-semibold text-emerald-200">
                        🎨 {book.illustratedPageCount}
                      </span>
                    )}
                    {book.isAdult18Plus && (
                      <span className="rounded-md bg-rose-600 px-2 py-0.5 text-[10px] font-bold text-white">
                        +18
                      </span>
                    )}
                  </div>
                </button>

                {/* Instagram Action Icon Bar */}
                <div className="px-3.5 pt-2.5 pb-1 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onToggleShelf('Favorilerim', book.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold transition active:scale-90"
                      style={{ color: isFav ? '#ED4956' : 'var(--kb-text)' }}
                      title={isFav ? 'Favorilerden çıkar' : 'Beğen ve favorilere ekle'}
                    >
                      <Heart className={`h-5 w-5 ${isFav ? 'fill-[#ED4956] text-[#ED4956]' : ''}`} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectBook(book)}
                      className="inline-flex items-center gap-1 text-xs font-semibold hover:opacity-80"
                      style={{ color: 'var(--kb-text)' }}
                      title="Kitabı Oku"
                    >
                      <BookOpen className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setOpenCommentBookId((cur) => (cur === book.id ? null : book.id))
                      }
                      className="inline-flex items-center gap-1 text-xs font-semibold hover:opacity-80"
                      style={{ color: commentsOpen ? 'var(--kb-accent)' : 'var(--kb-text)' }}
                      title="Yorum yap ve incelemeleri gör"
                    >
                      <MessageSquarePlus className="h-4 w-4" />
                      {bookComments.length > 0 && (
                        <span className="text-[11px]">{bookComments.length}</span>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => openMessagesHub('ai')}
                      className="inline-flex items-center gap-1 text-xs font-semibold hover:opacity-80"
                      style={{ color: '#00a884' }}
                      title="Yapay Zekâya sor"
                    >
                      <MessageCircle className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        updateSignals(markBookInterested(signals, book));
                        showFeedbackToast(`👍 "${book.title}" benzeri kitaplar öne çıkarılacak.`);
                      }}
                      className={`inline-flex items-center gap-1 text-xs font-semibold transition ${
                        isInterested ? 'text-emerald-400' : 'kb-muted hover:text-emerald-300'
                      }`}
                      title="İlgileniyorum"
                    >
                      <ThumbsUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleShelf('Sonra Okuyacaklarım', book.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold transition active:scale-90"
                      style={{ color: isSavedLater ? 'var(--kb-accent)' : 'var(--kb-text)' }}
                      title={isSavedLater ? 'Kaydedilenlerden çıkar' : 'Okuma listesine kaydet'}
                    >
                      <Bookmark className={`h-5 w-5 ${isSavedLater ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                </div>

                {/* Instagram Post Caption */}
                <button
                  type="button"
                  onClick={() => onSelectBook(book)}
                  className="flex-1 px-3.5 pb-3.5 pt-1 text-left flex flex-col justify-between space-y-2 w-full"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold line-clamp-2 flex-1">{book.title}</h3>
                      {book.isOriginalBook && (
                        <span className="shrink-0 rounded-md bg-emerald-500/20 border border-emerald-400/50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                          {book.tvSeriesInfo?.mediaType === 'film' ? '📖 Orijinal Kitaplı' : '✅ Orijinal Kitap'}
                        </span>
                      )}
                    </div>
                    <p className="text-xs kb-muted line-clamp-2 mt-1 leading-relaxed">
                      {book.synopsis}
                    </p>
                  </div>

                  <div className="space-y-1.5 pt-1.5 border-t w-full" style={{ borderColor: 'var(--kb-border)' }}>
                    <div className="text-[11px] truncate" style={{ color: 'var(--kb-accent-2)' }}>💡 {reason}</div>
                    <div className="flex items-center justify-between text-[11px] kb-muted">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {book.estimatedMinutes} dk • {book.pageCount} syf
                      </span>
                      <span className="font-bold" style={{ color: 'var(--kb-accent)' }}>
                        Aç →
                      </span>
                    </div>
                    {progress && (
                      <div className="text-[10px] text-sky-300">
                        Kaldığın yer: {progress.pageIndex + 1}/{book.pageCount}
                        {progress.cfi ? ` • ${progress.cfi}` : ''}
                      </div>
                    )}
                  </div>
                </button>

                {/* Inline Book Comments Drawer */}
                {commentsOpen && (
                  <div
                    className="px-3.5 pb-3.5 pt-2 border-t space-y-2 text-xs"
                    style={{ borderColor: 'var(--kb-border)', backgroundColor: 'var(--kb-surface-2)' }}
                  >
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const txt = commentInputs[book.id] || '';
                        if (!txt.trim()) return;
                        updateSignals(addBookComment(signals, book, user.username || user.fullName, txt));
                        setCommentInputs((prev) => ({ ...prev, [book.id]: '' }));
                      }}
                      className="flex items-center gap-1.5"
                    >
                      <input
                        type="text"
                        value={commentInputs[book.id] || ''}
                        onChange={(e) =>
                          setCommentInputs((prev) => ({ ...prev, [book.id]: e.target.value }))
                        }
                        placeholder="Kitap hakkında yorum ekle..."
                        className="kb-surface flex-1 rounded-xl border px-2.5 py-1.5 text-xs outline-none"
                        style={{ color: 'var(--kb-text)' }}
                      />
                      <button
                        type="submit"
                        className="kb-accent-btn rounded-xl px-2.5 py-1.5 inline-flex items-center gap-1 font-bold"
                      >
                        <Send className="h-3 w-3" />
                      </button>
                    </form>

                    {bookComments.length === 0 ? (
                      <p className="text-[11px] kb-muted">İlk yorumu siz bırakın — yorumlar öneri algoritmasını iyileştirir.</p>
                    ) : (
                      <div className="space-y-1.5 max-h-28 overflow-y-auto">
                        {bookComments.map((c) => (
                          <div key={c.id} className="rounded-lg bg-black/20 px-2.5 py-1.5 text-[11px]">
                            <span className="font-bold">{c.authorName}: </span>
                            <span>{c.text}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {visibleCount < rankedList.length && (
        <div className="flex justify-center pt-2 pb-6">
          <button
            type="button"
            onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
            className="kb-accent-btn px-6 py-3 text-sm shadow-lg"
          >
            Daha Fazla Kitap Göster ({rankedList.length - visibleCount} kitap daha var)
          </button>
        </div>
      )}
        </div>

        {/* RIGHT INSTAGRAM SIDEBAR: User + Suggested Publishers (Desktop XL) */}
        <aside className="hidden xl:flex w-72 shrink-0 flex-col gap-5 sticky top-20 py-2">
          {/* Current User Profile Switch Row */}
          <div className="kb-surface border rounded-2xl p-3.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              {avatarSrc ? (
                <img
                  src={avatarSrc}
                  alt={user.fullName}
                  className="h-10 w-10 shrink-0 rounded-full object-cover border border-white/15 bg-slate-900"
                />
              ) : (
                <div className="h-10 w-10 shrink-0 rounded-full bg-[#1D9BF0] text-white flex items-center justify-center font-black text-sm">
                  {(user.fullName || 'U').charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-xs font-bold truncate">
                  {user.username.toLowerCase().replace(/\s+/g, '_')}
                </p>
                <p className="text-[11px] kb-muted truncate">{user.fullName}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab?.('analytics')}
              className="text-xs font-bold text-[#0095F6] hover:underline shrink-0"
            >
              Profil
            </button>
          </div>

          {/* Suggested Publisher Accounts */}
          <div className="kb-surface border rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold kb-muted">Senin için önerilen Yayıncılar</span>
              <button
                type="button"
                onClick={() => openPublisherModal(null)}
                className="text-[11px] font-bold hover:underline"
                style={{ color: 'var(--kb-text)' }}
              >
                Tümünü gör
              </button>
            </div>

            <div className="space-y-2.5">
              {visiblePublishers.slice(0, 6).map((pub) => {
                const isFollowed = followedPublisherIds.includes(pub.id);
                return (
                  <div key={pub.id} className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => openPublisherModal(pub.id)}
                      className="flex items-center gap-2.5 min-w-0 text-left hover:opacity-85"
                    >
                      <div
                        className="p-[1.5px] rounded-full shrink-0"
                        style={{ background: `linear-gradient(45deg, ${pub.palette[0]}, ${pub.palette[1]})` }}
                      >
                        <div className="h-9 w-9 rounded-full bg-slate-950 flex items-center justify-center text-base">
                          {pub.avatarEmoji}
                        </div>
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1 text-xs font-bold truncate">
                          <span className="truncate">{pub.name}</span>
                          {pub.verified && (
                            <span className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full bg-[#1877F2] text-white">
                              <Check className="h-2.5 w-2.5" />
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] kb-muted truncate">@{pub.handle} • {pub.followerLabel}</p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleFollowPublisher(pub.id)}
                      className={`shrink-0 text-[11px] font-bold px-2 py-1 rounded-lg transition ${
                        isFollowed ? 'kb-muted hover:text-rose-300' : 'text-[#0095F6] hover:bg-[#0095F6]/10'
                      }`}
                    >
                      {isFollowed ? 'Takipte' : 'Takip Et'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="px-2 text-[11px] kb-muted space-y-1">
            <div className="flex flex-wrap gap-x-2 gap-y-1">
              <button type="button" onClick={() => openPublisherModal(null)} className="hover:underline">
                Yayıncılar
              </button>
              <span>•</span>
              <button type="button" onClick={() => openMessagesHub('founder')} className="hover:underline">
                Kurucuya Yaz
              </button>
              <span>•</span>
              <button
                type="button"
                onClick={() => {
                  setSelectedSpecialDay(activeSpecialDay || ALL_SPECIAL_DAYS[0]);
                  setSpecialDaysOpen(true);
                }}
                className="hover:underline"
              >
                Özel Günler
              </button>
            </div>
            <p className="opacity-70">© 2026 KİTABIM BURADA</p>
          </div>
        </aside>
      </div>

      {/* Floating Bottom-Right Mesajlar & Gelen Kutusu Pill */}
      <button
        type="button"
        onClick={() => openMessagesHub(unreadInboxCount > 0 ? 'inbox' : 'ai')}
        className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-slate-900/95 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-2xl backdrop-blur-xl hover:scale-105 transition"
      >
        <span className="relative inline-flex">
          <MessageCircle className="h-5 w-5 text-[#00a884]" />
          {unreadInboxCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 rounded-full bg-rose-600 px-1 text-[9px] font-extrabold text-white leading-tight">
              {unreadInboxCount}
            </span>
          )}
        </span>
        <span>Mesajlar</span>
        <span className="hidden sm:inline text-[11px] text-emerald-300 font-semibold">
          {unreadInboxCount > 0 ? `• ${unreadInboxCount} Gelen Bildirimi` : '• YZ & İletişim'}
        </span>
      </button>

      {/* Özel Günler ve Anma Takvimi Modalı */}
      {specialDaysOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-6 backdrop-blur-sm"
          onClick={() => setSpecialDaysOpen(false)}
        >
          <div
            className="kb-surface border max-w-3xl w-full max-h-[88vh] overflow-y-auto p-4 sm:p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b pb-3" style={{ borderColor: 'var(--kb-border)' }}>
              <div className="flex items-center gap-2.5">
                <TurkishFlagSvg className="w-10 h-6" />
                <div>
                  <h3 className="text-base sm:text-lg font-bold">Türkiye Özel Günler, Resmi Tatiller ve Anma Takvimi</h3>
                  <p className="text-xs kb-muted">
                    Toplam {ALL_SPECIAL_DAYS.length} gün • Anma ve yas günlerinde saygılı tarihî anlatım uygulanır
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSpecialDaysOpen(false)}
                className="rounded-xl border p-2 kb-muted hover:opacity-100"
                style={{ borderColor: 'var(--kb-border)' }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {selectedSpecialDay && (
              <div
                className={`rounded-2xl border p-4 space-y-2 ${
                  selectedSpecialDay.kind === 'mourning' || selectedSpecialDay.kind === 'commemoration'
                    ? 'border-rose-500/40 bg-slate-950/75'
                    : 'border-red-500/40 bg-red-950/20'
                }`}
              >
                <div className="flex items-start gap-3">
                  {selectedSpecialDay.showTurkishFlag && <TurkishFlagSvg className="w-12 h-8 mt-0.5" />}
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm sm:text-base font-bold text-white">{selectedSpecialDay.headline}</span>
                      <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-200">
                        📅 {selectedSpecialDay.exactDateLabel}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                      {selectedSpecialDay.meaningAndImportance}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {ALL_SPECIAL_DAYS.map((day) => {
                const isSelected = selectedSpecialDay?.id === day.id;
                const isMourning = day.kind === 'mourning' || day.kind === 'commemoration';
                return (
                  <button
                    key={day.id}
                    type="button"
                    onClick={() => setSelectedSpecialDay(day)}
                    className={`rounded-xl border p-3 text-left transition ${
                      isSelected
                        ? 'border-amber-400 bg-amber-500/10'
                        : 'kb-surface-2 hover:border-white/30'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold">{day.name}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          isMourning
                            ? 'bg-slate-700/80 text-slate-200'
                            : 'bg-red-500/20 text-red-200'
                        }`}
                      >
                        {isMourning ? 'Anma / Tarihî Gün' : 'Kutlama / Bayram'}
                      </span>
                    </div>
                    <p className="text-[11px] kb-muted mt-1">{day.exactDateLabel}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
