import { AnalyticsStore, UserProfile } from '../types/book';

export const FUNNY_GREETING_POOL: string[] = [
  'Bugün beyin hücrelerine taze mürekkep ikmali yapmaya hazır mısın?',
  'Bir sayfa daha okuyup uykuya geçeceğim yalanına bugün de inanıyoruz, hoş geldin!',
  'Kahven veya çayın hazırsa kelimeler seni bekliyor; değilsen de kitap kendi kendini anlatır!',
  'Telefonu başka işler için açıp kendini burada bulduysan doğru yerdesin!',
  'Sayfaları çevirdikçe dertler azalır, kelime haznen tavan yapar — bilimsel olarak neredeyse kanıtlandı!',
  'Bugün dışarısı ne kadar kalabalık olursa olsun, burada sessiz ve keyifli bir dünya var.',
  'Başlasın okuma mesaisi! Paragraf başına kahve molası serbest.',
  'Yarım kalan kitabın gözü yaşlı, "Beni ne zaman bitireceksin?" diye soruyor!',
  'Okumaya niyet edip kitabın sesini dinlerken uyuyakalmak da bu işin tatlı bir parçası.',
  'Bir bölüm daha deyip sabah ezanına kadar sürüklenenlerin gizli kulübüne hoş geldin.',
  'Gözlerin yorulduysa dert etme, senin yerine sabırla okuyan 15 sesimiz hazır bekliyor.',
  'Kitap kurdu modu açıldı: bilgi yükleniyor, hayal gücü %100 kapasiteye çıkıyor!',
  'Bugünkü hedefimiz: sosyal medyada kaydırmak yerine güzel sayfalarda kaybolmak.',
  'İyi bir hikâye, pahalı bir bilete gerek kalmadan seni başka şehirlere taşır.',
  'Okuma serini bozmamak için sadece tek bir sayfa okusan bile kazançtır, devam!',
  'Sayfaların arasında gezerken yağmur sesi açmayı unutma, ortam hemen sinemaya dönsün.',
  'Bugün hangi karakterin yerinde olmak isterdin? Seçimini yap, kitabı aç!',
  'Kitap okurken zaman durur; ama merak etme, 3 dakikada bir yerin otomatik kaydediliyor.',
  'Sözlük hep elinin altında; bilmediğin tek kelimeye dokun, hemen açıklasın.',
  'Okuma listendeki kitaplar sıraya girdi, ilk şanslı eseri seçme zamanı!',
  'Kısa bir mola mı arıyorsun? 5 dakikalık bir öyküyle zihnini tazeleyebilirsin.',
  'Dışarıda fırtına da olsa burada sıcacık satırlar ve şömine çıtırtısı var.',
  'Bugün gülmek istersen komediye, ağlamak istersen drama tek dokunuş uzağındasın.',
  'Kulaklığını tak, yürüyüşe çık ya da koltuğa uzan; sesli kitap keyfi başlasın!',
  'Bir kitap bitirmek, zihne yeni bir pencere daha açmaktır.',
  'Sabahın bu saatinde kitap açan insanın hayalleri de büyük olur!',
  'Öğle arasını verimli geçirmenin en keyifli yolu: güzel bir bölüm dinlemek.',
  'Akşam yorgunluğunu atmanın en doğal ilacı: göz yormayan kâğıt sayfası ve sakin bir hikâye.',
  'Gece sessizliğinde satırlar daha yüksek sesle konuşurmuş, kulak ver bakalım!',
  'Uyumadın mı daha? Bakalım gecenin bu saatinde seni hangi satırlar ayakta tutuyor!',
  'Başlasın gece mesaisi! Baykuşlar bile bu saatte senin kadar dikkatli okuyamıyor.',
  'Saatler geceyi gösterse de hikâyenin en heyecanlı yerinde mola verilmez!',
  'Yastığa başını koymadan önce son bir bölüm sözü verildiyse, biz şahidiz.',
  'Gece okurları iyi bilir: en derin cümleler herkes uyurken karşına çıkar.',
  'Gecenin yıldızları parlıyorken kütüphanenin en sakin köşesi tamamen senin.',
  'Günün ilk ışıklarıyla kahve ve kitabını buluşturanlardan mısın? Harika başlangıç!',
  'Sabah mahmurluğunu atmanın en kibar yolu: ilham verici iki sayfa!',
  'Öğleden sonra enerjin düştüyse tempolu bir polisiye hemen uyandırır.',
  'Akşamüstü trafiğini veya yorgunluğu boş ver; kulaklığı takıp hikâyeye ışınlan.',
  'Kütüphane rafın taşmak üzere ama merak etme, burada yer hiç bitmez!',
  'Hem oku hem dinle; hangisi kolayına gelirse keyif senin.',
  'Bazen tek bir cümle, bütün gün aradığın cevabı fısıldar.',
  'Kitabım Burada ekibi sunar: sıfır reklam, sıfır gürültü, sadece saf hikâye!',
  'Bugün tarihin tozlu raflarına mı uzanalım, yoksa uzay gemisine mi binelim?',
  'Bir sinema klasiğini veya ödüllü bir romanı sayfalar arasında yeniden yaşamaya ne dersin?',
  'Eski Türk filmlerinin sıcaklığı bugün de satırların arasından gülümsüyor.',
  'Okuma hızını 1.15x yap, sanki kitap değil heyecanlı bir podcast dinliyorsun!',
  'Sayfa çevirme sesini açtın mı? Gerçek kâğıt hışırtısı moralini yükseltir!',
  'Bugün altı çizilecek harika bir cümle bulacağından eminiz.',
  'Alıntı kartı hazırlayıp favori sözünü saklamayı unutma!',
  'Bionic okuma modu açıkken gözlerin satırlarda yarış arabası gibi kayar!',
  'Kendi sesini eğittiysen, bugün kendi sesinden bir hikâye dinlemeye ne dersin?',
  'Yapay zekâ yazarına bugün ilginç bir konu ver, senin için sıfırdan yazsın!',
  'Yarım kalan sayfalar seni bekliyor; haydi kaldığın düğümü çözelim!',
  'Okuduğun her sayfa, geleceğine yaptığın en sessiz ama en kârlı yatırımdır.',
  'Günde sadece 15 dakika okuyan biri yılda onlarca kitap bitirir; başla bakalım!',
  'Bugün merak duygunu serbest bırak, bilmediğin bir türe şans ver.',
  'Kısa öyküler kahve bitene kadar, uzun romanlar ömür boyu eşlik eder.',
  'Sessiz sakin bir köşe bulduysan dünyanın en zengin hazinesini açabilirsin.',
  'Satır aralarındaki ipuçlarını yakalamak için dedektif şapkanı tak!',
  'Romantik bir akşam mı, yoksa gizemli bir macera mı? Karar senin.',
  'Masalların yaşı olmaz; bazen büyükler çocuklardan daha çok hayal kurmaya ihtiyaç duyar.',
  'Kütüphane sessizliğini aç, sanki eski bir ahşap salonda ders çalışır gibi odaklan.',
  'Deniz dalgaları fonunu açarsan odayı bir anda sahil kasabasına çevirebilirsin!',
  'Rüzgâr esintisi aralığını kısalt, fırtınalı bir gerilim romanının havasına gir.',
  'Piyano fon müziği eşliğinde şiir okumak, günün bütün stresini silip atar.',
  'Bugün yüzünü güldürecek komik bir kitap seçmeye var mısın?',
  'Not defterin yoksa hiç sorun değil; beğendiğin cümlenin altını çizmen yeter!',
  'Yabancı dil pratiği yapmak istersen tek tıkla İngilizceye çevirip dinleyebilirsin.',
  'PDF veya web linkin varsa tarayıcıya yapıştır, ekranında tertemiz kitaba dönüşsün.',
  'Bugün kendine küçük bir ödül ver: yarım saat sadece sevdiğin satırlara ayrıl.',
  'Haftanın yorgunluğu en iyi sevilen bir yazarın kalemiyle dağılır.',
  'Kitabın ortasında heyecan yükseldiyse mola yok, sayfa çevirmeye devam!',
  'İyi ki geldin; raflar senin yokluğunda biraz sessiz kalmıştı.',
  'Göz yormayan kırık beyaz sayfayla gözlerin de bayram edecek!',
  'Karanlık çöktüyse koyu moda geçmeyi ihmal etme, gözlerin bize teşekkür eder.',
  'Kelimeler büyülüdür: aynı cümleyi iki yıl arayla okursun ama ikisinde de başka şey anlatır.',
  'Sayfalar arasında gizlenen bilgeliği bugün biraz daha yakından tanıyalım.',
  'Tarih boyunca büyük insanlar hep çok okuyanlardan çıktı; sıra sende!',
  'Bir şiirin dört dizesine sığan his, bazen koca bir günden daha değerlidir.',
  'Kütüphanedeki bütün gizli hazineler tek bir dokunuşla açılmayı bekliyor.',
  'Sabırlı okurlar için her uzun romanın sonunda unutulmaz bir final saklıdır.',
  'Bugün yeni bir yazar keşfetmek için harika bir gün değil mi?',
  'Uyku saatin gelene kadar yakalayacağın en güzel heyecan bu sayfalarda!',
  'Boş vaktini altın gibi değerlendir; seç bakalım hangi dünyaya gidiyoruz.',
  'Okuma cetvelini açıp satırları tereyağından kıl çeker gibi takip edebilirsin!',
  'Kitap okuyan zihin paslanmaz; her cümlede biraz daha keskinleşir.',
  'Ruhuna iyi gelecek türleri aşağıya dizdik, kalbinin sesini dinle.',
  'Sıcacık bir çay kadar iyi gelen başka ne var? Elbette yanında sürükleyici bir eser!',
  'Bugün kendi hikâyene yeni bir ilham katmaya ne dersin?',
  'Çocuklar gibi meraklı, bilge biri gibi sabırlı bir okuma seansı dileriz!',
  'Dünya dışarıda hızla dönse de burada sayfaların hızını yalnızca sen belirlersin.',
  'Karakterler sahnede yerini aldı, perde senin dokunmanla açılacak!',
  'Bazen kaçmak değil, anlamak için okuruz; bu akşam hangisi için buradasın?',
  'Günün özeti: az stres, bol kitap, biraz da yağmur sesi!',
  'Favori rafların dolsun taşsın; en sevdiğin alıntıyı yıldızlamayı unutma.',
  'Her yeni girişin, okuma serüvenine yazılan parlak bir satırdır.',
  'Kısa, orta ya da uzun… Bugün modun hangisine uyuyorsa onu seç!',
  'Şimdiden keyifli okumalar ve huzurlu dinlemeler dileriz!',
  'Hayal gücünün sınırları yoktur; hele elinde iyi bir kitap varsa!'
];

const POEM_GREETINGS = [
  '“Bir dizeyle açılsın bugünün bütün perdeleri;\nKelimeler sarsın kalbinin en sessiz yerlerini.” — Şiir dostuna merhaba!',
  '“Gönlüne bir mısra düşerse akşamın kıyısında,\nKütüphanen hep açıktır kelimelerin arasında.”',
  '“Rüzgâr taşır satırları yıldızlardan öteye;\nHoş geldin şiirlerin en duru bahçesine.”'
];

const POP_MUSIC_GREETINGS = [
  '🎵 Pop ritmi yükseldi: Bugünün en akılda kalıcı nakaratı senin seçeceğin kitabın sayfalarında çalsın!',
  '🎶 Türkçe Pop enerjisiyle: Tempo yüksek, modun harika! Şimdi kulaklığa en sevdiğin kitabı bağlama vakti.',
  '✨ Pop sahnesi hazır: Sahnenin ışıkları yandı, bugünkü hit kitabını seç ve okumaya başla!'
];

const RAP_MUSIC_GREETINGS = [
  '🎤 Mikrofon sende: “Satırlar akar flow gibi, her sayfa yeni bir beat; kafiyeni bul, bilgiyi kap, zihnine ritim kat!”',
  '🎧 Hip-Hop & Rap modu açık: Sokakların temposu kadar hızlı, kelimeler kadar keskin bir hikâyeye hazır mısın?',
  '🔥 Ritmi yakala: Bugün beat senin, kalem yazarın; sayfaları ardı ardına çevirip tempoyu koru!'
];

const NIGHT_OWL_GREETINGS = [
  '🦉 Uyumadın mı daha? Başlasın gece mesaisi! Şehrin ışıkları sönerken senin sayfaların aydınlanıyor.',
  '🌙 Gece kuşu tespit edildi! Uyumadan önce son bir bölüm sözü verenler kulübünde yerin hazır.',
  '✨ Gece mesaisi başladı! Gürültüsüz, reklamsız, sadece sen ve en sürükleyici sayfalar...'
];

const KIDS_GREETINGS = [
  { emoji: '🐻🐶🦋', text: 'Merhaba küçük kaşif! Orman dostları, renkli resimler ve sevimli hayvanlar seni bekliyor!' },
  { emoji: '🦁🚂🌈', text: 'Hoş geldin minik kahraman! Çuf çuf trenlere binip harfleri ve sesleri keşfetmeye hazır mısın?' },
  { emoji: '🐰🐘🌟', text: 'Yaşasın, yine geldin! Dokununca ses çıkaran hayvanlar ve rengârenk sayfalar seni bekliyor!' }
];

export interface PersonalizedGreetingResult {
  timeBadge: string;
  headline: string;
  mainLine: string;
  personalBadgeLine?: string;
  kidEmoji?: string;
}

export function buildPersonalizedGreeting(
  user: UserProfile,
  analytics: AnalyticsStore,
  date: Date = new Date(),
  seedOffset = 0
): PersonalizedGreetingResult {
  const hour = date.getHours();

  // Check if user frequently logs in at night (22..04)
  const nightEntries = [22, 23, 0, 1, 2, 3, 4].reduce(
    (sum, h) => sum + (analytics.loginHours?.[h] || 0),
    0
  );
  const totalEntries = Object.values(analytics.loginHours || {}).reduce((a, b) => a + b, 0);
  const isNightHour = hour >= 22 || hour < 5;
  const isNightOwlUser = isNightHour || (totalEntries > 0 && nightEntries / totalEntries >= 0.35);

  let timeBadge = '☀️ İyi Günler';
  let timeWord = 'İyi günler';
  if (hour >= 5 && hour < 12) {
    timeBadge = '🌅 Günaydın';
    timeWord = 'Günaydın';
  } else if (hour >= 12 && hour < 17) {
    timeBadge = '☀️ İyi Günler';
    timeWord = 'İyi günler';
  } else if (hour >= 17 && hour < 22) {
    timeBadge = '🌆 İyi Akşamlar';
    timeWord = 'İyi akşamlar';
  } else {
    timeBadge = '🦉 Gece Mesaisi';
    timeWord = 'Uyumadın mı daha? İyi geceler';
  }

  // Kid reader greeting
  if (user.ageGroup === '0-5' || user.ageGroup === '5-10') {
    const pick = KIDS_GREETINGS[(date.getDate() + hour + seedOffset) % KIDS_GREETINGS.length];
    return {
      timeBadge,
      headline: `${timeWord}, ${user.fullName}! ${pick.emoji}`,
      mainLine: pick.text,
      personalBadgeLine: '🧸 Çocuklara Özel Sesli & Resimli Kütüphane',
      kidEmoji: pick.emoji
    };
  }

  // Pick funny / night greeting from 100+ pool
  const poolIndex =
    Math.abs(date.getDate() * 7 + hour * 3 + seedOffset * 13 + user.fullName.length) %
    FUNNY_GREETING_POOL.length;
  const mainLine = isNightHour
    ? NIGHT_OWL_GREETINGS[(date.getDate() + hour + seedOffset) % NIGHT_OWL_GREETINGS.length]
    : FUNNY_GREETING_POOL[poolIndex];

  // Personalized style badge based on Poetry, Pop, Rap, Night Owl or other genres
  let personalBadgeLine: string | undefined;
  const likesPoetry =
    user.favoriteGenres.includes('Şiir') ||
    analytics.pageDwell.some((d) => d.genre === 'Şiir');
  const musicJoined = user.musicGenres.join(' ').toLowerCase();
  const likesPop = musicJoined.includes('pop');
  const likesRap = musicJoined.includes('rap') || musicJoined.includes('hip-hop') || musicJoined.includes('trap');

  const variants: string[] = [];
  if (likesPoetry) {
    variants.push(POEM_GREETINGS[(date.getDate() + seedOffset) % POEM_GREETINGS.length]);
  }
  if (likesPop) {
    variants.push(POP_MUSIC_GREETINGS[(date.getDate() + seedOffset) % POP_MUSIC_GREETINGS.length]);
  }
  if (likesRap) {
    variants.push(RAP_MUSIC_GREETINGS[(date.getDate() + seedOffset) % RAP_MUSIC_GREETINGS.length]);
  }
  if (isNightOwlUser) {
    variants.push('🌙 Gece aktif okur profili: Başlasın gece mesaisi — sakin kütüphane senin!');
  }

  if (variants.length > 0) {
    personalBadgeLine = variants[(seedOffset + hour) % variants.length];
  } else if (user.favoriteGenres.length > 0) {
    personalBadgeLine = `✨ Favori türün "${user.favoriteGenres[0]}" için taze öneriler hazırlandı.`;
  }

  return {
    timeBadge,
    headline: `${timeWord}, ${user.fullName}`,
    mainLine,
    personalBadgeLine
  };
}
