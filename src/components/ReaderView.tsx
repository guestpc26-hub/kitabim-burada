import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Book,
  BookIllustration,
  BookPage,
  LANGUAGE_LABELS,
  LanguageCode,
  PageReactionEmoji,
  UserProfile,
  VoiceProfile
} from '../types/book';
import {
  FONT_FAMILY_CSS,
  READER_THEME_PRESETS,
  ReaderSettings,
  loadReaderSettings,
  saveReaderSettings
} from '../types/readerSettings';
import { getBookPage } from '../data/bookContentGenerator';
import {
  SpeechSegment,
  adjustDeviceVolumeNative,
  getAllVoices,
  setVolumeKeyPageTurnNative,
  splitPageIntoSpeechSegments,
  ttsManager
} from '../services/ttsService';
import { translateBookPage } from '../services/translationService';
import { DictionaryResult, lookupWord } from '../services/dictionaryService';
import {
  HIGHLIGHT_COLOR_META,
  HighlightColor,
  HighlightEntry,
  addHighlight,
  loadAllHighlights
} from '../services/highlightsDb';
import { buildEpubCfi } from '../services/syncAndBackupService';
import { PageReactionBar } from './PageReactionBar';
import { ReaderSettingsPanel } from './ReaderSettingsPanel';
import { AmbientMixerModal } from './AmbientMixerModal';
import { VoicePickerModal } from './VoicePickerModal';
import { StoryIllustration } from './StoryIllustration';
import { HighlightsModal } from './HighlightsModal';
import { QuoteCardModal } from './QuoteCardModal';
import { BookSearchModal } from './BookSearchModal';
import { BookCoverArt } from './BookCoverArt';
import { ambientAudioEngine } from '../services/ambientAudioService';
import { playPageTurnSound } from '../services/pageTurnSoundService';
import { playInteractiveItemSound } from '../services/interactiveSoundService';
import {
  ArrowLeft,
  AudioLines,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CloudRain,
  Eye,
  Highlighter,
  ListMusic,
  Maximize2,
  Mic2,
  Minimize2,
  Minus,
  Pause,
  Play,
  Plus,
  Repeat,
  Search,
  Settings2,
  Shuffle,
  SkipBack,
  SkipForward,
  Sparkles,
  Volume2,
  VolumeX,
  X
} from 'lucide-react';

interface ReaderViewProps {
  book: Book;
  user: UserProfile;
  initialPageIndex?: number;
  externalSettings?: ReaderSettings;
  onSettingsSync?: (next: ReaderSettings) => void;
  onBack: () => void;
  onRecordDwell: (book: Book, pageIndex: number, seconds: number) => void;
  onRecordReaction: (book: Book, pageIndex: number, reaction: PageReactionEmoji, note?: string) => void;
  onProgress: (bookId: string, pageIndex: number, completed: boolean, cfi?: string) => void;
  onOpenVoiceStudio: () => void;
}

function renderBionicText(text: string): React.ReactNode {
  return text.split(/(\s+)/).map((token, idx) => {
    if (/^\s+$/.test(token) || token.length <= 1) return token;
    const splitAt = token.length <= 3 ? 1 : Math.ceil(token.length * 0.45);
    return (
      <React.Fragment key={idx}>
        <strong className="font-bold">{token.slice(0, splitAt)}</strong>
        {token.slice(splitAt)}
      </React.Fragment>
    );
  });
}

function formatAudioClock(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

const LIVE_AUDIO_CANVASES = [
  {
    bg: 'linear-gradient(180deg, #621305 0%, #4b0d03 58%, #2e0601 100%)',
    pastColor: 'rgba(255, 224, 212, 0.34)',
    upcomingColor: 'rgba(255, 206, 190, 0.62)'
  },
  {
    bg: 'linear-gradient(180deg, #561515 0%, #3d0c0c 58%, #260606 100%)',
    pastColor: 'rgba(255, 226, 226, 0.34)',
    upcomingColor: 'rgba(255, 205, 205, 0.60)'
  },
  {
    bg: 'linear-gradient(180deg, #163b2d 0%, #0d271d 58%, #071711 100%)',
    pastColor: 'rgba(209, 250, 229, 0.34)',
    upcomingColor: 'rgba(184, 240, 214, 0.60)'
  },
  {
    bg: 'linear-gradient(180deg, #212554 0%, #141738 58%, #0b0d22 100%)',
    pastColor: 'rgba(224, 231, 255, 0.34)',
    upcomingColor: 'rgba(199, 210, 254, 0.62)'
  }
];

export const ReaderView: React.FC<ReaderViewProps> = ({
  book,
  user,
  initialPageIndex = 0,
  externalSettings,
  onSettingsSync,
  onBack,
  onRecordDwell,
  onRecordReaction,
  onProgress,
  onOpenVoiceStudio
}) => {
  const totalPages = book.pageCount;

  const [pageIndex, setPageIndex] = useState(
    Math.min(Math.max(0, initialPageIndex), totalPages - 1)
  );
  const [jumpInput, setJumpInput] = useState(
    String(Math.min(Math.max(0, initialPageIndex), totalPages - 1) + 1)
  );
  const [settings, setSettings] = useState<ReaderSettings>(() => externalSettings || loadReaderSettings());
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [ambientOpen, setAmbientOpen] = useState(false);
  const [voicePickerOpen, setVoicePickerOpen] = useState(false);
  const [eveningDismissed, setEveningDismissed] = useState(false);
  const [ambientTick, setAmbientTick] = useState(0);
  const [flipAnimKey, setFlipAnimKey] = useState(0);
  const [turnDirection, setTurnDirection] = useState<'next' | 'prev'>('next');

  // Modals & Interactive tools
  const [searchOpen, setSearchOpen] = useState(false);
  const [highlightsOpen, setHighlightsOpen] = useState(false);
  const [quoteCardTarget, setQuoteCardTarget] = useState<HighlightEntry | null>(null);

  // Footnote Pop-up & Dictionary Pop-up & Highlight composer
  const [activeFootnote, setActiveFootnote] = useState<{ id: number; term: string; note: string } | null>(null);
  const [dictResult, setDictResult] = useState<DictionaryResult | null>(null);
  const [dictLoading, setDictLoading] = useState(false);

  const [selectedSnippet, setSelectedSnippet] = useState('');
  const [highlightNote, setHighlightNote] = useState('');
  const [highlightTags, setHighlightTags] = useState('#alıntı');
  const [bookHighlights, setBookHighlights] = useState<HighlightEntry[]>(() =>
    loadAllHighlights().filter((h) => h.bookId === book.id)
  );

  // Focus mode active paragraph & reading ruler Y position
  const [focusedParagraphIdx, setFocusedParagraphIdx] = useState(0);
  const [rulerY, setRulerY] = useState(260);
  const [zoomedPanel, setZoomedPanel] = useState<{
    speaker: string;
    caption: string;
    bubble: string;
    sceneMood: string;
  } | null>(null);
  const [zoomedIllustration, setZoomedIllustration] = useState<BookIllustration | null>(null);
  const [activeSoundCardId, setActiveSoundCardId] = useState<string | null>(null);

  const rawPage = useMemo(
    () => getBookPage(book, pageIndex, user.allowTurkishSlang),
    [book, pageIndex, user.allowTurkishSlang]
  );

  // Second column page for wide-screen two-column view
  const nextRawPage = useMemo(
    () =>
      pageIndex + 1 < totalPages
        ? getBookPage(book, pageIndex + 1, user.allowTurkishSlang)
        : null,
    [book, pageIndex, totalPages, user.allowTurkishSlang]
  );

  // Translation state
  const [targetLang, setTargetLang] = useState<LanguageCode>(book.language);
  const [displayedPage, setDisplayedPage] = useState<BookPage>(rawPage);
  const [translating, setTranslating] = useState(false);
  const [translationNotice, setTranslationNotice] = useState('');

  // Audio / TTS state
  const [voices, setVoices] = useState<VoiceProfile[]>(() => getAllVoices());
  const [selectedVoiceId, setSelectedVoiceId] = useState<string>(() => getAllVoices()[1]?.id || getAllVoices()[0].id);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speed, setSpeed] = useState(1.0);
  const [voiceVolume, setVoiceVolume] = useState<number>(() => ttsManager.getMasterVolume());
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [repeatPage, setRepeatPage] = useState(false);
  const [liveAudioView, setLiveAudioView] = useState(false);
  const [queueOpen, setQueueOpen] = useState(true);
  const [queueTab, setQueueTab] = useState<'queue' | 'voice'>('queue');
  const [bookmarkedInPlayer, setBookmarkedInPlayer] = useState(true);
  const [activeSegmentIdx, setActiveSegmentIdx] = useState(0);
  const [segmentFraction, setSegmentFraction] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const previousVolumeRef = useRef<number>(1.0);
  const userDismissedLiveRef = useRef<boolean>(false);
  const segmentRefs = useRef<Record<number, HTMLButtonElement | null>>({});
  const repeatPageRef = useRef<boolean>(repeatPage);
  repeatPageRef.current = repeatPage;
  const autoAdvanceRef = useRef<boolean>(autoAdvance);
  autoAdvanceRef.current = autoAdvance;

  // Reaction & Dwell Tracking
  const [pageReaction, setPageReaction] = useState<PageReactionEmoji | undefined>(undefined);
  const pageStartRef = useRef<number>(Date.now());
  const currentPageRef = useRef<number>(pageIndex);
  const settingsRef = useRef<ReaderSettings>(settings);
  settingsRef.current = settings;
  const longPressTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setVoices(getAllVoices());
    return ambientAudioEngine.subscribe(() => setAmbientTick((t) => t + 1));
  }, []);

  useEffect(() => {
    saveReaderSettings(settings);
    onSettingsSync?.(settings);
    setVolumeKeyPageTurnNative(settings.volumeKeyPageTurn);
  }, [settings]);

  useEffect(() => {
    if (externalSettings) {
      setSettings(externalSettings);
    }
  }, [externalSettings]);

  // Automatic Day (Paper) / Night (Dark) transition if enabled
  useEffect(() => {
    if (!settings.autoThemeByTime) return;
    const h = new Date().getHours();
    const targetPreset: 'paper' | 'dark' = h >= 7 && h < 19 ? 'paper' : 'dark';
    if (settings.themePreset !== targetPreset) {
      const t = READER_THEME_PRESETS[targetPreset];
      setSettings((prev) => ({
        ...prev,
        themePreset: targetPreset,
        textColor: t.textColor,
        pageBgColor: t.pageBgColor,
        outerBgColor: t.outerBgColor,
        accentColor: t.accentColor,
        borderColor: t.borderColor
      }));
    }
  }, [settings.autoThemeByTime]);

  // Sleep timer
  useEffect(() => {
    if (!isSpeaking || settings.sleepTimerMinutes <= 0) return;
    const ms = settings.sleepTimerMinutes * 60 * 1000;
    const timer = window.setTimeout(() => {
      ttsManager.stop();
      setIsSpeaking(false);
    }, ms);
    return () => window.clearTimeout(timer);
  }, [isSpeaking, settings.sleepTimerMinutes]);

  useEffect(() => {
    setJumpInput(String(pageIndex + 1));
    setFocusedParagraphIdx(0);
    setActiveFootnote(null);
    setActiveSegmentIdx(0);
    setSegmentFraction(0);
  }, [pageIndex]);

  // Track dwell time and EPUB CFI
  useEffect(() => {
    pageStartRef.current = Date.now();
    currentPageRef.current = pageIndex;
    setPageReaction(undefined);
    const cfi = buildEpubCfi(pageIndex, focusedParagraphIdx, 0);
    onProgress(book.id, pageIndex, pageIndex === totalPages - 1, cfi);

    return () => {
      const elapsed = Math.max(1, Math.round((Date.now() - pageStartRef.current) / 1000));
      onRecordDwell(book, currentPageRef.current, elapsed);
    };
  }, [book, pageIndex, totalPages]);

  useEffect(() => {
    return () => {
      ttsManager.stop();
      setVolumeKeyPageTurnNative(false);
    };
  }, []);

  // Keyboard & Hardware Volume-Key navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        goToPage(currentPageRef.current + 1, false);
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        goToPage(currentPageRef.current - 1, false);
      }
    };

    const onVolumeKey = (e: Event) => {
      if (!settingsRef.current.volumeKeyPageTurn) return;
      const detail = (e as CustomEvent<{ direction: 'next' | 'prev' }>).detail;
      if (detail?.direction === 'next') {
        goToPage(currentPageRef.current + 1, false);
      } else if (detail?.direction === 'prev') {
        goToPage(currentPageRef.current - 1, false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('kitabim:volumeKey', onVolumeKey);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('kitabim:volumeKey', onVolumeKey);
    };
  }, [totalPages]);

  useEffect(() => {
    let active = true;
    if (targetLang === book.language) {
      setDisplayedPage(rawPage);
      setTranslationNotice('');
      return;
    }

    setTranslating(true);
    translateBookPage(rawPage, book.language, targetLang)
      .then((res) => {
        if (!active) return;
        setDisplayedPage(res.page);
        setTranslationNotice(
          res.translatedOnline
            ? `${LANGUAGE_LABELS[targetLang]} çevirisi aktif`
            : 'Çevrimdışı mod: metin önizleme olarak gösteriliyor'
        );
      })
      .finally(() => {
        if (active) setTranslating(false);
      });

    return () => {
      active = false;
    };
  }, [rawPage, book.language, targetLang]);

  const activeVoice = useMemo(
    () => voices.find((v) => v.id === selectedVoiceId) || voices[0],
    [voices, selectedVoiceId]
  );

  const speechSegments: SpeechSegment[] = useMemo(
    () =>
      splitPageIntoSpeechSegments(
        translating ? undefined : displayedPage.title,
        translating ? 'Metin seçilen dile çevriliyor.' : displayedPage.content,
        displayedPage.isImageOnly,
        displayedPage.audioCaption,
        book.title
      ),
    [displayedPage, book.title, translating]
  );

  const canvasTheme = useMemo(() => {
    let hash = 0;
    for (let i = 0; i < book.id.length; i++) {
      hash = (hash * 31 + book.id.charCodeAt(i)) >>> 0;
    }
    return LIVE_AUDIO_CANVASES[hash % LIVE_AUDIO_CANVASES.length];
  }, [book.id]);

  const segmentTiming = useMemo(() => {
    const safeSpeed = Math.max(0.5, speed);
    const durations = speechSegments.map((s) => s.estDurationSec / safeSpeed);
    const totalSec = durations.reduce((acc, d) => acc + d, 0);
    const clampedIdx = Math.min(activeSegmentIdx, Math.max(0, speechSegments.length - 1));
    let elapsedBefore = 0;
    for (let i = 0; i < clampedIdx; i++) {
      elapsedBefore += durations[i] || 0;
    }
    const activeDur = durations[clampedIdx] || 0;
    const elapsedSec = Math.min(totalSec, elapsedBefore + activeDur * segmentFraction);
    const progressPct = totalSec > 0 ? Math.min(100, (elapsedSec / totalSec) * 100) : 0;
    return { durations, totalSec, elapsedSec, progressPct };
  }, [speechSegments, speed, activeSegmentIdx, segmentFraction]);

  useEffect(() => {
    if (!liveAudioView) return;
    const el = segmentRefs.current[activeSegmentIdx];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [activeSegmentIdx, liveAudioView]);

  const startSpeakingFromSegment = async (
    startSegIdx: number,
    pageToRead: BookPage,
    lang: LanguageCode,
    voiceProfile: VoiceProfile,
    rateMult: number
  ) => {
    const segs = splitPageIntoSpeechSegments(
      pageToRead.title,
      pageToRead.content,
      pageToRead.isImageOnly,
      pageToRead.audioCaption,
      book.title
    );
    const safeStart = Math.max(0, Math.min(segs.length - 1, startSegIdx));
    setActiveSegmentIdx(safeStart);
    setSegmentFraction(0);
    setIsSpeaking(true);
    if (!userDismissedLiveRef.current) {
      setLiveAudioView(true);
    }

    await ttsManager.speakSegments(segs, safeStart, lang, voiceProfile, rateMult, {
      onSegmentStart: (segIdx) => {
        setActiveSegmentIdx(segIdx);
        setSegmentFraction(0);
        const seg = segs[segIdx];
        if (seg && seg.paragraphIndex >= 0) {
          setFocusedParagraphIdx(seg.paragraphIndex);
        }
      },
      onSegmentProgress: (segIdx, fraction) => {
        setActiveSegmentIdx(segIdx);
        setSegmentFraction(fraction);
      },
      onComplete: () => {
        setIsSpeaking(false);
        setSegmentFraction(1);
        if (repeatPageRef.current) {
          autoSpeakPendingRef.current = true;
          setActiveSegmentIdx(0);
          setSegmentFraction(0);
          startSpeakingFromSegment(0, pageToRead, lang, voiceProfile, rateMult);
          return;
        }
        if (autoAdvanceRef.current && currentPageRef.current < totalPages - 1) {
          autoSpeakPendingRef.current = true;
          setTurnDirection('next');
          setFlipAnimKey((k) => k + 1);
          if (settingsRef.current.pageTurnSound) {
            playPageTurnSound('next', settingsRef.current.pageTurnSoundVolume);
          }
          setPageIndex(currentPageRef.current + 1);
        }
      }
    });
  };

  const speakCurrentPage = async (
    pageToRead: BookPage,
    lang: LanguageCode,
    voiceProfile: VoiceProfile,
    rateMult: number,
    startSeg = 0
  ) => {
    await startSpeakingFromSegment(startSeg, pageToRead, lang, voiceProfile, rateMult);
  };

  const autoSpeakPendingRef = useRef(false);
  const goToPage = (nextIdx: number, keepSpeaking = false) => {
    ttsManager.stop();
    setIsSpeaking(false);
    setActiveSegmentIdx(0);
    setSegmentFraction(0);
    autoSpeakPendingRef.current = keepSpeaking;
    const clamped = Math.max(0, Math.min(totalPages - 1, nextIdx));
    if (clamped !== pageIndex) {
      const dir: 'next' | 'prev' = clamped > pageIndex ? 'next' : 'prev';
      setTurnDirection(dir);
      setFlipAnimKey((k) => k + 1);
      if (settings.pageTurnSound) {
        playPageTurnSound(dir, settings.pageTurnSoundVolume);
      }
    }
    setPageIndex(clamped);
  };

  useEffect(() => {
    if (autoSpeakPendingRef.current && !translating) {
      autoSpeakPendingRef.current = false;
      speakCurrentPage(displayedPage, targetLang, activeVoice, speed, 0);
    }
  }, [displayedPage, translating, targetLang]);

  const handleTogglePlay = async () => {
    if (isSpeaking) {
      await ttsManager.stop();
      setIsSpeaking(false);
    } else {
      await speakCurrentPage(displayedPage, targetLang, activeVoice, speed, activeSegmentIdx);
    }
  };

  const handleVoiceChange = async (newVoiceId: string) => {
    setSelectedVoiceId(newVoiceId);
    const nextVoice = voices.find((v) => v.id === newVoiceId) || voices[0];
    if (isSpeaking) {
      await speakCurrentPage(displayedPage, targetLang, nextVoice, speed, activeSegmentIdx);
    }
  };

  const handleSpeedChange = async (newSpeed: number) => {
    setSpeed(newSpeed);
    if (isSpeaking) {
      await speakCurrentPage(displayedPage, targetLang, activeVoice, newSpeed, activeSegmentIdx);
    }
  };

  const handleVolumeChange = (nextVol: number, dir?: 'up' | 'down') => {
    if (nextVol > 0) previousVolumeRef.current = nextVol;
    const applied = ttsManager.setMasterVolume(nextVol);
    setVoiceVolume(applied);
    if (dir) {
      adjustDeviceVolumeNative(dir);
    }
  };

  const handleToggleMute = () => {
    if (voiceVolume > 0.01) {
      previousVolumeRef.current = voiceVolume;
      handleVolumeChange(0);
    } else {
      handleVolumeChange(previousVolumeRef.current > 0.05 ? previousVolumeRef.current : 0.85);
    }
  };

  const handleSeekRatio = async (ratio: number) => {
    const clampedRatio = Math.max(0, Math.min(1, ratio));
    const targetSec = clampedRatio * segmentTiming.totalSec;
    let acc = 0;
    let chosenIdx = speechSegments.length - 1;
    for (let i = 0; i < speechSegments.length; i++) {
      const dur = segmentTiming.durations[i] || 1;
      if (targetSec <= acc + dur || i === speechSegments.length - 1) {
        chosenIdx = i;
        break;
      }
      acc += dur;
    }
    setActiveSegmentIdx(chosenIdx);
    setSegmentFraction(0);
    if (isSpeaking) {
      await startSpeakingFromSegment(chosenIdx, displayedPage, targetLang, activeVoice, speed);
    }
  };

  const handlePrevTransport = () => {
    if (activeSegmentIdx > 0) {
      const prevSeg = activeSegmentIdx - 1;
      setActiveSegmentIdx(prevSeg);
      setSegmentFraction(0);
      if (isSpeaking) {
        startSpeakingFromSegment(prevSeg, displayedPage, targetLang, activeVoice, speed);
      }
    } else if (pageIndex > 0) {
      goToPage(pageIndex - 1, isSpeaking);
    }
  };

  const handleNextTransport = () => {
    if (activeSegmentIdx < speechSegments.length - 1) {
      const nextSeg = activeSegmentIdx + 1;
      setActiveSegmentIdx(nextSeg);
      setSegmentFraction(0);
      if (isSpeaking) {
        startSpeakingFromSegment(nextSeg, displayedPage, targetLang, activeVoice, speed);
      }
    } else if (pageIndex < totalPages - 1) {
      goToPage(pageIndex + 1, isSpeaking);
    }
  };

  const handleToggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen?.();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen?.();
        setIsFullscreen(false);
      }
    } catch {
      setIsFullscreen((v) => !v);
    }
  };

  const handlePreviewVoice = async (customProfile?: VoiceProfile) => {
    setIsSpeaking(true);
    await ttsManager.previewVoice(customProfile || activeVoice, targetLang);
    setIsSpeaking(false);
  };

  const handleJumpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(jumpInput);
    if (!Number.isNaN(num)) {
      goToPage(num - 1, false);
    }
  };

  const handleLookupSelection = async (wordOrPhrase: string) => {
    const firstWord = wordOrPhrase.trim().split(/\s+/)[0];
    if (!firstWord) return;
    setDictLoading(true);
    const res = await lookupWord(firstWord, targetLang === 'tr' ? 'en' : targetLang);
    setDictResult(res);
    setDictLoading(false);
  };

  const handleMouseUpSelection = () => {
    const sel = window.getSelection()?.toString().trim() || '';
    if (sel.length >= 2) {
      setSelectedSnippet(sel.slice(0, 420));
    }
  };

  const handleDoubleClickWord = () => {
    const sel = window.getSelection()?.toString().trim() || '';
    if (sel) {
      handleLookupSelection(sel);
    }
  };

  const handleTouchStartWord = () => {
    longPressTimerRef.current = window.setTimeout(() => {
      const sel = window.getSelection()?.toString().trim() || '';
      if (sel) {
        handleLookupSelection(sel);
      }
    }, 550);
  };

  const handleTouchEndWord = () => {
    if (longPressTimerRef.current) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const handleSaveHighlight = (color: HighlightColor) => {
    if (!selectedSnippet.trim()) return;
    const tags = highlightTags
      .split(/[\s,]+/)
      .map((t) => t.trim())
      .filter(Boolean);
    addHighlight({
      bookId: book.id,
      bookTitle: book.title,
      bookAuthor: book.author,
      pageIndex,
      cfi: buildEpubCfi(pageIndex, focusedParagraphIdx, 0),
      text: selectedSnippet.trim(),
      color,
      note: highlightNote.trim(),
      tags
    });
    setBookHighlights(loadAllHighlights().filter((h) => h.bookId === book.id));
    setSelectedSnippet('');
    setHighlightNote('');
  };

  const readPercent = Math.round(((pageIndex + 1) / totalPages) * 100);
  const currentCfi = buildEpubCfi(pageIndex, focusedParagraphIdx, 0);
  const estMinutesLeftTotal = Math.max(1, Math.round((totalPages - pageIndex) * 1.5));

  const paragraphs = (translating
    ? 'Metin seçilen dile çevriliyor, lütfen bekleyin...'
    : displayedPage.content
  )
    .split('\n\n')
    .filter(Boolean);

  const pageHighlights = bookHighlights.filter((h) => h.pageIndex === pageIndex);

  const activeSpeechSegment = speechSegments[activeSegmentIdx];

  const renderParagraphContent = (para: string, pIdx?: number) => {
    // Active spoken phrase highlight when in standard page mode
    if (
      isSpeaking &&
      !liveAudioView &&
      activeSpeechSegment &&
      (pIdx === undefined || activeSpeechSegment.paragraphIndex === pIdx) &&
      activeSpeechSegment.text &&
      para.includes(activeSpeechSegment.text)
    ) {
      const sIdx = para.indexOf(activeSpeechSegment.text);
      const beforeSeg = para.slice(0, sIdx);
      const midSeg = para.slice(sIdx, sIdx + activeSpeechSegment.text.length);
      const afterSeg = para.slice(sIdx + activeSpeechSegment.text.length);
      return (
        <>
          <span className="opacity-45">{settings.bionicReading ? renderBionicText(beforeSeg) : beforeSeg}</span>
          <span className="rounded-md bg-[#4b0d03] text-white px-1.5 py-0.5 font-semibold shadow-sm">
            {midSeg}
          </span>
          <span className="opacity-65">{settings.bionicReading ? renderBionicText(afterSeg) : afterSeg}</span>
        </>
      );
    }

    // Check if any highlight on this page matches part of this paragraph
    const match = pageHighlights.find((h) => para.includes(h.text));
    if (match) {
      const idx = para.indexOf(match.text);
      const before = para.slice(0, idx);
      const mid = para.slice(idx, idx + match.text.length);
      const after = para.slice(idx + match.text.length);
      const meta = HIGHLIGHT_COLOR_META[match.color];
      return (
        <>
          {settings.bionicReading ? renderBionicText(before) : before}
          <mark
            className="rounded px-1 py-0.5"
            style={{ backgroundColor: meta.bg, color: 'inherit', borderBottom: `2px solid ${meta.border}` }}
          >
            {settings.bionicReading ? renderBionicText(mid) : mid}
          </mark>
          {settings.bionicReading ? renderBionicText(after) : after}
        </>
      );
    }
    return settings.bionicReading ? renderBionicText(para) : para;
  };

  // Scroll mode loads consecutive window of 5 pages smoothly around current page
  const scrollWindowPages = useMemo(() => {
    if (settings.pageTransition !== 'scroll') return [];
    const start = Math.max(0, pageIndex - 1);
    const end = Math.min(totalPages - 1, pageIndex + 3);
    const arr: Array<{ idx: number; page: BookPage }> = [];
    for (let i = start; i <= end; i++) {
      arr.push({ idx: i, page: getBookPage(book, i, user.allowTurkishSlang) });
    }
    return arr;
  }, [settings.pageTransition, pageIndex, totalPages, book, user.allowTurkishSlang]);

  const effectivePaddingX = Math.max(12, settings.pagePaddingX - settings.pdfCropPercent * 1.5);
  const rulerHeight = Math.max(24, Math.round(settings.fontSize * settings.lineHeight + 8));
  const currentHour = new Date().getHours();
  const showEveningAdvice =
    !eveningDismissed &&
    (currentHour >= 19 || currentHour < 6) &&
    settings.themePreset === 'paper';

  const applyQuickReaderPreset = (preset: 'dark' | 'sepia') => {
    const t = READER_THEME_PRESETS[preset];
    setSettings((prev) => ({
      ...prev,
      themePreset: preset,
      textColor: t.textColor,
      pageBgColor: t.pageBgColor,
      outerBgColor: t.outerBgColor,
      accentColor: t.accentColor,
      borderColor: t.borderColor
    }));
  };

  return (
    <div
      className={`${
        liveAudioView && !settings.zenMode ? 'h-screen overflow-hidden' : 'min-h-screen'
      } flex flex-col transition-colors safe-top safe-bottom relative select-text`}
      style={{
        backgroundColor: liveAudioView ? '#121212' : settings.outerBgColor,
        color: settings.textColor
      }}
      onMouseMove={(e) => {
        if (settings.readingRuler) setRulerY(e.clientY);
      }}
      onTouchMove={(e) => {
        if (settings.readingRuler && e.touches[0]) {
          setRulerY(e.touches[0].clientY);
        }
      }}
    >
      {/* Brightness dim overlay (keeps position: fixed viewport-accurate without filter containing-block bug) */}
      {settings.brightness < 100 && (
        <div
          className="pointer-events-none fixed inset-0 z-40"
          style={{
            backgroundColor: `rgba(0, 0, 0, ${((100 - settings.brightness) / 130).toFixed(2)})`
          }}
        />
      )}

      {/* Blue light warmth overlay */}
      {settings.blueLightWarmth > 0 && (
        <div
          className="pointer-events-none fixed inset-0 z-40"
          style={{
            backgroundColor: `rgba(255, 166, 56, ${settings.blueLightWarmth / 160})`
          }}
        />
      )}

      {/* Horizontal Reading Ruler (Viewport-Locked, Zero Scroll Drift) */}
      {settings.readingRuler && (
        <div
          className="pointer-events-none fixed left-0 right-0 z-30 border-y"
          style={{
            top: `${Math.round(rulerY - rulerHeight / 2)}px`,
            height: `${rulerHeight}px`,
            borderColor: `${settings.accentColor}88`,
            backgroundColor: `${settings.accentColor}1c`
          }}
        />
      )}

      {/* Modals */}
      <ReaderSettingsPanel
        isOpen={settingsOpen}
        settings={settings}
        onChange={setSettings}
        onClose={() => setSettingsOpen(false)}
      />
      <AmbientMixerModal
        isOpen={ambientOpen}
        onClose={() => setAmbientOpen(false)}
      />
      <VoicePickerModal
        isOpen={voicePickerOpen}
        voices={voices}
        selectedVoiceId={selectedVoiceId}
        onSelectVoice={(vid) => handleVoiceChange(vid)}
        onPreviewVoice={(v) => handlePreviewVoice(v)}
        volume={voiceVolume}
        onChangeVolume={handleVolumeChange}
        speed={speed}
        onChangeSpeed={(sp) => handleSpeedChange(sp)}
        targetLang={targetLang}
        onChangeLang={(lang) => {
          ttsManager.stop();
          setIsSpeaking(false);
          setTargetLang(lang);
        }}
        autoAdvance={autoAdvance}
        onToggleAutoAdvance={setAutoAdvance}
        volumeKeyPageTurn={settings.volumeKeyPageTurn}
        onToggleVolumeKeyPageTurn={(next) =>
          setSettings((s) => ({ ...s, volumeKeyPageTurn: next }))
        }
        onOpenVoiceStudio={() => {
          ttsManager.stop();
          onOpenVoiceStudio();
        }}
        onClose={() => setVoicePickerOpen(false)}
      />
      <BookSearchModal
        isOpen={searchOpen}
        book={book}
        allowSlang={user.allowTurkishSlang}
        onJumpToPage={(pIdx) => goToPage(pIdx, false)}
        onClose={() => setSearchOpen(false)}
      />
      <HighlightsModal
        isOpen={highlightsOpen}
        bookIdFilter={book.id}
        onClose={() => {
          setHighlightsOpen(false);
          setBookHighlights(loadAllHighlights().filter((h) => h.bookId === book.id));
        }}
        onJumpToPage={(_bid, pIdx) => goToPage(pIdx, false)}
        onOpenQuoteCard={(entry) => setQuoteCardTarget(entry)}
      />
      <QuoteCardModal
        isOpen={Boolean(quoteCardTarget)}
        quoteText={quoteCardTarget?.text || ''}
        bookTitle={quoteCardTarget?.bookTitle || book.title}
        bookAuthor={quoteCardTarget?.bookAuthor || book.author}
        onClose={() => setQuoteCardTarget(null)}
      />

      {/* Story Illustration Lightbox Zoom */}
      {zoomedIllustration && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/95 p-4"
          onClick={() => setZoomedIllustration(null)}
        >
          <div className="max-w-4xl w-full space-y-3">
            <StoryIllustration illustration={zoomedIllustration} fullCanvas={true} />
            <p className="text-xs text-slate-300 text-center">Kapatmak için herhangi bir yere dokunun</p>
          </div>
        </div>
      )}

      {/* Image / Comic Panel Lightbox Zoom */}
      {zoomedPanel && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/95 p-4"
          onClick={() => setZoomedPanel(null)}
        >
          <div className="max-w-2xl w-full rounded-3xl border-2 border-amber-400 bg-slate-900 p-6 space-y-4">
            <div className="flex items-center justify-between text-amber-300 font-bold">
              <span>{zoomedPanel.caption} (Tam Ekran Yakınlaştırma)</span>
              <span className="text-3xl">{zoomedPanel.sceneMood}</span>
            </div>
            <svg viewBox="0 0 320 140" className="w-full h-56 rounded-2xl bg-slate-950">
              <circle cx="70" cy="70" r="34" fill="#f59e0b" opacity="0.25" />
              <circle cx="70" cy="64" r="18" fill="#fbbf24" />
              <rect x="120" y="24" width="180" height="92" rx="16" fill="#1e293b" stroke="#f59e0b" strokeWidth="2" />
              <text x="136" y="54" fill="#fde68a" fontSize="14" fontWeight="bold">
                {zoomedPanel.speaker}:
              </text>
              <text x="136" y="80" fill="#f8fafc" fontSize="12">
                {zoomedPanel.bubble.slice(0, 32)}
              </text>
            </svg>
            <p className="text-base text-white">
              <strong>{zoomedPanel.speaker}:</strong> “{zoomedPanel.bubble}”
            </p>
            <p className="text-xs text-slate-400 text-center">Kapatmak için herhangi bir yere dokunun</p>
          </div>
        </div>
      )}

      {/* Zen Mode Exit Button */}
      {settings.zenMode && (
        <button
          type="button"
          onClick={() => setSettings((s) => ({ ...s, zenMode: false }))}
          className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-950/85 px-3.5 py-2 text-xs font-bold text-amber-300 shadow-xl backdrop-blur-md"
        >
          <Eye className="h-3.5 w-3.5" />
          Menüleri Göster
        </button>
      )}

      {/* Clean Single-Row Top Bar */}
      {!settings.zenMode && (
        <header className="sticky top-0 z-30 border-b border-slate-700/60 backdrop-blur-md bg-slate-900/95 text-slate-100 px-3 sm:px-6 py-2.5 shadow-md">
          <div className="mx-auto max-w-5xl flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => {
                  ttsManager.stop();
                  onBack();
                }}
                className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold hover:bg-slate-800 shrink-0"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Geri</span>
              </button>
              <BookCoverArt book={book} variant="mini" className="h-9 w-7 rounded shrink-0" />
              <div className="min-w-0">
                <h1 className="truncate text-sm font-bold text-amber-300 flex items-center gap-1.5">
                  <span className="truncate">{book.title}</span>
                  {book.isOriginalBook && (
                    <span className="shrink-0 rounded-md bg-emerald-500/20 border border-emerald-400/50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                      ✅ Orijinal Kitap
                    </span>
                  )}
                </h1>
                <p className="truncate text-[11px] text-slate-400">
                  {book.publisher ? `${book.publisher} • ` : ''}Sayfa {pageIndex + 1}/{totalPages} (%{readPercent}) • ~{estMinutesLeftTotal} dk
                  {translationNotice ? ` • ${translating ? 'Çevriliyor...' : translationNotice}` : ''}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-xs">

              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-2 text-slate-200 hover:bg-slate-800"
                title="Ara"
              >
                <Search className="h-3.5 w-3.5 text-sky-400" />
                <span className="hidden sm:inline">Ara</span>
              </button>

              <button
                type="button"
                onClick={() => setHighlightsOpen(true)}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-2 text-slate-200 hover:bg-slate-800"
                title="Notlar"
              >
                <Highlighter className="h-3.5 w-3.5 text-amber-400" />
                <span className="hidden sm:inline">Notlar</span>
              </button>

              <button
                type="button"
                onClick={() => setAmbientOpen(true)}
                className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-2 font-semibold transition ${
                  ambientAudioEngine.getActiveCount() > 0
                    ? 'border-sky-400/70 bg-sky-500/20 text-sky-200'
                    : 'border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800'
                }`}
                title="Fon Müzikleri & Yağmur/Rüzgar"
              >
                <CloudRain className="h-3.5 w-3.5 text-sky-400" />
                <span className="hidden sm:inline">Fon</span>
              </button>

              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                className="inline-flex items-center gap-1 rounded-xl border border-amber-400/50 bg-amber-500/15 px-3 py-2 font-bold text-amber-300 hover:bg-amber-500/25"
              >
                <Settings2 className="h-3.5 w-3.5" />
                <span>Ayarlar</span>
              </button>
            </div>
          </div>

          {settings.showProgressBar && (
            <div className="mx-auto max-w-5xl mt-2 h-1 w-full rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-orange-400 transition-all duration-300"
                style={{ width: `${readPercent}%` }}
              />
            </div>
          )}
        </header>
      )}

      {/* Akşam Saatlerinde Beyaz Temayı Değiştirme Tavsiyesi */}
      {!settings.zenMode && showEveningAdvice && (
        <div className="mx-auto w-full max-w-5xl px-3 sm:px-6 pt-3">
          <div className="rounded-2xl border border-amber-500/40 bg-slate-900 text-slate-100 px-4 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2 shadow-lg">
            <span>
              🌙 <strong>Akşam Saatleri Tavsiyesi:</strong> Gözlerinizi yormamak için akşam saatlerinde beyaz kâğıt yerine <strong>Koyu Mod</strong> veya <strong>Sepya</strong> temasına geçmenizi öneririz.
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => applyQuickReaderPreset('dark')}
                className="rounded-lg bg-amber-500 px-3 py-1 font-bold text-slate-950 hover:bg-amber-400"
              >
                🌙 Koyu Moda Geç
              </button>
              <button
                type="button"
                onClick={() => applyQuickReaderPreset('sepia')}
                className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 font-semibold text-amber-200 hover:bg-slate-700"
              >
                📜 Sepya
              </button>
              <button
                type="button"
                onClick={() => setEveningDismissed(true)}
                className="rounded-lg px-2 py-1 text-slate-400 hover:text-white"
              >
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Subtle Reaction Strip when enabled */}
      {!settings.zenMode && settings.showReactionBar && !(displayedPage.isImageOnly || book.isImageOnly) && (
        <div className="mx-auto w-full max-w-5xl px-3 sm:px-6 pt-3 flex justify-end">
          <PageReactionBar
            currentReaction={pageReaction}
            allowProfanity={book.isAdult18Plus || user.adult18Unlocked}
            onReact={(emoji, note) => {
              setPageReaction(emoji);
              onRecordReaction(book, pageIndex, emoji, note);
            }}
          />
        </div>
      )}

      {/* Selection Action Toolbar (Highlight, Note, Quote Card & Dictionary) */}
      {selectedSnippet && (
        <div className="fixed top-28 left-1/2 -translate-x-1/2 z-50 w-[94%] max-w-xl rounded-2xl border border-amber-400/60 bg-slate-900/95 p-3.5 text-xs text-slate-100 shadow-2xl backdrop-blur-md space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-amber-300 truncate">
              Seçili: “{selectedSnippet.slice(0, 65)}...”
            </span>
            <button
              type="button"
              onClick={() => setSelectedSnippet('')}
              className="text-slate-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={highlightNote}
              onChange={(e) => setHighlightNote(e.target.value)}
              placeholder="İsteğe bağlı not yazın..."
              className="flex-1 min-w-[140px] rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
            />
            <input
              type="text"
              value={highlightTags}
              onChange={(e) => setHighlightTags(e.target.value)}
              placeholder="#felsefe #alıntı"
              className="w-32 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-sky-300"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400">Altını Çiz:</span>
              {(Object.keys(HIGHLIGHT_COLOR_META) as HighlightColor[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => handleSaveHighlight(c)}
                  className="h-6 w-6 rounded-full border border-white/40 hover:scale-110 transition"
                  style={{ backgroundColor: HIGHLIGHT_COLOR_META[c].hex }}
                  title={`${HIGHLIGHT_COLOR_META[c].label} ile işaretle`}
                />
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleLookupSelection(selectedSnippet)}
                className="inline-flex items-center gap-1 rounded-lg border border-sky-500/50 bg-sky-500/15 px-2.5 py-1.5 font-semibold text-sky-300"
              >
                <BookOpen className="h-3.5 w-3.5" />
                TDK Sözlük & Çeviri
              </button>
              <button
                type="button"
                onClick={() =>
                  setQuoteCardTarget({
                    id: 'preview',
                    bookId: book.id,
                    bookTitle: book.title,
                    bookAuthor: book.author,
                    pageIndex,
                    cfi: currentCfi,
                    text: selectedSnippet,
                    color: 'yellow',
                    note: highlightNote,
                    tags: [],
                    createdAt: new Date().toISOString()
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg bg-amber-500 px-2.5 py-1.5 font-bold text-slate-950"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Görsel Kart
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Built-in TDK Dictionary & Translation Pop-up */}
      {(dictResult || dictLoading) && (
        <div className="fixed bottom-24 right-4 z-50 w-80 max-w-[92vw] rounded-2xl border border-sky-500/50 bg-slate-900/95 p-4 text-xs text-slate-100 shadow-2xl backdrop-blur-md space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-bold text-sky-300">
              📖 {dictLoading ? 'Sözlükte aranıyor...' : `${dictResult?.word} (${dictResult?.source})`}
            </span>
            <button
              type="button"
              onClick={() => setDictResult(null)}
              className="text-slate-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          {dictResult && !dictLoading && (
            <>
              <p className="text-slate-200 leading-relaxed">{dictResult.meaning}</p>
              {dictResult.example && (
                <p className="italic text-slate-400">Örnek: “{dictResult.example}”</p>
              )}
              {dictResult.foreignTranslation && (
                <div className="rounded-lg bg-sky-500/15 px-2.5 py-1.5 text-sky-200">
                  <strong>{dictResult.foreignLangLabel}:</strong> {dictResult.foreignTranslation}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Inline Footnote Pop-up Bubble */}
      {activeFootnote && (
        <div className="fixed bottom-24 left-4 z-50 w-80 max-w-[92vw] rounded-2xl border border-amber-500/50 bg-slate-900/95 p-4 text-xs text-slate-100 shadow-2xl backdrop-blur-md space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="font-bold text-amber-300">
              📌 Dipnot [{activeFootnote.id}]: {activeFootnote.term}
            </span>
            <button
              type="button"
              onClick={() => setActiveFootnote(null)}
              className="text-slate-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="text-slate-200 leading-relaxed">{activeFootnote.note}</p>
        </div>
      )}

      {/* Main Reading Area or Live Synced Audio Canvas */}
      {liveAudioView ? (
        <div className="flex-1 flex min-h-0 w-full overflow-hidden relative">
          {/* Synced Audio Text Canvas */}
          <div
            className="flex-1 overflow-y-auto px-4 sm:px-10 md:px-14 py-5 sm:py-8 relative"
            style={{ background: canvasTheme.bg }}
          >
            {/* Subtle Floating Canvas Controls */}
            <div className="mx-auto max-w-4xl flex flex-wrap items-center justify-between gap-2 pb-6 text-white/80">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-xs font-bold text-white/95 truncate max-w-[200px] sm:max-w-xs">
                  {book.title}
                </span>
                <span className="text-[11px] text-white/60 shrink-0">
                  • Sayfa {pageIndex + 1}/{totalPages}
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    userDismissedLiveRef.current = true;
                    setLiveAudioView(false);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-black/35 hover:bg-black/55 border border-white/15 px-3 py-1.5 font-semibold text-white transition"
                  title="Normal Kitap Sayfasına Dön"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Sayfaya Geç</span>
                </button>
                <button
                  type="button"
                  onClick={() => setVoicePickerOpen(true)}
                  className="inline-flex items-center gap-1 rounded-full bg-black/35 hover:bg-black/55 border border-white/15 px-2.5 py-1.5 font-semibold text-white transition"
                  title="Ses ve Okuma Hızı"
                >
                  <AudioLines className="h-3.5 w-3.5 text-[#1DB954]" />
                  <span className="hidden sm:inline">{activeVoice.name.replace(/^\d+\.\s*/, '').split(' ')[0]}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setQueueOpen((v) => !v)}
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1.5 font-semibold transition ${
                    queueOpen
                      ? 'bg-[#1DB954]/20 border-[#1DB954]/60 text-[#1DB954]'
                      : 'bg-black/35 border-white/15 text-white hover:bg-black/55'
                  }`}
                  title="Sıradaki Sayfalar"
                >
                  <ListMusic className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Optional Illustration on Image/Illustrated Pages */}
            {displayedPage.illustration && (
              <div className="mx-auto max-w-2xl mb-6 rounded-2xl overflow-hidden shadow-2xl border border-white/10">
                <StoryIllustration
                  illustration={displayedPage.illustration}
                  onZoom={() => setZoomedIllustration(displayedPage.illustration!)}
                />
              </div>
            )}

            {/* Synchronized Sentence-by-Sentence Highlighted Text */}
            <div className="mx-auto max-w-4xl space-y-4 sm:space-y-5 pb-16 pt-2">
              {speechSegments.map((seg) => {
                const isActive = seg.index === activeSegmentIdx;
                const isPast = seg.index < activeSegmentIdx;
                const lineColor = isActive
                  ? '#FFFFFF'
                  : isPast
                  ? canvasTheme.pastColor
                  : canvasTheme.upcomingColor;

                return (
                  <button
                    key={`${pageIndex}-${seg.index}`}
                    ref={(el) => {
                      segmentRefs.current[seg.index] = el;
                    }}
                    type="button"
                    onClick={() =>
                      startSpeakingFromSegment(seg.index, displayedPage, targetLang, activeVoice, speed)
                    }
                    className={`block w-full text-left font-extrabold tracking-tight leading-snug transition-all duration-300 rounded-xl px-2 py-1 -mx-2 hover:text-white ${
                      isActive
                        ? 'text-2xl sm:text-3xl md:text-[34px] scale-[1.01]'
                        : 'text-xl sm:text-2xl md:text-[30px]'
                    }`}
                    style={{
                      color: lineColor,
                      textShadow: isActive ? '0 2px 20px rgba(255,255,255,0.22)' : 'none'
                    }}
                  >
                    {seg.text}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Audio Queue & Now Playing Panel */}
          {queueOpen && (
            <aside className="fixed inset-y-0 right-0 z-40 w-80 max-w-[88vw] lg:static lg:z-auto lg:w-80 xl:w-96 shrink-0 bg-[#121212] border-l border-white/10 text-white flex flex-col overflow-hidden shadow-2xl">
              <div className="flex items-center justify-between px-4 pt-4 pb-2 border-b border-white/10">
                <div className="flex items-center gap-4 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setQueueTab('queue')}
                    className={`pb-2 border-b-2 transition ${
                      queueTab === 'queue'
                        ? 'text-white border-[#1DB954]'
                        : 'text-[#b3b3b3] border-transparent hover:text-white'
                    }`}
                  >
                    Sıraya Ekle
                  </button>
                  <button
                    type="button"
                    onClick={() => setQueueTab('voice')}
                    className={`pb-2 border-b-2 transition ${
                      queueTab === 'voice'
                        ? 'text-white border-[#1DB954]'
                        : 'text-[#b3b3b3] border-transparent hover:text-white'
                    }`}
                  >
                    Ses & Hız
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setQueueOpen(false)}
                  className="p-1.5 rounded-full text-[#b3b3b3] hover:text-white hover:bg-white/10"
                  title="Paneli Kapat"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-5">
                {queueTab === 'queue' ? (
                  <>
                    <div>
                      <p className="text-xs font-bold text-[#b3b3b3] mb-2.5">Şu anda okunan</p>
                      <div className="flex items-center gap-3 rounded-xl bg-[#1a1a1a] p-2.5 border border-white/5">
                        <BookCoverArt book={book} variant="mini" className="h-12 w-10 rounded-md shrink-0" />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-extrabold text-[#1DB954] truncate">{book.title}</p>
                          <p className="text-[11px] text-[#b3b3b3] truncate">
                            Sayfa {pageIndex + 1}/{totalPages} • {book.author}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-xl bg-[#1e1e1e] p-3.5 space-y-2 border border-white/5">
                      <p className="text-xs font-bold text-white">Sesli Dinleme Profili</p>
                      <p className="text-[11px] text-[#b3b3b3]">
                        {activeVoice.name.replace(/^\d+\.\s*/, '')} ({LANGUAGE_LABELS[targetLang]})
                      </p>
                      <button
                        type="button"
                        onClick={() => setVoicePickerOpen(true)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#1DB954] px-3.5 py-1.5 text-[11px] font-bold text-black hover:bg-[#1ed760] transition"
                      >
                        <AudioLines className="h-3.5 w-3.5" />
                        Anlatıcıyı Değiştir
                      </button>
                    </div>

                    <div>
                      <p className="text-xs font-bold text-[#b3b3b3] mb-2.5">
                        Sıradaki sayfalar: {book.title}
                      </p>
                      <div className="space-y-1.5">
                        {Array.from(
                          { length: Math.min(12, Math.max(0, totalPages - 1 - pageIndex)) },
                          (_, offset) => pageIndex + 1 + offset
                        ).map((nextIdx) => {
                          const nextPg = getBookPage(book, nextIdx, user.allowTurkishSlang);
                          return (
                            <button
                              key={nextIdx}
                              type="button"
                              onClick={() => goToPage(nextIdx, isSpeaking)}
                              className="w-full flex items-center gap-3 rounded-lg p-2 text-left hover:bg-white/10 transition group"
                            >
                              <BookCoverArt book={book} variant="mini" className="h-10 w-8 rounded shrink-0" />
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-bold text-white truncate group-hover:text-[#1DB954]">
                                  Sayfa {nextIdx + 1}{nextPg.title ? ` — ${nextPg.title}` : ''}
                                </p>
                                <p className="text-[11px] text-[#b3b3b3] truncate">
                                  {(nextPg.audioCaption || nextPg.content || book.author).replace(/\s+/g, ' ')}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                        {pageIndex >= totalPages - 1 && (
                          <p className="text-xs text-[#b3b3b3] italic py-2">
                            Kitabın son sayfasındasınız.
                          </p>
                        )}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs font-bold text-[#b3b3b3] mb-2">Hızlı Okuma Hızı</p>
                      <div className="grid grid-cols-4 gap-1.5">
                        {[0.85, 1.0, 1.15, 1.35].map((sp) => (
                          <button
                            key={sp}
                            type="button"
                            onClick={() => handleSpeedChange(sp)}
                            className={`rounded-lg py-2 text-xs font-bold border transition ${
                              speed === sp
                                ? 'bg-[#1DB954] text-black border-[#1DB954]'
                                : 'bg-[#1a1a1a] text-white border-white/10 hover:border-white/30'
                            }`}
                          >
                            {sp}x
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#b3b3b3] mb-2">Anlatıcı Seç</p>
                      <div className="space-y-1.5">
                        {voices.map((v) => (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() => handleVoiceChange(v.id)}
                            className={`w-full text-left rounded-xl p-2.5 border text-xs transition ${
                              v.id === selectedVoiceId
                                ? 'bg-[#1DB954]/15 border-[#1DB954] text-white'
                                : 'bg-[#1a1a1a] border-white/5 text-[#d4d4d4] hover:border-white/25'
                            }`}
                          >
                            <div className="font-bold truncate">{v.name}</div>
                            <div className="text-[10px] text-[#9e9e9e] truncate">{v.category}</div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </aside>
          )}
        </div>
      ) : (
      /* Standard Book Page Reading Area with One-Handed Side Tap Zones */
      <main
        className="relative flex-1 mx-auto w-full px-3 sm:px-6 py-5 sm:py-7 flex flex-col"
        style={{
          maxWidth:
            settings.pageTransition === 'two-column'
              ? `${Math.max(1120, settings.pageMaxWidth + 240)}px`
              : `${settings.pageMaxWidth}px`
        }}
        onMouseUp={handleMouseUpSelection}
        onDoubleClick={handleDoubleClickWord}
        onTouchStart={handleTouchStartWord}
        onTouchEnd={handleTouchEndWord}
      >
        {/* Left & Right One-Handed Tap Edge Zones (non-scroll modes) */}
        {settings.pageTransition !== 'scroll' && (
          <>
            <button
              type="button"
              aria-label="Önceki Sayfa (Sol Kenar)"
              onClick={() => goToPage(pageIndex - 1, false)}
              className="hidden sm:flex fixed left-1 top-1/2 -translate-y-1/2 z-20 h-44 w-10 items-center justify-center rounded-2xl opacity-20 hover:opacity-80 transition bg-slate-800/40 text-amber-300"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button
              type="button"
              aria-label="Sonraki Sayfa (Sağ Kenar)"
              onClick={() => goToPage(pageIndex + 1, false)}
              className="hidden sm:flex fixed right-1 top-1/2 -translate-y-1/2 z-20 h-44 w-10 items-center justify-center rounded-2xl opacity-20 hover:opacity-80 transition bg-slate-800/40 text-amber-300"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </>
        )}

        {settings.pageTransition === 'scroll' ? (
          <div className="space-y-6">
            {scrollWindowPages.map((entry) => (
              <article
                key={entry.idx}
                className="shadow-xl transition-all"
                style={{
                  backgroundColor: settings.pageBgColor,
                  color: settings.textColor,
                  borderColor: settings.borderColor,
                  borderWidth: `${settings.borderWidth}px`,
                  borderStyle: 'solid',
                  borderRadius: `${settings.borderRadius}px`,
                  paddingLeft: `${effectivePaddingX}px`,
                  paddingRight: `${effectivePaddingX}px`,
                  paddingTop: `${settings.pagePaddingY}px`,
                  paddingBottom: `${settings.pagePaddingY}px`
                }}
              >
                {entry.page.illustration && (
                  <StoryIllustration
                    illustration={entry.page.illustration}
                    fullCanvas={Boolean(entry.page.isImageOnly || book.isImageOnly)}
                    onZoom={
                      entry.page.isImageOnly || book.isImageOnly
                        ? undefined
                        : () => setZoomedIllustration(entry.page.illustration!)
                    }
                  />
                )}
                {!(entry.page.isImageOnly || book.isImageOnly) && (
                  <>
                    {entry.page.title && (
                      <h2
                        className="text-xl sm:text-2xl font-bold mb-5 pb-2 border-b"
                        style={{
                          color: settings.accentColor,
                          borderColor: `${settings.accentColor}33`,
                          fontFamily: FONT_FAMILY_CSS[settings.fontFamily].css
                        }}
                      >
                        {entry.page.title}
                      </h2>
                    )}
                    <div
                      style={{
                        fontFamily: FONT_FAMILY_CSS[settings.fontFamily].css,
                        fontSize: `${settings.fontSize}px`,
                        fontWeight: settings.fontWeight,
                        lineHeight: settings.lineHeight,
                        letterSpacing: `${settings.letterSpacing}px`,
                        textAlign: settings.textAlign
                      }}
                    >
                      {entry.page.content.split('\n\n').map((p, i) => (
                        <p
                          key={i}
                          style={{ marginBottom: `${settings.paragraphSpacing}px`, whiteSpace: 'pre-line' }}
                        >
                          {settings.bionicReading ? renderBionicText(p) : p}
                        </p>
                      ))}
                    </div>
                  </>
                )}
              </article>
            ))}
          </div>
        ) : (
          <div className="kb-page-stage flex-1 flex flex-col">
            <article
              key={flipAnimKey}
              data-ambient-tick={ambientTick}
              className={`flex-1 min-h-[68vh] flex flex-col justify-between shadow-2xl transition-all duration-300 ${
                flipAnimKey === 0 || settings.pageTurnEffect === 'none'
                  ? ''
                  : settings.pageTurnEffect === '3d-curl'
                  ? turnDirection === 'next'
                    ? 'kb-anim-3d-next'
                    : 'kb-anim-3d-prev'
                  : settings.pageTurnEffect === 'slide'
                  ? turnDirection === 'next'
                    ? 'kb-anim-slide-next'
                    : 'kb-anim-slide-prev'
                  : 'kb-anim-fade'
              }`}
              style={{
              backgroundColor: settings.pageBgColor,
              color: settings.textColor,
              borderColor: settings.borderColor,
              borderWidth: `${settings.borderWidth}px`,
              borderStyle: 'solid',
              borderRadius: `${settings.borderRadius}px`,
              paddingLeft: `${effectivePaddingX}px`,
              paddingRight: `${effectivePaddingX}px`,
              paddingTop: `${settings.pagePaddingY}px`,
              paddingBottom: `${settings.pagePaddingY}px`
            }}
          >
            {displayedPage.isImageOnly || book.isImageOnly ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-4 py-2">
                {displayedPage.illustration && (
                  <StoryIllustration illustration={displayedPage.illustration} fullCanvas={true} />
                )}
                {displayedPage.interactiveItems && displayedPage.interactiveItems.length > 0 && (
                  <div className="w-full flex flex-wrap items-center justify-center gap-3 pt-1">
                    {displayedPage.interactiveItems.map((item) => {
                      const ringing = activeSoundCardId === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setActiveSoundCardId(item.id);
                            playInteractiveItemSound(item);
                            window.setTimeout(() => setActiveSoundCardId(null), 900);
                          }}
                          className={`flex items-center gap-3 rounded-3xl border-2 px-5 py-3.5 shadow-lg transition active:scale-95 ${
                            ringing ? 'scale-105 ring-4 ring-amber-400/50' : 'hover:-translate-y-0.5'
                          }`}
                          style={{
                            backgroundColor: `${settings.accentColor}1c`,
                            borderColor: settings.accentColor,
                            color: settings.textColor
                          }}
                        >
                          <span className="text-4xl">{item.emoji}</span>
                          <span className="text-sm font-extrabold">{item.label}</span>
                          <Volume2 className="w-5 h-5" style={{ color: settings.accentColor }} />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
            <div>
              {displayedPage.title && (
                <div className="flex flex-wrap items-center justify-between gap-2 mb-6 pb-3 border-b" style={{ borderColor: `${settings.accentColor}33` }}>
                  <h2
                    className="text-xl sm:text-3xl font-bold"
                    style={{
                      color: settings.accentColor,
                      fontFamily: FONT_FAMILY_CSS[settings.fontFamily].css
                    }}
                  >
                    {displayedPage.title}
                  </h2>

                  {/* Inline Footnote Pop-up Triggers */}
                  {displayedPage.footnotes && displayedPage.footnotes.length > 0 && (
                    <div className="flex items-center gap-1.5">
                      {displayedPage.footnotes.map((fn) => (
                        <button
                          key={fn.id}
                          type="button"
                          onClick={() => setActiveFootnote(fn)}
                          className="rounded-lg border px-2 py-0.5 text-[11px] font-bold hover:opacity-80"
                          style={{
                            borderColor: `${settings.accentColor}66`,
                            color: settings.accentColor
                          }}
                          title={`Dipnot [${fn.id}]: ${fn.term}`}
                        >
                          [{fn.id}] {fn.term}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {displayedPage.illustration && (
                <StoryIllustration
                  illustration={displayedPage.illustration}
                  onZoom={() => setZoomedIllustration(displayedPage.illustration!)}
                />
              )}

              {displayedPage.interactiveItems && displayedPage.interactiveItems.length > 0 && (
                <div className="mb-6 flex flex-wrap items-center gap-2.5">
                  {displayedPage.interactiveItems.map((item) => {
                    const ringing = activeSoundCardId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setActiveSoundCardId(item.id);
                          playInteractiveItemSound(item);
                          window.setTimeout(() => setActiveSoundCardId(null), 900);
                        }}
                        className={`inline-flex items-center gap-2 rounded-2xl border-2 px-4 py-2.5 text-xs font-bold shadow transition active:scale-95 ${
                          ringing ? 'scale-105 ring-2 ring-amber-400' : 'hover:opacity-90'
                        }`}
                        style={{
                          backgroundColor: `${settings.accentColor}16`,
                          borderColor: settings.accentColor,
                          color: settings.textColor
                        }}
                      >
                        <span className="text-2xl">{item.emoji}</span>
                        <span>{item.label}</span>
                        <Volume2 className="w-4 h-4" style={{ color: settings.accentColor }} />
                      </button>
                    );
                  })}
                </div>
              )}

              {displayedPage.comicPanels && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                  {displayedPage.comicPanels.map((panel, idx) => (
                    <div
                      key={idx}
                      onDoubleClick={(e) => {
                        e.stopPropagation();
                        setZoomedPanel(panel);
                      }}
                      className="group relative rounded-2xl border-2 border-amber-500/40 bg-slate-950/90 p-4 text-slate-100 shadow-md cursor-zoom-in"
                      title="Tam ekran yakınlaştırmak için çift tıklayın"
                    >
                      <div className="flex items-center justify-between text-[11px] text-amber-300 mb-2">
                        <span className="font-bold uppercase tracking-wider">{panel.caption}</span>
                        <span className="inline-flex items-center gap-1 text-xl">
                          {panel.sceneMood}
                          <Maximize2 className="h-3.5 w-3.5 opacity-60 group-hover:opacity-100" />
                        </span>
                      </div>
                      <svg viewBox="0 0 240 80" className="w-full h-24 rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 mb-2">
                        <circle cx="48" cy="40" r="18" fill="#f59e0b" opacity="0.25" />
                        <circle cx="48" cy="36" r="10" fill="#fbbf24" />
                        <rect x="82" y="14" width="144" height="52" rx="12" fill="#1e293b" stroke="#f59e0b" strokeWidth="1.5" />
                        <text x="94" y="34" fill="#fde68a" fontSize="10" fontWeight="bold">
                          {panel.speaker}:
                        </text>
                        <text x="94" y="50" fill="#e2e8f0" fontSize="9">
                          {panel.bubble.slice(0, 28)}
                        </text>
                      </svg>
                      <p className="text-xs text-slate-300">
                        <strong className="text-amber-300">{panel.speaker}:</strong> “{panel.bubble}”
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Single-Page or Side-by-Side Two-Column Book Spread */}
              <div
                className={
                  settings.pageTransition === 'two-column'
                    ? 'grid grid-cols-1 lg:grid-cols-2 gap-10 lg:divide-x lg:divide-slate-500/20'
                    : ''
                }
                style={{
                  fontFamily: FONT_FAMILY_CSS[settings.fontFamily].css,
                  fontSize: `${settings.fontSize}px`,
                  fontWeight: settings.fontWeight,
                  lineHeight: settings.lineHeight,
                  letterSpacing: `${settings.letterSpacing}px`,
                  textAlign: settings.textAlign
                }}
              >
                <div>
                  {paragraphs.map((para, pIdx) => {
                    const dimmed = settings.focusMode && pIdx !== focusedParagraphIdx;
                    return (
                      <p
                        key={pIdx}
                        onClick={() => setFocusedParagraphIdx(pIdx)}
                        className={`transition-opacity duration-200 ${
                          settings.dropCap && pIdx === 0
                            ? 'first-letter:text-5xl first-letter:font-bold first-letter:float-left first-letter:mr-2.5 first-letter:leading-none'
                            : ''
                        } ${dimmed ? 'opacity-30 hover:opacity-75 cursor-pointer' : 'opacity-100'}`}
                        style={{
                          marginBottom: `${settings.paragraphSpacing}px`,
                          whiteSpace: 'pre-line'
                        }}
                      >
                        {renderParagraphContent(para, pIdx)}
                      </p>
                    );
                  })}
                </div>

                {settings.pageTransition === 'two-column' && nextRawPage && (
                  <div className="lg:pl-10">
                    {nextRawPage.illustration && (
                      <StoryIllustration
                        illustration={nextRawPage.illustration}
                        onZoom={() => setZoomedIllustration(nextRawPage.illustration!)}
                      />
                    )}
                    <div className="text-sm font-bold mb-4 opacity-75" style={{ color: settings.accentColor }}>
                      {nextRawPage.title}
                    </div>
                    {nextRawPage.content.split('\n\n').map((para, pIdx) => (
                      <p
                        key={pIdx}
                        style={{
                          marginBottom: `${settings.paragraphSpacing}px`,
                          whiteSpace: 'pre-line'
                        }}
                      >
                        {settings.bionicReading ? renderBionicText(para) : para}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            </div>
            )}

            {/* Page Navigation + Jump To Page */}
            <div className="mt-10 pt-6 border-t border-slate-700/30 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={pageIndex === 0}
                  onClick={() => goToPage(pageIndex - 1, false)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/60 px-5 py-2.5 text-sm font-semibold disabled:opacity-40 hover:bg-amber-500/10"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Önceki Sayfa
                </button>

                <form onSubmit={handleJumpSubmit} className="flex items-center gap-2 text-xs">
                  <span className="opacity-75">Sayfa</span>
                  <input
                    type="number"
                    min={1}
                    max={totalPages}
                    value={jumpInput}
                    onChange={(e) => setJumpInput(e.target.value)}
                    className="w-16 rounded-lg border border-slate-600/60 bg-transparent px-2 py-1.5 text-center font-bold focus:border-amber-400 focus:outline-none"
                  />
                  <span className="opacity-75">/ {totalPages}</span>
                  <button
                    type="submit"
                    className="rounded-lg border border-amber-500/50 px-2.5 py-1.5 font-semibold hover:bg-amber-500/10"
                    style={{ color: settings.accentColor }}
                  >
                    Git
                  </button>
                </form>

                <button
                  type="button"
                  disabled={pageIndex === totalPages - 1}
                  onClick={() =>
                    goToPage(
                      pageIndex + (settings.pageTransition === 'two-column' ? 2 : 1),
                      false
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-sm font-bold text-slate-950 disabled:opacity-40"
                  style={{ backgroundColor: settings.accentColor }}
                >
                  Sonraki Sayfa
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <input
                type="range"
                min={0}
                max={totalPages - 1}
                value={pageIndex}
                onChange={(e) => goToPage(Number(e.target.value), false)}
                className="w-full accent-amber-500 cursor-pointer"
              />
            </div>
          </article>
          </div>
        )}
      </main>
      )}

      {/* Now Playing Bottom Bar (PC + Android APK) */}
      {!settings.zenMode && (
        <footer className="sticky bottom-0 z-30 border-t border-white/10 bg-[#000000] text-white px-3 sm:px-5 py-2.5 shadow-[0_-8px_28px_rgba(0,0,0,0.8)]">
          <div className="mx-auto max-w-[1600px] grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(0,1.55fr)_minmax(0,1fr)] items-center gap-2.5">
            {/* Bottom-Left: Book Cover + Book Name + Author + Saved Check */}
            <div className="flex items-center gap-3 min-w-0">
              <BookCoverArt book={book} variant="mini" className="h-12 w-12 rounded-md shrink-0 shadow-md" />
              <div className="min-w-0 flex-1 max-w-[230px]">
                <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-white truncate">
                  <span className="truncate">{book.title}</span>
                  {isSpeaking && (
                    <span className="inline-flex items-end gap-0.5 h-3 shrink-0" aria-hidden="true">
                      <span className="w-0.5 h-2.5 bg-[#1DB954] animate-pulse rounded-full" />
                      <span className="w-0.5 h-3 bg-[#1DB954] animate-pulse rounded-full" />
                      <span className="w-0.5 h-1.5 bg-[#1DB954] animate-pulse rounded-full" />
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-[#b3b3b3] truncate">
                  {book.author} • S.{pageIndex + 1}/{totalPages}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setBookmarkedInPlayer((v) => !v)}
                className={`p-1 rounded-full shrink-0 transition ${
                  bookmarkedInPlayer ? 'text-[#1DB954]' : 'text-[#b3b3b3] hover:text-white'
                }`}
                title={bookmarkedInPlayer ? 'Kitaplığımda kayıtlı' : 'Kitaplığıma ekle'}
              >
                <CheckCircle2 className="h-5 w-5" />
              </button>
            </div>

            {/* Bottom-Center: Transport Controls + Live Time Seek Bar */}
            <div className="flex flex-col items-center justify-center gap-1.5 w-full">
              <div className="flex items-center justify-center gap-3 sm:gap-5">
                <button
                  type="button"
                  onClick={() => setAutoAdvance((v) => !v)}
                  className={`relative p-1.5 transition ${
                    autoAdvance ? 'text-[#1DB954]' : 'text-[#b3b3b3] hover:text-white'
                  }`}
                  title={autoAdvance ? 'Otomatik sayfa geçişi açık' : 'Otomatik sayfa geçişi kapalı'}
                >
                  <Shuffle className="h-4 w-4" />
                  {autoAdvance && (
                    <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 h-1 w-1 rounded-full bg-[#1DB954]" />
                  )}
                </button>

                <button
                  type="button"
                  disabled={pageIndex === 0 && activeSegmentIdx === 0}
                  onClick={handlePrevTransport}
                  className="p-1.5 text-[#b3b3b3] hover:text-white disabled:opacity-35 transition"
                  title="Önceki Bölüm / Sayfa"
                >
                  <SkipBack className="h-4 w-4 sm:h-5 sm:w-5 fill-current" />
                </button>

                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-full bg-white text-black shadow-lg hover:scale-105 active:scale-95 transition"
                  title={isSpeaking ? 'Duraklat' : 'Sesli Oynat'}
                >
                  {isSpeaking ? (
                    <Pause className="h-4 w-4 sm:h-5 sm:w-5 fill-current" />
                  ) : (
                    <Play className="h-4 w-4 sm:h-5 sm:w-5 fill-current ml-0.5" />
                  )}
                </button>

                <button
                  type="button"
                  disabled={pageIndex >= totalPages - 1 && activeSegmentIdx >= speechSegments.length - 1}
                  onClick={handleNextTransport}
                  className="p-1.5 text-[#b3b3b3] hover:text-white disabled:opacity-35 transition"
                  title="Sonraki Bölüm / Sayfa"
                >
                  <SkipForward className="h-4 w-4 sm:h-5 sm:w-5 fill-current" />
                </button>

                <button
                  type="button"
                  onClick={() => setRepeatPage((v) => !v)}
                  className={`relative p-1.5 transition ${
                    repeatPage ? 'text-[#1DB954]' : 'text-[#b3b3b3] hover:text-white'
                  }`}
                  title={repeatPage ? 'Sayfayı tekrarla açık' : 'Sayfayı tekrarla kapalı'}
                >
                  <Repeat className="h-4 w-4" />
                  {repeatPage && (
                    <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 h-1 w-1 rounded-full bg-[#1DB954]" />
                  )}
                </button>
              </div>

              {/* Elapsed / Interactive Seek Bar / Total Duration */}
              <div className="w-full max-w-xl flex items-center gap-2.5 text-[11px] text-[#b3b3b3]">
                <span className="tabular-nums shrink-0 w-9 text-right">
                  {formatAudioClock(segmentTiming.elapsedSec)}
                </span>
                <div className="relative flex-1 h-4 flex items-center group">
                  <div className="w-full h-1 rounded-full bg-[#4d4d4d] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-white group-hover:bg-[#1DB954] transition-all duration-150"
                      style={{ width: `${Math.max(1, segmentTiming.progressPct)}%` }}
                    />
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1000}
                    value={Math.round(segmentTiming.progressPct * 10)}
                    onChange={(e) => handleSeekRatio(Number(e.target.value) / 1000)}
                    aria-label="Sesli okuma konumu"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                </div>
                <span className="tabular-nums shrink-0 w-9">
                  {formatAudioClock(segmentTiming.totalSec)}
                </span>
              </div>
            </div>

            {/* Bottom-Right: Live Sync Toggle, Queue, Voice Selector, Volume Slider & Fullscreen */}
            <div className="flex flex-wrap items-center justify-between md:justify-end gap-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  const next = !liveAudioView;
                  userDismissedLiveRef.current = !next;
                  setLiveAudioView(next);
                }}
                className={`relative p-1.5 rounded-lg transition ${
                  liveAudioView ? 'text-[#1DB954]' : 'text-[#b3b3b3] hover:text-white'
                }`}
                title="Canlı Söz Takibi (Vurgulu Okuma)"
              >
                <Mic2 className="h-4 w-4" />
                {liveAudioView && (
                  <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 h-1 w-1 rounded-full bg-[#1DB954]" />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!liveAudioView) setLiveAudioView(true);
                  setQueueOpen((v) => !v);
                }}
                className={`p-1.5 rounded-lg transition ${
                  liveAudioView && queueOpen ? 'text-[#1DB954]' : 'text-[#b3b3b3] hover:text-white'
                }`}
                title="Sıradaki Sayfalar"
              >
                <ListMusic className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => setVoicePickerOpen(true)}
                className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#181818] px-2.5 py-1 text-[11px] font-bold text-[#d4d4d4] hover:text-white hover:border-[#1DB954] transition"
                title="Ses Seçenekleri ve Hız"
              >
                <AudioLines className="h-3.5 w-3.5 text-[#1DB954]" />
                <span>Sesler</span>
                <span className="text-[#1DB954]">{speed}x</span>
              </button>

              {/* Volume Control (Slider + +/- touch fallback) */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleToggleMute}
                  className="p-1 text-[#b3b3b3] hover:text-white transition"
                  title={voiceVolume === 0 ? 'Sesi Aç' : 'Sessize Al'}
                >
                  {voiceVolume <= 0.01 ? (
                    <VolumeX className="h-4 w-4 text-rose-400" />
                  ) : (
                    <Volume2 className="h-4 w-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleVolumeChange(voiceVolume - 0.15, 'down')}
                  className="sm:hidden p-1 text-[#b3b3b3] hover:text-white"
                  title="Sesi Azalt"
                >
                  <Minus className="h-3 w-3" />
                </button>
                <div className="relative w-20 sm:w-24 h-4 flex items-center group">
                  <div className="w-full h-1 rounded-full bg-[#4d4d4d] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-white group-hover:bg-[#1DB954] transition-all"
                      style={{ width: `${Math.round(voiceVolume * 100)}%` }}
                    />
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(voiceVolume * 100)}
                    onChange={(e) => {
                      const val = Number(e.target.value) / 100;
                      handleVolumeChange(val, val >= voiceVolume ? 'up' : 'down');
                    }}
                    aria-label="Ses düzeyi"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleVolumeChange(voiceVolume + 0.15, 'up')}
                  className="sm:hidden p-1 text-[#b3b3b3] hover:text-white"
                  title="Sesi Artır"
                >
                  <Plus className="h-3 w-3" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleToggleFullscreen}
                className="p-1.5 rounded-lg text-[#b3b3b3] hover:text-white transition"
                title={isFullscreen ? 'Tam Ekrandan Çık' : 'Tam Ekran'}
              >
                {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
};
