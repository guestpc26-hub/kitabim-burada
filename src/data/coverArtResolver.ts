import { Book } from '../types/book';

export const COVER_ART_FILES = [
  'nasreddin-hoca.jpg',
  'karadeniz-mizah.jpg',
  'anadolu-mizah.jpg',
  'teknoloji-yazilim.jpg',
  'ask-roman.jpg',
  'fantastik-orman.jpg',
  'bilim-kurgu.jpg',
  'polisiye-gerilim.jpg',
  'tarih-biyografi.jpg',
  'siir-edebiyat.jpg',
  'bilim-felsefe.jpg',
  'cocuk-masal.jpg',
  'dini-maneviyat.jpg',
  'egitim-akademi.jpg',
  'sinema-tiyatro.jpg',
  'doga-gezi-oyun.jpg'
] as const;

export interface ResolvedCoverArt {
  imageUrl: string;
  isOriginalPhoto: boolean;
  objectPosition: string;
}

export function resolveBookCoverArt(book: Book): ResolvedCoverArt {
  const haystack = `${book.title} ${book.author} ${(book.tags || []).join(' ')}`.toLocaleLowerCase('tr-TR');

  // 1. Subject-specific illustrated covers (e.g. Nasreddin Hoca himself, Karadeniz, Anadolu fıkraları)
  if (/nasreddin|nasrettin/.test(haystack)) {
    return {
      imageUrl: './covers/art/nasreddin-hoca.jpg',
      isOriginalPhoto: false,
      objectPosition: 'center top'
    };
  }
  if (/karadeniz|\btemel\b|fadime/.test(haystack)) {
    return {
      imageUrl: './covers/art/karadeniz-mizah.jpg',
      isOriginalPhoto: false,
      objectPosition: 'center center'
    };
  }
  if (book.subGenre === 'Fıkra & Mizah Kitapları') {
    return {
      imageUrl: './covers/art/anadolu-mizah.jpg',
      isOriginalPhoto: false,
      objectPosition: 'center center'
    };
  }

  // 2. Authentic downloaded original book photographs (only genuine .jpg/.png covers, never generic .svg placeholders or thematic /covers/art/ plates)
  if (
    book.coverImage &&
    !book.coverImage.endsWith('.svg') &&
    !book.coverImage.includes('/covers/art/') &&
    (book.coverImage.endsWith('.jpg') || book.coverImage.endsWith('.jpeg') || book.coverImage.endsWith('.png'))
  ) {
    return {
      imageUrl: book.coverImage,
      isOriginalPhoto: true,
      objectPosition: 'center center'
    };
  }

  // 3. Thematic illustrated covers covering 100% of every remaining book in the catalog
  if (
    book.subGenre === 'Teknoloji ve Yazılım' ||
    book.subGenre === 'Yapay Zeka Eseri' ||
    book.isAiGenerated ||
    book.mainCategory === 'yapay-zeka' ||
    /python|yapay zek[aâ]|siber|yazılım|bulut|algoritma|veri bilimi|kodlama|robotik/.test(haystack)
  ) {
    return {
      imageUrl: './covers/art/teknoloji-yazilim.jpg',
      isOriginalPhoto: false,
      objectPosition: 'center center'
    };
  }

  if (book.mainCategory === 'dini-eserler' || book.subGenre === 'Dini Kitaplar & Maneviyat') {
    return {
      imageUrl: './covers/art/dini-maneviyat.jpg',
      isOriginalPhoto: false,
      objectPosition: 'center center'
    };
  }

  if (
    book.mainCategory === 'turk-film' ||
    book.subGenre === 'Türk Filmi Romanı' ||
    book.tvSeriesInfo?.mediaType === 'film' ||
    book.subGenre === 'Tiyatro (Oyun)'
  ) {
    return {
      imageUrl: './covers/art/sinema-tiyatro.jpg',
      isOriginalPhoto: false,
      objectPosition: 'center center'
    };
  }

  if (
    book.ageGroups.includes('0-5') ||
    book.ageGroups.includes('5-10') ||
    book.subGenre === 'Çocuk Kitapları' ||
    book.subGenre === 'Masal ve Fabl' ||
    book.subGenre === 'Gençlik (Young Adult)' ||
    book.mainCategory === 'hedef-kitle'
  ) {
    return {
      imageUrl: './covers/art/cocuk-masal.jpg',
      isOriginalPhoto: false,
      objectPosition: 'center center'
    };
  }

  if (
    book.mainCategory === 'egitim' ||
    book.subGenre === 'İlköğretim Ders & Okuma' ||
    book.subGenre === 'Ortaöğretim Ders & Okuma' ||
    book.subGenre === 'Lise Ders & Okuma' ||
    book.subGenre === 'Üniversite Ders & Akademik'
  ) {
    return {
      imageUrl: './covers/art/egitim-akademi.jpg',
      isOriginalPhoto: false,
      objectPosition: 'center center'
    };
  }

  switch (book.subGenre) {
    case 'Roman - Aşk':
      return {
        imageUrl: './covers/art/ask-roman.jpg',
        isOriginalPhoto: false,
        objectPosition: 'center center'
      };
    case 'Roman - Fantastik':
    case 'Mitoloji ve Efsane':
    case 'Çizgi Roman ve Manga':
      return {
        imageUrl: './covers/art/fantastik-orman.jpg',
        isOriginalPhoto: false,
        objectPosition: 'center center'
      };
    case 'Roman - Bilim Kurgu':
      return {
        imageUrl: './covers/art/bilim-kurgu.jpg',
        isOriginalPhoto: false,
        objectPosition: 'center center'
      };
    case 'Roman - Polisiye':
    case 'Roman - Gerilim':
    case 'Roman - Psikolojik':
    case 'Yetişkin (+18) Kurgu':
      return {
        imageUrl: './covers/art/polisiye-gerilim.jpg',
        isOriginalPhoto: false,
        objectPosition: 'center center'
      };
    case 'Roman - Tarihi':
    case 'Tarih ve Araştırma-İnceleme':
    case 'Biyografi ve Otobiyografi':
    case 'Anı (Hatırat)':
      return {
        imageUrl: './covers/art/tarih-biyografi.jpg',
        isOriginalPhoto: false,
        objectPosition: 'center center'
      };
    case 'Bilim ve Felsefe':
    case 'Kişisel Gelişim ve Psikoloji':
    case 'Ekonomi ve Girişimcilik':
      return {
        imageUrl: './covers/art/bilim-felsefe.jpg',
        isOriginalPhoto: false,
        objectPosition: 'center center'
      };
    case 'Şiir':
    case 'Deneme':
    case 'Öykü (Hikâye)':
    case 'Sanat, Müzik ve Mimari':
    case 'Yabancı Edebiyat':
      return {
        imageUrl: './covers/art/siir-edebiyat.jpg',
        isOriginalPhoto: false,
        objectPosition: 'center center'
      };
    case 'Gezi Yazısı (Seyahatname)':
    case 'Doğa ve Hayvanlar Alemi':
    case 'Spor, Sağlık ve Yaşam':
    case 'Gastronomi ve Mutfak Kültürü':
    case 'Oyun & Etkileşimli Kitaplar':
    case 'Bilmece & Zekâ Kitapları':
    default:
      return {
        imageUrl: './covers/art/doga-gezi-oyun.jpg',
        isOriginalPhoto: false,
        objectPosition: 'center center'
      };
  }
}
