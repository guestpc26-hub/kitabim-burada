import {
  AgeGroup,
  Book,
  DurationLength,
  LanguageCode,
  MainCategory,
  MoodTag,
  SubGenre
} from '../types/book';
import {
  CURATED_ADULT_18_BOOKS,
  CURATED_AI_BOOKS,
  CURATED_CLASSIC_BOOKS
} from './curatedBooks';
import { TURKISH_FILM_BOOKS } from './turkishCinemaAndTv';
import { BOOK_ADAPTED_FILMS } from './bookAdaptedFilms';
import { KIDS_0_5_BOOKS, KIDS_5_10_AI_BOOKS, KIDS_5_10_BOOKS } from './kidsIllustratedBooks';
import {
  EDUCATION_BOOKS,
  FUN_AND_GAME_BOOKS,
  RELIGIOUS_BOOKS,
  TECH_BOOKS
} from './expandedCategories';
import { FOREIGN_WORLD_BOOKS } from './foreignWorldBooks';
import { ORIGINAL_COVER_MAP } from './originalCoverMap';
import { assignPublisherForBook } from './publishers';

function stripUnderTenAges(ages: AgeGroup[]): AgeGroup[] {
  const cleaned = ages.filter((a) => a !== '0-5' && a !== '5-10');
  return cleaned.length > 0 ? cleaned : ['10-15', '15-18'];
}

const PALETTES: Array<[string, string]> = [
  ['#92400e', '#f59e0b'],
  ['#1e3a8a', '#3b82f6'],
  ['#4c1d95', '#a855f7'],
  ['#064e3b', '#10b981'],
  ['#881337', '#f43f5e'],
  ['#134e4a', '#14b8a6'],
  ['#312e81', '#6366f1'],
  ['#7c2d12', '#fb923c'],
  ['#334155', '#94a3b8'],
  ['#701a75', '#d946ef']
];

interface GenreBlueprint {
  mainCategory: MainCategory;
  subGenre: SubGenre;
  emoji: string;
  agePool: AgeGroup[][];
  moodPool: MoodTag[][];
  trAdjectives: string[];
  trNouns: string[];
  enAdjectives: string[];
  enNouns: string[];
  otherTitles: Partial<Record<LanguageCode, string[]>>;
  authorsTr: string[];
  authorsForeign: string[];
}

const BLUEPRINTS: GenreBlueprint[] = [
  {
    mainCategory: 'kurgu',
    subGenre: 'Roman - Aşk',
    emoji: '💖',
    agePool: [['15-18', '18+'], ['18+']],
    moodPool: [['romantik', 'duygusal'], ['romantik', 'nostaljik'], ['duygusal', 'huzurlu']],
    trAdjectives: ['Sonbahar', 'Gümüş', 'Sessiz', 'Boğazda', 'Uzak', 'Mavi', 'Kayıp', 'Yağmurlu', 'İnce', 'Zarif'],
    trNouns: ['Mektup', 'Vapur', 'Rüzgâr', 'İskele', 'Şarkı', 'Bahçe', 'Pencere', 'Söz', 'Yolculuk', 'Anı'],
    enAdjectives: ['Autumn', 'Silver', 'Silent', 'Velvet', 'Distant', 'Golden', 'Rainy', 'Gentle'],
    enNouns: ['Letters', 'Harbor', 'Promise', 'Garden', 'Melody', 'Horizon'],
    otherTitles: {
      fr: ['Les Lettres d’Automne', 'Sous le Ciel de Paris', 'Le Jardin des Promesses', 'La Valse Silencieuse'],
      es: ['Cartas de Otoño', 'El Faro del Amor', 'Bajo la Lluvia de Madrid', 'Promesas de Plata'],
      it: ['Lettere d’Autunno', 'Sotto il Sole di Roma', 'Il Giardino Segreto', 'Sinfonia del Cuore']
    },
    authorsTr: ['Elif Aksoy', 'Mert Karadağ', 'Zeynep Duru', 'Deniz Arslan', 'Selma Güler'],
    authorsForeign: ['Claire Bennett', 'Lucas Moreau', 'Sofia Conti', 'Mateo Ruiz']
  },
  {
    mainCategory: 'kurgu',
    subGenre: 'Roman - Polisiye',
    emoji: '🕵️',
    agePool: [['10-15', '15-18', '18+'], ['15-18', '18+']],
    moodPool: [['gizemli', 'heyecanli'], ['gizemli', 'dusundurucu']],
    trAdjectives: ['Karanlık', 'Kayıp', 'Sisli', 'Üçüncü', 'Gizli', 'Sessiz', 'Son', 'Şifreli'],
    trNouns: ['Dosya', 'Tanık', 'Anahtar', 'İz', 'Saat', 'Vagon', 'Mühür', 'Komiser'],
    enAdjectives: ['Shadow', 'Hidden', 'Silent', 'Midnight', 'Broken', 'Cipher'],
    enNouns: ['Casefile', 'Witness', 'Alibi', 'Clue', 'Station', 'Archive'],
    otherTitles: {
      de: ['Der Nebel von Berlin', 'Die Letzte Spur', 'Das Verlorene Archiv'],
      fr: ['Le Dossier Invisible', 'L’Ombre du Quai', 'Le Témoin Silencieux'],
      ja: ['東京の消えた鍵', '霧の中の探偵', '深夜の暗号']
    },
    authorsTr: ['Murat Çetin', 'Ayşe Yalçın', 'Kaan Korkmaz', 'Hakan Tunç'],
    authorsForeign: ['Arthur Hayes', 'Henrik Lind', 'Naomi Sato', 'Marc Lefèvre']
  },
  {
    mainCategory: 'kurgu',
    subGenre: 'Roman - Gerilim',
    emoji: '⚡',
    agePool: [['15-18', '18+'], ['18+']],
    moodPool: [['heyecanli', 'gizemli'], ['heyecanli', 'dram']],
    trAdjectives: ['Soğuk', 'Derin', 'Dar', 'Ters', 'Buzlu', 'Kızıl', 'Gergin'],
    trNouns: ['Koridor', 'Sinyal', 'Geçit', 'Yankı', 'Gölge', 'Labirent', 'Kapı'],
    enAdjectives: ['Cold', 'Deep', 'Narrow', 'Frozen', 'Echoing', 'Locked'],
    enNouns: ['Corridor', 'Signal', 'Passage', 'Labyrinth', 'Shadow'],
    otherTitles: {
      de: ['Der Kalte Korridor', 'Das Echo im Turm'],
      ru: ['Тёмный Сигнал', 'Лабиринт Теней'],
      es: ['El Pasaje Oculto', 'Señal de Medianoche']
    },
    authorsTr: ['Tarık Demir', 'Buse Öztürk', 'Cemil Kaya'],
    authorsForeign: ['Rachel Stone', 'Jonas Weber', 'Viktor Orlov']
  },
  {
    mainCategory: 'kurgu',
    subGenre: 'Roman - Fantastik',
    emoji: '🐉',
    agePool: [['10-15', '15-18', '18+'], ['5-10', '10-15']],
    moodPool: [['masalsi', 'maceraci'], ['heyecanli', 'masalsi']],
    trAdjectives: ['Kristal', 'Gökkuşağı', 'Kadim', 'Zümrüt', 'Yıldızlı', 'Ejderha', 'Ay'],
    trNouns: ['Krallık', 'Asa', 'Kule', 'Orman', 'Geçit', 'Harita', 'Kehanet'],
    enAdjectives: ['Crystal', 'Emerald', 'Ancient', 'Starlit', 'Silver'],
    enNouns: ['Kingdom', 'Forest', 'Portal', 'Prophecy', 'Citadel'],
    otherTitles: {
      ja: ['星の王国と魔法の地図', '翡翠の森の守り人'],
      de: ['Der Kristallturm', 'Das Geheimnis des Waldes'],
      fr: ['Le Royaume d’Émeraude', 'La Carte des Étoiles']
    },
    authorsTr: ['Ada Yıldız', 'Emirhan Soylu', 'Defne Akın'],
    authorsForeign: ['Rowan Hale', 'Kenji Takahashi', 'Lina Frost']
  },
  {
    mainCategory: 'kurgu',
    subGenre: 'Roman - Bilim Kurgu',
    emoji: '🚀',
    agePool: [['10-15', '15-18', '18+'], ['15-18', '18+']],
    moodPool: [['dusundurucu', 'maceraci'], ['heyecanli', 'gizemli']],
    trAdjectives: ['Kuantum', 'Yörünge', 'Güneş', 'Siber', 'Galaktik', 'Zaman', 'Foton'],
    trNouns: ['İstasyon', 'Koloni', 'Yolcu', 'Frekans', 'Kapsül', 'Ufuk', 'Yıldız'],
    enAdjectives: ['Orbital', 'Quantum', 'Solar', 'Cyber', 'Nebula'],
    enNouns: ['Station', 'Voyager', 'Horizon', 'Chronicle', 'Beacon'],
    otherTitles: {
      ja: ['軌道ステーション2099', '星間航海の記録'],
      ru: ['Орбита Надежды', 'Горизонт Галактики'],
      de: ['Quantenhorizont', 'Die Sonnenkolonie']
    },
    authorsTr: ['Ozan Tekin', 'Melis Bilgin', 'Alp Yücel'],
    authorsForeign: ['Isaac Mercer', 'Sora Watanabe', 'Elena Volkov']
  },
  {
    mainCategory: 'kurgu',
    subGenre: 'Roman - Tarihi',
    emoji: '🏰',
    agePool: [['10-15', '15-18', '18+'], ['15-18', '18+']],
    moodPool: [['nostaljik', 'dram'], ['maceraci', 'ilham-verici']],
    trAdjectives: ['Anadolu', 'Boğaziçi', 'İpek', 'Eski', 'Güneşli', 'Kervan'],
    trNouns: ['Konağı', 'Yolu', 'Surları', 'Günlüğü', 'Mührü', 'Destanı'],
    enAdjectives: ['Silk', 'Imperial', 'Ancient', 'Mediterranean'],
    enNouns: ['Caravan', 'Chronicle', 'Citadel', 'Voyage'],
    otherTitles: {
      it: ['La Strada della Seta', 'Cronache di Firenze'],
      ar: ['رحلة طريق الحرير', 'سجلات الأندلس'],
      fr: ['Les Chroniques du Bosphore', 'Le Sceau d’Or']
    },
    authorsTr: ['Kemal Aydın', 'Nihal Başar', 'Orhan Polat'],
    authorsForeign: ['Marco Bellini', 'Tariq Al-Mansoor', 'Pierre Garnier']
  },
  {
    mainCategory: 'kurgu',
    subGenre: 'Roman - Psikolojik',
    emoji: '🪞',
    agePool: [['15-18', '18+'], ['18+']],
    moodPool: [['dusundurucu', 'duygusal'], ['huzurlu', 'nostaljik']],
    trAdjectives: ['İçsel', 'Sessiz', 'Kırılgan', 'Derin', 'Aynadaki', 'Düşünceli'],
    trNouns: ['Ayna', 'Yol', 'Denge', 'Hafıza', 'Sükûnet', 'Vicdan'],
    enAdjectives: ['Inner', 'Quiet', 'Fragile', 'Mirror'],
    enNouns: ['Reflection', 'Memory', 'Silence', 'Mind'],
    otherTitles: {
      ru: ['Зеркало Души', 'Тишина Памяти'],
      de: ['Der Innere Spiegel', 'Stille Gedanken'],
      fr: ['Le Miroir Intérieur', 'Les Chemins de l’Âme']
    },
    authorsTr: ['Ece Sarı', 'Bora Keskin', 'Ceren Yiğit'],
    authorsForeign: ['Clara Lindqvist', 'Dmitri Sokolov', 'Hannah Braun']
  },
  {
    mainCategory: 'kurgu',
    subGenre: 'Öykü (Hikâye)',
    emoji: '📖',
    agePool: [['5-10', '10-15'], ['10-15', '15-18', '18+']],
    moodPool: [['komik', 'huzurlu'], ['duygusal', 'nostaljik'], ['gizemli', 'dusundurucu']],
    trAdjectives: ['Pazar', 'Vapur', 'Küçük', 'Mahalle', 'Sıcak', 'Yağmur'],
    trNouns: ['Öyküleri', 'Notları', 'Masası', 'Hikâyesi', 'Sabahı', 'Durağı'],
    enAdjectives: ['Sunday', 'Harbor', 'Quiet', 'Warm'],
    enNouns: ['Stories', 'Sketches', 'Morning', 'Tales'],
    otherTitles: {
      es: ['Cuentos del Domingo', 'Historias del Puerto'],
      it: ['Racconti del Mattino', 'Storie di Quartiere'],
      ar: ['حكايات الصباح', 'قصص الميناء']
    },
    authorsTr: ['Sait Yıldırım', 'Gülcan Taş', 'Veli Koç'],
    authorsForeign: ['Alice Munro-Style Studio', 'Carlos Méndez', 'Nadia Haddad']
  },
  {
    mainCategory: 'kurgu',
    subGenre: 'Şiir',
    emoji: '🪶',
    agePool: [['10-15', '15-18', '18+'], ['15-18', '18+']],
    moodPool: [['duygusal', 'huzurlu'], ['ilham-verici', 'romantik']],
    trAdjectives: ['Mavi', 'Sabah', 'Yıldız', 'Gül', 'Deniz', 'Nefes'],
    trNouns: ['Dizeleri', 'Şiirleri', 'Rüzgârı', 'Sesi', 'İklimi'],
    enAdjectives: ['Blue', 'Morning', 'Starlight', 'Whispering'],
    enNouns: ['Verses', 'Poems', 'Breeze', 'Songs'],
    otherTitles: {
      fr: ['Les Vers du Matin', 'Chants d’Étoiles'],
      es: ['Versos de Mar', 'Poemas del Viento'],
      ar: ['أشعار الفجر', 'قصائد البحر']
    },
    authorsTr: ['Orhan Özdemir', 'Leyla Şen', 'Canan Uslu'],
    authorsForeign: ['Pablo Soler', 'Sophie Laurent', 'Layla Nassar']
  },
  {
    mainCategory: 'kurgu',
    subGenre: 'Masal ve Fabl',
    emoji: '🦊',
    agePool: [['0-5', '5-10'], ['5-10', '10-15']],
    moodPool: [['masalsi', 'komik'], ['masalsi', 'huzurlu']],
    trAdjectives: ['Altın', 'Minik', 'Gülümseyen', 'Uçan', 'Neşeli', 'Sevimli'],
    trNouns: ['Tilki', 'Bulut', 'Orman', 'Sincap', 'Kırlangıç', 'Masalı'],
    enAdjectives: ['Little', 'Smiling', 'Golden', 'Flying'],
    enNouns: ['Fox', 'Cloud', 'Squirrel', 'Fable'],
    otherTitles: {
      de: ['Der Kleine Fuchs', 'Die Fliegende Wolke'],
      fr: ['Le Petit Écureuil', 'Fables de la Forêt'],
      ja: ['小さなキツネの物語', '空飛ぶ雲']
    },
    authorsTr: ['Masalcı Dede', 'Elif Nehir', 'Pınar Çiçek'],
    authorsForeign: ['Grimm Studio', 'Marie Claire', 'Haruka Mori']
  },
  {
    mainCategory: 'kurgu',
    subGenre: 'Çizgi Roman ve Manga',
    emoji: '🎨',
    agePool: [['5-10', '10-15'], ['10-15', '15-18', '18+']],
    moodPool: [['heyecanli', 'komik'], ['maceraci', 'masalsi']],
    trAdjectives: ['Kaptan', 'Süper', 'Gölge', 'Yıldırım', 'Pixel', 'Akıncı'],
    trNouns: ['Takımı', 'Akademisi', 'Kahramanı', 'Serüveni', 'Çizgileri'],
    enAdjectives: ['Cyber', 'Thunder', 'Pixel', 'Star'],
    enNouns: ['Academy', 'Squad', 'Chronicles', 'Rangers'],
    otherTitles: {
      ja: ['星のアカデミー 第1巻', '雷のレンジャー', '未来都市マンガ'],
      fr: ['L’Académie des Étoiles', 'Bande Dessinée du Futur']
    },
    authorsTr: ['Çizer Berk', 'Stüdyo Kedi', 'Efe Karaman'],
    authorsForeign: ['Takeshi Oda', 'Leo Vance', 'Camille Roy']
  },
  {
    mainCategory: 'kurgu',
    subGenre: 'Tiyatro (Oyun)',
    emoji: '🎭',
    agePool: [['10-15', '15-18', '18+'], ['5-10', '10-15']],
    moodPool: [['komik', 'dram'], ['ilham-verici', 'dusundurucu']],
    trAdjectives: ['Perde', 'Sahne', 'Büyük', 'Komik', 'Tarihî', 'Kasaba'],
    trNouns: ['Oyunu', 'Kumpanyası', 'Diyaloğu', 'Tiyatrosu', 'Meydanı'],
    enAdjectives: ['Grand', 'Midnight', 'Village', 'Comic'],
    enNouns: ['Stage', 'Play', 'Theatre', 'Curtain'],
    otherTitles: {
      it: ['La Commedia del Borgo', 'Sipario d’Oro'],
      fr: ['Le Théâtre du Village', 'Comédie en Trois Actes']
    },
    authorsTr: ['Sahne Kalemi', 'Haldun Er', 'Tiyatro Kulübü'],
    authorsForeign: ['Carlo Rossi', 'Jean-Luc Martin', 'Emily Shaw']
  },
  {
    mainCategory: 'kurgu-disi',
    subGenre: 'Biyografi ve Otobiyografi',
    emoji: '👤',
    agePool: [['10-15', '15-18', '18+'], ['15-18', '18+']],
    moodPool: [['ilham-verici', 'nostaljik'], ['dusundurucu', 'duygusal']],
    trAdjectives: ['İlham Veren', 'Büyük', 'Öncü', 'Cesur', 'Bilge'],
    trNouns: ['Mucitler', 'Yazarlar', 'Bilim İnsanları', 'Sanatçılar', 'Kâşifler'],
    enAdjectives: ['Inspiring', 'Pioneering', 'Great'],
    enNouns: ['Inventors', 'Scientists', 'Artists', 'Explorers'],
    otherTitles: {
      de: ['Große Erfinder', 'Pioniere der Wissenschaft'],
      en: ['Lives of Great Minds']
    },
    authorsTr: ['Biyografi Masası', 'Prof. Selim Ak', 'Tarih ve Hayat'],
    authorsForeign: ['Dr. Eleanor Grant', 'Hans Richter', 'Martin Cole']
  },
  {
    mainCategory: 'kurgu-disi',
    subGenre: 'Anı (Hatırat)',
    emoji: '📓',
    agePool: [['15-18', '18+']],
    moodPool: [['nostaljik', 'duygusal'], ['huzurlu', 'ilham-verici']],
    trAdjectives: ['Eski', 'Unutulmaz', 'Taşra', 'Denizci', 'Şehir'],
    trNouns: ['Hatıraları', 'Günlükleri', 'Notları', 'Mektupları'],
    enAdjectives: ['Vintage', 'Unforgettable', 'Coastal'],
    enNouns: ['Memoirs', 'Diaries', 'Journals'],
    otherTitles: {
      fr: ['Mémoires d’un Voyageur', 'Carnets d’Été'],
      es: ['Memorias del Mar', 'Diarios de Juventud']
    },
    authorsTr: ['Nuri Erdem', 'Necla Aydın', 'Fikret Yılmaz'],
    authorsForeign: ['Paul Bernard', 'Isabel Vega']
  },
  {
    mainCategory: 'kurgu-disi',
    subGenre: 'Deneme',
    emoji: '☕',
    agePool: [['15-18', '18+']],
    moodPool: [['dusundurucu', 'huzurlu'], ['ilham-verici', 'nostaljik']],
    trAdjectives: ['Sakin', 'Sabah', 'Zaman', 'Kelime', 'Kahve'],
    trNouns: ['Denemeleri', 'Sohbetleri', 'Düşünceleri', 'Sayfaları'],
    enAdjectives: ['Quiet', 'Morning', 'Modern'],
    enNouns: ['Essays', 'Reflections', 'Notes'],
    otherTitles: {
      fr: ['Essais sur le Temps', 'Réflexions Calmes'],
      de: ['Gedanken am Morgen']
    },
    authorsTr: ['Sabri Çelik', 'Aylin Güneş', 'Deniz Er'],
    authorsForeign: ['Julian Barnes-Style Studio', 'Clara Becker']
  },
  {
    mainCategory: 'kurgu-disi',
    subGenre: 'Gezi Yazısı (Seyahatname)',
    emoji: '🧭',
    agePool: [['10-15', '15-18', '18+']],
    moodPool: [['maceraci', 'huzurlu'], ['nostaljik', 'ilham-verici']],
    trAdjectives: ['Ege', 'Karadeniz', 'Kapadokya', 'Akdeniz', 'Anadolu', 'Dünya'],
    trNouns: ['Seyahatnamesi', 'Yolculuğu', 'Rotaları', 'Kıyıları'],
    enAdjectives: ['Mediterranean', 'Alpine', 'Coastal', 'Nordic'],
    enNouns: ['Travelogue', 'Journeys', 'Routes'],
    otherTitles: {
      it: ['Viaggio in Italia', 'Rotte Mediterranee'],
      es: ['Viajes por Andalucía', 'Rutas del Mundo']
    },
    authorsTr: ['Gezgin Umut', 'Selin Yolcu', 'Kaan Seyyah'],
    authorsForeign: ['Marco Polo Studio', 'Olivia Bennett']
  },
  {
    mainCategory: 'kurgu-disi',
    subGenre: 'Tarih ve Araştırma-İnceleme',
    emoji: '🏺',
    agePool: [['10-15', '15-18', '18+']],
    moodPool: [['dusundurucu', 'ilham-verici'], ['nostaljik', 'gizemli']],
    trAdjectives: ['Kadim', 'Medeniyetler', 'Anadolu', 'Kültür', 'Bilim'],
    trNouns: ['Tarihi', 'Araştırmaları', 'İncelemesi', 'Arşivi'],
    enAdjectives: ['Ancient', 'Civilizations', 'Cultural'],
    enNouns: ['History', 'Archive', 'Studies'],
    otherTitles: {
      de: ['Kulturgeschichte', 'Alte Zivilisationen'],
      ar: ['تاريخ الحضارات', 'دراسات تاريخية']
    },
    authorsTr: ['Tarih Enstitüsü', 'Doç. Emre Kaya', 'Arşiv Editörlüğü'],
    authorsForeign: ['Prof. Henry Miller', 'Dr. Nadia Mansour']
  },
  {
    mainCategory: 'kurgu-disi',
    subGenre: 'Bilim ve Felsefe',
    emoji: '🔭',
    agePool: [['10-15', '15-18', '18+']],
    moodPool: [['dusundurucu', 'ilham-verici'], ['gizemli', 'huzurlu']],
    trAdjectives: ['Evren', 'Zihin', 'Doğa', 'Mantık', 'Işık', 'Atom'],
    trNouns: ['Felsefesi', 'Yasaları', 'Keşfi', 'Bilimi', 'Sorgusu'],
    enAdjectives: ['Cosmic', 'Quantum', 'Natural', 'Mind'],
    enNouns: ['Philosophy', 'Science', 'Inquiry'],
    otherTitles: {
      de: ['Naturphilosophie', 'Kosmos und Geist'],
      ja: ['宇宙と哲学の対話']
    },
    authorsTr: ['Bilim Akademisi', 'Dr. Sinan Öz', 'Felsefe Atölyesi'],
    authorsForeign: ['Dr. Carl Vance', 'Prof. Akiko Mori']
  },
  {
    mainCategory: 'kurgu-disi',
    subGenre: 'Kişisel Gelişim ve Psikoloji',
    emoji: '🌱',
    agePool: [['15-18', '18+']],
    moodPool: [['ilham-verici', 'huzurlu'], ['dusundurucu']],
    trAdjectives: ['Odaklanma', 'Sabah', 'Duygusal', 'Mutlu', 'Başarı', 'Özgüven'],
    trNouns: ['Alışkanlıkları', 'Rehberi', 'Dengesi', 'Sanatı', 'Yolu'],
    enAdjectives: ['Mindful', 'Daily', 'Resilient', 'Focused'],
    enNouns: ['Habits', 'Guide', 'Balance', 'Growth'],
    otherTitles: {
      de: ['Achtsamkeit im Alltag', 'Wege zur Ruhe'],
      es: ['Hábitos Saludables', 'Mente Serena']
    },
    authorsTr: ['Uzm. Psk. Ela Yılmaz', 'Gelişim Rehberi', 'Dr. Kerem Ak'],
    authorsForeign: ['Dr. Sarah Jenkins', 'Lukas Meyer']
  },
  {
    mainCategory: 'hedef-kitle',
    subGenre: 'Çocuk Kitapları',
    emoji: '🧸',
    agePool: [['0-5'], ['0-5', '5-10'], ['5-10']],
    moodPool: [['masalsi', 'komik'], ['huzurlu', 'maceraci']],
    trAdjectives: ['Renkli', 'Minik', 'Pofuduk', 'Neşeli', 'Sevimli', 'Yıldızlı'],
    trNouns: ['Tavşan', 'Balon', 'Ayıcık', 'Tren', 'Bahçe', 'Uyku Masalı', 'Oyun'],
    enAdjectives: ['Fluffy', 'Happy', 'Tiny', 'Rainbow'],
    enNouns: ['Bunny', 'Balloon', 'Train', 'Bedtime Story'],
    otherTitles: {
      de: ['Der Kleine Bär', 'Regenbogenzug'],
      fr: ['Le Petit Lapin', 'Le Train des Rêves'],
      ja: ['にじいろの電車', 'ふわふわウサギ']
    },
    authorsTr: ['Çocuk Kalbi Atölyesi', 'Masal Ablası', 'Öğretmen Ayşe'],
    authorsForeign: ['Emma Bright', 'Lukas Kinder', 'Yuki Tanaka']
  },
  {
    mainCategory: 'hedef-kitle',
    subGenre: 'Gençlik (Young Adult)',
    emoji: '🎒',
    agePool: [['10-15', '15-18'], ['15-18']],
    moodPool: [['maceraci', 'heyecanli'], ['romantik', 'ilham-verici'], ['komik', 'gizemli']],
    trAdjectives: ['Lise', 'Yaz', 'Kamp', 'Yıldız', 'Kayıp', 'Genç'],
    trNouns: ['Günlüğü', 'Ekibi', 'Macerası', 'Kulübü', 'Sırrı', 'Yarışı'],
    enAdjectives: ['Summer', 'Campus', 'Starlight', 'Secret'],
    enNouns: ['Club', 'Quest', 'Journal', 'Rivals'],
    otherTitles: {
      es: ['El Club del Verano', 'Aventura Juvenil'],
      fr: ['Le Journal du Lycée', 'L’Équipe des Étoiles']
    },
    authorsTr: ['Genç Kalemler', 'Ece Naz', 'Arda Şahin'],
    authorsForeign: ['Maya Lin', 'Noah Carter', 'Chloe Dupont']
  },
  {
    mainCategory: 'kurgu',
    subGenre: 'Mitoloji ve Efsane',
    emoji: '⚡',
    agePool: [['10-15', '15-18', '18+'], ['15-18', '18+']],
    moodPool: [['masalsi', 'maceraci'], ['ilham-verici', 'gizemli']],
    trAdjectives: ['Olimpos', 'Anadolu', 'Kuzey', 'Güneş', 'Kadim', 'Zümrüt'],
    trNouns: ['Efsaneleri', 'Destanı', 'Mitolojisi', 'Kahramanları', 'Sırları'],
    enAdjectives: ['Olympic', 'Nordic', 'Ancient', 'Mythic'],
    enNouns: ['Legends', 'Myths', 'Epics', 'Odyssey'],
    otherTitles: {
      ja: ['日本神話と伝説', '天の川の物語'],
      fr: ['Légendes de l’Olympe', 'Mythes Anciens']
    },
    authorsTr: ['Mitoloji Atölyesi', 'Prof. Selim Tunç', 'Deniz Er'],
    authorsForeign: ['Edith Archive', 'Kenji Takahashi', 'Lucas Moreau']
  },
  {
    mainCategory: 'kurgu-disi',
    subGenre: 'Ekonomi ve Girişimcilik',
    emoji: '📈',
    agePool: [['15-18', '18+'], ['18+']],
    moodPool: [['ilham-verici', 'dusundurucu']],
    trAdjectives: ['Akıllı', 'Sürdürülebilir', 'Yeni Nesil', 'Dijital', 'Stratejik'],
    trNouns: ['Girişimcilik', 'Ekonomi', 'Yatırım', 'Liderlik', 'Pazarlar'],
    enAdjectives: ['Modern', 'Smart', 'Global', 'Resilient'],
    enNouns: ['Ventures', 'Economics', 'Strategy', 'Capital'],
    otherTitles: {
      de: ['Moderne Wirtschaft', 'Gründerhandbuch'],
      fr: ['Économie Durable', 'Esprit d’Entreprise']
    },
    authorsTr: ['Prof. Kerem Aksoy', 'Ekonomi Masası', 'Selin Yılmaz'],
    authorsForeign: ['Prof. Malcolm Reid', 'Claire Bennett', 'Jonas Weber']
  },
  {
    mainCategory: 'kurgu-disi',
    subGenre: 'Sanat, Müzik ve Mimari',
    emoji: '🎨',
    agePool: [['10-15', '15-18', '18+'], ['15-18', '18+']],
    moodPool: [['ilham-verici', 'huzurlu'], ['nostaljik', 'duygusal']],
    trAdjectives: ['Işık', 'Ritim', 'Kubbe', 'Renk', 'Sessiz', 'Klasik'],
    trNouns: ['Mimarisi', 'Senfonisi', 'Sanatı', 'Atölyesi', 'Estetiği'],
    enAdjectives: ['Harmonic', 'Classical', 'Living', 'Golden'],
    enNouns: ['Architecture', 'Symphony', 'Aesthetics', 'Canvas'],
    otherTitles: {
      it: ['Arte di Firenze', 'Architettura e Luce'],
      fr: ['Histoire de l’Art', 'L’Harmonie Musicale']
    },
    authorsTr: ['Sanat Kurulu', 'Mimar Emre Han', 'Aylin Güneş'],
    authorsForeign: ['Prof. Lorenzo Bellini', 'Sophie Laurent']
  },
  {
    mainCategory: 'kurgu-disi',
    subGenre: 'Gastronomi ve Mutfak Kültürü',
    emoji: '🍽️',
    agePool: [['10-15', '15-18', '18+']],
    moodPool: [['huzurlu', 'komik'], ['nostaljik', 'ilham-verici']],
    trAdjectives: ['Anadolu', 'Ege', 'Zeytinyağlı', 'Taş Fırın', 'Baharat'],
    trNouns: ['Sofrası', 'Mutfağı', 'Lezzetleri', 'Reçeteleri', 'Kültürü'],
    enAdjectives: ['Mediterranean', 'Artisan', 'Spice', 'Heritage'],
    enNouns: ['Kitchen', 'Flavors', 'Bakery', 'Table'],
    otherTitles: {
      it: ['Cucina Mediterranea', 'Sapori d’Italia'],
      ja: ['和食の心と季節の味']
    },
    authorsTr: ['Şef Murat Çetin', 'Mutfak Kültürü', 'Zeynep Duru'],
    authorsForeign: ['Chef Julien Moreau', 'Sofia Conti']
  },
  {
    mainCategory: 'kurgu-disi',
    subGenre: 'Spor, Sağlık ve Yaşam',
    emoji: '🏃',
    agePool: [['10-15', '15-18', '18+']],
    moodPool: [['ilham-verici', 'huzurlu'], ['heyecanli']],
    trAdjectives: ['Dinç', 'Sabah', 'Dengeli', 'Maraton', 'Sağlıklı'],
    trNouns: ['Yaşam', 'Hareket', 'Nefes', 'Antrenman', 'Beslenme'],
    enAdjectives: ['Active', 'Daily', 'Vital', 'Peak'],
    enNouns: ['Longevity', 'Movement', 'Wellness', 'Balance'],
    otherTitles: {
      de: ['Gesundes Leben', 'Ausdauer und Kraft'],
      es: ['Vida Saludable', 'Energía Diaria']
    },
    authorsTr: ['Uzm. Dr. Deniz Arslan', 'Spor Akademisi', 'Alp Yücel'],
    authorsForeign: ['Dr. Clara Henderson', 'Marcus Reed']
  },
  {
    mainCategory: 'kurgu-disi',
    subGenre: 'Teknoloji ve Yazılım',
    emoji: '💻',
    agePool: [['10-15', '15-18', '18+'], ['15-18', '18+']],
    moodPool: [['dusundurucu', 'ilham-verici'], ['heyecanli']],
    trAdjectives: ['Modern', 'Temiz', 'Bulut', 'Algoritma', 'Veri'],
    trNouns: ['Mimarisi', 'Kodlama', 'Mühendisliği', 'Sistemleri', 'Güvenliği'],
    enAdjectives: ['Distributed', 'Clean', 'Neural', 'Cloud'],
    enNouns: ['Architecture', 'Systems', 'Algorithms', 'Engineering'],
    otherTitles: {
      ja: ['未来のソフトウェア設計', 'アルゴリズム入門'],
      de: ['Digitale Systeme', 'Moderne Software']
    },
    authorsTr: ['Mühendis Ozan Tekin', 'Kod Akademisi', 'Melis Bilgin'],
    authorsForeign: ['Dr. Alan Sterling', 'Sora Watanabe']
  },
  {
    mainCategory: 'kurgu-disi',
    subGenre: 'Doğa ve Hayvanlar Alemi',
    emoji: '🦌',
    agePool: [['10-15', '15-18', '18+']],
    moodPool: [['huzurlu', 'maceraci'], ['ilham-verici']],
    trAdjectives: ['Yaban', 'Anadolu', 'Mavi', 'Orman', 'Göçmen'],
    trNouns: ['Kuşları', 'Okyanusları', 'Ekosistemi', 'Dağları', 'Canlıları'],
    enAdjectives: ['Wild', 'Oceanic', 'Alpine', 'Living'],
    enNouns: ['Forests', 'Oceans', 'Wildlife', 'Ecosystems'],
    otherTitles: {
      de: ['Wunder der Natur', 'Lebendige Wälder'],
      fr: ['Merveilles des Océans', 'Faune Sauvage']
    },
    authorsTr: ['Doğa Gözlem Topluluğu', 'Defne Akın', 'Veli Koç'],
    authorsForeign: ['Dr. Peter Wohl', 'Olivia Bennett']
  }
];

const OTHER_LANGS: LanguageCode[] = ['de', 'fr', 'es', 'ru', 'ja', 'it', 'ar'];

function normalizePageLength(book: Book, index: number): Book {
  const minPages =
    book.duration === 'kisa'
      ? 36 + (index % 13)
      : book.duration === 'orta'
      ? 84 + (index % 35)
      : 176 + (index % 65);
  const pageCount = Math.max(book.pageCount, minPages);
  return {
    ...book,
    pageCount,
    estimatedMinutes: Math.round(pageCount * 1.45)
  };
}

function generateCatalog(): Book[] {
  const curated = [
    ...TURKISH_FILM_BOOKS,
    ...BOOK_ADAPTED_FILMS,
    ...CURATED_CLASSIC_BOOKS,
    ...CURATED_AI_BOOKS,
    ...CURATED_ADULT_18_BOOKS
  ].map((b, idx) => {
    const normalized = normalizePageLength(b, idx);
    return {
      ...normalized,
      ageGroups: stripUnderTenAges(normalized.ageGroups)
    };
  });

  // 0-5 yaş, 5-10 yaş, 5-10 YZ, dini kitaplar, eğitim kitapları, oyun/fıkra/bilmece, yabancı dünya eserleri ve genel katalog
  const books: Book[] = [
    ...KIDS_0_5_BOOKS,
    ...KIDS_5_10_BOOKS,
    ...KIDS_5_10_AI_BOOKS,
    ...RELIGIOUS_BOOKS,
    ...EDUCATION_BOOKS,
    ...FUN_AND_GAME_BOOKS,
    ...TECH_BOOKS,
    ...FOREIGN_WORLD_BOOKS,
    ...curated
  ];

  // Tam 1'den 34'e sıralı "Kayıp Rüzgâr" serisi (aralık / atlama olmadan)
  const kayipRuzgarDurations: DurationLength[] = ['kisa', 'orta', 'uzun'];
  const kayipRuzgarMoods = [
    ['duygusal', 'romantik'],
    ['nostaljik', 'duygusal'],
    ['huzurlu', 'romantik'],
    ['dram', 'duygusal']
  ] as const;
  for (let vol = 1; vol <= 34; vol++) {
    const dur = kayipRuzgarDurations[(vol - 1) % kayipRuzgarDurations.length];
    const pageCount =
      dur === 'kisa' ? 40 + ((vol * 3) % 14) : dur === 'orta' ? 84 + ((vol * 7) % 45) : 165 + ((vol * 11) % 78);
    const moods = [...kayipRuzgarMoods[(vol - 1) % kayipRuzgarMoods.length]];
    books.push({
      id: `series-kr-${String(vol).padStart(2, '0')}`,
      title: `Kayıp Rüzgâr (${vol}. Kitap)`,
      author: 'Mert Karadağ',
      mainCategory: 'kurgu',
      subGenre: 'Roman - Aşk',
      ageGroups: ['15-18', '18+'],
      isAdult18Plus: false,
      hasTurkishSlang: false,
      isForeignOrigin: false,
      isAiGenerated: false,
      language: 'tr',
      moods,
      duration: dur,
      pageCount,
      estimatedMinutes: Math.round(pageCount * 1.45),
      coverPalette: PALETTES[(vol + 1) % PALETTES.length],
      coverEmoji: '💖',
      synopsis: `Kayıp Rüzgâr serisinin ${vol}. kitabında derinleşen duygular, unutulmaz karşılaşmalar ve kalbe dokunan olay örgüsü anlatımla okurlarla buluşuyor.`,
      tags: ['Roman - Aşk', 'TR', 'Seri Kitap', `${vol}. Kitap`],
      rating: Number((4.5 + ((vol % 5) * 0.1)).toFixed(1))
    });
  }

  const targetCleanGenerated = 2100;
  const durations: DurationLength[] = ['kisa', 'orta', 'uzun'];

  interface DraftGeneratedBook {
    i: number;
    cycle: number;
    bp: (typeof BLUEPRINTS)[number];
    language: LanguageCode;
    isForeignOrigin: boolean;
    ageGroups: AgeGroup[];
    moods: MoodTag[];
    duration: DurationLength;
    baseTitle: string;
    baseKey: string;
    fallbackOtherTag: boolean;
  }

  const drafts: DraftGeneratedBook[] = [];
  const baseTotals = new Map<string, number>();

  for (let i = 0; i < targetCleanGenerated; i++) {
    const bp = BLUEPRINTS[i % BLUEPRINTS.length];
    const cycle = Math.floor(i / BLUEPRINTS.length);

    // Language distribution: ~60% Turkish (tr), ~20% English (en), ~20% Other languages
    const langSlot = i % 10;
    let language: LanguageCode = 'tr';
    if (langSlot === 6 || langSlot === 7) {
      language = 'en';
    } else if (langSlot === 8 || langSlot === 9) {
      language = OTHER_LANGS[(i + cycle) % OTHER_LANGS.length];
    }

    const isForeignOrigin = language !== 'tr' || (i % 5 === 0 && bp.mainCategory !== 'hedef-kitle');
    const ageGroups = stripUnderTenAges(bp.agePool[(i + cycle) % bp.agePool.length]);
    const moods = bp.moodPool[(i + cycle) % bp.moodPool.length];
    const duration = durations[(i + cycle) % durations.length];

    let baseTitle = '';
    let fallbackOtherTag = false;
    if (language === 'tr') {
      const adj = bp.trAdjectives[(i + cycle) % bp.trAdjectives.length];
      let nounIdx = (i * 3 + cycle) % bp.trNouns.length;
      if (adj === 'Kayıp' && bp.trNouns[nounIdx] === 'Rüzgâr') {
        nounIdx = (nounIdx + 1) % bp.trNouns.length;
      }
      const noun = bp.trNouns[nounIdx];
      baseTitle = `${adj} ${noun}`;
    } else if (language === 'en') {
      const adj = bp.enAdjectives[(i + cycle) % bp.enAdjectives.length];
      const noun = bp.enNouns[(i * 3 + cycle) % bp.enNouns.length];
      baseTitle = `${adj} ${noun}`;
    } else {
      const pool = bp.otherTitles[language];
      if (pool && pool.length > 0) {
        baseTitle = pool[(i + cycle) % pool.length];
      } else {
        const adj = bp.enAdjectives[(i + cycle) % bp.enAdjectives.length];
        const noun = bp.enNouns[(i * 3 + cycle) % bp.enNouns.length];
        baseTitle = `${adj} ${noun}`;
        fallbackOtherTag = true;
      }
    }

    const baseKey = `${language}::${baseTitle}`;
    baseTotals.set(baseKey, (baseTotals.get(baseKey) ?? 0) + 1);

    drafts.push({
      i,
      cycle,
      bp,
      language,
      isForeignOrigin,
      ageGroups,
      moods,
      duration,
      baseTitle,
      baseKey,
      fallbackOtherTag
    });
  }

  const baseSeq = new Map<string, number>();

  for (const draft of drafts) {
    const { i, cycle, bp, language, isForeignOrigin, ageGroups, moods, duration, baseTitle, baseKey, fallbackOtherTag } =
      draft;
    const totalSameBase = baseTotals.get(baseKey) ?? 1;
    const seq = (baseSeq.get(baseKey) ?? 0) + 1;
    baseSeq.set(baseKey, seq);

    let title = baseTitle;
    if (totalSameBase > 1) {
      if (language === 'tr') {
        title = `${baseTitle} (${seq}. Kitap)`;
      } else if (language === 'en') {
        title = `${baseTitle} Vol. ${seq}`;
      } else if (fallbackOtherTag) {
        title = `${baseTitle} [${language.toUpperCase()} #${seq}]`;
      } else {
        title = `${baseTitle} #${seq}`;
      }
    } else if (fallbackOtherTag) {
      title = `${baseTitle} [${language.toUpperCase()}]`;
    }

    const author =
      language === 'tr' && !isForeignOrigin
        ? bp.authorsTr[(i + cycle) % bp.authorsTr.length]
        : bp.authorsForeign[(i + cycle) % bp.authorsForeign.length];

    const hasTurkishSlang =
      language === 'tr' &&
      !ageGroups.includes('0-5') &&
      !ageGroups.includes('5-10') &&
      i % 9 === 0;

    const mainCategory: MainCategory =
      language !== 'tr' && i % 2 === 0 ? 'yabanci-kaynak' : bp.mainCategory;

    const pageCount =
      duration === 'kisa'
        ? 32 + (i % 17)
        : duration === 'orta'
        ? 75 + (i % 46)
        : 160 + (i % 101);
    const estimatedMinutes = Math.round(pageCount * 1.45);

    const synopsis =
      language === 'tr'
        ? `${bp.subGenre} türünde hazırlanmış, ${moods.join(', ')} atmosferine sahip özenle seçilmiş okuma ve sesli dinleme eseri.`
        : `A carefully curated ${bp.subGenre} title in ${language.toUpperCase()} available for both reading and multi-language audio narration.`;

    books.push({
      id: `cat-${String(i + 1).padStart(4, '0')}`,
      title,
      author,
      mainCategory,
      subGenre: bp.subGenre,
      ageGroups,
      isAdult18Plus: false,
      hasTurkishSlang,
      isForeignOrigin,
      isAiGenerated: false,
      language,
      moods,
      duration,
      pageCount,
      estimatedMinutes,
      coverPalette: PALETTES[(i + cycle) % PALETTES.length],
      coverEmoji: bp.emoji,
      synopsis,
      tags: [bp.subGenre, language.toUpperCase(), hasTurkishSlang ? 'Türk Argosu' : 'Aile Dostu'],
      rating: Number((4.3 + ((i + cycle) % 7) * 0.1).toFixed(1))
    });
  }

  return books.map((b) => {
    const pubInfo = assignPublisherForBook(b);
    return {
      ...b,
      ...pubInfo,
      coverImage: b.coverImage || (b.isOriginalBook ? ORIGINAL_COVER_MAP[b.id] : undefined)
    };
  });
}

export const ALL_BOOKS: Book[] = generateCatalog();

export function getBookById(id: string): Book | undefined {
  return ALL_BOOKS.find((b) => b.id === id);
}
