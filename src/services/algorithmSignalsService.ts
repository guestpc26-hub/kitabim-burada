import { Book, MoodTag, SubGenre } from '../types/book';

const ALGO_SIGNALS_KEY = 'kitabim_burada_algo_signals_v1';

export interface BookComment {
  id: string;
  bookId: string;
  authorName: string;
  text: string;
  createdAt: string;
}

export interface ReelWatchSignal {
  reelId: string;
  bookId?: string;
  subGenre?: SubGenre;
  completedCount: number;
  totalWatchedSec: number;
  lastWatchedAt: string;
}

export interface ColdStartProfile {
  completed: boolean;
  selectedAuthors: string[];
  selectedPublishers: string[];
  selectedGenres: SubGenre[];
  selectedMoods: MoodTag[];
  updatedAt?: string;
}

export interface AlgorithmSignalsStore {
  interestedBookIds: string[];
  notInterestedBookIds: string[];
  interestedGenres: Record<string, number>;
  notInterestedGenres: Record<string, number>;
  interestedAuthors: Record<string, number>;
  notInterestedAuthors: Record<string, number>;
  mutedPublisherIds: string[];
  blockedPublisherIds: string[];
  mutedKeywords: string[];
  favoritePublisherIds: string[];
  commentsByBookId: Record<string, BookComment[]>;
  reelWatchSignals: Record<string, ReelWatchSignal>;
  coldStart: ColdStartProfile;
  lastResetAt?: string;
}

export function createDefaultAlgorithmSignals(): AlgorithmSignalsStore {
  return {
    interestedBookIds: [],
    notInterestedBookIds: [],
    interestedGenres: {},
    notInterestedGenres: {},
    interestedAuthors: {},
    notInterestedAuthors: {},
    mutedPublisherIds: [],
    blockedPublisherIds: [],
    mutedKeywords: [],
    favoritePublisherIds: [],
    commentsByBookId: {},
    reelWatchSignals: {},
    coldStart: {
      completed: false,
      selectedAuthors: [],
      selectedPublishers: [],
      selectedGenres: [],
      selectedMoods: []
    }
  };
}

export function loadAlgorithmSignals(): AlgorithmSignalsStore {
  try {
    const raw = localStorage.getItem(ALGO_SIGNALS_KEY);
    if (!raw) return createDefaultAlgorithmSignals();
    const parsed = JSON.parse(raw) as Partial<AlgorithmSignalsStore>;
    const def = createDefaultAlgorithmSignals();
    return {
      ...def,
      ...parsed,
      interestedBookIds: Array.isArray(parsed.interestedBookIds) ? parsed.interestedBookIds : [],
      notInterestedBookIds: Array.isArray(parsed.notInterestedBookIds) ? parsed.notInterestedBookIds : [],
      interestedGenres: parsed.interestedGenres || {},
      notInterestedGenres: parsed.notInterestedGenres || {},
      interestedAuthors: parsed.interestedAuthors || {},
      notInterestedAuthors: parsed.notInterestedAuthors || {},
      mutedPublisherIds: Array.isArray(parsed.mutedPublisherIds) ? parsed.mutedPublisherIds : [],
      blockedPublisherIds: Array.isArray(parsed.blockedPublisherIds) ? parsed.blockedPublisherIds : [],
      mutedKeywords: Array.isArray(parsed.mutedKeywords) ? parsed.mutedKeywords : [],
      favoritePublisherIds: Array.isArray(parsed.favoritePublisherIds) ? parsed.favoritePublisherIds : [],
      commentsByBookId: parsed.commentsByBookId || {},
      reelWatchSignals: parsed.reelWatchSignals || {},
      coldStart: {
        ...def.coldStart,
        ...(parsed.coldStart || {}),
        selectedAuthors: Array.isArray(parsed.coldStart?.selectedAuthors)
          ? parsed.coldStart!.selectedAuthors
          : [],
        selectedPublishers: Array.isArray(parsed.coldStart?.selectedPublishers)
          ? parsed.coldStart!.selectedPublishers
          : [],
        selectedGenres: Array.isArray(parsed.coldStart?.selectedGenres)
          ? parsed.coldStart!.selectedGenres
          : [],
        selectedMoods: Array.isArray(parsed.coldStart?.selectedMoods)
          ? parsed.coldStart!.selectedMoods
          : []
      }
    };
  } catch {
    return createDefaultAlgorithmSignals();
  }
}

export function saveAlgorithmSignals(store: AlgorithmSignalsStore): AlgorithmSignalsStore {
  try {
    localStorage.setItem(ALGO_SIGNALS_KEY, JSON.stringify(store));
  } catch {
    // ignore storage quota errors
  }
  return store;
}

export function markBookInterested(
  store: AlgorithmSignalsStore,
  book: Book
): AlgorithmSignalsStore {
  const interestedBookIds = store.interestedBookIds.includes(book.id)
    ? store.interestedBookIds
    : [book.id, ...store.interestedBookIds].slice(0, 400);

  const notInterestedBookIds = store.notInterestedBookIds.filter((id) => id !== book.id);

  const next: AlgorithmSignalsStore = {
    ...store,
    interestedBookIds,
    notInterestedBookIds,
    interestedGenres: {
      ...store.interestedGenres,
      [book.subGenre]: (store.interestedGenres[book.subGenre] || 0) + 1
    },
    interestedAuthors: {
      ...store.interestedAuthors,
      [book.author]: (store.interestedAuthors[book.author] || 0) + 1
    }
  };
  return saveAlgorithmSignals(next);
}

export function markBookNotInterested(
  store: AlgorithmSignalsStore,
  book: Book
): AlgorithmSignalsStore {
  const notInterestedBookIds = store.notInterestedBookIds.includes(book.id)
    ? store.notInterestedBookIds
    : [book.id, ...store.notInterestedBookIds].slice(0, 500);

  const interestedBookIds = store.interestedBookIds.filter((id) => id !== book.id);

  const next: AlgorithmSignalsStore = {
    ...store,
    interestedBookIds,
    notInterestedBookIds,
    notInterestedGenres: {
      ...store.notInterestedGenres,
      [book.subGenre]: (store.notInterestedGenres[book.subGenre] || 0) + 1
    },
    notInterestedAuthors: {
      ...store.notInterestedAuthors,
      [book.author]: (store.notInterestedAuthors[book.author] || 0) + 1
    }
  };
  return saveAlgorithmSignals(next);
}

export function undoBookFeedback(
  store: AlgorithmSignalsStore,
  bookId: string
): AlgorithmSignalsStore {
  const next: AlgorithmSignalsStore = {
    ...store,
    interestedBookIds: store.interestedBookIds.filter((id) => id !== bookId),
    notInterestedBookIds: store.notInterestedBookIds.filter((id) => id !== bookId)
  };
  return saveAlgorithmSignals(next);
}

export function toggleMutePublisher(
  store: AlgorithmSignalsStore,
  publisherId: string
): AlgorithmSignalsStore {
  const exists = store.mutedPublisherIds.includes(publisherId);
  const mutedPublisherIds = exists
    ? store.mutedPublisherIds.filter((id) => id !== publisherId)
    : [publisherId, ...store.mutedPublisherIds];
  return saveAlgorithmSignals({ ...store, mutedPublisherIds });
}

export function toggleBlockPublisher(
  store: AlgorithmSignalsStore,
  publisherId: string
): AlgorithmSignalsStore {
  const exists = store.blockedPublisherIds.includes(publisherId);
  const blockedPublisherIds = exists
    ? store.blockedPublisherIds.filter((id) => id !== publisherId)
    : [publisherId, ...store.blockedPublisherIds];
  const favoritePublisherIds = exists
    ? store.favoritePublisherIds
    : store.favoritePublisherIds.filter((id) => id !== publisherId);
  return saveAlgorithmSignals({ ...store, blockedPublisherIds, favoritePublisherIds });
}

export function addMutedKeyword(
  store: AlgorithmSignalsStore,
  keyword: string
): AlgorithmSignalsStore {
  const clean = keyword.trim().toLowerCase();
  if (!clean || store.mutedKeywords.includes(clean)) return store;
  const mutedKeywords = [clean, ...store.mutedKeywords].slice(0, 100);
  return saveAlgorithmSignals({ ...store, mutedKeywords });
}

export function removeMutedKeyword(
  store: AlgorithmSignalsStore,
  keyword: string
): AlgorithmSignalsStore {
  const clean = keyword.trim().toLowerCase();
  const mutedKeywords = store.mutedKeywords.filter((k) => k !== clean);
  return saveAlgorithmSignals({ ...store, mutedKeywords });
}

export function toggleFavoritePublisher(
  store: AlgorithmSignalsStore,
  publisherId: string
): AlgorithmSignalsStore {
  const exists = store.favoritePublisherIds.includes(publisherId);
  const favoritePublisherIds = exists
    ? store.favoritePublisherIds.filter((id) => id !== publisherId)
    : [publisherId, ...store.favoritePublisherIds];
  // Unblock / unmute if user explicitly marks as Favorite
  const mutedPublisherIds = exists
    ? store.mutedPublisherIds
    : store.mutedPublisherIds.filter((id) => id !== publisherId);
  const blockedPublisherIds = exists
    ? store.blockedPublisherIds
    : store.blockedPublisherIds.filter((id) => id !== publisherId);
  return saveAlgorithmSignals({
    ...store,
    favoritePublisherIds,
    mutedPublisherIds,
    blockedPublisherIds
  });
}

export function addBookComment(
  store: AlgorithmSignalsStore,
  book: Book,
  authorName: string,
  text: string
): AlgorithmSignalsStore {
  const trimmed = text.trim();
  if (!trimmed) return store;
  const existing = store.commentsByBookId[book.id] || [];
  const newComment: BookComment = {
    id: `cmt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    bookId: book.id,
    authorName: authorName.trim() || 'Okur',
    text: trimmed,
    createdAt: new Date().toISOString()
  };
  const next: AlgorithmSignalsStore = {
    ...store,
    commentsByBookId: {
      ...store.commentsByBookId,
      [book.id]: [newComment, ...existing].slice(0, 50)
    },
    interestedGenres: {
      ...store.interestedGenres,
      [book.subGenre]: (store.interestedGenres[book.subGenre] || 0) + 1
    },
    interestedAuthors: {
      ...store.interestedAuthors,
      [book.author]: (store.interestedAuthors[book.author] || 0) + 1
    }
  };
  return saveAlgorithmSignals(next);
}

export function recordReelWatch(
  store: AlgorithmSignalsStore,
  payload: {
    reelId: string;
    bookId?: string;
    subGenre?: SubGenre;
    watchedSec: number;
    completed: boolean;
  }
): AlgorithmSignalsStore {
  const prev = store.reelWatchSignals[payload.reelId];
  const nextSignal: ReelWatchSignal = {
    reelId: payload.reelId,
    bookId: payload.bookId ?? prev?.bookId,
    subGenre: payload.subGenre ?? prev?.subGenre,
    completedCount: (prev?.completedCount || 0) + (payload.completed ? 1 : 0),
    totalWatchedSec: (prev?.totalWatchedSec || 0) + Math.max(1, Math.round(payload.watchedSec)),
    lastWatchedAt: new Date().toISOString()
  };

  const next: AlgorithmSignalsStore = {
    ...store,
    reelWatchSignals: {
      ...store.reelWatchSignals,
      [payload.reelId]: nextSignal
    }
  };
  return saveAlgorithmSignals(next);
}

export function saveColdStartProfile(
  store: AlgorithmSignalsStore,
  coldStart: ColdStartProfile
): AlgorithmSignalsStore {
  const next: AlgorithmSignalsStore = {
    ...store,
    coldStart: {
      ...coldStart,
      completed: true,
      updatedAt: new Date().toISOString()
    }
  };
  return saveAlgorithmSignals(next);
}

export function resetRecommendationHistory(): AlgorithmSignalsStore {
  const fresh: AlgorithmSignalsStore = {
    ...createDefaultAlgorithmSignals(),
    lastResetAt: new Date().toISOString()
  };
  return saveAlgorithmSignals(fresh);
}
