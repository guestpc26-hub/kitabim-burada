import {
  AgeGroup,
  Book,
  BookIllustration,
  BookPage,
  IllustrationScene,
  LanguageCode,
  MainCategory,
  MoodTag,
  StoryBible,
  SubGenre
} from '../types/book';

interface ForeignSeed {
  id: string;
  title: string;
  author: string;
  mainCategory: MainCategory;
  subGenre: SubGenre;
  language: LanguageCode;
  ageGroups: AgeGroup[];
  moods: MoodTag[];
  duration: Book['duration'];
  pageCount: number;
  emoji: string;
  secondaryEmoji?: string;
  palette: [string, string];
  synopsis: string;
  isOriginalBook?: boolean;
  isAiGenerated?: boolean;
  filmYear?: number;
  publisherId?: string;
  publisher?: string;
  storyBible?: StoryBible;
  scenes?: IllustrationScene[];
  illustrationPalette?: [string, string, string];
}

function buildForeignKidIllustratedPages(seed: ForeignSeed): {
  pages: BookPage[];
  illustratedCount: number;
} {
  const safeCount = Math.min(40, Math.max(16, seed.pageCount));
  const scenes: IllustrationScene[] = seed.scenes || ['forest', 'rainbow', 'mountain', 'library', 'night-sky'];
  const palette: [string, string, string] = seed.illustrationPalette || [seed.palette[0], seed.palette[1], '#fde68a'];
  let illustratedCount = 0;

  const pages: BookPage[] = Array.from({ length: safeCount }, (_, idx) => {
    const num = idx + 1;
    const hasIllustration = idx === 0 || idx === safeCount - 1 || idx % 2 === 0 || illustratedCount < 11;
    let illustration: BookIllustration | undefined;
    if (hasIllustration) {
      illustratedCount++;
      illustration = {
        scene: scenes[idx % scenes.length],
        palette,
        accentEmoji: seed.emoji,
        secondaryEmoji: seed.secondaryEmoji || '🌟',
        timeOfDay: idx % 4 === 3 ? 'sunset' : 'day',
        variant: idx + 1,
        label: `${seed.title} — Page ${num}`
      };
    }

    const paragraphs = [
      `${seed.title} (${seed.author}) — Chapter / Page ${num} of ${safeCount}. ${seed.synopsis}`,
      `In this illustrated international story, young readers explore curiosity, kindness, and discovery step by step on page ${num}. Gentle dialogue and vivid scenes invite children to imagine new horizons around the world.`,
      num === safeCount
        ? `Congratulations! You finished every illustrated page of "${seed.title}" in ${seed.language.toUpperCase()}. Keep reading and exploring new worlds!`
        : `Turning from page ${num} toward page ${num + 1}, our young heroes spot another bright clue along the path.`
    ];

    return {
      title: `${seed.title} — Page ${num}/${safeCount}`,
      chapterLabel: `Page ${num}`,
      illustration,
      content: paragraphs.join('\n\n')
    };
  });

  return { pages, illustratedCount };
}

const FOREIGN_SEEDS: ForeignSeed[] = [
  // =========================================================================
  // 1. ORİJİNAL KLASİKLER (orijinal-klasik) — Dünya & Japon/Avrupa Klasikleri
  // =========================================================================
  {
    id: 'fw-ja-kokoro',
    title: 'こころ (Kokoro)',
    author: 'Natsume Sōseki',
    mainCategory: 'orijinal-klasik',
    subGenre: 'Roman - Psikolojik',
    language: 'ja',
    ageGroups: ['15-18', '18+'],
    moods: ['duygusal', 'dusundurucu', 'nostaljik'],
    duration: 'orta',
    pageCount: 112,
    emoji: '🌸',
    palette: ['#9f1239', '#fb7185'],
    isOriginalBook: true,
    publisherId: 'pub-kodansha',
    publisher: 'Kodansha & Shueisha Global',
    synopsis: '明治の終わりを背景に、「先生」の秘められた過去と孤独、友情と良心の葛藤を描く夏目漱石の不朽の名作。',
    storyBible: {
      characters: ['Watashi (Genç Öğrenci)', 'Sensei', 'Shizu (Okusan)', 'K'],
      setting: 'Meiji Dönemi Sonu Tokyo ve Kamakura Sahili',
      centralConflict: 'Sensei’nin gençliğinde yaşadığı vicdan yükü ile modern çağın yalnızlığı arasındaki sessiz hesaplaşma',
      keyThemes: ['Vicdan', 'Sadakat', 'Yalnızlık', 'Kuşak Değişimi'],
      iconicMoments: ['Kamakura sahilinde ilk karşılaşma', 'Zōshigaya mezarlık yürüyüşü', 'Sensei’nin uzun veda mektubu']
    }
  },
  {
    id: 'fw-ja-botchan',
    title: '坊っちゃん (Botchan)',
    author: 'Natsume Sōseki',
    mainCategory: 'orijinal-klasik',
    subGenre: 'Öykü (Hikâye)',
    language: 'ja',
    ageGroups: ['15-18', '18+'],
    moods: ['komik', 'nostaljik'],
    duration: 'orta',
    pageCount: 96,
    emoji: '🎋',
    palette: ['#065f46', '#34d399'],
    isOriginalBook: true,
    publisherId: 'pub-kodansha',
    publisher: 'Kodansha & Shueisha Global',
    synopsis: '東京育ちのまっすぐな青年教師が四国の学校で巻き起こす痛快でユーモラスな青春物語。'
  },
  {
    id: 'fw-en-gatsby',
    title: 'The Great Gatsby (Original)',
    author: 'F. Scott Fitzgerald',
    mainCategory: 'orijinal-klasik',
    subGenre: 'Roman - Aşk',
    language: 'en',
    ageGroups: ['15-18', '18+'],
    moods: ['romantik', 'dram', 'nostaljik'],
    duration: 'orta',
    pageCount: 108,
    emoji: '🥂',
    palette: ['#1e3a8a', '#f59e0b'],
    isOriginalBook: true,
    publisherId: 'pub-penguin',
    publisher: 'Penguin Classics',
    synopsis: 'Jay Gatsby’s dazzling Long Island mansion, the green light across the bay, and the illusions of the Jazz Age.'
  },
  {
    id: 'fw-en-moby-dick',
    title: 'Moby-Dick (Unabridged Classic)',
    author: 'Herman Melville',
    mainCategory: 'orijinal-klasik',
    subGenre: 'Roman - Tarihi',
    language: 'en',
    ageGroups: ['15-18', '18+'],
    moods: ['maceraci', 'dusundurucu', 'dram'],
    duration: 'uzun',
    pageCount: 224,
    emoji: '🐋',
    palette: ['#0f172a', '#0284c7'],
    isOriginalBook: true,
    publisherId: 'pub-penguin',
    publisher: 'Penguin Classics',
    synopsis: 'Ishmael’s epic voyage aboard the Pequod alongside Captain Ahab in pursuit of the legendary white whale.'
  },
  {
    id: 'fw-fr-montecristo',
    title: 'Le Comte de Monte-Cristo (Édition Originale)',
    author: 'Alexandre Dumas',
    mainCategory: 'orijinal-klasik',
    subGenre: 'Roman - Tarihi',
    language: 'fr',
    ageGroups: ['15-18', '18+'],
    moods: ['heyecanli', 'maceraci', 'dram'],
    duration: 'uzun',
    pageCount: 240,
    emoji: '⚔️',
    palette: ['#7f1d1d', '#d97706'],
    isOriginalBook: true,
    publisherId: 'pub-gallimard',
    publisher: 'Éditions Gallimard',
    synopsis: 'Edmond Dantès, injustement emprisonné au Château d’If, retrouve la liberté et prépare une justice implacable.'
  },
  {
    id: 'fw-ru-karenina',
    title: 'Анна Каренина (Anna Karenina)',
    author: 'Лев Толстой (Leo Tolstoy)',
    mainCategory: 'orijinal-klasik',
    subGenre: 'Roman - Aşk',
    language: 'ru',
    ageGroups: ['15-18', '18+'],
    moods: ['dram', 'duygusal', 'romantik'],
    duration: 'uzun',
    pageCount: 232,
    emoji: '❄️',
    palette: ['#312e81', '#e11d48'],
    isOriginalBook: true,
    publisherId: 'pub-penguin',
    publisher: 'Penguin Classics',
    synopsis: 'Классический роман о судьбе, любви и нравственном выборе в русском обществе XIX века.'
  },
  {
    id: 'fw-es-quixote',
    title: 'Don Quijote de la Mancha',
    author: 'Miguel de Cervantes',
    mainCategory: 'orijinal-klasik',
    subGenre: 'Roman - Tarihi',
    language: 'es',
    ageGroups: ['10-15', '15-18', '18+'],
    moods: ['komik', 'maceraci', 'dusundurucu'],
    duration: 'uzun',
    pageCount: 216,
    emoji: '🐎',
    palette: ['#92400e', '#fbbf24'],
    isOriginalBook: true,
    publisherId: 'pub-penguin',
    publisher: 'Penguin Classics',
    synopsis: 'Las inolvidables aventuras de Don Quijote y su fiel escudero Sancho Panza por los caminos de La Mancha.'
  },
  {
    id: 'fw-it-divina',
    title: 'La Divina Commedia (Edizione Integrale)',
    author: 'Dante Alighieri',
    mainCategory: 'orijinal-klasik',
    subGenre: 'Şiir',
    language: 'it',
    ageGroups: ['15-18', '18+'],
    moods: ['dusundurucu', 'ilham-verici'],
    duration: 'uzun',
    pageCount: 188,
    emoji: '🏛️',
    palette: ['#7c2d12', '#f97316'],
    isOriginalBook: true,
    publisherId: 'pub-penguin',
    publisher: 'Penguin Classics',
    synopsis: 'Il viaggio allegorico di Dante dall’Inferno al Paradiso attraverso i versi immortali della letteratura italiana.'
  },

  // =========================================================================
  // 2. KURGU (kurgu) — Çok Dilli Roman, Polisiye, Bilim Kurgu, Şiir, Manga, Mitoloji
  // =========================================================================
  {
    id: 'fw-en-orient',
    title: 'Murder on the Orient Express (Original)',
    author: 'Agatha Christie',
    mainCategory: 'kurgu',
    subGenre: 'Roman - Polisiye',
    language: 'en',
    ageGroups: ['15-18', '18+'],
    moods: ['gizemli', 'heyecanli'],
    duration: 'orta',
    pageCount: 110,
    emoji: '🚂',
    palette: ['#1e293b', '#f59e0b'],
    isOriginalBook: true,
    publisherId: 'pub-harper',
    publisher: 'HarperCollins Global',
    synopsis: 'Snowbound aboard the Istanbul–Calais express, Hercule Poirot investigates twelve passengers with hidden alibis.'
  },
  {
    id: 'fw-en-foundation',
    title: 'Solaris & Orbital Horizons',
    author: 'Arthur C. Clarke Studio',
    mainCategory: 'kurgu',
    subGenre: 'Roman - Bilim Kurgu',
    language: 'en',
    ageGroups: ['10-15', '15-18', '18+'],
    moods: ['dusundurucu', 'maceraci'],
    duration: 'orta',
    pageCount: 118,
    emoji: '🛸',
    palette: ['#0f172a', '#38bdf8'],
    publisherId: 'pub-harper',
    publisher: 'HarperCollins Global',
    synopsis: 'Deep-space explorers decode an ancient signal circling Jupiter’s icy moons.'
  },
  {
    id: 'fw-ja-manga-hero',
    title: '蒼の剣と星の学園 (Star Blade Academy Vol. 1)',
    author: 'Kenji Takahashi',
    mainCategory: 'kurgu',
    subGenre: 'Çizgi Roman ve Manga',
    language: 'ja',
    ageGroups: ['10-15', '15-18', '18+'],
    moods: ['heyecanli', 'maceraci'],
    duration: 'kisa',
    pageCount: 44,
    emoji: '⛩️',
    palette: ['#be123c', '#38bdf8'],
    publisherId: 'pub-kodansha',
    publisher: 'Kodansha & Shueisha Global',
    synopsis: '星見の丘の学園を舞台に、仲間と未来を切り拓く少年少女の爽快マンガ第1巻。'
  },
  {
    id: 'fw-fr-mystere',
    title: 'Le Mystère du Louvre',
    author: 'Camille Laurent',
    mainCategory: 'kurgu',
    subGenre: 'Roman - Gerilim',
    language: 'fr',
    ageGroups: ['15-18', '18+'],
    moods: ['gizemli', 'heyecanli'],
    duration: 'orta',
    pageCount: 98,
    emoji: '🗝️',
    palette: ['#4c1d95', '#f43f5e'],
    publisherId: 'pub-gallimard',
    publisher: 'Éditions Gallimard',
    synopsis: 'Une énigme vieille de trois siècles entraîne deux archivistes dans les galeries secrètes de Paris.'
  },
  {
    id: 'fw-de-faust',
    title: 'Faust & Gedichte des Nordens',
    author: 'Johann Wolfgang von Goethe',
    mainCategory: 'kurgu',
    subGenre: 'Tiyatro (Oyun)',
    language: 'de',
    ageGroups: ['15-18', '18+'],
    moods: ['dusundurucu', 'dram'],
    duration: 'uzun',
    pageCount: 176,
    emoji: '🎭',
    palette: ['#1f2937', '#10b981'],
    isOriginalBook: true,
    publisherId: 'pub-suhrkamp',
    publisher: 'Suhrkamp Verlag',
    synopsis: 'Der klassische deutsche Bühnentext über Erkenntnisdrang, Versuchung und menschliche Verantwortung.'
  },
  {
    id: 'fw-en-myth-norse',
    title: 'Norse & Greek Mythology Compendium',
    author: 'Edith Hamilton Archive',
    mainCategory: 'kurgu',
    subGenre: 'Mitoloji ve Efsane',
    language: 'en',
    ageGroups: ['10-15', '15-18', '18+'],
    moods: ['masalsi', 'maceraci'],
    duration: 'orta',
    pageCount: 120,
    emoji: '⚡',
    palette: ['#312e81', '#eab308'],
    isOriginalBook: true,
    publisherId: 'pub-penguin',
    publisher: 'Penguin Classics',
    synopsis: 'Odysseus, Athena, Thor, and Yggdrasil brought together in a timeless treasury of world mythology.'
  },

  // =========================================================================
  // 3. KURGU DIŞI (kurgu-disi) — Ekonomi, Teknoloji, Sanat, Gastronomi, Spor, Doğa, Felsefe
  // =========================================================================
  {
    id: 'fw-en-economy',
    title: 'The Wealth of Modern Builders',
    author: 'Prof. Malcolm Reid',
    mainCategory: 'kurgu-disi',
    subGenre: 'Ekonomi ve Girişimcilik',
    language: 'en',
    ageGroups: ['15-18', '18+'],
    moods: ['dusundurucu', 'ilham-verici'],
    duration: 'orta',
    pageCount: 112,
    emoji: '📈',
    palette: ['#0f172a', '#10b981'],
    publisherId: 'pub-oxford',
    publisher: 'Oxford University Press',
    synopsis: 'Practical principles of sustainable startups, global markets, financial literacy, and ethical entrepreneurship.'
  },
  {
    id: 'fw-en-software',
    title: 'Clean Architecture & Algorithms',
    author: 'Dr. Alan Sterling',
    mainCategory: 'kurgu-disi',
    subGenre: 'Teknoloji ve Yazılım',
    language: 'en',
    ageGroups: ['15-18', '18+'],
    moods: ['dusundurucu', 'ilham-verici'],
    duration: 'uzun',
    pageCount: 184,
    emoji: '💻',
    palette: ['#0c4a6e', '#22d3ee'],
    publisherId: 'pub-oxford',
    publisher: 'Oxford University Press',
    synopsis: 'Foundational patterns in distributed systems, clean code, compilers, and resilient software engineering.'
  },
  {
    id: 'fw-it-renaissance-art',
    title: 'Arte e Architettura del Rinascimento',
    author: 'Prof. Lorenzo Bellini',
    mainCategory: 'kurgu-disi',
    subGenre: 'Sanat, Müzik ve Mimari',
    language: 'it',
    ageGroups: ['15-18', '18+'],
    moods: ['ilham-verici', 'nostaljik'],
    duration: 'orta',
    pageCount: 104,
    emoji: '🎨',
    palette: ['#78350f', '#fbbf24'],
    publisherId: 'pub-harper',
    publisher: 'HarperCollins Global',
    synopsis: 'Da Firenze a Venezia: capolavori di pittura, scultura e armonia architettonica.'
  },
  {
    id: 'fw-fr-gastronomy',
    title: 'L’Art de la Cuisine Méditerranéenne',
    author: 'Chef Julien Moreau',
    mainCategory: 'kurgu-disi',
    subGenre: 'Gastronomi ve Mutfak Kültürü',
    language: 'fr',
    ageGroups: ['15-18', '18+'],
    moods: ['huzurlu', 'ilham-verici'],
    duration: 'kisa',
    pageCount: 48,
    emoji: '🍽️',
    palette: ['#9a3412', '#f59e0b'],
    publisherId: 'pub-gallimard',
    publisher: 'Éditions Gallimard',
    synopsis: 'Histoire des épices, pains artisanaux et traditions culinaires de la Provence à la Méditerranée.'
  },
  {
    id: 'fw-en-sports-wellness',
    title: 'Endurance, Mind & Athletic Longevity',
    author: 'Dr. Clara Henderson',
    mainCategory: 'kurgu-disi',
    subGenre: 'Spor, Sağlık ve Yaşam',
    language: 'en',
    ageGroups: ['10-15', '15-18', '18+'],
    moods: ['ilham-verici', 'huzurlu'],
    duration: 'orta',
    pageCount: 92,
    emoji: '🏃',
    palette: ['#065f46', '#34d399'],
    publisherId: 'pub-harper',
    publisher: 'HarperCollins Global',
    synopsis: 'Evidence-based habits for cardiovascular fitness, sleep recovery, nutrition, and mental clarity.'
  },
  {
    id: 'fw-de-natur',
    title: 'Wunder der Wälder und Ozeane',
    author: 'Dr. Peter Wohl',
    mainCategory: 'kurgu-disi',
    subGenre: 'Doğa ve Hayvanlar Alemi',
    language: 'de',
    ageGroups: ['10-15', '15-18', '18+'],
    moods: ['huzurlu', 'ilham-verici'],
    duration: 'orta',
    pageCount: 94,
    emoji: '🦌',
    palette: ['#14532d', '#4ade80'],
    publisherId: 'pub-suhrkamp',
    publisher: 'Suhrkamp Verlag',
    synopsis: 'Wie Bäume miteinander kommunizieren und welche verborgenen Ökosysteme unsere Meere schützen.'
  },
  {
    id: 'fw-en-meditations',
    title: 'Meditations (Marcus Aurelius)',
    author: 'Marcus Aurelius',
    mainCategory: 'kurgu-disi',
    subGenre: 'Bilim ve Felsefe',
    language: 'en',
    ageGroups: ['15-18', '18+'],
    moods: ['dusundurucu', 'huzurlu'],
    duration: 'orta',
    pageCount: 102,
    emoji: '🏛️',
    palette: ['#334155', '#94a3b8'],
    isOriginalBook: true,
    publisherId: 'pub-penguin',
    publisher: 'Penguin Classics',
    synopsis: 'Private Stoic notebooks on resilience, humility, self-mastery, and serene duty.'
  },

  // =========================================================================
  // 4. DİNİ KİTAPLAR & MANEVİYAT (dini-eserler) — Uluslararası Baskılar
  // =========================================================================
  {
    id: 'fw-ar-ihya',
    title: 'إحياء علوم الدين — مختارات الحكمة (Ihya Ulum al-Din)',
    author: 'الإمام أبو حامد الغزالي (Al-Ghazali)',
    mainCategory: 'dini-eserler',
    subGenre: 'Dini Kitaplar & Maneviyat',
    language: 'ar',
    ageGroups: ['15-18', '18+'],
    moods: ['huzurlu', 'ilham-verici', 'dusundurucu'],
    duration: 'uzun',
    pageCount: 192,
    emoji: '🕌',
    palette: ['#064e3b', '#d97706'],
    isOriginalBook: true,
    publisherId: 'pub-darussalam',
    publisher: 'Darussalam Global Heritage',
    synopsis: 'مختارات من روائع الإمام الغزالي في تزكية النفس والأخلاق والعبادات.'
  },
  {
    id: 'fw-en-sealed-nectar',
    title: 'The Sealed Nectar (Ar-Raheeq Al-Makhtum)',
    author: 'Safiur Rahman Mubarakpuri',
    mainCategory: 'dini-eserler',
    subGenre: 'Dini Kitaplar & Maneviyat',
    language: 'en',
    ageGroups: ['10-15', '15-18', '18+'],
    moods: ['ilham-verici', 'huzurlu'],
    duration: 'uzun',
    pageCount: 204,
    emoji: '🌙',
    palette: ['#065f46', '#10b981'],
    isOriginalBook: true,
    publisherId: 'pub-darussalam',
    publisher: 'Darussalam Global Heritage',
    synopsis: 'Award-winning international biography detailing the life, compassion, and legacy of Prophet Muhammad (PBUH).'
  },
  {
    id: 'fw-en-rumi-essence',
    title: 'Essential Rumi: Poems of Compassion',
    author: 'Mevlana Jalaluddin Rumi',
    mainCategory: 'dini-eserler',
    subGenre: 'Dini Kitaplar & Maneviyat',
    language: 'en',
    ageGroups: ['10-15', '15-18', '18+'],
    moods: ['huzurlu', 'duygusal', 'ilham-verici'],
    duration: 'orta',
    pageCount: 98,
    emoji: '🕊️',
    palette: ['#134e4a', '#f59e0b'],
    isOriginalBook: true,
    publisherId: 'pub-darussalam',
    publisher: 'Darussalam Global Heritage',
    synopsis: 'Selected spiritual couplets on gratitude, inner peace, humility, and universal love.'
  },

  // =========================================================================
  // 5. EĞİTİM (egitim) — 4 Düzey Uluslararası Ders & Akademik Kitaplar
  // =========================================================================
  {
    id: 'fw-en-edu-primary',
    title: 'Oxford Primary English & Science Workbook',
    author: 'Oxford Education Board',
    mainCategory: 'egitim',
    subGenre: 'İlköğretim Ders & Okuma',
    language: 'en',
    ageGroups: ['5-10', '10-15'],
    moods: ['ilham-verici', 'komik'],
    duration: 'kisa',
    pageCount: 24,
    emoji: '🎒',
    secondaryEmoji: '🔬',
    palette: ['#1d4ed8', '#38bdf8'],
    publisherId: 'pub-oxford',
    publisher: 'Oxford University Press',
    synopsis: 'Engaging primary school reading, phonics, nature experiments, and everyday vocabulary exercises.',
    scenes: ['library', 'garden', 'robot-lab', 'rainbow']
  },
  {
    id: 'fw-en-edu-middle',
    title: 'Cambridge Middle School World History & Math',
    author: 'Dr. Jonathan Miles',
    mainCategory: 'egitim',
    subGenre: 'Ortaöğretim Ders & Okuma',
    language: 'en',
    ageGroups: ['10-15', '15-18'],
    moods: ['dusundurucu', 'ilham-verici'],
    duration: 'orta',
    pageCount: 96,
    emoji: '📐',
    palette: ['#1e3a8a', '#6366f1'],
    publisherId: 'pub-oxford',
    publisher: 'Oxford University Press',
    synopsis: 'Structured middle-school lessons covering ancient civilizations, fractions, geometry, and scientific inquiry.'
  },
  {
    id: 'fw-en-edu-high',
    title: 'AP Physics, Calculus & Essay Mastery',
    author: 'Prof. Catherine Brooks',
    mainCategory: 'egitim',
    subGenre: 'Lise Ders & Okuma',
    language: 'en',
    ageGroups: ['15-18', '18+'],
    moods: ['dusundurucu'],
    duration: 'uzun',
    pageCount: 176,
    emoji: '⚗️',
    palette: ['#312e81', '#0ea5e9'],
    publisherId: 'pub-oxford',
    publisher: 'Oxford University Press',
    synopsis: 'High school preparation guide with worked problems in mechanics, derivatives, and analytical essay writing.'
  },
  {
    id: 'fw-en-edu-uni',
    title: 'MIT Open Course: Artificial Intelligence & Data Structures',
    author: 'Prof. Richard Hayes',
    mainCategory: 'egitim',
    subGenre: 'Üniversite Ders & Akademik',
    language: 'en',
    ageGroups: ['18+'],
    moods: ['dusundurucu', 'ilham-verici'],
    duration: 'uzun',
    pageCount: 210,
    emoji: '🎓',
    palette: ['#0f172a', '#2563eb'],
    publisherId: 'pub-oxford',
    publisher: 'Oxford University Press',
    synopsis: 'University-level textbook on graph algorithms, probabilistic inference, and neural system design.'
  },

  // =========================================================================
  // 6. OYUN, FIKRA, BİLMECE (oyun-eglence) — Uluslararası Zekâ & Mizah
  // =========================================================================
  {
    id: 'fw-en-game-detective',
    title: '221B Mystery: Choose Your Own Investigation',
    author: 'Interactive Press London',
    mainCategory: 'oyun-eglence',
    subGenre: 'Oyun & Etkileşimli Kitaplar',
    language: 'en',
    ageGroups: ['10-15', '15-18', '18+'],
    moods: ['gizemli', 'heyecanli', 'maceraci'],
    duration: 'kisa',
    pageCount: 44,
    emoji: '🎲',
    palette: ['#9a3412', '#f59e0b'],
    publisherId: 'pub-bloomsbury',
    publisher: 'Bloomsbury Publishing',
    synopsis: 'Every chapter lets you pick between hidden London alleys, ciphered telegrams, and suspect interviews.'
  },
  {
    id: 'fw-en-riddles-mensa',
    title: '101 Classic Logic Riddles & Lateral Puzzles',
    author: 'Oxford Puzzle Guild',
    mainCategory: 'oyun-eglence',
    subGenre: 'Bilmece & Zekâ Kitapları',
    language: 'en',
    ageGroups: ['10-15', '15-18', '18+'],
    moods: ['komik', 'dusundurucu'],
    duration: 'kisa',
    pageCount: 40,
    emoji: '🧩',
    palette: ['#b45309', '#fde047'],
    publisherId: 'pub-harper',
    publisher: 'HarperCollins Global',
    synopsis: 'Mind-bending riddles, knight-and-knave paradoxes, and entertaining brain teasers for all readers.'
  },
  {
    id: 'fw-fr-humour',
    title: 'Histoires Drôles de Montmartre',
    author: 'Atelier Sourire Paris',
    mainCategory: 'oyun-eglence',
    subGenre: 'Fıkra & Mizah Kitapları',
    language: 'fr',
    ageGroups: ['10-15', '15-18', '18+'],
    moods: ['komik', 'huzurlu'],
    duration: 'kisa',
    pageCount: 38,
    emoji: '😄',
    palette: ['#d97706', '#fb7185'],
    publisherId: 'pub-gallimard',
    publisher: 'Éditions Gallimard',
    synopsis: 'Anecdotes légères et humour parisien plein d’esprit pour sourire à chaque page.'
  },

  // =========================================================================
  // 7. FİLMLER & KİTAP UYARLAMALARI (turk-film) — Yabancı Orijinal Edisyonlar
  // =========================================================================
  {
    id: 'fw-en-film-dune',
    title: 'Dune: Original Novel & Cinema Edition',
    author: 'Frank Herbert',
    mainCategory: 'turk-film',
    subGenre: 'Roman - Bilim Kurgu',
    language: 'en',
    ageGroups: ['15-18', '18+'],
    moods: ['heyecanli', 'dusundurucu', 'maceraci'],
    duration: 'uzun',
    pageCount: 228,
    emoji: '🏜️',
    palette: ['#92400e', '#f59e0b'],
    isOriginalBook: true,
    filmYear: 2021,
    publisherId: 'pub-bloomsbury',
    publisher: 'Bloomsbury Publishing',
    synopsis: 'Paul Atreides navigates the desert planet Arrakis in the landmark science-fiction saga adapted to cinema.',
    storyBible: {
      characters: ['Paul Atreides', 'Lady Jessica', 'Chani', 'Duncan Idaho'],
      setting: 'Arrakis (Dune) Desert Planet',
      centralConflict: 'Control over the spice melange and survival among shifting political alliances',
      keyThemes: ['Ecology', 'Destiny', 'Leadership'],
      iconicMoments: ['Gom Jabbar test', 'First sandworm sighting', 'Desert storm flight']
    }
  },
  {
    id: 'fw-en-film-shawshank',
    title: 'Rita Hayworth and Shawshank Redemption',
    author: 'Stephen King',
    mainCategory: 'turk-film',
    subGenre: 'Roman - Psikolojik',
    language: 'en',
    ageGroups: ['15-18', '18+'],
    moods: ['ilham-verici', 'dram', 'duygusal'],
    duration: 'orta',
    pageCount: 116,
    emoji: '🕊️',
    palette: ['#1e3a8a', '#f43f5e'],
    isOriginalBook: true,
    filmYear: 1994,
    publisherId: 'pub-harper',
    publisher: 'HarperCollins Global',
    synopsis: 'Andy Dufresne’s quiet perseverance and friendship with Red inside Shawshank State Penitentiary.'
  },
  {
    id: 'fw-ja-film-spirited',
    title: '千と千尋の神隠し (Spirited Novel Edition)',
    author: 'Hayao Miyazaki Studio',
    mainCategory: 'turk-film',
    subGenre: 'Roman - Fantastik',
    language: 'ja',
    ageGroups: ['10-15', '15-18', '18+'],
    moods: ['masalsi', 'maceraci', 'duygusal'],
    duration: 'orta',
    pageCount: 94,
    emoji: '🏮',
    palette: ['#9f1239', '#fbbf24'],
    isOriginalBook: true,
    filmYear: 2001,
    publisherId: 'pub-kodansha',
    publisher: 'Kodansha & Shueisha Global',
    synopsis: '不思議な町に迷い込んだ少女・千尋が勇気と優しさで両親と名前を取り戻す物語。'
  },

  // =========================================================================
  // 8. HEDEF KİTLE / ÇOCUK & GENÇLİK (hedef-kitle) — Yabancı Eserler
  // =========================================================================
  {
    id: 'fw-en-kids-wonderland',
    title: 'Oliver & The Clockwork Kite (Illustrated)',
    author: 'Beatrix Hall',
    mainCategory: 'hedef-kitle',
    subGenre: 'Çocuk Kitapları',
    language: 'en',
    ageGroups: ['5-10'],
    moods: ['masalsi', 'maceraci'],
    duration: 'kisa',
    pageCount: 22,
    emoji: '🪁',
    secondaryEmoji: '☁️',
    palette: ['#0284c7', '#fbbf24'],
    publisherId: 'pub-bloomsbury',
    publisher: 'Bloomsbury Publishing',
    synopsis: 'An illustrated English storybook following young Oliver and his soaring brass kite above London rooftops.',
    scenes: ['rainbow', 'meadow', 'lighthouse', 'mountain']
  },
  {
    id: 'fw-ja-kids-fox',
    title: '森の小さな狐 (Little Forest Fox)',
    author: 'Haruka Mori',
    mainCategory: 'hedef-kitle',
    subGenre: 'Masal ve Fabl',
    language: 'ja',
    ageGroups: ['5-10'],
    moods: ['masalsi', 'huzurlu'],
    duration: 'kisa',
    pageCount: 20,
    emoji: '🦊',
    secondaryEmoji: '🍂',
    palette: ['#c2410c', '#fde047'],
    publisherId: 'pub-kodansha',
    publisher: 'Kodansha & Shueisha Global',
    synopsis: 'どんぐりの森で友達と助け合う、やさしいキツネの子ども向け絵本ストーリー。',
    scenes: ['forest', 'treehouse', 'campfire', 'rainbow']
  },
  {
    id: 'fw-en-ya-stars',
    title: 'Brightvale Prep: The Midnight Rowing Club',
    author: 'Maya Lin-Carter',
    mainCategory: 'hedef-kitle',
    subGenre: 'Gençlik (Young Adult)',
    language: 'en',
    ageGroups: ['10-15', '15-18'],
    moods: ['maceraci', 'ilham-verici', 'komik'],
    duration: 'orta',
    pageCount: 92,
    emoji: '🚣',
    palette: ['#4338ca', '#ec4899'],
    publisherId: 'pub-bloomsbury',
    publisher: 'Bloomsbury Publishing',
    synopsis: 'Four unlikely teammates rescue their lakeside boathouse while discovering the true meaning of teamwork.'
  },

  // =========================================================================
  // 9. YAPAY ZEKA KİTAPLARI (yapay-zeka) — Çok Dilli YZ Eserleri
  // =========================================================================
  {
    id: 'fw-en-ai-neural-poetry',
    title: 'Silicon Sonnets & Future Skylines (AI Edition)',
    author: 'Kitabım Global AI Studio',
    mainCategory: 'yapay-zeka',
    subGenre: 'Yapay Zeka Eseri',
    language: 'en',
    ageGroups: ['15-18', '18+'],
    moods: ['dusundurucu', 'ilham-verici'],
    duration: 'kisa',
    pageCount: 38,
    emoji: '🤖',
    palette: ['#312e81', '#06b6d4'],
    isAiGenerated: true,
    publisherId: 'pub-oxford',
    publisher: 'Oxford University Press',
    synopsis: 'AI-composed multilingual essays and reflections on human creativity alongside intelligent software.'
  },
  {
    id: 'fw-ja-ai-kyoto',
    title: '未来都市キョウトの四季 (Kyoto 2080 AI)',
    author: 'Tokyo AI Literary Lab',
    mainCategory: 'yapay-zeka',
    subGenre: 'Yapay Zeka Eseri',
    language: 'ja',
    ageGroups: ['10-15', '15-18', '18+'],
    moods: ['huzurlu', 'dusundurucu'],
    duration: 'kisa',
    pageCount: 40,
    emoji: '🤖',
    palette: ['#be123c', '#22d3ee'],
    isAiGenerated: true,
    publisherId: 'pub-kodansha',
    publisher: 'Kodansha & Shueisha Global',
    synopsis: '伝統の街・京都と先進ロボットが共生する優しい未来を描いたAI創作短編集。'
  },

  // =========================================================================
  // 10. YABANCI KAYNAKLI KİTAPLAR (yabanci-kaynak) — Ek Dünya Seçkileri
  // =========================================================================
  {
    id: 'fw-es-solitude',
    title: 'Cien Años de Luz en Macondo',
    author: 'Gabriel Vargas Studio',
    mainCategory: 'yabanci-kaynak',
    subGenre: 'Yabancı Edebiyat',
    language: 'es',
    ageGroups: ['15-18', '18+'],
    moods: ['nostaljik', 'masalsi', 'duygusal'],
    duration: 'uzun',
    pageCount: 184,
    emoji: '🦋',
    palette: ['#b45309', '#facc15'],
    publisherId: 'pub-harper',
    publisher: 'HarperCollins Global',
    synopsis: 'Crónica mágica de siete generaciones unidas por la memoria, la lluvia y los sueños compartidos.'
  },
  {
    id: 'fw-fr-miserables-fr',
    title: 'Les Misérables (Version Française)',
    author: 'Victor Hugo',
    mainCategory: 'yabanci-kaynak',
    subGenre: 'Roman - Tarihi',
    language: 'fr',
    ageGroups: ['15-18', '18+'],
    moods: ['dram', 'ilham-verici'],
    duration: 'uzun',
    pageCount: 236,
    emoji: '🇫🇷',
    palette: ['#1e3a8a', '#dc2626'],
    isOriginalBook: true,
    publisherId: 'pub-gallimard',
    publisher: 'Éditions Gallimard',
    synopsis: 'L’œuvre monumentale de Victor Hugo sur la rédemption de Jean Valjean et la justice sociale en France.'
  },
  {
    id: 'fw-de-siddhartha',
    title: 'Siddhartha (Deutsche Ausgabe)',
    author: 'Hermann Hesse',
    mainCategory: 'yabanci-kaynak',
    subGenre: 'Bilim ve Felsefe',
    language: 'de',
    ageGroups: ['15-18', '18+'],
    moods: ['huzurlu', 'dusundurucu', 'ilham-verici'],
    duration: 'orta',
    pageCount: 104,
    emoji: '🌿',
    palette: ['#065f46', '#6ee7b7'],
    isOriginalBook: true,
    publisherId: 'pub-suhrkamp',
    publisher: 'Suhrkamp Verlag',
    synopsis: 'Die poetische Reise eines jungen Mannes auf der Suche nach innerer Weisheit und Einklang am Fluss.'
  }
];

export const FOREIGN_WORLD_BOOKS: Book[] = FOREIGN_SEEDS.map((seed) => {
  if (seed.ageGroups.includes('5-10')) {
    const { pages, illustratedCount } = buildForeignKidIllustratedPages(seed);
    return {
      id: seed.id,
      title: seed.title,
      author: seed.author,
      mainCategory: seed.mainCategory,
      subGenre: seed.subGenre,
      ageGroups: seed.ageGroups,
      isAdult18Plus: false,
      hasTurkishSlang: false,
      isForeignOrigin: true,
      isAiGenerated: Boolean(seed.isAiGenerated),
      isOriginalBook: seed.isOriginalBook,
      publisherId: seed.publisherId,
      publisher: seed.publisher,
      illustratedPageCount: illustratedCount,
      language: seed.language,
      moods: seed.moods,
      duration: 'kisa',
      pageCount: pages.length,
      estimatedMinutes: Math.round(pages.length * 1.15),
      coverPalette: seed.palette,
      coverEmoji: seed.emoji,
      synopsis: seed.synopsis,
      tags: ['Yabancı Kaynak', seed.language.toUpperCase(), seed.subGenre, `${illustratedCount} Görsel`],
      rating: 4.8,
      importedPages: pages
    };
  }

  return {
    id: seed.id,
    title: seed.title,
    author: seed.author,
    mainCategory: seed.mainCategory,
    subGenre: seed.subGenre,
    ageGroups: seed.ageGroups,
    isAdult18Plus: false,
    hasTurkishSlang: false,
    isForeignOrigin: true,
    isAiGenerated: Boolean(seed.isAiGenerated),
    isOriginalBook: seed.isOriginalBook,
    publisherId: seed.publisherId,
    publisher: seed.publisher,
    ...(seed.filmYear
      ? {
          tvSeriesInfo: {
            seriesName: seed.title,
            year: seed.filmYear,
            mediaType: 'film' as const
          }
        }
      : {}),
    ...(seed.storyBible ? { storyBible: seed.storyBible } : {}),
    language: seed.language,
    moods: seed.moods,
    duration: seed.duration,
    pageCount: seed.pageCount,
    estimatedMinutes: Math.round(seed.pageCount * 1.45),
    coverPalette: seed.palette,
    coverEmoji: seed.emoji,
    synopsis: seed.synopsis,
    tags: [
      'Yabancı Kaynak',
      seed.language.toUpperCase(),
      ...(seed.isOriginalBook ? ['Orijinal Kitap'] : []),
      seed.subGenre
    ],
    rating: 4.8
  };
});
