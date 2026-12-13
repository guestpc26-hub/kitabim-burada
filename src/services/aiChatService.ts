import { AgeGroup, Book, MoodTag, SubGenre } from '../types/book';
import { AiBookDraftRequest, AiStyleTone } from './aiAuthorService';
import { CHILD_5_10_SUBGENRES } from '../utils/ageAccess';

export interface AiChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  createdAt: string;
  generatedBookId?: string;
  generatedBook?: Book;
  suggestedDraft?: AiBookDraftRequest;
  ageAdjustedNotice?: string;
}

export interface ChatIntentResult {
  shouldGenerate: boolean;
  draft: AiBookDraftRequest;
  assistantLead: string;
  ageAdjustedNotice?: string;
}

const CHAT_STORAGE_PREFIX = 'kitabim_burada_ai_chat_v1_';

const GENRE_KEYWORDS: Array<{ keywords: string[]; subGenre: SubGenre; tone: AiStyleTone }> = [
  { keywords: ['şiir', 'siir', 'dize', 'mısra', 'misra', 'kafiye'], subGenre: 'Şiir', tone: 'siirsel' },
  { keywords: ['masal', 'fabl', 'peri', 'dev', 'prenses', 'ejderha'], subGenre: 'Masal ve Fabl', tone: 'mizahi' },
  { keywords: ['biyografi', 'otobiyografi', 'hayatı', 'hayati'], subGenre: 'Biyografi ve Otobiyografi', tone: 'biyografik' },
  { keywords: ['bilim kurgu', 'uzay', 'gelecek', 'zaman makinesi', 'galaksi'], subGenre: 'Roman - Bilim Kurgu', tone: 'epik' },
  { keywords: ['polisiye', 'dedektif', 'cinayet', 'suç', 'suc', 'soruşturma'], subGenre: 'Roman - Polisiye', tone: 'gerilim' },
  { keywords: ['gerilim', 'korku', 'korkunç', 'gizem', 'gerilimli'], subGenre: 'Roman - Gerilim', tone: 'gerilim' },
  { keywords: ['aşk', 'ask', 'sevgi', 'romantik', 'kalp'], subGenre: 'Roman - Aşk', tone: 'edebi' },
  { keywords: ['tarihi', 'osmanlı', 'osmanli', 'savaş', 'savas', 'padişah', 'fetih'], subGenre: 'Roman - Tarihi', tone: 'epik' },
  { keywords: ['fantastik', 'büyü', 'buyu', 'krallık', 'sihirli'], subGenre: 'Roman - Fantastik', tone: 'epik' },
  { keywords: ['psikolojik', 'ruhsal', 'kişisel gelişim', 'psikoloji'], subGenre: 'Kişisel Gelişim ve Psikoloji', tone: 'akademik' },
  { keywords: ['tiyatro', 'oyun', 'perde', 'diyalog', 'sahne'], subGenre: 'Tiyatro (Oyun)', tone: 'edebi' },
  { keywords: ['gezi', 'seyahat', 'seyahatname', 'şehir', 'ulke', 'ülke'], subGenre: 'Gezi Yazısı (Seyahatname)', tone: 'edebi' },
  { keywords: ['deneme', 'düşünce', 'makale', 'felsefi'], subGenre: 'Deneme', tone: 'akademik' },
  { keywords: ['bilim', 'felsefe', 'deney', 'doğa', 'gezegen', 'uzay'], subGenre: 'Bilim ve Felsefe', tone: 'akademik' },
  { keywords: ['çizgi roman', 'cizgi roman', 'manga', 'süper kahraman'], subGenre: 'Çizgi Roman ve Manga', tone: 'mizahi' },
  { keywords: ['çocuk', 'cocuk', 'hayvan', 'sincap', 'tavşan', 'okul'], subGenre: 'Çocuk Kitapları', tone: 'mizahi' },
  { keywords: ['öykü', 'oyku', 'hikaye', 'hikâye'], subGenre: 'Öykü (Hikâye)', tone: 'edebi' },
  { keywords: ['roman', 'kitap'], subGenre: 'Roman - Fantastik', tone: 'edebi' }
];

const MOOD_KEYWORDS: Array<{ keywords: string[]; mood: MoodTag }> = [
  { keywords: ['komik', 'eğlenceli', 'mizah', 'gülünç'], mood: 'komik' },
  { keywords: ['duygusal', 'hüzün', 'dram', 'gözyaşı'], mood: 'duygusal' },
  { keywords: ['romantik', 'aşk', 'sevgi'], mood: 'romantik' },
  { keywords: ['macera', 'yolculuk', 'keşif'], mood: 'maceraci' },
  { keywords: ['gizem', 'sır', 'merak'], mood: 'gizemli' },
  { keywords: ['huzur', 'sakin', 'rahatlatıcı', 'uyku'], mood: 'huzurlu' },
  { keywords: ['heyecan', 'aksiyon', 'hızlı'], mood: 'heyecanli' },
  { keywords: ['masal', 'sihirli', 'rüya'], mood: 'masalsi' }
];

const CREATE_VERBS = [
  'yaz',
  'oluştur',
  'olustur',
  'üret',
  'uret',
  'hazırla',
  'hazirla',
  'ekle',
  'anlat',
  'başla',
  'basla',
  'yap',
  'çevir',
  'uzat',
  'kısalt',
  'değiştir',
  'degistir'
];

export function parseChatBookIntent(
  rawInput: string,
  userAgeGroup: AgeGroup,
  prevDraft?: AiBookDraftRequest
): ChatIntentResult {
  const input = rawInput.trim();
  const lower = input.toLowerCase();

  const isGreetingOnly =
    /^(merhaba|selam|slm|günaydın|iyi akşamlar|nasılsın|kimsin)\s*[?!.]*$/i.test(input);

  // Detect genre
  let detectedGenre: SubGenre = prevDraft?.subGenre || (userAgeGroup === '5-10' ? 'Masal ve Fabl' : 'Roman - Fantastik');
  let detectedTone: AiStyleTone = prevDraft?.styleTone || (userAgeGroup === '5-10' ? 'mizahi' : 'edebi');

  for (const g of GENRE_KEYWORDS) {
    if (g.keywords.some((kw) => lower.includes(kw))) {
      detectedGenre = g.subGenre;
      detectedTone = g.tone;
      break;
    }
  }

  let ageAdjustedNotice: string | undefined;
  if (userAgeGroup === '5-10' && !CHILD_5_10_SUBGENRES.includes(detectedGenre)) {
    const requested = detectedGenre;
    detectedGenre = lower.includes('bilim') ? 'Bilim ve Felsefe' : 'Masal ve Fabl';
    detectedTone = 'mizahi';
    ageAdjustedNotice = `5–10 yaş güvenli okuma modu aktif olduğu için "${requested}" yerine yaşına uygun "${detectedGenre}" türü seçildi.`;
  }

  // Detect page count
  const pageMatch = lower.match(/(\d+)\s*(sayfa|bölüm|bolum|kıta|dize)/i);
  let pageCount = prevDraft?.pageCount || (userAgeGroup === '5-10' ? 10 : 8);
  if (pageMatch) {
    pageCount = Number(pageMatch[1]) || pageCount;
  } else if (lower.includes('daha uzun') || lower.includes('uzat')) {
    pageCount = Math.min(userAgeGroup === '5-10' ? 40 : 50, pageCount + 6);
  } else if (lower.includes('daha kısa') || lower.includes('kısalt')) {
    pageCount = Math.max(4, pageCount - 4);
  } else if (lower.includes('uzun')) {
    pageCount = userAgeGroup === '5-10' ? 24 : 28;
  } else if (lower.includes('orta')) {
    pageCount = 14;
  } else if (lower.includes('kısa')) {
    pageCount = 6;
  }
  pageCount = Math.max(4, Math.min(userAgeGroup === '5-10' ? 50 : 60, pageCount));

  // Detect moods
  const detectedMoods: MoodTag[] = [];
  for (const mk of MOOD_KEYWORDS) {
    if (mk.keywords.some((kw) => lower.includes(kw)) && !detectedMoods.includes(mk.mood)) {
      detectedMoods.push(mk.mood);
    }
  }
  const finalMoods: MoodTag[] =
    detectedMoods.length > 0
      ? detectedMoods.slice(0, 3)
      : prevDraft?.moods || (userAgeGroup === '5-10' ? ['masalsi', 'komik'] : ['ilham-verici', 'duygusal']);

  // Detect characters (`kahramanı X`, `karakterler X, Y`)
  let characters = prevDraft?.characters || '';
  const charMatch = input.match(/(?:kahraman[ıiuü]?|karakter(?:ler)?[iı]?)\s*[:\-]?\s*([A-ZÇĞİÖŞÜa-zçğıöşü,\s]+?)(?:\s+(?:olsun|ile|hakkında)|[.?!]|$)/i);
  if (charMatch && charMatch[1]) {
    characters = charMatch[1]
      .split(/\s*(?:,|ve)\s*/i)
      .map((s) => s.trim())
      .filter((s) => s.length >= 2 && s.length <= 24)
      .slice(0, 4)
      .join(', ');
  }

  // Build topic from user prompt (preserve previous topic on pure length/tone adjustments)
  const isRefinementOnly =
    Boolean(prevDraft?.topic) &&
    input.length < 48 &&
    /(daha uzun|daha kısa|uzat|kısalt|daha komik|biraz daha)/i.test(lower);

  const cleanedTopic = isRefinementOnly
    ? prevDraft!.topic
    : input
        .replace(/(\d+)\s*(sayfa|bölüm|bolum|sayfalık|sayfalik)/gi, '')
        .replace(/\b(bana|lütfen|yaz|oluştur|olustur|üret|uret|hazırla|ekle|yap|kitabı|kitap)\b/gi, '')
        .replace(/\s{2,}/g, ' ')
        .trim() || prevDraft?.topic || 'Hayal Gücü ve Yeni Ufuklar';

  const language = lower.includes('ingilizce') || lower.includes('english') ? 'en' : 'tr';

  const draft: AiBookDraftRequest = {
    title: `${cleanedTopic.slice(0, 42)} (${detectedGenre})`,
    authorName: 'Kitabım YZ Sohbet',
    subGenre: detectedGenre,
    topic: cleanedTopic,
    characters: characters || undefined,
    moods: finalMoods,
    pageCount,
    language,
    styleTone: detectedTone,
    targetAgeGroup: userAgeGroup,
    apiProvider: prevDraft?.apiProvider || 'offline',
    apiKey: prevDraft?.apiKey
  };

  const hasExplicitCreateVerb = CREATE_VERBS.some((v) => lower.includes(v));
  const looksLikeQuestion =
    input.includes('?') ||
    /^(ne|nedir|neden|nasıl|nasil|kim|kimdir|hangi|kaç|kac|nerede|öner|oner|özetle|ozetle|açıkla|acikla|yardım|yardim)\b/i.test(
      lower
    );
  const hasVerbOrBookTopic =
    !isGreetingOnly &&
    (hasExplicitCreateVerb || (!looksLikeQuestion && input.trim().split(/\s+/).length >= 3));

  const assistantLead = hasVerbOrBookTopic
    ? `Harika fikir! "${draft.topic}" üzerine ${draft.subGenre} türünde ${draft.pageCount} sayfalık kitabını hazırlayıp kütüphanene ekledim:`
    : 'Merhaba! Nasıl bir kitap, masal ya da şiir yazmamı istersin? Konusunu ve türünü söylemen yeterli — kitabını doğrudan oluşturup kütüphanene ekleyeceğim!';

  return {
    shouldGenerate: hasVerbOrBookTopic,
    draft,
    assistantLead,
    ageAdjustedNotice
  };
}

export function loadAiChatHistory(userName: string): AiChatMessage[] {
  try {
    const raw = localStorage.getItem(`${CHAT_STORAGE_PREFIX}${userName || 'default'}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveAiChatHistory(userName: string, messages: AiChatMessage[]): void {
  try {
    // Store at most last 30 messages; omit bulky importedPages in history JSON (Book resides in localBooksDb)
    const compact = messages.slice(-30).map((m) => ({
      ...m,
      generatedBook: m.generatedBook
        ? {
            ...m.generatedBook,
            importedPages: (m.generatedBook.importedPages || []).slice(0, 1)
          }
        : undefined
    }));
    localStorage.setItem(`${CHAT_STORAGE_PREFIX}${userName || 'default'}`, JSON.stringify(compact));
  } catch {
    // ignore storage quota errors
  }
}

export function answerGeneralOrBookQuestion(
  rawInput: string,
  userAgeGroup: AgeGroup
): { isQuestion: boolean; answer: string } {
  const input = rawInput.trim();
  const lower = input.toLowerCase();
  const hasCreateVerb = CREATE_VERBS.some((v) => lower.includes(v));
  if (hasCreateVerb) {
    return { isQuestion: false, answer: '' };
  }

  const isQuestion =
    input.includes('?') ||
    /^(ne|nedir|neden|nasıl|nasil|kim|kimdir|hangi|kaç|kac|nerede|öner|oner|özetle|ozetle|açıkla|acikla|yardım|yardim)\b/i.test(
      lower
    );

  if (!isQuestion) {
    return { isQuestion: false, answer: '' };
  }

  if (lower.includes('öner') || lower.includes('oner') || lower.includes('hangi kitap')) {
    if (userAgeGroup === '0-5') {
      return {
        isQuestion: true,
        answer:
          '🧸 0–5 yaş için sesli ve tam ekran resimli kitaplarımız harika!\n• "Çiftlikteki Sevimli Dostlar" ve "Vahşi ve Orman Hayvanları"\n• "Araçlar Dünyası" (araba, tren, uçak, gemi sesleri)\n• "29 Harfli Türkçe Alfabe Kitabı" ve "Sayılar Bahçesi"'
      };
    }
    if (userAgeGroup === '5-10') {
      return {
        isQuestion: true,
        answer:
          '🎒 5–10 yaş için önerilerim:\n• Eğitim: "İlköğretim Türkçe", "İlköğretim Matematik" ve "Fen Bilimleri İlk Deneyler"\n• Eğlence: "Nasreddin Hoca’dan 100 Altın Fıkra", "Keloğlan Masalları", "Orman Labirenti Oyun Kitabı"\n• Manevi: "Çocuklar İçin Güzel Ahlak Hikâyeleri"\nİstersen bir konu yaz, senin için hemen yeni bir masal veya şiir kitabı da yazabilirim!'
      };
    }
    return {
      isQuestion: true,
      answer:
        '📚 Kütüphanemizde sana özel birçok kategori var:\n• Orijinal Klasikler & Filmler: "✅ Orijinal Kitaplar" filtresiyle gerçek yazarlı 99+ esere ulaşabilirsin.\n• Eğitim: İlköğretim, Ortaöğretim (LGS), Lise (TYT/AYT) ve Üniversite ders kitapları.\n• Dini & Maneviyat: Siyer-i Nebi, Mesnevi, Kırk Hadis ve İlmihal.\n• Eğlence: Seçimini kendin yap oyun kitapları, fıkralar ve bilmeceler.\nİstersen "Şu konuda 10 sayfalık kitap yaz" de, anında oluşturayım!'
    };
  }

  if (lower.includes('yayıncı') || lower.includes('yayinci') || lower.includes('yayınevi') || lower.includes('yayın')) {
    return {
      isQuestion: true,
      answer:
        '🏢 Her kitabın kartının en üstünde yayınevi hesabı yazar (ör. İş Bankası Kültür, Yapı Kredi, Diyanet & İrfan, MEB & Akademi, TÜBİTAK Akademi, Neşeli Zekâ). Yayınevi adına dokunarak o yayıncının bütün kitaplarını görebilir ve takip edebilirsin!'
    };
  }

  if (lower.includes('kurucu') || lower.includes('e-posta') || lower.includes('eposta') || lower.includes('iletişim') || lower.includes('şikayet')) {
    return {
      isQuestion: true,
      answer:
        '✉️ Uygulama kurucusuna doğrudan ulaşmak için üstteki "✉️ Kurucuya E-posta" sekmesine geçebilirsin. Mesajın doğrudan emreyilmazes26@gmail.com adresine iletilir!'
    };
  }

  if (lower.includes('eğitim') || lower.includes('egitim') || lower.includes('ders') || lower.includes('üniversite') || lower.includes('lise') || lower.includes('ilköğretim')) {
    return {
      isQuestion: true,
      answer:
        '🎓 Eğitim kategorimizde tüm seviyeler yer alıyor:\n1. İlköğretim: Türkçe, Matematik, Hayat Bilgisi, Fen Bilimleri, İngilizce\n2. Ortaöğretim: Matematik, Fen, Türkçe, İnkılap Tarihi, Sosyal Bilgiler, LGS\n3. Lise: Edebiyat, Fizik, Kimya/Biyoloji, Tarih/Coğrafya, Felsefe, TYT/AYT\n4. Üniversite: Algoritmalar, Kalkülüs, İktisat, Hukuk, Nörobilim Psikoloji, Akademik Araştırma.'
      };
  }

  if (lower.includes('din') || lower.includes('islam') || lower.includes('kuran') || lower.includes('kur’an') || lower.includes('namaz') || lower.includes('siyer') || lower.includes('hadis')) {
    return {
      isQuestion: true,
      answer:
        '🕌 Dini Kitaplar & Maneviyat kategorisinde Kur’an-ı Kerim Kısa Sureler Meal Rehberi, Siyer-i Nebi, Kırk Hadis, Temel İslam İlmihali, Mesnevi, Yunus Emre Divanı ve İslam Bilim Tarihi gibi 18 eser bulunuyor. İstersen bunları okuyabilir veya sesli oynatıcımızla dinleyebilirsin!'
    };
  }

  if (lower.includes('pdf') || lower.includes('epub') || lower.includes('yükle') || lower.includes('ekle')) {
    return {
      isQuestion: true,
      answer:
        '➕ Sol menüdeki (veya Hikâyeler çubuğundaki) "➕ Oluştur / PDF Ekle" butonuna tıklayarak bilgisayarından veya telefonundan EPUB, PDF, MOBI, TXT kitapları ya da web makale bağlantısını ekleyebilirsin!'
    };
  }

  return {
    isQuestion: true,
    answer:
      `🤖 Harika soru! ("${input}")\n\nKütüphane akışındaki üst arama çubuğunu kullanarak istediğin konu, yazar, yayıncı veya kategoriye anında ulaşabilir; sol menüdeki + ile PDF/EPUB ekleyebilirsin.\n\nDilersen bu konuyu "… hakkında 8 sayfalık kitap yaz" şeklinde gönderirsen senin için hemen özel bir kitap da oluşturabilirim!`
  };
}

export function clearAiChatHistory(userName: string): void {
  try {
    localStorage.removeItem(`${CHAT_STORAGE_PREFIX}${userName || 'default'}`);
  } catch {
    // ignore
  }
}
