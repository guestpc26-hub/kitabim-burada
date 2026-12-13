import { Book } from '../types/book';

const PALETTES: Array<[string, string]> = [
  ['#92400e', '#f59e0b'],
  ['#1e3a8a', '#3b82f6'],
  ['#4c1d95', '#a855f7'],
  ['#064e3b', '#10b981'],
  ['#881337', '#f43f5e'],
  ['#134e4a', '#14b8a6'],
  ['#312e81', '#6366f1'],
  ['#7c2d12', '#fb923c'],
  ['#374151', '#9ca3af'],
  ['#581c87', '#e879f9']
];

const pickPalette = (i: number): [string, string] => PALETTES[i % PALETTES.length];

interface ClassicSeed {
  title: string;
  author: string;
  subGenre: Book['subGenre'];
  mainCategory: Book['mainCategory'];
  ageGroups: Book['ageGroups'];
  moods: Book['moods'];
  duration: Book['duration'];
  language: Book['language'];
  isForeign: boolean;
  emoji: string;
  synopsis: string;
}

const CLASSIC_SEEDS: ClassicSeed[] = [
  {
    title: 'Kürk Mantolu Madonna',
    author: 'Sabahattin Ali',
    subGenre: 'Roman - Aşk',
    mainCategory: 'orijinal-klasik',
    ageGroups: ['15-18', '18+'],
    moods: ['duygusal', 'romantik', 'dram', 'nostaljik'],
    duration: 'orta',
    language: 'tr',
    isForeign: false,
    emoji: '🖼️',
    synopsis: 'Raif Efendi’nin Berlin’de bir resim sergisinde karşılaştığı Maria Puder ile yaşadığı unutulmaz ve hüzünlü ruh birliği.'
  },
  {
    title: 'Kuyucaklı Yusuf',
    author: 'Sabahattin Ali',
    subGenre: 'Roman - Tarihi',
    mainCategory: 'orijinal-klasik',
    ageGroups: ['15-18', '18+'],
    moods: ['dram', 'duygusal', 'nostaljik'],
    duration: 'uzun',
    language: 'tr',
    isForeign: false,
    emoji: '🌾',
    synopsis: 'Edremit’in sessiz sokaklarında büyüyen Yusuf’un haksızlıklara karşı duruşu ve Muazzez’e olan saf sevgisi.'
  },
  {
    title: 'Mai ve Siyah',
    author: 'Halit Ziya Uşaklıgil',
    subGenre: 'Roman - Psikolojik',
    mainCategory: 'orijinal-klasik',
    ageGroups: ['15-18', '18+'],
    moods: ['dusundurucu', 'dram', 'nostaljik'],
    duration: 'uzun',
    language: 'tr',
    isForeign: false,
    emoji: '🌌',
    synopsis: 'Genç şair Ahmet Cemil’in mavi gökyüzü altındaki parlak hayallerinden siyah bir gerçeğe savruluşu.'
  },
  {
    title: 'Eylül',
    author: 'Mehmet Rauf',
    subGenre: 'Roman - Psikolojik',
    mainCategory: 'orijinal-klasik',
    ageGroups: ['15-18', '18+'],
    moods: ['duygusal', 'romantik', 'huzurlu'],
    duration: 'orta',
    language: 'tr',
    isForeign: false,
    emoji: '🍁',
    synopsis: 'Türk edebiyatının ilk psikolojik romanı; Suad, Süreyya ve Necip arasındaki sessiz içsel fırtınalar.'
  },
  {
    title: 'Araba Sevdası',
    author: 'Recaizade Mahmud Ekrem',
    subGenre: 'Roman - Psikolojik',
    mainCategory: 'orijinal-klasik',
    ageGroups: ['15-18', '18+'],
    moods: ['komik', 'dusundurucu', 'nostaljik'],
    duration: 'orta',
    language: 'tr',
    isForeign: false,
    emoji: '🎩',
    synopsis: 'Bihruz Bey’in yanlış Batılılaşma sevdası ve Çamlıca tepelerindeki gülünç ama ibretlik macerası.'
  },
  {
    title: 'Saatleri Ayarlama Enstitüsü',
    author: 'Ahmet Hamdi Tanpınar',
    subGenre: 'Roman - Psikolojik',
    mainCategory: 'orijinal-klasik',
    ageGroups: ['15-18', '18+'],
    moods: ['komik', 'dusundurucu', 'nostaljik'],
    duration: 'uzun',
    language: 'tr',
    isForeign: false,
    emoji: '⏰',
    synopsis: 'Hayri İrdal’ın gözünden modernleşme sancılarımızı zarif bir ironiyle anlatan benzersiz başyapıt.'
  },
  {
    title: 'Suç ve Ceza',
    author: 'Fyodor Dostoyevski',
    subGenre: 'Roman - Psikolojik',
    mainCategory: 'orijinal-klasik',
    ageGroups: ['15-18', '18+'],
    moods: ['dusundurucu', 'dram', 'gizemli'],
    duration: 'uzun',
    language: 'tr',
    isForeign: true,
    emoji: '⚖️',
    synopsis: 'Raskolnikov’un vicdan azabı ve Sonya’nın merhameti ekseninde insan ruhunun en derin labirentleri.'
  },
  {
    title: 'Sefiller',
    author: 'Victor Hugo',
    subGenre: 'Roman - Tarihi',
    mainCategory: 'orijinal-klasik',
    ageGroups: ['10-15', '15-18', '18+'],
    moods: ['dram', 'ilham-verici', 'duygusal'],
    duration: 'uzun',
    language: 'tr',
    isForeign: true,
    emoji: '🥖',
    synopsis: 'Jean Valjean’ın bir somun ekmekten başlayan, adalet ve vicdanla örülü büyük insanlık destanı.'
  },
  {
    title: 'Küçük Prens',
    author: 'Antoine de Saint-Exupéry',
    subGenre: 'Masal ve Fabl',
    mainCategory: 'orijinal-klasik',
    ageGroups: ['5-10', '10-15', '15-18', '18+'],
    moods: ['masalsi', 'duygusal', 'dusundurucu', 'huzurlu'],
    duration: 'kisa',
    language: 'tr',
    isForeign: true,
    emoji: '🪐',
    synopsis: 'B-612 asteroidinden dünyaya gelen Küçük Prens’in tilki ve gülüyle öğrettiği ölümsüz sevgi dersleri.'
  },
  {
    title: '1984',
    author: 'George Orwell',
    subGenre: 'Roman - Bilim Kurgu',
    mainCategory: 'orijinal-klasik',
    ageGroups: ['15-18', '18+'],
    moods: ['dusundurucu', 'gizemli', 'heyecanli'],
    duration: 'uzun',
    language: 'tr',
    isForeign: true,
    emoji: '👁️',
    synopsis: 'Büyük Birader’in gözetimi altındaki Okyanusya’da Winston Smith’in hakikati koruma mücadelesi.'
  },
  {
    title: 'Hayvan Çiftliği',
    author: 'George Orwell',
    subGenre: 'Masal ve Fabl',
    mainCategory: 'orijinal-klasik',
    ageGroups: ['10-15', '15-18', '18+'],
    moods: ['dusundurucu', 'dram'],
    duration: 'kisa',
    language: 'tr',
    isForeign: true,
    emoji: '🐷',
    synopsis: 'İktidar ve eşitlik kavramlarını bir çiftlik alegorisi üzerinden sarsıcı biçimde sorgulayan klasik.'
  },
  {
    title: 'Dönüşüm',
    author: 'Franz Kafka',
    subGenre: 'Öykü (Hikâye)',
    mainCategory: 'orijinal-klasik',
    ageGroups: ['15-18', '18+'],
    moods: ['dusundurucu', 'dram', 'gizemli'],
    duration: 'kisa',
    language: 'tr',
    isForeign: true,
    emoji: '🪲',
    synopsis: 'Gregor Samsa’nın bir sabah kendini dev bir böceğe dönüşmüş bulmasıyla başlayan yabancılaşma öyküsü.'
  },
  {
    title: 'Gurur ve Önyargı',
    author: 'Jane Austen',
    subGenre: 'Roman - Aşk',
    mainCategory: 'orijinal-klasik',
    ageGroups: ['15-18', '18+'],
    moods: ['romantik', 'komik', 'huzurlu'],
    duration: 'uzun',
    language: 'tr',
    isForeign: true,
    emoji: '💌',
    synopsis: 'Elizabeth Bennet ve Bay Darcy arasındaki zekâ dolu atışmalar ve önyargıların aşkla eriyişi.'
  },
  {
    title: 'Sherlock Holmes: Kızıl Dosya',
    author: 'Arthur Conan Doyle',
    subGenre: 'Roman - Polisiye',
    mainCategory: 'orijinal-klasik',
    ageGroups: ['10-15', '15-18', '18+'],
    moods: ['gizemli', 'heyecanli', 'dusundurucu'],
    duration: 'orta',
    language: 'tr',
    isForeign: true,
    emoji: '🔍',
    synopsis: 'Baker Sokağı 221B’de Sherlock Holmes ile Dr. Watson’ın ilk kez bir araya gelip çözdüğü esrarengiz vaka.'
  },
  {
    title: 'Alice Harikalar Diyarında',
    author: 'Lewis Carroll',
    subGenre: 'Çocuk Kitapları',
    mainCategory: 'orijinal-klasik',
    ageGroups: ['0-5', '5-10', '10-15'],
    moods: ['masalsi', 'komik', 'maceraci'],
    duration: 'kisa',
    language: 'tr',
    isForeign: true,
    emoji: '🐇',
    synopsis: 'Beyaz Tavşan’ın peşinden tavşan deliğine düşen Alice’in büyülü ve şaşırtıcı serüveni.'
  },
  {
    title: 'Keloğlan ve Sihirli Değirmen',
    author: 'Türk Halk Masalları',
    subGenre: 'Masal ve Fabl',
    mainCategory: 'hedef-kitle',
    ageGroups: ['0-5', '5-10', '10-15'],
    moods: ['komik', 'masalsi', 'maceraci'],
    duration: 'kisa',
    language: 'tr',
    isForeign: false,
    emoji: '🧢',
    synopsis: 'Kıvrak zekâsı ve temiz kalbiyle zorlukların üstesinden gelen Keloğlan’ın neşeli Anadolu masalı.'
  },
  {
    title: 'Nasreddin Hoca Fıkraları Seçkisi',
    author: 'Anadolu Sözlü Geleneği',
    subGenre: 'Öykü (Hikâye)',
    mainCategory: 'orijinal-klasik',
    ageGroups: ['0-5', '5-10', '10-15', '15-18', '18+'],
    moods: ['komik', 'dusundurucu', 'huzurlu'],
    duration: 'kisa',
    language: 'tr',
    isForeign: false,
    emoji: '🫏',
    synopsis: 'Akşehir’den tüm dünyaya yayılan bilgelik ve mizah dolu ölümsüz Nasreddin Hoca hikâyeleri.'
  },
  {
    title: 'Dede Korkut Hikâyeleri',
    author: 'Anonim Oğuz Destanı',
    subGenre: 'Masal ve Fabl',
    mainCategory: 'orijinal-klasik',
    ageGroups: ['10-15', '15-18', '18+'],
    moods: ['maceraci', 'ilham-verici', 'nostaljik'],
    duration: 'orta',
    language: 'tr',
    isForeign: false,
    emoji: '🏹',
    synopsis: 'Boğaç Han, Bamsı Beyrek ve Tepegöz anlatılarıyla Türk kültürünün en köklü kahramanlık destanları.'
  },
  {
    title: 'Evliya Çelebi Seyahatnamesi (Seçmeler)',
    author: 'Evliya Çelebi',
    subGenre: 'Gezi Yazısı (Seyahatname)',
    mainCategory: 'kurgu-disi',
    ageGroups: ['10-15', '15-18', '18+'],
    moods: ['maceraci', 'nostaljik', 'dusundurucu'],
    duration: 'uzun',
    language: 'tr',
    isForeign: false,
    emoji: '🧭',
    synopsis: '"Seyahat ya Resulallah" diyerek 40 yıl boyunca üç kıtayı gezen büyük seyyahın gözlemleri.'
  },
  {
    title: 'Yunus Emre Divanı’ndan Seçmeler',
    author: 'Yunus Emre',
    subGenre: 'Şiir',
    mainCategory: 'orijinal-klasik',
    ageGroups: ['10-15', '15-18', '18+'],
    moods: ['huzurlu', 'ilham-verici', 'duygusal'],
    duration: 'kisa',
    language: 'tr',
    isForeign: false,
    emoji: '🕊️',
    synopsis: '"Sevelim, sevilelim" diyen gönül şairinin insan sevgisi ve hikmet dolu dizeleri.'
  },
  {
    title: 'Safahat’tan Seçme Şiirler',
    author: 'Mehmet Akif Ersoy',
    subGenre: 'Şiir',
    mainCategory: 'orijinal-klasik',
    ageGroups: ['10-15', '15-18', '18+'],
    moods: ['ilham-verici', 'duygusal', 'dram'],
    duration: 'orta',
    language: 'tr',
    isForeign: false,
    emoji: '📜',
    synopsis: 'İstiklal şairimizin toplum, ahlak ve umut üzerine yazdığı gür sesli manzumeleri.'
  },
  {
    title: 'Sokrates’in Savunması',
    author: 'Platon',
    subGenre: 'Bilim ve Felsefe',
    mainCategory: 'kurgu-disi',
    ageGroups: ['15-18', '18+'],
    moods: ['dusundurucu', 'ilham-verici'],
    duration: 'kisa',
    language: 'tr',
    isForeign: true,
    emoji: '🏛️',
    synopsis: 'Sorgulanmamış hayatın yaşanmaya değmeyeceğini savunan Sokrates’in tarihî mahkeme konuşması.'
  },
  {
    title: 'Savaş Sanatı',
    author: 'Sun Tzu',
    subGenre: 'Tarih ve Araştırma-İnceleme',
    mainCategory: 'kurgu-disi',
    ageGroups: ['15-18', '18+'],
    moods: ['dusundurucu', 'ilham-verici'],
    duration: 'kisa',
    language: 'tr',
    isForeign: true,
    emoji: '♟️',
    synopsis: 'Strateji, sabır ve öngörü üzerine binlerce yıldır okunan kadim doğu klasiği.'
  },
  {
    title: 'Atatürk’ün Hayatı ve Gençliğe Mesajı',
    author: 'Tarih Araştırma Kolektifi',
    subGenre: 'Biyografi ve Otobiyografi',
    mainCategory: 'kurgu-disi',
    ageGroups: ['10-15', '15-18', '18+'],
    moods: ['ilham-verici', 'nostaljik'],
    duration: 'orta',
    language: 'tr',
    isForeign: false,
    emoji: '🇹🇷',
    synopsis: 'Selanik’ten Cumhuriyet’in kuruluşuna uzanan büyük liderin yaşam öyküsü ve bilime verdiği değer.'
  },
  {
    title: 'Bir Bilim İnsanının Anıları: Aziz Sancar',
    author: 'Biyografi Editörlüğü',
    subGenre: 'Biyografi ve Otobiyografi',
    mainCategory: 'kurgu-disi',
    ageGroups: ['10-15', '15-18', '18+'],
    moods: ['ilham-verici', 'dusundurucu'],
    duration: 'orta',
    language: 'tr',
    isForeign: false,
    emoji: '🧬',
    synopsis: 'Mardin Savur’dan Nobel Kimya Ödülü’ne uzanan azim ve merak dolu bilimsel yolculuk.'
  },
  {
    title: 'Pinokyo',
    author: 'Carlo Collodi',
    subGenre: 'Çocuk Kitapları',
    mainCategory: 'hedef-kitle',
    ageGroups: ['0-5', '5-10'],
    moods: ['masalsi', 'maceraci', 'komik'],
    duration: 'kisa',
    language: 'tr',
    isForeign: true,
    emoji: '🤥',
    synopsis: 'Tahtadan oyulmuş yaramaz kukla Pinokyo’nun gerçek bir çocuk olma ve dürüstlüğü öğrenme serüveni.'
  },
  {
    title: 'Heidi',
    author: 'Johanna Spyri',
    subGenre: 'Çocuk Kitapları',
    mainCategory: 'hedef-kitle',
    ageGroups: ['5-10', '10-15'],
    moods: ['huzurlu', 'duygusal', 'masalsi'],
    duration: 'orta',
    language: 'tr',
    isForeign: true,
    emoji: '🏔️',
    synopsis: 'İsviçre Alpleri’nde dedesiyle yaşayan neşeli Heidi’nin doğa ve dostluk dolu hikâyesi.'
  },
  {
    title: 'La Fontaine Fablları',
    author: 'Jean de La Fontaine',
    subGenre: 'Masal ve Fabl',
    mainCategory: 'hedef-kitle',
    ageGroups: ['0-5', '5-10', '10-15'],
    moods: ['masalsi', 'komik', 'dusundurucu'],
    duration: 'kisa',
    language: 'tr',
    isForeign: true,
    emoji: '🦊',
    synopsis: 'Ağustos Böceği ile Karınca, Tilki ile Karga gibi hayvan kahramanların eğlenceli hayat dersleri.'
  },
  {
    title: 'Genç Werther’in Acıları',
    author: 'Johann Wolfgang von Goethe',
    subGenre: 'Roman - Aşk',
    mainCategory: 'yabanci-kaynak',
    ageGroups: ['15-18', '18+'],
    moods: ['duygusal', 'dram', 'romantik'],
    duration: 'orta',
    language: 'de',
    isForeign: true,
    emoji: '✉️',
    synopsis: 'Mektup roman türünün en zarif örneği; doğa, sanat ve karşılıksız bir sevdanın günlüğü.'
  },
  {
    title: 'Pride and Prejudice (English Original)',
    author: 'Jane Austen',
    subGenre: 'Yabancı Edebiyat',
    mainCategory: 'yabanci-kaynak',
    ageGroups: ['15-18', '18+'],
    moods: ['romantik', 'komik'],
    duration: 'uzun',
    language: 'en',
    isForeign: true,
    emoji: '🇬🇧',
    synopsis: 'The beloved English classic following Elizabeth Bennet as she navigates society, family, and love.'
  },
  {
    title: 'The Adventures of Sherlock Holmes',
    author: 'Arthur Conan Doyle',
    subGenre: 'Roman - Polisiye',
    mainCategory: 'yabanci-kaynak',
    ageGroups: ['10-15', '15-18', '18+'],
    moods: ['gizemli', 'heyecanli'],
    duration: 'orta',
    language: 'en',
    isForeign: true,
    emoji: '🕵️‍♂️',
    synopsis: 'Twelve classic detective mysteries solved by London’s sharpest mind.'
  },
  {
    title: 'Frankenstein',
    author: 'Mary Shelley',
    subGenre: 'Roman - Gerilim',
    mainCategory: 'yabanci-kaynak',
    ageGroups: ['15-18', '18+'],
    moods: ['gizemli', 'dram', 'dusundurucu'],
    duration: 'uzun',
    language: 'en',
    isForeign: true,
    emoji: '⚡',
    synopsis: 'Victor Frankenstein’s ambitious scientific experiment and its haunting moral consequences.'
  },
  {
    title: 'Le Petit Prince (Version Française)',
    author: 'Antoine de Saint-Exupéry',
    subGenre: 'Yabancı Edebiyat',
    mainCategory: 'yabanci-kaynak',
    ageGroups: ['5-10', '10-15', '15-18', '18+'],
    moods: ['masalsi', 'huzurlu', 'duygusal'],
    duration: 'kisa',
    language: 'fr',
    isForeign: true,
    emoji: '🌹',
    synopsis: 'On ne voit bien qu’avec le cœur. L’essentiel est invisible pour les yeux.'
  },
  {
    title: 'Don Quijote (Edición Española)',
    author: 'Miguel de Cervantes',
    subGenre: 'Yabancı Edebiyat',
    mainCategory: 'yabanci-kaynak',
    ageGroups: ['15-18', '18+'],
    moods: ['maceraci', 'komik', 'nostaljik'],
    duration: 'uzun',
    language: 'es',
    isForeign: true,
    emoji: '🛡️',
    synopsis: 'El ingenioso hidalgo Don Quijote de la Mancha y su fiel escudero Sancho Panza.'
  },
  {
    title: 'Преступление и наказание (Русская классика)',
    author: 'Фёдор Достоевский',
    subGenre: 'Yabancı Edebiyat',
    mainCategory: 'yabanci-kaynak',
    ageGroups: ['18+'],
    moods: ['dusundurucu', 'dram'],
    duration: 'uzun',
    language: 'ru',
    isForeign: true,
    emoji: '🕯️',
    synopsis: 'Великий психологический роман о совести, вине и духовном возрождении.'
  },
  {
    title: '桜の森の満開の下 (Japon Klasik Öykü)',
    author: 'Ango Sakaguchi',
    subGenre: 'Çizgi Roman ve Manga',
    mainCategory: 'yabanci-kaynak',
    ageGroups: ['15-18', '18+'],
    moods: ['gizemli', 'masalsi', 'dram'],
    duration: 'kisa',
    language: 'ja',
    isForeign: true,
    emoji: '🌸',
    synopsis: 'Under the blooming cherry blossoms, an atmospheric classic from Japanese literature.'
  },
  {
    title: 'La Divina Commedia (Selezione)',
    author: 'Dante Alighieri',
    subGenre: 'Şiir',
    mainCategory: 'yabanci-kaynak',
    ageGroups: ['15-18', '18+'],
    moods: ['dusundurucu', 'ilham-verici', 'gizemli'],
    duration: 'uzun',
    language: 'it',
    isForeign: true,
    emoji: '🔥',
    synopsis: 'Un viaggio allegorico attraverso i regni dell’anima e della speranza.'
  },
  {
    title: 'كليلة ودمنة (Kelile ve Dimne Seçkisi)',
    author: 'İbnü’l-Mukaffa',
    subGenre: 'Masal ve Fabl',
    mainCategory: 'yabanci-kaynak',
    ageGroups: ['10-15', '15-18', '18+'],
    moods: ['dusundurucu', 'masalsi'],
    duration: 'orta',
    language: 'ar',
    isForeign: true,
    emoji: '🦁',
    synopsis: 'Bilgelik ve yönetim sanatı üzerine yazılmış doğu edebiyatının ölümsüz fabl hazinesi.'
  },
  {
    title: 'Bir Varmış Bir Yokmuş: Gökyüzü Balonu',
    author: 'Tiyatro Atölyesi',
    subGenre: 'Tiyatro (Oyun)',
    mainCategory: 'kurgu',
    ageGroups: ['5-10', '10-15'],
    moods: ['komik', 'masalsi', 'maceraci'],
    duration: 'kisa',
    language: 'tr',
    isForeign: false,
    emoji: '🎭',
    synopsis: 'Sahne diyaloglarıyla yazılmış, küçük bir kasabada bulutların peşine düşen çocukların iki perdelik tiyatro oyunu.'
  },
  {
    title: 'Cimri (Tiyatro Uyarlaması)',
    author: 'Molière',
    subGenre: 'Tiyatro (Oyun)',
    mainCategory: 'kurgu',
    ageGroups: ['10-15', '15-18', '18+'],
    moods: ['komik', 'dusundurucu'],
    duration: 'orta',
    language: 'tr',
    isForeign: true,
    emoji: '💰',
    synopsis: 'Harpagon’un altın kutusu uğruna düştüğü komik durumları sergileyen klasik sahne eseri.'
  },
  {
    title: 'Bilinçli Farkındalık ve İç Huzur Rehberi',
    author: 'Psikoloji Stüdyosu',
    subGenre: 'Kişisel Gelişim ve Psikoloji',
    mainCategory: 'kurgu-disi',
    ageGroups: ['15-18', '18+'],
    moods: ['huzurlu', 'ilham-verici', 'dusundurucu'],
    duration: 'orta',
    language: 'tr',
    isForeign: false,
    emoji: '🧘',
    synopsis: 'Stres yönetimi, odaklanma ve günlük duygusal denge için uygulamalı psikoloji teknikleri.'
  },
  {
    title: 'İstanbul’un Gizli Sokaklarında Bir Gün',
    author: 'Deneme Kolektifi',
    subGenre: 'Deneme',
    mainCategory: 'kurgu-disi',
    ageGroups: ['15-18', '18+'],
    moods: ['huzurlu', 'nostaljik', 'dusundurucu'],
    duration: 'kisa',
    language: 'tr',
    isForeign: false,
    emoji: '☕',
    synopsis: 'Karaköy’den Kuzguncuk’a vapur sesleri eşliğinde şehir, zaman ve insan üzerine samimi denemeler.'
  },
  {
    title: 'Eski Bir Öğretmenin Hatıra Defteri',
    author: 'Anı Arşivi',
    subGenre: 'Anı (Hatırat)',
    mainCategory: 'kurgu-disi',
    ageGroups: ['15-18', '18+'],
    moods: ['duygusal', 'nostaljik', 'ilham-verici'],
    duration: 'orta',
    language: 'tr',
    isForeign: false,
    emoji: '📓',
    synopsis: 'Anadolu’nun dört bir yanında geçen otuz yıllık öğretmenlik mesleğinin dokunaklı anıları.'
  }
];

export const CURATED_CLASSIC_BOOKS: Book[] = CLASSIC_SEEDS.map((seed, idx) => ({
  id: `classic-${String(idx + 1).padStart(3, '0')}`,
  title: seed.title,
  author: seed.author,
  mainCategory: seed.mainCategory,
  subGenre: seed.subGenre,
  ageGroups: seed.ageGroups,
  isAdult18Plus: false,
  hasTurkishSlang: false,
  isForeignOrigin: seed.isForeign,
  isAiGenerated: false,
  isOriginalBook: true,
  language: seed.language,
  moods: seed.moods,
  duration: seed.duration,
  pageCount: seed.duration === 'kisa' ? 10 : seed.duration === 'orta' ? 14 : 18,
  estimatedMinutes: seed.duration === 'kisa' ? 12 : seed.duration === 'orta' ? 30 : 50,
  coverPalette: pickPalette(idx),
  coverEmoji: seed.emoji,
  synopsis: seed.synopsis,
  tags: ['Orijinal Kitap', seed.subGenre, seed.isForeign ? 'Dünya Edebiyatı' : 'Türk Edebiyatı', 'Klasik'],
  rating: 4.8
}));

const AI_TOPICS: Array<{
  title: string;
  subGenre: Book['subGenre'];
  ageGroups: Book['ageGroups'];
  moods: Book['moods'];
  duration: Book['duration'];
  lang: Book['language'];
  emoji: string;
  synopsis: string;
}> = [
  {
    title: 'Yapay Zekâ ile Konuşan Son Kütüphaneci',
    subGenre: 'Yapay Zeka Eseri',
    ageGroups: ['15-18', '18+'],
    moods: ['dusundurucu', 'gizemli', 'huzurlu'],
    duration: 'orta',
    lang: 'tr',
    emoji: '🤖',
    synopsis: '2094 yılında kâğıt kitapların unutulduğu bir şehirde, yapay zekâ arşiviyle insan hafızasını korumaya çalışan bir kütüphanecinin öyküsü.'
  },
  {
    title: 'Nöral Bahçenin Masalları (0-5 Yaş İçin YZ Masalları)',
    subGenre: 'Masal ve Fabl',
    ageGroups: ['0-5', '5-10'],
    moods: ['masalsi', 'huzurlu', 'komik'],
    duration: 'kisa',
    lang: 'tr',
    emoji: '🌈',
    synopsis: 'Uyku öncesi dinlemek için yapay zekâ tarafından sevgi, paylaşım ve merak temalarıyla yazılmış yumuşacık masallar.'
  },
  {
    title: 'Algoritmaların Şiir Defteri',
    subGenre: 'Şiir',
    ageGroups: ['15-18', '18+'],
    moods: ['ilham-verici', 'duygusal', 'dusundurucu'],
    duration: 'kisa',
    lang: 'tr',
    emoji: '🪶',
    synopsis: 'İnsan duygularını anlamaya çalışan bir yapay zekânın mevsimler, yıldızlar ve özlem üzerine kaleme aldığı dizeler.'
  },
  {
    title: 'Mars’ta İlk Çay Saati',
    subGenre: 'Roman - Bilim Kurgu',
    ageGroups: ['10-15', '15-18', '18+'],
    moods: ['komik', 'maceraci', 'heyecanli'],
    duration: 'orta',
    lang: 'tr',
    emoji: '🚀',
    synopsis: 'Kızıl gezegendeki ilk Türk kolonisinin demlik krizi etrafında gelişen eğlenceli bilim kurgu hikâyesi.'
  },
  {
    title: 'Kuantum Kedisi Mırmır',
    subGenre: 'Çocuk Kitapları',
    ageGroups: ['5-10', '10-15'],
    moods: ['komik', 'masalsi', 'maceraci'],
    duration: 'kisa',
    lang: 'tr',
    emoji: '🐱',
    synopsis: 'Hem okul bahçesinde hem laboratuvarda aynı anda bulunabilen meraklı kedi Mırmır’ın bilim dolu maceraları.'
  },
  {
    title: 'Neon Galaksi: Bölüm 1 (YZ Manga)',
    subGenre: 'Çizgi Roman ve Manga',
    ageGroups: ['10-15', '15-18', '18+'],
    moods: ['heyecanli', 'maceraci', 'gizemli'],
    duration: 'kisa',
    lang: 'tr',
    emoji: '⚡',
    synopsis: 'Siber İstanbul semalarında kayıp veri kristalini arayan genç mucit Ada’nın panelli çizgi roman macerası.'
  },
  {
    title: 'Geleceğin Meslekleri ve Yapay Zekâ Etiği',
    subGenre: 'Bilim ve Felsefe',
    ageGroups: ['15-18', '18+'],
    moods: ['dusundurucu', 'ilham-verici'],
    duration: 'orta',
    lang: 'tr',
    emoji: '🧠',
    synopsis: 'Yapay zekâ çağında insan yaratıcılığının, vicdanının ve öğrenme biçimlerinin nasıl evrildiğini anlatan kapsamlı rehber.'
  },
  {
    title: 'Silicon Dreams & Human Hearts',
    subGenre: 'Yapay Zeka Eseri',
    ageGroups: ['15-18', '18+'],
    moods: ['dusundurucu', 'ilham-verici'],
    duration: 'orta',
    lang: 'en',
    emoji: '💡',
    synopsis: 'An AI-authored collection of essays and short stories exploring empathy in the digital era.'
  },
  {
    title: 'Kayıp Frekans 2088 (YZ Polisiye)',
    subGenre: 'Roman - Polisiye',
    ageGroups: ['15-18', '18+'],
    moods: ['gizemli', 'heyecanli'],
    duration: 'uzun',
    lang: 'tr',
    emoji: '📡',
    synopsis: 'Akıllı şehir ağında silinen tek bir saniyenin ardındaki sırrı çözen Dedektif Elif’in gerilim dolu soruşturması.'
  },
  {
    title: 'Zamanın Kıyısında Bir Deniz Feneri',
    subGenre: 'Roman - Fantastik',
    ageGroups: ['10-15', '15-18', '18+'],
    moods: ['masalsi', 'gizemli', 'huzurlu'],
    duration: 'uzun',
    lang: 'tr',
    emoji: '🗼',
    synopsis: 'Işığı yalnızca hayal kuranların görebildiği büyülü bir deniz fenerinde geçen fantastik kurgu.'
  },
  {
    title: 'Boğaz’da Karşılaşan İki Mevsim (YZ Aşk Romanı)',
    subGenre: 'Roman - Aşk',
    ageGroups: ['15-18', '18+'],
    moods: ['romantik', 'duygusal', 'nostaljik'],
    duration: 'orta',
    lang: 'tr',
    emoji: '💖',
    synopsis: 'Aynı vapur iskelesinde her sabah karşılaşan iki mimarın mektuplarla büyüyen sıcacık aşk öyküsü.'
  },
  {
    title: 'Sisli Köprünün Ardındaki İz (YZ Gerilim)',
    subGenre: 'Roman - Gerilim',
    ageGroups: ['15-18', '18+'],
    moods: ['heyecanli', 'gizemli', 'dram'],
    duration: 'orta',
    lang: 'tr',
    emoji: '🕯️',
    synopsis: 'Karanlık bir kış gecesinde dağ evinde elektriklerin kesilmesiyle başlayan nefes kesici gerilim romanı.'
  },
  {
    title: 'Payitahtın Kayıp Haritası (YZ Tarihi Roman)',
    subGenre: 'Roman - Tarihi',
    ageGroups: ['15-18', '18+'],
    moods: ['maceraci', 'nostaljik', 'dusundurucu'],
    duration: 'uzun',
    lang: 'tr',
    emoji: '🏰',
    synopsis: '16. yüzyıl İstanbul’unda bir nakkaş ile bir denizcinin kayıp atlası arayışını anlatan tarihi serüven.'
  },
  {
    title: 'Aynadaki Sessiz Konuşmalar (YZ Psikolojik Roman)',
    subGenre: 'Roman - Psikolojik',
    ageGroups: ['15-18', '18+'],
    moods: ['dusundurucu', 'duygusal', 'dram'],
    duration: 'orta',
    lang: 'tr',
    emoji: '🪞',
    synopsis: 'Geçmişiyle yüzleşmek için memleketine dönen bir piyanistin içsel yolculuğunu işleyen psikolojik roman.'
  },
  {
    title: 'Pencere Kenarından Dokuz Hikâye',
    subGenre: 'Öykü (Hikâye)',
    ageGroups: ['10-15', '15-18', '18+'],
    moods: ['huzurlu', 'duygusal', 'nostaljik'],
    duration: 'kisa',
    lang: 'tr',
    emoji: '☕',
    synopsis: 'Büyük şehirlerde geçen kısa ama kalbe dokunan, insan sıcaklığı taşıyan seçme hikâyeler.'
  },
  {
    title: 'Perde Açılmadan Beş Dakika Önce (YZ Tiyatro)',
    subGenre: 'Tiyatro (Oyun)',
    ageGroups: ['10-15', '15-18', '18+'],
    moods: ['komik', 'dram', 'ilham-verici'],
    duration: 'orta',
    lang: 'tr',
    emoji: '🎭',
    synopsis: 'Turneye hazırlanan küçük bir kasaba tiyatro topluluğunun kulis arkasındaki eğlenceli ve duygusal oyunu.'
  },
  {
    title: 'Bilimin Öncüsü Hayatlar: Merakın Biyografisi',
    subGenre: 'Biyografi ve Otobiyografi',
    ageGroups: ['10-15', '15-18', '18+'],
    moods: ['ilham-verici', 'dusundurucu', 'dram'],
    duration: 'orta',
    lang: 'tr',
    emoji: '👤',
    synopsis: 'Küçük atölyelerden dünya çapında keşiflere uzanan öncü bilim insanları ve sanatçıların ilham verici yaşam öyküleri.'
  },
  {
    title: 'Eski Defterden Kalan Mevsimler (YZ Hatırat)',
    subGenre: 'Anı (Hatırat)',
    ageGroups: ['15-18', '18+'],
    moods: ['nostaljik', 'duygusal', 'huzurlu'],
    duration: 'orta',
    lang: 'tr',
    emoji: '🕰️',
    synopsis: '90’lı yılların taşra sokaklarından İstanbul kütüphanelerine uzanan samimi yaşam anıları.'
  },
  {
    title: 'Yavaşlamanın ve Okumanın Övgüsü (YZ Deneme)',
    subGenre: 'Deneme',
    ageGroups: ['15-18', '18+'],
    moods: ['huzurlu', 'dusundurucu', 'ilham-verici'],
    duration: 'kisa',
    lang: 'tr',
    emoji: '🖋️',
    synopsis: 'Hızlı çağda derin nefes almanın, kâğıt kokusunun ve düşünceli yaşamanın üzerine akıcı denemeler.'
  },
  {
    title: 'Anadolu’nun Gizli Rotaları: Bir Seyahatname',
    subGenre: 'Gezi Yazısı (Seyahatname)',
    ageGroups: ['10-15', '15-18', '18+'],
    moods: ['maceraci', 'huzurlu', 'nostaljik'],
    duration: 'orta',
    lang: 'tr',
    emoji: '🧭',
    synopsis: 'Karadeniz yaylalarından Likya kıyılarına uzanan doğa, tarih ve kültür izlenimleri.'
  },
  {
    title: 'Zamanın İzinde: Kadim Şehirler Tarihi',
    subGenre: 'Tarih ve Araştırma-İnceleme',
    ageGroups: ['15-18', '18+'],
    moods: ['dusundurucu', 'gizemli'],
    duration: 'uzun',
    lang: 'tr',
    emoji: '🏛️',
    synopsis: 'İpek Yolu duraklarından deniz ticaret şehirlerine kadar insanlık tarihinin dönüm noktaları.'
  },
  {
    title: 'Odaklanma Sanatı ve Zihinsel Denge',
    subGenre: 'Kişisel Gelişim ve Psikoloji',
    ageGroups: ['15-18', '18+'],
    moods: ['ilham-verici', 'huzurlu', 'dusundurucu'],
    duration: 'orta',
    lang: 'tr',
    emoji: '🌱',
    synopsis: 'Günlük alışkanlıkları düzenleme, stres yönetimi ve üretken odaklanma için pratik yöntemler.'
  },
  {
    title: 'Yıldız Kampının Cesur Kaşifleri',
    subGenre: 'Gençlik (Young Adult)',
    ageGroups: ['10-15', '15-18', '18+'],
    moods: ['maceraci', 'heyecanli', 'ilham-verici'],
    duration: 'orta',
    lang: 'tr',
    emoji: '⛺',
    synopsis: 'Yaz astronomi kampında bir araya gelen dört gencin dostluk ve keşif dolu serüveni.'
  },
  {
    title: 'Küresel Sesler: YZ Dünya Seçkisi',
    subGenre: 'Yabancı Edebiyat',
    ageGroups: ['15-18', '18+'],
    moods: ['dusundurucu', 'nostaljik'],
    duration: 'orta',
    lang: 'tr',
    emoji: '🌍',
    synopsis: 'Farklı kültürlerin masal ve öykü geleneklerinden esinlenilerek hazırlanmış evrensel anlatılar.'
  }
];

export const CURATED_AI_BOOKS: Book[] = Array.from({ length: Math.max(36, AI_TOPICS.length) }, (_, idx) => {
  const base = AI_TOPICS[idx % AI_TOPICS.length];
  const suffix = idx >= AI_TOPICS.length ? ` — Cilt ${Math.floor(idx / AI_TOPICS.length) + 1}` : '';
  return {
    id: `ai-${String(idx + 1).padStart(3, '0')}`,
    title: `${base.title}${suffix}`,
    author: `Kitabım YZ Atölyesi #${(idx % 5) + 1}`,
    mainCategory: 'yapay-zeka',
    subGenre: base.subGenre,
    ageGroups: base.ageGroups,
    isAdult18Plus: false,
    hasTurkishSlang: idx % 7 === 0,
    isForeignOrigin: base.lang !== 'tr',
    isAiGenerated: true,
    language: base.lang,
    moods: base.moods,
    duration: base.duration,
    pageCount: base.duration === 'kisa' ? 9 : base.duration === 'orta' ? 13 : 17,
    estimatedMinutes: base.duration === 'kisa' ? 10 : base.duration === 'orta' ? 28 : 48,
    coverPalette: pickPalette(idx + 2),
    coverEmoji: base.emoji,
    synopsis: base.synopsis,
    tags: ['Yapay Zeka', base.subGenre, 'Özgün İçerik'],
    rating: 4.7
  };
});

const ADULT_TITLES: Array<{
  title: string;
  author: string;
  moods: Book['moods'];
  lang: Book['language'];
  emoji: string;
  synopsis: string;
}> = [
  {
    title: 'Geceyarısı Meyhanesi ve Kırık Kadehler',
    author: 'Demir Karahan',
    moods: ['dram', 'gizemli', 'nostaljik'],
    lang: 'tr',
    emoji: '🥃',
    synopsis: 'Beyoğlu’nun arka sokaklarında filtresiz, sert sokak argosu ve yetişkinlere özel tutkulu hesaplaşmalarla örülü yeraltı romanı.'
  },
  {
    title: 'Kırmızı Kadife Perde (+18)',
    author: 'Selin Altan',
    moods: ['romantik', 'heyecanli', 'dram'],
    lang: 'tr',
    emoji: '💋',
    synopsis: 'İki yetişkin arasındaki çekim, kıskançlık ve tutkunun sansürsüz bir dille işlendiği modern romantik dram.'
  },
  {
    title: 'Beton Ormanın Kirli Defteri',
    author: 'Kaan Yüksel',
    moods: ['heyecanli', 'gizemli', 'dram'],
    lang: 'tr',
    emoji: '🚬',
    synopsis: 'Organize suç, ağır küfürlü sokak diyalogları ve karanlık bir polisiyenin sert gerçekçiliği.'
  },
  {
    title: 'Yasak Odanın Anahtarı (+18)',
    author: 'Aylin Soylu',
    moods: ['romantik', 'gizemli', 'duygusal'],
    lang: 'tr',
    emoji: '🗝️',
    synopsis: 'Tutku ve sırlarla örülü bir malikânede geçen yetişkinlere yönelik psikolojik gerilim ve aşk hikâyesi.'
  },
  {
    title: 'Midnight Velvet & Crimson Smoke (+18)',
    author: 'Elena Vance',
    moods: ['romantik', 'heyecanli', 'gizemli'],
    lang: 'en',
    emoji: '🍷',
    synopsis: 'An unfiltered adult noir romance set in rain-soaked London clubs.'
  },
  {
    title: 'Ters Köşe: Yeraltı Günlükleri',
    author: 'Barış Tamer',
    moods: ['komik', 'heyecanli', 'dram'],
    lang: 'tr',
    emoji: '🎲',
    synopsis: 'İğneleyici, argo ve sansürsüz kara mizahla yazılmış yetişkin şehir öyküleri.'
  }
];

export const CURATED_ADULT_18_BOOKS: Book[] = Array.from({ length: 64 }, (_, idx) => {
  const base = ADULT_TITLES[idx % ADULT_TITLES.length];
  const part = idx >= ADULT_TITLES.length ? ` • Bölüm ${Math.floor(idx / ADULT_TITLES.length) + 1}` : '';
  const durations: Book['duration'][] = ['kisa', 'orta', 'uzun'];
  const duration = durations[idx % 3];
  return {
    id: `adult18-${String(idx + 1).padStart(3, '0')}`,
    title: `${base.title}${part}`,
    author: base.author,
    mainCategory: 'yetiskin-18',
    subGenre: 'Yetişkin (+18) Kurgu',
    ageGroups: ['adult-18-plus'],
    isAdult18Plus: true,
    hasTurkishSlang: true,
    isForeignOrigin: base.lang !== 'tr',
    isAiGenerated: false,
    language: base.lang,
    moods: base.moods,
    duration,
    pageCount: duration === 'kisa' ? 10 : duration === 'orta' ? 14 : 18,
    estimatedMinutes: duration === 'kisa' ? 14 : duration === 'orta' ? 32 : 52,
    coverPalette: ['#4c0519', '#be123c'],
    coverEmoji: base.emoji,
    synopsis: base.synopsis,
    tags: ['+18', 'Yetişkin', 'Sansürsüz', 'Argo'],
    rating: 4.5 + (idx % 5) * 0.1
  };
});
