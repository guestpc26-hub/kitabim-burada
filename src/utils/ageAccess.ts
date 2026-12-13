import {
  ALL_SUBGENRES,
  AgeGroup,
  Book,
  MainCategory,
  SubGenre,
  UserProfile
} from '../types/book';

export const AGE_TIER_ORDER: Record<AgeGroup, number> = {
  '0-5': 0,
  '5-10': 1,
  '10-15': 2,
  '15-18': 3,
  '18+': 4,
  '50+': 4,
  'adult-18-plus': 5
};

export const CHILD_0_5_SUBGENRES: SubGenre[] = ['Çocuk Kitapları', 'Masal ve Fabl'];

export const CHILD_5_10_SUBGENRES: SubGenre[] = [
  'Çocuk Kitapları',
  'Masal ve Fabl',
  'Öykü (Hikâye)',
  'Şiir',
  'Çizgi Roman ve Manga',
  'Bilim ve Felsefe',
  'Gezi Yazısı (Seyahatname)',
  'Roman - Fantastik',
  'İlköğretim Ders & Okuma',
  'Dini Kitaplar & Maneviyat',
  'Oyun & Etkileşimli Kitaplar',
  'Fıkra & Mizah Kitapları',
  'Bilmece & Zekâ Kitapları'
];

export function canUseAiFeatures(ageGroup: AgeGroup): boolean {
  return ageGroup !== '0-5';
}

export function getAllowedSubGenresForAge(
  ageGroup: AgeGroup,
  adult18Unlocked: boolean
): SubGenre[] {
  if (ageGroup === '0-5') return [...CHILD_0_5_SUBGENRES];
  if (ageGroup === '5-10') return [...CHILD_5_10_SUBGENRES];
  if ((ageGroup === '18+' || ageGroup === '50+' || ageGroup === 'adult-18-plus') && adult18Unlocked) {
    return [...ALL_SUBGENRES];
  }
  return ALL_SUBGENRES.filter((g) => g !== 'Yetişkin (+18) Kurgu');
}

export function getAllowedCategoriesForAge(
  ageGroup: AgeGroup,
  adult18Unlocked: boolean
): MainCategory[] {
  if (ageGroup === '0-5') return ['hedef-kitle'];
  if (ageGroup === '5-10') return ['hedef-kitle', 'egitim', 'dini-eserler', 'oyun-eglence', 'yapay-zeka'];
  const all: MainCategory[] = [
    'kurgu',
    'kurgu-disi',
    'hedef-kitle',
    'dini-eserler',
    'egitim',
    'oyun-eglence',
    'turk-film',
    'orijinal-klasik',
    'yapay-zeka',
    'yabanci-kaynak'
  ];
  if ((ageGroup === '18+' || ageGroup === '50+' || ageGroup === 'adult-18-plus') && adult18Unlocked) {
    all.push('yetiskin-18');
  }
  return all;
}

export function isKidsBook(book: Book): boolean {
  return (
    book.mainCategory === 'hedef-kitle' ||
    book.subGenre === 'Çocuk Kitapları' ||
    book.ageGroups.includes('0-5') ||
    book.ageGroups.includes('5-10')
  );
}

export function isBookAccessibleForUser(
  book: Book,
  user: Pick<UserProfile, 'ageGroup' | 'adult18Unlocked'>,
  strictAgeFilter: boolean
): boolean {
  if (book.isAdult18Plus && !user.adult18Unlocked) return false;

  if (user.ageGroup === '0-5') {
    if (book.isLocalImport) {
      return !book.isAiGenerated && book.ageGroups.includes('0-5');
    }
    return !book.isAiGenerated && book.ageGroups.includes('0-5');
  }

  if (user.ageGroup === '5-10') {
    const allowedAge = book.ageGroups.includes('0-5') || book.ageGroups.includes('5-10');
    return allowedAge && CHILD_5_10_SUBGENRES.includes(book.subGenre);
  }

  // 10-15, 15-18, 18+:
  if (book.isLocalImport) return true;
  if (isKidsBook(book)) return true; // Every age 10+ can access Kids category including 18+!
  if (!strictAgeFilter || user.adult18Unlocked) return true;

  const userOrder = AGE_TIER_ORDER[user.ageGroup];
  return book.ageGroups.some((ag) => AGE_TIER_ORDER[ag] <= userOrder);
}
