export type AgeGroup = '0-5' | '5-10' | '10-15' | '15-18' | '18+' | '50+' | 'adult-18-plus';

export type MainCategory =
  | 'kurgu'
  | 'kurgu-disi'
  | 'hedef-kitle'
  | 'turk-film'
  | 'orijinal-klasik'
  | 'dini-eserler'
  | 'egitim'
  | 'oyun-eglence'
  | 'yabanci-kaynak'
  | 'yapay-zeka'
  | 'yetiskin-18';

export type SubGenre =
  | 'Roman - Aşk'
  | 'Roman - Polisiye'
  | 'Roman - Gerilim'
  | 'Roman - Fantastik'
  | 'Roman - Bilim Kurgu'
  | 'Roman - Tarihi'
  | 'Roman - Psikolojik'
  | 'Öykü (Hikâye)'
  | 'Şiir'
  | 'Masal ve Fabl'
  | 'Çizgi Roman ve Manga'
  | 'Tiyatro (Oyun)'
  | 'Biyografi ve Otobiyografi'
  | 'Anı (Hatırat)'
  | 'Deneme'
  | 'Gezi Yazısı (Seyahatname)'
  | 'Tarih ve Araştırma-İnceleme'
  | 'Bilim ve Felsefe'
  | 'Kişisel Gelişim ve Psikoloji'
  | 'Çocuk Kitapları'
  | 'Gençlik (Young Adult)'
  | 'Türk Filmi Romanı'
  | 'Dini Kitaplar & Maneviyat'
  | 'İlköğretim Ders & Okuma'
  | 'Ortaöğretim Ders & Okuma'
  | 'Lise Ders & Okuma'
  | 'Üniversite Ders & Akademik'
  | 'Oyun & Etkileşimli Kitaplar'
  | 'Fıkra & Mizah Kitapları'
  | 'Bilmece & Zekâ Kitapları'
  | 'Mitoloji ve Efsane'
  | 'Ekonomi ve Girişimcilik'
  | 'Sanat, Müzik ve Mimari'
  | 'Gastronomi ve Mutfak Kültürü'
  | 'Spor, Sağlık ve Yaşam'
  | 'Teknoloji ve Yazılım'
  | 'Doğa ve Hayvanlar Alemi'
  | 'Yapay Zeka Eseri'
  | 'Yabancı Edebiyat'
  | 'Yetişkin (+18) Kurgu';

export type MoodTag =
  | 'komik'
  | 'duygusal'
  | 'dram'
  | 'heyecanli'
  | 'romantik'
  | 'huzurlu'
  | 'ilham-verici'
  | 'gizemli'
  | 'nostaljik'
  | 'dusundurucu'
  | 'maceraci'
  | 'masalsi';

export type DurationLength = 'kisa' | 'orta' | 'uzun';

export type LanguageCode = 'tr' | 'en' | 'de' | 'fr' | 'es' | 'ru' | 'ja' | 'it' | 'ar';

export type LanguageFilter = 'tr' | 'en' | 'other' | 'all';

export type IllustrationScene =
  | 'meadow'
  | 'forest'
  | 'ocean'
  | 'space'
  | 'train'
  | 'farm'
  | 'rainbow'
  | 'night-sky'
  | 'treehouse'
  | 'library'
  | 'lighthouse'
  | 'garden'
  | 'boat'
  | 'castle'
  | 'robot-lab'
  | 'mountain'
  | 'campfire'
  | 'butterfly';

export interface BookIllustration {
  scene: IllustrationScene;
  palette: [string, string, string];
  accentEmoji: string;
  secondaryEmoji?: string;
  timeOfDay: 'morning' | 'day' | 'sunset' | 'night';
  variant: number;
  label?: string;
}

export type InteractiveSoundType =
  | 'animal'
  | 'farm-animal'
  | 'vehicle'
  | 'nature'
  | 'letter'
  | 'number';

export interface InteractiveSoundItem {
  id: string;
  emoji: string;
  label: string;
  soundType: InteractiveSoundType;
  soundEffectKey: string;
  spokenText: string;
  badgeColor?: string;
}

export interface BookPage {
  title?: string;
  chapterLabel?: string;
  content: string;
  illustration?: BookIllustration;
  isImageOnly?: boolean;
  audioCaption?: string;
  interactiveItems?: InteractiveSoundItem[];
  footnotes?: Array<{ id: number; term: string; note: string }>;
  comicPanels?: Array<{
    speaker: string;
    caption: string;
    bubble: string;
    sceneMood: string;
  }>;
}

export interface TvSeriesInfo {
  seriesName: string;
  year: number;
  channel?: string;
  mediaType?: 'film';
}

export interface StoryBible {
  characters: string[];
  setting: string;
  centralConflict: string;
  keyThemes: string[];
  iconicMoments: string[];
}

export interface Book {
  id: string;
  title: string;
  author: string;
  mainCategory: MainCategory;
  subGenre: SubGenre;
  ageGroups: AgeGroup[];
  isAdult18Plus: boolean;
  hasTurkishSlang: boolean;
  isForeignOrigin: boolean;
  isAiGenerated: boolean;
  isOriginalBook?: boolean;
  publisher?: string;
  publisherId?: string;
  tvSeriesInfo?: TvSeriesInfo;
  language: LanguageCode;
  moods: MoodTag[];
  duration: DurationLength;
  pageCount: number;
  estimatedMinutes: number;
  coverPalette: [string, string];
  coverEmoji: string;
  coverImage?: string;
  synopsis: string;
  tags: string[];
  rating: number;
  customPages?: BookPage[];
  storyBible?: StoryBible;
  isLocalImport?: boolean;
  sourceFormat?: 'epub' | 'pdf' | 'mobi' | 'txt';
  importedPages?: BookPage[];
  isImageOnly?: boolean;
  illustratedPageCount?: number;
}

export type ReadingStatus = 'okunacak' | 'okunuyor' | 'bitti';

export interface UserProfile {
  fullName: string;
  username: string;
  email: string;
  birthDate: string;
  gender: 'Kadın' | 'Erkek' | 'Belirtmek İstemiyorum';
  ageGroup: AgeGroup;
  adult18Unlocked: boolean;
  allowTurkishSlang: boolean;
  allowForeignGenres: boolean;
  enableForeignContent?: boolean;
  favoriteGenres: SubGenre[];
  booksPerMonth: string;
  musicGenres: string[];
  bedtime: string;
  freeTimeStart: string;
  freeTimeEnd: string;
  preferredMode: 'oku' | 'dinle' | 'ikisi';
  registeredAt: string;
  emailSentStatus: 'sent' | 'queued' | 'failed';
  emailLastAttemptAt?: string;
  phone?: string;
  avatarPresetId?: string;
  hasCustomAvatar?: boolean;
}

export type PageReactionEmoji = '❤️' | '😂' | '😢' | '🔥' | '🤯' | '😴';

export interface PageDwellEntry {
  bookId: string;
  pageIndex: number;
  seconds: number;
  genre: SubGenre;
  moods: MoodTag[];
  timestamp: string;
}

export interface PageReactionEntry {
  bookId: string;
  pageIndex: number;
  reaction: PageReactionEmoji;
  note?: string;
  genre: SubGenre;
  moods: MoodTag[];
  timestamp: string;
}

export interface AnalyticsStore {
  loginHours: Record<number, number>;
  pageDwell: Array<{ bookId: string; pageIndex: number; seconds: number; genre: SubGenre; moods: MoodTag[]; timestamp: string }>;
  reactions: Array<{ bookId: string; pageIndex: number; reaction: PageReactionEmoji; note?: string; genre: SubGenre; moods: MoodTag[]; timestamp: string }>;
  readingProgress: Record<
    string,
    { pageIndex: number; cfi?: string; status?: ReadingStatus; completed: boolean; lastReadAt: string }
  >;
  shelves?: Record<string, string[]>;
  dailyMinutes?: Record<string, number>;
  streakDays?: number;
  lastReadDate?: string;
}

export interface VoiceProfile {
  id: string;
  name: string;
  description: string;
  category?: string;
  gender: 'male' | 'female' | 'neutral';
  tone: 'kalin' | 'orta' | 'ince' | 'sicak' | 'dramatik' | 'masalsi' | 'fisilti' | 'neseli';
  pitch: number;
  rate: number;
  neuralVoiceTr?: string;
  pitchHz?: string;
  ratePercent?: string;
  lowGainDb?: number;
  midGainDb?: number;
  highGainDb?: number;
  lowpassHz?: number;
  volume?: number;
  androidVoiceIndex?: number;
  sampleAudioUrl?: string;
  preferredNeuralVoice?: string;
  forceLangBcp47?: string;
  isCustom?: boolean;
  trainedSeconds?: number;
  measuredPitchHz?: number;
  measuredWpm?: number;
}

export interface BookRecommendation {
  book: Book;
  score: number;
  reason: string;
}

export const MOOD_LABELS: Record<MoodTag, { label: string; emoji: string }> = {
  komik: { label: 'Komik', emoji: '😂' },
  duygusal: { label: 'Duygusal', emoji: '🥹' },
  dram: { label: 'Dram', emoji: '🎭' },
  heyecanli: { label: 'Heyecanlı', emoji: '⚡' },
  romantik: { label: 'Romantik', emoji: '💖' },
  huzurlu: { label: 'Huzurlu', emoji: '🌿' },
  'ilham-verici': { label: 'İlham Verici', emoji: '✨' },
  gizemli: { label: 'Gizemli', emoji: '🕵️' },
  nostaljik: { label: 'Nostaljik', emoji: '🕰️' },
  dusundurucu: { label: 'Düşündürücü', emoji: '🧠' },
  maceraci: { label: 'Maceracı', emoji: '🧭' },
  masalsi: { label: 'Masalsı', emoji: '🧚' }
};

export const DURATION_LABELS: Record<DurationLength, { label: string; desc: string }> = {
  kisa: { label: 'Kısa Süreli', desc: '5-15 dk • Hızlı okuma' },
  orta: { label: 'Orta Süreli', desc: '15-45 dk • Dengeli' },
  uzun: { label: 'Uzun Süreli', desc: '45+ dk • Derinlemesine' }
};

export const LANGUAGE_LABELS: Record<LanguageCode, string> = {
  tr: 'Türkçe',
  en: 'İngilizce',
  de: 'Almanca',
  fr: 'Fransızca',
  es: 'İspanyolca',
  ru: 'Rusça',
  ja: 'Japonca',
  it: 'İtalyanca',
  ar: 'Arapça'
};

export const MAIN_CATEGORY_LABELS: Record<MainCategory, string> = {
  kurgu: '1. Kurgu (Edebi)',
  'kurgu-disi': '2. Kurgu Dışı',
  'hedef-kitle': '3. Hedef Kitleye Göre',
  'turk-film': '🎬 Filmler & Kitap Uyarlamaları (105+)',
  'orijinal-klasik': 'Orijinal Klasikler',
  'dini-eserler': '🕌 Dini Kitaplar & Maneviyat',
  egitim: '🎓 Eğitim (İlköğretim – Üniversite)',
  'oyun-eglence': '🎲 Oyun, Fıkra, Masal & Bilmece',
  'yabanci-kaynak': 'Yabancı Kaynaklı Kitaplar',
  'yapay-zeka': 'Yapay Zeka Kitapları',
  'yetiskin-18': '+18 Yetişkin Özel'
};

export const ALL_SUBGENRES: SubGenre[] = [
  'Roman - Aşk',
  'Roman - Polisiye',
  'Roman - Gerilim',
  'Roman - Fantastik',
  'Roman - Bilim Kurgu',
  'Roman - Tarihi',
  'Roman - Psikolojik',
  'Öykü (Hikâye)',
  'Şiir',
  'Masal ve Fabl',
  'Çizgi Roman ve Manga',
  'Tiyatro (Oyun)',
  'Biyografi ve Otobiyografi',
  'Anı (Hatırat)',
  'Deneme',
  'Gezi Yazısı (Seyahatname)',
  'Tarih ve Araştırma-İnceleme',
  'Bilim ve Felsefe',
  'Kişisel Gelişim ve Psikoloji',
  'Çocuk Kitapları',
  'Gençlik (Young Adult)',
  'Türk Filmi Romanı',
  'Dini Kitaplar & Maneviyat',
  'İlköğretim Ders & Okuma',
  'Ortaöğretim Ders & Okuma',
  'Lise Ders & Okuma',
  'Üniversite Ders & Akademik',
  'Oyun & Etkileşimli Kitaplar',
  'Fıkra & Mizah Kitapları',
  'Bilmece & Zekâ Kitapları',
  'Mitoloji ve Efsane',
  'Ekonomi ve Girişimcilik',
  'Sanat, Müzik ve Mimari',
  'Gastronomi ve Mutfak Kültürü',
  'Spor, Sağlık ve Yaşam',
  'Teknoloji ve Yazılım',
  'Doğa ve Hayvanlar Alemi',
  'Yapay Zeka Eseri',
  'Yabancı Edebiyat',
  'Yetişkin (+18) Kurgu'
];

export const AGE_GROUP_LABELS: Record<AgeGroup, { title: string; subtitle: string }> = {
  '0-5': { title: '0 - 5 Yaş', subtitle: 'Okul öncesi, büyük yazı & kolay çocuk arayüzü' },
  '5-10': { title: '5 - 10 Yaş', subtitle: 'İlk okuma, resimli masallar & kolay çocuk arayüzü' },
  '10-15': { title: '10 - 15 Yaş', subtitle: 'Macera, bilim, çizgi roman ve gençlik' },
  '15-18': { title: '15 - 18 Yaş', subtitle: 'Young Adult, klasikler ve lise edebiyatı' },
  '18+': { title: '18+ Aile & Genel', subtitle: 'Aile okuyucu kitlesine uygun tüm eserler' },
  '50+': { title: '50 Yaş Üstü (Kolay Mod)', subtitle: 'Büyük yazı, net düğmeler ve sadeleştirilmiş kolay arayüz' },
  'adult-18-plus': { title: '+18 Yetişkin Özel', subtitle: 'Sansürsüz, argo/küfür ve yetişkin temalı eserler dahil' }
};
