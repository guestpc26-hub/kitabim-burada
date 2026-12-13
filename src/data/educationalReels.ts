import { Book } from '../types/book';

export type EduVisualType =
  | 'steps-flow'
  | 'checklist'
  | 'shield'
  | 'diagram-cycle'
  | 'data-bars'
  | 'pyramid';

export interface EducationalSlide {
  stepNumber: number;
  startSec: number;
  endSec: number;
  headline: string;
  summary: string;
  bullets: string[];
  narration: string;
  emoji: string;
  visualType: EduVisualType;
  visualTitle: string;
  visualItems: Array<{ label: string; value?: string; badge?: string }>;
}

export interface OfficialSourceRef {
  institution: string;
  documentTitle: string;
  url?: string;
  year?: string;
}

export interface EducationalReelSpec {
  id: string;
  durationSec: number;
  title: string;
  subtitle: string;
  badge: string;
  categoryLabel: string;
  gradient: [string, string];
  accentEmoji: string;
  coverArtUrl: string;
  officialSources: OfficialSourceRef[];
  writtenSummary: string;
  eduSlides: EducationalSlide[];
  narrationText: string;
  narrationLang: 'tr';
  filterGroup: 'egitim-video';
  kind: 'education-video';
  ageSafeForKids: boolean;
  book?: Book;
}

function buildTimedSlides(
  totalSec: number,
  raw: Array<Omit<EducationalSlide, 'stepNumber' | 'startSec' | 'endSec'>>
): EducationalSlide[] {
  const count = raw.length;
  const perSlide = Math.floor(totalSec / count);
  return raw.map((item, idx) => {
    const startSec = idx * perSlide;
    const endSec = idx === count - 1 ? totalSec : (idx + 1) * perSlide;
    return {
      ...item,
      stepNumber: idx + 1,
      startSec,
      endSec
    };
  });
}

export const EDUCATIONAL_VIDEO_SPECS: EducationalReelSpec[] = [
  {
    id: 'edu-reel-01-arastirma',
    kind: 'education-video',
    filterGroup: 'egitim-video',
    durationSec: 180,
    title: 'Bilimsel Araştırma Nasıl Yapılır?',
    subtitle: 'TÜBİTAK & YÖK Akademik Rehber • 03:00',
    badge: '🔬 Araştırma • 3 dk',
    categoryLabel: 'Bilimsel Araştırma Yöntemleri',
    gradient: ['#1e3a8a', '#0284c7'],
    accentEmoji: '🔬',
    coverArtUrl: './covers/art/egitim-akademi.jpg',
    ageSafeForKids: true,
    narrationLang: 'tr',
    narrationText:
      'Bilimsel araştırma merak ettiğiniz bir soruyu netleştirmekle başlar, güvenilir hakemli kaynaklarla sınanır ve doğrulanabilir bulgularla sonuca ulaşır.',
    officialSources: [
      {
        institution: 'TÜBİTAK ULAKBİM',
        documentTitle: 'Bilimsel Araştırma ve Etik İlkeler Rehberi (TR Dizin)',
        url: 'https://trdizin.gov.tr',
        year: '2024'
      },
      {
        institution: 'Yükseköğretim Kurulu (YÖK)',
        documentTitle: 'Bilimsel Araştırma ve Yayın Etiği Yönergesi',
        url: 'https://www.yok.gov.tr',
        year: '2023'
      },
      {
        institution: 'UNESCO',
        documentTitle: 'Open Science & Academic Inquiry Framework',
        url: 'https://www.unesco.org',
        year: '2023'
      }
    ],
    writtenSummary:
      'Etkili ve güvenilir bir araştırma 6 temel adımdan oluşur: (1) Sınırlandırılmış net araştırma sorusu yazmak, (2) YÖK Tez Merkezi, TÜBİTAK TR Dizin ve Google Akademik üzerinden birincil/hakemli kaynakları taramak, (3) Kaynağın yazar, yayın yılı, yöntem ve çıkar çatışmasını kontrol etmek, (4) Bilgileri çapraz doğrulamadan geçirerek not kartlarına işlemek, (5) APA/IEEE gibi kurallara uygun atıf yaparak intihalden kaçınmak ve (6) Bulguları sade, kanıta dayalı bir rapor hâlinde özetlemek.',
    eduSlides: buildTimedSlides(180, [
      {
        headline: '1. Doğru ve Daraltılmış Soru Sormak',
        summary: 'Geniş konular yerine cevabı ölçülebilir, net bir araştırma sorusu belirleyin.',
        bullets: [
          'Kötü örnek: "Yapay zekâ nedir?" (Çok geniş)',
          'İyi örnek: "İlköğretimde sesli kitaplar okuduğunu anlamayı nasıl etkiler?"',
          'Konuyu zaman, mekân ve hedef kitle ile sınırlayın.'
        ],
        narration:
          'Araştırmaya başlarken ilk kural, geniş başlıklar yerine sınırı belli, ölçülebilir bir araştırma sorusu kurmaktır.',
        emoji: '❓',
        visualType: 'steps-flow',
        visualTitle: 'Araştırma Sorusu Daraltma Akışı',
        visualItems: [
          { label: 'Geniş Konu Seç', badge: '1' },
          { label: 'Alt Problem Bul', badge: '2' },
          { label: 'Hedef & Kapsam Belirle', badge: '3' },
          { label: 'Net Soru Yaz', badge: '4' }
        ]
      },
      {
        headline: '2. Resmî ve Hakemli Kaynak Tarama',
        summary: 'Sosyal medya söylentileri yerine hakemli dergi, üniversite ve resmî kurum arşivlerini tarayın.',
        bullets: [
          'TÜBİTAK TR Dizin ve DergiPark’tan Türkçe hakemli makalelere ulaşın.',
          'YÖK Ulusal Tez Merkezi’nde lisansüstü çalışmaları inceleyin.',
          'Uluslararası veriler için UNESCO, WHO ve PubMed kullanın.'
        ],
        narration:
          'İkinci adımda TÜBİTAK TR Dizin, DergiPark ve YÖK Tez Merkezi gibi hakem denetiminden geçmiş birincil arşivleri tarayın.',
        emoji: '🏛️',
        visualType: 'checklist',
        visualTitle: 'Güvenilir Akademik Veritabanları',
        visualItems: [
          { label: 'TÜBİTAK TR Dizin & DergiPark', value: 'Hakemli Makale' },
          { label: 'YÖK Ulusal Tez Merkezi', value: 'Akademik Tez' },
          { label: 'TÜİK & Resmî Gazete', value: 'Resmî İstatistik' },
          { label: 'UNESCO / PubMed / IEEE', value: 'Küresel Literatür' }
        ]
      },
      {
        headline: '3. Kaynak Kalitesini Değerlendirme (CRAAP)',
        summary: 'Bulduğunuz her metnin güncellik, yetkinlik ve kanıt düzeyini 4 ölçütle test edin.',
        bullets: [
          'Güncellik: Veri son 5 yıl içinde mi güncellenmiş?',
          'Yazar Yetkinliği: Yazar veya kurum konunun uzmanı mı?',
          'Kanıt: İddialar istatistik, deney veya birincil belgeye mi dayanıyor?'
        ],
        narration:
          'Her kaynağı hemen kabul etmeyin. Yayın tarihini, yazarın uzmanlığını, yöntem şeffaflığını ve sunulan verileri denetleyin.',
        emoji: '🔎',
        visualType: 'data-bars',
        visualTitle: 'Kaynak Güvenilirlik Ağırlıkları',
        visualItems: [
          { label: 'Hakemli & Deneysel Kanıt', value: '%95 Güven' },
          { label: 'Resmî Kurum Raporları', value: '%90 Güven' },
          { label: 'Uzman Ders Kitapları', value: '%85 Güven' },
          { label: 'Doğrulanmamış Bloglar', value: '%20 Güven' }
        ]
      },
      {
        headline: '4. Not Alma ve Çapraz Doğrulama',
        summary: 'Önemli bir bilgiyi tek kaynaktan değil, birbirinden bağımsız en az 2–3 kaynaktan doğrulayın.',
        bullets: [
          'Alıntıyı sayfa numarasıyla birlikte kendi cümlelerinizle özetleyin.',
          'Farklı görüşteki bilimsel bulguları da tabloda karşılaştırın.',
          'Kişisel yorumunuzu veri notlarından ayrı renkle işaretleyin.'
        ],
        narration:
          'Önemli bir istatistiği veya iddiayı mutlaka birbirinden bağımsız en az iki resmî veya akademik kaynakla çapraz doğrulayın.',
        emoji: '📝',
        visualType: 'diagram-cycle',
        visualTitle: 'Çapraz Doğrulama Döngüsü',
        visualItems: [
          { label: '1. Kaynaktan Oku', badge: 'Oku' },
          { label: 'Sayfa & Tarih Not Et', badge: 'Kaydet' },
          { label: '2. Kaynakla Karşılaştır', badge: 'Kıyasla' },
          { label: 'Kendi Cümlenle Özetle', badge: 'Sentezle' }
        ]
      },
      {
        headline: '5. Doğru Atıf ve Yayın Etiği',
        summary: 'Başkasının emeğini kaynak göstermeden kullanmak etik ihlaldir; her fikrin sahibini belirtin.',
        bullets: [
          'Doğrudan alıntıları tırnak içinde ve sayfa numarasıyla verin.',
          'Dolaylı özetlemelerde dahi yazar soyadı ve yıl bilgisini ekleyin.',
          'Kaynakça bölümünde erişim tarihini ve resmî bağlantıyı paylaşın.'
        ],
        narration:
          'Bilimsel dürüstlüğün temeli doğru atıf yapmaktır. Kendi cümlelerinizle özetleseniz bile fikrin kaynağına mutlaka atıf verin.',
        emoji: '⚖️',
        visualType: 'shield',
        visualTitle: 'Araştırma Etiği Kalkanı',
        visualItems: [
          { label: 'İntihalden Kaçınma', badge: 'Tırnak + Atıf' },
          { label: 'Veri Manipülasyonu Yok', badge: 'Ham Veri' },
          { label: 'Kaynakça Şeffaflığı', badge: 'DOI / URL' }
        ]
      },
      {
        headline: '6. Yapılandırılmış Sunum ve Sonuç',
        summary: 'Bulgularınızı Giriş, Yöntem, Bulgular ve Sonuç akışıyla herkesin anlayacağı şekilde düzenleyin.',
        bullets: [
          'Başta sorduğunuz soruya net bir yanıt verin.',
          'Sayısal verileri tablo veya grafikle görselleştirin.',
          'Araştırmanın sınırlılıklarını ve yeni soru önerilerini paylaşın.'
        ],
        narration:
          'Son adımda bulgularınızı giriş, yöntem, bulgular ve sonuç sırasıyla sade biçimde düzenleyerek net grafiklerle sunun.',
        emoji: '📊',
        visualType: 'pyramid',
        visualTitle: 'Rapor Yapısı Piramidi',
        visualItems: [
          { label: 'Net Sonuç & Öneri', badge: 'Zirve' },
          { label: 'Karşılaştırmalı Bulgular & Grafik', badge: 'Orta' },
          { label: 'Soru, Yöntem & Resmî Kaynaklar', badge: 'Temel' }
        ]
      }
    ])
  },
  {
    id: 'edu-reel-02-kaynak-dogrulama',
    kind: 'education-video',
    filterGroup: 'egitim-video',
    durationSec: 150,
    title: 'Güvenilir Kaynak Doğrulama & Medya Okuryazarlığı',
    subtitle: 'UNESCO & BTK Bilgi Okuryazarlığı • 02:30',
    badge: '🛡️ Doğrulama • 2.5 dk',
    categoryLabel: 'Bilgi Okuryazarlığı',
    gradient: ['#0f766e', '#047857'],
    accentEmoji: '🛡️',
    coverArtUrl: './covers/art/egitim-akademi.jpg',
    ageSafeForKids: true,
    narrationLang: 'tr',
    narrationText:
      'İnternette gördüğümüz her bilgi doğru değildir; başlık tuzağını tanımak, alan adını incelemek ve görselin aslını aramak sizi yanlış bilgiden korur.',
    officialSources: [
      {
        institution: 'UNESCO',
        documentTitle: 'Media and Information Literacy Curriculum',
        url: 'https://www.unesco.org',
        year: '2024'
      },
      {
        institution: 'T.C. İletişim Başkanlığı / BTK',
        documentTitle: 'Dezenformasyonla Mücadele ve Dijital Güvenlik Rehberi',
        url: 'https://www.btk.gov.tr',
        year: '2024'
      }
    ],
    writtenSummary:
      'Dijital dünyada yanlış bilgiden korunmak için 5 adımda doğrulama yapın: Öfkeyi veya aşırı heyecanı tetikleyen tıklama tuzaklarına hemen inanmayın; URL uzantısını (.gov.tr, .edu.tr) denetleyin; haberi paylaşmadan önce birincil resmî açıklamaya bakın; şüpheli görselleri tersine görsel arama ile kontrol edin; tarih ve bağlamı (eski olayın bugünkü gibi sunulmasını) mutlaka sınayın.',
    eduSlides: buildTimedSlides(150, [
      {
        headline: '1. Duygusal Tıklama Tuzaklarını Fark Et',
        summary: 'Yanıltıcı içerikler genellikle panik, öfke veya aşırı merak uyandırarak paylaşmanızı hedefler.',
        bullets: [
          '"Şok gelişme, hemen paylaş!" dilinden şüphelenin.',
          'Bilimsel metinler ölçülü ve kanıt odaklı bir dil kullanır.',
          'Paylaşmadan önce mutlaka 30 saniye durup kontrol edin.'
        ],
        narration:
          'Yanlış haberlerin en belirgin işareti panik veya aşırı heyecan uyandırarak sizi düşünmeden paylaşmaya itmesidir.',
        emoji: '⚠️',
        visualType: 'shield',
        visualTitle: 'Manipülasyon İşaretleri',
        visualItems: [
          { label: 'Abartılı Büyük Harf Başlık', badge: 'Uyarı' },
          { label: 'İsimsiz "Bir Uzman" İfadesi', badge: 'Eksik' },
          { label: 'Acil Paylaşım Baskısı', badge: 'Tuzak' }
        ]
      },
      {
        headline: '2. Alan Adı ve Künye Kontrolü',
        summary: 'Web sitesinin uzantısı ve "Hakkımızda / Künye" bölümü kaynağın kimliğini ortaya koyar.',
        bullets: [
          '.gov.tr resmî devlet kurumlarını, .edu.tr üniversiteleri gösterir.',
          'Taklit alan adlarına (ör. harf oyunu yapan sahte sitelere) dikkat edin.',
          'Yazar ve editör kadrosu şeffaf olmayan sitelerden uzak durun.'
        ],
        narration:
          'Bağlantı çubuğundaki uzantıyı inceleyin. Resmî kurumlar için gov.tr, üniversiteler için edu.tr uzantısı güvence sağlar.',
        emoji: '🌐',
        visualType: 'checklist',
        visualTitle: 'Alan Adı Güven Rehberi',
        visualItems: [
          { label: '.gov.tr', value: 'Resmî Kamu Kurumu' },
          { label: '.edu.tr / .ac.uk', value: 'Üniversite & Akademi' },
          { label: 'resmigazete.gov.tr', value: 'Kanun & Yönetmelik' },
          { label: 'Sahte ekli URL', value: 'Yüksek Risk' }
        ]
      },
      {
        headline: '3. Tarih, Bağlam ve Birincil Kaynak',
        summary: 'Doğru bir fotoğraf veya söz, bağlamından koparılıp bugüne aitmiş gibi sunulabilir.',
        bullets: [
          'Haberdeki istatistiğin veya yönetmeliğin orijinal tarihini kontrol edin.',
          'Metinde anılan kurumun kendi duyuru sayfasına girip teyit alın.',
          'Çeviri haberlerde orijinal metinle anlam farkı olup olmadığına bakın.'
        ],
        narration:
          'Eski tarihli bir olayın yeniymiş gibi dolaşıma sokulmasını önlemek için yayın tarihini ve birincil duyuruyu kontrol edin.',
        emoji: '📅',
        visualType: 'steps-flow',
        visualTitle: 'Yatay Okuma Yöntemi',
        visualItems: [
          { label: 'Yeni Sekme Aç', badge: '1' },
          { label: 'Kurumu Ara', badge: '2' },
          { label: 'Orijinal Tarihe Bak', badge: '3' },
          { label: 'Teyit Et', badge: '4' }
        ]
      },
      {
        headline: '4. Görsel ve Video Teyidi',
        summary: 'Ekran görüntüleri kolayca değiştirilebilir; görseli kendi gözünüzle değil kaynakla doğrulayın.',
        bullets: [
          'Görseli tersine görsel arama ile ilk yayınlandığı yere kadar izleyin.',
          'Gölge yönü, saat ve arka plan tabelaları mekân tutarlılığını gösterir.',
          'Yapay zekâ üretimi görsellerde el, yazı ve doku bozulmalarına bakın.'
        ],
        narration:
          'Şüpheli bir fotoğraf gördüğünüzde tersine görsel arama ile o karenin ilk ne zaman ve nerede çekildiğini bulun.',
        emoji: '🖼️',
        visualType: 'diagram-cycle',
        visualTitle: 'Görsel Doğrulama Döngüsü',
        visualItems: [
          { label: 'Görseli İncele', badge: 'Detay' },
          { label: 'İlk Kaynağı Ara', badge: 'Ters Arama' },
          { label: 'Tarih & Yer Eşle', badge: 'Konum' },
          { label: 'Sonucu Paylaş', badge: 'Doğru' }
        ]
      },
      {
        headline: '5. Doğrulanmamış Bilgiyi Paylaşma',
        summary: 'Bilgi kirliliğini durduran en güçlü adım bilinçli okuyucunun kendisidir.',
        bullets: [
          'Emin olmadığınız içerikleri aile gruplarında paylaşmayın.',
          'Yanlış olduğunu fark ettiğiniz paylaşımları nazikçe resmî linkle düzeltin.',
          'Sağlık, afet ve ekonomi konularında sadece yetkili kurumları izleyin.'
        ],
        narration:
          'Unutmayın, doğruluğundan emin olmadığınız bir mesajı iletmemek bilgi kirliliğini daha başlarken durdurur.',
        emoji: '✅',
        visualType: 'data-bars',
        visualTitle: 'Doğru Bilgi Etkisi',
        visualItems: [
          { label: 'Birincil Resmî Açıklama', value: '%100 Net' },
          { label: 'Çapraz Teyitli Haber', value: '%90 Net' },
          { label: 'Söylenti & İletilen Mesaj', value: '%10 Riskli' }
        ]
      }
    ])
  },
  {
    id: 'edu-reel-03-ders-calisma',
    kind: 'education-video',
    filterGroup: 'egitim-video',
    durationSec: 180,
    title: 'Etkili Ders Çalışma, Pomodoro & Aktif Hatırlama',
    subtitle: 'T.C. Millî Eğitim Bakanlığı Öğrenme Rehberi • 03:00',
    badge: '🎓 Ders & Öğrenme • 3 dk',
    categoryLabel: 'Eğitim ve Verimli Çalışma',
    gradient: ['#4f46e5', '#7c3aed'],
    accentEmoji: '🎓',
    coverArtUrl: './covers/art/egitim-akademi.jpg',
    ageSafeForKids: true,
    narrationLang: 'tr',
    narrationText:
      'Sadece altını çizip tekrar okumak yerine 25 dakikalık odak blokları, aktif hatırlama ve aralıklı tekrarla öğrendiklerinizi kalıcı hafızaya taşıyın.',
    officialSources: [
      {
        institution: 'T.C. Millî Eğitim Bakanlığı (MEB)',
        documentTitle: 'Özel Eğitim ve Rehberlik — Verimli Ders Çalışma Kılavuzu',
        url: 'https://orgm.meb.gov.tr',
        year: '2024'
      },
      {
        institution: 'MEB EBA Akademi',
        documentTitle: 'Bilişsel Öğrenme ve Sınav Hazırlık Stratejileri',
        url: 'https://www.eba.gov.tr',
        year: '2024'
      }
    ],
    writtenSummary:
      'Bilişsel psikoloji ve MEB rehberlik kılavuzlarına göre pasif tekrar düşük kalıcılık sağlar. Odaklanmak için 25 dakika çalışma + 5 dakika mola (Pomodoro) tekniğini uygulayın; çalıştıktan hemen sonra kitabı kapatıp öğrendiklerinizi boş kâğıda yazın (Aktif Hatırlama); bilgileri 1., 3., 7. ve 21. günlerde kısa tekrarlarla pekiştirin ve uyku düzeninizi koruyun.',
    eduSlides: buildTimedSlides(180, [
      {
        headline: '1. Pasif Okumadan Aktif Öğrenmeye Geçiş',
        summary: 'Aynı sayfayı üst üste okumak yerine beyninizi bilgiyi geri çağırmaya zorlayın.',
        bullets: [
          'Bölümü okuduktan sonra kitabı kapatıp 3 dk içinde ana fikri anlatın.',
          'Kendi cümlelerinizle mini soru-cevap kartları hazırlayın.',
          'Bir konuyu başkasına öğretmek (Feynman Tekniği) eksikleri hemen gösterir.'
        ],
        narration:
          'Metni defalarca pasifçe okumak yerine kitabı kapatıp hatırladıklarınızı yazmak kalıcılığı iki katına çıkarır.',
        emoji: '🧠',
        visualType: 'data-bars',
        visualTitle: 'Öğrenme Kalıcılığı Karşılaştırması',
        visualItems: [
          { label: 'Başkasına Anlatma & Uygulama', value: '%85 Kalıcı' },
          { label: 'Aktif Hatırlama & Test', value: '%75 Kalıcı' },
          { label: 'Sadece Tekrar Okuma', value: '%25 Kalıcı' }
        ]
      },
      {
        headline: '2. Pomodoro Odak Tekniği (25 + 5)',
        summary: 'Uzun saatler masada bunalmak yerine kısa ve kesintisiz odak seansları planlayın.',
        bullets: [
          'Telefonu sessize alın ve bildirimleri görüş alanından kaldırın.',
          '25 dakika boyunca yalnızca tek bir derse veya konuya odaklanın.',
          '5 dakikalık molada ekrana bakmayın; ayağa kalkın, su için, nefes alın.'
        ],
        narration:
          'Yirmi beş dakikalık odak blokları ve beş dakikalık gerçek molalar zihinsel yorgunluğu önler ve ertelemeyi azaltır.',
        emoji: '⏱️',
        visualType: 'steps-flow',
        visualTitle: 'Pomodoro Döngüsü',
        visualItems: [
          { label: 'Hedef Seç', badge: '2 dk' },
          { label: 'Tam Odak Çalış', badge: '25 dk' },
          { label: 'Ekransız Mola', badge: '5 dk' },
          { label: '4 Tur Sonra Büyük Mola', badge: '20 dk' }
        ]
      },
      {
        headline: '3. Aralıklı Tekrar (Ebbinghaus Eğrisi)',
        summary: 'Yeni bilgiyi 1., 3., 7. ve 21. günlerde kısa tekrar ederek unutmayı durdurun.',
        bullets: [
          'İlk gün sonunda 10 dakikalık özet gözden geçirme yapın.',
          '3. ve 7. günlerde kendinize 5 soruluk mini deneme uygulayın.',
          'Yanlış yaptığınız soruları ayrı bir hata defterinde toplayın.'
        ],
        narration:
          'Sınava son gece çalışmak yerine birinci, üçüncü ve yedinci günlerde yapılan kısa tekrarlar bilgiyi kalıcı hâle getirir.',
        emoji: '📆',
        visualType: 'diagram-cycle',
        visualTitle: 'Aralıklı Tekrar Takvimi',
        visualItems: [
          { label: '1. Gün: Akşam Özeti', badge: '10 dk' },
          { label: '3. Gün: Soru Çözümü', badge: '15 dk' },
          { label: '7. Gün: Hızlı Kartlar', badge: '10 dk' },
          { label: '21. Gün: Genel Kontrol', badge: '15 dk' }
        ]
      },
      {
        headline: '4. Ortam, Işık ve Hedef Planlama',
        summary: 'Çalışma masanızda sadece o an gereken kitap ve defter bulunsun.',
        bullets: [
          '"Bugün 3 saat çalışacağım" yerine "15 sayfa + 20 soru" gibi somut hedef koyun.',
          'Zor dersleri zihnin en dinç olduğu sabah/erken saatlere yerleştirin.',
          'Göz sağlığı için ortam aydınlatmasını dengeli ayarlayın.'
        ],
        narration:
          'Zaman odaklı değil görev odaklı plan yapın. Örneğin iki saat oturacağım değil, bu konunun yirmi sorusunu çözeceğim deyin.',
        emoji: '💡',
        visualType: 'checklist',
        visualTitle: 'Verimli Masa Kontrol Listesi',
        visualItems: [
          { label: 'Somut Günlük Görev', value: 'Net Hedef' },
          { label: 'Sade Çalışma Masası', value: 'Dikkat Kalkanı' },
          { label: 'Dengeli Aydınlatma', value: 'Göz Konforu' },
          { label: 'Hata Analiz Defteri', value: 'Hızlı Gelişim' }
        ]
      },
      {
        headline: '5. Uyku, Su ve Hafıza Konsolidasyonu',
        summary: 'Öğrenilen bilgiler gündüz kaydedilir, gece derin uykuda kalıcı hâle getirilir.',
        bullets: [
          'Öğrenci sağlığı için düzenli 7–9 saat gece uykusu kritiktir.',
          'Hafif susuzluk bile odak süresini ve işlem hızını düşürür.',
          'Çalışma sonu kısa yürüyüş beynin öğrenme bağlantısını güçlendirir.'
        ],
        narration:
          'Düzenli gece uykusu öğrenmenin ayrılmaz parçasıdır; gün içinde öğrenilen bağlantılar uykuda kalıcı belleğe aktarılır.',
        emoji: '🌙',
        visualType: 'pyramid',
        visualTitle: 'Başarı Üçgeni',
        visualItems: [
          { label: 'Kalıcı Başarı & Sınav Huzuru', badge: 'Sonuç' },
          { label: 'Aktif Hatırlama + Aralıklı Tekrar', badge: 'Yöntem' },
          { label: 'Uyku + Düzenli Molalar + Su', badge: 'Zemin' }
        ]
      }
    ])
  },
  {
    id: 'edu-reel-04-siber-guvenlik',
    kind: 'education-video',
    filterGroup: 'egitim-video',
    durationSec: 210,
    title: 'Siber Güvenlik ve Dijital Gizlilik Rehberi',
    subtitle: 'BTK & USOM Resmî Güvenlik Kılavuzu • 03:30',
    badge: '🔐 Siber Güvenlik • 3.5 dk',
    categoryLabel: 'Teknoloji ve Dijital Güvenlik',
    gradient: ['#0f172a', '#1d4ed8'],
    accentEmoji: '🔐',
    coverArtUrl: './covers/art/teknoloji-yazilim.jpg',
    ageSafeForKids: true,
    narrationLang: 'tr',
    narrationText:
      'Güçlü parola cümleleri, iki aşamalı doğrulama ve oltalama bağlantılarını tanıma becerisi dijital hesaplarınızı %99’a kadar korur.',
    officialSources: [
      {
        institution: 'BTK — Ulusal Siber Olaylara Müdahale Merkezi (USOM)',
        documentTitle: 'Bireysel Kullanıcılar İçin Siber Güvenlik Rehberi',
        url: 'https://www.usom.gov.tr',
        year: '2024'
      },
      {
        institution: 'T.C. Bilgi Teknolojileri ve İletişim Kurumu (BTK)',
        documentTitle: 'Güvenli İnternet Bilinçlendirme Dokümanı',
        url: 'https://www.btk.gov.tr',
        year: '2024'
      }
    ],
    writtenSummary:
      'BTK ve USOM önerilerine göre bireysel siber güvenliğin temeli beş adımda sağlanır: Her hesapta benzersiz 14+ karakterli parola cümlesi kullanmak; e-posta ve bankacılıkta 2FA (iki adımlı doğrulama) açmak; SMS/e-posta ile gelen sahte kargo/ödül linklerine (phishing) tıklamamak; işletim sistemi ve tarayıcı güncellemelerini geciktirmemek; herkese açık Wi-Fi ağlarında hassas işlem yapmamak.',
    eduSlides: buildTimedSlides(210, [
      {
        headline: '1. Güçlü ve Benzersiz Parola Cümlesi',
        summary: 'Doğum tarihi veya ardışık sayılar yerine hatırlaması kolay ama kırılması imkânsız cümleler kurun.',
        bullets: [
          'En az 14 karakter: Büyük/küçük harf, rakam ve sembol bir arada olsun.',
          'Aynı parolayı asla iki farklı sitede kullanmayın.',
          'Parolaları düz metin notunda değil şifreli parola yöneticisinde saklayın.'
        ],
        narration:
          'Her dijital hesabınız için birbirinden farklı, en az on dört karakterden oluşan güçlü parola cümleleri belirleyin.',
        emoji: '🔑',
        visualType: 'data-bars',
        visualTitle: 'Parola Uzunluğunun Gücü',
        visualItems: [
          { label: '14+ Karakter Karışık', value: 'Yüzyıllar' },
          { label: '10 Karakter Karışık', value: 'Aylar' },
          { label: '6 Haneli Doğum Tarihi', value: 'Saniyeler' }
        ]
      },
      {
        headline: '2. İki Aşamalı Doğrulama (2FA)',
        summary: 'Parolanız ele geçirilse bile ikinci kilit katmanı hesabınıza erişimi engeller.',
        bullets: [
          'E-posta, bulut ve bankacılık hesaplarında 2FA mutlaka açık olsun.',
          'SMS yerine Authenticator uygulaması veya donanım anahtarı tercih edin.',
          'Kurtarma kodlarını çevrimdışı güvenli bir ortamda yedekleyin.'
        ],
        narration:
          'İki aşamalı doğrulama, hesabınızın önündeki en güçlü ikinci kilittir; mutlaka doğrulayıcı uygulama üzerinden etkinleştirin.',
        emoji: '📱',
        visualType: 'shield',
        visualTitle: 'Çift Katmanlı Koruma',
        visualItems: [
          { label: '1. Kilit: Benzersiz Parola', badge: 'Bildiğin Şey' },
          { label: '2. Kilit: Doğrulama Kodu', badge: 'Sahip Olduğun' },
          { label: 'Sonuç: Yetkisiz Giriş Bloku', badge: '%99 Koruma' }
        ]
      },
      {
        headline: '3. Oltalama (Phishing) Tuzaklarını Tanı',
        summary: 'Sahte kargo, banka uyarısı veya "hesabınız kapanacak" mesajlarına karşı uyanık olun.',
        bullets: [
          'Gönderen adresinin gerçek kurum alan adı olup olmadığını inceleyin.',
          'Mesajdaki linke tıklamak yerine tarayıcıya kurum adını elle yazın.',
          'Kimse resmî destek için sizden SMS şifrenizi veya kart CVV’nizi istemez.'
        ],
        narration:
          'Kargo, ödül veya hesap askısı konulu acil bağlantılara tıklamayın; her zaman resmî uygulamayı kendiniz açıp kontrol edin.',
        emoji: '🎣',
        visualType: 'checklist',
        visualTitle: 'Oltalama Kontrol Listesi',
        visualItems: [
          { label: 'Gönderen Alan Adı Eşleşiyor mu?', value: 'Kontrol Et' },
          { label: 'Acil Para / Şifre Talebi Var mı?', value: 'Şüphelen' },
          { label: 'Link Yerine Resmî Siteye Elle Gir', value: 'Güvenli Yol' }
        ]
      },
      {
        headline: '4. Güncellemeler ve İzin Yönetimi',
        summary: 'Cihaz güncellemeleri yalnızca yeni özellik değil, kritik güvenlik yamaları getirir.',
        bullets: [
          'Telefon ve bilgisayar sistem güncellemelerini ertelemeyin.',
          'Uygulamalara gereksiz rehber, konum ve mikrofon izni vermeyin.',
          'Yalnızca resmî mağazalardan ve güvenilir geliştiricilerden uygulama kurun.'
        ],
        narration:
          'İşletim sistemi ve tarayıcı güncellemeleri bilinen açıkları kapatır; uygulamaların istediği gereksiz izinleri düzenli gözden geçirin.',
        emoji: '🔄',
        visualType: 'steps-flow',
        visualTitle: 'Düzenli Dijital Bakım',
        visualItems: [
          { label: 'Sistem Güncelle', badge: 'Haftalık' },
          { label: 'İzinleri Denetle', badge: 'Aylık' },
          { label: 'Kullanılmayanı Sil', badge: 'Temizlik' },
          { label: 'Yedek Al', badge: 'Güvence' }
        ]
      },
      {
        headline: '5. Açık Wi-Fi ve Yedekleme Stratejisi',
        summary: 'Kafe ve havaalanı ağlarında hassas verilerinizi koruyun ve 3-2-1 yedek kuralını uygulayın.',
        bullets: [
          'Halka açık Wi-Fi ağlarında banka ve e-devlet işlemi yapmayın.',
          '3-2-1 Kuralı: 3 kopya, 2 farklı medya ve 1 çevrimdışı/dış yedek tutun.',
          'Şüpheli siber tehditleri USOM (usom.gov.tr) üzerinden bildirebilirsiniz.'
        ],
        narration:
          'Önemli belge ve fotoğraflarınızı en az iki farklı ortamda yedekleyin; halka açık kablosuz ağlarda hassas girişlerden kaçının.',
        emoji: '☁️',
        visualType: 'pyramid',
        visualTitle: '3-2-1 Yedekleme Modeli',
        visualItems: [
          { label: '1 Çevrimdışı / Dış Yedek', badge: 'Fidye Koruması' },
          { label: '2 Farklı Depolama Ortamı', badge: 'Disk + Bulut' },
          { label: '3 Toplam Veri Kopyası', badge: 'Tam Güvence' }
        ]
      }
    ])
  },
  {
    id: 'edu-reel-05-yapay-zeka',
    kind: 'education-video',
    filterGroup: 'egitim-video',
    durationSec: 240,
    title: 'Yapay Zekâ Nasıl Çalışır & Doğru Kullanılır?',
    subtitle: 'TÜBİTAK BİLGEM & UNESCO YZ Etiği • 04:00',
    badge: '🤖 Yapay Zekâ • 4 dk',
    categoryLabel: 'Teknoloji ve Yapay Zekâ',
    gradient: ['#312e81', '#0891b2'],
    accentEmoji: '🤖',
    coverArtUrl: './covers/art/teknoloji-yazilim.jpg',
    ageSafeForKids: true,
    narrationLang: 'tr',
    narrationText:
      'Yapay zekâ büyük verilerden örüntü öğrenir; doğru komut verip çıktıları doğruladığınızda harika bir yardımcıya dönüşür.',
    officialSources: [
      {
        institution: 'TÜBİTAK BİLGEM',
        documentTitle: 'Ulusal Yapay Zekâ Stratejisi ve Güvenilir YZ İlkeleri',
        url: 'https://bilgem.tubitak.gov.tr',
        year: '2024'
      },
      {
        institution: 'UNESCO',
        documentTitle: 'Recommendation on the Ethics of Artificial Intelligence',
        url: 'https://www.unesco.org',
        year: '2023'
      }
    ],
    writtenSummary:
      'Modern yapay zekâ modelleri verilerden istatistiksel örüntüler öğrenerek metin, ses veya analiz üretir; ancak düşünen bir bilinç değildir ve zaman zaman gerçek dışı bilgi ("halüsinasyon") üretebilir. Verimli kullanım için: Bağlam, rol, hedef ve kısıt içeren net istemler yazın; kişisel gizli verilerinizi paylaşmayın; üretilen bilgiyi mutlaka resmî kaynaklarla doğrulayın.',
    eduSlides: buildTimedSlides(240, [
      {
        headline: '1. Makine Öğrenmesi ve Örüntü Tanıma',
        summary: 'Yapay zekâ kural ezberlemek yerine milyonlarca örnekten istatistiksel ilişkiler öğrenir.',
        bullets: [
          'Eğitim Verisi: Kitaplar, bilimsel metinler, görseller ve sayılar.',
          'Model Ağırlıkları: Kelimeler ve kavramlar arası olasılık bağları.',
          'Tahmin: Büyük dil modelleri bir sonraki en tutarlı kelimeyi tahmin eder.'
        ],
        narration:
          'Yapay zekâ modelleri insan gibi bilinçle düşünmez; milyonlarca örnekten örüntü öğrenip olasılık hesabı yaparak yanıt üretir.',
        emoji: '🧬',
        visualType: 'steps-flow',
        visualTitle: 'YZ Öğrenme Hattı',
        visualItems: [
          { label: 'Büyük Veri Seti', badge: 'Girdi' },
          { label: 'Sinir Ağı Eğitimi', badge: 'Öğrenme' },
          { label: 'Örüntü Modeli', badge: 'Ağırlık' },
          { label: 'Yanıt Tahmini', badge: 'Çıktı' }
        ]
      },
      {
        headline: '2. Etkili Komut (Prompt) Yazma Sanatı',
        summary: 'YZ’den kaliteli yanıt almak için 4 parçalı açık talimat formülünü kullanın.',
        bullets: [
          'Rol: "Bir tarih öğretmeni gibi anlat."',
          'Bağlam: "8. sınıf öğrencisine uygun seviyede."',
          'Görev & Format: "3 örnek ve 5 maddelik tablo ile özetle."'
        ],
        narration:
          'Kısa ve belirsiz sorular yerine rol, hedef seviye, örnek ve çıktı biçimi içeren net komutlar verin.',
        emoji: '✨',
        visualType: 'checklist',
        visualTitle: '4 Adımlı Komut Formülü',
        visualItems: [
          { label: 'Rol Belirt', value: 'Uzman / Öğretmen' },
          { label: 'Hedef Seviye', value: 'Yaş & Bilgi Düzeyi' },
          { label: 'Net Görev', value: 'Özet / Karşılaştır' },
          { label: 'Çıktı Biçimi', value: 'Madde / Tablo / Adım' }
        ]
      },
      {
        headline: '3. Halüsinasyon Riskini Yönetmek',
        summary: 'Dil modelleri bilmedikleri bir soruda bile kendinden emin görünen yanlış bilgiler uydurabilir.',
        bullets: [
          'Tarih, kanun maddesi ve tıbbi bilgiyi mutlaka resmî siteden doğrulayın.',
          'Aynı konuyu birincil kaynakla karşılaştırmadan ödev/rapor olarak sunmayın.',
          'YZ’den "Emin olmadığın yerleri açıkça belirt" isteğinde bulunun.'
        ],
        narration:
          'Dil modelleri bazen gerçekte olmayan kitap veya tarih uydurabilir. Bu nedenle kritik bilgileri her zaman kendiniz doğrulayın.',
        emoji: '🧪',
        visualType: 'shield',
        visualTitle: 'Doğrulama Filtresi',
        visualItems: [
          { label: 'YZ Taslak Üretir', badge: 'Hız' },
          { label: 'İnsan Kontrol Eder', badge: 'Muhakeme' },
          { label: 'Resmî Kaynak Teyit Eder', badge: 'Kesinlik' }
        ]
      },
      {
        headline: '4. Gizlilik ve Dijital Etik',
        summary: 'Yapay zekâ sohbetlerine T.C. kimlik numarası, şifre, banka veya adres bilgisi girmeyin.',
        bullets: [
          'Hassas kurumsal belgeleri ve kişisel fotoğrafları izinsiz yüklemeyin.',
          'Başkalarının sesini veya görüntüsünü izinsiz taklit etmek hukuka aykırıdır.',
          'UNESCO YZ İlkeleri: İnsan denetimi, şeffaflık ve adalet esastır.'
        ],
        narration:
          'Özel kimlik, banka veya kişisel verilerinizi asla yapay zekâ pencerelerine yazmayın; insan denetimini daima elinizde tutun.',
        emoji: '⚖️',
        visualType: 'diagram-cycle',
        visualTitle: 'UNESCO Güvenilir YZ İlkeleri',
        visualItems: [
          { label: 'Şeffaflık', badge: 'Açıklık' },
          { label: 'Veri Gizliliği', badge: 'Koruma' },
          { label: 'Adalet & Yansızlık', badge: 'Eşitlik' },
          { label: 'İnsan Denetimi', badge: 'Son Karar' }
        ]
      },
      {
        headline: '5. Yapay Zekâyı Öğrenme Ortağına Çevir',
        summary: 'YZ ödevinizi sizin yerinize yapan değil, size rehberlik eden bir öğretmen olmalıdır.',
        bullets: [
          '"Cevabı verme, bana adım adım ipucu ver" şeklinde çalıştırın.',
          'Yabancı dil pratiklerinde diyalog arkadaşı olarak değerlendirin.',
          'Okuma zevkinizi kendi yaşınıza uygun kütüphane seçkisiyle birleştirin.'
        ],
        narration:
          'En verimli kullanım, yapay zekâdan hazır kopya almak yerine adım adım mantığı anlamak için sorular sormaktır.',
        emoji: '🚀',
        visualType: 'pyramid',
        visualTitle: 'Akıllı YZ Kullanım Seviyeleri',
        visualItems: [
          { label: 'Sorgulayan & Üreten Öğrenci', badge: 'Üst Düzey' },
          { label: 'Fikir Tartışan & Özetleyen', badge: 'İyi' },
          { label: 'Sorgusuz Kopyala-Yapıştır', badge: 'Verimsiz' }
        ]
      }
    ])
  },
  {
    id: 'edu-reel-06-afet-deprem',
    kind: 'education-video',
    filterGroup: 'egitim-video',
    durationSec: 210,
    title: 'Deprem ve Afetlerde Hayat Kurtaran Adımlar',
    subtitle: 'T.C. İçişleri Bakanlığı AFAD Afet Farkındalık • 03:30',
    badge: '🛟 AFAD Afet • 3.5 dk',
    categoryLabel: 'Afet Bilinci ve Güvenlik',
    gradient: ['#991b1b', '#d97706'],
    accentEmoji: '🛟',
    coverArtUrl: './covers/art/egitim-akademi.jpg',
    ageSafeForKids: true,
    narrationLang: 'tr',
    narrationText:
      'Afetlere hazırlık sarsıntıdan önce başlar; eşyaları sabitlemek, çanta hazırlamak ve sarsıntı anında ÇÖK-KAPAN-TUTUN uygulamak hayat kurtarır.',
    officialSources: [
      {
        institution: 'T.C. İçişleri Bakanlığı AFAD',
        documentTitle: 'Afet Farkındalık Eğitimi ve Birey/Aile Afet Planı',
        url: 'https://www.afad.gov.tr',
        year: '2024'
      },
      {
        institution: 'e-Devlet / AFAD',
        documentTitle: 'Toplanma Alanı Sorgulama ve Acil Durum Çantası Kılavuzu',
        url: 'https://www.turkiye.gov.tr',
        year: '2024'
      }
    ],
    writtenSummary:
      'AFAD resmî yönergesine göre deprem üç aşamada yönetilir: (1) Deprem öncesi evdeki ağır dolapları duvara sabitleyin, çıkış yollarını boş bırakın, afet çantası hazırlayın ve e-Devlet üzerinden mahalle toplanma alanınızı öğrenin. (2) Sarsıntı anında kesinlikle merdiven/asansör/balkona koşmayın; sağlam eşya yanında ÇÖK–KAPAN–TUTUN pozisyonunu alın. (3) Sarsıntı bitince gaz ve elektriği kontrol ederek binayı tahliye edin, iletişimi SMS veya internet tabanlı kısa mesajlarla kurun.',
    eduSlides: buildTimedSlides(210, [
      {
        headline: '1. Deprem Öncesi: Tehlike Avı & Sabitleme',
        summary: 'Deprem sırasındaki yaralanmaların büyük kısmı devrilen sabitlenmemiş eşyalardan kaynaklanır.',
        bullets: [
          'Gardırop, kitaplık ve beyaz eşyaları L-demirlerle duvara sabitleyin.',
          'Yatak başı ve çıkış koridorlarına ağır tablo veya cam raf asmayın.',
          'Aile bireyleriyle ev içi güvenli alanları ve buluşma planını konuşun.'
        ],
        narration:
          'Hazırlık henüz sarsıntı yokken başlar. Evinizdeki yüksek dolap ve kitaplıkları mutlaka duvara sabitleyin.',
        emoji: '🪛',
        visualType: 'checklist',
        visualTitle: 'Ev İçi Güvenlik Kontrolleri',
        visualItems: [
          { label: 'Yüksek Dolap Sabitleme', value: 'L-Profil Vida' },
          { label: 'Koridor Çıkış Yolu', value: 'Engelsiz' },
          { label: 'Yatak Üstü Duvar', value: 'Ağır Eşyasız' },
          { label: 'e-Devlet Toplanma Alanı', value: 'Kayıtlı' }
        ]
      },
      {
        headline: '2. Afet ve Acil Durum Çantası',
        summary: 'İlk 72 saatte ailenizin temel ihtiyaçlarını karşılayacak çantayı kolay ulaşılır yerde tutun.',
        bullets: [
          'Kişi başı su, bozulmayan yüksek enerjili gıda ve ilk yardım seti.',
          'Düdük, el feneri, yedek pil/powerbank ve düzenli kullanılan ilaçlar.',
          'Önemli kimlik/tapu kopyaları, mevsimlik giysi ve bir miktar nakit.'
        ],
        narration:
          'İlk yetmiş iki saat için su, kuru gıda, düdük, el feneri ve düzenli ilaçlar içeren afet çantanızı kapıya yakın konumda tutun.',
        emoji: '🎒',
        visualType: 'steps-flow',
        visualTitle: 'Çantadaki Temel Gruplar',
        visualItems: [
          { label: 'Su & Kuru Gıda', badge: '72 Saat' },
          { label: 'Düdük & Fener', badge: 'İletişim' },
          { label: 'İlk Yardım & İlaç', badge: 'Sağlık' },
          { label: 'Evrak & Güç Kaynağı', badge: 'Hazırlık' }
        ]
      },
      {
        headline: '3. Sarsıntı Anında: ÇÖK – KAPAN – TUTUN',
        summary: 'Sarsıntı sırasında ayakta yürümek düşmeye yol açar; hemen güvenli pozisyon alın.',
        bullets: [
          'ÇÖK: Düşme riskini azaltmak için sağlam bir eşyanın yanında diz çökün.',
          'KAPAN: Baş ve enseyi kollarınızla veya bir yastıkla koruyun.',
          'TUTUN: Sarsıntı bitene kadar sabit bir masa/koltuk bacağına tutunun.'
        ],
        narration:
          'Sarsıntı başladığında panik yapmayın: Sağlam bir eşyanın yanında çökün, başınızı ve ensenizi koruyup sabitlenin.',
        emoji: '🧎',
        visualType: 'shield',
        visualTitle: 'AFAD Altın Pozisyonu',
        visualItems: [
          { label: '1. ÇÖK', badge: 'Hedef Küçült' },
          { label: '2. KAPAN', badge: 'Baş & Ense Koru' },
          { label: '3. TUTUN', badge: 'Savrulmayı Önle' }
        ]
      },
      {
        headline: '4. Kesinlikle Yapılmaması Gerekenler',
        summary: 'Merdivenler, asansörler ve balkonlar bina içindeki en riskli bölgelerdir.',
        bullets: [
          'Asansörleri kesinlikle kullanmayın ve merdivenlere koşmayın.',
          'Balkonlardan veya pencerelerden aşağı atlamayın.',
          'Gaz kaçağı riskine karşı kibrit/çakmak yakmayın, el feneri kullanın.'
        ],
        narration:
          'Sarsıntı anında asla merdivenlere yönelmeyin, asansöre binmeyin ve pencereden atlamayın; sarsıntının durmasını bekleyin.',
        emoji: '🚫',
        visualType: 'data-bars',
        visualTitle: 'Güvenli vs Riskli Hareketler',
        visualItems: [
          { label: 'Çök-Kapan-Tutun Uygulamak', value: 'Hayat Kurtarır' },
          { label: 'Sarsıntıda Merdivene Koşmak', value: 'Yüksek Risk' },
          { label: 'Asansör Kullanmak', value: 'Tehlikeli' }
        ]
      },
      {
        headline: '5. Sarsıntı Sonrası Tahliye ve İletişim',
        summary: 'Sarsıntı tamamen durduktan sonra soğukkanlı biçimde güvenli alana çıkın.',
        bullets: [
          'Doğal gaz vanasını, su vanasını ve elektrik şalterini kapatın.',
          'Sesli arama hatlarını meşgul etmeyin; SMS veya internet mesajı kullanın.',
          'Hasarlı binalara "artçı sarsıntı" ihtimaline karşı tekrar girmeyin.'
        ],
        narration:
          'Sarsıntı durunca gaz ve elektriği kapatarak binayı terk edin. Telefon hatlarını kilitlememek için sesli arama yerine SMS gönderin.',
        emoji: '📍',
        visualType: 'diagram-cycle',
        visualTitle: 'Deprem Sonrası 4 Adım',
        visualItems: [
          { label: 'Vana & Şalteri Kapat', badge: '1' },
          { label: 'Çantayla Çık', badge: '2' },
          { label: 'Toplanma Alanına Git', badge: '3' },
          { label: 'SMS ile Bilgi Ver', badge: '4' }
        ]
      }
    ])
  },
  {
    id: 'edu-reel-07-ilk-yardim',
    kind: 'education-video',
    filterGroup: 'egitim-video',
    durationSec: 240,
    title: 'Temel İlk Yardım ve Acil Durum Müdahalesi',
    subtitle: 'T.C. Sağlık Bakanlığı & Türk Kızılayı • 04:00',
    badge: '🩹 İlk Yardım • 4 dk',
    categoryLabel: 'Sağlık ve İlk Yardım',
    gradient: ['#be123c', '#e11d48'],
    accentEmoji: '🩹',
    coverArtUrl: './covers/art/doga-gezi-oyun.jpg',
    ageSafeForKids: true,
    narrationLang: 'tr',
    narrationText:
      'İlk yardımda ilk kural güvenliktir. 112’yi sakin biçimde doğru bilgilendirmek, yanık, kanama ve boğulmada bilimsel adımları uygulamak hayat kurtarır.',
    officialSources: [
      {
        institution: 'T.C. Sağlık Bakanlığı',
        documentTitle: 'Temel İlk Yardım Uygulamaları Eğitim Kitabı',
        url: 'https://www.saglik.gov.tr',
        year: '2024'
      },
      {
        institution: 'Türk Kızılayı',
        documentTitle: 'İlk Yardım El Kitabı ve 112 Acil Çağrı Rehberi',
        url: 'https://www.kizilay.org.tr',
        year: '2024'
      }
    ],
    writtenSummary:
      'T.C. Sağlık Bakanlığı ve Türk Kızılayı ilkyardım esaslarına göre müdahaleden önce mutlaka olay yeri güvenliğini sağlayın ve 112 Acil Çağrı Merkezini net konum vererek arayın. İlk yardım ilaçsız müdahaledir: Kanamalarda temiz bezle doğrudan baskı uygulayın; yanıklarda diş macunu/yoğurt sürmeyip 15-20 dk ılık-serin akan su altında tutun; tam tıkanmada (nefes alamayan, öksüremeyen kişide) Heimlich manevrasını uygulayın; kaza geçirmiş kişiyi tehlike yoksa hareket ettirmeyin.',
    eduSlides: buildTimedSlides(240, [
      {
        headline: '1. KBK İlkesi: Koruma – Bildirme – Kurtarma',
        summary: 'Kendinizi tehlikeye atmadan müdahale etmek ilk yardımın değişmez birinci kuralıdır.',
        bullets: [
          'Koruma: Trafik, elektrik veya yangın riskini kontrol altına alın.',
          'Bildirme: 112’yi arayıp kesin adres, olay türü ve yaralı sayısını bildirin.',
          'Kurtarma: Eğitimli değilseniz yaralıyı tehlike yoksa yerinden oynatmayın.'
        ],
        narration:
          'İlk yardım Koruma, Bildirme ve Kurtarma sırasıyla yapılır. Önce kendi güvenliğinizi sağlayın ve hemen 112 Acil Çağrı Merkezini arayın.',
        emoji: '🚑',
        visualType: 'steps-flow',
        visualTitle: 'Acil Müdahale Sırası (KBK)',
        visualItems: [
          { label: 'Olay Yerini Koru', badge: 'K' },
          { label: '112’ye Net Bildir', badge: 'B' },
          { label: 'Güvenle Müdahale Et', badge: 'K' }
        ]
      },
      {
        headline: '2. 112’yi Ararken Verilecek Hayati Bilgiler',
        summary: 'Panik yerine kısa ve eksiksiz bilgi vermek ambulansın varış süresini kısaltır.',
        bullets: [
          'Açık adres ve yakındaki belirgin bir bina/kavşak tarifi verin.',
          'Yaralı sayısı, yaş/cinsiyet tahmini ve bilinç durumunu söyleyin.',
          'Operatör telefonu kapatmadan siz hattı sonlandırmayın.'
        ],
        narration:
          'Yüz on ikiyi aradığınızda açık adresinizi, yaralı durumunu sakin biçimde söyleyin ve operatör kapatmadan telefonu kapatmayın.',
        emoji: '📞',
        visualType: 'checklist',
        visualTitle: '112 Çağrı Kontrolü',
        visualItems: [
          { label: 'İlçe, Mahalle, Sokak, Kapı No', value: 'Tam Adres' },
          { label: 'Bilinç & Solunum Var mı?', value: 'Durum' },
          { label: 'İletişim Numaranız', value: 'Geri Dönüş' }
        ]
      },
      {
        headline: '3. Dış Kanama ve Yanıklarda Doğru Adım',
        summary: 'Halk arasındaki yanlış uygulamalar yerine tıbben onaylı basit teknikleri kullanın.',
        bullets: [
          'Kanama: Temiz bezle yaranın üzerine kesintisiz doğrudan baskı uygulayın.',
          'Yanık: Asla yoğurt, salça veya diş macunu sürmeyin! 15–20 dk serin su akıtın.',
          'Su toplayan kabarcıkları patlatmayın, temiz nemli bezle örtün.'
        ],
        narration:
          'Kanamada temiz bezle doğrudan baskı yapın. Yanıklara asla yoğurt veya diş macunu sürmeyip on beş dakika serin akan su tutun.',
        emoji: '💧',
        visualType: 'shield',
        visualTitle: 'Doğru vs Yanlış İlk Yardım',
        visualItems: [
          { label: 'Kanamaya Temiz Bezle Baskı', badge: 'DOĞRU' },
          { label: 'Yanığa 15–20 dk Serin Su', badge: 'DOĞRU' },
          { label: 'Yanığa Yoğurt/Diş Macunu', badge: 'ZARARLI' }
        ]
      },
      {
        headline: '4. Hava Yolu Tıkanıklığı (Heimlich)',
        summary: 'Kişi öksürebiliyorsa müdahale edilmez; nefes alamıyor ve konuşamıyorsa acilen uygulanır.',
        bullets: [
          'Kısmi Tıkanma: Kişi öksürebiliyorsa öksürmeye teşvik edin, sırtına vurmayın.',
          'Tam Tıkanma: Kişi boğazını tutar, sesi çıkmaz -> 5 kez iki kürek kemiği arasına süpürür tarzda vurun.',
          'Açılmazsa arkadan göbek üstü–göğüs kemiği arasına yumrukla içe-yukarı Heimlich uygulayın.'
        ],
        narration:
          'Kişi öksürebiliyorsa sadece öksürmeye teşvik edin. Hiç nefes alamadığı tam tıkanmada ise beş sırt vuruşu ve ardından Heimlich manevrası uygulayın.',
        emoji: '🫁',
        visualType: 'diagram-cycle',
        visualTitle: 'Tam Tıkanmada Müdahale',
        visualItems: [
          { label: 'Nefes & Ses Yok', badge: 'Tespit' },
          { label: '5 Kürek Arası Vuruş', badge: '1. Adım' },
          { label: '5 Heimlich Basısı', badge: '2. Adım' },
          { label: '112 & Tekrarla', badge: 'Sürdür' }
        ]
      },
      {
        headline: '5. Bilinç Kaybı ve Koma Pozisyonu',
        summary: 'Nefesi düzenli ama bilinci kapalı yaralının dilinin geriye kaçmasını önlemek kritiktir.',
        bullets: [
          'Omuzdan hafifçe dokunup "İyi misiniz?" diye bilinç kontrolü yapın.',
          'Nefes alıyor ama yanıt vermiyorsa travma şüphesi yoksa yan yatırın (koma pozisyonu).',
          'Nefes yoksa 112 yönlendirmesi ve sertifikalı eğitimle temel yaşam desteği gerekir.'
        ],
        narration:
          'Bilinç kapalı ancak solunum normal ve kırık şüphesi yoksa hastayı yan yatırıp soluk yolunu açık tutun.',
        emoji: '🩺',
        visualType: 'pyramid',
        visualTitle: 'Öncelik Piramidi',
        visualItems: [
          { label: 'Sağlık Ekibine Güvenli Teslim', badge: 'Hedef' },
          { label: 'Solunum & Kanama Kontrolü', badge: 'Kritik' },
          { label: 'Sakinlik & Olay Yeri Güvenliği', badge: 'Temel' }
        ]
      }
    ])
  },
  {
    id: 'edu-reel-08-finans',
    kind: 'education-video',
    filterGroup: 'egitim-video',
    durationSec: 180,
    title: 'Finansal Okuryazarlık & Kişisel Bütçe Yönetimi',
    subtitle: 'TCMB Herkes İçin Ekonomi & SPK Rehberi • 03:00',
    badge: '💰 Finans • 3 dk',
    categoryLabel: 'Ekonomi ve Bütçe',
    gradient: ['#065f46', '#059669'],
    accentEmoji: '💰',
    coverArtUrl: './covers/art/bilim-felsefe.jpg',
    ageSafeForKids: true,
    narrationLang: 'tr',
    narrationText:
      'Gelir-gider dengesi kurmak, zorunlu ihtiyaçla isteği ayırmak ve en az üç aylık acil durum birikimi oluşturmak finansal huzurun temelidir.',
    officialSources: [
      {
        institution: 'Türkiye Cumhuriyet Merkez Bankası (TCMB)',
        documentTitle: 'Herkes İçin Ekonomi ve Finansal Okuryazarlık Rehberi',
        url: 'https://herkesicinekonomi.tcmb.gov.tr',
        year: '2024'
      },
      {
        institution: 'Sermaye Piyasası Kurulu (SPK)',
        documentTitle: 'Bireysel Yatırımcı ve Bütçe Planlama Bilgilendirmesi',
        url: 'https://www.spk.gov.tr',
        year: '2024'
      }
    ],
    writtenSummary:
      'TCMB Herkes İçin Ekonomi ve SPK ilkelerine göre sağlam kişisel bütçe 4 adımda yönetilir: Tüm gelir ve küçük harcamalar dahil tüm giderleri kaydetmek; harcamaları "zorunlu ihtiyaç" ve "istek" diye ayırmak; maaş veya harçlık gelir gelmez tasarruf payını (%10–%20) önce ayırmak; ani işsizlik veya sağlık masraflarına karşı 3–6 aylık acil durum fonu oluşturup yüksek maliyetli borçlanmadan uzak durmak.',
    eduSlides: buildTimedSlides(180, [
      {
        headline: '1. İhtiyaç mı, İstek mi? Ayrımı',
        summary: 'Alışverişten önce 24 saat beklemek dürtüsel harcamaların çoğunu engeller.',
        bullets: [
          'Zorunlu İhtiyaç: Barınma, temel beslenme, sağlık, eğitim ve faturalar.',
          'İstek: Anlık indirim alışverişi, sık dışarı tüketim ve abonelik fazlalığı.',
          'Büyük harcamalarda 48 saat düşünme kuralı uygulayın.'
        ],
        narration:
          'Bütçe kontrolünün ilk adımı, zorunlu ihtiyaçlarla anlık istekleri net biçimde ayırmak ve dürtüsel alışverişi yavaşlatmaktır.',
        emoji: '⚖️',
        visualType: 'data-bars',
        visualTitle: 'Örnek Dengeli Bütçe Dağılımı (50-30-20)',
        visualItems: [
          { label: 'Zorunlu İhtiyaçlar', value: '%50' },
          { label: 'Kişisel İstek & Yaşam', value: '%30' },
          { label: 'Tasarruf & Acil Fon', value: '%20' }
        ]
      },
      {
        headline: '2. Önce Kendine Öde (Tasarruf Önceliği)',
        summary: 'Ay sonunda artanı biriktirmeye çalışmak yerine, gelir gelir gelmez tasarrufu ayırın.',
        bullets: [
          'Miktar küçük olsa bile (ör. %10) düzenlilik zamanla büyük fark oluşturur.',
          'Kullanılmayan dijital abonelikleri 3 ayda bir gözden geçirip kapatın.',
          'Günlük küçük harcamaların ("kahve/atıştırmalık") aylık toplamını görün.'
        ],
        narration:
          'Ay sonunda artanı biriktirmek çoğu zaman zordur. Gelir elinize geçtiği gün belirlediğiniz tasarruf payını hemen kenara ayırın.',
        emoji: '🏦',
        visualType: 'steps-flow',
        visualTitle: 'Sağlıklı Gelir Akışı',
        visualItems: [
          { label: 'Gelir Al', badge: '1. Gün' },
          { label: 'Tasarrufu Ayır', badge: '%10–20' },
          { label: 'Sabitleri Öde', badge: 'Planlı' },
          { label: 'Kalanı Yönet', badge: 'Rahat' }
        ]
      },
      {
        headline: '3. Acil Durum Fonu ve Enflasyon Bilinci',
        summary: 'Beklenmedik durumlarda borca düşmemek için 3 ila 6 aylık gider karşılığı güvence tutun.',
        bullets: [
          'Acil fon arıza, sağlık veya gelir kaybında sizi yüksek faizden korur.',
          'Paranın satın alma gücünün enflasyonla erimemesini hesaplayın.',
          'Kısa vadeli "kolay ve garantili yüksek kazanç" vaatlerine karşı uyanık olun.'
        ],
        narration:
          'En az üç aylık temel giderinizi karşılayacak bir acil durum fonu oluşturun ve gerçekçi olmayan yüksek kazanç vaatlerinden uzak durun.',
        emoji: '🛡️',
        visualType: 'shield',
        visualTitle: 'Finansal Dolandırıcılık Kalkanı',
        visualItems: [
          { label: 'Garantili Aşırı Kâr Vaadi', badge: 'Kırmızı Alarm' },
          { label: 'Kredi Kartı Asgari Ödeme Alışkanlığı', badge: 'Maliyetli' },
          { label: 'Resmî Lisanslı Kurum Seçimi (SPK/BDDK)', badge: 'Güvenli' }
        ]
      },
      {
        headline: '4. Gelir–Gider Takibi ve Sadeleşme',
        summary: 'Ölçemediğiniz harcamayı yönetemezsiniz; haftalık 5 dakikalık bütçe kontrolü yeterlidir.',
        bullets: [
          'Sabit giderleri ve değişken harcamaları tek tabloda izleyin.',
          'Borçlanma gerekiyorsa taksitin toplam aylık gelirin %25’ini aşmamasına dikkat edin.',
          'Eğitime ve mesleki beceriye yapılan yatırım en yüksek getiriyi sağlar.'
        ],
        narration:
          'Haftada beş dakika ayırıp giderlerinizi gözden geçirin; kitaplara ve beceri gelişimine ayırdığınız bütçe uzun vadeli en iyi yatırımdır.',
        emoji: '📈',
        visualType: 'pyramid',
        visualTitle: 'Finansal Huzur Piramidi',
        visualItems: [
          { label: 'Uzun Vadeli Birikim & Yatırım', badge: 'Zirve' },
          { label: '3–6 Aylık Acil Durum Fonu', badge: 'Güvence' },
          { label: 'Borçsuz Gelir-Gider Dengesi', badge: 'Temel' }
        ]
      }
    ])
  },
  {
    id: 'edu-reel-09-tdk-turkce',
    kind: 'education-video',
    filterGroup: 'egitim-video',
    durationSec: 150,
    title: 'Türkçeyi Doğru Kullanma ve Yazım Kuralları',
    subtitle: 'Türk Dil Kurumu (TDK) Yazım Kılavuzu • 02:30',
    badge: '✒️ TDK Türkçe • 2.5 dk',
    categoryLabel: 'Dil ve Edebiyat',
    gradient: ['#7c2d12', '#b45309'],
    accentEmoji: '✒️',
    coverArtUrl: './covers/art/siir-edebiyat.jpg',
    ageSafeForKids: true,
    narrationLang: 'tr',
    narrationText:
      'Bağlaç olan da/de ve ki yazımı, soru eki mı/mi kuralı ile doğru telaffuz Türkçemizi hem konuşmada hem yazıda kusursuz kılar.',
    officialSources: [
      {
        institution: 'Türk Dil Kurumu (TDK)',
        documentTitle: 'Güncel Türkçe Sözlük ve Yazım Kılavuzu',
        url: 'https://sozluk.gov.tr',
        year: '2024'
      },
      {
        institution: 'TDK',
        documentTitle: 'Noktalama İşaretleri ve Eklerin Yazılışı Kılavuzu',
        url: 'https://tdk.gov.tr',
        year: '2024'
      }
    ],
    writtenSummary:
      'TDK Yazım Kılavuzu’na göre günlük yazışmalarda en çok yapılan hatalar 4 pratik kuralla çözülür: (1) Cümleden çıkarınca anlam bozulmuyorsa "da/de" bağlaçtır ve ayrı yazılır; bozuluyorsa bulunma ekidir ve bitişik yazılır. (2) "mi / mı / mu / mü" soru edatı her zaman ayrı yazılır. (3) "ki" sıfat veya ilgi zamiri ise bitişik ("masadaki", "benimki"), bağlaç ise ayrı ("duydum ki") yazılır. (4) Şey ("her şey", "bir şey") daima ayrı yazılır.',
    eduSlides: buildTimedSlides(150, [
      {
        headline: '1. "Da / De" Bağlacı ve Eki Nasıl Ayırt Edilir?',
        summary: 'Tek test yeterli: "da/de"yi cümleden çıkarıp yüksek sesle okuyun.',
        bullets: [
          'Cümle hâlâ anlamlıysa BAĞLAÇTIR -> Ayrı yazılır: "Ben de geldim."',
          'Cümle bozuluyorsa BULUNMA EKİDİR -> Bitişik yazılır: "Kitap evde kaldı."',
          'Bağlaç olan "da/de" asla "ta/te" biçimine dönüşmez.'
        ],
        narration:
          'Da ve de ekini ayırmak için cümleden çıkarıp okuyun: Anlam bozulmuyorsa ayrı, bozuluyorsa bitişik yazılır.',
        emoji: '📖',
        visualType: 'checklist',
        visualTitle: 'Da / De Hızlı Testi',
        visualItems: [
          { label: 'Sen de kitap oku', value: 'Ayrı (Bağlaç)' },
          { label: 'Okulda ders var', value: 'Bitişik (Ek)' },
          { label: 'Gelse de konuşsak', value: 'Asla -te olmaz!' }
        ]
      },
      {
        headline: '2. "Ki"nin Yazımı ve -ler Testi',
        summary: 'Sözcüğün sonuna "-ler" eki ekleyerek kolayca doğru yazımı bulabilirsiniz.',
        bullets: [
          '"-ler" eklendiğinde anlamlıysa bitişiktir: "evdekiler", "seninkiler".',
          'Anlamsız oluyorsa bağlaçtır ve ayrı yazılır: "anladım ki", "belki" istisna.',
          'Kalıplaşmış istisnalar (SİMBOHÇAM): sanki, illaki, mademki, belki, oysaki, halbuki, çünkü, meğerki.'
        ],
        narration:
          'Ki eki alan kelimeye çoğul eki ler ekleyin: Evdekiler anlamlı olduğu için bitişik, bildim kiler anlamsız olduğu için ayrı yazılır.',
        emoji: '🔍',
        visualType: 'steps-flow',
        visualTitle: 'Ki Yazım Karar Ağacı',
        visualItems: [
          { label: 'Kelimeye -ler Ekle', badge: 'Test' },
          { label: 'Anlamlı -> Bitişik', badge: 'Evdeki(ler)' },
          { label: 'Anlamsız -> Ayrı', badge: 'Gördüm ki' },
          { label: '8 İstisnayı Hatırla', badge: 'Sanki / Çünkü' }
        ]
      },
      {
        headline: '3. Soru Eki "Mı / Mi" ve "Şey" Kuralı',
        summary: 'Türkçede küçük ama görünürlüğü yüksek iki değişmez yazım kuralı vardır.',
        bullets: [
          'Soru edatı mi/mı daima önceki kelimeden ayrı yazılır: "Okudun mu?"',
          '"Şey" sözcüğü her zaman ayrı yazılır: her şey, bir şey, birçok şey.',
          '"Yalnız" (yalın) ve "yanlış" (yanılmak) köklerini karıştırmayın.'
        ],
        narration:
          'Soru eki mı mi kendinden önceki sözcükten her zaman ayrı yazılır. Her şey ve bir şey ifadeleri de daima ayrıdır.',
        emoji: '✅',
        visualType: 'data-bars',
        visualTitle: 'En Sık Doğru Yazımlar',
        visualItems: [
          { label: 'her şey / bir şey', value: 'Daima Ayrı' },
          { label: 'yanlış (yanıl-)', value: 'Doğru Köken' },
          { label: 'yalnız (yalın)', value: 'Doğru Köken' }
        ]
      },
      {
        headline: '4. Noktalama ve Yabancı Kelime Özeti',
        summary: 'Doğru noktalama okuyucunun nefes ve anlam duraklarını düzenler.',
        bullets: [
          'Özel isimlere gelen çekim ekleri kesme işaretiyle ayrılır ("Türkiye’de").',
          'Yapım eki almış özel adlarda kesme konmaz ("Türkçe", "Ankaralı").',
          'Doğruluğundan emin olmadığınız yazımı sozluk.gov.tr’den saniyede kontrol edin.'
        ],
        narration:
          'Yapım eki alan özel adların kesme işaretiyle ayrılmadığını unutmayın; Türkçe ve İstanbullu kelimeleri kesmesiz yazılır.',
        emoji: '🏛️',
        visualType: 'shield',
        visualTitle: 'TDK Resmî Referans',
        visualItems: [
          { label: 'sozluk.gov.tr', badge: 'Anlık Sözlük' },
          { label: 'Ankara’da / Ankaralı', badge: 'Kesme Farkı' },
          { label: 'Noktalama Düzeni', badge: 'Akıcı Anlatım' }
        ]
      }
    ])
  },
  {
    id: 'edu-reel-10-elestirel-dusunme',
    kind: 'education-video',
    filterGroup: 'egitim-video',
    durationSec: 210,
    title: 'Eleştirel Düşünme & Mantık Hatalarını Tanıma',
    subtitle: 'TÜBİTAK Bilim & Toplum ve UNESCO • 03:30',
    badge: '💡 Eleştirel Akıl • 3.5 dk',
    categoryLabel: 'Bilim ve Felsefe',
    gradient: ['#4c1d95', '#6d28d9'],
    accentEmoji: '💡',
    coverArtUrl: './covers/art/bilim-felsefe.jpg',
    ageSafeForKids: true,
    narrationLang: 'tr',
    narrationText:
      'Eleştirel düşünme her şeye itiraz etmek değil; kanıt, neden-sonuç ilişkisi ve mantık hatalarını sakin biçimde ayırt edebilmektir.',
    officialSources: [
      {
        institution: 'TÜBİTAK Bilim ve Toplum Başkanlığı',
        documentTitle: 'Bilimsel Düşünme ve Sorgulama Kültürü Yayınları',
        url: 'https://bilimteknik.tubitak.gov.tr',
        year: '2024'
      },
      {
        institution: 'UNESCO',
        documentTitle: 'Critical Thinking and Reasoning in Education',
        url: 'https://www.unesco.org',
        year: '2023'
      }
    ],
    writtenSummary:
      'Eleştirel düşünme; varsayımları tanımayı, korelasyon ile nedenselliği ayırmayı ve sık rastlanan mantık safsatalarını (ad hominem / kişiye saldırı, saman adam, yanlış ikilem, çoğunluk safsatası) fark etmeyi öğretir. Güçlü bir argüman iddiaya değil ölçülmüş veriye ve geçerli mantıksal çıkarıma dayanır.',
    eduSlides: buildTimedSlides(210, [
      {
        headline: '1. Eleştirel Düşünme Nedir, Ne Değildir?',
        summary: 'Eleştirel düşünme her fikri reddetmek değil, iddiayı kanıtın terazisinde tartmaktır.',
        bullets: [
          'Kişiyi değil, öne sürülen gerekçeyi ve veriyi değerlendirin.',
          '"Bu iddianın aksini gösteren hangi kanıt olabilir?" sorusunu sorun.',
          'Kendi ön yargılarımızı ("doğrulama yanlılığı") fark edebilmek ilk adımdır.'
        ],
        narration:
          'Eleştirel düşünme sertçe itiraz etmek değildir; kimin söylediğinden bağımsız olarak kanıtın ne kadar güçlü olduğunu sakinlikle ölçmektir.',
        emoji: '⚖️',
        visualType: 'steps-flow',
        visualTitle: 'Argüman Analiz Akışı',
        visualItems: [
          { label: 'İddiayı Netleştir', badge: '1' },
          { label: 'Gerekçeyi Bul', badge: '2' },
          { label: 'Kanıtı Denetle', badge: '3' },
          { label: 'Alternatife Bak', badge: '4' }
        ]
      },
      {
        headline: '2. Sık Yapılan 4 Mantık Safsatası',
        summary: 'Tartışmalarda kanıt yerine ikna hilesi olarak kullanılan kalıpları tanıyın.',
        bullets: [
          'Kişiye Saldırı (Ad Hominem): Fikri çürütmek yerine söyleyeni küçümseme.',
          'Çoğunluk Safsatası: "Herkes böyle yapıyor, öyleyse doğrudur."',
          'Yanlış İkilem: Çok seçenekli bir durumu sadece iki uçmuş gibi sunma.'
        ],
        narration:
          'Fikri tartışmak yerine kişiye saldırmak veya herkes yapıyor demek mantık hatasıdır; geçerli bir kanıt sayılmaz.',
        emoji: '🎭',
        visualType: 'checklist',
        visualTitle: 'Safsata Dedektörü',
        visualItems: [
          { label: 'Ad Hominem (Kişiye Saldırı)', value: 'Kanıt Değil' },
          { label: 'Saman Adam (Sözü Çarpıtma)', value: 'Yanıltıcı' },
          { label: 'Çoğunluk Safsatası', value: 'Ölçüt Değil' },
          { label: 'Yanlış İkilem (Ya A Ya B)', value: 'Eksik Seçenek' }
        ]
      },
      {
        headline: '3. Korelasyon Nedensellik Değildir!',
        summary: 'İki olayın aynı anda artması, birinin diğerine sebep olduğu anlamına gelmez.',
        bullets: [
          'Yazın dondurma satışı ve yüzme kazaları birlikte artar; sebep dondurma değil sıcaklıktır.',
          'Üçüncü gizli etkeni (karıştırıcı değişkeni) mutlaka araştırın.',
          'Kontrollü bilimsel çalışmalar rastlantı ile gerçek sebebi ayırır.'
        ],
        narration:
          'İki olayın aynı dönemde yükselmesi birinin diğerine yol açtığını kanıtlamaz; arkasındaki ortak üçüncü etkeni mutlaka araştırın.',
        emoji: '📉',
        visualType: 'diagram-cycle',
        visualTitle: 'Gizli Etkeni Bulma',
        visualItems: [
          { label: 'A ve B Birlikte Artar', badge: 'Gözlem' },
          { label: 'A mı B’yi Tetikler?', badge: 'Soru' },
          { label: 'Ortak Sebep C Var mı?', badge: 'Analiz' },
          { label: 'Deneyle Test Et', badge: 'Bilim' }
        ]
      },
      {
        headline: '4. Doğrulama Yanlılığını Aşmak',
        summary: 'İnsan zihni haklı çıkmayı sevdiği için sadece kendi görüşünü destekleyen haberleri hatırlar.',
        bullets: [
          'Karşı görüşteki en güçlü ve saygın makaleyi okumayı alışkanlık edinin.',
          'Yeni bir kanıt ortaya çıktığında fikrini güncelleyebilmek bilgeliktir.',
          'Tahminlerinizi önceden not edip sonuçla kıyaslayın.'
        ],
        narration:
          'İnsan zihni sadece kendine hak veren örnekleri seçmeye yatkındır. En sağlıklı tutum, karşıt kanıtları da dürüstçe dinlemektir.',
        emoji: '🧭',
        visualType: 'pyramid',
        visualTitle: 'Bilge Düşünür Duruşu',
        visualItems: [
          { label: 'Kanıt Değişince Fikir Güncellemek', badge: 'Olgunluk' },
          { label: 'Karşıt Kanıtı Merakla Okumak', badge: 'Cesaret' },
          { label: 'Duygusal Tepkiyi Yavaşlatmak', badge: 'Temel' }
        ]
      }
    ])
  },
  {
    id: 'edu-reel-11-hizli-okuma',
    kind: 'education-video',
    filterGroup: 'egitim-video',
    durationSec: 180,
    title: 'Anlayarak Hızlı Okuma ve Odak Teknikleri',
    subtitle: 'MEB Okuma Kültürü & Bilişsel Bilim • 03:00',
    badge: '📖 Hızlı Okuma • 3 dk',
    categoryLabel: 'Okuma Kültür ve Becerisi',
    gradient: ['#0369a1', '#0e7490'],
    accentEmoji: '📖',
    coverArtUrl: './covers/art/egitim-akademi.jpg',
    ageSafeForKids: true,
    narrationLang: 'tr',
    narrationText:
      'Göz sıçramalarını blok hâline getirip gereksiz geri dönüşleri azaltarak hem okuma hızınızı hem metni kavrama derinliğinizi artırabilirsiniz.',
    officialSources: [
      {
        institution: 'T.C. Millî Eğitim Bakanlığı (MEB)',
        documentTitle: 'Okuma Kültürü ve Anlama Becerilerini Geliştirme Kılavuzu',
        url: 'https://www.meb.gov.tr',
        year: '2024'
      }
    ],
    writtenSummary:
      'Gözlerimiz okurken kesintisiz kaymaz; odaklanma ve sıçrama (sakkad) hareketi yapar. Okuma hızını düşüren üç ana etken iç seslendirme, satıra sürekli geri dönme ve dar görme alanıdır. Görsel rehber kullanma, blok okuma (Bionic mod/kelime grupları) ve paragraf ön taraması ile anlama kaybı olmadan okuma akıcılığı güçlendirilir.',
    eduSlides: buildTimedSlides(180, [
      {
        headline: '1. Göz Nasıl Okur? Sakkad ve Sabitleme',
        summary: 'Göz tek tek harfleri değil, kelime gruplarını fotoğraf karesi gibi yakalar.',
        bullets: [
          'Her kelimede durmak göz kaslarını yorar ve dikkati dağıtır.',
          'Kelime başına duraklamak yerine 2–3 kelimelik anlam blokları görün.',
          'Kitabım Burada’daki Bionic Okuma modu bu taramayı kolaylaştırır.'
        ],
        narration:
          'Gözlerimiz tek tek harfleri değil kelime gruplarını yakalar. İki veya üç kelimelik anlam bloklarına odaklanmak akışı hızlandırır.',
        emoji: '👀',
        visualType: 'steps-flow',
        visualTitle: 'Göz Hareketi Gelişimi',
        visualItems: [
          { label: 'Tek Kelime Odak', badge: 'Yavaş' },
          { label: 'İki Kelime Blok', badge: 'Akıcı' },
          { label: 'Anlam Öbeği Tarama', badge: 'Hızlı & Net' }
        ]
      },
      {
        headline: '2. Geri Dönüşleri (Regresyonu) Azaltın',
        summary: 'Okuduğunuz satıra sık sık geri dönmek dikkati böler ve hızı %30’a kadar düşürür.',
        bullets: [
          'Satır takibinde uygulamadaki Yatay Odak Cetvelini kullanın.',
          'Paragraf bitmeden "acaba doğru mu okudum" diye geriye sıçramayın.',
          'Anlam bütünlüğü genellikle bir sonraki cümleyle tamamlanır.'
        ],
        narration:
          'Aynı satırı tekrar tekrar başa sarmak dikkati dağıtır. Uygulamamızdaki okuma cetveliyle gözünüzün geriye kaymasını engelleyin.',
        emoji: '📏',
        visualType: 'shield',
        visualTitle: 'Hızı Düşüren 3 Alışkanlık',
        visualItems: [
          { label: 'Dudak Kıpırdatarak Seslendirme', badge: 'Yavaşlatır' },
          { label: 'Sürekli Satıra Geri Dönüş', badge: 'Böler' },
          { label: 'Aşırı Uzun Satır Genişliği', badge: 'Yorar' }
        ]
      },
      {
        headline: '3. Üç Aşamalı Derin Kavrama (SQ3R)',
        summary: 'Hızlı okumak yüzeysel geçmek değildir; amaç bilgiyi daha verimli yakalamaktır.',
        bullets: [
          'Göz Gezdir: Başlıklara ve ilk cümlelere 20 saniye göz atın.',
          'Soru Sor & Oku: "Bu bölüm neyi açıklıyor?" diyerek aktif okuyun.',
          'Özetle: Sayfa kenarına tek cümlelik not veya alıntı bırakın.'
        ],
        narration:
          'Önce başlıklara göz gezdirin, zihninizde bir soru kurarak okuyun ve sayfa sonunda ana fikri tek cümleyle özetleyin.',
        emoji: '🔖',
        visualType: 'diagram-cycle',
        visualTitle: 'SQ3R Aktif Okuma Döngüsü',
        visualItems: [
          { label: 'Göz Gezdir', badge: 'S' },
          { label: 'Soru Üret', badge: 'Q' },
          { label: 'Aktif Oku', badge: 'R1' },
          { label: 'Anlat & Gözden Geçir', badge: 'R2–R3' }
        ]
      },
      {
        headline: '4. Hızı Metne Göre Esnek Ayarlamak',
        summary: 'Şiir ve felsefe yavaş sindirilerek okunur; ön inceleme daha hızlı taranır.',
        bullets: [
          'Şiir ve edebî eserlerde ritmi hissetmek için normal hız idealdir.',
          'Yorulduğunuz anlarda Sesli Dinleme ve Canlı Söz Takibini açın.',
          'Günde düzenli 20 dakika okuma 1 ayda kalıcı akıcılık kazandırır.'
        ],
        narration:
          'Her metin aynı hızda okunmaz; romanı veya şiiri hissederek yavaşça, bilgi taramasını ise blok okuma ile hızlı yapabilirsiniz.',
        emoji: '🎧',
        visualType: 'data-bars',
        visualTitle: 'Metin Türüne Göre Tempo',
        visualItems: [
          { label: 'Ön Tarama / Fihrist', value: 'Çok Hızlı' },
          { label: 'Tarih & Bilgi Kitabı', value: 'Akıcı Tempo' },
          { label: 'Şiir & Felsefe', value: 'Yavaş & Derin' }
        ]
      }
    ])
  },
  {
    id: 'edu-reel-12-iklim-su',
    kind: 'education-video',
    filterGroup: 'egitim-video',
    durationSec: 270,
    title: 'İklim Değişikliği, Su Verimliliği & Sıfır Atık',
    subtitle: 'T.C. Çevre Bakanlığı, NASA Climate & UNEP • 04:30',
    badge: '🌍 Ekoloji & İklim • 4.5 dk',
    categoryLabel: 'Doğa, Çevre ve İklim Bilimi',
    gradient: ['#14532d', '#0d9488'],
    accentEmoji: '🌍',
    coverArtUrl: './covers/art/doga-gezi-oyun.jpg',
    ageSafeForKids: true,
    narrationLang: 'tr',
    narrationText:
      'İklim bilimi verileri su tasarrufu, enerji verimliliği ve sıfır atık döngüsünün her bireyin günlük kararlarıyla büyüyen ortak bir sorumluluk olduğunu gösterir.',
    officialSources: [
      {
        institution: 'T.C. Çevre, Şehircilik ve İklim Değişikliği Bakanlığı',
        documentTitle: 'Ulusal Su Verimliliği Seferberliği ve Sıfır Atık Rehberi',
        url: 'https://sifiratik.gov.tr',
        year: '2024'
      },
      {
        institution: 'NASA Global Climate Change',
        documentTitle: 'Climate Science: Evidence, Causes & Water Cycle',
        url: 'https://climate.nasa.gov',
        year: '2024'
      },
      {
        institution: 'BM Çevre Programı (UNEP)',
        documentTitle: 'Sustainable Living & Emissions Gap Overview',
        url: 'https://www.unep.org',
        year: '2024'
      }
    ],
    writtenSummary:
      'NASA iklim gözlemleri, BM Çevre Programı ve T.C. Sıfır Atık Kılavuzu; küresel sıcaklık artışıyla birlikte kuraklık ve aşırı hava olaylarının sıklaştığını ortaya koyar. Bireysel ve toplumsal düzeyde en etkili 4 adım: Su ayak izini ve ev içi su kayıplarını azaltmak, atığı kaynağında ayrıştırıp geri dönüşüm öncesi yeniden kullanımı tercih etmek, gereksiz enerji tüketimini önlemek ve yerel/mevsimlik üretimi desteklemektir.',
    eduSlides: buildTimedSlides(270, [
      {
        headline: '1. Sera Etkisi ve Küresel Isınma Bilimi',
        summary: 'Atmosferdeki artan karbon ve metan gazları güneş ısısını tutarak iklim dengesini değiştiriyor.',
        bullets: [
          'Bilimsel uydu ölçümleri son 10 yılın kaydedilen en sıcak dönem olduğunu gösterir.',
          'Isınan atmosfer daha düzensiz yağışlar, sel ve kuraklık döngüleri doğurur.',
          'Deniz seviyeleri ve buzul kütleleri küresel ölçekte izlenmektedir.'
        ],
        narration:
          'Uydu ve meteoroloji verileri küresel ortalama sıcaklığın arttığını, bunun da sel ve kuraklık gibi aşırı olayları sıklaştırdığını kanıtlıyor.',
        emoji: '🌡️',
        visualType: 'steps-flow',
        visualTitle: 'İklim Değişikliği Zinciri',
        visualItems: [
          { label: 'Fosil Yakıt & Atık', badge: 'Emisyon' },
          { label: 'Atmosfer Isı Tutumu', badge: 'Sera Etkisi' },
          { label: 'Sıcaklık & Buharlaşma', badge: 'Dengesizlik' },
          { label: 'Kuraklık & Aşırı Yağış', badge: 'Etki' }
        ]
      },
      {
        headline: '2. Su Verimliliği ve Görünmeyen Su Ayak İzi',
        summary: 'Yeryüzündeki tatlı suyun yalnızca çok küçük bir bölümü doğrudan içilebilir ve erişilebilirdir.',
        bullets: [
          'Damlatan bir musluk yılda binlerce litre temiz suyu boşa harcar.',
          'Kısa duş ve tam dolu çalıştırılan makineler yıllık tonlarca su kurtarır.',
          'Gıda israfını önlemek, o ürünün tarlasında kullanılan suyu da korur.'
        ],
        narration:
          'Su tasarrufu yalnızca musluğu kapatmak değildir; gıda israfını azaltmak da o gıda için harcanan tonlarca suyu korur.',
        emoji: '💧',
        visualType: 'data-bars',
        visualTitle: 'Dünya Su Dağılımı',
        visualItems: [
          { label: 'Okyanus Tuzlu Suları', value: '%97.5' },
          { label: 'Buzullar & Derin Yeraltı', value: '%2.2' },
          { label: 'Erişilebilir Tatlı Su', value: '%0.3' }
        ]
      },
      {
        headline: '3. Sıfır Atık: Önce Azalt, Sonra Dönüştür',
        summary: 'En iyi atık, hiç üretilmeyen atıktır; geri dönüşüm sıralamanın son değil üçüncü basamağıdır.',
        bullets: [
          'Azalt: Tek kullanımlık plastik poşet ve şişe yerine matara/bez çanta taşı.',
          'Yeniden Kullan: Cam kavanoz ve kutuları ömür boyu değerlendir.',
          'Ayrıştır: Kâğıt, cam, metal ve pili temiz biçimde ayrı kutulara bırak.'
        ],
        narration:
          'Sıfır atık piramidinde ilk adım atığı hiç üretmemek, ikinci adım eşyayı yeniden kullanmak, üçüncü adım ise ayrıştırarak geri dönüştürmektir.',
        emoji: '♻️',
        visualType: 'pyramid',
        visualTitle: 'Sıfır Atık Öncelik Piramidi',
        visualItems: [
          { label: 'Geri Dönüşüm (Kâğıt/Cam/Metal)', badge: '3. Adım' },
          { label: 'Yeniden Kullan & Onar', badge: '2. Adım' },
          { label: 'İsrafı Kaynağında Azalt', badge: 'En Etkili' }
        ]
      },
      {
        headline: '4. Enerji Verimliliği ve Temiz Gelecek',
        summary: 'Evde alınan küçük önlemler hem karbon ayak izini azaltır hem aile bütçesini korur.',
        bullets: [
          'LED aydınlatma klasik ampullere göre %80’e kadar enerji tasarrufu sağlar.',
          'Bekleme (standby) modundaki fiş ve prizleri gece kapalı tutun.',
          'Güneş ve rüzgâr gibi yenilenebilir kaynaklar geleceğin temiz temelidir.'
        ],
        narration:
          'Evde LED lamba kullanmak, kullanılmayan prizleri kapatmak ve yalıtımı korumak hem doğayı hem bütçenizi eşzamanlı korur.',
        emoji: '☀️',
        visualType: 'checklist',
        visualTitle: 'Günlük Yeşil Alışkanlıklar',
        visualItems: [
          { label: 'Matara & Bez Çanta', value: 'Plastik Tasarrufu' },
          { label: 'Tam Dolu Çamaşır/Bulaşık', value: 'Su + Elektrik' },
          { label: 'Atık Pil & Elektronik Kutusu', value: 'Toprak Koruması' },
          { label: 'Yerel & Mevsimlik Beslenme', value: 'Düşük Karbon' }
        ]
      },
      {
        headline: '5. Toplumsal Sorumluluk ve Ağaçlandırma',
        summary: 'Her okur bilgiyi uygulayıp çevresiyle paylaştığında sürdürülebilir etki katlanarak büyür.',
        bullets: [
          'Kâğıtsız dijital kitap okumak orman varlığını korumaya katkı sunar.',
          'Mahalledeki okul ve parklarda Sıfır Atık ve fidan etkinliklerine katılın.',
          'Çocuklara doğa sevgisini hem resimli hikâyelerle hem örnekle aktarın.'
        ],
        narration:
          'Okuduğunuz bilgiyi günlük alışkanlığa dönüştürdüğünüzde su kaynaklarını ve doğayı koruma çabası gelecek nesillere miras kalır.',
        emoji: '🌳',
        visualType: 'diagram-cycle',
        visualTitle: 'Sürdürülebilir Döngü',
        visualItems: [
          { label: 'Bilinçli Tüket', badge: 'Seç' },
          { label: 'Onar & Paylaş', badge: 'Koru' },
          { label: 'Doğru Ayrıştır', badge: 'Dönüştür' },
          { label: 'Doğayı Besle', badge: 'Yenile' }
        ]
      }
    ])
  }
];
