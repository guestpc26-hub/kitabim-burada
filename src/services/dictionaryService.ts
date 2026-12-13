import { LanguageCode, LANGUAGE_LABELS } from '../types/book';
import { translateText } from './translationService';

export interface DictionaryResult {
  word: string;
  source: 'TDK (Çevrimdışı)' | 'TDK (Çevrimiçi)' | 'Sözlük';
  meaning: string;
  example?: string;
  foreignTranslation?: string;
  foreignLangLabel?: string;
}

const DICT_CACHE_KEY = 'kitabim_burada_dict_cache_v1';

export const OFFLINE_TR_DICT: Record<string, { meaning: string; example?: string }> = {
  vicdan: {
    meaning: 'Kişiyi kendi davranışları hakkında bir yargıda bulunmaya iten, ahlak değerlerini tartmasını sağlayan içsel duygu.',
    example: 'İnsanın en dürüst mahkemesi kendi vicdanıdır.'
  },
  vefa: {
    meaning: 'Sevgide durulma, sevgi ve dostluk bağını sürdürme, bağlılık.',
    example: 'Yıllar geçse de eski dostuna olan vefasını hiç kaybetmedi.'
  },
  sükûnet: {
    meaning: 'Sessizlik, dinginlik, huzur ve iç barış hâli.',
    example: 'Gece yarısı şehre derin bir sükûnet çöktü.'
  },
  sukunet: {
    meaning: 'Sessizlik, dinginlik, huzur ve iç barış hâli.',
    example: 'Odanın içinde tatlı bir sükûnet vardı.'
  },
  hüzün: {
    meaning: 'Gönül üzgünlüğü, keder, içe işleyen duygusal durgunluk.',
    example: 'Sonbahar yaprakları ona çocukluk hüzünlerini hatırlattı.'
  },
  hakikat: {
    meaning: 'Gerçek, doğru olan şey, aslî nitelik.',
    example: 'Er ya da geç hakikat gün yüzüne çıkar.'
  },
  kader: {
    meaning: 'Alın yazısı, olayların önceden belirlenmiş veya kaçınılmaz akışı.',
    example: 'İki eski arkadaşın yolları kaderin cilvesiyle yeniden kesişti.'
  },
  tutku: {
    meaning: 'Güçlü istek ve eğilimin yöneldiği amaç, derin bağlılık, ihtiras.',
    example: 'Müzik onun için yalnızca bir meslek değil, büyük bir tutkuydu.'
  },
  özlem: {
    meaning: 'Bir kimseyi veya bir yeri görme, kavuşma isteği, hasret.',
    example: 'Mektubun her satırında memleket özlemi okunuyordu.'
  },
  hasret: {
    meaning: 'Sevilen bir şeye veya kimseye duyulan derin özlem.',
    example: 'Gurbet ellerde yıllarca aile hasreti çekti.'
  },
  sabır: {
    meaning: 'Acı, yoksulluk, haksızlık gibi üzücü durumlar karşısında ses çıkarmadan bekleme erdemi.',
    example: 'Sabır ve emekle her zorluk aşılır.'
  },
  merhamet: {
    meaning: 'Bir kimsenin veya başka bir canlının karşılaştığı kötü durumdan dolayı duyduğu üzüntü, acıma.',
    example: 'Merhamet insan ruhunun en yüce süsüdür.'
  },
  cesaret: {
    meaning: 'Güç veya tehlikeli bir işe girişirken kişinin kendinde bulduğu güven, yüreklilik.',
    example: 'Gerçeği söylemek her zaman büyük cesaret ister.'
  },
  umut: {
    meaning: 'Ummaktan doğan güven duygusu, ümit, gelecekten beklenen iyilik.',
    example: 'Karanlığın en koyu anında bile umudunu yitirmedi.'
  },
  anı: {
    meaning: 'Geçmişte yaşanmış olaylardan bellekte kalan iz, hatıra.',
    example: 'Eski albümdeki fotoğraflar unutulmaz anıları canlandırdı.'
  },
  hatıra: {
    meaning: 'Anı; yaşanıp geçmiş bir olaydan veya kişiden bellekte kalan iz.',
    example: 'Bu küçük saat dedemden kalan en kıymetli hatıradır.'
  },
  ihanet: {
    meaning: 'Güveni kötüye kullanma, sözünde durmama, sadakatsizlik.',
    example: 'Roman, büyük bir ihanetin ardından başlayan hesaplaşmayı anlatıyor.'
  },
  sadakat: {
    meaning: 'İçten bağlılık, sağlam ve güçlü dostluk, doğruluk.',
    example: 'Zor günlerde belli olan en büyük değer sadakattir.'
  },
  masumiyet: {
    meaning: 'Suçsuz olma durumu, saflık ve temizlik.',
    example: 'Çocuğun bakışlarındaki masumiyet herkesi derinden etkiledi.'
  },
  adalet: {
    meaning: 'Hak ve hukuka uygunluk, hakkı gözetme, herkese hak ettiğini verme.',
    example: 'Toplumun temel direği adalettir.'
  },
  mekan: {
    meaning: 'Yer, bulunulan ortam, uzayda kaplanan alan.',
    example: 'Hikâyenin geçtiği mekân eski bir Boğaziçi yalısıdır.'
  },
  mekân: {
    meaning: 'Yer, bulunulan ortam, uzayda kaplanan alan.',
    example: 'Karakterlerin buluştuğu mekân küçük bir sahaf dükkânıydı.'
  },
  ufuk: {
    meaning: 'Düz arazide veya açık denizde gökle yerin birleşir gibi göründüğü yer; görüş ve anlayış genişliği.',
    example: 'Kitap okumak insanın düşünce ufkunu genişletir.'
  },
  sezi: {
    meaning: 'Olayları olmadan önce veya açık kanıt olmadan kavrama yetisi, sezgi.',
    example: 'Komiserin güçlü sezgisi ipucunu hemen fark etmesini sağladı.'
  },
  sezgi: {
    meaning: 'Deney ve akıl yürütmeye başvurmadan bir gerçeği doğrudan kavrama yetisi.',
    example: 'Güçlü sezgileri sayesinde gerçeğe herkesten önce ulaştı.'
  },
  düş: {
    meaning: 'Rüya; gerçekleşmesi istenen şey, hayal.',
    example: 'Genç yazarın en büyük düşü ilk romanını yayımlamaktı.'
  },
  hayal: {
    meaning: 'Zihinde tasarlanan, canlandırılan ve gerçekleşmesi özlenen şey, imge.',
    example: 'Çocukların hayal gücü sınırsızdır.'
  },
  gölge: {
    meaning: 'Işığın saydam olmayan bir cisimle engellenmesi sonucu oluşan karanlık alan; koruma, himaye.',
    example: 'Ağacın serin gölgesinde uzun uzun kitap okudular.'
  },
  melodi: {
    meaning: 'Belirli bir düzen içinde arka arkaya gelen seslerin oluşturduğu uyumlu bütün, ezgi.',
    example: 'Pencereden süzülen keman melodisi odayı doldurdu.'
  },
  tesadüf: {
    meaning: 'Yalnızca olasılıklara bağlı olarak meydana gelen karşılaşma, rastlantı.',
    example: 'Bazen hayatın en güzel kapılarını küçük bir tesadüf açar.'
  },
  yüzleşme: {
    meaning: 'Gerçeklerle veya geçmişle doğrudan karşı karşıya gelme durumu.',
    example: 'İki kardeş yıllar sonra büyük bir yüzleşme yaşadı.'
  },
  itiraf: {
    meaning: 'Saklanan bir gerçeği, suçu veya duyguyu kendi isteğiyle söyleme.',
    example: 'Mektubun sonundaki itiraf bütün düğümü çözdü.'
  },
  kararlılık: {
    meaning: 'Bir konuda kesin karar vermiş olma ve bundan dönmeme durumu, azim.',
    example: 'Kararlılığı sayesinde imkânsız görünen projeyi tamamladı.'
  },
  fısıltı: {
    meaning: 'Çok alçak ve hafif bir sesle konuşma, fısıldama sesi.',
    example: 'Kütüphanede yalnızca sayfaların ve fısıltıların sesi duyuluyordu.'
  },
  serüven: {
    meaning: 'Baştan geçen ilginç olay veya olaylar zinciri, macera.',
    example: 'Küçük Prens yıldızlar arasında unutulmaz bir serüvene çıkar.'
  },
  destan: {
    meaning: 'Tarih öncesi veya tarihî kahramanlıkları, olağanüstü olayları anlatan uzun manzum veya mensur eser.',
    example: 'Dede Korkut anlatıları Türk kültürünün en köklü destanlarındandır.'
  },
  edebiyat: {
    meaning: 'Olay, düşünce, duygu ve hayallerin dil aracılığıyla estetik biçimde ifade edilmesi sanatı, yazın.',
    example: 'Edebiyat insan ruhunu anlamının en zarif yoludur.'
  },
  felsefe: {
    meaning: 'Varlığı, bilgiyi, doğruluğu ve değerleri akıl yoluyla sorgulayan düşünce sistemi.',
    example: 'Sokrates felsefeyi sokağa ve günlük diyaloğa taşıdı.'
  },
  atmosfer: {
    meaning: 'Yeri saran gaz tabakası; bir ortamın veya eserin yarattığı duygusal hava.',
    example: 'Romanın sisli atmosferi okuru daha ilk sayfada içine çekiyor.'
  },
  karakter: {
    meaning: 'Bir kimsenin ayırt edici ahlaki ve ruhsal yapısı; roman, öykü veya tiyatro kişisi.',
    example: 'Yazar her karakteri derin psikolojik ayrıntılarla işlemiş.'
  },
  diyalog: {
    meaning: 'İki veya daha fazla kişi arasında geçen karşılıklı konuşma.',
    example: 'Tiyatro metinleri baştan sona canlı diyaloglar üzerine kurulur.'
  },
  kıssa: {
    meaning: 'Ders çıkarılacak kısa tarihî veya geleneksel anlatı, öykü.',
    example: 'Her fablın sonunda okura yön gösteren bir kıssadan hisse bulunur.'
  },
  yalı: {
    meaning: 'Doğrudan su kıyısında, özellikle Boğaziçi kenarında yapılmış büyük ve gösterişli konut.',
    example: 'Aşk-ı Memnu olayları Boğaz kıyısındaki görkemli Ziyagil Yalısı’nda geçer.'
  },
  konak: {
    meaning: 'Büyük ve gösterişli geleneksel ev; yolcuların gecelediği yer.',
    example: 'Kapadokya’nın taş konakları yüzlerce yıllık hikâyeler saklar.'
  },
  mahalle: {
    meaning: 'Bir kentin veya kasabanın bölündüğü yerleşim birimlerinden her biri; sıcak komşuluk çevresi.',
    example: 'Eski Türk dizileri sıcak mahalle dayanışmasını ekrana taşırdı.'
  },
  epigraf: {
    meaning: 'Bir kitabın veya bölümün başında yer alan, konunun ruhunu özetleyen kısa alıntı söz.',
    example: 'Bölüm başındaki epigraf okuru anlatının atmosferine hazırlar.'
  },
  dipnot: {
    meaning: 'Bir metindeki terimi, kaynağı veya açıklamayı sayfa altında veya baloncukta veren yardımcı bilgi.',
    example: 'Akademik eserlerde dipnotlar okuma akışını zenginleştirir.'
  }
};

function cleanWord(raw: string): string {
  return raw
    .trim()
    .replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')
    .toLocaleLowerCase('tr-TR');
}

function getCache(): Record<string, DictionaryResult> {
  try {
    return JSON.parse(localStorage.getItem(DICT_CACHE_KEY) || '{}') as Record<string, DictionaryResult>;
  } catch {
    return {};
  }
}

function setCache(key: string, val: DictionaryResult): void {
  try {
    const cache = getCache();
    const keys = Object.keys(cache);
    if (keys.length > 300) delete cache[keys[0]];
    cache[key] = val;
    localStorage.setItem(DICT_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Ignore
  }
}

export function lookupWordOffline(rawWord: string): DictionaryResult | null {
  const w = cleanWord(rawWord);
  if (!w) return null;
  const hit = OFFLINE_TR_DICT[w];
  if (hit) {
    return {
      word: w,
      source: 'TDK (Çevrimdışı)',
      meaning: hit.meaning,
      example: hit.example
    };
  }
  // Simple Turkish suffix stripping fallback (-ler/-lar, -de/-da, -i/-ı/-u/-ü, -nin/-nın)
  const suffixes = ['ler', 'lar', 'deki', 'daki', 'den', 'dan', 'nin', 'nın', 'nun', 'nün', 'leri', 'ları', 'de', 'da', 'te', 'ta', 'ya', 'ye', 'yi', 'yı'];
  for (const suf of suffixes) {
    if (w.length > suf.length + 2 && w.endsWith(suf)) {
      const stem = w.slice(0, -suf.length);
      if (OFFLINE_TR_DICT[stem]) {
        return {
          word: stem,
          source: 'TDK (Çevrimdışı)',
          meaning: OFFLINE_TR_DICT[stem].meaning,
          example: OFFLINE_TR_DICT[stem].example
        };
      }
    }
  }
  return null;
}

export async function lookupWord(
  rawWord: string,
  foreignTargetLang: LanguageCode = 'en'
): Promise<DictionaryResult> {
  const w = cleanWord(rawWord);
  if (!w) {
    return {
      word: rawWord,
      source: 'Sözlük',
      meaning: 'Geçerli bir kelime seçin.'
    };
  }

  const cacheKey = `${w}:${foreignTargetLang}`;
  const cached = getCache()[cacheKey];
  if (cached) return cached;

  let result: DictionaryResult | null = lookupWordOffline(w);

  // Try live TDK API if not found or to enrich
  if (!result) {
    try {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 3000);
      const res = await fetch(`https://sozluk.gov.tr/gts?ara=${encodeURIComponent(w)}`, {
        signal: controller.signal
      });
      window.clearTimeout(timer);
      if (res.ok) {
        const data = (await res.json()) as Array<{
          madde?: string;
          anlamlarListe?: Array<{ anlam?: string; orneklerListe?: Array<{ ornek?: string }> }>;
        }>;
        if (Array.isArray(data) && data[0]?.anlamlarListe?.[0]?.anlam) {
          result = {
            word: data[0].madde || w,
            source: 'TDK (Çevrimiçi)',
            meaning: data[0].anlamlarListe[0].anlam,
            example: data[0].anlamlarListe[0].orneklerListe?.[0]?.ornek
          };
        }
      }
    } catch {
      // Offline or blocked
    }
  }

  // Try English dictionary API if word looks English
  if (!result && /^[a-z]+$/i.test(w)) {
    try {
      const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(w)}`);
      if (res.ok) {
        const data = (await res.json()) as Array<{
          meanings?: Array<{ definitions?: Array<{ definition?: string; example?: string }> }>;
        }>;
        const def = data[0]?.meanings?.[0]?.definitions?.[0];
        if (def?.definition) {
          result = {
            word: w,
            source: 'Sözlük',
            meaning: def.definition,
            example: def.example
          };
        }
      }
    } catch {
      // Offline
    }
  }

  if (!result) {
    result = {
      word: w,
      source: 'TDK (Çevrimdışı)',
      meaning: `"${w}" kelimesi çevrimdışı çekirdek sözlükte yer almıyor. Çeviri veya canlı TDK sorgusu için internet bağlantısı kullanabilirsiniz.`
    };
  }

  // Foreign language translation counterpart
  if (foreignTargetLang !== 'tr') {
    try {
      const trRes = await translateText(w, 'tr', foreignTargetLang);
      if (trRes.translatedOnline) {
        result.foreignTranslation = trRes.text;
        result.foreignLangLabel = LANGUAGE_LABELS[foreignTargetLang];
      }
    } catch {
      // Ignore
    }
  }

  setCache(cacheKey, result);
  return result;
}
