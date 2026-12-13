import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnalyticsStore, Book, LanguageFilter, PageReactionEmoji, UserProfile } from './types/book';
import {
  APP_THEME_PRESETS,
  AppTheme,
  applyAppThemeToDom,
  loadSavedAppTheme,
  saveAppTheme
} from './types/appTheme';
import {
  AccessibilitySettings,
  COLORBLIND_TYPE_LABELS,
  ChatAccessibilityDetection,
  applyAccessibilityToDocument,
  loadAccessibilitySettings,
  saveAccessibilitySettings,
  shouldAutoEnableEasyModeForAge
} from './services/accessibilityService';
import {
  ReaderSettings,
  loadReaderSettings,
  saveReaderSettings
} from './types/readerSettings';
import {
  clearUserProfile,
  loadAnalytics,
  loadUserProfile,
  recordCurrentLoginHour,
  saveAnalytics,
  saveUserProfile
} from './utils/storage';
import { flushPendingRegistrationEmail } from './services/emailService';
import { listLocalBooks } from './services/localBooksDb';
import { getBookById } from './data/catalogBuilder';
import { buildEpubCfi } from './services/syncAndBackupService';
import {
  getPresetAvatarById,
  loadCustomAvatarDataUrl
} from './services/profileAvatarService';
import {
  AlgorithmSignalsStore,
  loadAlgorithmSignals,
  resetRecommendationHistory,
  saveAlgorithmSignals
} from './services/algorithmSignalsService';
import {
  AUTO_SAVE_INTERVAL_MS,
  AutoSaveConfig,
  AutoSaveReason,
  AutoSaveSnapshot,
  clearSessionSnapshot,
  loadAutoSaveConfig,
  loadSessionSnapshot,
  saveAutoSaveConfig,
  saveSessionSnapshot
} from './services/autoSaveService';
import { OnboardingWizard } from './components/OnboardingWizard';
import { LibraryView } from './components/LibraryView';
import { ReaderView } from './components/ReaderView';
import { VoiceStudioView } from './components/VoiceStudioView';
import { AnalyticsView } from './components/AnalyticsView';
import { SettingsView } from './components/SettingsView';
import { ThemeStudioModal } from './components/ThemeStudioModal';
import { BarChart3, BookOpen, Clock, Library, Mic, Palette, Settings, X } from 'lucide-react';

type ActiveTab = 'library' | 'voice' | 'analytics' | 'settings';

export const App: React.FC = () => {
  const [user, setUser] = useState<UserProfile | null>(() => loadUserProfile());
  const [analytics, setAnalytics] = useState<AnalyticsStore>(() => loadAnalytics());
  const [localBooks, setLocalBooks] = useState<Book[]>([]);
  const [activeTab, setActiveTab] = useState<ActiveTab>('library');
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [selectedJumpPage, setSelectedJumpPage] = useState<number | undefined>(undefined);
  const [appTheme, setAppTheme] = useState<AppTheme>(() => loadSavedAppTheme());
  const [readerSettings, setReaderSettings] = useState<ReaderSettings>(() => loadReaderSettings());
  const [languageFilter, setLanguageFilter] = useState<LanguageFilter>('tr');
  const [themeStudioOpen, setThemeStudioOpen] = useState(false);
  const [algoSignals, setAlgoSignals] = useState<AlgorithmSignalsStore>(() =>
    loadAlgorithmSignals()
  );
  const [knowYouTrigger, setKnowYouTrigger] = useState(0);
  const [customAvatarUrl, setCustomAvatarUrl] = useState<string | null>(null);

  useEffect(() => {
    if (user?.hasCustomAvatar) {
      loadCustomAvatarDataUrl().then(setCustomAvatarUrl).catch(() => {});
    } else {
      setCustomAvatarUrl(null);
    }
  }, [user?.hasCustomAvatar]);

  const resolvedAvatarSrc =
    (user?.hasCustomAvatar ? customAvatarUrl : null) ||
    getPresetAvatarById(user?.avatarPresetId)?.imageUrl ||
    null;

  const [autoSaveConfig, setAutoSaveConfig] = useState<AutoSaveConfig>(() => loadAutoSaveConfig());
  const [accessibility, setAccessibility] = useState<AccessibilitySettings>(() =>
    loadAccessibilitySettings()
  );
  const [lastSnapshot, setLastSnapshot] = useState<AutoSaveSnapshot | null>(() => loadSessionSnapshot());
  const [resumeBanner, setResumeBanner] = useState<string | null>(null);
  const autoResumedRef = useRef(false);

  const activePageRef = useRef<number>(0);
  const stateRef = useRef({
    user,
    activeTab,
    selectedBook,
    analytics,
    autoSaveConfig
  });
  stateRef.current = { user, activeTab, selectedBook, analytics, autoSaveConfig };

  const persistCurrentSession = useCallback((reason: AutoSaveReason) => {
    const cur = stateRef.current;
    if (!cur.user) return;
    const book = cur.selectedBook;
    const progPage = book ? cur.analytics.readingProgress[book.id]?.pageIndex ?? activePageRef.current : 0;
    const progCfi = book
      ? cur.analytics.readingProgress[book.id]?.cfi || buildEpubCfi(progPage, 0, 0)
      : undefined;

    const snap = saveSessionSnapshot({
      activeTab: cur.activeTab,
      openBookId: book?.id ?? null,
      openBookTitle: book?.title,
      openBookPageIndex: book ? progPage : 0,
      openBookCfi: progCfi,
      reason
    });
    setLastSnapshot(snap);
  }, []);

  useEffect(() => {
    applyAppThemeToDom(appTheme);
    saveAppTheme(appTheme);
  }, [appTheme]);

  useEffect(() => {
    saveReaderSettings(readerSettings);
  }, [readerSettings]);

  useEffect(() => {
    saveAutoSaveConfig(autoSaveConfig);
  }, [autoSaveConfig]);

  useEffect(() => {
    applyAccessibilityToDocument(accessibility);
    saveAccessibilitySettings(accessibility);
  }, [accessibility]);

  // Listen for AI Chat accessibility commands (colorblind mode / easy mode)
  useEffect(() => {
    const onAccessibilityEvent = (e: Event) => {
      const detail = (e as CustomEvent<ChatAccessibilityDetection>).detail;
      if (!detail) return;
      setAccessibility((prev) => {
        const nextType = detail.colorblindType || prev.colorblindType;
        return {
          ...prev,
          colorblindMode: detail.enableColorblind ? true : prev.colorblindMode,
          colorblindType: nextType,
          easyMode: detail.enableEasyMode ? true : prev.easyMode,
          easyModeAutoReason: detail.enableEasyMode ? 'ai-chat' : prev.easyModeAutoReason
        };
      });
      if (detail.enableColorblind) {
        const cbType = detail.colorblindType || 'deuteranopia';
        const recId = COLORBLIND_TYPE_LABELS[cbType].recommendedThemeId;
        const foundTheme = APP_THEME_PRESETS.find((t) => t.id === recId);
        if (foundTheme) setAppTheme(foundTheme);
      }
      if (detail.enableEasyMode) {
        setReaderSettings((prev) => ({
          ...prev,
          fontSize: Math.max(22, prev.fontSize),
          lineHeight: Math.max(1.9, prev.lineHeight)
        }));
      }
    };
    window.addEventListener('kitabim:accessibility', onAccessibilityEvent);
    return () => window.removeEventListener('kitabim:accessibility', onAccessibilityEvent);
  }, []);

  useEffect(() => {
    listLocalBooks().then(setLocalBooks).catch(() => {});
  }, []);

  // Açılışta son oturumu otomatik devam ettir
  useEffect(() => {
    if (!user || autoResumedRef.current) return;
    if (!autoSaveConfig.autoResumeOnStart) {
      autoResumedRef.current = true;
      return;
    }
    const snap = loadSessionSnapshot();
    if (!snap) {
      autoResumedRef.current = true;
      return;
    }

    if (snap.openBookId) {
      const found =
        getBookById(snap.openBookId) || localBooks.find((b) => b.id === snap.openBookId);
      if (found) {
        autoResumedRef.current = true;
        activePageRef.current = snap.openBookPageIndex;
        setSelectedJumpPage(snap.openBookPageIndex);
        setSelectedBook(found);
        setResumeBanner(
          `Kaldığınız yerden devam edildi: "${found.title}" • Sayfa ${snap.openBookPageIndex + 1}`
        );
      }
    } else {
      autoResumedRef.current = true;
      if (snap.activeTab) {
        setActiveTab(snap.activeTab);
      }
    }
  }, [user, localBooks, autoSaveConfig.autoResumeOnStart]);

  useEffect(() => {
    if (!resumeBanner) return;
    const t = window.setTimeout(() => setResumeBanner(null), 6000);
    return () => window.clearTimeout(t);
  }, [resumeBanner]);

  // Her 3 dakikada bir otomatik kayıt + kapatırken/gizlenirken anlık kayıt
  useEffect(() => {
    if (!user || !autoSaveConfig.enabled) return;

    const intervalMs =
      autoSaveConfig.intervalMinutes === 3
        ? AUTO_SAVE_INTERVAL_MS
        : Math.max(1, autoSaveConfig.intervalMinutes) * 60 * 1000;

    const timerId = window.setInterval(() => {
      persistCurrentSession('interval');
    }, intervalMs);

    const onBeforeUnload = () => persistCurrentSession('unload');
    const onPageHide = () => persistCurrentSession('unload');
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        persistCurrentSession('hidden');
      }
    };

    window.addEventListener('beforeunload', onBeforeUnload);
    window.addEventListener('pagehide', onPageHide);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      window.clearInterval(timerId);
      window.removeEventListener('beforeunload', onBeforeUnload);
      window.removeEventListener('pagehide', onPageHide);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [
    user,
    autoSaveConfig.enabled,
    autoSaveConfig.intervalMinutes,
    persistCurrentSession
  ]);

  useEffect(() => {
    if (user) {
      setAnalytics((prev) => recordCurrentLoginHour(prev));
      flushPendingRegistrationEmail((updated) => {
        setUser(updated);
        saveUserProfile(updated);
      });
    }
  }, [Boolean(user)]);

  useEffect(() => {
    const onOnline = () => {
      flushPendingRegistrationEmail((updated) => {
        setUser(updated);
        saveUserProfile(updated);
      });
    };
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, []);

  const applyAutoEasyModeIfNeeded = (ageGroup: UserProfile['ageGroup']) => {
    if (shouldAutoEnableEasyModeForAge(ageGroup)) {
      setAccessibility((prev) => ({
        ...prev,
        easyMode: true,
        easyModeAutoReason: ageGroup === '50+' ? 'senior-age' : 'child-age'
      }));
      setReaderSettings((prev) => ({
        ...prev,
        fontSize: Math.max(22, prev.fontSize),
        lineHeight: Math.max(1.9, prev.lineHeight)
      }));
    }
  };

  const handleCompleteOnboarding = (profile: UserProfile) => {
    saveUserProfile(profile);
    setUser(profile);
    applyAutoEasyModeIfNeeded(profile.ageGroup);
    if (!(profile.enableForeignContent ?? profile.allowForeignGenres)) {
      setLanguageFilter('tr');
    }
  };

  const handleUpdateUser = (next: UserProfile) => {
    const prevAge = user?.ageGroup;
    saveUserProfile(next);
    setUser(next);
    if (prevAge !== next.ageGroup) {
      applyAutoEasyModeIfNeeded(next.ageGroup);
    }
    if (!(next.enableForeignContent ?? next.allowForeignGenres)) {
      setLanguageFilter('tr');
    }
  };

  const handleEnableForeignContent = () => {
    if (!user) return;
    const updated: UserProfile = {
      ...user,
      enableForeignContent: true,
      allowForeignGenres: true
    };
    handleUpdateUser(updated);
    setLanguageFilter('all');
  };

  const handleUpdateAlgoSignals = (next: AlgorithmSignalsStore) => {
    saveAlgorithmSignals(next);
    setAlgoSignals(next);
  };

  const handleResetRecommendations = () => {
    const fresh = resetRecommendationHistory();
    setAlgoSignals(fresh);
    setAnalytics((prev) => {
      const cleaned: AnalyticsStore = {
        ...prev,
        pageDwell: [],
        reactions: []
      };
      saveAnalytics(cleaned);
      return cleaned;
    });
  };

  const handleRecordDwell = (book: Book, pageIndex: number, seconds: number) => {
    setAnalytics((prev) => {
      const todayKey = new Date().toISOString().slice(0, 10);
      const prevDaily = prev.dailyMinutes || {};
      const addMin = Math.max(0, Math.round(seconds / 60));

      let streakDays = prev.streakDays || 1;
      if (prev.lastReadDate && prev.lastReadDate !== todayKey) {
        const prevDt = new Date(prev.lastReadDate);
        const curDt = new Date(todayKey);
        const diffDays = Math.round((curDt.getTime() - prevDt.getTime()) / (1000 * 60 * 60 * 24));
        streakDays = diffDays === 1 ? streakDays + 1 : 1;
      }

      const next: AnalyticsStore = {
        ...prev,
        pageDwell: [
          ...prev.pageDwell,
          {
            bookId: book.id,
            pageIndex,
            seconds,
            genre: book.subGenre,
            moods: book.moods,
            timestamp: new Date().toISOString()
          }
        ],
        dailyMinutes: {
          ...prevDaily,
          [todayKey]: (prevDaily[todayKey] || 0) + (addMin > 0 ? addMin : seconds >= 10 ? 1 : 0)
        },
        streakDays,
        lastReadDate: todayKey
      };
      saveAnalytics(next);
      return next;
    });
  };

  const handleRecordReaction = (
    book: Book,
    pageIndex: number,
    reaction: PageReactionEmoji,
    note?: string
  ) => {
    setAnalytics((prev) => {
      const next: AnalyticsStore = {
        ...prev,
        reactions: [
          ...prev.reactions,
          {
            bookId: book.id,
            pageIndex,
            reaction,
            note,
            genre: book.subGenre,
            moods: book.moods,
            timestamp: new Date().toISOString()
          }
        ]
      };
      saveAnalytics(next);
      return next;
    });
  };

  const handleProgress = (bookId: string, pageIndex: number, completed: boolean, cfi?: string) => {
    activePageRef.current = pageIndex;
    setAnalytics((prev) => {
      const prevEntry = prev.readingProgress[bookId];
      const nextCompleted = Boolean(prevEntry?.completed || completed);
      const next: AnalyticsStore = {
        ...prev,
        readingProgress: {
          ...prev.readingProgress,
          [bookId]: {
            pageIndex,
            cfi: cfi || prevEntry?.cfi,
            status: nextCompleted ? 'bitti' : 'okunuyor',
            completed: nextCompleted,
            lastReadAt: new Date().toISOString()
          }
        }
      };
      saveAnalytics(next);
      return next;
    });

    if (autoSaveConfig.enabled && stateRef.current.selectedBook?.id === bookId) {
      const book = stateRef.current.selectedBook;
      const snap = saveSessionSnapshot({
        activeTab: stateRef.current.activeTab,
        openBookId: bookId,
        openBookTitle: book.title,
        openBookPageIndex: pageIndex,
        openBookCfi: cfi || buildEpubCfi(pageIndex, 0, 0),
        reason: 'navigation'
      });
      setLastSnapshot(snap);
    }
  };

  const handleSyncThemeToReader = (theme: AppTheme) => {
    setReaderSettings((prev) => ({
      ...prev,
      themePreset: 'custom',
      textColor: theme.text,
      pageBgColor: theme.surface,
      outerBgColor: theme.bg,
      accentColor: theme.accent,
      borderColor: theme.border
    }));
  };

  const handleResumeLastBook = () => {
    const snap = lastSnapshot || loadSessionSnapshot();
    if (!snap?.openBookId) return;
    const found = getBookById(snap.openBookId) || localBooks.find((b) => b.id === snap.openBookId);
    if (found) {
      activePageRef.current = snap.openBookPageIndex;
      setSelectedJumpPage(snap.openBookPageIndex);
      setSelectedBook(found);
      setResumeBanner(`"${found.title}" • Sayfa ${snap.openBookPageIndex + 1} açıldı`);
    }
  };

  const handleToggleShelf = (shelfName: string, bookId: string) => {
    setAnalytics((prev) => {
      const shelves = prev.shelves || {
        Favorilerim: [],
        'Sonra Okuyacaklarım': [],
        'Gece Okumaları': []
      };
      const curList = shelves[shelfName] || [];
      const exists = curList.includes(bookId);
      const nextList = exists ? curList.filter((id) => id !== bookId) : [bookId, ...curList];
      const next: AnalyticsStore = {
        ...prev,
        shelves: {
          ...shelves,
          [shelfName]: nextList
        }
      };
      saveAnalytics(next);
      return next;
    });
  };

  if (!user) {
    return (
      <div className="kb-app-shell min-h-screen relative">
        <ThemeStudioModal
          isOpen={themeStudioOpen}
          currentTheme={appTheme}
          onSelectTheme={setAppTheme}
          onClose={() => setThemeStudioOpen(false)}
        />
        <div className="fixed top-3 right-3 z-40">
          <button
            type="button"
            onClick={() => setThemeStudioOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold shadow-lg backdrop-blur-md transition hover:scale-105"
            style={{
              backgroundColor: appTheme.surface,
              borderColor: appTheme.accent,
              color: appTheme.text
            }}
          >
            <Palette className="h-4 w-4" style={{ color: appTheme.accent }} />
            <span>{appTheme.emoji} Tema Seç</span>
          </button>
        </div>
        <OnboardingWizard onComplete={handleCompleteOnboarding} />
      </div>
    );
  }

  if (selectedBook) {
    const initialPageIndex =
      selectedJumpPage !== undefined
        ? selectedJumpPage
        : analytics.readingProgress[selectedBook.id]?.pageIndex || 0;
    return (
      <div className="relative">
        {resumeBanner && (
          <div
            onClick={() => setResumeBanner(null)}
            className="fixed top-16 left-1/2 -translate-x-1/2 z-[120] w-[calc(100%-1.5rem)] max-w-md rounded-2xl border px-3.5 py-2.5 text-xs font-medium shadow-2xl flex items-center justify-between gap-2 backdrop-blur-xl pointer-events-auto cursor-pointer"
            style={{
              backgroundColor: 'var(--kb-surface)',
              borderColor: 'var(--kb-accent)',
              color: 'var(--kb-text)'
            }}
          >
            <div className="flex items-center gap-2 min-w-0">
              <Clock className="w-4 h-4 shrink-0" style={{ color: 'var(--kb-accent)' }} />
              <span className="line-clamp-2">{resumeBanner}</span>
            </div>
            <button
              type="button"
              aria-label="Bildirimi kapat"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setResumeBanner(null);
              }}
              onTouchEnd={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setResumeBanner(null);
              }}
              className="h-9 w-9 shrink-0 rounded-xl bg-white/15 hover:bg-white/25 active:scale-95 flex items-center justify-center touch-manipulation cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
        <ReaderView
          book={selectedBook}
          user={user}
          initialPageIndex={initialPageIndex}
          externalSettings={readerSettings}
          onSettingsSync={setReaderSettings}
          onBack={() => {
            setSelectedBook(null);
            setSelectedJumpPage(undefined);
            if (autoSaveConfig.enabled) {
              const snap = saveSessionSnapshot({
                activeTab,
                openBookId: null,
                openBookPageIndex: 0,
                reason: 'navigation'
              });
              setLastSnapshot(snap);
            }
          }}
          onRecordDwell={handleRecordDwell}
          onRecordReaction={handleRecordReaction}
          onProgress={handleProgress}
          onOpenVoiceStudio={() => {
            setSelectedBook(null);
            setSelectedJumpPage(undefined);
            setActiveTab('voice');
          }}
        />
      </div>
    );
  }

  return (
    <div className="kb-app-shell min-h-screen flex flex-col safe-top safe-bottom">
      <ThemeStudioModal
        isOpen={themeStudioOpen}
        currentTheme={appTheme}
        onSelectTheme={setAppTheme}
        onClose={() => setThemeStudioOpen(false)}
      />

      <nav
        className="sticky top-0 z-30 border-b backdrop-blur-xl"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--kb-bg) 82%, transparent)',
          borderColor: 'var(--kb-border)'
        }}
      >
        <div className="mx-auto max-w-7xl px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="kb-accent-btn flex h-9 w-9 shrink-0 items-center justify-center rounded-xl shadow-md">
              <BookOpen className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <span
                className="font-bold text-base sm:text-lg tracking-tight truncate"
                style={{ color: 'var(--kb-accent)' }}
              >
                Kitabım Burada
              </span>
              <span className="hidden lg:inline text-xs kb-muted ml-2">
                Sesli & Okunabilir Modern Kütüphane
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5">
            {[
              {
                id: 'library',
                label: 'Akış',
                icon: Library,
                activeBg: 'linear-gradient(45deg, #f09433, #e6683c, #dc2743, #cc2366, #bc1888)',
                activeColor: '#ffffff'
              },
              {
                id: 'voice',
                label: 'Sesler',
                icon: Mic,
                activeBg: '#1DB954',
                activeColor: '#000000'
              },
              {
                id: 'analytics',
                label: 'Analiz',
                icon: BarChart3,
                activeBg: '#1D9BF0',
                activeColor: '#ffffff'
              },
              {
                id: 'settings',
                label: 'Ayarlar',
                icon: Settings,
                activeBg: '#FF0000',
                activeColor: '#ffffff'
              }
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    const nextTab = tab.id as ActiveTab;
                    setActiveTab(nextTab);
                    if (autoSaveConfig.enabled) {
                      const snap = saveSessionSnapshot({
                        activeTab: nextTab,
                        openBookId: null,
                        openBookPageIndex: 0,
                        reason: 'navigation'
                      });
                      setLastSnapshot(snap);
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs font-bold transition ${
                    active ? 'shadow-md scale-[1.02]' : 'hover:opacity-90'
                  }`}
                  style={
                    active
                      ? {
                          background: tab.activeBg,
                          color: tab.activeColor
                        }
                      : {
                          color: 'var(--kb-text)',
                          backgroundColor: 'transparent'
                        }
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              );
            })}

            {autoSaveConfig.enabled && (
              <button
                type="button"
                onClick={() => setActiveTab('settings')}
                className="hidden xl:inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-medium"
                style={{
                  backgroundColor: 'var(--kb-surface-2)',
                  borderColor: 'var(--kb-border)',
                  color: 'var(--kb-text-muted)'
                }}
                title="Her 3 dakikada bir otomatik kayıt aktif"
              >
                <Clock className="h-3 w-3 text-emerald-400" />
                <span>3 dk Oto-Kayıt</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setThemeStudioOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition hover:scale-[1.02]"
              style={{
                backgroundColor: 'var(--kb-surface-2)',
                borderColor: 'var(--kb-accent)',
                color: 'var(--kb-text)'
              }}
              title="Tema ve Renk Stüdyosu"
            >
              <Palette className="h-4 w-4" style={{ color: 'var(--kb-accent)' }} />
              <span className="hidden md:inline">{appTheme.emoji} Tema</span>
            </button>
          </div>
        </div>
      </nav>

      <main className="flex-1">
        {activeTab === 'library' && (
          <LibraryView
            user={user}
            analytics={analytics}
            localBooks={localBooks}
            avatarSrc={resolvedAvatarSrc}
            languageFilter={languageFilter}
            algoSignals={algoSignals}
            knowYouTrigger={knowYouTrigger}
            onUpdateAlgoSignals={handleUpdateAlgoSignals}
            onChangeLanguageFilter={setLanguageFilter}
            onEnableForeignContent={handleEnableForeignContent}
            onLocalBookAdded={(b) => setLocalBooks((prev) => [b, ...prev])}
            onToggleShelf={handleToggleShelf}
            onNavigateTab={(tab) => setActiveTab(tab)}
            onSelectBook={(book, jumpPageIndex) => {
              const startPage =
                jumpPageIndex !== undefined
                  ? jumpPageIndex
                  : analytics.readingProgress[book.id]?.pageIndex || 0;
              activePageRef.current = startPage;
              setSelectedJumpPage(jumpPageIndex);
              setSelectedBook(book);
              if (autoSaveConfig.enabled) {
                const snap = saveSessionSnapshot({
                  activeTab,
                  openBookId: book.id,
                  openBookTitle: book.title,
                  openBookPageIndex: startPage,
                  openBookCfi:
                    analytics.readingProgress[book.id]?.cfi || buildEpubCfi(startPage, 0, 0),
                  reason: 'navigation'
                });
                setLastSnapshot(snap);
              }
            }}
          />
        )}
        {activeTab === 'voice' && <VoiceStudioView onBack={() => setActiveTab('library')} />}
        {activeTab === 'analytics' && (
          <AnalyticsView
            user={user}
            analytics={analytics}
            avatarSrc={resolvedAvatarSrc}
            onCustomAvatarChanged={setCustomAvatarUrl}
            onUpdateUser={handleUpdateUser}
            onResetProfile={() => {
              clearUserProfile();
              clearSessionSnapshot();
              setUser(null);
            }}
          />
        )}
        {activeTab === 'settings' && (
          <div className="mx-auto max-w-7xl px-3 sm:px-6 py-6">
            <SettingsView
              appTheme={appTheme}
              onChangeAppTheme={setAppTheme}
              accessibility={accessibility}
              onChangeAccessibility={(next) => {
                setAccessibility(next);
                if (next.easyMode) {
                  setReaderSettings((prev) => ({
                    ...prev,
                    fontSize: Math.max(22, prev.fontSize),
                    lineHeight: Math.max(1.9, prev.lineHeight)
                  }));
                }
              }}
              readerSettings={readerSettings}
              onChangeReaderSettings={setReaderSettings}
              onSyncThemeToReader={handleSyncThemeToReader}
              autoSaveConfig={autoSaveConfig}
              onChangeAutoSaveConfig={setAutoSaveConfig}
              lastSnapshot={lastSnapshot}
              onManualSaveNow={() => persistCurrentSession('manual')}
              onClearSnapshot={() => {
                clearSessionSnapshot();
                setLastSnapshot(null);
              }}
              onResumeLastBook={handleResumeLastBook}
              profile={user}
              onUpdateProfile={handleUpdateUser}
              languageFilter={languageFilter}
              onChangeLanguageFilter={setLanguageFilter}
              algoSignals={algoSignals}
              onUpdateAlgoSignals={handleUpdateAlgoSignals}
              onResetRecommendations={handleResetRecommendations}
              onOpenKnowYou={() => {
                setKnowYouTrigger((n) => n + 1);
                setActiveTab('library');
              }}
            />
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
