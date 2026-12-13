import { Book } from '../types/book';

export interface PublisherAccount {
  id: string;
  name: string;
  handle: string;
  avatarEmoji: string;
  palette: [string, string];
  verified: boolean;
  isOfficial?: boolean;
  popularityRank: number;
  bio: string;
  specialty: string;
  foundedYear: number;
  followerLabel: string;
  isForeign?: boolean;
  country?: string;
}

const FOLLOW_KEY = 'kitabim_burada_followed_publishers_v1';
const DEFAULT_FOLLOWED = ['pub-isbank', 'pub-can', 'pub-diyanet', 'pub-meb'];

const OFFICIAL_PUBLISHERS: PublisherAccount[] = [
  {
    id: 'pub-isbank',
    name: 'İş Bankası Kültür Yayınları',
    handle: 'isbankasikultur',
    avatarEmoji: '🏛️',
    palette: ['#1e3a8a', '#0ea5e9'],
    verified: true,
    isOfficial: true,
    popularityRank: 1,
    bio: 'Dünya ve Türk edebiyatının eksiksiz klasiklerini, tarih ve biyografi eserlerini okurlarla buluşturan köklü yayınevi.',
    specialty: 'Klasikler • Tarih • Biyografi',
    foundedYear: 1956,
    followerLabel: '1.8M',
    country: 'Türkiye'
  },
  {
    id: 'pub-can',
    name: 'Can Yayınları',
    handle: 'canyayinlari',
    avatarEmoji: '📕',
    palette: ['#b91c1c', '#fb7185'],
    verified: true,
    isOfficial: true,
    popularityRank: 2,
    bio: 'Türk ve dünya romanları, psikoloji, öykü ve modern klasikleri beyaz kapaklı seçkin edisyonlarla sunar.',
    specialty: 'Modern Klasikler • Öykü • Roman',
    foundedYear: 1981,
    followerLabel: '1.5M',
    country: 'Türkiye'
  },
  {
    id: 'pub-yky',
    name: 'Yapı Kredi Yayınları',
    handle: 'yky_yayinlari',
    avatarEmoji: '🪶',
    palette: ['#7c2d12', '#f59e0b'],
    verified: true,
    isOfficial: true,
    popularityRank: 3,
    bio: 'Şiir, deneme, inceleme ve çağdaş Türk edebiyatının seçkin eserlerini yayımlayan kültür markası.',
    specialty: 'Şiir • Deneme • Edebi Roman',
    foundedYear: 1945,
    followerLabel: '1.4M',
    country: 'Türkiye'
  },
  {
    id: 'pub-pegasus',
    name: 'Pegasus Fantastik & Kurgu',
    handle: 'pegasusfantastik',
    avatarEmoji: '🐉',
    palette: ['#4c1d95', '#a855f7'],
    verified: true,
    isOfficial: true,
    popularityRank: 4,
    bio: 'Gençlik, fantastik, bilim kurgu, polisiye ve gerilim tutkunları için soluk kesen romanlar.',
    specialty: 'Fantastik • Bilim Kurgu • Polisiye',
    foundedYear: 2006,
    followerLabel: '1.2M',
    country: 'Türkiye'
  },
  {
    id: 'pub-iletisim',
    name: 'İletişim Yayınları',
    handle: 'iletisimyayin',
    avatarEmoji: '🧭',
    palette: ['#0f766e', '#2dd4bf'],
    verified: true,
    isOfficial: true,
    popularityRank: 5,
    bio: 'Toplum bilimleri, tarih, gezi yazıları ve düşünsel derinliği yüksek kurgu dışı kitapların adresi.',
    specialty: 'Tarih • Felsefe • Araştırma',
    foundedYear: 1983,
    followerLabel: '1.1M',
    country: 'Türkiye'
  },
  {
    id: 'pub-diyanet',
    name: 'Diyanet & İrfan Yayınları',
    handle: 'diyanetirfan',
    avatarEmoji: '🕌',
    palette: ['#065f46', '#10b981'],
    verified: true,
    isOfficial: true,
    popularityRank: 6,
    bio: 'Kur’an meali, siyer, hadis, İslam tarihi, tasavvuf ve çocuklara güzel ahlak kitapları sunan güvenilir yayıncı.',
    specialty: 'Dini Kitaplar • Siyer • Tasavvuf',
    foundedYear: 1971,
    followerLabel: '1.3M',
    country: 'Türkiye'
  },
  {
    id: 'pub-meb',
    name: 'MEB & Akademi Eğitim Yayınları',
    handle: 'mebakademi',
    avatarEmoji: '🎓',
    palette: ['#1d4ed8', '#6366f1'],
    verified: true,
    isOfficial: true,
    popularityRank: 7,
    bio: 'İlköğretim, ortaöğretim ve lise düzeyinde müfredat uyumlu ders, okuma ve sınav hazırlık kaynakları.',
    specialty: 'İlköğretim • Ortaöğretim • Lise',
    foundedYear: 1939,
    followerLabel: '1.6M',
    country: 'Türkiye'
  },
  {
    id: 'pub-bilim',
    name: 'TÜBİTAK & Üniversite Akademi',
    handle: 'bilimakademisi',
    avatarEmoji: '🔬',
    palette: ['#0369a1', '#06b6d4'],
    verified: true,
    isOfficial: true,
    popularityRank: 8,
    bio: 'Üniversite düzeyinde mühendislik, hukuk, tıp, ekonomi ve popüler bilim kitapları yayımlar.',
    specialty: 'Üniversite • Bilim • Teknoloji',
    foundedYear: 1993,
    followerLabel: '960K',
    country: 'Türkiye'
  },
  {
    id: 'pub-sinema',
    name: 'Beyazperde Kitap Yayınları',
    handle: 'beyazperdekitap',
    avatarEmoji: '🎬',
    palette: ['#9f1239', '#f43f5e'],
    verified: true,
    isOfficial: true,
    popularityRank: 9,
    bio: 'Unutulmaz Türk filmlerinin ve dünyaca ünlü kitaptan sinema uyarlamalarının romanlaştırılmış özel baskıları.',
    specialty: 'Sinema Uyarlamaları • Film Romanı',
    foundedYear: 2008,
    followerLabel: '880K',
    country: 'Türkiye'
  },
  {
    id: 'pub-cocuk',
    name: 'Gökkuşağı Çocuk & Masal',
    handle: 'gokkusagicocuk',
    avatarEmoji: '🧸',
    palette: ['#db2777', '#f59e0b'],
    verified: true,
    isOfficial: true,
    popularityRank: 10,
    bio: '0–5 yaş okul öncesi ve 5–10 yaş resimli-sesli hikâyeler, fabllar ve Anadolu masalları yayınevi.',
    specialty: '0–5 Yaş • 5–10 Yaş • Masal',
    foundedYear: 2004,
    followerLabel: '820K',
    country: 'Türkiye'
  },
  {
    id: 'pub-eglence',
    name: 'Neşeli Zekâ & Oyun Yayınları',
    handle: 'neselizeka',
    avatarEmoji: '🎲',
    palette: ['#d97706', '#eab308'],
    verified: true,
    isOfficial: true,
    popularityRank: 11,
    bio: 'Seçimini kendin yap oyun kitapları, Nasreddin Hoca fıkraları, zekâ bilmeceleri ve dedektiflik maceraları.',
    specialty: 'Oyun Kitapları • Fıkra • Bilmece',
    foundedYear: 2011,
    followerLabel: '540K',
    country: 'Türkiye'
  },
  {
    id: 'pub-yz',
    name: 'Kitabım YZ Stüdyo Yayınları',
    handle: 'kitabim_yz',
    avatarEmoji: '🤖',
    palette: ['#312e81', '#22d3ee'],
    verified: true,
    isOfficial: true,
    popularityRank: 12,
    bio: 'Yapay zekâ teknolojisiyle her gün yeniden üretilen çok dilli, özgün temalı ve etkileşimli modern eserler.',
    specialty: 'Yapay Zekâ Eserleri • Yenilikçi',
    foundedYear: 2025,
    followerLabel: '490K',
    country: 'Türkiye'
  },
  // Uluslararası Resmî Yayıncılar
  {
    id: 'pub-penguin',
    name: 'Penguin Classics',
    handle: 'penguinclassics',
    avatarEmoji: '🐧',
    palette: ['#c2410c', '#f97316'],
    verified: true,
    isOfficial: true,
    popularityRank: 13,
    bio: 'World literary classics, philosophy, mythology and timeless English-language editions for global readers.',
    specialty: 'World Classics • Fiction • Mythology',
    foundedYear: 1946,
    followerLabel: '3.2M',
    isForeign: true,
    country: 'Birleşik Krallık'
  },
  {
    id: 'pub-harper',
    name: 'HarperCollins Global',
    handle: 'harpercollins',
    avatarEmoji: '🗽',
    palette: ['#1e40af', '#60a5fa'],
    verified: true,
    isOfficial: true,
    popularityRank: 14,
    bio: 'Global bestselling fiction, entrepreneurship, biography, gastronomy and contemporary non-fiction.',
    specialty: 'Global Fiction • Economy • Life',
    foundedYear: 1817,
    followerLabel: '2.9M',
    isForeign: true,
    country: 'ABD'
  },
  {
    id: 'pub-oxford',
    name: 'Oxford University Press',
    handle: 'oxfordacademic',
    avatarEmoji: '🏛️',
    palette: ['#0f172a', '#0284c7'],
    verified: true,
    isOfficial: true,
    popularityRank: 15,
    bio: 'International academic textbooks, science, computer engineering, economics and graded study editions.',
    specialty: 'Education • Science • Technology',
    foundedYear: 1586,
    followerLabel: '2.4M',
    isForeign: true,
    country: 'Birleşik Krallık'
  },
  {
    id: 'pub-kodansha',
    name: 'Kodansha & Shueisha Global',
    handle: 'kodansha_jp',
    avatarEmoji: '🗾',
    palette: ['#be123c', '#f43f5e'],
    verified: true,
    isOfficial: true,
    popularityRank: 16,
    bio: 'Japanese literature, modern classics, manga storytelling, folklore and Tokyo technology editions.',
    specialty: 'Japon Edebiyatı • Manga • Mitoloji',
    foundedYear: 1909,
    followerLabel: '2.7M',
    isForeign: true,
    country: 'Japonya'
  },
  {
    id: 'pub-bloomsbury',
    name: 'Bloomsbury Publishing',
    handle: 'bloomsburybooks',
    avatarEmoji: '✨',
    palette: ['#3730a3', '#a855f7'],
    verified: true,
    isOfficial: true,
    popularityRank: 17,
    bio: 'Fantasy worlds, screen-adapted novels, young adult adventures and illustrated children’s stories.',
    specialty: 'Fantasy • Film Adaptations • Kids',
    foundedYear: 1986,
    followerLabel: '2.1M',
    isForeign: true,
    country: 'Birleşik Krallık'
  },
  {
    id: 'pub-gallimard',
    name: 'Éditions Gallimard',
    handle: 'gallimard_fr',
    avatarEmoji: '🥐',
    palette: ['#991b1b', '#fbbf24'],
    verified: true,
    isOfficial: true,
    popularityRank: 18,
    bio: 'Maison d’édition française de référence pour la littérature, la poésie, les essais et les classiques.',
    specialty: 'Fransız Edebiyatı • Şiir • Deneme',
    foundedYear: 1911,
    followerLabel: '1.8M',
    isForeign: true,
    country: 'Fransa'
  },
  {
    id: 'pub-suhrkamp',
    name: 'Suhrkamp Verlag',
    handle: 'suhrkamp_de',
    avatarEmoji: '🥨',
    palette: ['#1f2937', '#10b981'],
    verified: true,
    isOfficial: true,
    popularityRank: 19,
    bio: 'Deutschsprachige Klassiker, Philosophie, Psychologie und zeitgenössische europäische Literatur.',
    specialty: 'Alman Edebiyatı • Felsefe • Psikoloji',
    foundedYear: 1950,
    followerLabel: '1.3M',
    isForeign: true,
    country: 'Almanya'
  },
  {
    id: 'pub-darussalam',
    name: 'Darussalam Global Heritage',
    handle: 'darussalam_global',
    avatarEmoji: '🌙',
    palette: ['#065f46', '#d97706'],
    verified: true,
    isOfficial: true,
    popularityRank: 20,
    bio: 'International editions of classic spiritual heritage, ethics, Prophetic biography and multilingual wisdom.',
    specialty: 'Spiritual Heritage • Arabic & English',
    foundedYear: 1986,
    followerLabel: '1.7M',
    isForeign: true,
    country: 'Uluslararası'
  }
];

interface ExtraPubSeed {
  name: string;
  specialty: string;
  emoji: string;
  year: number;
  followers: string;
  isForeign?: boolean;
  country?: string;
}

const WELL_KNOWN_AND_INDIE_NAMES: Array<[string, string, string, number]> = [
  // Çok Bilinen Ulusal Yayınevleri (Rank 21 - 80)
  ['Doğan Kitap', 'Roman • Güncel Edebiyat • Biyografi', '📘', 1999],
  ['Everest Yayınları', 'Edebi Roman • Öykü • Araştırma', '🏔️', 2000],
  ['Remzi Kitabevi', 'Türk Klasikleri • Kişisel Gelişim', '📙', 1927],
  ['İnkılâp Kitabevi', 'Atatürk & Tarih • Roman • Klasik', '📜', 1927],
  ['Metis Yayınları', 'Felsefe • Fantastik • Eleştiri', '🦊', 1981],
  ['Kırmızı Kedi Yayınevi', 'Roman • Şiir • Tarih • İnceleme', '🐈', 2008],
  ['Alfa Yayınları', 'Bilim • Tarih • Müzik • Ekonomi', '🧭', 1992],
  ['Kronik Kitap', 'Tarih • Strateji • Askerî Araştırma', '⏳', 2016],
  ['Timaş Yayınları', 'Tarihî Roman • Gençlik • Maneviyat', '🏺', 1982],
  ['Epsilon Yayınevi', 'Gençlik • Aşk • Fantastik Kurgu', '💜', 1995],
  ['İthaki Yayınları', 'Bilim Kurgu • Fantastik • Klasikler', '🚀', 1997],
  ['Sel Yayıncılık', 'Dünya Edebiyatı • Öykü • Deneme', '✍️', 1990],
  ['Ayrıntı Yayınları', 'Sosyoloji • Felsefe • Psikoloji', '🧠', 1987],
  ['Domingo Yayınevi', 'Popüler Bilim • Yaşam • Çocuk', '☀️', 2008],
  ['Altın Kitaplar', 'Polisiye • Gerilim • Dünya Romanları', '🥇', 1959],
  ['Martı Yayınları', 'Aşk Romanı • Gençlik • Gerilim', '🕊️', 2005],
  ['Destek Yayınları', 'Kişisel Gelişim • Biyografi • Felsefe', '🌱', 2006],
  ['Ötüken Neşriyat', 'Türk Dili • Tarih • Klasik Edebiyat', '🐺', 1964],
  ['Dergâh Yayınları', 'Klasik Edebiyat • Şiir • Tasavvuf', '✒️', 1977],
  ['Ketebe Yayınları', 'Edebiyat • Düşünce • Sanat', '📚', 2018],
  ['Tudem Yayınları', 'İlköğretim • Çocuk Edebiyatı • Eğitim', '🎒', 1984],
  ['Günışığı Kitaplığı', 'Çocuk & Gençlik Edebiyatı', '🌤️', 1996],
  ['Kapra Yayıncılık', 'Klasikler • Şiir • Felsefe', '📖', 2019],
  ['Koridor Yayıncılık', 'Tarih • Roman • Klasik', '🏛️', 2005],
  ['Nemesis Kitap', 'Polisiye • Psikolojik Gerilim', '🕵️', 2010],
  ['Artemis Yayınları', 'Genç Yetişkin • Fantastik', '🌙', 2004],
  ['Olimpos Yayınları', 'Roman • Kişisel Gelişim • Macera', '⚡', 2008],
  ['İndigo Kitap', 'Gençlik • Modern Aşk • Yaşam', '💠', 2015],
  ['Ephesus Yayınları', 'Young Adult • Aşk • Fantastik', '🦋', 2012],
  ['Yakamoz Kitap', 'Aile • Yaşam • Sağlık', '🌊', 2006],
  ['Say Yayınları', 'Felsefe • Mitoloji • Tarih', '🦉', 1980],
  ['Kabalcı Yayıncılık', 'Mitoloji • Klasikler • Araştırma', '🏛️', 1991],
  ['Varlık Yayınları', 'Türk Öyküsü • Şiir • Deneme', '📰', 1946],
  ['Bilgi Yayınevi', 'Cumhuriyet Edebiyatı • Deneme', '📖', 1965],
  ['Adam Yayınları', 'Şiir • Çağdaş Roman', '🖋️', 1981],
  ['Kültür A.Ş. Yayınları', 'İstanbul Tarihi • Sanat • Mimari', '🕌', 1998],
  ['Türk Tarih Kurumu Yayınları', 'Tarih • Arşiv • Belge', '🏛️', 1931],
  ['Türk Dil Kurumu Yayınları', 'Sözlük • Dilbilim • Kültür', '📘', 1932],
  ['Palme Yayınevi', 'Üniversite Ders • Tıp & Mühendislik', '🎓', 1984],
  ['Nobel Akademik Yayıncılık', 'Akademik • İktisat • Eğitim', '🔬', 1997],
  ['Pegem Akademi', 'Eğitim Bilimleri • Sınav Hazırlık', '📝', 1996],
  ['Seçkin Yayıncılık', 'Hukuk • İşletme • Ekonomi', '⚖️', 1957],
  ['Beta Yayınları', 'Ekonomi • Hukuk • Yönetim', '📊', 1983],
  ['Siren Yayınları', 'Çağdaş Dünya Edebiyatı', '🧜', 2009],
  ['Monokl Yayınları', 'Felsefe • Sanat Teorisi', '🎨', 2010],
  ['VakıfBank Kültür Yayınları', 'Kültür • Tarih • Klasik Metinler', '🏦', 2018],
  ['Pinhan Yayıncılık', 'Doğu Felsefesi • Mitoloji • Tarih', '🧭', 2010],
  ['Kolektif Kitap', 'Tasarım • Gastronomi • Teknoloji', '💡', 2011],
  ['MediaCat Kitapları', 'Girişimcilik • Pazarlama • İş Dünyası', '📈', 1998],
  ['The Kitap', 'Ekonomi • Başarı • Biyografi', '🚀', 2016],
  ['Buzdağı Yayınevi', 'Spor • Sağlık • Psikoloji', '🧊', 2015],
  ['Beyaz Balina Yayınları', 'Çocuk • İlk Okuma • Masal', '🐋', 1998],
  ['Mundi Kitap', 'Kurmaca Dışı • Spor • Kültür', '🌍', 2019],
  ['Sia Kitap', 'Modern Edebiyat • Deneme', '✨', 2018],
  ['Alakarga Sanat Yayınları', 'Öykü • Şiir • Çeviri Klasik', '🐦', 2012],
  ['Hep Kitap', 'Gençlik • Resimli Kitap • Tarih', '📕', 2016],
  ['Notos Kitap', 'Öykü • Edebiyat Kuramı', '📝', 2006],
  ['Kırmızı Beyaz Yayınları', 'İlköğretim • Okuma Dizileri', '✏️', 2012],
  ['Gerekli Şeyler', 'Çizgi Roman • Manga', '🗯️', 1997],
  ['Marmara Çizgi', 'Çizgi Roman • Grafik Roman', '🦸', 2011],
  // Orta Ölçekli & Tematik Yayınlar (Rank 81 - 150)
  ['Arkadaş Yayınevi', 'Teknoloji & Yazılım • Çocuk', '💻', 1979],
  ['Kodlab Yayın Dağıtım', 'Yazılım • Algoritma • Siber Güvenlik', '⌨️', 2008],
  ['Pusula Yayıncılık', 'Bilgisayar • Mühendislik • Tasarım', '🧭', 1996],
  ['Abaküs Kitap', 'Yapay Zeka • Veri Bilimi • Teknoloji', '🧮', 2012],
  ['Cem Yayınevi', 'Klasikler • Şiir • Felsefe', '🌿', 1964],
  ['İmge Kitabevi', 'Tarih • Politika • Düşünce', '🏛️', 1986],
  ['Phoeniks Yayınevi', 'Mitoloji • Dinler Tarihi', '🔥', 2001],
  ['Fol Kitap', 'Felsefe • Sanat • Klasikler', '🎭', 2017],
  ['Runik Kitap', 'Fantastik • Macera • Mitoloji', '🗡️', 2016],
  ['Locus Yayınları', 'Fantastik • Bilim Kurgu', '🌌', 2017],
  ['Müptela Yayınları', 'Romantik • Genç Yetişkin', '💞', 2013],
  ['Sola Unitas', 'Psikoloji • Kişisel Gelişim', '🌱', 2014],
  ['Butik Yayıncılık', 'Yaşam • Sağlık • Beslenme', '🥗', 2009],
  ['Oğlak Yayınları', 'Gastronomi • Polisiye • Şiir', '🍽️', 1993],
  ['Hayykitap', 'Sağlık • Yaşam • Tasavvuf', '💚', 2005],
  ['Büyük Doğu Yayınları', 'Düşünce • Şiir • Deneme', '🌅', 1973],
  ['İnsan Yayınları', 'İslam Felsefesi • Tasavvuf', '🕌', 1984],
  ['Klasik Yayınları', 'Doğu-Batı Klasikleri • İlim', '📜', 2002],
  ['Gelenek Yayıncılık', 'Araştırma • Siyer • Kültür', '📖', 2001],
  ['Nesil Yayınları', 'Aile • Tarih • Maneviyat', '🌿', 1976],
  ['Zafer Yayınları', 'Eğitim • Değerler • Gençlik', '🏆', 1978],
  ['Beyan Yayınları', 'Dini Eserler • Tarih', '🌙', 1983],
  ['Beka Yayınları', 'Hadis • İlmihal • Siyer', '📿', 2007],
  ['Semerkand Yayınları', 'Tasavvuf • Ahlak • Çocuk', '🌹', 1998],
  ['Kayıhan Yayınları', 'Tarih • Osmanlı • Biyografi', '🏰', 1979],
  ['Yeditepe Yayınevi', 'Anadolu Tarihi • Gezi • Araştırma', '🌉', 2003],
  ['Kitabevi Yayınları', 'Kültür Tarihi • Folklor', '📚', 1989],
  ['Dergi ve Kitap Atölyesi', 'Öykü • Şiir • Deneme', '☕', 2014],
  ['Mürekkep Divit Yayınları', 'Eski İstanbul • Hatırat', '🖋️', 2012],
  ['Sütun Yayınları', 'Fıkra • Mizah • Gençlik', '😄', 2006],
  ['Parodi Yayınları', 'Polisiye • Gizem • Gerilim', '🔍', 2011],
  ['Sia Çocuk Yayınları', '5–10 Yaş Hikâye & Fabl', '🦊', 2019],
  ['Sincap Kitap', '0–5 Yaş Resimli Okul Öncesi', '🐿️', 2016],
  ['Uçanbalık Yayınları', 'Çocuk Edebiyatı • Macera', '🐟', 1999],
  ['Nar Yayınları', 'Masal • Bilmece • Değerler', '🍎', 2005],
  ['Carpe Diem Kitap', 'Gençlik • Okul Öyküleri', '🎒', 2004],
  ['Mona Kitap', 'Modern Roman • Psikoloji', '🪞', 2015],
  ['A7 Kitap', 'Tarih • Sanat • Biyografi', '🎨', 2016],
  ['Timaş Çocuk', 'Çocuk Masalları • Bilim', '🎈', 2002],
  ['Yediveren Yayınları', 'Aile • Tarih • Maneviyat', '🌸', 2008],
  ['Siyah Beyaz Yayınları', 'Dünya Klasikleri • Tiyatro', '🎭', 2013],
  ['Ren Kitap', 'Klasikler • Fantastik', '🦊', 2014],
  ['Artemis Çocuk', 'Çocuk Romanları • Hayvanlar', '🦁', 2012],
  ['Domingo Çocuk', 'Resimli Doğa & Bilim', '🌿', 2014],
  ['Karekod Eğitim Yayınları', 'Lise • Ortaöğretim Konu Anlatım', '📐', 2015],
  ['Limit Yayınları', 'Lise Edebiyat & Matematik', '🎓', 2011],
  ['Palme Lise & Ortaöğretim', 'Fen Bilimleri • Geometri', '⚗️', 2006],
  ['Okyanus Yayıncılık', 'Sınav & Okuma Kaynakları', '🌊', 2004],
  ['Hız Yayınları', 'Ortaöğretim • Etkinlikli Okuma', '⚡', 2016],
  ['Karekök Yayınları', 'Matematik • Fizik • Kimya', '📏', 1994],
  ['Apotemi Yayınları', 'Üniversite Hazırlık • İleri Problem', '🧠', 2014],
  ['3D Yayınları', 'Lise & Akademi Soru Bankası', '🧊', 2017],
  ['Endemik Yayınları', 'Analitik Düşünce & Okuma', '🔬', 2015],
  ['Tonik Mizah Yayınları', 'Fıkra • Karikatür • Oyun', '🎲', 2018],
  ['Zekâ Küpü Yayınları', 'Bilmece • Mantık Oyunları', '🧩', 2014],
  ['Güneş Kültür Yayınları', 'Anadolu Masalları & Folklor', '☀️', 1998],
  ['Doğu Batı Yayınları', 'Felsefe • Düşünce Tarihi', '🏛️', 1997],
  ['Vakıf Kültür Atölyesi', 'Müzik & Mimari Tarihi', '🎻', 2015],
  ['Mavi Çatı Yayınları', 'Roman • Şiir • Gezi', '🏡', 2013],
  ['Dorlion Yayınları', 'Klasik Metinler • Tarih', '🏺', 2017],
  ['Gece Kitaplığı', 'Araştırma • Akademik • Şiir', '🌙', 2013],
  ['Sonçağ Yayıncılık', 'Akademi • Tarih • Edebiyat', '📜', 2014],
  ['Paradigma Akademi', 'Eğitim & Sosyal Bilimler', '📘', 2016],
  ['Gazi Kitabevi', 'Ekonomi • İşletme • Maliye', '💼', 1995],
  ['Ekin Yayınevi', 'İktisat • Muhasebe • Yönetim', '📊', 1988],
  ['Kriter Yayınevi', 'Akademik İnceleme • Sosyoloji', '🔎', 2006],
  ['Hiperyayın', 'Bilgi & Kaynakça • Tarih', '💾', 2011],
  ['Çizgi Kitabevi', 'Felsefe • Tarih • İlahiyat', '✒️', 1996],
  ['Hece Yayınları', 'Şiir • Edebiyat Eleştirisi', '🪶', 1997],
  ['İz Yayıncılık', 'Düşünce • Hatırat • Şiir', '🕯️', 1990]
];

// Az Bilinen Bağımsız, Bölgesel, Tematik ve Uluslararası Butik Yayınlar (Rank 151 - 225)
const BOUTIQUE_REGIONAL_PREFIXES = [
  'Bozkır', 'Ege Rüzgârı', 'Karadeniz Kalem', 'Anadolu Güneşi', 'Marmara Martısı',
  'Fırat Kültür', 'Toros Yayını', 'Çukurova Sanat', 'Porsuk Nehir', 'Sapanca Defteri',
  'Kapadokya Taş', 'Kazdağları Doğa', 'Pamukkale Beyaz', 'Nemrut Yıldızı', 'Uludağ Zirve',
  'Van Gölü Mavi', 'Ihlara Vadi', 'Hasankeyf Miras', 'Çanakkale Destan', 'Söğüt Çınar',
  'Bolu Çamlık', 'Antalya Sahil', 'İzmir Kordon', 'Ankara Dikmen', 'Eskişehir Odunpazarı',
  'Konya Mevlâna İrfan', 'Bursa Yeşil Türbe', 'Trabzon Sümela', 'Mardin Taş Konak', 'Gaziantep Bakır',
  'Urfa Balıklıgöl', 'Hatay Defne', 'Edirne Selimiye', 'Kastamonu Ahşap', 'Amasya Elma',
  'Sinop Fener', 'Ayvalık Zeytin', 'Bodrum Mandalina', 'Datça Badem', 'Kaş Mavi',
  'Alaçatı Taş Ev', 'Safranbolu Konak', 'Beypazarı Gümüş', 'Taraklı Sabır', 'Göynük Çam',
  'Assos Antik', 'Truva Efsane', 'Efes Mermer', 'Bergama Parşömen', 'Milas Halı',
  'Divriği Ulu', 'Erzurum Çifte Minare', 'Kars Kristal', 'Artvin Yeşil Vadi', 'Rize Çay Bahçesi',
  'Ordu Boztepe', 'Samsun 19 Mayıs', 'Tokat Yazma', 'Sivas Kangal', 'Kayseri Erciyes',
  'Nevşehir Peri', 'Niğde Aladağ', 'Aksaray Tuz', 'Kırşehir Ahi', 'Çorum Hitit',
  'Yozgat Çamlık', 'Kütahya Çini', 'Afyon Mermer', 'Uşak Kilim', 'Manisa Spil',
  'Aydın İncir', 'Denizli Horoz', 'Isparta Gül Bahçesi', 'Burdur Lavanta'
];

const BOUTIQUE_SUFFIX_SPECS: Array<[string, string, string]> = [
  ['Yayınları', 'Bölgesel Kültür • Öykü • Şiir', '📖'],
  ['Kitap Atölyesi', 'Bağımsız Roman • Deneme • Gezi', '✍️'],
  ['Kültür & Sanat Evi', 'Sanat • Biyografi • Folklor', '🎨'],
  ['Akademi & Doğa', 'Doğa • Bilim • Yerel Tarih', '🌿'],
  ['Masal & Eğitim Ocağı', 'Masal • Fıkra • Çocuk Okuma', '🧸']
];

const EXTRA_FOREIGN_PUBLISHERS: ExtraPubSeed[] = [
  { name: 'Vintage Classics', specialty: 'Modern Literature • Non-Fiction', emoji: '📘', year: 1954, followers: '1.1M', isForeign: true, country: 'ABD / Birleşik Krallık' },
  { name: 'Faber & Faber', specialty: 'Poetry • Drama • Fiction', emoji: '🎭', year: 1929, followers: '840K', isForeign: true, country: 'Birleşik Krallık' },
  { name: 'Macmillan Publishers', specialty: 'Education • Science • World Fiction', emoji: '🌐', year: 1843, followers: '1.9M', isForeign: true, country: 'Birleşik Krallık' },
  { name: 'Simon & Schuster', specialty: 'Biography • Business • Literature', emoji: '📚', year: 1924, followers: '2.2M', isForeign: true, country: 'ABD' },
  { name: 'Hachette Livre', specialty: 'Fransız Klasikleri • Eğitim • Çocuk', emoji: '🥖', year: 1826, followers: '1.5M', isForeign: true, country: 'Fransa' },
  { name: 'Kadokawa Future Publishing', specialty: 'Light Novel • Manga • Japon Kültürü', emoji: '⛩️', year: 1945, followers: '1.6M', isForeign: true, country: 'Japonya' },
  { name: 'Mondadori Libri', specialty: 'İtalyan Edebiyatı • Sanat • Tarih', emoji: '🏛️', year: 1907, followers: '920K', isForeign: true, country: 'İtalya' },
  { name: 'Editorial Planeta', specialty: 'İspanyolca Roman • Tarih • Deneme', emoji: '🌞', year: 1949, followers: '1.1M', isForeign: true, country: 'İspanya' },
  { name: 'Rowohlt Verlag', specialty: 'Alman Romanları • Biyografi • Bilim', emoji: '🦉', year: 1908, followers: '670K', isForeign: true, country: 'Almanya' },
  { name: 'MIT Press Academic', specialty: 'Bilgisayar Bilimi • Yapay Zekâ • Ekonomi', emoji: '💻', year: 1962, followers: '1.3M', isForeign: true, country: 'ABD' }
];

const GENERATED_PALETTES: Array<[string, string]> = [
  ['#1e3a8a', '#3b82f6'],
  ['#7c2d12', '#f59e0b'],
  ['#065f46', '#10b981'],
  ['#4c1d95', '#a855f7'],
  ['#881337', '#f43f5e'],
  ['#0f766e', '#2dd4bf'],
  ['#334155', '#94a3b8'],
  ['#b45309', '#fbbf24']
];

function slugHandle(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/ğ/g, 'g')
      .replace(/ü/g, 'u')
      .replace(/ş/g, 's')
      .replace(/ı/g, 'i')
      .replace(/ö/g, 'o')
      .replace(/ç/g, 'c')
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '')
      .slice(0, 26) || 'yayin'
  );
}

function formatFollowersForRank(rank: number): string {
  if (rank <= 40) return `${Math.max(180, 920 - rank * 16)}K`;
  if (rank <= 100) return `${Math.max(45, 220 - rank * 2)}K`;
  if (rank <= 160) return `${Math.max(12, 85 - Math.floor((rank - 100) * 1.1))}K`;
  return `${Math.max(1.2, (12 - (rank - 160) * 0.14)).toFixed(1)}K`;
}

function buildAllPublishers(): PublisherAccount[] {
  const list: PublisherAccount[] = [...OFFICIAL_PUBLISHERS];
  let rank = OFFICIAL_PUBLISHERS.length + 1;

  for (const [name, specialty, emoji, foundedYear] of WELL_KNOWN_AND_INDIE_NAMES) {
    const idx = rank;
    list.push({
      id: `pub-extra-${String(idx).padStart(3, '0')}`,
      name,
      handle: slugHandle(name),
      avatarEmoji: emoji,
      palette: GENERATED_PALETTES[idx % GENERATED_PALETTES.length],
      verified: rank <= 55,
      isOfficial: false,
      popularityRank: rank,
      bio: `${name}; ${specialty} alanında okurlara özenli, kalıcı kitaplar sunan seçkin yayın markası.`,
      specialty,
      foundedYear,
      followerLabel: formatFollowersForRank(rank),
      country: 'Türkiye'
    });
    rank++;
  }

  for (const fx of EXTRA_FOREIGN_PUBLISHERS) {
    const idx = rank;
    list.push({
      id: `pub-intl-${String(idx).padStart(3, '0')}`,
      name: fx.name,
      handle: slugHandle(fx.name),
      avatarEmoji: fx.emoji,
      palette: GENERATED_PALETTES[idx % GENERATED_PALETTES.length],
      verified: true,
      isOfficial: false,
      popularityRank: rank,
      bio: `${fx.name} (${fx.country}): ${fx.specialty} uluslararası edisyonları.`,
      specialty: fx.specialty,
      foundedYear: fx.year,
      followerLabel: fx.followers,
      isForeign: true,
      country: fx.country
    });
    rank++;
  }

  // Fill remaining regional & boutique independent publishers up to 220+ (least-known long tail)
  let prefixIdx = 0;
  while (list.length < 220 && prefixIdx < BOUTIQUE_REGIONAL_PREFIXES.length * 2) {
    const prefix = BOUTIQUE_REGIONAL_PREFIXES[prefixIdx % BOUTIQUE_REGIONAL_PREFIXES.length];
    const [suffix, specialty, emoji] = BOUTIQUE_SUFFIX_SPECS[prefixIdx % BOUTIQUE_SUFFIX_SPECS.length];
    const name = `${prefix} ${suffix}`;
    prefixIdx++;
    if (list.some((p) => p.name === name)) continue;

    const idx = rank;
    list.push({
      id: `pub-boutique-${String(idx).padStart(3, '0')}`,
      name,
      handle: slugHandle(name),
      avatarEmoji: emoji,
      palette: GENERATED_PALETTES[idx % GENERATED_PALETTES.length],
      verified: false,
      isOfficial: false,
      popularityRank: rank,
      bio: `${name}; yerel ve bağımsız yazarların ${specialty.toLowerCase()} eserlerini okurlarla buluşturan butik yayınevi.`,
      specialty,
      foundedYear: 2012 + (idx % 13),
      followerLabel: formatFollowersForRank(rank),
      country: 'Türkiye'
    });
    rank++;
  }

  return list.sort((a, b) => a.popularityRank - b.popularityRank);
}

export const PUBLISHERS: PublisherAccount[] = buildAllPublishers();

const PUBLISHER_MAP = new Map<string, PublisherAccount>(PUBLISHERS.map((p) => [p.id, p]));

const TURKISH_FICTION_EXTRA_PUBS = PUBLISHERS.filter(
  (p) => !p.isForeign && !p.isOfficial && p.popularityRank <= 70
);

function deterministicHash(str: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function getPublisherById(id?: string): PublisherAccount {
  return (id && PUBLISHER_MAP.get(id)) || PUBLISHERS[0];
}

export function assignPublisherForBook(book: Book): { publisherId: string; publisher: string } {
  if (book.publisherId && book.publisher) {
    return { publisherId: book.publisherId, publisher: book.publisher };
  }

  const h = deterministicHash(`${book.id}::${book.title}`);
  let pub: PublisherAccount;

  if (book.language !== 'tr' || book.isForeignOrigin || book.mainCategory === 'yabanci-kaynak') {
    if (book.language === 'ja') {
      pub = PUBLISHER_MAP.get('pub-kodansha')!;
    } else if (book.language === 'fr') {
      pub = PUBLISHER_MAP.get('pub-gallimard')!;
    } else if (book.language === 'de') {
      pub = PUBLISHER_MAP.get('pub-suhrkamp')!;
    } else if (book.mainCategory === 'dini-eserler' || book.language === 'ar') {
      pub = PUBLISHER_MAP.get('pub-darussalam')!;
    } else if (
      book.mainCategory === 'egitim' ||
      book.subGenre === 'Bilim ve Felsefe' ||
      book.subGenre === 'Teknoloji ve Yazılım' ||
      book.subGenre === 'Ekonomi ve Girişimcilik'
    ) {
      pub = PUBLISHER_MAP.get('pub-oxford')!;
    } else if (
      book.mainCategory === 'hedef-kitle' ||
      book.mainCategory === 'turk-film' ||
      book.subGenre === 'Roman - Fantastik' ||
      book.subGenre === 'Gençlik (Young Adult)'
    ) {
      pub = PUBLISHER_MAP.get('pub-bloomsbury')!;
    } else if (book.isOriginalBook || book.mainCategory === 'orijinal-klasik') {
      pub = PUBLISHER_MAP.get('pub-penguin')!;
    } else {
      pub = PUBLISHER_MAP.get('pub-harper')!;
    }
    return { publisherId: pub.id, publisher: pub.name };
  }

  if (book.mainCategory === 'dini-eserler' || book.subGenre === 'Dini Kitaplar & Maneviyat') {
    pub = PUBLISHER_MAP.get('pub-diyanet')!;
  } else if (book.subGenre === 'Üniversite Ders & Akademik') {
    pub = PUBLISHER_MAP.get('pub-bilim')!;
  } else if (
    book.mainCategory === 'egitim' ||
    book.subGenre === 'İlköğretim Ders & Okuma' ||
    book.subGenre === 'Ortaöğretim Ders & Okuma' ||
    book.subGenre === 'Lise Ders & Okuma'
  ) {
    pub = PUBLISHER_MAP.get('pub-meb')!;
  } else if (
    book.mainCategory === 'oyun-eglence' ||
    book.subGenre === 'Oyun & Etkileşimli Kitaplar' ||
    book.subGenre === 'Fıkra & Mizah Kitapları' ||
    book.subGenre === 'Bilmece & Zekâ Kitapları'
  ) {
    pub = PUBLISHER_MAP.get('pub-eglence')!;
  } else if (book.isAiGenerated || book.mainCategory === 'yapay-zeka') {
    pub = PUBLISHER_MAP.get('pub-yz')!;
  } else if (
    book.mainCategory === 'hedef-kitle' ||
    book.ageGroups.includes('0-5') ||
    book.ageGroups.includes('5-10')
  ) {
    pub = PUBLISHER_MAP.get('pub-cocuk')!;
  } else if (book.mainCategory === 'turk-film' || book.tvSeriesInfo?.mediaType === 'film') {
    pub = PUBLISHER_MAP.get('pub-sinema')!;
  } else if (
    book.subGenre === 'Roman - Fantastik' ||
    book.subGenre === 'Roman - Bilim Kurgu' ||
    book.subGenre === 'Roman - Polisiye' ||
    book.subGenre === 'Roman - Gerilim' ||
    book.subGenre === 'Gençlik (Young Adult)' ||
    book.subGenre === 'Çizgi Roman ve Manga'
  ) {
    pub = PUBLISHER_MAP.get('pub-pegasus')!;
  } else if (book.subGenre === 'Şiir' || book.subGenre === 'Deneme' || book.subGenre === 'Tiyatro (Oyun)') {
    pub = PUBLISHER_MAP.get('pub-yky')!;
  } else if (
    book.subGenre === 'Bilim ve Felsefe' ||
    book.subGenre === 'Tarih ve Araştırma-İnceleme' ||
    book.subGenre === 'Gezi Yazısı (Seyahatname)'
  ) {
    pub = PUBLISHER_MAP.get('pub-iletisim')!;
  } else if (
    (book.subGenre === 'Roman - Aşk' ||
      book.subGenre === 'Roman - Psikolojik' ||
      book.subGenre === 'Öykü (Hikâye)') &&
    h % 3 === 0
  ) {
    pub = PUBLISHER_MAP.get('pub-can')!;
  } else if (
    TURKISH_FICTION_EXTRA_PUBS.length > 0 &&
    !book.isOriginalBook &&
    h % 4 === 1
  ) {
    // Spread non-original generated catalog books across prominent Turkish publishing houses too!
    pub = TURKISH_FICTION_EXTRA_PUBS[h % TURKISH_FICTION_EXTRA_PUBS.length];
  } else if (book.subGenre === 'Öykü (Hikâye)') {
    pub = PUBLISHER_MAP.get('pub-can')!;
  } else {
    pub = PUBLISHER_MAP.get('pub-isbank')!;
  }

  return { publisherId: pub.id, publisher: pub.name };
}

export function loadFollowedPublisherIds(): string[] {
  try {
    const raw = localStorage.getItem(FOLLOW_KEY);
    if (!raw) return [...DEFAULT_FOLLOWED];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...DEFAULT_FOLLOWED];
  } catch {
    return [...DEFAULT_FOLLOWED];
  }
}

export function saveFollowedPublisherIds(ids: string[]): void {
  try {
    localStorage.setItem(FOLLOW_KEY, JSON.stringify(ids));
  } catch {
    // ignore storage errors
  }
}

export function toggleFollowPublisher(id: string): string[] {
  const cur = loadFollowedPublisherIds();
  const next = cur.includes(id) ? cur.filter((x) => x !== id) : [id, ...cur];
  saveFollowedPublisherIds(next);
  return next;
}
