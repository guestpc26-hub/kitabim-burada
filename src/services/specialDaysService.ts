export type SpecialDayKind = 'national-celebration' | 'celebration' | 'commemoration' | 'mourning';

export interface SpecialDayItem {
  id: string;
  name: string;
  category: 'resmi' | 'anma-kulturel';
  kind: SpecialDayKind;
  exactDateLabel: string;
  showTurkishFlag: boolean;
  headline: string;
  meaningAndImportance: string;
  isMatch: (date: Date) => boolean;
}

function isSameMonthDay(d: Date, month1to12: number, day: number): boolean {
  return d.getMonth() + 1 === month1to12 && d.getDate() === day;
}

function isNthSundayOfMonth(d: Date, month1to12: number, nth: number): boolean {
  if (d.getMonth() + 1 !== month1to12 || d.getDay() !== 0) return false;
  const occ = Math.floor((d.getDate() - 1) / 7) + 1;
  return occ === nth;
}

function isInDateRanges(d: Date, ranges: Array<[string, string]>): boolean {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const iso = `${y}-${m}-${day}`;
  return ranges.some(([start, end]) => iso >= start && iso <= end);
}

// 2025-2030 Diyanet takvimine uygun Ramazan ve Kurban Bayramı aralıkları
const RAMAZAN_RANGES: Array<[string, string]> = [
  ['2025-03-30', '2025-04-01'],
  ['2026-03-20', '2026-03-22'],
  ['2027-03-09', '2027-03-11'],
  ['2028-02-26', '2028-02-28'],
  ['2029-02-14', '2029-02-16'],
  ['2030-02-04', '2030-02-06']
];

const KURBAN_RANGES: Array<[string, string]> = [
  ['2025-06-06', '2025-06-09'],
  ['2026-05-27', '2026-05-30'],
  ['2027-05-16', '2027-05-19'],
  ['2028-05-05', '2028-05-08'],
  ['2029-04-24', '2029-04-27'],
  ['2030-04-13', '2030-04-16']
];

export const ALL_SPECIAL_DAYS: SpecialDayItem[] = [
  // === RESMİ TATİLLER VE ULUSAL GÜNLER (9) ===
  {
    id: 'yilbasi',
    name: 'Yılbaşı',
    category: 'resmi',
    kind: 'celebration',
    exactDateLabel: '1 Ocak',
    showTurkishFlag: false,
    headline: '1 Ocak Yılbaşı Kutlu Olsun!',
    meaningAndImportance:
      'Yeni yılın tüm insanlığa sağlık, huzur, yeni kitaplar ve taze başlangıçlar getirmesini dileriz. Geçmiş yılın birikimiyle umut dolu sayfalara adım atma günüdür.',
    isMatch: (d) => isSameMonthDay(d, 1, 1)
  },
  {
    id: '23-nisan',
    name: '23 Nisan Ulusal Egemenlik ve Çocuk Bayramı',
    category: 'resmi',
    kind: 'national-celebration',
    exactDateLabel: '23 Nisan 1920',
    showTurkishFlag: true,
    headline: '23 Nisan Ulusal Egemenlik ve Çocuk Bayramı Kutlu Olsun!',
    meaningAndImportance:
      '23 Nisan 1920 tarihinde Türkiye Büyük Millet Meclisi açılarak egemenlik kayıtsız şartsız millete verilmiştir. Gazi Mustafa Kemal Atatürk tarafından dünya çocuklarına armağan edilen eşsiz bayramdır.',
    isMatch: (d) => isSameMonthDay(d, 4, 23)
  },
  {
    id: '1-mayis',
    name: '1 Mayıs Emek ve Dayanışma Günü',
    category: 'resmi',
    kind: 'celebration',
    exactDateLabel: '1 Mayıs',
    showTurkishFlag: true,
    headline: '1 Mayıs Emek ve Dayanışma Günü Kutlu Olsun!',
    meaningAndImportance:
      'Alın teriyle üreten, hayatı güzelleştiren tüm emekçilerin haklarının, kardeşliğinin ve dayanışmasının simgelendiği anlamlı gündür. Emeğe verilen değer, güçlü bir toplumun temelidir.',
    isMatch: (d) => isSameMonthDay(d, 5, 1)
  },
  {
    id: '19-mayis',
    name: "19 Mayıs Atatürk'ü Anma, Gençlik ve Spor Bayramı",
    category: 'resmi',
    kind: 'national-celebration',
    exactDateLabel: '19 Mayıs 1919',
    showTurkishFlag: true,
    headline: "19 Mayıs Atatürk'ü Anma, Gençlik ve Spor Bayramı Kutlu Olsun!",
    meaningAndImportance:
      '19 Mayıs 1919 tarihinde Gazi Mustafa Kemal Atatürk’ün Samsun’a çıkışıyla Millî Mücadele meşalesi yakılmıştır. Bağımsızlık ruhunun ve geleceğimiz olan gençliğe duyulan güvenin nişanesidir.',
    isMatch: (d) => isSameMonthDay(d, 5, 19)
  },
  {
    id: '15-temmuz',
    name: '15 Temmuz Demokrasi ve Millî Birlik Günü',
    category: 'resmi',
    kind: 'commemoration',
    exactDateLabel: '15 Temmuz 2016',
    showTurkishFlag: true,
    headline: '15 Temmuz 2016 — Demokrasi ve Millî Birlik Günü',
    meaningAndImportance:
      '15 Temmuz 2016 gecesi milletimizin demokrasi, hukuk ve millî irade uğruna gösterdiği tarihî direnişin anma günüdür. Vatan ve demokrasi uğruna canlarını feda eden aziz şehitlerimizi rahmetle, gazilerimizi minnetle anıyoruz.',
    isMatch: (d) => isSameMonthDay(d, 7, 15)
  },
  {
    id: '30-agustos',
    name: '30 Ağustos Zafer Bayramı',
    category: 'resmi',
    kind: 'national-celebration',
    exactDateLabel: '30 Ağustos 1922',
    showTurkishFlag: true,
    headline: '30 Ağustos Zafer Bayramı Kutlu Olsun!',
    meaningAndImportance:
      '30 Ağustos 1922 tarihinde Başkomutanlık Meydan Muharebesi ile Anadolu’nun ebedî vatanımız olduğu tüm dünyaya ilan edilmiştir. Bağımsızlığımızın ve aziz milletimizin sarsılmaz iradesinin zafer günüdür.',
    isMatch: (d) => isSameMonthDay(d, 8, 30)
  },
  {
    id: '29-ekim',
    name: '29 Ekim Cumhuriyet Bayramı',
    category: 'resmi',
    kind: 'national-celebration',
    exactDateLabel: '29 Ekim 1923',
    showTurkishFlag: true,
    headline: '29 Ekim Cumhuriyet Bayramı Kutlu Olsun!',
    meaningAndImportance:
      '29 Ekim 1923 tarihinde Cumhuriyet ilan edilerek çağdaş, özgür ve eşit yurttaşlık temeline dayanan Türkiye Cumhuriyeti kurulmuştur. En büyük ortak değerimiz olan Cumhuriyetimizi gururla kutluyoruz.',
    isMatch: (d) => isSameMonthDay(d, 10, 29)
  },
  {
    id: 'ramazan-bayrami',
    name: 'Ramazan Bayramı',
    category: 'resmi',
    kind: 'celebration',
    exactDateLabel: 'Ramazan Bayramı',
    showTurkishFlag: true,
    headline: 'Ramazan Bayramınız Kutlu Olsun!',
    meaningAndImportance:
      'Birlik, bereket, paylaşma ve kırgınlıkların son bulup büyüklerin sevgiyle ziyaret edildiği mübarek bayram günleridir. Ailece sağlık ve neşe içinde güzel anılar biriktirmenizi dileriz.',
    isMatch: (d) => isInDateRanges(d, RAMAZAN_RANGES)
  },
  {
    id: 'kurban-bayrami',
    name: 'Kurban Bayramı',
    category: 'resmi',
    kind: 'celebration',
    exactDateLabel: 'Kurban Bayramı',
    showTurkishFlag: true,
    headline: 'Kurban Bayramınız Kutlu Olsun!',
    meaningAndImportance:
      'Yardımlaşmanın, ihtiyaç sahipleriyle paylaşmanın ve gönül bağlarını güçlendirmenin en güzel simgesidir. Sofralarınıza huzur ve sevgi dolmasını temenni ederiz.',
    isMatch: (d) => isInDateRanges(d, KURBAN_RANGES)
  },

  // === ÖNE ÇIKAN ANMA VE KÜLTÜREL GÜNLER (13) ===
  {
    id: '14-subat',
    name: '14 Şubat Sevgililer Günü',
    category: 'anma-kulturel',
    kind: 'celebration',
    exactDateLabel: '14 Şubat',
    showTurkishFlag: false,
    headline: '14 Şubat Sevgililer Günü Kutlu Olsun!',
    meaningAndImportance:
      'Sevginin, vefanın ve kalpten gelen güzel sözlerin hatırlandığı özel bir gündür. Sevdiğiniz kişilere bugün bir aşk romanı veya anlamlı bir şiir hediye edebilirsiniz.',
    isMatch: (d) => isSameMonthDay(d, 2, 14)
  },
  {
    id: '8-mart',
    name: '8 Mart Dünya Kadınlar Günü',
    category: 'anma-kulturel',
    kind: 'celebration',
    exactDateLabel: '8 Mart',
    showTurkishFlag: false,
    headline: '8 Mart Dünya Kadınlar Günü Kutlu Olsun!',
    meaningAndImportance:
      'Bilimden sanata, edebiyattan toplumsal yaşama kadar her alanda emek veren, ilham olan tüm kadınların eşitlik ve başarı günüdür.',
    isMatch: (d) => isSameMonthDay(d, 3, 8)
  },
  {
    id: '14-mart-tip',
    name: '14 Mart Tıp Bayramı',
    category: 'anma-kulturel',
    kind: 'celebration',
    exactDateLabel: '14 Mart 1827',
    showTurkishFlag: true,
    headline: '14 Mart Tıp Bayramı Kutlu Olsun!',
    meaningAndImportance:
      '14 Mart 1827’de modern tıp eğitiminin temellerinin atılmasıyla başlayan bu özel gün, insan sağlığı için gece gündüz fedakârca çalışan hekimlerimize ve tüm sağlık çalışanlarımıza şükran günüdür.',
    isMatch: (d) => isSameMonthDay(d, 3, 14)
  },
  {
    id: '18-mart-canakkale',
    name: '18 Mart Çanakkale Zaferi ve Şehitleri Anma Günü',
    category: 'anma-kulturel',
    kind: 'commemoration',
    exactDateLabel: '18 Mart 1915',
    showTurkishFlag: true,
    headline: '18 Mart 1915 — Çanakkale Zaferi ve Şehitleri Anma Günü',
    meaningAndImportance:
      '18 Mart 1915 tarihinde kazanılan Çanakkale Deniz Zaferi, vatan sevgisinin ve eşsiz fedakârlığın tarihteki en sarsılmaz destanıdır. Bu kutsal toprakları bize emanet eden bütün aziz şehitlerimizi saygı, rahmet ve minnetle anıyoruz.',
    isMatch: (d) => isSameMonthDay(d, 3, 18)
  },
  {
    id: '21-mart-nevruz',
    name: '21 Mart Nevruz Bayramı',
    category: 'anma-kulturel',
    kind: 'celebration',
    exactDateLabel: '21 Mart',
    showTurkishFlag: true,
    headline: '21 Mart Nevruz Bayramı Kutlu Olsun!',
    meaningAndImportance:
      'Doğanın uyanışını, baharın gelişini, bolluğu ve kardeşliği simgeleyen binlerce yıllık ortak kültür bayramımızdır.',
    isMatch: (d) => isSameMonthDay(d, 3, 21)
  },
  {
    id: '6-mayis-hidirellez',
    name: '6 Mayıs Hıdırellez',
    category: 'anma-kulturel',
    kind: 'celebration',
    exactDateLabel: '6 Mayıs',
    showTurkishFlag: false,
    headline: '6 Mayıs Hıdırellez Kutlu Olsun!',
    meaningAndImportance:
      'Baharın müjdecisi, umudun, bereketin ve güzel dileklerin paylaşıldığı köklü Anadolu geleneğidir.',
    isMatch: (d) => isSameMonthDay(d, 5, 6)
  },
  {
    id: 'anneler-gunu',
    name: 'Anneler Günü',
    category: 'anma-kulturel',
    kind: 'celebration',
    exactDateLabel: 'Mayıs Ayının 2. Pazarı',
    showTurkishFlag: false,
    headline: 'Anneler Günü Kutlu Olsun!',
    meaningAndImportance:
      'Karşılıksız sevgisi, sabrı ve şefkatiyle hayatımıza ilk ışığı yakan tüm annelerimize minnet ve sevgi sunma günüdür.',
    isMatch: (d) => isNthSundayOfMonth(d, 5, 2)
  },
  {
    id: 'babalar-gunu',
    name: 'Babalar Günü',
    category: 'anma-kulturel',
    kind: 'celebration',
    exactDateLabel: 'Haziran Ayının 3. Pazarı',
    showTurkishFlag: false,
    headline: 'Babalar Günü Kutlu Olsun!',
    meaningAndImportance:
      'Ailesinin yanında dağ gibi duran, emeği ve rehberliğiyle yol gösteren tüm babalara teşekkür etme günüdür.',
    isMatch: (d) => isNthSundayOfMonth(d, 6, 3)
  },
  {
    id: '1-temmuz-kabotaj',
    name: '1 Temmuz Kabotaj ve Deniz Bayramı',
    category: 'anma-kulturel',
    kind: 'national-celebration',
    exactDateLabel: '1 Temmuz 1926',
    showTurkishFlag: true,
    headline: '1 Temmuz Denizcilik ve Kabotaj Bayramı Kutlu Olsun!',
    meaningAndImportance:
      '1 Temmuz 1926’da yürürlüğe giren Kabotaj Kanunu ile Türk denizlerinde ve limanlarında egemenlik hakkımız kesinleşmiştir. Mavi Vatan’daki özgürlüğümüzün simge günüdür.',
    isMatch: (d) => isSameMonthDay(d, 7, 1)
  },
  {
    id: '10-kasim',
    name: "10 Kasım Atatürk'ü Anma Günü",
    category: 'anma-kulturel',
    kind: 'mourning',
    exactDateLabel: '10 Kasım 1938',
    showTurkishFlag: true,
    headline: '10 Kasım 1938 — Gazi Mustafa Kemal Atatürk’ü Saygı ve Özlemle Anıyoruz',
    meaningAndImportance:
      '10 Kasım 1938 saat 09.05’te aramızdan ayrılan Türkiye Cumhuriyeti’nin kurucusu Gazi Mustafa Kemal Atatürk’ün ebediyete intikalinin yıl dönümüdür. Fikirlerini, devrimlerini ve bizlere bıraktığı bağımsız Cumhuriyeti sonsuz saygı, rahmet ve özlemle anıyoruz.',
    isMatch: (d) => isSameMonthDay(d, 11, 10)
  },
  {
    id: '24-kasim-ogretmenler',
    name: '24 Kasım Öğretmenler Günü',
    category: 'anma-kulturel',
    kind: 'national-celebration',
    exactDateLabel: '24 Kasım 1928',
    showTurkishFlag: true,
    headline: '24 Kasım Öğretmenler Günü Kutlu Olsun!',
    meaningAndImportance:
      '24 Kasım 1928 tarihinde Başöğretmen Gazi Mustafa Kemal Atatürk’ün Millet Mektepleri Başöğretmenliğini kabul edişinin yıl dönümüdür. Bilgiyi sevgiyle öğreten bütün öğretmenlerimize saygıyla.',
    isMatch: (d) => isSameMonthDay(d, 11, 24)
  },
  {
    id: '10-aralik-insan-haklari',
    name: '10 Aralık Dünya İnsan Hakları Günü',
    category: 'anma-kulturel',
    kind: 'celebration',
    exactDateLabel: '10 Aralık 1948',
    showTurkishFlag: false,
    headline: '10 Aralık Dünya İnsan Hakları Günü Kutlu Olsun!',
    meaningAndImportance:
      '10 Aralık 1948’de Birleşmiş Milletler İnsan Hakları Evrensel Bildirgesi’nin kabul edilişinin yıl dönümüdür. Her insanın eşit hak ve onurla yaşamasının önemini hatırlatır.',
    isMatch: (d) => isSameMonthDay(d, 12, 10)
  },
  {
    id: 'yerli-mali-haftasi',
    name: '12–18 Aralık Tutum, Yatırım ve Türk Malları Haftası',
    category: 'anma-kulturel',
    kind: 'celebration',
    exactDateLabel: '12–18 Aralık',
    showTurkishFlag: true,
    headline: '12–18 Aralık Tutum, Yatırım ve Türk Malları Haftası Kutlu Olsun!',
    meaningAndImportance:
      'Ülkemizde yerli üretimi desteklemenin, kaynakları israf etmeden tutumlu olmanın ve paylaşmanın öneminin vurgulandığı anlamlı kültür haftasıdır.',
    isMatch: (d) => d.getMonth() + 1 === 12 && d.getDate() >= 12 && d.getDate() <= 18
  }
];

export function getActiveSpecialDay(date: Date = new Date()): SpecialDayItem | null {
  return ALL_SPECIAL_DAYS.find((item) => item.isMatch(date)) || null;
}
