import { AgeGroup, Book, MoodTag, StoryBible } from '../types/book';

const PALETTES: Array<[string, string]> = [
  ['#881337', '#f43f5e'],
  ['#92400e', '#f59e0b'],
  ['#1e3a8a', '#3b82f6'],
  ['#064e3b', '#10b981'],
  ['#4c1d95', '#a855f7'],
  ['#7c2d12', '#fb923c'],
  ['#134e4a', '#14b8a6'],
  ['#312e81', '#6366f1']
];

interface MediaSeed {
  title: string;
  year: number;
  creator: string;
  emoji: string;
  moods: MoodTag[];
  ageGroups: AgeGroup[];
  hasSlang?: boolean;
  totalEpisodes?: number;
  seasons?: number;
  synopsis: string;
  bible: StoryBible;
}

const FILM_SEEDS: MediaSeed[] = [
  {
    title: 'Eşkıya',
    year: 1996,
    creator: 'Yavuz Turgul',
    emoji: '🏔️',
    moods: ['dram', 'heyecanli', 'nostaljik'],
    ageGroups: ['15-18', '18+'],
    hasSlang: true,
    synopsis: 'Otuz beş yıllık hapsin ardından özgürlüğüne kavuşan Baran’ın İstanbul’da eski dostu Berfo ile hesaplaşması ve genç Cumali ile kurduğu kader bağı.',
    bible: {
      characters: ['Baran', 'Cumali', 'Keje', 'Berfo', 'Emel'],
      setting: 'Cudi dağlarının eteklerinden Beyoğlu’nun arka sokaklarına ve Haliç kıyılarına uzanan sert bir İstanbul',
      centralConflict: 'Otuz beş yıl sonra değişen dünyada intikam, sadakat ve masumiyeti koruma mücadelesi',
      keyThemes: ['Vefa', 'İhanet', 'Kader', 'Büyük şehirde yabancılaşma'],
      iconicMoments: ['Baran’ın yıllar sonra Keje’nin sesini duyması', 'Tarlabaşı’ndaki yağmurlu gece takibi', 'Çatıda yıldızların altında verilen son karar']
    }
  },
  {
    title: 'Her Şey Çok Güzel Olacak',
    year: 1998,
    creator: 'Ömer Vargı & Mazhar Alanson',
    emoji: '🚗',
    moods: ['komik', 'dram', 'duygusal'],
    ageGroups: ['15-18', '18+'],
    hasSlang: true,
    synopsis: 'Hayalperest Altan ile düzenli hayat sürmeye çalışan ağabeyi Nuri’nin Bodrum’a uzanan trajikomik kardeşlik yolculuğu.',
    bible: {
      characters: ['Altan Çamlı', 'Nuri Çamlı', 'Ayla', 'Nusret'],
      setting: 'İstanbul’un barlarından Bodrum’un güneşli yollarına uzanan uzun bir asfalt serüveni',
      centralConflict: 'İki zıt kardeşin hayatta kalma çabası ve birbirlerine duydukları bastırılmış sevgi',
      keyThemes: ['Kardeşlik', 'Umut', 'Hayal kırıklığı', 'Mizah'],
      iconicMoments: ['Altan’ın bar açma hayali', 'Depodaki ecza krizi', 'Bodrum yolunda kardeşlerin yüzleşmesi']
    }
  },
  {
    title: 'Gemide',
    year: 1998,
    creator: 'Serdar Akar',
    emoji: '⚓',
    moods: ['dram', 'gizemli', 'dusundurucu'],
    ageGroups: ['18+'],
    hasSlang: true,
    synopsis: 'Karaköy açıklarında demirli bir kum kosterinde çalışan dört denizcinin tek bir gece içinde karanlık bir vicdan sınavına sürüklenişi.',
    bible: {
      characters: ['İdris Kaptan', 'Boksör', 'Kamil', 'Ali'],
      setting: 'Karaköy ve Laleli gecelerinin ardından paslı bir kum kosterinin dar kamaraları',
      centralConflict: 'Sıkışmış dört insanın korku, öfke ve güç dengeleri arasında savruluşu',
      keyThemes: ['Vicdan', 'Çaresizlik', 'Gerçekçilik', 'Karanlık gece'],
      iconicMoments: ['İdris Kaptan’ın güvertede sabahı beklemesi', 'Laleli’de kaybolan para arayışı', 'Kamaradaki sessiz hesaplaşma']
    }
  },
  {
    title: 'Masumiyet',
    year: 1997,
    creator: 'Zeki Demirkubuz',
    emoji: '🕯️',
    moods: ['dram', 'duygusal', 'dusundurucu'],
    ageGroups: ['18+'],
    synopsis: 'Hapisten çıkan Yusuf’un ucuz bir taşra otelinde tanıştığı Uğur ve Bekir’in karşılıksız aşkla örülü sarsıcı hayat hikâyesi.',
    bible: {
      characters: ['Yusuf', 'Bekir', 'Uğur', 'Zagor'],
      setting: 'İzmir Basmane ve Anadolu taşrasının neon ışıklı ucuz otel odaları',
      centralConflict: 'İnsanların kendi kaderleri sandığı saplantılı tutkularından kaçamaması',
      keyThemes: ['Kader', 'Karşılıksız sevda', 'Merhamet', 'Yalnızlık'],
      iconicMoments: ['Bekir’in otel odasındaki uzun itirafı', 'Yusuf’un küçük Çilem’e sahip çıkması', 'Tren istasyonundaki sessiz bekleyiş']
    }
  },
  {
    title: 'Ağır Roman',
    year: 1997,
    creator: 'Metin Kaçan & Mustafa Altıoklar',
    emoji: '🔪',
    moods: ['dram', 'heyecanli', 'romantik'],
    ageGroups: ['18+'],
    hasSlang: true,
    synopsis: 'Kolera Sokağı’nın hızlı yaşamında berber Gıli Gıli Salih’in Tina’ya duyduğu tutkulu aşk ve sokağın karanlık güçleriyle mücadelesi.',
    bible: {
      characters: ['Salih', 'Tina', 'Arap Sado', 'Reis', 'Orhan'],
      setting: 'İstanbul’un efsanevi Kolera Sokağı, tamirhaneler ve eski taş binalar',
      centralConflict: 'Sokağın geleneksel raconu ile acımasız rant düzeni arasındaki çarpışma',
      keyThemes: ['Sokak kültürü', 'Tutku', 'Cesaret', 'Dostluk'],
      iconicMoments: ['Arap Sado’nun Salih’e emaneti bırakması', 'Salih’in araba üzerinde sokağa dönüşü', 'Tina ile yağmur altındaki karşılaşma']
    }
  },
  {
    title: 'Vizontele',
    year: 2001,
    creator: 'Yılmaz Erdoğan & Ömer Faruk Sorak',
    emoji: '📺',
    moods: ['komik', 'nostaljik', 'duygusal'],
    ageGroups: ['10-15', '15-18', '18+'],
    synopsis: '1974 yılında Van’ın Gevaş ilçesine ilk televizyonun gelmesiyle kasaba halkının ve Deli Emin’in yaşadığı unutulmaz olaylar.',
    bible: {
      characters: ['Deli Emin', 'Belediye Başkanı Nazmi', 'Siti Ana', 'Latif', 'Cemil'],
      setting: '1974’ün karlı dağlarıyla çevrili sıcak Anadolu kasabası',
      centralConflict: 'Teknolojiyle tanışan kasabanın kendi değerlerini ve saflığını koruma çabası',
      keyThemes: ['Anadolu mizahı', 'Merak', 'Aile', 'Toplumsal değişim'],
      iconicMoments: ['Radyo tamircisi Emin’in antene tırmanması', 'Babanın mektup okuma sahnesi', 'Televizyonun ilk kez karlı ekrandan görüntü vermesi']
    }
  },
  {
    title: 'G.O.R.A.',
    year: 2004,
    creator: 'Cem Yılmaz & Ömer Faruk Sorak',
    emoji: '🛸',
    moods: ['komik', 'maceraci', 'heyecanli'],
    ageGroups: ['10-15', '15-18', '18+'],
    hasSlang: true,
    synopsis: 'Halıcı Arif’in uzaylılar tarafından G.O.R.A. gezegenine kaçırılması ve gezegeni kurtaracak dört elementi bularak Prenses Ceku’yla kaçış macerası.',
    bible: {
      characters: ['Arif Işık', 'Komutan Logar', 'Prenses Ceku', '216', 'Bob Marley Faruk'],
      setting: 'Kapadokya halı dükkânından G.O.R.A. gezegeninin fütüristik koridorlarına',
      centralConflict: 'Kurnaz ve esprili Arif’in yüksek teknolojiye karşı pratik Türk zekâsıyla verdiği mücadele',
      keyThemes: ['Bilim kurgu parodisi', 'Dostluk', 'Özgürlük', 'Mizah'],
      iconicMoments: ['Dört elementin aranışı', '216’nın insan olma hayali', 'Komutan Logar ile kontrol odası düellosu']
    }
  },
  {
    title: 'Babam ve Oğlum',
    year: 2005,
    creator: 'Çağan Irmak',
    emoji: '🌾',
    moods: ['duygusal', 'dram', 'nostaljik'],
    ageGroups: ['10-15', '15-18', '18+'],
    synopsis: 'Sadık’ın yıllar sonra küçük oğlu Deniz’i alıp küskün olduğu babası Hüseyin Efendi’nin Ege’deki çiftliğine dönüşü.',
    bible: {
      characters: ['Sadık', 'Hüseyin Efendi', 'Deniz', 'Hanife', 'Salim'],
      setting: 'Ege’nin zeytinliklerle çevrili taş çiftlik evi ve rüzgârlı tarlaları',
      centralConflict: 'Baba ile oğul arasındaki yıllanmış kırgınlığın, torun Deniz üzerinden sevgiyle iyileşmesi',
      keyThemes: ['Baba-oğul sevgisi', 'Affetmek', 'Aile bağları', 'Veda'],
      iconicMoments: ['Hüseyin Efendi’nin "Ona bir oda ver" haykırışı', 'Küçük Deniz’in çizgi roman dünyası', 'Çiftlik bahçesindeki son kucaklaşma']
    }
  },
  {
    title: 'Organize İşler',
    year: 2005,
    creator: 'Yılmaz Erdoğan',
    emoji: '🕶️',
    moods: ['komik', 'heyecanli', 'maceraci'],
    ageGroups: ['15-18', '18+'],
    hasSlang: true,
    synopsis: 'İstanbul’un hareketli yeraltı dünyasında Asım Noyan’ın çetesi ile şanssız komedyen Süpermen Samet’in kesişen yolları.',
    bible: {
      characters: ['Asım Noyan', 'Süpermen Samet', 'Müslüm Duralmaz', 'Umut Ocak', 'Tugay'],
      setting: 'Boğaz köprüsünden Kadıköy ve Beyoğlu sokaklarına dinamik İstanbul',
      centralConflict: 'Küçük dolandırıcılık oyunlarının büyük mafya hesaplaşmalarına dönüşmesi',
      keyThemes: ['Şehir kurnazlığı', 'Dostluk', 'Aksiyon', 'Mizah'],
      iconicMoments: ['Samet’in Süpermen kostümüyle sahneye çıkışı', 'Araba hırsızlığı zinciri', 'Köprü altındaki son pazarlık']
    }
  },
  {
    title: 'Hokkabaz',
    year: 2006,
    creator: 'Cem Yılmaz & Ali Taner Baltacı',
    emoji: '🎩',
    moods: ['komik', 'duygusal', 'dram'],
    ageGroups: ['10-15', '15-18', '18+'],
    synopsis: 'Kendini sihirbaz sanan İskender, dostu Maradona ve inatçı babası Sait’in İstanbul’dan Trakya’ya uzanan turne hikâyesi.',
    bible: {
      characters: ['İskender', 'Sait', 'Maradona', 'Fatma'],
      setting: 'İstanbul’un eski sahnelerinden Trakya kasabalarının düğün salonlarına',
      centralConflict: 'Başarısızlıklarla sınanan bir oğulun babasının takdirini kazanma özlemi',
      keyThemes: ['Baba-oğul ilişkisi', 'Hayaller', 'Sabır', 'İllüzyon'],
      iconicMoments: ['Kaybolan gelin numarası', 'Sait’in oğlunun gösterisini gizlice izlemesi', 'Trakya yolundaki karavan sohbeti']
    }
  },
  {
    title: 'Kabadayı',
    year: 2007,
    creator: 'Ömer Vargı & Yavuz Turgul',
    emoji: '🧥',
    moods: ['dram', 'heyecanli', 'duygusal'],
    ageGroups: ['15-18', '18+'],
    hasSlang: true,
    synopsis: 'Eski kabadayılardan Ali Osman’ın yıllar sonra varlığını öğrendiği oğlu Murat’ı acımasız Devran’dan koruma mücadelesi.',
    bible: {
      characters: ['Ali Osman', 'Devran', 'Murat', 'Karaca', 'Sürmeli'],
      setting: 'Eski İstanbul kahvehaneleri, pavyonlar ve modern gece kulüpleri',
      centralConflict: 'Eski usul racon ile yeni nesil acımasızlığın baba sevgisi uğruna çarpışması',
      keyThemes: ['Onur', 'Babalık', 'Fedakârlık', 'İki kuşağın çatışması'],
      iconicMoments: ['Ali Osman’ın Sürmeli ile dertleşmesi', 'Devran’ın bara gelişi', 'Baba ile oğulun fırtınalı yüzleşmesi']
    }
  },
  {
    title: 'Beyaz Melek',
    year: 2007,
    creator: 'Mahsun Kırmızıgül',
    emoji: '🕊️',
    moods: ['duygusal', 'dram', 'ilham-verici'],
    ageGroups: ['10-15', '15-18', '18+'],
    synopsis: 'Kanser hastası babaları Ahmet’i yaşatmak için Diyarbakır’dan İstanbul’a gelen iki kardeşin bir huzurevindeki yaşlılarla kurduğu dokunaklı bağ.',
    bible: {
      characters: ['Ahmet', 'Ali', 'Reşat', 'Yaşar Hoca', 'Mala Ahmet'],
      setting: 'İstanbul’daki sakin bir huzurevi ve Diyarbakır’ın sıcak taş avluları',
      centralConflict: 'Yalnızlığa terk edilmiş yaşlıların sevgi ve dayanışmayla yeniden hayata tutunması',
      keyThemes: ['Vefa', 'Yaşlılık', 'Dostluk', 'İnsan sevgisi'],
      iconicMoments: ['Huzurevi sakinlerinin Diyarbakır’a yolculuğu', 'Yaşar Hoca’nın keman çaldığı akşam', 'Köy meydanındaki karşılamalar']
    }
  },
  {
    title: 'Issız Adam',
    year: 2008,
    creator: 'Çağan Irmak',
    emoji: '💿',
    moods: ['romantik', 'duygusal', 'nostaljik'],
    ageGroups: ['18+'],
    synopsis: 'Modern hayatın yalnızlığında kendi kabuğuna çekilen Alper ile sade ve sıcak Ada’nın 70’lik plaklar eşliğindeki kırılgan aşkı.',
    bible: {
      characters: ['Alper', 'Ada', 'Alper’in Annesi', 'Ayla'],
      setting: 'Beyoğlu’nun sahafları, plak dükkânları ve Nişantaşı’ndaki şık mutfaklar',
      centralConflict: 'Bağlanma korkusu ile gerçek sevgiyi kaybetme acısı arasındaki içsel savaş',
      keyThemes: ['Modern yalnızlık', 'Nostalji', 'Aşk', 'Pişmanlık'],
      iconicMoments: ['Sahaf dükkânında ilk karşılaşma', 'Mutfakta yapılan havuçlu tarçınlı kek', 'Yıllar sonra sinema fuayesindeki veda']
    }
  },
  {
    title: 'A.R.O.G',
    year: 2008,
    creator: 'Cem Yılmaz & Ali Taner Baltacı',
    emoji: '🦕',
    moods: ['komik', 'maceraci', 'heyecanli'],
    ageGroups: ['10-15', '15-18', '18+'],
    hasSlang: true,
    synopsis: 'Logar tarafından bir milyon yıl öncesine gönderilen Arif’in taş devri kabilelerine medeniyeti ve futbolu öğretme macerası.',
    bible: {
      characters: ['Arif', 'Logar', 'Kaaya', 'Taşo', 'Mimi'],
      setting: 'Tarih öncesi mağaralar, dinozor vadisi ve taş devri futbol sahası',
      centralConflict: 'Zaman makinesi olmadan geçmişte mahsur kalan Arif’in geleceğe dönme çabası',
      keyThemes: ['Zaman yolculuğu', 'İcatlar', 'Dayanışma', 'Komedi'],
      iconicMoments: ['Ateşin ve tekerleğin esprili icadı', 'Kabileler arası büyük futbol maçı', 'Dinozorla kovalamaca']
    }
  },
  {
    title: 'Recep İvedik',
    year: 2008,
    creator: 'Togan Gökbakar & Şahan Gökbakar',
    emoji: '😂',
    moods: ['komik', 'maceraci'],
    ageGroups: ['15-18', '18+'],
    hasSlang: true,
    synopsis: 'Sokakta bulduğu cüzdanı sahibine teslim etmek için Antalya’daki lüks bir otele giden Recep’in çocukluk aşkı Sibel’le karşılaşması.',
    bible: {
      characters: ['Recep İvedik', 'Sibel', 'Muhsin Başaran', 'Biletçi'],
      setting: 'Güngören’deki apartman dairesinden Antalya’daki beş yıldızlı tatil köyüne',
      centralConflict: 'Kendi kurallarıyla yaşayan dobra Recep’in lüks otel dünyasıyla komik çarpışması',
      keyThemes: ['Mizah', 'Dürüstlük', 'Çocukluk aşkı', 'Kültür çatışması'],
      iconicMoments: ['Açık büfe kahvaltı sahnesi', 'Otelde yoga dersi karmaşası', 'Sibel’in cüzdanı geri alması']
    }
  },
  {
    title: 'Devrim Arabaları',
    year: 2008,
    creator: 'Tolga Örnek',
    emoji: '🚘',
    moods: ['ilham-verici', 'dram', 'nostaljik'],
    ageGroups: ['10-15', '15-18', '18+'],
    synopsis: '1961 yılında 23 Türk mühendisin yalnızca 130 günde ilk yerli otomobili üretmek için imkânsızlıklara karşı verdiği gerçek mücadele.',
    bible: {
      characters: ['Gündüz', 'Uğur', 'Necati', 'Sami', 'Latif'],
      setting: 'Eskişehir Demiryolu Fabrikası’nın dökümhanesi ve Ankara’nın tören alanı',
      centralConflict: 'Zaman darlığı, bütçe kıtlığı ve bürokratik önyargılara karşı mühendislik azmi',
      keyThemes: ['Mühendislik tutkusu', 'Millî irade', 'Ekip ruhu', 'Tarih'],
      iconicMoments: ['Motor bloğunun döküm gecesi', 'Atölyede sabahlanan uykusuz nöbetler', '29 Ekim sabahı otomobilin yürütülmesi']
    }
  },
  {
    title: 'Nefes: Vatan Sağolsun',
    year: 2009,
    creator: 'Levent Semerci',
    emoji: '🏔️',
    moods: ['dram', 'heyecanli', 'duygusal'],
    ageGroups: ['15-18', '18+'],
    synopsis: '2.365 rakımlı Karabal Tepesi röle istasyonunu korumakla görevli bir komando timinin ve Yüzbaşı Mete’nin zorlu kış nöbeti.',
    bible: {
      characters: ['Yüzbaşı Mete', 'Barış', 'Turhan', 'Doktor', 'Zeynep'],
      setting: 'Güneydoğu dağlarının karlı zirvesindeki Karabal Karakolu',
      centralConflict: 'Dondurucu soğuk, özlem ve sürekli tehlike altında görev bilinci',
      keyThemes: ['Vatan sevgisi', 'Kardeşlik', 'Sabır', 'Fedakârlık'],
      iconicMoments: ['Yüzbaşı Mete’nin telsiz başındaki uyuyamama konuşması', 'Kar altındaki gece nöbetleri', 'Eve edilen telefon görüşmeleri']
    }
  },
  {
    title: 'Güneşi Gördüm',
    year: 2009,
    creator: 'Mahsun Kırmızıgül',
    emoji: '☀️',
    moods: ['dram', 'duygusal', 'dusundurucu'],
    ageGroups: ['15-18', '18+'],
    synopsis: 'Köylerinden göç etmek zorunda kalan Altun ailesinin İstanbul ve Norveç’e uzanan parçalanmış umut hikâyesi.',
    bible: {
      characters: ['Ramo', 'Mamo', 'Davut', 'Serhat', 'Kadri'],
      setting: 'Doğu’daki dağ köyünden İstanbul’un varoşlarına ve karlı Norveç kıyılarına',
      centralConflict: 'Zorunlu göçün aynı ailenin fertlerini bambaşka kaderlere savurması',
      keyThemes: ['Göç', 'Aile', 'Kardeşlik', 'Barış özlemi'],
      iconicMoments: ['Köyden ayrılış gecesi', 'İstanbul sokaklarında ayakta kalma çabası', 'Çocukların yeniden güneşi gördüğü an']
    }
  },
  {
    title: 'Eyyvah Eyvah',
    year: 2010,
    creator: 'Hakan Algül & Ata Demirer',
    emoji: '🎷',
    moods: ['komik', 'romantik', 'duygusal'],
    ageGroups: ['10-15', '15-18', '18+'],
    synopsis: 'Bozcaadalı klarnetçi Hüseyin Badem’in gerçek babasını bulmak için İstanbul’a gidip şarkıcı Firuzan ile dost olması.',
    bible: {
      characters: ['Hüseyin Badem', 'Firuzan', 'Müjgan', 'Dede', 'Naciye Nine'],
      setting: 'Geyikli ve Bozcaada’nın rüzgârlı kıyılarından İstanbul’un müzikli meyhanelerine',
      centralConflict: 'Saf yürekli bir taşra müzisyeninin büyük şehirde köklerini ve aşkını araması',
      keyThemes: ['Müzik', 'Dostluk', 'Aile kökeni', 'Sıcak komedi'],
      iconicMoments: ['Hüseyin’in klarnetle Firuzan’a eşlik etmesi', 'Hemşire Müjgan ile iskeledeki sohbet', 'Babasının kapısını çaldığı an']
    }
  },
  {
    title: 'Yahşi Batı',
    year: 2010,
    creator: 'Ömer Faruk Sorak & Cem Yılmaz',
    emoji: '🤠',
    moods: ['komik', 'maceraci', 'heyecanli'],
    ageGroups: ['10-15', '15-18', '18+'],
    hasSlang: true,
    synopsis: '1881 yılında Osmanlı elçisi Aziz Vefa ve Lemi Galip’in ABD Başkanı’na hediye elmas götürürken Vahşi Batı’da başlarına gelenler.',
    bible: {
      characters: ['Aziz Vefa', 'Lemi Galip', 'Şerif Lloyd', 'Suzan', 'Johnny'],
      setting: '1880’lerin tozlu Vahşi Batı kasabaları ve Kızılderili obaları',
      centralConflict: 'Soyulan iki Osmanlı beyefendisinin elması geri almak için ödül avcılığı yapması',
      keyThemes: ['Tarihi mizah', 'Macera', 'Kültür karşılaşması', 'Dostluk'],
      iconicMoments: ['Trende elmasın çalınması', 'Vahşi Batı salonunda düello', 'Kızılderili kabilesiyle kurulan dostluk']
    }
  },
  {
    title: 'Av Mevsimi',
    year: 2010,
    creator: 'Yavuz Turgul',
    emoji: '🔍',
    moods: ['gizemli', 'dram', 'heyecanli'],
    ageGroups: ['15-18', '18+'],
    synopsis: 'Tecrübeli polis "Avcı" Ferman, "Deli" İdris ve çaylak Hasan’ın genç bir kızın cinayetini çözerken İstanbul’un karanlık yüzüyle karşılaşması.',
    bible: {
      characters: ['Ferman', 'İdris', 'Hasan', 'Battal Çolakzade', 'Asiye'],
      setting: 'Sisli Boğaz kıyıları, Karadeniz sahili ve İstanbul’un görkemli malikâneleri',
      centralConflict: 'Aynı ekip içindeki üç polisin hem karmaşık bir cinayeti hem kendi özel dertlerini çözme çabası',
      keyThemes: ['Adalet', 'Sadakat', 'Suç ve vicdan', 'Polisiye'],
      iconicMoments: ['Karadeniz türküsü eşliğindeki hüzünlü akşam', 'Ferman’ın sezgisiyle bulduğu ipucu', 'Battal Bey’in konağındaki son sorgu']
    }
  },
  {
    title: 'Aşk Tesadüfleri Sever',
    year: 2011,
    creator: 'Ömer Faruk Sorak',
    emoji: '📷',
    moods: ['romantik', 'duygusal', 'nostaljik'],
    ageGroups: ['15-18', '18+'],
    synopsis: 'Aynı gün Ankara’da doğan Özgür ve Deniz’in çocukluktan yetişkinliğe kadar birbirinden habersiz defalarca kesişen kaderleri.',
    bible: {
      characters: ['Özgür', 'Deniz', 'Yılmaz', 'İnci', 'Nergis'],
      setting: '1977 Ankara sokakları ve 2000’lerin İstanbul fotoğraf stüdyoları',
      centralConflict: 'Zaman ve tesadüflerin iki kalbi sürekli yakınlaştırıp sınaması',
      keyThemes: ['Kader', 'Tesadüf', 'İlk aşk', 'Zamanın akışı'],
      iconicMoments: ['Doğum hastanesinde yan yana duran beşikler', 'Çocukluk fotoğrafındaki gizli detay', 'Konser sahnesindeki büyük buluşma']
    }
  },
  {
    title: 'Bir Zamanlar Anadolu’da',
    year: 2011,
    creator: 'Nuri Bilge Ceylan',
    emoji: '🌘',
    moods: ['dusundurucu', 'gizemli', 'dram'],
    ageGroups: ['18+'],
    synopsis: 'Keskin bozkırında bir cesedin yerini bulmak için sabaha kadar süren arama sırasında savcı, doktor ve komiserin içsel yolculuğu.',
    bible: {
      characters: ['Doktor Cemal', 'Savcı Nusret', 'Komiser Naci', 'Kenan', 'Arap Ali'],
      setting: 'Kırıkkale Keskin’in gece karanlığındaki bozkırı, çeşmeler ve muhtar evi',
      centralConflict: 'İnsan doğasındaki saklı suçluluk, sessizlik ve hakikat arayışı',
      keyThemes: ['Hakikat', 'İnsan psikolojisi', 'Bürokrasi', 'Doğa'],
      iconicMoments: ['Muhtarın kızının fenerle çay dağıtması', 'Rüzgârla yuvarlanan elmalar', 'Sabah otopsi odasındaki sessiz keşif']
    }
  },
  {
    title: 'Dedemin İnsanları',
    year: 2011,
    creator: 'Çağan Irmak',
    emoji: '🌊',
    moods: ['nostaljik', 'duygusal', 'dram'],
    ageGroups: ['10-15', '15-18', '18+'],
    synopsis: 'Mübadele ile Girit’ten Ege’ye göç eden Mehmet Bey’in torunu Ozan’a köklerini, hoşgörüyü ve denize bırakılan mektupları öğretmesi.',
    bible: {
      characters: ['Mehmet Bey', 'Ozan', 'Perihan', 'Bülent', 'Cemile'],
      setting: '1980 darbesi öncesinde küçük bir Ege sahil kasabası ve Girit anıları',
      centralConflict: 'Kimlik, memleket hasreti ve iki yaka arasındaki insanlık bağları',
      keyThemes: ['Mübadele', 'Memleket hasreti', 'Dede-torun sevgisi', 'Hoşgörü'],
      iconicMoments: ['Şişelere konulup denize bırakılan mektuplar', 'Ozan’ın sınıf arkadaşlarıyla yüzleşmesi', 'Dedenin torununa veda konuşması']
    }
  },
  {
    title: 'Fetih 1453',
    year: 2012,
    creator: 'Faruk Aksoy',
    emoji: '🏰',
    moods: ['heyecanli', 'maceraci', 'ilham-verici'],
    ageGroups: ['10-15', '15-18', '18+'],
    synopsis: 'Genç Sultan II. Mehmed’in İstanbul’u fethetme kararlılığı, Şahi toplarının dökülüşü ve Ulubatlı Hasan’ın destansı mücadelesi.',
    bible: {
      characters: ['Fatih Sultan Mehmed', 'Ulubatlı Hasan', 'Era', 'Urban Usta', 'Çandarlı Halil'],
      setting: 'Edirne sarayı, Boğazhisarı ve 1453 Konstantinopolis surları',
      centralConflict: 'Çağ açıp çağ kapatan büyük kuşatmada strateji, sabır ve cesaret sınavı',
      keyThemes: ['Tarih', 'Liderlik', 'Kararlılık', 'Destan'],
      iconicMoments: ['Gemilerin karadan Haliç’e indirilmesi', 'Şahi topunun ateşlenmesi', 'Surlara sancağın dikilmesi']
    }
  },
  {
    title: 'Kelebeğin Rüyası',
    year: 2013,
    creator: 'Yılmaz Erdoğan',
    emoji: '🦋',
    moods: ['duygusal', 'romantik', 'nostaljik'],
    ageGroups: ['15-18', '18+'],
    synopsis: '1941 Zonguldak’ında genç şairler Rüştü Onur ve Muzaffer Tayyip Uslu’nun vereme ve yoksulluğa karşı şiirle direnen hayatları.',
    bible: {
      characters: ['Muzaffer Tayyip Uslu', 'Rüştü Onur', 'Suzan Özsoy', 'Behçet Necatigil', 'Mediha'],
      setting: '1940’ların kömür kokan Zonguldak sokakları, tren istasyonu ve Heybeliada',
      centralConflict: 'İki genç şairin yaşam kısa olsa bile şiir ve aşkla ölümsüz kalma çabası',
      keyThemes: ['Şiir', 'Dostluk', 'Gençlik', 'Aşk'],
      iconicMoments: ['Suzan için yazılan şiir yarışı', 'Behçet Hoca’nın sınıftaki edebiyat dersi', 'Vapurdaki son veda dizeleri']
    }
  },
  {
    title: 'Düğün Dernek',
    year: 2013,
    creator: 'Selçuk Aydemir',
    emoji: '🎺',
    moods: ['komik', 'heyecanli'],
    ageGroups: ['10-15', '15-18', '18+'],
    hasSlang: true,
    synopsis: 'Sivaslı İsmail’in oğlu Tarık’ın ani düğün kararı üzerine dört arkadaşın imece usulü düğün yapma mücadelesi.',
    bible: {
      characters: ['İsmail', 'Tüpçü Fikret', 'Çetin', 'Saffet', 'Tarık'],
      setting: 'Sivas’ın sıcak köy sokakları, fırın ve düğün meydanı',
      centralConflict: 'Parasız ve hazırlıksız dört kafadarın on gün içinde kusursuz düğün organize etme telaşı',
      keyThemes: ['Köy dayanışması', 'Dostluk', 'Kahkaha', 'Aile'],
      iconicMoments: ['Oteldeki kayıp damat krizi', 'Halay ve davul-zurna sahneleri', 'Düğün sabahı son dakika kurtarışı']
    }
  },
  {
    title: 'Kış Uykusu',
    year: 2014,
    creator: 'Nuri Bilge Ceylan',
    emoji: '🏔️',
    moods: ['dusundurucu', 'dram'],
    ageGroups: ['18+'],
    synopsis: 'Kapadokya’da küçük bir otel işleten eski tiyatrocu Aydın’ın eşi Nihal ve kız kardeşi Necla ile derin felsefi hesaplaşması.',
    bible: {
      characters: ['Aydın', 'Nihal', 'Necla', 'İsmail', 'Hamdi Hoca'],
      setting: 'Karlar altındaki Kapadokya’nın kaya oteli Othello ve taş evleri',
      centralConflict: 'İyi niyet ve vicdan maskesi altında yaşanan sınıfsal ve duygusal uçurumlar',
      keyThemes: ['Vicdan', 'Kibir', 'Evlilik', 'Aydın sorumluluğu'],
      iconicMoments: ['İlyas’ın araba camını kırması', 'Aydın ile Nihal’in şömine başındaki gece tartışması', 'Paranın sobaya atıldığı an']
    }
  },
  {
    title: 'Unutursam Fısılda',
    year: 2014,
    creator: 'Çağan Irmak',
    emoji: '🎙️',
    moods: ['duygusal', 'nostaljik', 'romantik'],
    ageGroups: ['15-18', '18+'],
    synopsis: 'Gençliğinde şöhretin zirvesine çıkan Ayperi’nin yıllar sonra ablası Hanife ile geçmişin kırgınlıklarını onarması.',
    bible: {
      characters: ['Ayperi', 'Tarık', 'Hanife', 'Erhan', 'Kemal'],
      setting: '70’lerin İzmir kasabasından İstanbul plak stüdyolarına',
      centralConflict: 'Şöhret, aşk ve kardeşlik arasında yapılan seçimlerin yıllar sonraki bedeli',
      keyThemes: ['Müzik', 'Kardeşlik', 'Hafıza', 'Bağışlama'],
      iconicMoments: ['Ayperi’nin ilk sahne heyecanı', 'Stüdyoda kaydedilen unutulmaz şarkı', 'İki kız kardeşin yıllar sonraki barışması']
    }
  },
  {
    title: 'Mucize',
    year: 2015,
    creator: 'Mahsun Kırmızıgül',
    emoji: '🏫',
    moods: ['ilham-verici', 'duygusal', 'komik'],
    ageGroups: ['10-15', '15-18', '18+'],
    synopsis: '1960’larda Egeli öğretmen Mahir’in okulsuz bir dağ köyüne atanması ve engelli Aziz’in hayatındaki mucizevi değişim.',
    bible: {
      characters: ['Mahir Öğretmen', 'Aziz', 'Mızgın', 'Maksut', 'Muhtar'],
      setting: '1960’ların karlı doğu dağ köyü ve sıcak taş okul binası',
      centralConflict: 'Eğitim ışığının imkânsızlıkları ve önyargıları sevgiyle yenmesi',
      keyThemes: ['Öğretmenlik', 'Sevgi', 'Azim', 'İyilik'],
      iconicMoments: ['Köylülerin el birliğiyle okul inşa etmesi', 'Mahir Öğretmen’in Aziz’e okuma yazma öğretmesi', 'Yıllar sonra köye muhteşem dönüş']
    }
  },
  {
    title: 'Dağ 2',
    year: 2016,
    creator: 'Alper Çağlar',
    emoji: '🎖️',
    moods: ['heyecanli', 'maceraci', 'dram'],
    ageGroups: ['15-18', '18+'],
    synopsis: 'Özel Kuvvetler timi Fırtına Getiren’in gazeteci Ceyda Balaban’ı kurtarmak için girdiği sınır ötesi operasyon ve Oğuz ile Bekir’in sarsılmaz kardeşliği.',
    bible: {
      characters: ['Bekir', 'Oğuz', 'Yüzbaşı Veysel', 'Astsubay Eşref', 'Ceyda Balaban'],
      setting: 'Çöl ve dağ geçitlerinde yüksek riskli kurtarma hattı',
      centralConflict: 'Ölümle burun buruna bir görevde insanlığı ve silah arkadaşlığını koruma',
      keyThemes: ['Silah arkadaşlığı', 'Cesaret', 'Fedakârlık', 'Kahramanlık'],
      iconicMoments: ['Fırtına Getiren timinin helikopter intikali', 'Köy savunmasındaki kritik karar', 'Oğuz ve Bekir’in omuz omuza direnişi']
    }
  },
  {
    title: 'Ayla',
    year: 2017,
    creator: 'Can Ulkay',
    emoji: '🌙',
    moods: ['duygusal', 'dram', 'ilham-verici'],
    ageGroups: ['10-15', '15-18', '18+'],
    synopsis: '1950 Kore Savaşı’nda Astsubay Süleyman Dilbirliği’nin donmak üzereyken bulduğu kimsesiz Koreli kız çocuğu Ayla ile ömürlük baba-kız bağı.',
    bible: {
      characters: ['Süleyman Dilbirliği', 'Küçük Ayla', 'Ali', 'Mesut', 'Nimet'],
      setting: '1950 Kore cephesindeki Türk Tugayı ve 60 yıl sonraki Seul parkı',
      centralConflict: 'Savaşın ortasında filizlenen saf sevginin 60 yıllık ayrılığa rağmen sönmemesi',
      keyThemes: ['Merhamet', 'Savaş ve insanlık', 'Sözünü tutmak', 'Baba-kız sevgisi'],
      iconicMoments: ['Ay ışığı altında küçük kızın bulunması', 'Bavulda Ayla’yı gemiye bindirme girişimi', '60 yıl sonra gözyaşları içinde kavuşma']
    }
  },
  {
    title: 'Aile Arasında',
    year: 2017,
    creator: 'Ozan Açıktan & Gülse Birsel',
    emoji: '💐',
    moods: ['komik', 'romantik', 'huzurlu'],
    ageGroups: ['10-15', '15-18', '18+'],
    synopsis: 'Aynı gün terk edilen Fikret ile Solmaz’ın, Solmaz’ın kızı Zeynep’in Adanalı ailesine karşı sahte bir baba ve aile oyunu kurması.',
    bible: {
      characters: ['Fikret', 'Solmaz', 'Necati', 'Mihriban', 'Zeynep'],
      setting: 'İstanbul’daki müzikhol sahnelerinden Adana’nın kebaplı, coşkulu konaklarına',
      centralConflict: 'Yalanla başlayan sahte aile tiyatrosunun gerçek bir sevgiye dönüşmesi',
      keyThemes: ['Aile sıcaklığı', 'Komedi', 'Dayanışma', 'İkinci şans'],
      iconicMoments: ['Emniyet müdürü rolündeki Fikret’in terlemesi', 'Adana’da kebap sofrası sorgusu', 'Nikâh masasında gerçeğin itirafı']
    }
  },
  {
    title: 'Müslüm',
    year: 2018,
    creator: 'Ketche & Can Ulkay',
    emoji: '🎤',
    moods: ['dram', 'duygusal', 'nostaljik'],
    ageGroups: ['15-18', '18+'],
    synopsis: 'Şanlıurfa’dan Adana’ya uzanan zorlu çocukluğundan Muhterem Nur’a olan büyük aşkına, Müslüm Gürses’in gerçek yaşam öyküsü.',
    bible: {
      characters: ['Müslüm Akbaş', 'Muhterem Nur', 'Limoncu Ali', 'Emine', 'Mehmet'],
      setting: 'Şanlıurfa, Adana Halkevi, çay bahçeleri ve İstanbul sahneleri',
      centralConflict: 'Derin acıları müziğe dönüştürerek milyonların sesi olan bir sanatçının yaşam direnci',
      keyThemes: ['Müzik', 'Aşk', 'Sabır', 'Biyografi'],
      iconicMoments: ['Adana çay bahçesinde ilk kez şarkı söylemesi', 'Limoncu Ali’nin müzik dersleri', 'Muhterem Nur ile turne otobüsünde tanışma']
    }
  },
  {
    title: 'Ahlat Ağacı',
    year: 2018,
    creator: 'Nuri Bilge Ceylan',
    emoji: '🌳',
    moods: ['dusundurucu', 'dram', 'nostaljik'],
    ageGroups: ['15-18', '18+'],
    synopsis: 'Üniversiteden mezun olup Çanakkale’ye dönen genç yazar Sinan’ın kitabını bastırma çabası ve borç içindeki babası İdris ile yüzleşmesi.',
    bible: {
      characters: ['Sinan', 'İdris', 'Asuman', 'Hatice', 'Süleyman'],
      setting: 'Çan ilçesinin sokakları, eski kitapçı, kır kahvesi ve susuz kuyu',
      centralConflict: 'Taşradan kaçmaya çalışan idealist bir gencin babasına benzediğini fark etmesi',
      keyThemes: ['Baba-oğul', 'Edebiyat hayali', 'Taşra', 'Kuşak çatışması'],
      iconicMoments: ['Hatice ile çeşme başındaki karşılaşma', 'Yazar Süleyman ile köprü üstü tartışması', 'Kuyunun başında babanın emeğini görmesi']
    }
  },
  {
    title: '7. Koğuştaki Mucize',
    year: 2019,
    creator: 'Mehmet Ada Öztekin',
    emoji: '🎒',
    moods: ['duygusal', 'dram', 'ilham-verici'],
    ageGroups: ['10-15', '15-18', '18+'],
    synopsis: '1983’te işlemediği bir suçtan idama mahkûm edilen saf kalpli Memo’nun, kızı Ova’ya kavuşmak için koğuş arkadaşlarıyla kurduğu umut.',
    bible: {
      characters: ['Memo', 'Ova', 'Askorozlu', 'Yusuf Ağa', 'Fatma Nine'],
      setting: 'Ege kasabası ve 7. Koğuş’un taş duvarları',
      centralConflict: 'Adaletsizliğe karşı masumiyetin ve baba-kız sevgisinin direnişi',
      keyThemes: ['Masumiyet', 'Adalet', 'Baba sevgisi', 'Mucize'],
      iconicMoments: ['Ova’nın gizlice 7. Koğuş’a girmesi', 'Koğuş arkadaşlarının Memo’ya sahip çıkması', '"Lingo lingo şişeler" vedası']
    }
  },
  {
    title: 'Cep Herkülü: Naim Süleymanoğlu',
    year: 2019,
    creator: 'Özer Feyzioğlu',
    emoji: '🏋️',
    moods: ['ilham-verici', 'heyecanli', 'dram'],
    ageGroups: ['10-15', '15-18', '18+'],
    synopsis: 'Bulgaristan’daki zulümden kaçarak Türkiye’ye sığınan ve Seul 1988’de dünya rekorlarını altüst eden efsane halterci Naim Süleymanoğlu’nun hikâyesi.',
    bible: {
      characters: ['Naim Süleymanoğlu', 'Enver Türkileri', 'Süleyman', 'Hatice', 'Turgut Özal'],
      setting: 'Kırcaali’den Melbourne’a, Ankara’dan 1988 Seul Olimpiyat salonuna',
      centralConflict: 'Kendi ağırlığının üç katını kaldıran bir sporcunun özgürlük ve kimlik mücadelesi',
      keyThemes: ['Spor azmi', 'Özgürlük', 'Gurur', 'Tarih'],
      iconicMoments: ['İlk kez halteri omuzladığı çocukluk günü', 'Melbourne’da büyük kaçış', 'Seul’de 190 kilo silkme rekoru']
    }
  },
  {
    title: 'Bergen',
    year: 2022,
    creator: 'Caner Alper & Mehmet Binay',
    emoji: '🌹',
    moods: ['dram', 'duygusal'],
    ageGroups: ['18+'],
    synopsis: 'Konservatuvar hayalleriyle başlayan Belgin’in, arabesk müziğin unutulmaz sesi Bergen’e dönüşümü ve acılara karşı sahneye tutunuşu.',
    bible: {
      characters: ['Belgin (Bergen)', 'Sabahat', 'Halis', 'Nadire'],
      setting: 'Ankara konservatuvarı, Adana ve Mersin sahneleri',
      centralConflict: 'Sanat tutkusunun ve hayatta kalma iradesinin karanlık şiddete karşı mücadelesi',
      keyThemes: ['Kadın direnci', 'Müzik', 'Sanat', 'Hayatta kalma'],
      iconicMoments: ['Ankara’da çello çaldığı gençlik günleri', '"Acıların Kadını" albüm kaydı', 'Sahneye alkışlarla çıktığı gece']
    }
  },
  {
    title: 'Kurak Günler',
    year: 2022,
    creator: 'Emin Alper',
    emoji: '🏜️',
    moods: ['gizemli', 'heyecanli', 'dusundurucu'],
    ageGroups: ['18+'],
    synopsis: 'Susuzlukla boğuşan Yanıklar kasabasına yeni atanan idealist Savcı Emre’nin yerel güç odakları ve obruklarla çevrili gerilimli soruşturması.',
    bible: {
      characters: ['Savcı Emre', 'Murat', 'Başkan Selim', 'Şahin', 'Hakime Zeynep'],
      setting: 'Kurak, obruklu ve gergin Yanıklar kasabası',
      centralConflict: 'Hukuk idealizminin yerel çıkar ağları ve toplumsal baskıyla çarpışması',
      keyThemes: ['Hukuk', 'Gerilim', 'Yüzleşme', 'Çevre'],
      iconicMoments: ['Kasaba meydanında silah sesleri', 'Obruk kenarındaki keşif', 'Gazeteci Murat ile gece sohbeti']
    }
  },
  {
    title: 'Kuru Otlar Üstüne',
    year: 2023,
    creator: 'Nuri Bilge Ceylan',
    emoji: '❄️',
    moods: ['dusundurucu', 'dram'],
    ageGroups: ['18+'],
    synopsis: 'Doğu Anadolu’nun ücra bir köyünde zorunlu görev yapan resim öğretmeni Samet’in, meslektaşı Nuray ve öğrencisi Sevim ile karmaşık iç hesaplaşması.',
    bible: {
      characters: ['Samet', 'Nuray', 'Kenan', 'Sevim'],
      setting: 'Karlar altındaki İncesu köyü ve Erzurum yolları',
      centralConflict: 'Bencillik ile idealizm arasında sıkışan bir öğretmenin anlam arayışı',
      keyThemes: ['Yabancılaşma', 'Eğitim', 'İnsan doğası', 'Felsefe'],
      iconicMoments: ['Okul sobası başında sınıf sohbeti', 'Nuray ile akşam yemeği tartışması', 'Yaz güneşi altında Nemrut yürüyüşü']
    }
  },
  {
    title: 'Atatürk 1881 - 1919',
    year: 2023,
    creator: 'Mehmet Ada Öztekin',
    emoji: '🇹🇷',
    moods: ['ilham-verici', 'dram', 'nostaljik'],
    ageGroups: ['10-15', '15-18', '18+'],
    synopsis: 'Selanik’teki yetim çocuk Mustafa’nın askeri okul yıllarından Çanakkale Conkbayırı’na ve 19 Mayıs 1919’da Samsun’a uzanan liderlik destanı.',
    bible: {
      characters: ['Mustafa Kemal', 'Zübeyde Hanım', 'Makbule', 'Enver', 'Fikriye'],
      setting: 'Selanik, Manastır, Trablusgarp, Çanakkale siperleri ve Bandırma Vapuru',
      centralConflict: 'Dağılan bir imparatorluğun küllerinden yeni bir millet ve umut doğurma iradesi',
      keyThemes: ['Tarih', 'Liderlik', 'Vatan sevgisi', 'Özgürlük'],
      iconicMoments: ['Manastır’da tarih öğretmeniyle sohbet', 'Conkbayırı’nda "Size taarruzu değil ölmeyi emrediyorum"', '19 Mayıs sabahı Bandırma Vapuru’ndan bakış']
    }
  },
  {
    title: 'Lohusa',
    year: 2024,
    creator: 'Kıvanç Baruönü & Gupse Özay',
    emoji: '👶',
    moods: ['komik', 'duygusal', 'huzurlu'],
    ageGroups: ['15-18', '18+'],
    synopsis: 'İlk bebeklerini kucaklarına alan Burcu ve Onur’un uykusuz ilk kırk gün boyunca yaşadığı kahkaha ve duygu dolu anne-babalık serüveni.',
    bible: {
      characters: ['Burcu', 'Onur', 'İlayda', 'Fulya', 'Minik Bebek'],
      setting: 'Yeni anne-baba evi, hastane odası ve misafirlerle dolan salon',
      centralConflict: 'Uykusuzluk, misafir baskısı ve lohusalık kaygılarının sevgiyle aşılması',
      keyThemes: ['Annelik', 'Aile komedisi', 'Dayanışma', 'Yeni başlangıç'],
      iconicMoments: ['Hastaneden eve ilk dönüş telaşı', 'Gece yarısı bebek ağlaması nöbetleri', 'Kırkıncı gün kutlaması']
    }
  },
  {
    title: 'Kolpaçino',
    year: 2009,
    creator: 'Atıl İnaç & Şafak Sezer',
    emoji: '🃏',
    moods: ['komik', 'heyecanli'],
    ageGroups: ['18+'],
    hasSlang: true,
    synopsis: 'Özgür’ün kayınpederinin boş villasında başlayan sıradan bir gecenin, Sabri ve Ekrem Abi’nin katılımıyla kontrolden çıkan komedisi.',
    bible: {
      characters: ['Özgür', 'Sabri', 'Ekrem Abi', 'Tayfun', 'Şahin'],
      setting: 'Lüks bir villa, bahçe ve İstanbul geceleri',
      centralConflict: 'Küçük bir yalanın peş peşe büyüyen mafya yanlış anlamalarına dönüşmesi',
      keyThemes: ['Durum komedisi', 'Kurnazlık', 'Arkadaşlık', 'Kaotik gece'],
      iconicMoments: ['Villada elektriklerin kesilmesi', 'Sabri’nin efsanevi nutukları', 'Ekrem Abi ile bahçedeki yüzleşme']
    }
  },
  {
    title: 'Kutsal Damacana',
    year: 2007,
    creator: 'Kamil Aydın',
    emoji: '🚢',
    moods: ['komik', 'gizemli'],
    ageGroups: ['15-18', '18+'],
    hasSlang: true,
    synopsis: 'Eski gemici Fikret’in sahte papaz kılığına girip gerçekten cin çıkarma vakasıyla karşılaştığı absürt korku komedisi.',
    bible: {
      characters: ['Fikret', 'Asım', 'Deniz', 'Peder'],
      setting: 'İstanbul’daki eski kilise, konak ve mahalle kahvesi',
      centralConflict: 'Üçkâğıtçılık yapmaya çalışan Fikret’in gerçeküstü bir olayın ortasında kalması',
      keyThemes: ['Parodi', 'Komedi', 'Korku mizahı', 'Dostluk'],
      iconicMoments: ['Fikret’in gemici anıları', 'Konakta başlayan garip olaylar', 'Finaldeki komik kurtuluş']
    }
  },
  {
    title: 'Çalgı Çengi',
    year: 2011,
    creator: 'Selçuk Aydemir',
    emoji: '🥁',
    moods: ['komik', 'heyecanli'],
    ageGroups: ['15-18', '18+'],
    hasSlang: true,
    synopsis: 'Ankaralı düğün müzisyenleri Gürkan ve Salih’in gizli bir mafya düğününde çalarken kendilerini suç olayının ortasında bulmaları.',
    bible: {
      characters: ['Salih', 'Gürkan', 'Kamil', 'Mafya Babası'],
      setting: 'Ankara pavyonları, bodrum katı ve gece sokakları',
      centralConflict: 'Sadece müzik yapmak isteyen iki kuzenin mafyadan kurtulma çabası',
      keyThemes: ['Ankara mizahı', 'Kuzen dayanışması', 'Müzik', 'Absürt macera'],
      iconicMoments: ['Düğün öncesi prova konuşmaları', 'Bodrumdaki beklenmedik keşif', 'Sabaha karşı Ankara’da kaçış']
    }
  },
  {
    title: 'Ölümlü Dünya',
    year: 2018,
    creator: 'Ali Atay',
    emoji: '🥟',
    moods: ['komik', 'heyecanli', 'maceraci'],
    ageGroups: ['15-18', '18+'],
    hasSlang: true,
    synopsis: 'Haydarpaşa Garı’nda Anadolu Tat 1071 lokantasını işleten Mermer ailesinin nesillerdir sürdürdüğü gizli kiralık katillik mesleğinin açığa çıkması.',
    bible: {
      characters: ['Gazanfer', 'Serhan', 'Serbest', 'İlhami', 'Zafer', 'Begüm'],
      setting: 'Haydarpaşa lokantası, karavanlar ve İstanbul’un ara sokakları',
      centralConflict: 'Sıradan görünen kalabalık bir ailenin hem teşkilattan hem birbirinin dertlerinden kaçışı',
      keyThemes: ['Kara mizah', 'Aile bağları', 'Aksiyon komedi', 'Sadakat'],
      iconicMoments: ['Serbest’in efsanevi telefon görüşmesi', 'Lokantada mutfak toplantısı', 'Ormanda ailece hayatta kalma mücadelesi']
    }
  },
  {
    title: 'Pardon',
    year: 2005,
    creator: 'Mert Baykal & Ferhan Şensoy',
    emoji: '⚖️',
    moods: ['komik', 'dram', 'dusundurucu'],
    ageGroups: ['15-18', '18+'],
    synopsis: 'İbrahim’in asker üniforması fobisi yüzünden üç masum arkadaşın yıllarca süren absürt bir yargı hatasıyla hapse düşmesi.',
    bible: {
      characters: ['İbrahim', 'Muzaffer', 'Aydın', 'Komiser'],
      setting: 'İstanbul karakolları, mahkeme salonu ve koğuş',
      centralConflict: 'Bürokratik paranoya karşısında masumiyetini kanıtlamaya çalışan üç arkadaşın trajikomik direnişi',
      keyThemes: ['Adalet eleştirisi', 'Dostluk', 'Kara mizah', 'Özgürlük'],
      iconicMoments: ['Otogarda polisten kaçış', 'İşkencesiz absürt sorgu', 'Altı yıl sonra "Pardon" denilerek tahliye']
    }
  },
  {
    title: 'Gönül Yarası',
    year: 2005,
    creator: 'Yavuz Turgul',
    emoji: '🎻',
    moods: ['dram', 'duygusal', 'romantik'],
    ageGroups: ['15-18', '18+'],
    synopsis: 'Anadolu’daki görevinden emekli olup İstanbul’a dönen idealist öğretmen Nazım’ın pavyon şarkıcısı Dünya’yı koruma mücadelesi.',
    bible: {
      characters: ['Nazım Öğretmen', 'Dünya', 'Halil', 'Piraye', 'Melek'],
      setting: 'Güneydoğu köyünden İstanbul’un yağmurlu gece taksilerine ve türkü barlarına',
      centralConflict: 'İyi bir insan olarak kalma çabası ile geçmişin karanlık tehditleri arasındaki gerilim',
      keyThemes: ['Merhamet', 'Onur', 'Aşk', 'Şiddete karşı duruş'],
      iconicMoments: ['Nazım’ın takside Dünya ile tanışması', 'Türkü barda söylediği içli şarkı', 'Halil’in İstanbul’a gelişi']
    }
  },
  {
    title: 'Mustafa Hakkında Herşey',
    year: 2004,
    creator: 'Çağan Irmak',
    emoji: '🕵️',
    moods: ['gizemli', 'dram', 'dusundurucu'],
    ageGroups: ['18+'],
    synopsis: 'Başarılı reklamcı Mustafa’nın eşini kaybetmesinin ardından taksici Fikret’le birlikte geçmişindeki karanlık sırrı araştırması.',
    bible: {
      characters: ['Mustafa', 'Fikret', 'Ceren', 'Gülşen'],
      setting: 'Modern İstanbul reklam ajansları, mezarlık ve Ege kasabası',
      centralConflict: 'Mükemmel sandığı hayatının ardındaki ihanet ve unutulmuş çocukluk travmalarıyla yüzleşme',
      keyThemes: ['Psikolojik gerilim', 'Yüzleşme', 'Geçmiş', 'Affetmek'],
      iconicMoments: ['Taksici Fikret ile gece yolculuğu', 'Ceren’in eşyaları arasında bulunan fotoğraf', 'Aile sırrının açığa çıkması']
    }
  },
  {
    title: 'Kaybedenler Kulübü',
    year: 2011,
    creator: 'Tolga Örnek',
    emoji: '📻',
    moods: ['nostaljik', 'dusundurucu', 'romantik'],
    ageGroups: ['18+'],
    hasSlang: true,
    synopsis: '90’lı yılların İstanbul’unda Kaan ve Mete’nin gece yarısı yaptıkları kült radyo programı ve Kaan’ın Zeynep’le yaşadığı fırtınalı aşk.',
    bible: {
      characters: ['Kaan Çaydamlı', 'Mete Avunduk', 'Zeynep', 'Aslı'],
      setting: '90’ların Kadıköy sokakları, yayınevi ve gece yarısı radyo stüdyosu',
      centralConflict: 'Toplumun başarı kalıplarını reddeden iki radyo programcısının yalnızlık ve aşkla sınanışı',
      keyThemes: ['90’lar radyosu', 'Özgür ruh', 'Dostluk', 'Aşk'],
      iconicMoments: ['"İyi geceler sayın dinleyenler" açılış anonsu', 'Kadıköy vapur iskelesi sohbetleri', 'Stüdyoda çalan gece yarısı plakları']
    }
  }
];

function buildMediaBooks(seeds: MediaSeed[]): Book[] {
  return seeds.map((seed, idx) => {
    const pageCount = 124 + ((idx * 17) % 86);
    return {
      id: `tfilm-${String(idx + 1).padStart(3, '0')}`,
      title: `${seed.title} (${seed.year}) - Film`,
      author: seed.creator,
      mainCategory: 'turk-film',
      subGenre: 'Türk Filmi Romanı',
      ageGroups: seed.ageGroups,
      isAdult18Plus: false,
      hasTurkishSlang: Boolean(seed.hasSlang),
      isForeignOrigin: false,
      isAiGenerated: false,
      tvSeriesInfo: {
        seriesName: seed.title,
        year: seed.year,
        mediaType: 'film'
      },
      language: 'tr',
      moods: seed.moods,
      duration: pageCount <= 48 ? 'kisa' : pageCount <= 115 ? 'orta' : 'uzun',
      pageCount,
      estimatedMinutes: Math.round(pageCount * 1.6),
      coverPalette: PALETTES[idx % PALETTES.length],
      coverEmoji: seed.emoji,
      synopsis: seed.synopsis,
      tags: ['Türk Filmi', String(seed.year), ...seed.bible.keyThemes],
      rating: Number((4.6 + ((idx % 4) * 0.1)).toFixed(1)),
      storyBible: seed.bible
    };
  });
}

export const TURKISH_FILM_BOOKS: Book[] = buildMediaBooks(FILM_SEEDS);

