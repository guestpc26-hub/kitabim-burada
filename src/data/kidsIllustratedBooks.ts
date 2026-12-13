import {
  Book,
  BookIllustration,
  BookPage,
  IllustrationScene,
  InteractiveSoundItem,
  MoodTag,
  SubGenre
} from '../types/book';

const FARM_ANIMAL_ITEMS: InteractiveSoundItem[] = [
  { id: 'farm-cow', emoji: '🐄', label: 'İnek', soundType: 'farm-animal', soundEffectKey: 'cow', spokenText: 'İnek! Möö!' },
  { id: 'farm-sheep', emoji: '🐑', label: 'Koyun', soundType: 'farm-animal', soundEffectKey: 'sheep', spokenText: 'Koyun! Mee!' },
  { id: 'farm-rooster', emoji: '🐓', label: 'Horoz', soundType: 'farm-animal', soundEffectKey: 'rooster', spokenText: 'Horoz! Ü-ürü-üü!' },
  { id: 'farm-chick', emoji: '🐥', label: 'Civciv', soundType: 'farm-animal', soundEffectKey: 'chick', spokenText: 'Civciv! Cik cik cik!' },
  { id: 'farm-duck', emoji: '🦆', label: 'Ördek', soundType: 'farm-animal', soundEffectKey: 'duck', spokenText: 'Ördek! Vak vak!' },
  { id: 'farm-horse', emoji: '🐎', label: 'At', soundType: 'farm-animal', soundEffectKey: 'horse', spokenText: 'At! İihaha!' },
  { id: 'farm-dog', emoji: '🐶', label: 'Köpek', soundType: 'farm-animal', soundEffectKey: 'dog', spokenText: 'Köpek! Hav hav!' },
  { id: 'farm-cat', emoji: '🐱', label: 'Kedi', soundType: 'farm-animal', soundEffectKey: 'cat', spokenText: 'Kedi! Miyav!' },
  { id: 'farm-goat', emoji: '🐐', label: 'Keçi', soundType: 'farm-animal', soundEffectKey: 'goat', spokenText: 'Keçi! Meee!' },
  { id: 'farm-rabbit', emoji: '🐰', label: 'Tavşan', soundType: 'farm-animal', soundEffectKey: 'rabbit', spokenText: 'Sevimli tavşan zıplıyor!' }
];

const WILD_ANIMAL_ITEMS: InteractiveSoundItem[] = [
  { id: 'anim-lion', emoji: '🦁', label: 'Aslan', soundType: 'animal', soundEffectKey: 'lion', spokenText: 'Aslan kükrüyor! Roooar!' },
  { id: 'anim-elephant', emoji: '🐘', label: 'Fil', soundType: 'animal', soundEffectKey: 'elephant', spokenText: 'Fil hortumuyla ses çıkarıyor!' },
  { id: 'anim-monkey', emoji: '🐒', label: 'Maymun', soundType: 'animal', soundEffectKey: 'monkey', spokenText: 'Neşeli maymun! U-a-a!' },
  { id: 'anim-frog', emoji: '🐸', label: 'Kurbağa', soundType: 'animal', soundEffectKey: 'frog', spokenText: 'Kurbağa! Vrak vrak!' },
  { id: 'anim-owl', emoji: '🦉', label: 'Baykuş', soundType: 'animal', soundEffectKey: 'owl', spokenText: 'Bilge baykuş! Huu huu!' },
  { id: 'anim-bird', emoji: '🐦', label: 'Kuş', soundType: 'animal', soundEffectKey: 'bird', spokenText: 'Kuş cıvıldıyor! Cik cik!' },
  { id: 'anim-bee', emoji: '🐝', label: 'Arı', soundType: 'animal', soundEffectKey: 'bee', spokenText: 'Arı vızıldıyor! Vızzz!' },
  { id: 'anim-whale', emoji: '🐳', label: 'Balina', soundType: 'animal', soundEffectKey: 'whale', spokenText: 'Büyük mavi balina şarkı söylüyor!' },
  { id: 'anim-bear', emoji: '🐻', label: 'Ayı', soundType: 'animal', soundEffectKey: 'bear', spokenText: 'Sevimli boz ayı! Grrr!' },
  { id: 'anim-fox', emoji: '🦊', label: 'Tilki', soundType: 'animal', soundEffectKey: 'fox', spokenText: 'Ormanın hızlı tilkisi!' }
];

const VEHICLE_ITEMS: InteractiveSoundItem[] = [
  { id: 'veh-car', emoji: '🚗', label: 'Araba', soundType: 'vehicle', soundEffectKey: 'car', spokenText: 'Araba! Biip biip!' },
  { id: 'veh-moto', emoji: '🏍️', label: 'Motor', soundType: 'vehicle', soundEffectKey: 'motorcycle', spokenText: 'Motosiklet! Vıın vıın!' },
  { id: 'veh-truck', emoji: '🚚', label: 'Kamyon', soundType: 'vehicle', soundEffectKey: 'truck', spokenText: 'Büyük kamyon kornası! Düt düüt!' },
  { id: 'veh-train', emoji: '🚂', label: 'Dumanlı Tren', soundType: 'vehicle', soundEffectKey: 'train', spokenText: 'Dumanlı tren! Çuf çuf çuf!' },
  { id: 'veh-plane', emoji: '✈️', label: 'Uçak', soundType: 'vehicle', soundEffectKey: 'airplane', spokenText: 'Uçak gökyüzüne yükseliyor! Vuuu!' },
  { id: 'veh-ship', emoji: '🚢', label: 'Gemi', soundType: 'vehicle', soundEffectKey: 'ship', spokenText: 'Büyük gemi limandan ayrılıyor! Vuu!' },
  { id: 'veh-fire', emoji: '🚒', label: 'İtfaiye', soundType: 'vehicle', soundEffectKey: 'firetruck', spokenText: 'İtfaiye aracı! Nii-naa nii-naa!' },
  { id: 'veh-bike', emoji: '🚲', label: 'Bisiklet', soundType: 'vehicle', soundEffectKey: 'bicycle', spokenText: 'Bisiklet zili! Çın çın!' },
  { id: 'veh-heli', emoji: '🚁', label: 'Helikopter', soundType: 'vehicle', soundEffectKey: 'helicopter', spokenText: 'Helikopter pervanesi dönüyor!' },
  { id: 'veh-boat', emoji: '⛵', label: 'Yelkenli', soundType: 'vehicle', soundEffectKey: 'sailboat', spokenText: 'Yelkenli gemi rüzgârla süzülüyor!' }
];

const NATURE_ITEMS: InteractiveSoundItem[] = [
  { id: 'nat-rain', emoji: '🌧️', label: 'Yağmur', soundType: 'nature', soundEffectKey: 'rain', spokenText: 'Yağmur yağıyor! Şır şır şır!' },
  { id: 'nat-wind', emoji: '🌬️', label: 'Rüzgâr', soundType: 'nature', soundEffectKey: 'wind', spokenText: 'Rüzgâr esiyor! Vuuuu!' },
  { id: 'nat-thunder', emoji: '⛈️', label: 'Gök Gürültüsü', soundType: 'nature', soundEffectKey: 'thunder', spokenText: 'Gök gürültüsü gürlüyor! Güm!' },
  { id: 'nat-ocean', emoji: '🌊', label: 'Deniz Dalgası', soundType: 'nature', soundEffectKey: 'ocean', spokenText: 'Deniz dalgaları kıyıya vuruyor!' },
  { id: 'nat-rainbow', emoji: '🌈', label: 'Gökkuşağı', soundType: 'nature', soundEffectKey: 'rainbow', spokenText: 'Yağmur sonrası yedi renkli gökkuşağı açtı!' },
  { id: 'nat-snow', emoji: '❄️', label: 'Kar Yağışı', soundType: 'nature', soundEffectKey: 'snow', spokenText: 'Kar taneleri sessizce süzülüyor!' },
  { id: 'nat-waterfall', emoji: '💧', label: 'Şelale', soundType: 'nature', soundEffectKey: 'waterfall', spokenText: 'Şelale serin serin akıyor!' },
  { id: 'nat-sun', emoji: '☀️', label: 'Güneşli Sabah', soundType: 'nature', soundEffectKey: 'sun', spokenText: 'Güneş parlıyor, kuşlar cıvıldıyor!' },
  { id: 'nat-forest', emoji: '🌲', label: 'Orman Esintisi', soundType: 'nature', soundEffectKey: 'forest', spokenText: 'Ormanda yapraklar hışırdıyor ve kuşlar ötüyor!' },
  { id: 'nat-night', emoji: '🌙', label: 'Yıldızlı Gece', soundType: 'nature', soundEffectKey: 'night', spokenText: 'Yıldızlı sakin gece!' }
];

export const TURKISH_ALPHABET_ENTRIES: Array<{ letter: string; word: string; emoji: string }> = [
  { letter: 'A', word: 'Arı', emoji: '🐝' },
  { letter: 'B', word: 'Balık', emoji: '🐠' },
  { letter: 'C', word: 'Civciv', emoji: '🐥' },
  { letter: 'Ç', word: 'Çilek', emoji: '🍓' },
  { letter: 'D', word: 'Denizaltı', emoji: '🐳' },
  { letter: 'E', word: 'Elma', emoji: '🍎' },
  { letter: 'F', word: 'Fil', emoji: '🐘' },
  { letter: 'G', word: 'Gemi', emoji: '🚢' },
  { letter: 'Ğ', word: 'Ağaç (Yumuşak G)', emoji: '🌳' },
  { letter: 'H', word: 'Horoz', emoji: '🐓' },
  { letter: 'I', word: 'Irmak', emoji: '💧' },
  { letter: 'İ', word: 'İnek', emoji: '🐄' },
  { letter: 'J', word: 'Jip', emoji: '🚙' },
  { letter: 'K', word: 'Kedi', emoji: '🐱' },
  { letter: 'L', word: 'Limon', emoji: '🍋' },
  { letter: 'M', word: 'Maymun', emoji: '🐒' },
  { letter: 'N', word: 'Nar', emoji: '🌺' },
  { letter: 'O', word: 'Orman', emoji: '🌲' },
  { letter: 'Ö', word: 'Ördek', emoji: '🦆' },
  { letter: 'P', word: 'Papatya', emoji: '🌼' },
  { letter: 'R', word: 'Roket', emoji: '🚀' },
  { letter: 'S', word: 'Sincap', emoji: '🐿️' },
  { letter: 'Ş', word: 'Şemsiye', emoji: '☂️' },
  { letter: 'T', word: 'Tren', emoji: '🚂' },
  { letter: 'U', word: 'Uçak', emoji: '✈️' },
  { letter: 'Ü', word: 'Üzüm', emoji: '🍇' },
  { letter: 'V', word: 'Vapur', emoji: '⛵' },
  { letter: 'Y', word: 'Yıldız', emoji: '⭐' },
  { letter: 'Z', word: 'Zürafa', emoji: '🦒' }
];

const ALPHABET_ITEMS: InteractiveSoundItem[] = TURKISH_ALPHABET_ENTRIES.map((entry, idx) => ({
  id: `alpha-${idx + 1}`,
  emoji: entry.emoji,
  label: `${entry.letter} • ${entry.word}`,
  soundType: 'letter',
  soundEffectKey: `letter-${entry.letter}`,
  spokenText: `${entry.letter} harfi! ${entry.word}!`
}));

const NUMBER_NAMES_TR = [
  'Sıfır', 'Bir', 'İki', 'Üç', 'Dört', 'Beş', 'Altı', 'Yedi', 'Sekiz', 'Dokuz', 'On',
  'On Bir', 'On İki', 'On Üç', 'On Dört', 'On Beş', 'On Altı', 'On Yedi', 'On Sekiz', 'On Dokuz', 'Yirmi',
  'Otuz', 'Kırk', 'Elli', 'Altmış', 'Yetmiş', 'Seksen', 'Doksan', 'Yüz', 'Bin'
];

const NUMBER_VALUES = [
  0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
  11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
  30, 40, 50, 60, 70, 80, 90, 100, 1000
];

const NUMBER_EMOJIS = ['0️⃣', '1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣', '🔟'];

const NUMBER_ITEMS: InteractiveSoundItem[] = NUMBER_VALUES.map((val, idx) => ({
  id: `num-${val}`,
  emoji: NUMBER_EMOJIS[idx] || '🔢',
  label: `${val} (${NUMBER_NAMES_TR[idx]})`,
  soundType: 'number',
  soundEffectKey: `num-${val}`,
  spokenText: `${NUMBER_NAMES_TR[idx]}!`
}));

interface Kids05Seed {
  id: string;
  title: string;
  author: string;
  pageCount: number;
  emoji: string;
  secondaryEmoji: string;
  coverPalette: [string, string];
  illustrationPalette: [string, string, string];
  scenes: IllustrationScene[];
  moods: MoodTag[];
  captions: string[];
}

const SEEDS_0_5: Kids05Seed[] = [
  {
    id: 'kids05-01',
    title: 'Pamuk Kedinin Renkli Günü',
    author: 'Deniz Masalcı',
    pageCount: 10,
    emoji: '🐱',
    secondaryEmoji: '🦋',
    coverPalette: ['#f472b6', '#fbbf24'],
    illustrationPalette: ['#bae6fd', '#fde68a', '#f472b6'],
    scenes: ['garden', 'meadow', 'butterfly', 'rainbow', 'forest', 'garden', 'meadow', 'rainbow', 'night-sky', 'night-sky'],
    moods: ['masalsi', 'huzurlu'],
    captions: [
      'Pamuk kedi sabah güneşine gülümseyerek uyandı.',
      'Bahçedeki sarı çiçeklerin arasında kelebeklerle tanıştı.',
      'Renkli kelebekler Pamuk kedinin etrafında dans etti.',
      'Gökyüzünde yedi renkli güzel bir gökkuşağı açtı.',
      'Yeşil ağaçların gölgesinde oyun oynadı.',
      'Kırmızı elmaları ve tatlı meyveleri saydı.',
      'Yumuşak çimenlerin üzerinde yuvarlandı.',
      'Bulutların arasından neşeli bir esinti geçti.',
      'Akşam olunca aya ve parlak yıldızlara baktı.',
      'Pamuk kedi tatlı düşlerle uykuya daldı.'
    ]
  },
  {
    id: 'kids05-02',
    title: 'Tavşan Pofuduk’un Orman Gezisi',
    author: 'Ece Aydın',
    pageCount: 10,
    emoji: '🐰',
    secondaryEmoji: '🌲',
    coverPalette: ['#10b981', '#84cc16'],
    illustrationPalette: ['#d9f99d', '#4ade80', '#16a34a'],
    scenes: ['forest', 'meadow', 'treehouse', 'butterfly', 'garden', 'campfire', 'forest', 'mountain', 'night-sky', 'forest'],
    moods: ['maceraci', 'huzurlu'],
    captions: [
      'Minik tavşan Pofuduk sabah ormanda gezintiye çıktı.',
      'Çayırdaki papatyaların kokusunu içine çekti.',
      'Yüksek ağacın dalındaki sevimli ağaç evi gördü.',
      'Mor kelebek ona yeni bir patika gösterdi.',
      'Havuç ve çilek dolu küçük bahçeye ulaştı.',
      'Arkadaşlarıyla neşeli piknik ateşinin etrafında buluştu.',
      'Sincap dostuyla ağaçların arasından zıpladı.',
      'Yeşil tepelerden uzak dağları seyretti.',
      'Gece yıldızları sayıp sevimli baykuşa el salladı.',
      'Sıcacık yuvasına mutlu bir şekilde döndü.'
    ]
  },
  {
    id: 'kids05-03',
    title: 'Minik Filin Gökkuşağı Macerası',
    author: 'Emre Kaya',
    pageCount: 9,
    emoji: '🐘',
    secondaryEmoji: '🌈',
    coverPalette: ['#38bdf8', '#a855f7'],
    illustrationPalette: ['#e0f2fe', '#a78bfa', '#f472b6'],
    scenes: ['rainbow', 'meadow', 'boat', 'ocean', 'rainbow', 'mountain', 'garden', 'rainbow', 'night-sky'],
    moods: ['masalsi', 'komik'],
    captions: [
      'Minik fil gökyüzünde dev bir gökkuşağı gördü.',
      'Çiçekli tarlada renkleri tek tek saydı.',
      'Dere kenarında küçük bir yelkenli tekne gördü.',
      'Sulara sevimli su damlaları sıçrattı.',
      'Bulutların üstündeki turuncu ışığı izledi.',
      'Tepelerin ardından güneşin gülümseyişini gördü.',
      'Bahçede bütün renklerle dolu sepetler topladı.',
      'Arkadaşlarıyla gökkuşağının altında buluştu.',
      'Ay ışığında tatlı bir ninninin sesini dinledi.'
    ]
  },
  {
    id: 'kids05-04',
    title: 'Mavi Denizaltı ve Neşeli Balıklar',
    author: 'Selin Yurt',
    pageCount: 10,
    emoji: '🐳',
    secondaryEmoji: '🐠',
    coverPalette: ['#0284c7', '#2dd4bf'],
    illustrationPalette: ['#bae6fd', '#38bdf8', '#0369a1'],
    scenes: ['ocean', 'boat', 'ocean', 'lighthouse', 'ocean', 'boat', 'ocean', 'rainbow', 'lighthouse', 'night-sky'],
    moods: ['heyecanli', 'masalsi'],
    captions: [
      'Mavi denizaltı dalgaların arasından yola çıktı.',
      'Üstte beyaz yelkenli gemiler usulca süzüldü.',
      'Rengârenk küçük balıklar el salladı.',
      'Kıyıdaki yüksek deniz feneri ışığını yaktı.',
      'Denizyıldızları ve kabuklar parladı.',
      'Yunuslar neşeyle sudan zıpladı.',
      'Büyük mavi balina kocaman gülümsedi.',
      'Su damlalarının içinde küçük bir gökkuşağı oluştu.',
      'Fenerin güvenli ışığıyla limana döndüler.',
      'Ay ışığı denizin üzerinde gümüş bir yol çizdi.'
    ]
  },
  {
    id: 'kids05-05',
    title: 'Kırmızı Trenin Neşeli Yolculuğu',
    author: 'Kerem Şen',
    pageCount: 8,
    emoji: '🚂',
    secondaryEmoji: '🎈',
    coverPalette: ['#ef4444', '#f97316'],
    illustrationPalette: ['#fee2e2', '#fca5a5', '#ef4444'],
    scenes: ['train', 'meadow', 'mountain', 'farm', 'forest', 'rainbow', 'lighthouse', 'night-sky'],
    moods: ['heyecanli', 'komik'],
    captions: [
      'Kırmızı tren çuf çuf diyerek istasyondan ayrıldı.',
      'Sarı çiçekli tarlaların yanından neşeyle geçti.',
      'Yeşil dağların eteklerinden kıvrılarak ilerledi.',
      'Çiftlikteki inekler ve kuzular trene el salladı.',
      'Kocaman çam ormanının içinden geçti.',
      'Gökyüzündeki gökkuşağının altından yol aldı.',
      'Deniz kıyısındaki feneri selamladı.',
      'Yıldızlı gecede son istasyonda dinlenmeye geçti.'
    ]
  },
  {
    id: 'kids05-06',
    title: 'Yıldızlı Gece ve Uyku Bulutu',
    author: 'Nilüfer Öz',
    pageCount: 10,
    emoji: '🌙',
    secondaryEmoji: '⭐',
    coverPalette: ['#312e81', '#818cf8'],
    illustrationPalette: ['#1e1b4b', '#4f46e5', '#fde047'],
    scenes: ['night-sky', 'night-sky', 'campfire', 'treehouse', 'mountain', 'boat', 'ocean', 'forest', 'night-sky', 'night-sky'],
    moods: ['huzurlu', 'masalsi'],
    captions: [
      'Ay dede gökyüzünde yumuşacık parladı.',
      'Sarı yıldızlar birer ikişer göz kırptı.',
      'Kamp ateşi sıcak bir ışık yaydı.',
      'Ağaç evin camından sarı bir lamba göründü.',
      'Dağların ardı masmavi geceye büründü.',
      'Sakin göldeki sandal uyku bulutuyla yarıştı.',
      'Dalgalar ninni gibi fısıldadı.',
      'Ormandaki bütün kuşlar yuvasına yerleşti.',
      'Yumuşak bulut küçük kahramanımızı sardı.',
      'İyi geceler gökyüzü, iyi geceler yıldızlar.'
    ]
  },
  {
    id: 'kids05-07',
    title: 'Çiftlikteki Sevimli Dostlar',
    author: 'Mert Can',
    pageCount: 10,
    emoji: '🐥',
    secondaryEmoji: '🐄',
    coverPalette: ['#f59e0b', '#84cc16'],
    illustrationPalette: ['#fef3c7', '#fbbf24', '#65a30d'],
    scenes: ['farm', 'meadow', 'farm', 'garden', 'farm', 'butterfly', 'rainbow', 'farm', 'meadow', 'night-sky'],
    moods: ['komik', 'huzurlu'],
    captions: [
      'Horoz sabah güneşle birlikte çiftliği uyandırdı.',
      'Minik kuzular yeşil çayırda koşturdu.',
      'Kırmızı ahırın önünde neşeli tavuklar gezindi.',
      'Bahçedeki meyve ağaçları çiçek açtı.',
      'Sevimli buzağı ve ördek yavrusu oyun oynadı.',
      'Kelebekler sarı çiçeklere kondu.',
      'Yağmurun ardından parlak gökkuşağı çıktı.',
      'Akşamüstü herkes çiftlik evinin önünde toplandı.',
      'Çiçeklerin arasında son oyunlar oynandı.',
      'Çiftlikteki tüm dostlar tatlı uykuya daldı.'
    ]
  },
  {
    id: 'kids05-08',
    title: 'Küçük Roketin Ay Yolculuğu',
    author: 'Burak Yıldız',
    pageCount: 9,
    emoji: '🚀',
    secondaryEmoji: '🪐',
    coverPalette: ['#1d4ed8', '#7c3aed'],
    illustrationPalette: ['#0f172a', '#4338ca', '#38bdf8'],
    scenes: ['space', 'space', 'night-sky', 'space', 'robot-lab', 'space', 'space', 'rainbow', 'night-sky'],
    moods: ['maceraci', 'heyecanli'],
    captions: [
      'Küçük roket yıldızlara doğru kalkışa hazırlandı.',
      'Parlak gezegenlerin yanından uçarak geçti.',
      'Ay dede roketi neşeyle karşıladı.',
      'Uzay boşluğunda renkli kuyruklu yıldızlar belirdi.',
      'Uzay istasyonundaki sevimli robot el salladı.',
      'Halkalı gezegenin çevresinde tur attı.',
      'Mavi Dünya’ya uzaktan sevgiyle baktı.',
      'Gökkuşağı gibi parlayan meteor yağmurunu izledi.',
      'Yatağının üzerindeki pencereden aya gülümsedi.'
    ]
  },
  {
    id: 'kids05-09',
    title: 'Renkler ve Meyveler Bahçesi',
    author: 'Zeynep Duru',
    pageCount: 10,
    emoji: '🍓',
    secondaryEmoji: '🌻',
    coverPalette: ['#e11d48', '#f59e0b'],
    illustrationPalette: ['#ffe4e6', '#fb7185', '#f59e0b'],
    scenes: ['garden', 'meadow', 'butterfly', 'farm', 'rainbow', 'garden', 'forest', 'garden', 'meadow', 'rainbow'],
    moods: ['komik', 'masalsi'],
    captions: [
      'Kırmızı çilekler güneşli bahçede parladı.',
      'Sarı papatyalar rüzgârla sallandı.',
      'Mavi kelebek tatlı çiçekleri ziyaret etti.',
      'Turuncu havuçlar ve elmalar sepete doldu.',
      'Yeşil yaprakların üstünden gökkuşağı geçti.',
      'Mor üzümler güneşin altında olgunlaştı.',
      'Armut ve kiraz ağaçları gölge verdi.',
      'Arılar çiçeklerden bal topladı.',
      'Bütün meyveler piknik masasında buluştu.',
      'Renkli bahçede neşeli bir şenlik yapıldı.'
    ]
  },
  {
    id: 'kids05-10',
    title: 'Kelebeklerin Şenlik Dansı',
    author: 'Aylin Şahin',
    pageCount: 8,
    emoji: '🦋',
    secondaryEmoji: '🌸',
    coverPalette: ['#ec4899', '#8b5cf6'],
    illustrationPalette: ['#fdf4ff', '#f472b6', '#a855f7'],
    scenes: ['butterfly', 'garden', 'meadow', 'rainbow', 'forest', 'butterfly', 'garden', 'night-sky'],
    moods: ['masalsi', 'huzurlu'],
    captions: [
      'Pembe kelebek kanatlarını güneşe açtı.',
      'Renkli bahçede arkadaşlarını çağırdı.',
      'Çimenlerin üzerinde rüzgârla dans ettiler.',
      'Gökkuşağının tüm renklerini kanatlarına aldılar.',
      'Ormandaki dereden su içip şarkı söylediler.',
      'Onlarca kelebek gökyüzünde daire çizdi.',
      'Çiçeklerin üzerine konup dinlendiler.',
      'Gece olunca yıldızların altında uyudular.'
    ]
  }
];

function inferTimeOfDay(scene: IllustrationScene): BookIllustration['timeOfDay'] {
  if (scene === 'night-sky' || scene === 'space' || scene === 'campfire') return 'night';
  if (scene === 'lighthouse' || scene === 'rainbow') return 'sunset';
  if (scene === 'garden' || scene === 'farm' || scene === 'meadow') return 'morning';
  return 'day';
}

function pickInteractiveItemsFor05Book(bookId: string, pageIdx: number): InteractiveSoundItem[] | undefined {
  if (bookId === 'kids05-07') {
    // Çiftlikteki Sevimli Dostlar: sayfa başına 2 dokunmatik çiftlik hayvanı (10 sayfada tüm çiftlik hayvanları)
    const a = FARM_ANIMAL_ITEMS[(pageIdx * 2) % FARM_ANIMAL_ITEMS.length];
    const b = FARM_ANIMAL_ITEMS[(pageIdx * 2 + 1) % FARM_ANIMAL_ITEMS.length];
    return [a, b];
  }
  if (bookId === 'kids05-02' || bookId === 'kids05-11') {
    const a = WILD_ANIMAL_ITEMS[(pageIdx * 2) % WILD_ANIMAL_ITEMS.length];
    const b = WILD_ANIMAL_ITEMS[(pageIdx * 2 + 1) % WILD_ANIMAL_ITEMS.length];
    return [a, b];
  }
  if (bookId === 'kids05-05' || bookId === 'kids05-12') {
    const a = VEHICLE_ITEMS[(pageIdx * 2) % VEHICLE_ITEMS.length];
    const b = VEHICLE_ITEMS[(pageIdx * 2 + 1) % VEHICLE_ITEMS.length];
    return [a, b];
  }
  if (bookId === 'kids05-06' || bookId === 'kids05-13') {
    const a = NATURE_ITEMS[(pageIdx * 2) % NATURE_ITEMS.length];
    const b = NATURE_ITEMS[(pageIdx * 2 + 1) % NATURE_ITEMS.length];
    return [a, b];
  }
  if (bookId === 'kids05-14') {
    // 10 sayfada 29 Türkçe harfin tamamı (sayfa başına 3 harf, son sayfada 2 harf)
    const start = pageIdx * 3;
    return ALPHABET_ITEMS.slice(start, start + 3);
  }
  if (bookId === 'kids05-15') {
    // 0-10 arası sayılar
    return NUMBER_ITEMS.slice(pageIdx, pageIdx + 2);
  }
  if (bookId === 'kids05-01') {
    return [FARM_ANIMAL_ITEMS[7], WILD_ANIMAL_ITEMS[5]];
  }
  if (bookId === 'kids05-03') {
    return [WILD_ANIMAL_ITEMS[1], NATURE_ITEMS[4]];
  }
  if (bookId === 'kids05-04') {
    return [WILD_ANIMAL_ITEMS[7], VEHICLE_ITEMS[5]];
  }
  if (bookId === 'kids05-08') {
    return [VEHICLE_ITEMS[4], NATURE_ITEMS[9]];
  }
  return undefined;
}

const EXTRA_SEEDS_0_5: Kids05Seed[] = [
  {
    id: 'kids05-11',
    title: 'Vahşi ve Orman Hayvanları (Sesli)',
    author: 'Ece Aydın',
    pageCount: 10,
    emoji: '🦁',
    secondaryEmoji: '🐘',
    coverPalette: ['#ea580c', '#facc15'],
    illustrationPalette: ['#fef3c7', '#fb923c', '#16a34a'],
    scenes: ['forest', 'meadow', 'ocean', 'mountain', 'night-sky', 'forest', 'garden', 'ocean', 'forest', 'meadow'],
    moods: ['heyecanli', 'komik'],
    captions: [
      'Aslan, fil ve orman dostlarına dokunarak seslerini dinleyelim!',
      'Fil hortumuyla selam veriyor, maymunlar daldan dala zıplıyor.',
      'Derede kurbağa vrak vrak diye şarkı söylüyor.',
      'Bilge baykuş gece dalların arasında sesleniyor.',
      'Küçük arı çiçeklerin arasında vızıldıyor.',
      'Okyanusta büyük mavi balina su püskürtüyor.',
      'Boz ayı ve sevimli tilki ormanda geziniyor.',
      'Rengârenk kuşlar sabah şarkısı söylüyor.',
      'Bütün hayvanlar gökkuşağının altında buluşuyor.',
      'Doğadaki her ses ne kadar güzel!'
    ]
  },
  {
    id: 'kids05-12',
    title: 'Araçlar Dünyası: Araba, Motor, Kamyon, Tren, Uçak, Gemi',
    author: 'Kerem Şen',
    pageCount: 10,
    emoji: '🚚',
    secondaryEmoji: '✈️',
    coverPalette: ['#2563eb', '#ef4444'],
    illustrationPalette: ['#dbeafe', '#60a5fa', '#ef4444'],
    scenes: ['train', 'meadow', 'train', 'boat', 'space', 'ocean', 'lighthouse', 'farm', 'mountain', 'rainbow'],
    moods: ['heyecanli', 'maceraci'],
    captions: [
      'Araba ve motosiklet yolda ilerliyor!',
      'Büyük kamyon kornasını çalıyor!',
      'Dumanlı tren çuf çuf diyerek raylardan geçiyor!',
      'Yelkenli ve dev gemi dalgalarda süzülüyor!',
      'Uçak bulutların üstünde uçuyor!',
      'İtfaiye aracı sirenini çalarak yardıma koşuyor!',
      'Helikopter gökyüzünde dönüyor, bisiklet zil çalıyor!',
      'Limandaki fener gemilere yol gösteriyor!',
      'Tren dağ tünellerinden neşeyle geçiyor!',
      'Kara, deniz ve hava araçlarının hepsini tanıdık!'
    ]
  },
  {
    id: 'kids05-13',
    title: 'Doğa Olayları Sesli Kitabı (Yağmur, Rüzgâr, Gök Gürültüsü)',
    author: 'Nilüfer Öz',
    pageCount: 10,
    emoji: '⛈️',
    secondaryEmoji: '🌈',
    coverPalette: ['#0284c7', '#4f46e5'],
    illustrationPalette: ['#e0f2fe', '#38bdf8', '#6366f1'],
    scenes: ['ocean', 'rainbow', 'night-sky', 'mountain', 'forest', 'garden', 'meadow', 'campfire', 'lighthouse', 'rainbow'],
    moods: ['huzurlu', 'heyecanli'],
    captions: [
      'Yağmur damlaları toprağı besliyor!',
      'Serin rüzgâr yaprakları dans ettiriyor!',
      'Uzaklarda gök gürültüsü gürlüyor!',
      'Deniz dalgaları kıyıya vuruyor!',
      'Yağmurdan hemen sonra rengârenk gökkuşağı çıkıyor!',
      'Kışın bembeyaz kar taneleri yağıyor!',
      'Dağlardan şelale şırıl şırıl akıyor!',
      'Sabah güneşi her yeri ısıtıyor!',
      'Orman esintisiyle kuşlar şarkı söylüyor!',
      'Yıldızlı gece bütün doğayı dinlendiriyor!'
    ]
  },
  {
    id: 'kids05-14',
    title: 'Türkçe Alfabe Kitabı (A’dan Z’ye 29 Sesli Harf)',
    author: 'Elif Aksoy',
    pageCount: 10,
    emoji: '🔤',
    secondaryEmoji: '✏️',
    coverPalette: ['#db2777', '#7c3aed'],
    illustrationPalette: ['#fdf2f8', '#f472b6', '#a855f7'],
    scenes: ['garden', 'ocean', 'farm', 'forest', 'train', 'meadow', 'space', 'lighthouse', 'rainbow', 'night-sky'],
    moods: ['ilham-verici', 'komik'],
    captions: [
      'A, B, C harflerine dokun ve seslerini dinle!',
      'Ç, D, E harflerini birlikte söyleyelim!',
      'F, G, Ğ harflerini kelimelerle tanıyalım!',
      'H, I, İ harflerine dokunarak dinle!',
      'J, K, L harfleri seni bekliyor!',
      'M, N, O harflerini öğrenelim!',
      'Ö, P, R harfleriyle oyun oynayalım!',
      'S, Ş, T harflerini yüksek sesle dinle!',
      'U, Ü, V harfleri çok eğlenceli!',
      'Y ve Z harfleriyle 29 harfli alfabeyi tamamladık!'
    ]
  },
  {
    id: 'kids05-15',
    title: 'Sayılar Bahçesi (0’dan 10’a Sesli Sayılar)',
    author: 'Zeynep Duru',
    pageCount: 10,
    emoji: '🔢',
    secondaryEmoji: '🎈',
    coverPalette: ['#059669', '#0ea5e9'],
    illustrationPalette: ['#ecfeff', '#22d3ee', '#10b981'],
    scenes: ['meadow', 'farm', 'garden', 'butterfly', 'rainbow', 'train', 'ocean', 'space', 'forest', 'night-sky'],
    moods: ['komik', 'ilham-verici'],
    captions: [
      'Sıfır ve Bir sayılarıyla saymaya başlayalım!',
      'Bir ve İki elmayı sayalım!',
      'İki ve Üç sevimli ördek gölde yüzüyor!',
      'Üç ve Dört çiçek bahçede açtı!',
      'Dört ve Beş parmağımızı sayalım!',
      'Beş ve Altı yıldız parlıyor!',
      'Altı ve Yedi renkli kelebek uçuyor!',
      'Yedi ve Sekiz vagonlu tren geçiyor!',
      'Sekiz ve Dokuz balon göğe yükseliyor!',
      'Dokuz ve On ile parmaklarımızın hepsini saydık!'
    ]
  }
];

export const KIDS_0_5_BOOKS: Book[] = [...SEEDS_0_5, ...EXTRA_SEEDS_0_5].map((seed) => {
  const safeCount = Math.min(10, seed.pageCount);
  const pages: BookPage[] = Array.from({ length: safeCount }, (_, idx) => {
    const scene = seed.scenes[idx % seed.scenes.length];
    return {
      isImageOnly: true,
      content: '', // 0-5 yaş kitaplarında hikâye yazısı gösterilmez, sadece görsel ve ses kartları bulunur.
      audioCaption: seed.captions[idx % seed.captions.length],
      interactiveItems: pickInteractiveItemsFor05Book(seed.id, idx),
      illustration: {
        scene,
        palette: seed.illustrationPalette,
        accentEmoji: seed.emoji,
        secondaryEmoji: seed.secondaryEmoji,
        timeOfDay: inferTimeOfDay(scene),
        variant: idx + 1
      }
    };
  });

  return {
    id: seed.id,
    title: seed.title,
    author: seed.author,
    mainCategory: 'hedef-kitle',
    subGenre: 'Çocuk Kitapları',
    ageGroups: ['0-5'],
    isAdult18Plus: false,
    hasTurkishSlang: false,
    isForeignOrigin: false,
    isAiGenerated: false,
    isImageOnly: true,
    illustratedPageCount: pages.length,
    language: 'tr',
    moods: seed.moods,
    duration: 'kisa',
    pageCount: safeCount,
    estimatedMinutes: safeCount,
    coverPalette: seed.coverPalette,
    coverEmoji: seed.emoji,
    synopsis: `0-5 yaş minikler için yazısız, tam ekran renkli görseller ve dokununca ses çıkaran interaktif öğelerden oluşan ${safeCount} sayfalık okul öncesi kitap.`,
    tags: ['0-5 Yaş', 'Sadece Görsel', 'Sesli Dokun', `${safeCount} Sayfa`],
    rating: 4.9,
    importedPages: pages
  };
});

interface Kids510Seed {
  id: string;
  title: string;
  author: string;
  subGenre: SubGenre;
  pageCount: number; // max 50
  hero: string;
  companion: string;
  place: string;
  quest: string;
  emoji: string;
  secondaryEmoji: string;
  coverPalette: [string, string];
  illustrationPalette: [string, string, string];
  scenes: IllustrationScene[];
  moods: MoodTag[];
}

const SEEDS_5_10: Kids510Seed[] = [
  {
    id: 'kids510-01',
    title: 'Gizli Ağaç Evin Kaşifleri',
    author: 'Ece Aydın',
    subGenre: 'Çocuk Kitapları',
    pageCount: 36,
    hero: 'Defne',
    companion: 'Ege',
    place: 'Büyük Çınar Ormanı',
    quest: 'eski haritadaki kayıp kuş yuvasını korumak',
    emoji: '🌳',
    secondaryEmoji: '🦉',
    coverPalette: ['#059669', '#84cc16'],
    illustrationPalette: ['#dcfce7', '#4ade80', '#15803d'],
    scenes: ['treehouse', 'forest', 'meadow', 'butterfly', 'campfire', 'mountain'],
    moods: ['maceraci', 'heyecanli']
  },
  {
    id: 'kids510-02',
    title: 'Bilim Kâşifi Zeynep ve Küçük Teleskop',
    author: 'Prof. Alp Demir',
    subGenre: 'Çocuk Kitapları',
    pageCount: 42,
    hero: 'Zeynep',
    companion: 'Dedem Rasim',
    place: 'Yıldız Tepesi Gözlemevi',
    quest: 'gece gökyüzündeki yeni kuyruklu yıldızı gözlemlemek',
    emoji: '🔭',
    secondaryEmoji: '🌟',
    coverPalette: ['#1e3a8a', '#6366f1'],
    illustrationPalette: ['#0f172a', '#312e81', '#fde047'],
    scenes: ['night-sky', 'space', 'library', 'mountain', 'campfire', 'space'],
    moods: ['ilham-verici', 'dusundurucu']
  },
  {
    id: 'kids510-03',
    title: 'Konuşan Pusulanın Sırrı',
    author: 'Caner Yılmaz',
    subGenre: 'Masal ve Fabl',
    pageCount: 48,
    hero: 'Kaan',
    companion: 'Bilge Baykuş',
    place: 'Gümüş Vadi Köprüsü',
    quest: 'dört yönün kayıp iyilik taşlarını yerine ulaştırmak',
    emoji: '🧭',
    secondaryEmoji: '⛰️',
    coverPalette: ['#b45309', '#f59e0b'],
    illustrationPalette: ['#fef3c7', '#fbbf24', '#0ea5e9'],
    scenes: ['mountain', 'forest', 'castle', 'rainbow', 'meadow', 'night-sky'],
    moods: ['masalsi', 'maceraci']
  },
  {
    id: 'kids510-04',
    title: 'Bulut Gemisi Kaptanı Mert',
    author: 'Selin Yurt',
    subGenre: 'Çocuk Kitapları',
    pageCount: 50,
    hero: 'Mert',
    companion: 'Martı Fıstık',
    place: 'Mavi Liman ve Gök Adası',
    quest: 'gökkuşağı adalarına kitap sandıklarını ulaştırmak',
    emoji: '⛵',
    secondaryEmoji: '☁️',
    coverPalette: ['#0284c7', '#38bdf8'],
    illustrationPalette: ['#e0f2fe', '#38bdf8', '#f59e0b'],
    scenes: ['boat', 'ocean', 'lighthouse', 'rainbow', 'mountain', 'night-sky'],
    moods: ['maceraci', 'masalsi']
  },
  {
    id: 'kids510-05',
    title: 'Zaman Saati ve Eski Kütüphane',
    author: 'Elif Aksoy',
    subGenre: 'Çocuk Kitapları',
    pageCount: 40,
    hero: 'Ada',
    companion: 'Saatçi Halil Usta',
    place: 'Çınarlı Sokak Kütüphanesi',
    quest: 'durmuş olan dev duvar saatini yeniden çalıştırmak',
    emoji: '📚',
    secondaryEmoji: '🕰️',
    coverPalette: ['#7c2d12', '#f97316'],
    illustrationPalette: ['#fffbeb', '#f59e0b', '#78350f'],
    scenes: ['library', 'castle', 'garden', 'train', 'campfire', 'night-sky'],
    moods: ['gizemli', 'ilham-verici']
  },
  {
    id: 'kids510-06',
    title: 'Güneş Köyünün Çalışkan Arıları',
    author: 'Merve Güneş',
    subGenre: 'Masal ve Fabl',
    pageCount: 32,
    hero: 'Arı Vızvız',
    companion: 'Kelebek Lale',
    place: 'Bal Çiçeği Çayırı',
    quest: 'kuraklıkta susuz kalan bahçeye yağmur bulutunu çağırmak',
    emoji: '🐝',
    secondaryEmoji: '🌻',
    coverPalette: ['#d97706', '#eab308'],
    illustrationPalette: ['#fef9c3', '#facc15', '#22c55e'],
    scenes: ['meadow', 'garden', 'butterfly', 'rainbow', 'farm', 'forest'],
    moods: ['komik', 'huzurlu']
  },
  {
    id: 'kids510-07',
    title: 'Kayıp Uçurtmanın Peşinde',
    author: 'Tarık Demir',
    subGenre: 'Çocuk Kitapları',
    pageCount: 44,
    hero: 'Emir',
    companion: 'Kuzeni Mira',
    place: 'Rüzgâr Tepesi ve Kasaba Treni',
    quest: 'rüzgârla uçup giden yıldızlı uçurtmayı geri bulmak',
    emoji: '🪁',
    secondaryEmoji: '🚂',
    coverPalette: ['#db2777', '#fb7185'],
    illustrationPalette: ['#fce7f3', '#38bdf8', '#fb923c'],
    scenes: ['meadow', 'train', 'mountain', 'farm', 'rainbow', 'lighthouse'],
    moods: ['heyecanli', 'komik']
  },
  {
    id: 'kids510-08',
    title: 'Robot Dostum Bip-Bop Okulda',
    author: 'Kaan Korkmaz',
    subGenre: 'Çocuk Kitapları',
    pageCount: 50,
    hero: 'Bip-Bop',
    companion: 'Yusuf',
    place: 'Cumhuriyet İlkokulu Bilim Atölyesi',
    quest: 'bilim şenliğinde arkadaşlık ve temiz enerji projesi sunmak',
    emoji: '🤖',
    secondaryEmoji: '⚙️',
    coverPalette: ['#4f46e5', '#06b6d4'],
    illustrationPalette: ['#e0e7ff', '#38bdf8', '#6366f1'],
    scenes: ['robot-lab', 'library', 'space', 'garden', 'campfire', 'rainbow'],
    moods: ['komik', 'ilham-verici']
  },
  {
    id: 'kids510-09',
    title: 'Deniz Fenerindeki Gizemli Harita',
    author: 'Murat Çetin',
    subGenre: 'Çocuk Kitapları',
    pageCount: 38,
    hero: 'Deniz',
    companion: 'Kaptan İlyas',
    place: 'Turkuaz Koy Deniz Feneri',
    quest: 'kayıp deniz kaplumbağalarının güvenli kumsalını bulmak',
    emoji: '🗼',
    secondaryEmoji: '🐢',
    coverPalette: ['#0d9488', '#3b82f6'],
    illustrationPalette: ['#ccfbf1', '#0ea5e9', '#1d4ed8'],
    scenes: ['lighthouse', 'ocean', 'boat', 'campfire', 'night-sky', 'rainbow'],
    moods: ['gizemli', 'maceraci']
  },
  {
    id: 'kids510-10',
    title: 'Dört Mevsimin Sihirli Bahçesi',
    author: 'Ayşe Yalçın',
    subGenre: 'Masal ve Fabl',
    pageCount: 46,
    hero: 'Melisa',
    companion: 'Sincap Fındık',
    place: 'Renkli Mevsimler Parkı',
    quest: 'ilkbahar, yaz, sonbahar ve kışın uyumunu korumak',
    emoji: '🌸',
    secondaryEmoji: '🍂',
    coverPalette: ['#16a34a', '#ec4899'],
    illustrationPalette: ['#dcfce7', '#fbcfe8', '#f59e0b'],
    scenes: ['garden', 'butterfly', 'forest', 'mountain', 'rainbow', 'night-sky'],
    moods: ['masalsi', 'huzurlu']
  }
];

const KIDS_5_10_TIMES = [
  'Sabah güneşinin pencereye altın ışıklar düşürdüğü neşeli saatte',
  'Öğle vakti serin rüzgârın ağaç yapraklarını şarkı gibi hışırdattığı anda',
  'İkindiüstü gökyüzünde pamuk bulutların yavaşça süzüldüğü vakitte',
  'Akşamüzeri ufuk çizgisinin turuncu ve pembe renklere boyandığı saatlerde',
  'Yağmurdan hemen sonra taze toprak kokusunun her yanı sardığı dakikada',
  'Kuş seslerinin patikayı doldurduğu o aydınlık ve umutlu günde'
];

const KIDS_5_10_EVENTS = [
  'çantanın yan cebinden çıkarılan katlı haritada yeni bir işaret fark edildi',
  'yol üzerindeki eski taş tabelada bir sonraki durağı gösteren ipucu bulundu',
  'sevimli bir kirpi ve çalışkan karıncalar onlara en kısa kestirme yolu tarif etti',
  'rüzgârın savurduğu yaprakların arasından küçük bir ahşap anahtar çıktı',
  'su kenarında parlayan renkli çakıl taşları doğru yönü sırayla gösterdi',
  'gökyüzünde süzülen kırlangıçlar iki neşeli ıslıkla arkadaşlarını yardıma çağırdı',
  'defterin kenarına çizilmiş yıldız motifi önceki günkü bilmeceyi çözdü',
  'ağaç gövdesindeki küçük kovukta yıllar önce bırakılmış dostça bir not bulundu'
];

const KIDS_5_10_LESSONS = [
  'Birlikte çalışmanın, sabırla dinlemenin ve meraklı olmanın her kapıyı açtığını gördüler.',
  'Paylaşılan her bilginin ve söylenen her nazik sözün yolculuğu iki kat güzelleştirdiğini anladılar.',
  'Acele etmek yerine dikkatle gözlem yapmanın en karmaşık bilmeceleri bile çözdüğünü keşfettiler.',
  'Doğadaki her canlının ve her küçük arkadaşlığın kocaman bir hikâyenin parçası olduğunu hissettiler.',
  'Korkuların üzerine gülümseyerek yürüdüklerinde önlerinde yepyeni ufuklar açıldığını gördüler.',
  'Doğru soruları sormanın ve yardımlaşmanın dünyadaki en güçlü sihir olduğunu öğrendiler.'
];

const BASE_KIDS_5_10_BOOKS: Book[] = SEEDS_5_10.map((seed) => {
  const safeCount = Math.min(50, seed.pageCount);
  let illustratedCount = 0;

  const pages: BookPage[] = Array.from({ length: safeCount }, (_, idx) => {
    const num = idx + 1;
    // Spread illustrations across >= 12-16 pages cleanly (first, every 3rd page, and last)
    const hasIllustration = idx === 0 || idx === safeCount - 1 || idx % 3 === 0;
    const scene = seed.scenes[idx % seed.scenes.length];
    let illustration: BookIllustration | undefined;
    if (hasIllustration) {
      illustratedCount++;
      illustration = {
        scene,
        palette: seed.illustrationPalette,
        accentEmoji: seed.emoji,
        secondaryEmoji: seed.secondaryEmoji,
        timeOfDay: inferTimeOfDay(scene),
        variant: idx + 1,
        label: `Sayfa ${num} Sahne İllüstrasyonu`
      };
    }

    const timeText = KIDS_5_10_TIMES[idx % KIDS_5_10_TIMES.length];
    const eventText = KIDS_5_10_EVENTS[(idx * 3 + seed.title.length) % KIDS_5_10_EVENTS.length];
    const lessonText = KIDS_5_10_LESSONS[(idx * 5 + seed.hero.length) % KIDS_5_10_LESSONS.length];

    const paragraphs = [
      num === 1
        ? `${seed.title} — Sayfa 1/${safeCount}\n${seed.place} sınırlarında başlayan bu keyifli hikâyede ${seed.hero} ve ${seed.companion}, büyük hedeflerini gerçekleştirmek üzere yola çıktılar: ${seed.quest}.`
        : `${seed.title} — Sayfa ${num}/${safeCount}\n${timeText}, ${seed.hero} ile ${seed.companion} ${seed.place} boyunca ilerlerken maceralarının yeni bir sayfasını açtılar.`,
      `Yolculuğun ${num}. durağında ${eventText}. ${seed.companion}, merakla etrafına bakıp gülümsedi: "Bak ${seed.hero}, dikkatle incelediğimizde her ipucu bir sonrakini tamamlıyor! Şimdi hedefimize (${seed.quest}) bir adım daha yaklaştık."`,
      `${seed.hero}, defterine küçük notlar alıp doğadaki sesleri ve renkleri kaydetti. ${lessonText} Etrafta dolaşan temiz hava, kuş sesleri ve dostane sohbetler ikisine de büyük bir neşe veriyordu.`,
      num === safeCount
        ? `Ve nihayet ${safeCount}. sayfada ${seed.hero} ile ${seed.companion} başlangıçtaki hedeflerine başarıyla ulaştılar: ${seed.quest}! Öğrendikleri bütün güzel dersleri arkadaşlarıyla paylaşarak yeni serüvenlere hazırlandılar. [Hikâye Sonu]`
        : `Sayfa ${num} tatlı bir heyecanla sona ererken, bir sonraki sayfada (${num + 1}/${safeCount}) kahramanlarımızı yepyeni bir keşif bekliyordu.`
    ];

    return {
      title: `${seed.title} — Sayfa ${num}/${safeCount}`,
      chapterLabel: `${num}. Sayfa`,
      illustration,
      content: paragraphs.join('\n\n')
    };
  });

  return {
    id: seed.id,
    title: seed.title,
    author: seed.author,
    mainCategory: 'hedef-kitle',
    subGenre: seed.subGenre,
    ageGroups: ['5-10'],
    isAdult18Plus: false,
    hasTurkishSlang: false,
    isForeignOrigin: false,
    isAiGenerated: false,
    illustratedPageCount: illustratedCount,
    language: 'tr',
    moods: seed.moods,
    duration: 'kisa',
    pageCount: safeCount,
    estimatedMinutes: Math.round(safeCount * 1.1),
    coverPalette: seed.coverPalette,
    coverEmoji: seed.emoji,
    synopsis: `5-10 yaş grubu için ${safeCount} sayfalık, içinde ${illustratedCount} adet renkli sahne çizimi bulunan eğitici ve eğlenceli hikâye kitabı.`,
    tags: ['5-10 Yaş', `${safeCount} Sayfa`, `${illustratedCount} Görselli Sayfa`],
    rating: 4.9,
    importedPages: pages
  };
});

// 5-10 yaş için ek 5 sesli & dokunmatik öğretici kitap (Çiftlik/Vahşi Hayvanlar, Araçlar, Doğa, 29 Harf Alfabe, Sayılar)
function buildInteractive510Book(cfg: {
  id: string;
  title: string;
  author: string;
  emoji: string;
  secondaryEmoji: string;
  coverPalette: [string, string];
  illustrationPalette: [string, string, string];
  scenes: IllustrationScene[];
  items: InteractiveSoundItem[];
  pageCount: number;
  introNote: string;
  exactOnePerPage?: boolean;
}): Book {
  const safeCount = Math.min(50, cfg.pageCount);
  let illustratedCount = 0;

  const pages: BookPage[] = Array.from({ length: safeCount }, (_, idx) => {
    const num = idx + 1;
    const hasIllustration = cfg.exactOnePerPage || idx === 0 || idx === safeCount - 1 || idx % 2 === 0;
    const scene = cfg.scenes[idx % cfg.scenes.length];
    const itemA = cfg.items[idx % cfg.items.length];
    const itemB = cfg.items[(idx + 1) % cfg.items.length];
    const pageItems = cfg.exactOnePerPage ? [itemA] : [itemA, itemB];

    let illustration: BookIllustration | undefined;
    if (hasIllustration) {
      illustratedCount++;
      illustration = {
        scene,
        palette: cfg.illustrationPalette,
        accentEmoji: itemA.emoji,
        secondaryEmoji: itemB.emoji,
        timeOfDay: inferTimeOfDay(scene),
        variant: num,
        label: `${itemA.label} — Sayfa ${num}`
      };
    }

    const content = [
      `${cfg.title} — Sayfa ${num}/${safeCount}`,
      `${cfg.introNote} Bu sayfanın konusu: ${itemA.emoji} ${itemA.label}! Yukarıdaki veya aşağıdaki dokunmatik ses kartına dokunduğunuzda ${itemA.label} sesini ve okunuşunu hemen duyabilirsiniz.`,
      `${itemA.spokenText} Doğadaki ve dünyamızdaki bu güzel ayrıntıları öğrenirken, merak ettiğiniz her sesi tekrar tekrar dinleyebilir ve arkadaşlarınızla paylaşabilirsiniz.`,
      num === safeCount
        ? `Tebrikler! "${cfg.title}" kitabındaki bütün sesleri ve bilgileri başarıyla tamamladınız.`
        : `Bir sonraki sayfada (${num + 1}/${safeCount}) sizi ${itemB.emoji} ${itemB.label} bekliyor!`
    ].join('\n\n');

    return {
      title: `${itemA.emoji} ${itemA.label} — Sayfa ${num}`,
      chapterLabel: `Sayfa ${num}`,
      illustration,
      interactiveItems: pageItems,
      content
    };
  });

  return {
    id: cfg.id,
    title: cfg.title,
    author: cfg.author,
    mainCategory: 'hedef-kitle',
    subGenre: 'Çocuk Kitapları',
    ageGroups: ['5-10'],
    isAdult18Plus: false,
    hasTurkishSlang: false,
    isForeignOrigin: false,
    isAiGenerated: false,
    illustratedPageCount: illustratedCount,
    language: 'tr',
    moods: ['komik', 'ilham-verici'],
    duration: 'kisa',
    pageCount: safeCount,
    estimatedMinutes: Math.round(safeCount * 0.9),
    coverPalette: cfg.coverPalette,
    coverEmoji: cfg.emoji,
    synopsis: `5-10 yaş grubu için ${safeCount} sayfalık, ${illustratedCount} görselli ve dokununca gerçek ses çıkaran interaktif bilgi kitabı.`,
    tags: ['5-10 Yaş', 'Sesli Dokun', `${illustratedCount} Görsel`],
    rating: 4.9,
    importedPages: pages
  };
}

export const KIDS_5_10_BOOKS: Book[] = [
  ...BASE_KIDS_5_10_BOOKS,
  buildInteractive510Book({
    id: 'kids510-11',
    title: 'Çiftlik ve Doğa Hayvanları Sesli Kitabı',
    author: 'Deniz Masalcı',
    emoji: '🐄',
    secondaryEmoji: '🦁',
    coverPalette: ['#15803d', '#f59e0b'],
    illustrationPalette: ['#fef3c7', '#4ade80', '#166534'],
    scenes: ['farm', 'meadow', 'forest', 'ocean', 'mountain'],
    items: [...FARM_ANIMAL_ITEMS, ...WILD_ANIMAL_ITEMS],
    pageCount: 34,
    introNote: 'Çiftlikteki ve doğadaki bütün sevimli hayvanları yakından tanıyalım.'
  }),
  buildInteractive510Book({
    id: 'kids510-12',
    title: 'Araçlar Atlası: Araba, Motor, Kamyon, Tren, Uçak, Gemi',
    author: 'Kerem Şen',
    emoji: '🚂',
    secondaryEmoji: '✈️',
    coverPalette: ['#dc2626', '#2563eb'],
    illustrationPalette: ['#dbeafe', '#f87171', '#1d4ed8'],
    scenes: ['train', 'boat', 'space', 'lighthouse', 'meadow'],
    items: VEHICLE_ITEMS,
    pageCount: 36,
    introNote: 'Kara, demir yolu, deniz ve hava araçlarının nasıl çalıştığını sesleriyle öğrenelim.'
  }),
  buildInteractive510Book({
    id: 'kids510-13',
    title: 'Doğa Olaylarını Keşfediyorum (Sesli)',
    author: 'Nilüfer Öz',
    emoji: '⛈️',
    secondaryEmoji: '🌈',
    coverPalette: ['#0284c7', '#6366f1'],
    illustrationPalette: ['#e0f2fe', '#38bdf8', '#4338ca'],
    scenes: ['ocean', 'rainbow', 'mountain', 'forest', 'night-sky'],
    items: NATURE_ITEMS,
    pageCount: 32,
    introNote: 'Yağmur, rüzgâr, şimşek, dalga, kar ve gökkuşağı gibi doğa olaylarını sesleriyle keşfedelim.'
  }),
  buildInteractive510Book({
    id: 'kids510-14',
    title: '29 Harfli Büyük Türkçe Alfabe Kitabı',
    author: 'Elif Aksoy',
    emoji: '🔤',
    secondaryEmoji: '📖',
    coverPalette: ['#db2777', '#9333ea'],
    illustrationPalette: ['#fdf4ff', '#f472b6', '#7e22ce'],
    scenes: ['garden', 'meadow', 'forest', 'rainbow', 'library'],
    items: ALPHABET_ITEMS,
    pageCount: 29,
    exactOnePerPage: true,
    introNote: 'Türkçe alfabedeki 29 harfin her birini örnek kelimesi ve net seslendirmesiyle öğrenelim.'
  }),
  buildInteractive510Book({
    id: 'kids510-15',
    title: 'Sayılar ve Matematik Dünyası (0–1000)',
    author: 'Zeynep Duru',
    emoji: '🔢',
    secondaryEmoji: '⭐',
    coverPalette: ['#059669', '#06b6d4'],
    illustrationPalette: ['#ecfeff', '#34d399', '#0284c7'],
    scenes: ['meadow', 'space', 'train', 'library', 'rainbow'],
    items: NUMBER_ITEMS,
    pageCount: 30,
    exactOnePerPage: true,
    introNote: 'Sayıları eğlenerek öğrenelim; her sayıya dokunup yüksek sesle okunuşunu dinleyelim.'
  })
];

const AI_5_10_SEEDS: Kids510Seed[] = [
  {
    id: 'ai-kids-510-01',
    title: 'Yapay Zeka ile Yıldız Haritası Masalı',
    author: 'Kitabım YZ Çocuk Stüdyosu',
    subGenre: 'Masal ve Fabl',
    pageCount: 24,
    emoji: '🤖',
    secondaryEmoji: '🌟',
    coverPalette: ['#7c3aed', '#06b6d4'],
    illustrationPalette: ['#0f172a', '#6366f1', '#22d3ee'],
    scenes: ['space', 'night-sky', 'robot-lab', 'rainbow'],
    moods: ['masalsi', 'ilham-verici'],
    hero: 'Minik Kâşif Ece',
    companion: 'Neşeli Robot Riko',
    place: 'Gökyüzü Gözlemevi',
    quest: 'kayıp yıldız haritasının rengârenk parçalarını birleştirmek'
  },
  {
    id: 'ai-kids-510-02',
    title: 'Okul Bahçesinde Bilim Meraklıları (YZ Serüveni)',
    author: 'Kitabım YZ Çocuk Stüdyosu',
    subGenre: 'Bilim ve Felsefe',
    pageCount: 26,
    emoji: '🔬',
    secondaryEmoji: '🧪',
    coverPalette: ['#0284c7', '#10b981'],
    illustrationPalette: ['#e0f2fe', '#38bdf8', '#34d399'],
    scenes: ['robot-lab', 'garden', 'library', 'rainbow'],
    moods: ['ilham-verici', 'komik'],
    hero: 'Arda',
    companion: 'Konuşan Büyüteç Bilge',
    place: 'Bilim Atölyesi ve Bahçe',
    quest: 'çiçeklerin nasıl su içtiğini ve gökkuşağının nasıl oluştuğunu kanıtlamak'
  },
  {
    id: 'ai-kids-510-03',
    title: 'Gökkuşağı Şiirleri ve Bulut Kafiyeleri (YZ)',
    author: 'Kitabım YZ Çocuk Stüdyosu',
    subGenre: 'Şiir',
    pageCount: 22,
    emoji: '🪶',
    secondaryEmoji: '🌈',
    coverPalette: ['#ec4899', '#f59e0b'],
    illustrationPalette: ['#fdf2f8', '#f472b6', '#fbbf24'],
    scenes: ['rainbow', 'meadow', 'butterfly', 'night-sky'],
    moods: ['huzurlu', 'masalsi'],
    hero: 'Şair Kırlangıç',
    companion: 'Melodi Kelebeği',
    place: 'Bahar Tepesi',
    quest: 'her mevsimin en güzel neşeli dizelerini toplamak'
  },
  {
    id: 'ai-kids-510-04',
    title: 'Konuşan Tren İstasyonunun Gizemi (YZ Öykü)',
    author: 'Kitabım YZ Çocuk Stüdyosu',
    subGenre: 'Öykü (Hikâye)',
    pageCount: 28,
    emoji: '🚂',
    secondaryEmoji: '🧩',
    coverPalette: ['#d97706', '#dc2626'],
    illustrationPalette: ['#fef3c7', '#fb923c', '#b45309'],
    scenes: ['train', 'meadow', 'forest', 'lighthouse'],
    moods: ['maceraci', 'gizemli'],
    hero: 'Mira',
    companion: 'Lokomotif Puf',
    place: 'Yeşil Vadi Demiryolu',
    quest: 'kaybolan müzik kutusunu sahibine ulaştırmak'
  },
  {
    id: 'ai-kids-510-05',
    title: 'Süper Sincap ve Dostluk Takımı (YZ Çizgi Macera)',
    author: 'Kitabım YZ Çocuk Stüdyosu',
    subGenre: 'Çizgi Roman ve Manga',
    pageCount: 24,
    emoji: '🐿️',
    secondaryEmoji: '⚡',
    coverPalette: ['#ea580c', '#eab308'],
    illustrationPalette: ['#ffedd5', '#fb923c', '#16a34a'],
    scenes: ['forest', 'treehouse', 'meadow', 'farm'],
    moods: ['komik', 'heyecanli'],
    hero: 'Fındık',
    companion: 'Kirpi Pıtır',
    place: 'Çam Ağacı Köyü',
    quest: 'orman pikniği öncesi kayıp sepetleri ekipçe bulmak'
  },
  {
    id: 'ai-kids-510-06',
    title: 'Akıllı Dostum Robo-Pati ile Gezi (YZ Çocuk)',
    author: 'Kitabım YZ Çocuk Stüdyosu',
    subGenre: 'Çocuk Kitapları',
    pageCount: 25,
    emoji: '🐶',
    secondaryEmoji: '🤖',
    coverPalette: ['#0d9488', '#3b82f6'],
    illustrationPalette: ['#ccfbf1', '#2dd4bf', '#1d4ed8'],
    scenes: ['robot-lab', 'boat', 'garden', 'night-sky'],
    moods: ['komik', 'ilham-verici'],
    hero: 'Deniz',
    companion: 'Robo-Pati',
    place: 'Sahil Parkı ve Şehir Kütüphanesi',
    quest: 'şehirdeki tüm sokak hayvanlarına sıcak yuvalar tasarlamak'
  }
];

export const KIDS_5_10_AI_BOOKS: Book[] = AI_5_10_SEEDS.map((seed) => {
  const safeCount = Math.min(50, seed.pageCount);
  let illustratedCount = 0;

  const pages: BookPage[] = Array.from({ length: safeCount }, (_, idx) => {
    const num = idx + 1;
    const hasIllustration = idx === 0 || idx === safeCount - 1 || idx % 2 === 0;
    const scene = seed.scenes[idx % seed.scenes.length];
    let illustration: BookIllustration | undefined;
    if (hasIllustration) {
      illustratedCount++;
      illustration = {
        scene,
        palette: seed.illustrationPalette,
        accentEmoji: seed.emoji,
        secondaryEmoji: seed.secondaryEmoji,
        timeOfDay: inferTimeOfDay(scene),
        variant: idx + 1,
        label: `YZ Çocuk Sahne ${num}`
      };
    }

    const timeText = KIDS_5_10_TIMES[idx % KIDS_5_10_TIMES.length];
    const eventText = KIDS_5_10_EVENTS[(idx * 3 + seed.title.length) % KIDS_5_10_EVENTS.length];
    const lessonText = KIDS_5_10_LESSONS[(idx * 5 + seed.hero.length) % KIDS_5_10_LESSONS.length];

    const paragraphs = [
      num === 1
        ? `${seed.title} — Sayfa 1/${safeCount}\nYapay zekâ çocuk stüdyosunun güvenli hikâye atölyesinde ${seed.place} kapıları aralandı! ${seed.hero} ve ${seed.companion}, bugünkü amaçları için el ele verdiler: ${seed.quest}.`
        : `${seed.title} — Sayfa ${num}/${safeCount}\n${timeText}, ${seed.hero} ile ${seed.companion} ${seed.place} içinde adım adım ilerlerken harika bir yeni ayrıntı gördüler.`,
      `Durak ${num} sırasında ${eventText}. ${seed.companion} neşeyle seslendi: "Harikasın ${seed.hero}! Merak edip sorduğumuz her soru bizi hedefimize (${seed.quest}) bir adım daha yaklaştırıyor."`,
      `${lessonText} Bu sayfada öğrenilen her yeni kelime ve gözlem, küçük kâşiflerin hayal gücünü daha da parlattı.`,
      num === safeCount
        ? `Son sayfada (${safeCount}/${safeCount}) ${seed.hero} ve ${seed.companion} emeklerinin karşılığını gülümseyerek aldılar: ${seed.quest}! İyi kalpli ve meraklı olmanın verdiği mutlulukla yeni keşiflere doğru yola çıktılar. [Yapay Zeka Çocuk Eseri Sonu]`
        : `Sayfa ${num} neşeyle tamamlanırken, sonraki sayfada (${num + 1}/${safeCount}) yepyeni bir sürpriz onları bekliyordu.`
    ];

    return {
      title: `${seed.title} — Sayfa ${num}/${safeCount}`,
      chapterLabel: `YZ Bölüm ${num}`,
      illustration,
      content: paragraphs.join('\n\n')
    };
  });

  return {
    id: seed.id,
    title: seed.title,
    author: seed.author,
    mainCategory: 'yapay-zeka',
    subGenre: seed.subGenre,
    ageGroups: ['5-10', '10-15', '15-18', '18+'],
    isAdult18Plus: false,
    hasTurkishSlang: false,
    isForeignOrigin: false,
    isAiGenerated: true,
    illustratedPageCount: illustratedCount,
    language: 'tr',
    moods: seed.moods,
    duration: 'kisa',
    pageCount: safeCount,
    estimatedMinutes: Math.round(safeCount * 1.1),
    coverPalette: seed.coverPalette,
    coverEmoji: seed.emoji,
    synopsis: `5 yaş ve üzeri çocuklar için güvenli yapay zekâ atölyesinde üretilmiş, ${safeCount} sayfalık ve ${illustratedCount} görselli ${seed.subGenre} eseri.`,
    tags: ['Yapay Zeka', '5-10 Yaş Uygun', seed.subGenre, `${illustratedCount} Görsel`],
    rating: 4.9,
    importedPages: pages
  };
});
