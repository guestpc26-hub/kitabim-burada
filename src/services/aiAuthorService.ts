import {
  AgeGroup,
  Book,
  BookPage,
  LanguageCode,
  MoodTag,
  SubGenre
} from '../types/book';
import { CHILD_5_10_SUBGENRES } from '../utils/ageAccess';

export type AiStyleTone =
  | 'edebi'
  | 'siirsel'
  | 'biyografik'
  | 'akademik'
  | 'mizahi'
  | 'epik'
  | 'gerilim';

export interface AiBookDraftRequest {
  title?: string;
  authorName?: string;
  subGenre: SubGenre;
  topic: string;
  characters?: string;
  moods: MoodTag[];
  pageCount: number;
  language: Extract<LanguageCode, 'tr' | 'en'>;
  styleTone: AiStyleTone;
  targetAgeGroup?: AgeGroup;
  apiProvider?: 'offline' | 'gemini' | 'openai';
  apiKey?: string;
}

const BIO_CHAPTER_STAGES = [
  'Kökler, Çocukluk ve İlk Meraklar',
  'Gençlik Yılları ve Yolun Belirlenmesi',
  'Büyük Sınavlar, Çabalar ve Kararlılık',
  'Dönüm Noktası ve Özgün Eserler',
  'Çevresiyle İlişkiler ve İnsani Yönü',
  'Zorluklar Karşısında Direnç ve Vizyon',
  'Olgunluk Dönemi ve Kalıcı Katkılar',
  'Yarına Bıraktığı Miras ve İlham'
];

const ESSAY_ANGLES = [
  'Kavramın Kökeni ve İlk Sorular',
  'Tarihsel Gelişim ve Dönüşüm',
  'Günlük Yaşama Etkileri',
  'Karşıt Görüşler ve Eleştirel Bakış',
  'İnsan Psikolojisiyle Bağlantısı',
  'Bilimsel ve Felsefi Dayanaklar',
  'Toplumsal Hafızadaki Yeri',
  'Geleceğe Yönelik Çıkarımlar'
];

const SCENE_TIMES = [
  'sabah serinliğinde gökyüzü yavaşça aydınlanırken',
  'öğle güneşinin taş avluya uzun gölgeler düşürdüğü saatte',
  'akşamüstü ufuk bakır rengine bürünürken',
  'gece yarısı sokak lambalarının cılız ışığı altında',
  'yağmur sonrası taze toprak kokusu yükselirken',
  'rüzgâr pencere pervazında ince bir ezgi çalarken',
  'fırtınanın dinip yıldızların tek tek belirdiği anda',
  'şafak vakti uzak tepelerden ilk kuş sesleri gelirken'
];

const SCENE_MOTIFS = [
  'eski bir not defteri',
  'yarım kalmış bir mektup',
  'uzaktan gelen bir tren sesi',
  'masanın kenarındaki sıcak çay bardağı',
  'rüzgârla savrulan yapraklar',
  'sararmış bir fotoğraf',
  'kıyıya vuran düzenli dalgalar',
  'duvardaki sessiz saat'
];

const VERSE_OPENINGS = [
  'Bakışların ucunda birikir zamanın duru suyu,',
  'Rüzgâr taşır kıyılara söylenmemiş özlemleri,',
  'Bir adım atılır geceden sabahın berrak eşiğine,',
  'Sayfalar arasından süzülür sessiz ve sıcak bir ışık,',
  'Gözlerde yanar sönmeyen ümitlerin ince kıvılcımı,',
  'Bulutların ardında saklıdır yeni günün temiz şarkısı,',
  'Uzak yollardan döner yorgun kalbin en dürüst sesi,',
  'Yaprak düşerken toprağa yeniden yazılır bütün hatıra,'
];

const VERSE_CLOSERS = [
  'Her mısra bir nefes olur yorgun düşen ruhlara.',
  'Ve yarın yeniden filizlenir sabrın derin toprağında.',
  'Bir iz kalır gökyüzünde, silinmez yıllar geçse de.',
  'Gönül kendi yönünü bulur en sessiz gecede bile.',
  'Zaman akıp giderken yalnızca sevgi ve anlam kalır.',
  'Yıldızlar eşlik eder uzun yürüyüşün her durağına.',
  'İçimizde büyüyen umut, bütün karanlığı aydınlatır.',
  'Kelimeler köprü kurar dünden yarına usulca.'
];

function buildToneDescriptor(tone: AiStyleTone): string {
  switch (tone) {
    case 'siirsel':
      return 'imgeli, ritmik ve duygu yüklü';
    case 'biyografik':
      return 'belgelere ve kronolojik hayat duraklarına dayanan akıcı';
    case 'akademik':
      return 'analitik, kavramsal ve düzenli kanıtlarla örülü';
    case 'mizahi':
      return 'nüktedan, sıcak ve gülümseten';
    case 'epik':
      return 'destansı, yüksek tempolu ve görkemli';
    case 'gerilim':
      return 'merak uyandıran, gizemli ve tempolu';
    default:
      return 'zengin betimlemeli ve edebi';
  }
}

function buildPoetryPages(
  title: string,
  author: string,
  topic: string,
  characters: string[],
  moods: MoodTag[],
  pageCount: number,
  tone: AiStyleTone
): BookPage[] {
  const toneDesc = buildToneDescriptor(tone);
  return Array.from({ length: pageCount }, (_, i) => {
    const n = i + 1;
    const o1 = VERSE_OPENINGS[i % VERSE_OPENINGS.length];
    const o2 = VERSE_OPENINGS[(i + 3) % VERSE_OPENINGS.length];
    const c1 = VERSE_CLOSERS[i % VERSE_CLOSERS.length];
    const c2 = VERSE_CLOSERS[(i + 5) % VERSE_CLOSERS.length];
    const motifA = SCENE_MOTIFS[i % SCENE_MOTIFS.length];
    const motifB = SCENE_MOTIFS[(i + 4) % SCENE_MOTIFS.length];
    const hero = characters[i % characters.length] || 'Yolcu';
    const moodStr = moods.join(', ') || 'duygusal';

    const stanzas = [
      `📜 ${title} — ${n}. Şiir (${topic})\n\nI.\n${o1}\nBir ${motifA} fısıldar "${topic}" adını.\n${hero} durur sessizce ufuk çizgisinin başında,\n${c1}`,
      `II.\n${o2}\n${SCENE_TIMES[i % SCENE_TIMES.length]},\nBir ${motifB} eşlik eder ${moodStr} kalp atışlarına,\n${c2}`,
      `III.\nSorarsan nedir insanı ayakta tutan bu uzun yolda,\nCevabı gizlidir ${n}. durakta söylenen her doğru sözde.\nNe fırtına susturabilir içimizdeki temiz sesi,\nNe de mesafeler gölgeleyebilir samimi bir ümidi.`,
      `IV.\n${author} kaleminden ${toneDesc} bir dize daha düşer kâğıda;\n${topic} ekseninde büyüyen bu duygu taşar satırlardan.\nOkuyanın kalbinde yankılanır son kıta:\n"Her güzel hikâye, kendi şiirini yazar zamanla."`
    ];

    return {
      title: `${title} — ${n}. Şiir`,
      chapterLabel: `${n}. Şiir`,
      footnotes: [
        {
          id: 1,
          term: topic,
          note: `Bu şiir "${topic}" teması etrafında ${toneDesc} üslupla yapay zekâ tarafından oluşturulmuştur.`
        }
      ],
      content: stanzas.join('\n\n')
    };
  });
}

function buildBiographyPages(
  title: string,
  author: string,
  topic: string,
  characters: string[],
  pageCount: number,
  tone: AiStyleTone
): BookPage[] {
  const subject = characters[0] || topic;
  const companion = characters[1] || 'yakın çalışma arkadaşları';
  const toneDesc = buildToneDescriptor(tone);

  return Array.from({ length: pageCount }, (_, i) => {
    const n = i + 1;
    const stage = BIO_CHAPTER_STAGES[i % BIO_CHAPTER_STAGES.length];
    const sceneTime = SCENE_TIMES[i % SCENE_TIMES.length];
    const motif = SCENE_MOTIFS[i % SCENE_MOTIFS.length];

    const paragraphs = [
      `👤 ${title} — Bölüm ${n}/${pageCount}: ${stage}\nOdak Kişi / Konu: ${subject} • Anlatım: ${toneDesc}`,
      `Biyografik anlatının ${n}. bölümünde, "${topic}" merkezli yaşam öyküsünün "${stage}" evresi ayrıntılarıyla ele alınır. ${sceneTime}, çalışma masasında bıraktığı ${motif} bile ${subject} için yeni bir düşüncenin başlangıç kıvılcımına dönüşüyordu.`,
      `Dönemin tanıklıklarına göre ${subject}, karşılaştığı engelleri yalnızca bireysel azmiyle değil, ${companion} ile kurduğu yapıcı diyalog ve bitmeyen öğrenme merakıyla aşmayı başarmıştı. Küçük yaşlardan itibaren geliştirdiği gözlem alışkanlığı, ilerleyen yıllarda atacağı büyük adımların sağlam zeminini hazırladı.`,
      `Karar Anları ve İnsani Yönü: Başarıların ardındaki görünmeyen emek incelendiğinde, ${subject} hayatının bu aşamasında sabır, özveri ve ilkelere bağlılığın ön plana çıktığı görülür. Yakın çevresine sıkça hatırlattığı "Kalıcı izler yalnızca tutarlı emekle bırakılır" düşüncesi, ${n}. bölümün temel ruhunu yansıtır.`,
      n === pageCount
        ? `Son Söz (${author}): "${topic}" üzerine kurulu bu biyografi tamamlanırken geriye yalnızca tarihler ve unvanlar değil; gelecek kuşaklara yol gösteren güçlü bir yaşam örneği kalır.`
        : `Bu evrenin ardından ${subject} için yeni kapılar açılacak; ${n + 1}. bölümde mücadelenin bir sonraki durağı ve kazanımları incelenecektir.`
    ];

    return {
      title: `${stage} (${n}/${pageCount})`,
      chapterLabel: `Bölüm ${n}`,
      footnotes: [
        {
          id: 1,
          term: subject,
          note: `Biyografik bölüm ${n}: ${stage}.`
        }
      ],
      content: paragraphs.join('\n\n')
    };
  });
}

function buildEssayOrNonFictionPages(
  title: string,
  author: string,
  subGenre: SubGenre,
  topic: string,
  pageCount: number,
  tone: AiStyleTone
): BookPage[] {
  const toneDesc = buildToneDescriptor(tone);
  return Array.from({ length: pageCount }, (_, i) => {
    const n = i + 1;
    const angle = ESSAY_ANGLES[i % ESSAY_ANGLES.length];
    const motif = SCENE_MOTIFS[i % SCENE_MOTIFS.length];

    const paragraphs = [
      `📘 ${title} (${subGenre}) — Bölüm ${n}/${pageCount}: ${angle}\n✍️ Yazar: ${author} • Üslup: ${toneDesc}`,
      `Bu bölümde "${topic}" konusu ${angle.toLowerCase()} açısından mercek altına alınmaktadır. İlk bakışta sade görünen olguların arkasında, insan deneyimini ve kültürel hafızayı şekillendiren derin neden-sonuç ilişkileri bulunur.`,
      `Gözlem ve Değerlendirme (${n}. Kısım): ${topic} hakkında yapılan incelemeler, teorik bilginin günlük hayatla birleştiğinde gerçek anlamını kazandığını gösterir. Örneğin bir araştırmacının masasında duran ${motif} gibi somut bir detay bile, büyük bir fikrin çıkış noktası olabilir.`,
      `Uygulama ve Okur Notu: Okuyucu, bu sayfada aktarılan bakış açısını kendi yaşamına uyguladığında yalnızca yeni kavramlar öğrenmekle kalmaz; karşılaştığı sorunlara daha sakin, çok yönlü ve yapıcı çözümler üretebilir.`,
      n === pageCount
        ? `Genel Sonuç: "${topic}" ekseninde hazırlanan ${subGenre} türündeki bu eser, düşünceleri günlük pratiğe taşıyan bütüncül bir çerçeveyle tamamlanmıştır.`
        : `Bir sonraki sayfada "${topic}" meselesinin ${ESSAY_ANGLES[(i + 1) % ESSAY_ANGLES.length].toLowerCase()} boyutu ele alınacaktır.`
    ];

    return {
      title: `${angle} — Bölüm ${n}`,
      chapterLabel: `Bölüm ${n}`,
      content: paragraphs.join('\n\n')
    };
  });
}

function buildTheaterPages(
  title: string,
  topic: string,
  characters: string[],
  pageCount: number
): BookPage[] {
  const c1 = characters[0] || 'Defne';
  const c2 = characters[1] || 'Kerem';
  const c3 = characters[2] || 'Anlatıcı';

  return Array.from({ length: pageCount }, (_, i) => {
    const n = i + 1;
    const sceneTime = SCENE_TIMES[i % SCENE_TIMES.length];
    const motif = SCENE_MOTIFS[i % SCENE_MOTIFS.length];

    const lines = [
      `[SAHNE ${n}/${pageCount} • KONU: ${topic.toUpperCase()} — Sahne ${sceneTime} açılır. Sahnenin ortasında ${motif} dikkat çeker.]`,
      `${c1.toUpperCase()} (pencereye doğru yürür): "${topic}" meselesini artık yalnızca kendi içimizde saklayamayız, ${c2}. ${n}. sahnedeyiz ve herkes gerçeği duymaya hazır.`,
      `${c2.toUpperCase()} (masaya yaklaşarak): Acele etmeden düşünelim ${c1}; bazen doğru sözün etkisini koruyan şey, zamanlaması ve söylenişindeki dürüstlüktür.`,
      `${c3.toUpperCase()} (seyirciye dönerek): İki karakter de aynı hakikatin farklı ucundan tutuyordu. Sahne ışıkları biraz daha yumuşarken alınan karar bütün oyunun yönünü belirleyecekti.`,
      `${c1.toUpperCase()}: Öyleyse sözümüzü saklamayalım; bir sonraki perde açıldığında kimsenin kalbinde şüphe kalmasın.`,
      n === pageCount
        ? '[PERDE KAPANIR — OYUN FİNALİ]'
        : `[SAHNE ${n} SONU — GEÇİŞ MÜZİĞİ DUYULUR]`
    ];

    return {
      title: `${title} — ${n}. Sahne`,
      chapterLabel: `${n}. Sahne`,
      content: lines.join('\n\n')
    };
  });
}

function buildFictionPages(
  title: string,
  author: string,
  subGenre: SubGenre,
  topic: string,
  characters: string[],
  moods: MoodTag[],
  pageCount: number,
  tone: AiStyleTone,
  lang: 'tr' | 'en'
): BookPage[] {
  const toneDesc = buildToneDescriptor(tone);
  const c1 = characters[0] || (lang === 'en' ? 'Elena' : 'Elif');
  const c2 = characters[1] || (lang === 'en' ? 'Daniel' : 'Kerem');
  const isFairy = subGenre === 'Masal ve Fabl' || subGenre === 'Çocuk Kitapları';

  return Array.from({ length: pageCount }, (_, i) => {
    const n = i + 1;
    const sceneTime = SCENE_TIMES[i % SCENE_TIMES.length];
    const motif = SCENE_MOTIFS[i % SCENE_MOTIFS.length];

    if (lang === 'en') {
      const paras = [
        `${title} — Chapter ${n} of ${pageCount} (${subGenre})`,
        `Centering on "${topic}", chapter ${n} follows ${c1} and ${c2} as fresh clues emerge alongside ${motif}. The atmosphere carries ${moods.join(', ')} undertones crafted in a ${toneDesc} voice.`,
        `"Every detail we uncovered today brings us closer to understanding ${topic}," ${c1} remarked steadily, placing the notes beside the lamp while ${c2} considered the next step.`,
        n === pageCount
          ? `[End of "${title}" by ${author}.]`
          : `Beyond chapter ${n}, unexpected encounters wait to reshape the journey on page ${n + 1}.`
      ];
      return {
        title: `Chapter ${n} — ${title}`,
        chapterLabel: `Chapter ${n}`,
        content: paras.join('\n\n')
      };
    }

    if (isFairy) {
      const paras = [
        n === 1
          ? `Bir varmış, bir yokmuş; rengârenk bulutların süslediği huzurlu diyarda "${topic}" üzerine sıcacık bir masal başlarmış. Kahramanlarımız ${c1} ve ${c2}, ellerinde ${motif} ile neşeli bir keşfe çıkmışlar.`
          : `Masalımızın ${n}. sayfasında ${c1} ile ${c2}, ${sceneTime} yeni dostlarla karşılaşıp "${topic}" sırrını birlikte çözmüşler.`,
        `Yol boyunca karşılarına çıkan sevimli orman arkadaşları onlara paylaşmanın, dinlemenin ve merak etmenin önemini hatırlatmış. Küçük bir engel belirdiğinde ise ${c1} gülümseyerek "${c2}, el ele verirsek her zorluğu aşarız!" demiş.`,
        n === pageCount
          ? 'Günün sonunda bütün arkadaşlar yıldızların altında neşeyle şarkılar söylemiş. Gökten üç elma düşmüş: biri bu güzel masalı okuyana, biri dinleyene, biri de iyiliği paylaşana!'
          : `Bu güzel durak geride kalırken bir sonraki sayfada (${n + 1}/${pageCount}) yepyeni bir sürpriz onları bekliyormuş.`
      ];
      return {
        title: `${title} — Masal Sayfası ${n}/${pageCount}`,
        chapterLabel: `Sayfa ${n}`,
        content: paras.join('\n\n')
      };
    }

    const paras = [
      `📖 ${title} (${subGenre}) — Bölüm ${n}/${pageCount}\nTema: ${topic} • Üslup: ${toneDesc} • Yazar: ${author}`,
      `${sceneTime}, ${c1} pencere kenarında durup "${topic}" konusunu zihninde yeniden tartıyordu. Masanın üzerinde duran ${motif}, birazdan yaşanacak karşılaşmanın en somut işaretiydi.`,
      `Az sonra kapı açıldığında ${c2} içeri girdi ve ${moods.join(', ')} bir tonda konuştu: "Artık geçmişin gölgelerinden kaçamayız ${c1}. ${topic} konusunda elimizdeki bütün izler tam da bu ${n}. bölümde birleşiyor."`,
      `${c1} bir an sessiz kaldıktan sonra masadaki belgeleri topladı; çünkü her yeni adım, hem ikisinin kaderini hem de etraflarındaki insanların yarınını belirleyecekti. Karakterlerin iç dünyasında umut ile tereddüt yan yana duruyordu.`,
      n === pageCount
        ? `[Kitabın Sonu — "${title}" (${pageCount}/${pageCount}) başarıyla tamamlandı.]`
        : `Sayfa ${n} kapanırken ufukta yeni bir gelişme beliriyor; ${n + 1}. bölümde ${c1} ve ${c2} beklenmedik bir dönüm noktasıyla yüzleşecekti.`
    ];

    return {
      title: `${title} — Bölüm ${n}/${pageCount}`,
      chapterLabel: `Bölüm ${n}`,
      footnotes: [
        {
          id: 1,
          term: topic,
          note: `YZ tarafından "${topic}" konusu etrafında yazılan ${n}. bölüm.`
        }
      ],
      content: paras.join('\n\n')
    };
  });
}

async function tryOnlineAiDraft(req: AiBookDraftRequest): Promise<BookPage[] | null> {
  const key = req.apiKey?.trim();
  if (!key || !req.apiProvider || req.apiProvider === 'offline') return null;

  const prompt = [
    `Türkçe ve tamamen küfürsüz, aile dostu bir ${req.subGenre} eseri yaz.`,
    `Konu: ${req.topic}.`,
    req.characters ? `Karakterler / Kişi: ${req.characters}.` : '',
    `Duygular: ${req.moods.join(', ')}. Üslup: ${req.styleTone}.`,
    `Tam ${req.pageCount} ayrı bölüm/sayfa üret ve her bölümü "===SAYFA===" ayırıcısıyla böl.`
  ]
    .filter(Boolean)
    .join(' ');

  try {
    if (req.apiProvider === 'gemini') {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(key)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }]
          })
        }
      );
      if (!res.ok) return null;
      const json = (await res.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const text = json.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const chunks = text
        .split('===SAYFA===')
        .map((c) => c.trim())
        .filter((c) => c.length > 40);
      if (chunks.length > 0) {
        return chunks.map((content, idx) => ({
          title: `${req.title || req.topic} — Sayfa ${idx + 1}`,
          chapterLabel: `Bölüm ${idx + 1}`,
          content
        }));
      }
    } else if (req.apiProvider === 'openai') {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${key}`
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [{ role: 'user', content: prompt }]
        })
      });
      if (!res.ok) return null;
      const json = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const text = json.choices?.[0]?.message?.content || '';
      const chunks = text
        .split('===SAYFA===')
        .map((c) => c.trim())
        .filter((c) => c.length > 40);
      if (chunks.length > 0) {
        return chunks.map((content, idx) => ({
          title: `${req.title || req.topic} — Sayfa ${idx + 1}`,
          chapterLabel: `Bölüm ${idx + 1}`,
          content
        }));
      }
    }
  } catch {
    return null;
  }
  return null;
}

export async function generateAiBook(req: AiBookDraftRequest): Promise<Book> {
  const safeSubGenre: SubGenre =
    req.targetAgeGroup === '5-10' && !CHILD_5_10_SUBGENRES.includes(req.subGenre)
      ? 'Masal ve Fabl'
      : req.subGenre;
  const maxAllowedPages = req.targetAgeGroup === '5-10' ? 50 : 60;
  const cleanTopic = req.topic.trim() || 'Umut ve Keşif Yolculuğu';
  const cleanTitle = (req.title || '').trim() || `${cleanTopic} (${safeSubGenre})`;
  const cleanAuthor = (req.authorName || '').trim() || 'Kitabım YZ Yazarı';
  const safePageCount = Math.max(3, Math.min(maxAllowedPages, Math.round(req.pageCount || 8)));
  const effectiveReq: AiBookDraftRequest = {
    ...req,
    subGenre: safeSubGenre,
    pageCount: safePageCount
  };
  const charList = (req.characters || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  let pages = await tryOnlineAiDraft(effectiveReq);

  if (!pages || pages.length === 0) {
    if (safeSubGenre === 'Şiir') {
      pages = buildPoetryPages(
        cleanTitle,
        cleanAuthor,
        cleanTopic,
        charList,
        req.moods,
        safePageCount,
        req.styleTone
      );
    } else if (
      safeSubGenre === 'Biyografi ve Otobiyografi' ||
      safeSubGenre === 'Anı (Hatırat)'
    ) {
      pages = buildBiographyPages(
        cleanTitle,
        cleanAuthor,
        cleanTopic,
        charList,
        safePageCount,
        req.styleTone
      );
    } else if (safeSubGenre === 'Tiyatro (Oyun)') {
      pages = buildTheaterPages(cleanTitle, cleanTopic, charList, safePageCount);
    } else if (
      safeSubGenre === 'Deneme' ||
      safeSubGenre === 'Gezi Yazısı (Seyahatname)' ||
      safeSubGenre === 'Tarih ve Araştırma-İnceleme' ||
      safeSubGenre === 'Bilim ve Felsefe' ||
      safeSubGenre === 'Kişisel Gelişim ve Psikoloji'
    ) {
      pages = buildEssayOrNonFictionPages(
        cleanTitle,
        cleanAuthor,
        safeSubGenre,
        cleanTopic,
        safePageCount,
        req.styleTone
      );
    } else {
      pages = buildFictionPages(
        cleanTitle,
        cleanAuthor,
        safeSubGenre,
        cleanTopic,
        charList,
        req.moods,
        safePageCount,
        req.styleTone,
        req.language
      );
    }
  }

  const emoji =
    safeSubGenre === 'Şiir'
      ? '🪶'
      : safeSubGenre === 'Biyografi ve Otobiyografi'
      ? '👤'
      : safeSubGenre === 'Tiyatro (Oyun)'
      ? '🎭'
      : safeSubGenre === 'Masal ve Fabl'
      ? '🧚'
      : '🤖';

  const resultAgeGroups: AgeGroup[] =
    req.targetAgeGroup === '5-10'
      ? ['5-10', '10-15', '15-18', '18+']
      : CHILD_5_10_SUBGENRES.includes(safeSubGenre) && pages.length <= 50
      ? ['5-10', '10-15', '15-18', '18+']
      : ['10-15', '15-18', '18+'];

  return {
    id: `ai-user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: cleanTitle,
    author: cleanAuthor,
    mainCategory: 'yapay-zeka',
    subGenre: safeSubGenre,
    ageGroups: resultAgeGroups,
    isAdult18Plus: false,
    hasTurkishSlang: false,
    isForeignOrigin: req.language !== 'tr',
    isAiGenerated: true,
    language: req.language,
    moods: req.moods.length > 0 ? req.moods : ['ilham-verici', 'dusundurucu'],
    duration: pages.length <= 10 ? 'kisa' : pages.length <= 24 ? 'orta' : 'uzun',
    pageCount: pages.length,
    estimatedMinutes: Math.max(5, Math.round(pages.length * 1.5)),
    coverPalette: ['#7c3aed', '#06b6d4'],
    coverEmoji: emoji,
    synopsis: `"${cleanTopic}" konusunda ${safeSubGenre} türünde özel olarak üretilen özgün Yapay Zeka eseri (${pages.length} sayfa).`,
    tags: ['Yapay Zeka', safeSubGenre, 'Özel Üretim'],
    rating: 5.0,
    isLocalImport: true,
    sourceFormat: 'txt',
    importedPages: pages
  };
}
