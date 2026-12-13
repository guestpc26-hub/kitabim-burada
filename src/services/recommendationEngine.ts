import {
  AnalyticsStore,
  Book,
  BookRecommendation,
  MoodTag,
  SubGenre,
  UserProfile
} from '../types/book';
import {
  AlgorithmSignalsStore,
  loadAlgorithmSignals
} from './algorithmSignalsService';

const MUSIC_TO_MOODS: Record<string, MoodTag[]> = {
  'Türkçe Pop': ['komik', 'romantik', 'heyecanli'],
  'Yabancı Pop': ['heyecanli', 'romantik', 'komik'],
  Arabesk: ['dram', 'duygusal', 'nostaljik'],
  Fantezi: ['romantik', 'dram', 'duygusal'],
  'Türk Halk Müziği': ['nostaljik', 'duygusal', 'huzurlu'],
  'Türk Sanat Müziği': ['nostaljik', 'huzurlu', 'romantik'],
  'Türkçe Rock': ['heyecanli', 'dram', 'dusundurucu'],
  'Yabancı Rock': ['heyecanli', 'maceraci', 'dusundurucu'],
  'Anadolu Rock': ['nostaljik', 'ilham-verici', 'dusundurucu'],
  'Metal / Heavy Metal': ['heyecanli', 'gizemli', 'dram'],
  'Alternatif / Indie': ['dusundurucu', 'huzurlu', 'duygusal'],
  Punk: ['heyecanli', 'maceraci', 'komik'],
  'Rap / Hip-Hop': ['heyecanli', 'dram', 'maceraci'],
  'Trap / Drill': ['heyecanli', 'gizemli', 'dram'],
  'R&B / Soul': ['romantik', 'duygusal', 'huzurlu'],
  'Caz (Jazz)': ['nostaljik', 'gizemli', 'huzurlu'],
  Blues: ['nostaljik', 'duygusal', 'dram'],
  'Klasik Müzik': ['huzurlu', 'nostaljik', 'dusundurucu'],
  Opera: ['dram', 'duygusal', 'ilham-verici'],
  'Elektronik / EDM': ['heyecanli', 'maceraci'],
  'House / Techno': ['heyecanli', 'gizemli'],
  Trance: ['masalsi', 'heyecanli', 'huzurlu'],
  'Lo-fi / Enstrümantal': ['huzurlu', 'ilham-verici', 'masalsi'],
  Reggae: ['huzurlu', 'komik', 'maceraci'],
  Country: ['nostaljik', 'maceraci', 'huzurlu'],
  'Funk / Disko': ['komik', 'heyecanli', 'nostaljik'],
  'Latin / Reggaeton': ['romantik', 'heyecanli', 'komik'],
  'K-Pop / J-Pop': ['heyecanli', 'masalsi', 'komik'],
  'Film & Dizi Müzikleri (Soundtrack)': ['dram', 'maceraci', 'duygusal', 'ilham-verici'],
  'Tasavvuf / İlahi': ['huzurlu', 'ilham-verici', 'dusundurucu'],
  'Akustik / Folk': ['huzurlu', 'duygusal', 'nostaljik'],
  'Roman / Oyun Havası': ['komik', 'heyecanli', 'romantik']
};

export interface SmartMixPlaylist {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  gradient: [string, string];
  badge: string;
  books: Book[];
}

export function applyAlgorithmFilters(
  books: Book[],
  signals: AlgorithmSignalsStore
): Book[] {
  const notInterestedSet = new Set(signals.notInterestedBookIds);
  const mutedPubs = new Set(signals.mutedPublisherIds);
  const blockedPubs = new Set(signals.blockedPublisherIds);
  const keywords = signals.mutedKeywords
    .map((k) => k.trim().toLowerCase())
    .filter(Boolean);

  return books.filter((book) => {
    if (notInterestedSet.has(book.id)) return false;
    if (book.publisherId && (mutedPubs.has(book.publisherId) || blockedPubs.has(book.publisherId))) {
      return false;
    }
    if (keywords.length > 0) {
      const hay = `${book.title} ${book.author} ${book.subGenre} ${book.publisher || ''} ${book.tags.join(
        ' '
      )} ${book.synopsis}`.toLowerCase();
      if (keywords.some((kw) => hay.includes(kw))) {
        return false;
      }
    }
    return true;
  });
}

export function sortBooksChronologically(books: Book[]): Book[] {
  return books
    .map((book, idx) => ({
      book,
      idx,
      year: book.tvSeriesInfo?.year ?? (book.isLocalImport ? 2026 : book.isAiGenerated ? 2025 : 0)
    }))
    .sort((a, b) => {
      if (b.year !== a.year) return b.year - a.year;
      return b.idx - a.idx;
    })
    .map((entry) => entry.book);
}

export function scoreBookForUser(
  book: Book,
  user: UserProfile,
  analytics: AnalyticsStore,
  signalsInput?: AlgorithmSignalsStore
): BookRecommendation {
  const signals = signalsInput || loadAlgorithmSignals();
  let score = 45;
  const reasons: string[] = [];

  // 0. Favorite accounts ("Yakın Arkadaşlar / Favoriler") always stay on top
  if (book.publisherId && signals.favoritePublisherIds.includes(book.publisherId)) {
    score += 45;
    reasons.push('⭐ Favori hesabınızdan en üstte');
  }

  // 0b. Cold Start ("Seni Tanıyalım") explicit artist/author, publisher, genre & mood mapping
  if (signals.coldStart?.completed) {
    if (signals.coldStart.selectedAuthors.includes(book.author)) {
      score += 26;
      reasons.push(`Seçtiğiniz yazar: ${book.author}`);
    }
    if (book.publisherId && signals.coldStart.selectedPublishers.includes(book.publisherId)) {
      score += 16;
      if (reasons.length === 0) reasons.push(`Seçtiğiniz yayıncı: ${book.publisher || 'Özel'}`);
    }
    if (signals.coldStart.selectedGenres.includes(book.subGenre)) {
      score += 18;
      if (reasons.length === 0) reasons.push(`Seni Tanıyalım tür tercihiniz: ${book.subGenre}`);
    }
    if (book.moods.some((m) => signals.coldStart.selectedMoods.includes(m))) {
      score += 10;
    }
  }

  // 0c. Direct feedback ("İlgileniyorum" / "İlgilenmiyorum")
  if (signals.interestedBookIds.includes(book.id)) {
    score += 24;
    reasons.push('👍 İlgileniyorum işaretlediniz');
  }
  const genrePos = signals.interestedGenres[book.subGenre] || 0;
  if (genrePos > 0) {
    score += Math.min(24, genrePos * 8);
    if (reasons.length === 0) reasons.push(`İlgi gösterdiğiniz "${book.subGenre}" türünde`);
  }
  const authorPos = signals.interestedAuthors[book.author] || 0;
  if (authorPos > 0) {
    score += Math.min(28, authorPos * 14);
    if (reasons.length === 0) reasons.push(`Beğendiğiniz yazar: ${book.author}`);
  }

  const genreNeg = signals.notInterestedGenres[book.subGenre] || 0;
  if (genreNeg > 0) {
    score -= Math.min(36, genreNeg * 14);
  }
  const authorNeg = signals.notInterestedAuthors[book.author] || 0;
  if (authorNeg > 0) {
    score -= Math.min(40, authorNeg * 20);
  }

  // 1. Favorite genres from registration
  if (user.favoriteGenres.includes(book.subGenre)) {
    score += 22;
    if (reasons.length === 0) reasons.push(`Sevdiğiniz "${book.subGenre}" türünde`);
  }

  // 2. Music taste correlation
  const musicMoods = new Set<MoodTag>();
  for (const m of user.musicGenres) {
    (MUSIC_TO_MOODS[m] || []).forEach((tag) => musicMoods.add(tag));
  }
  const matchedMusicMoods = book.moods.filter((m) => musicMoods.has(m));
  if (matchedMusicMoods.length > 0) {
    score += Math.min(12, matchedMusicMoods.length * 6);
    if (reasons.length === 0) reasons.push('Müzik zevkinize uygun atmosfer');
  }

  // 3. Dwell time analysis per genre
  const genreDwell: Record<string, number> = {};
  for (const entry of analytics.pageDwell || []) {
    genreDwell[entry.genre] = (genreDwell[entry.genre] || 0) + entry.seconds;
  }
  const topGenreEntry = Object.entries(genreDwell).sort((a, b) => b[1] - a[1])[0];
  if (topGenreEntry && topGenreEntry[0] === book.subGenre && topGenreEntry[1] >= 15) {
    score += 14;
    if (reasons.length === 0) reasons.push('Sayfalarında en çok vakit geçirdiğiniz tür');
  }

  // 4. Positive reactions, Likes, Saves, Comments & Full/Repeat Reel Watches
  const likedGenres = new Set<SubGenre>();
  const likedMoods = new Set<MoodTag>();
  const boredGenres = new Set<SubGenre>();
  for (const r of analytics.reactions || []) {
    if (r.reaction === '😴') {
      boredGenres.add(r.genre);
    } else {
      likedGenres.add(r.genre);
      r.moods.forEach((m) => likedMoods.add(m));
    }
  }
  if (likedGenres.has(book.subGenre)) {
    score += 10;
    if (reasons.length === 0) reasons.push('Tepkilerinizde beğendiğiniz tür');
  }
  if (book.moods.some((m) => likedMoods.has(m))) {
    score += 6;
  }
  if (boredGenres.has(book.subGenre)) {
    score -= 12;
  }

  const favIds = new Set(analytics.shelves?.Favorilerim || []);
  const savedIds = new Set(analytics.shelves?.['Sonra Okuyacaklarım'] || []);
  if (favIds.has(book.id)) {
    score += 12;
  } else if (savedIds.has(book.id)) {
    score += 8;
  }

  const bookComments = signals.commentsByBookId[book.id] || [];
  if (bookComments.length > 0) {
    score += Math.min(18, bookComments.length * 9);
    if (reasons.length === 0) reasons.push('💬 Yorum yaptığınız eser');
  }

  // Full / repeat Reel watches boost both that book and its subGenre
  let reelSubGenreWatchBoost = 0;
  for (const rw of Object.values(signals.reelWatchSignals)) {
    if (rw.completedCount >= 1) {
      if (rw.bookId === book.id) {
        score += Math.min(28, rw.completedCount * 18);
        reasons.push('🎬 Reel’i sonuna kadar izlediğiniz için önerildi');
      } else if (rw.subGenre === book.subGenre) {
        reelSubGenreWatchBoost += rw.completedCount * 10;
      }
    }
  }
  if (reelSubGenreWatchBoost > 0) {
    score += Math.min(25, reelSubGenreWatchBoost);
    if (reasons.length === 0) reasons.push('🎬 İzlediğiniz Reels kategorisine benzer');
  }

  // 5. Time of day & sleep schedule awareness
  const nowHour = new Date().getHours();
  if (nowHour >= 22 || nowHour < 6) {
    if (book.duration === 'kisa' || book.moods.includes('huzurlu')) {
      score += 8;
      if (reasons.length === 0) reasons.push('Gece saatleri için ideal tempo');
    }
  } else if (nowHour >= 12 && nowHour <= 18) {
    if (book.moods.includes('maceraci') || book.moods.includes('heyecanli')) {
      score += 5;
    }
  }

  // 6. Language & slang alignment
  if (book.language === 'tr') score += 5;
  if (user.allowTurkishSlang && book.hasTurkishSlang) score += 4;
  if (book.mainCategory === 'turk-film') score += 4;

  // 7. Age-relevance weighting
  if (book.ageGroups.includes(user.ageGroup)) {
    score += 10;
  } else if (
    (book.ageGroups.includes('0-5') || book.isImageOnly) &&
    (user.ageGroup === '15-18' || user.ageGroup === '18+') &&
    !user.favoriteGenres.includes('Çocuk Kitapları')
  ) {
    score -= 28;
  }

  const finalScore = Math.max(10, Math.min(99, score));
  const reason =
    reasons[0] ||
    (book.mainCategory === 'turk-film'
      ? 'Sevilen sinema ve kitap uyarlaması'
      : 'Okuma alışkanlıklarınıza dengeli eşleşme');

  return { book, score: finalScore, reason };
}

export function getPersonalizedRecommendations(
  books: Book[],
  user: UserProfile,
  analytics: AnalyticsStore,
  signalsInput?: AlgorithmSignalsStore
): BookRecommendation[] {
  const signals = signalsInput || loadAlgorithmSignals();
  const favPubSet = new Set(signals.favoritePublisherIds);

  return books
    .map((book) => scoreBookForUser(book, user, analytics, signals))
    .sort((a, b) => {
      const aFav = Boolean(a.book.publisherId && favPubSet.has(a.book.publisherId));
      const bFav = Boolean(b.book.publisherId && favPubSet.has(b.book.publisherId));
      if (aFav !== bFav) return aFav ? -1 : 1;
      return b.score - a.score;
    });
}

export function buildSmartMixPlaylists(
  books: Book[],
  user: UserProfile,
  analytics: AnalyticsStore,
  signals: AlgorithmSignalsStore
): SmartMixPlaylist[] {
  const ranked = getPersonalizedRecommendations(books, user, analytics, signals);
  const unreadSet = new Set(Object.keys(analytics.readingProgress || {}));

  const dailyMixBooks = ranked.slice(0, 12).map((r) => r.book);

  const discoverWeeklyBooks = ranked
    .filter((r) => !unreadSet.has(r.book.id) && !dailyMixBooks.slice(0, 4).some((d) => d.id === r.book.id))
    .slice(0, 12)
    .map((r) => r.book);

  const chosenAuthors = new Set(signals.coldStart.selectedAuthors);
  const chosenPubs = new Set([
    ...signals.coldStart.selectedPublishers,
    ...signals.favoritePublisherIds
  ]);
  const radioCandidates = ranked
    .filter(
      (r) =>
        chosenAuthors.has(r.book.author) ||
        (r.book.publisherId && chosenPubs.has(r.book.publisherId))
    )
    .map((r) => r.book);
  const radioFallback = ranked
    .filter((r) => user.favoriteGenres.includes(r.book.subGenre))
    .map((r) => r.book);
  const authorRadioBooks = (radioCandidates.length >= 4 ? radioCandidates : [...radioCandidates, ...radioFallback]).slice(0, 12);

  const preferredMoods = new Set<MoodTag>(signals.coldStart.selectedMoods);
  for (const m of user.musicGenres) {
    (MUSIC_TO_MOODS[m] || []).forEach((tag) => preferredMoods.add(tag));
  }
  const moodMixBooks = ranked
    .filter((r) => r.book.moods.some((m) => preferredMoods.has(m)))
    .slice(0, 12)
    .map((r) => r.book);

  return [
    {
      id: 'mix-daily',
      title: 'Günlük Karışım',
      subtitle: signals.coldStart.completed
        ? 'Seçtiğiniz yazarlar ve etkileşimlerinize göre'
        : 'Seni Tanıyalım & günlük okuma alışkanlıkların',
      emoji: '🎧',
      gradient: ['#1DB954', '#065f46'],
      badge: 'Günlük Karışım',
      books: dailyMixBooks
    },
    {
      id: 'mix-weekly',
      title: 'Haftalık Keşif',
      subtitle: 'Henüz açmadığınız taze ve yüksek uyumlu eserler',
      emoji: '✨',
      gradient: ['#6366f1', '#ec4899'],
      badge: 'Haftalık Keşif',
      books: discoverWeeklyBooks.length > 0 ? discoverWeeklyBooks : dailyMixBooks
    },
    {
      id: 'mix-radio',
      title: 'Yazar & Yayıncı Radyosu',
      subtitle:
        chosenAuthors.size > 0
          ? `${Array.from(chosenAuthors).slice(0, 2).join(', ')} ve benzerleri`
          : 'Seçtiğiniz yayıncı ve tür radyosu',
      emoji: '📻',
      gradient: ['#f59e0b', '#dc2626'],
      badge: 'Sanatçı Radyosu',
      books: authorRadioBooks.length > 0 ? authorRadioBooks : dailyMixBooks
    },
    {
      id: 'mix-mood',
      title: 'Ruh Hali & Müzik Karışımı',
      subtitle: 'Dinlediğiniz müzik türleri ve ruh halinize özel',
      emoji: '🌙',
      gradient: ['#0ea5e9', '#312e81'],
      badge: 'Müzik & Mood',
      books: moodMixBooks.length > 0 ? moodMixBooks : dailyMixBooks
    }
  ];
}
