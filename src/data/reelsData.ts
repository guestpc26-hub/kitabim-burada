import { Book, LanguageCode } from '../types/book';
import {
  EDUCATIONAL_VIDEO_SPECS,
  EducationalSlide,
  EduVisualType,
  OfficialSourceRef
} from './educationalReels';

export type { EducationalSlide, EduVisualType, OfficialSourceRef };

export interface ReelScene {
  startSec: number;
  endSec: number;
  headline: string;
  body: string;
  emoji: string;
  highlight: string;
}

export interface ReelItem {
  id: string;
  kind: 'app-intro' | 'book-preview' | 'education-video';
  durationSec: number;
  title: string;
  subtitle: string;
  badge: string;
  categoryLabel: string;
  filterGroup:
    | 'all'
    | 'egitim-video'
    | 'klasik'
    | 'film'
    | 'kurgu'
    | 'egitim'
    | 'dini'
    | 'yeni'
    | 'yabanci';
  narrationText: string;
  narrationLang: LanguageCode;
  bookId?: string;
  book?: Book;
  isForeignReel?: boolean;
  ageSafeForKids?: boolean;
  gradient: [string, string];
  accentEmoji: string;
  scenes?: ReelScene[];
  coverArtUrl?: string;
  officialSources?: OfficialSourceRef[];
  writtenSummary?: string;
  eduSlides?: EducationalSlide[];
}

export const APP_INTRO_SCENES: ReelScene[] = [
  {
    startSec: 0,
    endSec: 5,
    headline: 'Kitabım Burada’ya Hoş Geldin!',
    body: '2.500’den fazla kitap, sesli kitap, klasik ve etkileşimli çocuk eseri tek uygulamada.',
    emoji: '📚',
    highlight: '0–5 sn • Açılış'
  },
  {
    startSec: 5,
    endSec: 10,
    headline: 'Kişisel Akış & 215+ Yayıncı',
    body: '215’ten fazla yayıncıyı ara, takip et, favorilere ekle ve Seni Tanıyalım ile zevkine göre keşfet.',
    emoji: '🏛️',
    highlight: '5–10 sn • Akış & Yayıncılar'
  },
  {
    startSec: 10,
    endSec: 15,
    headline: 'Sesli Stüdyo & Japon Sesi',
    body: '16 doğal anlatıcı ses, yeni Japon Sesi sentezi ve 20 dakikalık kişisel ses eğitimi stüdyosu.',
    emoji: '🎧',
    highlight: '10–15 sn • Sesler & Sentez'
  },
  {
    startSec: 15,
    endSec: 20,
    headline: 'Yaş Kalkanı & Çocuk Dünyası',
    body: '0–5 yaş sadece sesli resimli kartlar, 5–10 yaş resimli masallar ve aile dostu içerikler.',
    emoji: '🧸',
    highlight: '15–20 sn • Güvenli Okuma'
  },
  {
    startSec: 20,
    endSec: 25,
    headline: 'Çevrimdışı EPUB / PDF & Bionic Mod',
    body: 'Kendi PDF/EPUB dosyalarını yükle, altını çiz, alıntı kartları oluştur ve otomatik kaydet.',
    emoji: '📖',
    highlight: '20–25 sn • Akıllı Okuyucu'
  },
  {
    startSec: 25,
    endSec: 30,
    headline: '70 Adet 10sn Kitap Reeli Seni Bekliyor!',
    body: 'Kişisel yapay zekâ yazarına mesaj at, gelen kutundan kurucu yanıtlarını takip et ve okumaya başla.',
    emoji: '🚀',
    highlight: '25–30 sn • Başla'
  }
];

interface GenreBatchSpec {
  idPrefix: string;
  categoryLabel: string;
  badge: string;
  filterGroup: ReelItem['filterGroup'];
  targetCount: number; // Always >= 3 books per genre/category!
  ageSafeForKids?: boolean;
  matcher: (b: Book) => boolean;
  narrationBuilder: (b: Book) => string;
}

const DOMESTIC_BATCH_SPECS: GenreBatchSpec[] = [
  {
    idPrefix: 'reel-klasik',
    categoryLabel: 'Orijinal Klasikler',
    badge: '📜 Klasik',
    filterGroup: 'klasik',
    targetCount: 6,
    matcher: (b) => b.mainCategory === 'orijinal-klasik' && b.language === 'tr' && !b.isForeignOrigin,
    narrationBuilder: (b) =>
      `${b.title}: ${b.author} kaleminden ölümsüz klasik, orijinal kapak baskısı ve tam metin sesli anlatımla!`
  },
  {
    idPrefix: 'reel-film',
    categoryLabel: 'Filmler & Kitap Uyarlamaları',
    badge: '🎬 Sinema',
    filterGroup: 'film',
    targetCount: 6,
    matcher: (b) => b.mainCategory === 'turk-film' && b.language === 'tr' && !b.isForeignOrigin,
    narrationBuilder: (b) =>
      `${b.title}: Beyazperdeden sayfalara taşınan unutulmaz sinema romanı, tam metin ve sesli dinlemeyle!`
  },
  {
    idPrefix: 'reel-roman-ask',
    categoryLabel: 'Roman — Aşk & Duygu',
    badge: '💖 Roman',
    filterGroup: 'kurgu',
    targetCount: 4,
    matcher: (b) => b.mainCategory === 'kurgu' && b.subGenre === 'Roman - Aşk' && b.language === 'tr' && !b.isForeignOrigin,
    narrationBuilder: (b) =>
      `${b.title}: ${b.author} imzalı duygu dolu aşk ve yaşam romanını hemen keşfet.`
  },
  {
    idPrefix: 'reel-polisiye',
    categoryLabel: 'Polisiye & Gerilim',
    badge: '🕵️ Polisiye',
    filterGroup: 'kurgu',
    targetCount: 4,
    matcher: (b) =>
      (b.subGenre === 'Roman - Polisiye' || b.subGenre === 'Roman - Gerilim') &&
      b.language === 'tr' &&
      !b.isForeignOrigin,
    narrationBuilder: (b) =>
      `${b.title}: Nefes kesen ipuçları ve sürükleyici gizemle dolu polisiye-gerilim deneyimi.`
  },
  {
    idPrefix: 'reel-fantastik',
    categoryLabel: 'Fantastik & Bilim Kurgu',
    badge: '🐉 Fantastik',
    filterGroup: 'kurgu',
    targetCount: 4,
    matcher: (b) =>
      (b.subGenre === 'Roman - Fantastik' || b.subGenre === 'Roman - Bilim Kurgu') &&
      b.language === 'tr' &&
      !b.isForeignOrigin,
    narrationBuilder: (b) =>
      `${b.title}: Büyülü diyarlar ve gelecek ufuklarında soluksuz bir hayal gücü yolculuğu!`
  },
  {
    idPrefix: 'reel-siir',
    categoryLabel: 'Şiir & Tiyatro',
    badge: '🪶 Şiir',
    filterGroup: 'kurgu',
    targetCount: 4,
    matcher: (b) =>
      (b.subGenre === 'Şiir' || b.subGenre === 'Tiyatro (Oyun)' || b.subGenre === 'Öykü (Hikâye)') &&
      b.language === 'tr' &&
      !b.isForeignOrigin,
    narrationBuilder: (b) =>
      `${b.title}: Dizeler, sahne diyalogları ve özenli öykülerle edebi bir mola.`
  },
  {
    idPrefix: 'reel-kurgudisi',
    categoryLabel: 'Kurgu Dışı, Tarih & Biyografi',
    badge: '🧭 Kurgu Dışı',
    filterGroup: 'yeni',
    targetCount: 5,
    matcher: (b) => b.mainCategory === 'kurgu-disi' && b.language === 'tr' && !b.isForeignOrigin,
    narrationBuilder: (b) =>
      `${b.title}: Tarih, biyografi ve düşünce dünyasının izinde ilham veren kurgu dışı eser!`
  },
  {
    idPrefix: 'reel-dini',
    categoryLabel: 'Dini Kitaplar & Maneviyat',
    badge: '🕌 Maneviyat',
    filterGroup: 'dini',
    targetCount: 5,
    matcher: (b) => b.mainCategory === 'dini-eserler' && b.language === 'tr' && !b.isForeignOrigin,
    narrationBuilder: (b) =>
      `${b.title}: Maneviyat, güzel ahlak ve huzur dolu satırlarla Diyanet ve İrfan seçkisi.`
  },
  {
    idPrefix: 'reel-egitim',
    categoryLabel: 'Eğitim (İlköğretim – Üniversite)',
    badge: '🎓 Eğitim',
    filterGroup: 'egitim',
    targetCount: 5,
    matcher: (b) => b.mainCategory === 'egitim' && b.language === 'tr' && !b.isForeignOrigin,
    narrationBuilder: (b) =>
      `${b.title}: İlköğretimden üniversiteye ders ve okuma kaynaklarıyla düzenli çalışma arkadaşı!`
  },
  {
    idPrefix: 'reel-oyun',
    categoryLabel: 'Oyun, Fıkra & Bilmece',
    badge: '🎲 Oyun & Mizah',
    filterGroup: 'kurgu',
    targetCount: 4,
    matcher: (b) => b.mainCategory === 'oyun-eglence' && b.language === 'tr' && !b.isForeignOrigin,
    narrationBuilder: (b) =>
      `${b.title}: Seçimini kendin yap, bilmeceleri çöz ve Anadolu mizahıyla gülümse.`
  },
  {
    idPrefix: 'reel-cocuk',
    categoryLabel: 'Çocuk & Masal Dünyası',
    badge: '🧸 Çocuk',
    filterGroup: 'kurgu',
    targetCount: 4,
    ageSafeForKids: true,
    matcher: (b) => b.ageGroups.includes('5-10') && !b.isForeignOrigin && (b.illustratedPageCount || 0) >= 10,
    narrationBuilder: (b) =>
      `${b.title}: Renkli illüstrasyonları ve sesli sayfalarıyla çocukların en sevdiği hikâye!`
  },
  {
    idPrefix: 'reel-yapayzeka',
    categoryLabel: 'Yapay Zeka Kitapları',
    badge: '🤖 Yapay Zeka',
    filterGroup: 'yeni',
    targetCount: 4,
    matcher: (b) => b.mainCategory === 'yapay-zeka' && b.isAiGenerated && b.language === 'tr' && !b.ageGroups.includes('5-10'),
    narrationBuilder: (b) =>
      `${b.title}: Yapay zekâ kalemiyle üretilen özgün hikâye ve şiir evrenine adım at.`
  },
  {
    idPrefix: 'reel-yeniturler',
    categoryLabel: 'Yeni Türler (Mitoloji, Ekonomi, Sanat, Teknoloji)',
    badge: '⚡ Yeni Tür',
    filterGroup: 'yeni',
    targetCount: 4,
    matcher: (b) =>
      (b.subGenre === 'Mitoloji ve Efsane' ||
        b.subGenre === 'Ekonomi ve Girişimcilik' ||
        b.subGenre === 'Sanat, Müzik ve Mimari' ||
        b.subGenre === 'Gastronomi ve Mutfak Kültürü' ||
        b.subGenre === 'Spor, Sağlık ve Yaşam' ||
        b.subGenre === 'Teknoloji ve Yazılım' ||
        b.subGenre === 'Doğa ve Hayvanlar Alemi') &&
      b.language === 'tr' &&
      !b.isForeignOrigin,
    narrationBuilder: (b) =>
      `${b.title}: Yeni eklenen ${b.subGenre} türünden özenle seçilmiş okuma ve dinleme eseri!`
  }
];

interface ForeignReelSpec {
  id: string;
  categoryLabel: string;
  badge: string;
  lang: LanguageCode;
  finder: (b: Book) => boolean;
  narration: (b: Book) => string;
}

const TEN_FOREIGN_SPECS: ForeignReelSpec[] = [
  {
    id: 'reel-foreign-01-en',
    categoryLabel: '🌍 Yabancı #1 • İngilizce Klasik',
    badge: '🇬🇧 EN • 10sn',
    lang: 'en',
    finder: (b) => b.language === 'en' && b.title.includes('Pride and Prejudice'),
    narration: (b) => `${b.title} by ${b.author}. Classic English literature in natural audio.`
  },
  {
    id: 'reel-foreign-02-fr',
    categoryLabel: '🌍 Yabancı #2 • Fransızca Klasik',
    badge: '🇫🇷 FR • 10sn',
    lang: 'fr',
    finder: (b) => b.language === 'fr' && b.title.includes('Petit Prince'),
    narration: (b) => `${b.title} par ${b.author}. Un chef-d’œuvre poétique chez Éditions Gallimard.`
  },
  {
    id: 'reel-foreign-03-ja',
    categoryLabel: '🌍 Yabancı #3 • Japonca (Japon Sesi)',
    badge: '🇯🇵 JA Sentez • 10sn',
    lang: 'ja',
    finder: (b) => b.id === 'fw-ja-kokoro' || (b.language === 'ja' && Boolean(b.isOriginalBook)),
    narration: () => '夏目漱石の「こころ」。特別な日本語音声合成で名作の世界をお楽しみください。'
  },
  {
    id: 'reel-foreign-04-en-gatsby',
    categoryLabel: '🌍 Yabancı #4 • İngilizce Roman',
    badge: '🇬🇧 EN • 10sn',
    lang: 'en',
    finder: (b) => b.id === 'fw-en-gatsby' || (b.language === 'en' && b.subGenre === 'Roman - Aşk'),
    narration: (b) => `${b.title} by ${b.author}. Dive into the Jazz Age classic.`
  },
  {
    id: 'reel-foreign-05-en-orient',
    categoryLabel: '🌍 Yabancı #5 • İngilizce Polisiye',
    badge: '🇬🇧 EN Polisiye • 10sn',
    lang: 'en',
    finder: (b) => b.id === 'fw-en-orient' || (b.language === 'en' && b.subGenre === 'Roman - Polisiye'),
    narration: (b) => `${b.title} by ${b.author}. Uncover the clues aboard the Orient Express.`
  },
  {
    id: 'reel-foreign-06-de',
    categoryLabel: '🌍 Yabancı #6 • Almanca Felsefe',
    badge: '🇩🇪 DE • 10sn',
    lang: 'de',
    finder: (b) => b.id === 'fw-de-siddhartha' || b.language === 'de',
    narration: (b) => `${b.title} von ${b.author}. Entdecken Sie klassische deutsche Literatur.`
  },
  {
    id: 'reel-foreign-07-es',
    categoryLabel: '🌍 Yabancı #7 • İspanyolca Klasik',
    badge: '🇪🇸 ES • 10sn',
    lang: 'es',
    finder: (b) => b.id === 'fw-es-quixote' || b.language === 'es',
    narration: (b) => `${b.title} por ${b.author}. Las aventuras clásicas en español.`
  },
  {
    id: 'reel-foreign-08-ru',
    categoryLabel: '🌍 Yabancı #8 • Rusça Klasik',
    badge: '🇷🇺 RU • 10sn',
    lang: 'ru',
    finder: (b) => b.id === 'fw-ru-karenina' || b.language === 'ru',
    narration: (b) => `${b.title} — ${b.author}. Классическая русская литература.`
  },
  {
    id: 'reel-foreign-09-it',
    categoryLabel: '🌍 Yabancı #9 • İtalyanca Şiir & Sanat',
    badge: '🇮🇹 IT • 10sn',
    lang: 'it',
    finder: (b) => b.id === 'fw-it-divina' || b.language === 'it',
    narration: (b) => `${b.title} di ${b.author}. Capolavori della letteratura italiana.`
  },
  {
    id: 'reel-foreign-10-ar',
    categoryLabel: '🌍 Yabancı #10 • Arapça Hikmet & Maneviyat',
    badge: '🇸🇦 AR • 10sn',
    lang: 'ar',
    finder: (b) => b.id === 'fw-ar-ihya' || b.language === 'ar',
    narration: (b) => `${b.title} — ${b.author}. روائع التراث والحكمة باللغة العربية.`
  }
];

export function buildReelsFeed(catalogBooks: Book[]): ReelItem[] {
  const clean = catalogBooks.filter((b) => !b.isAdult18Plus);

  const introReel: ReelItem = {
    id: 'reel-00-app-intro',
    kind: 'app-intro',
    durationSec: 30,
    title: 'Kitabım Burada — 30 Saniyede Tanıtım',
    subtitle: '2.500+ Eser • Kişisel Akış • Doğal Sesli Oynatıcı • Çevrimdışı Okuma',
    badge: '🎬 30sn Uygulama Tanıtımı',
    categoryLabel: 'Uygulama Rehberi',
    filterGroup: 'all',
    narrationText:
      'Kitabım Burada uygulamasına hoş geldiniz! İki bin beş yüzü aşkın kitap, iki yüz on beşi aşkın yayıncı hesabı, on altı doğal ses ve yeni Japon sesi sentezi, yetmiş adet on saniyelik kitap tanıtım reeli ve gelişmiş akıllı okuyucu tek uygulamada sizlerle!',
    narrationLang: 'tr',
    ageSafeForKids: true,
    gradient: ['#f09433', '#bc1888'],
    accentEmoji: '📱',
    scenes: APP_INTRO_SCENES
  };

  const domesticReels: ReelItem[] = [];
  const usedIds = new Set<string>();

  for (const spec of DOMESTIC_BATCH_SPECS) {
    const candidates = clean.filter((b) => spec.matcher(b));
    let added = 0;
    for (const book of candidates) {
      if (added >= spec.targetCount) break;
      if (usedIds.has(book.id)) continue;
      usedIds.add(book.id);
      added++;
      domesticReels.push({
        id: `${spec.idPrefix}-${added}`,
        kind: 'book-preview',
        durationSec: 10,
        title: book.title,
        subtitle: `${book.author} • ${book.publisher || book.subGenre}`,
        badge: `${spec.badge} • 10sn`,
        categoryLabel: spec.categoryLabel,
        filterGroup: spec.filterGroup,
        narrationText: spec.narrationBuilder(book),
        narrationLang: 'tr',
        bookId: book.id,
        book,
        isForeignReel: false,
        ageSafeForKids: spec.ageSafeForKids,
        gradient: book.coverPalette || ['#1e3a8a', '#3b82f6'],
        accentEmoji: book.coverEmoji
      });
    }
  }

  // Ensure exact 59 domestic reels (so 1 intro + 59 domestic + 10 foreign = 70 total Reels)
  const fallbackPool = clean.filter(
    (b) => b.language === 'tr' && !b.isForeignOrigin && !b.ageGroups.includes('0-5') && !usedIds.has(b.id)
  );
  for (const extraBook of fallbackPool) {
    if (domesticReels.length >= 59) break;
    usedIds.add(extraBook.id);
    domesticReels.push({
      id: `reel-extra-${domesticReels.length + 1}`,
      kind: 'book-preview',
      durationSec: 10,
      title: extraBook.title,
      subtitle: `${extraBook.author} • ${extraBook.publisher || extraBook.subGenre}`,
      badge: `📖 ${extraBook.subGenre} • 10sn`,
      categoryLabel: extraBook.subGenre,
      filterGroup:
        extraBook.mainCategory === 'egitim'
          ? 'egitim'
          : extraBook.mainCategory === 'dini-eserler'
          ? 'dini'
          : 'kurgu',
      narrationText: `${extraBook.title}: ${extraBook.author} imzalı ${extraBook.subGenre} eserini hemen oku veya sesli dinle!`,
      narrationLang: 'tr',
      bookId: extraBook.id,
      book: extraBook,
      isForeignReel: false,
      ageSafeForKids: extraBook.ageGroups.includes('5-10'),
      gradient: extraBook.coverPalette || ['#312e81', '#6366f1'],
      accentEmoji: extraBook.coverEmoji
    });
  }

  // Build 10 distinct foreign book reels (10 seconds each)
  const foreignReels: ReelItem[] = [];
  for (const spec of TEN_FOREIGN_SPECS) {
    const book =
      clean.find((b) => !usedIds.has(b.id) && spec.finder(b)) ||
      clean.find((b) => !usedIds.has(b.id) && b.language === spec.lang) ||
      clean.find((b) => !usedIds.has(b.id) && b.isForeignOrigin);
    if (!book) continue;
    usedIds.add(book.id);
    foreignReels.push({
      id: spec.id,
      kind: 'book-preview',
      durationSec: 10,
      title: book.title,
      subtitle: `${book.author} • ${book.publisher || book.subGenre}`,
      badge: spec.badge,
      categoryLabel: spec.categoryLabel,
      filterGroup: 'yabanci',
      narrationText: spec.narration(book),
      narrationLang: spec.lang,
      bookId: book.id,
      book,
      isForeignReel: true,
      ageSafeForKids: false,
      gradient: book.coverPalette || ['#be123c', '#f43f5e'],
      accentEmoji: book.coverEmoji
    });
  }

  return [
    introReel,
    ...domesticReels.slice(0, 59),
    ...foreignReels.slice(0, 10),
    ...EDUCATIONAL_VIDEO_SPECS
  ];
}
