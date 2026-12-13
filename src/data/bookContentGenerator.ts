import { Book, BookPage } from '../types/book';

function hashSeed(input: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickUnique<T>(pool: readonly T[], pageSeed: number, slotOffset: number): T {
  // Deterministic non-repeating index using coprime multiplier + golden ratio step
  const idx = ((pageSeed + slotOffset * 2654435761) >>> 0) % pool.length;
  return pool[idx];
}

const SLANG_COLORINGS = [
  '— "Hadi oradan, bu işin altında kesin bir çapanoğlu var; beni dinlersen gözünü dört açarsın, sonra demedi deme!" diye çıkıştı.',
  '— "Kafam allak bullak oldu be dostum, gel şu köşedeki kahvede bir çay içip meseleyi enine boyuna masaya yatıralım," dedi gülümseyerek.',
  '— "Aman ha, sakın ola ağzından tek kelime kaçırma; ortalık zaten toz duman, tek bir kıvılcım her şeyi altüst eder!" diye fısıldadı.',
  '— "Vay canına, bizim mahallenin eski kurtları bile böylesini görmemiştir; helal olsun sana, yine şapkadan tavşan çıkardın!" diyerek omzuna dokundu.',
  '— "Sen bu işleri çocuk oyuncağı mı sandın birader? İki dakika soluklan da neyin içine düştüğümüzü bir tartalım," diyerek masaya eğildi.',
  '— "Vallahi pes doğrusu, kırk yıl düşünsem böyle bir manevrayı akıl edemezdim; tam doksan dakikada maçı çevirdin!" dedi hayranlıkla.',
  '— "Bana bak, eğri oturalım doğru konuşalım; bu yolun sonu ya güneşli bir düzlüğe ya da sağlam bir kördüğüme çıkacak," diye uyardı.',
  '— "Tamam, sözün burasında duralım; benim içime de bir kurt düştü ama bu düğümü yine biz çözeriz evelallah," diyerek kalktı.'
];

const ADULT_DIALOGUES = [
  'Gece kulübünün neon ışıkları sokağın ıslak asfaltına vururken, masadaki iki yabancı artık nezaket maskelerini tamamen bir kenara bırakmıştı. Konuşmaları sert, sansürsüz ve saklanmayan bir tutkunun izlerini taşıyordu.',
  '— "Bana masal anlatmayı bırak artık, gerçek neyse yüzüme söyle!" dedi sesi titreyerek. Bu şehirde herkes kendi karanlığının bedelini ödüyordu ve kimsenin kimseye acıyacak vakti kalmamıştı.',
  'Yetişkin (+18) özel modunda açılan bu sahnede, karakterler arasındaki gerilim ve filtresiz yüzleşme tüm çıplaklığıyla sayfaya dökülüyordu. Kapının ardında bekleyen sırlar artık gizlenemeyecek kadar büyümüştü.',
  'Karanlık koridorun sonunda çalan telefon, bütün geceyi kontrol altında tuttuğunu sanan herkesin planını altüst etti. Artık geri dönüş yoktu; söylenen her söz bir meydan okumaya dönüşmüştü.',
  'Yağmurun dövdüğü otel camının önünde dururken, ikisi de yıllar boyunca bastırdıkları öfke ile çekimin aynı anda patlamak üzere olduğunu biliyordu. Kelimeler keskin bir bıçak gibiydi.',
  '— "Eğer o kapıdan çıkarsan bir daha bu masaya aynı insan olarak dönemezsin," diye fısıldadı. Karşısındaki ise ceketini omzuna atıp soğukkanlılıkla gülümsedi.',
  'Şehrin arka sokaklarında saat gece yarısını çoktan geçmişti; kumar masalarının arkasında fısıldanan anlaşmalar, sabaha kalmadan bütün dengeleri değiştirecekti.',
  'Kimsenin duymasını istemedikleri o dosya nihayet ortaya çıktığında, yıllardır kurulan bütün sahte ittifaklar tek bir gecede yerle bir oldu.'
];

const TIME_SETTINGS = [
  'Sabahın erken saatlerinde serin rüzgâr perdeleri hafifçe aralarken',
  'Öğleden sonra altın ışığın sokak taşlarına vurduğu o durgun vakitte',
  'Akşamüstü gökyüzü bakır ve mor tonlara boyanıp sokak lambaları birer birer yanarken',
  'Gece yarısına doğru şehrin uğultusu usulca yerini derin ve düşünceli bir sessizliğe bırakırken',
  'Yağmur sonrası serinleyen havanın sokaklara taze bir umut taşıdığı o dingin saatte',
  'Şafak sökmek üzereyken ufuk çizgisinde ince bir gümüş şerit belirdiği anda',
  'Kuşluk vakti güneşin ağaç dalları arasından süzülüp toprağı ısıttığı saatlerde',
  'Alacakaranlıkta eski mahalle pencerelerinden birer ikişer sarı ışıklar sızmaya başlarken',
  'Kış ayazının camlara ince desenler çizdiği o sıcacık oda atmosferinde',
  'Bahar melteminin denizden taşıdığı iyot kokusuyla dolu ferah bir öğle arasında',
  'Yaz sıcağının yavaşça çekildiği ve akşam esintisinin yaprakları kıpırdattığı saatlerde',
  'Sonbahar sisinin vadiyi ve kiremit çatıları pamuk gibi sardığı erken saatte',
  'Günün tam ortasında, meydandaki saat kulesi ağır vuruşlarla vakti ilan ederken',
  'Ay ışığının çatı kenarlarından avluya uzun gölgeler düşürdüğü berrak gecede',
  'Yıldızların henüz solmadığı, kuş cıvıltılarının sokağı doldurduğu seher vaktinde',
  'Gök gürültüsünün ardından bulutların aralandığı ve toprağın nefes aldığı ikindide'
];

const SETTING_OBJECTS = [
  'ahşap çalışma masasının köşesinde sararmış bir zarf ve kurumuş bir mürekkep hokkası duruyordu',
  'pencere pervazına dizilmiş eski kitapların arasında unutulmuş bir fotoğraf ucu görünüyordu',
  'duvardaki haritanın üzerinde kırmızı kalemle işaretlenmiş üç farklı durak dikkat çekiyordu',
  'odanın ortasındaki küçük sehpanın üstünde yarısı içilmiş sıcak bir çay ve not defteri vardı',
  'balkona açılan çift kanatlı kapının ardında şehrin uzak ışıkları titreşiyordu',
  'rafın en üst gözünden indirilen deri ciltli albüm, yıllar öncesine ait kayıtları saklıyordu',
  'şöminenin sönmeye yüz tutan közleri duvarda sıcak ve titrek gölgeler gezdiriyordu',
  'yağmurun ıslattığı kaldırımlardan yükselen serin hava aralık pencereden içeri doluyordu',
  'masanın başındaki eski radyonun ışığı yanıyor, fakat hoparlörden yalnızca hafif bir cızırtı geliyordu',
  'avludaki yaşlı çınar ağacının dalları her rüzgâr dalgasında camın önüne kadar eğiliyordu',
  'kapının hemen yanındaki askıda yağmurdan henüz kurumamış uzun bir palto asılıydı',
  'duvar saatinin ağır tik takları odadaki herkesin kendi düşüncelerine tempo tutuyordu',
  'koltuğun kolçağına bırakılmış cep saati, tam o dakikalarda hafif bir sesle tıkırdamaya başladı',
  'kahve kokusuna karışan eski kâğıt kokusu, bu küçük odayı zamanın dışına çıkarmış gibiydi',
  'tezgâhın kenarındaki küçük lamba, çevredeki bütün ayrıntıları sıcak bir çembere alıyordu',
  'merdiven boşluğundan yükselen rüzgâr, kapı altından ince bir ıslık sesi geçiriyordu'
];

const SENSORY_DETAILS = [
  'Etrafta taze demlenmiş çayın, ıslak toprağın ve yıllanmış kâğıtların tanıdık kokusu dolaşıyordu.',
  'Uzaklardan gelen bir tren düdüğü ve sahilden yükselen vapur sesi, geçmişle gelecek arasında görünmez bir köprü kuruyordu.',
  'Rüzgârın savurduğu yapraklar, sanki yıllardır söylenmeyi bekleyen cümleleri taş duvarlara fısıldıyordu.',
  'Pencere camına vuran ince yağmur damlaları, odadaki düşüncelere sakin ama ısrarlı bir ritim tutuyordu.',
  'Kaldırım taşlarından yükselen ayak sesleri, yaklaşan önemli bir karşılaşmanın ilk habercisi gibiydi.',
  'Duvardaki eski radyonun cızırtısı arasında duyulan tanıdık bir melodi, unutulmuş bir yaz akşamını geri çağırdı.',
  'Fırından taşan taze ekmek kokusu ve sokaktan yükselen sabah sesleri, sahneye sıcak bir hayat nefesi üflüyordu.',
  'Lambanın yaydığı yumuşak ışıkta kâğıtların kenarları altın rengine bürünmüş, gölgeler duvar boyunca uzamıştı.',
  'Denizden gelen serin iyot kokusu, pencere önünde oturanların zihnini berraklaştıran ince bir rüzgârla içeri süzüldü.',
  'Karşı sokaktaki çay ocağından yükselen bardak sesleri, kasabanın günlük düzeninin hâlâ sürdüğünü hatırlatıyordu.',
  'Kuru otların üzerinden geçen rüzgâr hışırtısı, yaklaşan mevsim değişikliğinin ilk işaretini fısıldıyordu.',
  'Tavan kirişlerinden süzülen loş ışık, masadaki haritanın çizgilerini belirginleştirip gözleri tek noktaya topluyordu.',
  'Yağmurdan hemen sonra açılan bulutların arasından vuran güneş, ıslak çatıları gümüş bir ayna gibi parlatıyordu.',
  'Bahçe kapısının demir menteşesinden gelen hafif gıcırtı, beklenen ziyaretçinin sonunda geldiğini ele verdi.',
  'Odanın sessizliğini yalnızca kâğıda dokunan kalem ucunun ince hışırtısı ve dışarıdaki rüzgâr bölüyordu.',
  'Uzaktaki çan veya ezan sesi akşamın üzerine yayılırken, meydandaki kalabalık usulca evlerine çekiliyordu.'
];

const PLOT_EVENTS = [
  'Çantadan çıkarılan katlanmış kâğıdın arkasında, yıllar önce silindiği sanılan el yazısıyla yazılmış kısa bir tarih notu ortaya çıktı',
  'Tam kapı kapanmak üzereyken masaya bırakılan küçük kutunun içinde, her şeyi baştan açıklayacak beklenmedik bir belge belirdi',
  'Sohbetin ortasında kurulan tek bir soru, odadaki bütün nezaket kalıplarını bir anda dağıtarak asıl meseleyi öne çıkardı',
  'İki eski dostun yıllardır konuşmadığı o kırılma gecesi, ilk kez bütün ayrıntılarıyla yeniden masaya yatırıldı',
  'Gelen telgraf ya da mesaj, yolculuğun rotasını kökten değiştirerek ekibi hiç hesapta olmayan bir durağa yönlendirdi',
  'Arşiv dolabının gizli bölmesinde bulunan kayıt defteri, bugüne kadar doğru bilinen kronolojinin eksik olduğunu kanıtladı',
  'Kahramanımız, karşısındaki kişinin gözlerindeki tereddüdü fark edince planladığı bütün sert sözleri yuttu ve daha derindeki sebebi sordu',
  'Akşam treninin gecikmesiyle istasyonda geçirilen o ekstra yarım saat, hayatlarını değiştirecek sırrın açığa çıkmasına zemin hazırladı',
  'İsim listesinin son satırında yer alan imza, geçmişte başka bir şehirde yaşanan olayla doğrudan bağlantılı görünüyordu',
  'Kısa bir tartışmanın ardından herkes kendi köşesine çekilse de, gece ilerledikçe aynı sorunun cevabını aradıkları anlaşıldı',
  'Pencereden görünen yabancı figür sokak lambasının altında bir an durakladıktan sonra köşeyi dönüp gözden kayboldu',
  'Haritanın kenarına düşülen koordinatlar incelendiğinde, aradıkları yerin sandıklarından çok daha yakında olduğu ortaya çıktı',
  'Yıllar boyu saklanan anahtar nihayet eski kilide uyduğunda, paslı menteşeler büyük bir sırra açıldı',
  'Yanlış anlamanın üzerine kurulan kırgınlık, beklemedik bir itirafla çözülerek yerini derin bir anlayışa bıraktı',
  'Toplantı tam dağılacakken içeri giren yeni tanık, hiç kimsenin hesaba katmadığı bambaşka bir ayrıntıyı paylaştı',
  'Karanlık çökerken yakılan gaz lambası ya da masa ışığı, duvarın ardındaki unutulmuş geçidin izlerini gözler önüne serdi'
];

const INNER_DIALOGUES = [
  '"İnsan bazen en büyük cesareti yüksek sesle bağırarak değil, doğru an geldiğinde hakikati sakin bir sesle söyleyerek gösterir."',
  '"Dün bıraktığımız yaraları bugün inkâr edersek, yarın yürümeye çalışacağımız yolun taşlarını yine kendi elimizle sökmüş oluruz."',
  '"Bana yalnızca ne gördüğünü değil, bu işin sonunda vicdanının sana ne fısıldadığını söyle."',
  '"Korktuğumuz şeylerin çoğu karanlıkta büyüyen gölgelerden ibaret; üzerine yürüdüğümüzde gerçeğin boyu kısalır."',
  '"Yıllarca başkalarının yazdığı cümlelerin içinde kaybolduk; artık kendi sayfamızı kendimizin açma zamanı geldi."',
  '"Bu kadar uzağa geldikten sonra yarım bırakmak, yolun başındaki kendimize vereceğimiz en ağır haksızlık olur."',
  '"Bazen bir kapının açılması için önce yanlış anahtarları elinden bırakman gerekirmiş, bunu geç anladım."',
  '"Susmak da bir cevaptır ama doğru zamanda söylenmeyen söz, hem söyleyeni hem dinleyeni yorar."',
  '"Geçmişi değiştiremeyiz; fakat bugün elimizdeki kalemle hikâyenin geri kalanına bambaşka bir yön verebiliriz."',
  '"Güven, kırılgandır ama samimiyetle atılan bir adım en kalın duvarları bile aşacak gücü bulur."',
  '"Bütün izler aynı yere çıkıyor; artık şansa değil, yalnızca birbirimize duyacağımız inanca güvenebiliriz."',
  '"Kendi korkularıyla yüzleşebilen bir yolcu için hiçbir fırtına sonsuza dek sürmez."',
  '"Herkes sonucun parlaklığına bakar; ama hikâyeyi değerli kılan, kimsenin görmediği o sessiz emektir."',
  '"Eğer bu gece konuşmazsak, bir sonraki sayfaya yine eksik cümlelerle geçeceğiz."',
  '"Her vedanın içinde görünmez bir dönüş vaadi, her zorluğun içinde saklı bir olgunlaşma vardır."',
  '"Karanlığın ortasında bile yolunu kaybetmeyen kişi, yönünü kendi değerleriyle çizen insandır."'
];

const REFLECTIONS = [
  'İnsan bazen en büyük keşfini uzak diyarlara giderek değil, tam da kendi kalbinin sessizliğini dinleyerek ve yüzleşmekten kaçtığı soruların üzerine yürüyerek yapar.',
  'Her yeni bölüm, yalnızca olayların sırasını değil; kahramanların iç dünyasındaki görünmez dönüşümü, kırılganlıkları ve yeniden ayağa kalkma gücünü açığa çıkarır.',
  'Sabır, vefa ve merak bir araya geldiğinde, en karmaşık düğümler bile zamanla anlamlı bir desene dönüşür; hiçbir karşılaşma boşuna değildir.',
  'Yaşanan her sevinç ve her sınanma, farkında olmadan bir sonraki dönüm noktasının temel taşlarını yerine koyar ve karakterlerin kaderini yeniden yazar.',
  'Kelimeler bazen yaraları sarmak, bazen de uzun süredir susulan hakikati cesaretle dile getirmek için vardır.',
  'Zaman akıp giderken değişmeyen tek şey, insanın sevdiklerine duyduğu bağlılık ve kendi vicdanına verdiği sözdür.',
  'Karanlığın en koyu olduğu an bile, sabırla bekleyenler için yaklaşan gün doğumunun habercisidir.',
  'Gerçek hikâyeler yalnızca kahramanların zaferlerinden değil, düştükleri yerden nasıl ayağa kalktıklarından doğar.',
  'İnsanı büyüten şey kusursuz kararlar vermesi değil, hata yaptığında sorumluluğu üstlenip yoluna dürüstçe devam edebilmesidir.',
  'Aynı gökyüzüne bakan iki insanın kalbinde bambaşka fırtınalar kopabilir; asıl ustalık o görünmez fırtınayı anlayabilmektir.',
  'Küçük görünen iyilikler ve vaktinde tutulan bir el, yıllar sonra bile unutulmayan en kalıcı izleri bırakır.',
  'Bilgi ile merhamet birleştiğinde, en sert çatışmaların içinden bile insanlığı yücelten bir çıkış yolu bulunur.',
  'Yol ne kadar engebeli olursa olsun, adımlarını dürüstlükle atanlar sonunda kendi hakikatlerine ulaşır.',
  'Bazen bir şehri terk etmek gerekir; ama asıl yolculuk insanın içinde taşıdığı ön yargıları geride bıraktığında başlar.',
  'Hatıralar geçmişe açılan bir pencere değil, bugünü anlamak için elimizde tuttuğumuz sıcak bir fenerdir.',
  'Hayatın en sessiz anları, çoğu zaman en büyük kararların filizlendiği görünmez bahçelerdir.'
];

const PSYCHE_LAYERS = [
  'İç sesinin derinliklerinde yıllardır biriktirdiği tereddütler, yerini berrak ve sarsılmaz bir kararlılığa bırakmaya başlamıştı; çünkü artık beklemenin değil, harekete geçmenin vaktinin geldiğini bütün benliğiyle hissediyordu.',
  'O ana kadar etrafındakileri kırmamak adına içine attığı bütün kırgınlıklar, kelimelerle değil bakışların taşıdığı ağır sükûnetle açığa çıktı; yine de kalbindeki merhamet öfkesinden daha ağır basıyordu.',
  'Kendi geçmişiyle kurduğu bu sessiz hesaplaşma sırasında, hatıraların aslında yalnızca birer yük değil, doğru okunduğunda bugünün düğümlerini çözen kıymetli birer anahtar olduğunu fark etti.',
  'Karşısındaki yüzün ardında saklanan asıl korkuyu gördüğü anda sesi yumuşadı; çünkü bazen insanı değiştiren şey sert eleştiriler değil, hiç beklemediği bir anda karşısında bulduğu samimi anlayıştır.',
  'Adımları ağırlaşsa da zihni son derece berraktı; karmaşık olaylar zincirinin ortasında durup derin bir nefes aldığında, her parçanın yavaş yavaş ait olduğu yere oturduğunu görebiliyordu.',
  'Güven ile kuşku arasında gidip gelen o ince dengede, yalnız kalmayı göze alarak doğru bildiği çizgiyi savunmak, belki de bütün hikâyenin en belirleyici dönüm noktası hâline gelecekti.',
  'Çocukluğundan beri zihninde taşıdığı bazı alışkanlıkların aslında başkalarının korkularından miras kaldığını fark etmek, omuzlarındaki görünmez yükü bir anda hafifletti.',
  'Duygularını gizlemekte ustalaşmış olsa da ellerinin arasındaki kâğıdı katlayışı bile kalbinin ne kadar hızlı attığını ele veriyordu; bu yüzleşme sandığından çok daha derindi.',
  'Her ne kadar dışarıya sakin ve ölçülü bir duruş sergilese de iç dünyasında birbirine çarpan sorular, doğru yanıtı bulana kadar dinmeyecek bir uğultu oluşturuyordu.',
  'Bir zamanlar ulaşılmaz gördüğü hayallerle bugünkü sorumlulukları arasında kurduğu köprü, ona yalnızca sabrı değil kendi gücüne inanmayı da öğretmişti.',
  'İnsanları tek bir hataya ya da tek bir önyargıya indirgemenin ne kadar kolay, buna karşılık hakikatin bütün katmanlarını görmenin ne kadar zahmetli olduğunu o an bir kez daha kavradı.',
  'Söylenmeyenlerin ağırlığı bazen söylenenlerden çok daha fazladır; bu yüzden odadaki en küçük jest bile tarafların asıl niyetini ortaya koymaya yetiyordu.',
  'Kararsızlık bulutları dağılırken içinde tuhaf bir ferahlık duydu; sonucu belirsiz bile olsa vicdanının onayladığı yoldan yürümek ona eski gücünü geri veriyordu.',
  'Zamanın unutturduğu sanılan eski bir söz, o geceki konuşmanın ortasında yeniden parlayarak karakterler arasındaki bütün mesafeyi bir anda anlamsız kıldı.',
  'Kendini koruma içgüdüsü ile gerçeği paylaşma arzusu arasındaki çarpışma, satırların her kelimesine ince ama hissedilir bir gerilim yüklüyordu.',
  'Yol arkadaşlarının yüzündeki ifadeyi süzerken, yalnızca kendi kaderini değil aynı masada oturan herkesin umudunu taşıdığının bilinciyle başını dik tuttu.'
];

const ATMOSPHERE_EXPANDERS = [
  'Dışarıdaki sokak lambalarının camlara vuran titrek ışığı altında, zaman sanki ağır çekimde akıyor ve odadaki en ufak fısıltı bile tarihî bir tanıklığa dönüşüyordu. Duvardaki gölgeler her rüzgâr kıpırtısında yer değiştirirken, mekân adeta hikâyenin sessiz bir kahramanı gibi nefes alıyordu.',
  'Şehrin uzak mahallelerinden yükselen akşam uğultusu, pencerenin ardında büyük bir yaşamın devam ettiğini hatırlatıyordu. Yine de bu dört duvar arasında alınan kararlar, yalnızca orada bulunan birkaç kişiyi değil dışarıda bekleyen nice hayatı da derinden etkileyecek güçteydi.',
  'Kâğıtların, haritaların ve yıllar boyunca biriktirilmiş hatıraların çevrelediği bu mekân, geçmişin bütün sorularını bugünün masasına taşımıştı. Her raf, her köşe ve her sesli nefes, yakında açığa çıkacak hakikatin sessiz bir parçası gibiydi.',
  'Hava serinledikçe pencerelerin camında ince bir buğu oluşuyor, dışarıdaki dünyanın keskin hatları yumuşuyordu. Tam da bu bulanık sınırda karakterlerin hem korkuları hem cesaretleri en gerçek hâliyle görünür oluyordu.',
  'Eski taşların, ahşap tavanların ve rüzgârın taşıdığı uzak seslerin yarattığı bu canlı sahne, okuru olayların tam merkezine çekiyordu. Bir sonraki hamlenin nereden geleceğini kestirmek güçtü ama atmosferdeki elektrik herkesçe hissediliyordu.',
  'Günün yorgunluğu yavaş yavaş yerini akşamın berrak sükûnetine bırakırken, masanın üzerindeki belgeler ve yarım kalmış cümleler yeni bir anlam kazanıyordu. Artık mesele yalnızca kim haklı kim haksız sorusu değil, gelecekte nasıl bir iz bırakılacağıydı.',
  'Çevredeki her nesne, yıllar önce yaşanmış olayların izini sessizce üzerinde taşıyordu. Bir çekmece kolu, lekeli bir kâğıt köşesi ya da yarım kalmış bir müzik parçası, karakterlerin hafızasında koca bir dönemi tek anda canlandırabiliyordu.',
  'Işık ile gölge arasındaki keskin geçiş, sahnedeki duygusal gerilimi daha da görünür kılıyordu. Kimsenin acele etmeden ama geri de adım atmadan sürdürdüğü bu bekleyiş, hikâyenin en yoğun satırlarını hazırlıyordu.',
  'Pencereden süzülen serin rüzgâr sayfaların ucunu hafifçe kaldırırken, içerideki ağır düşünceler bir anlığına ferahladı. Uzaklarda bir yerde yeni bir başlangıcın mümkün olduğuna dair ince bir sezgi kalplere dokundu.',
  'Mahallenin tanıdık sesleri akşamın içine karışırken, karakterlerin kurduğu bağlar dış dünyanın bütün gürültüsüne rağmen sağlamlığını koruyordu. Her biri, yaşadığı bu anın kolay kolay unutulmayacağının farkındaydı.',
  'Saatler ilerledikçe sahnenin rengi değişiyor, günün telaşı yerini daha derin bir muhasebeye bırakıyordu. Odanın sıcaklığı ile dışarıdaki serinliğin kesiştiği bu eşikte, söylenecek her yeni cümle ağırlığını iki katına çıkarıyordu.',
  'Köşedeki eski kitaplığın önünde uzanan bu sessiz duraksama, karakterlere hem nefes alma fırsatı verdi hem de bir sonraki adımı ince ince planlamalarını sağladı. Artık hiçbiri dünkü tereddütlerle hareket etmeyecekti.',
  'Sokaktan gelen belli belirsiz yağmur sesi ve çatı oluklarından damlayan su, sahneye eşsiz bir ritim kazandırıyordu. Tabiatın sakin döngüsü, insanların içindeki fırtınalara sessiz bir arka plan oluşturuyordu.',
  'Mekânın her köşesinde hissedilen yaşanmışlık duygusu, anlatıyı sıradan bir olay akışı olmaktan çıkarıp insan ruhunun derinliklerine uzanan samimi bir tanıklığa dönüştürüyordu.',
  'Güneşin son ışıkları karşı binaların pencerelerinde altın yansımalar bırakırken, karakterler geleceğe dair en gerçekçi değerlendirmelerini tam bu sakinlik içinde yapma imkânı buldular.',
  'Kalabalığın dağılmasıyla ortaya çıkan bu durgunlukta, küçük bir ayrıntıyı dahi gözden kaçırmayan dikkatli bakışlar yaklaşan büyük değişimin işaretlerini birer birer yakalıyordu.'
];

const DIALOGUE_BRIDGES = [
  'İki karakter birbirinin gözlerinin içine baktığında, kelimelerden çok daha fazlası konuşulmuştu; bazen tek bir sessizlik sayfalar dolusu itiraftan daha ağır basardı.',
  'Odadaki hava bir anda değişti; masanın etrafında oturanlar aynı hikâyenin farklı köşelerinden geldiklerini ve bundan sonra aynı yolda yürümek zorunda olduklarını hissettiler.',
  'Yıllar önce yarım kalmış bir cümle, tam da bu anda yeniden hayat buldu; geçmişin gölgesi bugünün ışığıyla karşılaştığında artık hiçbir şey eskisi gibi kalamazdı.',
  'Adımlarını hızlandıran kahramanımız, elindeki notu cebine koyarken bir sonraki hamlenin yalnızca kendi hayatını değil, sevdiği herkesin yarınını değiştireceğini biliyordu.',
  'Masadaki kahve soğumuş, fakat konuşulanların sıcaklığı odadaki herkesin yüzüne yansımıştı; artık geri dönüş kapısı kapanmıştı.',
  'Pencereden süzülen rüzgâr perdeleri havalandırırken, az önce kurulan cümlenin yankısı sanki duvarların arasında asılı kaldı.',
  'Birbirlerine yıllar sonra ilk kez bu kadar açık konuşuyorlardı; kırgınlıkların arasından ince bir anlayış filizi baş vermişti.',
  'Elindeki eski anahtarı avucunda sıkan kahramanımız, bu kilidin ardında yalnızca bir sırrın değil, yeni bir başlangıcın da saklı olduğunu hissetti.',
  'Karşılıklı suskunluk birkaç saniye uzayınca, masadaki gazetenin veya defterin kenarını düzelten ellerin hafifçe titrediği fark edildi.',
  'Tam o anda dışarıdan gelen bir ayak sesi herkesin dikkatini dağıtsa da, içerdeki asıl gerilim henüz çözülmemişti.',
  'İkisi de aynı gerçeğin ucundan tuttuğunu biliyor, fakat ilk adımı kimin atacağını tartıyordu.',
  'Saatler gece yarısına yaklaşırken, söylenen her kelime odadaki görünmez mesafeyi biraz daha daralttı.',
  'Kısa bir gülümseme bile aylardır biriken buzları eritmeye yetti; ilk kez aynı tarafta olduklarını hissettiler.',
  'Cebinden çıkardığı solgun kartpostalı masanın ortasına bıraktığında, odadaki kimsenin ağzından tek söz çıkmadı.',
  'Tartışmanın harareti yerini ağırbaşlı bir kabullenişe bıraktı; artık plan yapma zamanı gelmişti.',
  'Her biri kendi hikâyesini bir kenara koyup ortak hedef için el sıkışmaya yaklaştı.'
];

const NEXT_PAGE_HOOKS = [
  'Ufukta yeni bir gün ışığı belirirken bir sonraki sayfada olaylar hiç beklenmedik bir karşılaşmayla yön değiştirecekti.',
  'Gecenin ilerleyen saatlerinde kapı eşiğinde duyulacak beklenmedik bir ses, ertesi sabahın bütün planlarını altüst etmeye hazırlanıyordu.',
  'Masadaki defter kapatılırken herkes, asıl düğümün yalnızca bir sayfa ötede çözülmeyi beklediğinin farkındaydı.',
  'Yolculuğun bir sonraki durağında karakterlerimizi hem geçmişlerinden gelen bir tanık hem de zorlu bir seçim bekliyordu.',
  'Rüzgâr şiddetini artırırken uzak kıyılardan gelen haber, hikâyenin temposunu yepyeni bir seviyeye taşıyacaktı.',
  'Kısa bir soluklanmanın ardından açılacak yeni sahne, şimdiye dek saklanan en büyük gerçeği ortaya çıkaracaktı.',
  'İstasyon saatine son kez bakan yolcumuz, bu trenle yalnızca şehirden değil eski hayatından da ayrılacağını hissetti.',
  'Kilitli çekmeceden çıkacak ikinci mektup, bir sonraki sayfanın başlangıcında tüm kartları yeniden dağıtacaktı.',
  'Gökyüzü sabaha doğru açılırken, kahramanımızın vereceği tek bir karar herkesin kader çizgisini yeniden çizecekti.',
  'Kalabalığın arasından yükselen tanıdık bir çağrı, bir sonraki sayfanın ilk cümlesine damgasını vurmaya adaydı.',
  'İzlerin birleştiği noktada yalnızca merak değil, yıllardır ertelenmiş bir yüzleşmenin heyecanı da bekliyordu.',
  'Duvardaki gölge kıpırdadığında gece bekçisi elindeki feneri kaldırdı ve hikâyenin en kritik halkası görünür oldu.',
  'Zaman daralırken atılan her yeni adım, çözüm ile yeni bir gizem arasındaki çizgiyi daha da inceltiyordu.',
  'Yol arkadaşlarının paylaşacağı son ipucu, bir sonraki bölümde büyük sırrın kilidini aralayacaktı.',
  'Sessizliğin ardından gelecek yanıt, yalnızca bugünü değil gelecek bütün bölümlerin tonunu belirleyecekti.',
  'Yeni sayfa açılırken kalbin atışları hızlanıyor, olayların merkezindeki perde yavaşça aralanıyordu.'
];

const CHAPTER_EPIGRAPHS = [
  '“Her yolculuk, insanın kendi içinde attığı sessiz bir adımla başlar.”',
  '“Zaman, yalnızca bekleyenler için değil; anlam arayanlar için de akar.”',
  '“Bir şehri ya da bir insanı tanımanın yolu, onun sustuğu yerleri dinlemekten geçer.”',
  '“Umut, en beklenmedik sayfanın satır aralarında yeniden filizlenir.”',
  '“Geçmişin izleri, geleceğe yürürken elimizdeki en dürüst pusuladır.”',
  '“Bazı hikâyeler bitmez; okurun kalbinde yeni bölümler yazmaya devam eder.”',
  '“Hakikati arayan kişi, karanlıktan değil kendi duraksamasından çekinmelidir.”',
  '“Bir kelime bazen bir ömrü, bir karşılaşma ise bütün bir tarihi değiştirebilir.”',
  '“Rüzgâr yönünü değiştirdiğinde yelkenini ayarlayan yolcu asla kaybolmaz.”',
  '“En derin izler, fırtınanın içinde bile sükûnetini koruyabilenlerin adımlarından kalır.”',
  '“Sabırla işlenen her satır, yarının hafızasına bırakılan sessiz bir mirastır.”',
  '“İnsan, okuduğu her sayfada biraz da kendi hayatının aynasına bakar.”'
];

const POEM_IMAGES = [
  ['deniz feneri', 'martı kanadı', 'tuzlu meltem', 'kıyı taşları'],
  ['sonbahar yaprağı', 'eski köprü', 'gümüş yağmur', 'sarı fener'],
  ['dağ doruğu', 'sabah çiği', 'çınar gölgesi', 'serin pınar'],
  ['tren penceresi', 'uzak istasyon', 'gece yıldızı', 'mavi ufuk'],
  ['eski mektup', 'kurumuş gül', 'taş avlu', 'sessiz akşam'],
  ['ilkbahar dalı', 'sabah güneşi', 'kuş cıvıltısı', 'açık gökyüzü'],
  ['vapur dumanı', 'boğaz suları', 'ışıklı sahil', 'rüzgârlı iskele'],
  ['ay ışığı', 'gece bahçesi', 'yasemin kokusu', 'sakin saat']
];

const POEM_VERSE_CLOSERS = [
  'Gönlün derinliğinde saklı kalır en duru nefes.',
  'Zamanın avucunda birikir söylenmemiş bütün sözler.',
  'Umutla çarpan her yürek kendi şafağını büyütür.',
  'Uzak yollardan döner bir akşam en eski hatıra.',
  'Sabrın kıyısında açar mevsimin en temiz çiçeği.',
  'İnce bir yağmur yıkar şehirlerin yorgun taşlarını.',
  'Bir mısranın gölgesinde dinlenir yorgun adımlar.',
  'Gökyüzü fısıldar usulca: yarın yeniden başlar.',
  'Sessizliğin içinden doğar kalbe dokunan en berrak ses.',
  'Gözlerde yanar sönmeyen bir yıldızın saf ışığı.',
  'Rüzgâr taşır kıyılara unutulmuş bir şarkının notasını.',
  'Her dize yeni bir kapı aralar sonsuz hayallere.'
];

const NONFICTION_THEMES = [
  'tarihsel kaynaklar ve birincil tanıklıklar',
  'güncel bilimsel gözlemler ve deneysel bulgular',
  'insan psikolojisi ve karar alma mekanizmaları',
  'kültürel dönüşüm ve toplumsal hafıza dinamikleri',
  'felsefi sorgulama ve etik değerlendirmeler',
  'günlük yaşam pratikleri ve kalıcı alışkanlık tasarımı',
  'coğrafi keşifler ve mekân-insan etkileşimi',
  'yaratıcı düşünme ve problem çözme stratejileri',
  'sanat tarihinin görünmeyen arka planı',
  'iletişim becerileri ve empati temelli liderlik'
];

const NONFICTION_CASES = [
  'Arşiv kayıtları incelendiğinde, küçük bir yöntemsel değişikliğin uzun vadede belirleyici sonuçlar doğurduğu net biçimde gözlemlenir',
  'Karşılaştırmalı analizler, farklı coğrafyalarda yetişen düşünürlerin benzer sorunlara çarpıcı biçimde ortak cevaplar ürettiğini gösterir',
  'Saha gözlemleri, teorik bilginin ancak günlük deneyimle sınandığında kalıcı beceriye dönüştüğünü ortaya koymaktadır',
  'Tarihsel kırılma dönemlerinde uyum yeteneği yüksek toplulukların ortak özelliği, öğrenmeye ve eleştirel diyaloğa açık kalmalarıdır',
  'Modern araştırmalar, dikkati tek bir alana odaklamanın yaratıcılığı ve kavrama derinliğini belirgin biçimde artırdığını doğrular',
  'Biyografik belgeler, büyük atılımların çoğu kez gösterişli anlardan değil sabırlı günlük disiplinlerden filizlendiğini anlatır',
  'Mektuplar ve seyahat notları, geçmiş dönemlerin gündelik yaşamını resmî kroniklerden çok daha canlı bir dille günümüze taşır',
  'Disiplinler arası yaklaşım benimsendiğinde, tek başına anlaşılmaz görünen karmaşık olgular anlaşılır bir bütünlüğe kavuşur'
];

const FAIRY_CREATURES = [
  'meraklı sincap Pofuduk',
  'gümüş kanatlı kırlangıç Maviş',
  'bilge kaplumbağa Sabri Dede',
  'çalışkan kunduz Ustabaşı',
  'neşeli kirpi Pıtırcık',
  'minik tilki Kızılcan',
  'tatlı sesli bülbül Ezgi',
  'gezgin leylek Uzunbacak'
];

const FAIRY_LOCATIONS = [
  'Gökkuşağı Deresi’nin şırıl şırıl aktığı yeşil vadide',
  'Yıldız Çiçekleri Ormanı’nın güneşli açıklığında',
  'Pamuk Bulut Tepesi’ne kıvrılan çakıllı patikada',
  'Gümüş Yapraklı Çınar’ın geniş gölgesinde',
  'Bal Arılarının şarkı söylediği çiçekli çayırda',
  'Kristal Göl’ün kenarındaki renkli kayık iskelesinde',
  'Sabah Rüzgârı Köprüsü’nün yanındaki masal bahçesinde',
  'Kuzey Tepesi’ndeki küçük ağaç evin balkonunda'
];

function getNarrativeAct(pageIndex: number, totalPages: number): {
  actIndex: number;
  actTitle: string;
  stageDesc: string;
} {
  const ratio = (pageIndex + 1) / Math.max(1, totalPages);
  if (ratio <= 0.15) {
    return {
      actIndex: 1,
      actTitle: 'I. Perde — Başlangıç ve Dünyaya Giriş',
      stageDesc:
        'Hikâyenin temel taşları döşeniyor; mekânın dokusu, karakterlerin geçmişi ve yaklaşan değişimin ilk işaretleri şekilleniyor.'
    };
  }
  if (ratio <= 0.45) {
    return {
      actIndex: 2,
      actTitle: 'II. Perde — Gelişme, Bağlar ve Derinleşme',
      stageDesc:
        'Karakterler arasındaki ilişkiler güçleniyor; ilk sırlar aralanırken beklenmedik karşılaşmalar olay örgüsünü büyütüyor.'
    };
  }
  if (ratio <= 0.75) {
    return {
      actIndex: 3,
      actTitle: 'III. Perde — Düğüm, Sınav ve Çatışma',
      stageDesc:
        'Olay örgüsü hızlanıyor; alınan zor kararlar, fedakârlıklar ve saklanan gerçekler anlatıyı kritik bir eşiğe taşıyor.'
    };
  }
  if (ratio < 0.94) {
    return {
      actIndex: 4,
      actTitle: 'IV. Perde — Doruk ve Büyük Yüzleşme',
      stageDesc:
        'Tüm parçalar bir araya gelirken duygusal yoğunluk zirveye ulaşıyor; maskeler düşüyor ve hakikat ortaya çıkıyor.'
    };
  }
  return {
    actIndex: 5,
    actTitle: 'V. Perde — Çözülme, Veda ve Final',
    stageDesc:
      'Uzun yolculuk tamamlanıyor; sorular yanıtını buluyor, yaralar sarılıyor ve okurun zihninde kalıcı bir iz kalıyor.'
  };
}

function buildComicPanels(book: Book, pageIndex: number): BookPage['comicPanels'] {
  const num = pageIndex + 1;
  return [
    {
      speaker: 'Anlatıcı',
      caption: `Kare ${pageIndex * 4 + 1} • Geniş Plan`,
      bubble: `${book.title} serüveninin ${num}. sayfasında ufukta yeni bir ipucu belirir...`,
      sceneMood: book.coverEmoji
    },
    {
      speaker: 'Başkahraman',
      caption: `Kare ${pageIndex * 4 + 2} • Yakın Plan`,
      bubble: pageIndex === 0 ? 'Bu yolculuk düşündüğümüzden çok daha büyük olacak!' : `Sayfa ${num} izleri tam buraya işaret ediyor!`,
      sceneMood: '✨'
    },
    {
      speaker: 'Yol Arkadaşı',
      caption: `Kare ${pageIndex * 4 + 3} • Karşılaşma`,
      bubble: `Kare ${pageIndex * 4 + 3}: Adımlarımızı dikkatli atalım; bir sonraki kapının ardında önemli bir sır var.`,
      sceneMood: '⚡'
    },
    {
      speaker: 'Final Kare',
      caption: `Kare ${pageIndex * 4 + 4} • Bölüm Sonu`,
      bubble: num >= book.pageCount ? 'Büyük macera başarıyla tamamlandı!' : `${num + 1}. sayfada heyecan katlanarak sürüyor!`,
      sceneMood: '📖'
    }
  ];
}

function buildStoryBiblePage(
  book: Book,
  safeIdx: number,
  total: number,
  allowSlang: boolean,
  pageSeed: number
): BookPage {
  const bible = book.storyBible!;
  const num = safeIdx + 1;
  const isLastPage = num === total;
  const act = getNarrativeAct(safeIdx, total);

  const episodeLabel = `${act.actTitle} (Sayfa ${num}/${total})`;

  const charA = bible.characters[safeIdx % bible.characters.length];
  const charB = bible.characters[(safeIdx + 1) % bible.characters.length];
  const charC = bible.characters[(safeIdx + 2) % bible.characters.length];
  const charD = bible.characters[(safeIdx + 3) % bible.characters.length];
  const moment = bible.iconicMoments[safeIdx % bible.iconicMoments.length];
  const themeA = bible.keyThemes[safeIdx % bible.keyThemes.length];
  const themeB = bible.keyThemes[(safeIdx + 1) % bible.keyThemes.length];

  const timeDetail = pickUnique(TIME_SETTINGS, pageSeed, 1);
  const propDetail = pickUnique(SETTING_OBJECTS, pageSeed, 2);
  const sensory = pickUnique(SENSORY_DETAILS, pageSeed, 3);
  const eventLine = pickUnique(PLOT_EVENTS, pageSeed, 4);
  const speechLine = pickUnique(INNER_DIALOGUES, pageSeed, 5);
  const bridge = pickUnique(DIALOGUE_BRIDGES, pageSeed, 6);
  const reflection = pickUnique(REFLECTIONS, pageSeed, 7);
  const nextHook = pickUnique(NEXT_PAGE_HOOKS, pageSeed, 8);
  const epigraph = pickUnique(CHAPTER_EPIGRAPHS, pageSeed, 9);
  const psycheLayer = pickUnique(PSYCHE_LAYERS, pageSeed, 11);
  const atmosphereExtra = pickUnique(ATMOSPHERE_EXPANDERS, pageSeed, 12);
  const slangLine =
    allowSlang && book.hasTurkishSlang
      ? `\n\n${pickUnique(SLANG_COLORINGS, pageSeed, 10)}`
      : '';

  const mediaLabel = 'Sinema & Kitap Roman Uyarlaması';

  const introParagraph =
    num === 1
      ? `${epigraph}\n\n${mediaLabel}: ${book.title}\n✍️ Yaratıcı / Yönetmen / Yazar: ${book.author} • 📍 Mekân: ${bible.setting}\n👥 Başlıca Karakterler: ${bible.characters.join(', ')}\n\n${book.synopsis} İlk sahneden itibaren okur; yalnızca olayları değil, karakterlerin iç dünyasındaki umutları, kırgınlıkları ve söylenmemiş sözleri de yakından takip eder.`
      : `${epigraph}\n\n${book.title} — ${episodeLabel}\n${timeDetail}, ${bible.setting} atmosferinde yeni bir sahne açılırken ${propDetail}. ${charA}, hem kendi geçmişini hem de ${charB} ile arasındaki görünmez bağı tartıyordu. ${sensory}`;

  const paragraphs = [
    introParagraph,
    `${num}. bölümün odağında "${moment}" sahnesinin bıraktığı taze etki vardı. ${eventLine}; ${charA} ile ${charB} yan yana geldiklerinde odadaki hava bir anda değişti. ${charB}, elindeki bilgiyi saklamaktan vazgeçerek konuştu: ${speechLine} ${charA}, ${charC}’nin kararlı bakışlarını görünce artık geriye dönüş olmadığını anladı.`,
    `${atmosphereExtra} Bütün bu koşullar altında ${bible.centralConflict} Eserin temelini oluşturan bu çatışma, ${num}. kısımda karakterlerin vicdanında yankılanan kişisel bir sınava dönüştü.`,
    `${charC} olayların perde arkasındaki dengeleri kollarken, ${bridge} Sahneye ${themeA.toLowerCase()} ile ${themeB.toLowerCase()} duyguları aynı anda hâkim oldu ve ${charD} cephesinden gelen yeni haber tüm dengeleri yeniden tarttı.`,
    `${act.stageDesc} Sahnenin ilerleyen dakikalarında ${charB} beklenmedik bir adım atarak dengeleri değiştirdi: "İnsan sevdiğini korumak isterken bazen en büyük sınavı yine kalbinde verir, ${charA}." ${psycheLayer}${slangLine}`,
    `Bölümün sonuna yaklaşırken ${charC} ile ${charA}, önlerindeki yeni yol ayrımını konuşmak üzere ${bible.setting} kenarında kısa bir değerlendirme yaptı. ${reflection} O ana kadar önemsiz sanılan ayrıntılar tek bir anlam zincirinde birleşmeye başladı.`,
    isLastPage
      ? `Uzun, duygu yüklü ve hafızalara kazınan bu yolculuk finaline ulaştığında; ${bible.characters.join(', ')} karakterlerinin yaşadığı her acı, her sevinç ve her yüzleşme zamana direnen unutulmaz bir hikâyeye dönüştü. [Tam Metin Sonu — ${book.title} (${total}/${total})]`
      : `${num}. bölüm tamamlanırken ${charA} ve ${charB} için yeni bir dönemeç başlıyordu. ${nextHook}`
  ];

  return {
    title: `${book.title} — ${episodeLabel}`,
    chapterLabel: episodeLabel,
    footnotes: [
      {
        id: 1,
        term: charA,
        note: `${book.tvSeriesInfo?.seriesName || book.title} hikâyesinin ${num}. bölüm merkez karakteri. Ana tema: ${themeA}.`
      },
      {
        id: 2,
        term: moment,
        note: `Bölüm ${num} odağındaki sahne (${book.author} • ${bible.setting}).`
      }
    ],
    content: paragraphs.join('\n\n')
  };
}

export function getBookPage(book: Book, pageIndex: number, allowSlang: boolean): BookPage {
  if (book.importedPages && book.importedPages.length > 0) {
    const idx = Math.max(0, Math.min(book.importedPages.length - 1, pageIndex));
    return book.importedPages[idx];
  }

  const safeIdx = Math.max(0, Math.min(book.pageCount - 1, pageIndex));
  const num = safeIdx + 1;
  const total = book.pageCount;
  const isLastPage = num === total;
  const act = getNarrativeAct(safeIdx, total);
  const pageSeed = hashSeed(`${book.id}::${book.title}::${book.subGenre}::page::${safeIdx}`);
  const rand = mulberry32(pageSeed);

  if (book.storyBible) {
    return buildStoryBiblePage(book, safeIdx, total, allowSlang, pageSeed);
  }

  const timeDetail = pickUnique(TIME_SETTINGS, pageSeed, 1);
  const propDetail = pickUnique(SETTING_OBJECTS, pageSeed, 2);
  const sensory = pickUnique(SENSORY_DETAILS, pageSeed, 3);
  const eventLine = pickUnique(PLOT_EVENTS, pageSeed, 4);
  const speechLine = pickUnique(INNER_DIALOGUES, pageSeed, 5);
  const bridge = pickUnique(DIALOGUE_BRIDGES, pageSeed, 6);
  const reflection = pickUnique(REFLECTIONS, pageSeed, 7);
  const nextHook = pickUnique(NEXT_PAGE_HOOKS, pageSeed, 8);
  const epigraph = pickUnique(CHAPTER_EPIGRAPHS, pageSeed, 9);
  const psycheLayer = pickUnique(PSYCHE_LAYERS, pageSeed, 11);
  const atmosphereExtra = pickUnique(ATMOSPHERE_EXPANDERS, pageSeed, 12);
  const slangNote =
    allowSlang && book.hasTurkishSlang
      ? `\n\n${pickUnique(SLANG_COLORINGS, pageSeed, 10)}`
      : '';

  if (book.customPages && book.customPages[safeIdx]) {
    const custom = book.customPages[safeIdx];
    const richAddOn = `\n\n${timeDetail}, "${book.title}" anlatısının ${num}. sayfasında ${propDetail}. ${sensory}\n\n${eventLine}. ${bridge}\n\n${reflection} ${act.stageDesc}\n\n${nextHook}`;
    return {
      ...custom,
      content: `${custom.content}${richAddOn}`
    };
  }

  if (book.isAdult18Plus) {
    const sample = pickUnique(ADULT_DIALOGUES, pageSeed, 11);
    const paragraphs = [
      `${epigraph}\n\n${book.title} (${book.author}) — Yetişkin (+18) Baskısı • Sayfa ${num}/${total}`,
      sample,
      `${timeDetail}, odadaki sessizlik keskin bir gerilimle bölündü; ${propDetail}. ${sensory}`,
      `${eventLine}. İhanet ile sadakat arasındaki ince çizgi, söylenen her cümlede yeniden sınanıyordu. ${bridge}`,
      `${speechLine} Karşısındaki kişi cevap vermeden pencereye yürüdü ve karanlık sokakların ardındaki şehre baktı.`,
      `${reflection} ${act.stageDesc} (${book.synopsis})`,
      isLastPage
        ? `[Son Sayfa — "${book.title}" yetişkin (+18) anlatısı tamamlandı.]`
        : `${num}. sayfa kapanırken ${nextHook}`
    ];
    return {
      title: `${act.actTitle} — Sayfa ${num} / ${total}`,
      content: paragraphs.join('\n\n')
    };
  }

  if (book.subGenre === 'Çizgi Roman ve Manga') {
    const paragraphs = [
      `${book.title} — Görsel Hikâye ve Paneller (Sayfa ${num}/${total})`,
      `${timeDetail}, kahramanlarımız şehrin yüksek çatılarında veya kadim geçidin eşiğinde yeni bir kararla karşı karşıya kalır; ${propDetail}. ${sensory}`,
      `Birinci ve ikinci karelerde ${eventLine.toLowerCase()}. Ekibin lideri haritayı açarak rotayı işaretlerken gökyüzündeki işaret yaklaşan hamleyi haber verir.`,
      `Üçüncü karede gölgelerin arasından beklenmedik bir dost çıkar ve şöyle seslenir: ${speechLine} Dördüncü karede ise ${bridge.toLowerCase()}`,
      `${reflection} ${act.stageDesc}`,
      isLastPage
        ? `[Final Sayfası — "${book.title}" çizgi roman panelleri tamamlandı.]`
        : `${nextHook}`
    ];
    return {
      title: `${act.actTitle} — Sayfa ${num} / ${total}`,
      content: paragraphs.join('\n\n'),
      comicPanels: buildComicPanels(book, safeIdx)
    };
  }

  if (book.subGenre === 'Şiir') {
    const imgsA = POEM_IMAGES[(safeIdx + Math.floor(rand() * POEM_IMAGES.length)) % POEM_IMAGES.length];
    const imgsB = POEM_IMAGES[(safeIdx + 3 + Math.floor(rand() * 4)) % POEM_IMAGES.length];
    const c1 = pickUnique(POEM_VERSE_CLOSERS, pageSeed, 2);
    const c2 = pickUnique(POEM_VERSE_CLOSERS, pageSeed, 5);
    const c3 = pickUnique(POEM_VERSE_CLOSERS, pageSeed, 8);
    const c4 = pickUnique(POEM_VERSE_CLOSERS, pageSeed, 11);
    const moodWord = book.moods[safeIdx % book.moods.length] || 'duygusal';

    const stanzas = [
      `📜 ${book.title} — ${num}. Şiir • "${act.actTitle}"\n\nI.\nBir ${imgsA[0]} gibi yanar uzaklarda düşüncem,\n${imgsA[1]} taşır sükûneti akşamın kıyısına.\n${timeDetail},\n${c1}`,
      `II.\nDökülür satırlara ${book.author} imzalı ${moodWord} bir ses,\n${imgsA[2]} eser penceremden içeri usulca.\nBir ${imgsA[3]} üstünde dinlenirken yorgun adımlar,\n${c2}`,
      `III.\n${imgsB[0]} kıpırdar zamanın derin aynasında,\nBir ${imgsB[1]} uzanır dünün kırık yollarına.\nSöylenir kalpten kalbe: ${speechLine}\n${c3}`,
      `IV.\n${imgsB[2]} birikir kâğıdın beyaz sessizliğinde,\n${imgsB[3]} parlar sabırlı yolcunun yönünde.\n${reflection}\n${c4}\n\n— Şiir İnceleme Notu (${num}/${total}): ${sensory}`
    ];
    return {
      title: `${book.title} — ${num}. Şiir (${act.actIndex}. Bölüm)`,
      chapterLabel: `${num}. Şiir`,
      footnotes: [
        {
          id: 1,
          term: 'İmge & Ritim',
          note: `${num}. şiirdeki temel imgeler: ${imgsA[0]}, ${imgsA[1]}, ${imgsB[0]}.`
        }
      ],
      content: stanzas.join('\n\n')
    };
  }

  if (book.subGenre === 'Tiyatro (Oyun)') {
    const paragraphs = [
      `[SAHNE YÖNERGESİ • ${num}. SAHNE: ${timeDetail}, dekorun merkezinde ${propDetail}. ${sensory}]`,
      `BİRİNCİ OYUNCU (pencere kenarından dönerek): "${book.title}" oyununun ${num}. sahnesine kadar geldik. Biraz önce duyduğum şu haber her şeyi değiştiriyor: ${eventLine.toLowerCase()}.`,
      `İKİNCİ OYUNCU (masaya yaklaşır): ${speechLine} ${act.stageDesc}`,
      `ÜÇÜNCÜ OYUNCU (seyirciye dönerek): ${bridge} Her sahnede kendi vicdanımızla biraz daha yakından yüzleşiyoruz.`,
      `BİRİNCİ OYUNCU (kararlılıkla): Öyleyse bu düğümü ertelemeyelim. ${reflection}`,
      `[IŞIKLAR YAVAŞÇA DEĞİŞİR — ${isLastPage ? 'FİNAL VE PERDE KAPANIR' : nextHook.toUpperCase()}]`
    ];
    return {
      title: `${act.actIndex}. Perde — ${num}. Sahne`,
      content: paragraphs.join('\n\n')
    };
  }

  if (book.subGenre === 'Masal ve Fabl' || book.subGenre === 'Çocuk Kitapları') {
    const creatureA = pickUnique(FAIRY_CREATURES, pageSeed, 1);
    const creatureB = pickUnique(FAIRY_CREATURES, pageSeed, 4);
    const place = pickUnique(FAIRY_LOCATIONS, pageSeed, 2);

    const paragraphs = [
      num === 1
        ? `Bir varmış, bir yokmuş; gökyüzünün pamuk bulutlarla süslendiği huzurlu diyarda "${book.title}" masalı başlarmış. ${book.synopsis} ${place}, sevimli kahramanımız meraklı gözlerle yeni günün sürprizlerini beklermiş.`
        : `Masalımızın ${num}. sayfasında, ${timeDetail}, kahramanımız ${place} yürürken rengârenk bir keşfin izini sürmüş.`,
      `${sensory} Tam o sırada karşısına ${creatureA} çıkmış ve gülümseyerek el sallamış. Birlikte taşların üzerinden atlayıp şarkılar söyleyerek ilerlerken, çalılıkların ardında ${propDetail} diye fısıldaşmışlar.`,
      `Az gitmişler, uz gitmişler; dere tepe düz gitmişler ve sonunda ${creatureB} ile karşılaşmışlar. Bilge dostları onlara şöyle demiş: ${speechLine} Küçük kahramanımız bu sözleri duyunca arkadaşlarına daha sıkı sarılmış ve paylaşmanın değerini bir kez daha anlamış.`,
      `Yolculuğun bu kısmında eğlenceli bir sürprizle karşılaşmışlar: ${eventLine.toLowerCase()}. Hep birlikte el ele verip sabırla çalışınca, önlerindeki küçük engeli kahkahalar eşliğinde aşmayı başarmışlar.`,
      `${atmosphereExtra} Öğle güneşi yaprakların arasından çimenlere altın benekler düşürürken, çeşme başında oturup çantalarındaki meyveleri ve taze kuruyemişleri paylaşmışlar. ${bridge} Böylece hem doğayı korumayı hem de birbirini dinlemeyi öğrenmişler.`,
      `${psycheLayer} Küçük dostlarımız gün batımına doğru yürürken, her adımın onlara yeni bir iyilik ve yeni bir cesaret kazandırdığını hissetmişler.`,
      `${reflection} ${act.stageDesc}`,
      isLastPage
        ? 'Ve uzun, sevgi dolu yolculuğun sonunda bütün orman dostları yıldızların altında neşeli bir şenlik kurmuş. Gökten üç elma düşmüş: biri bu güzel masalı okuyana, biri keyifle dinleyene, biri de öğrendiği iyilikleri arkadaşlarıyla paylaşana!'
        : `Yolculuğun ${num}. durağı tatlı bir gülümsemeyle geride kalırken ${nextHook}`
    ];
    return {
      title: `${act.actTitle} — Masal Sayfası ${num} / ${total}`,
      content: paragraphs.join('\n\n')
    };
  }

  const isNonFictionSubGenre =
    book.subGenre === 'Biyografi ve Otobiyografi' ||
    book.subGenre === 'Anı (Hatırat)' ||
    book.subGenre === 'Deneme' ||
    book.subGenre === 'Gezi Yazısı (Seyahatname)' ||
    book.subGenre === 'Tarih ve Araştırma-İnceleme' ||
    book.subGenre === 'Bilim ve Felsefe' ||
    book.subGenre === 'Kişisel Gelişim ve Psikoloji' ||
    book.subGenre === 'Ekonomi ve Girişimcilik' ||
    book.subGenre === 'Sanat, Müzik ve Mimari' ||
    book.subGenre === 'Gastronomi ve Mutfak Kültürü' ||
    book.subGenre === 'Spor, Sağlık ve Yaşam' ||
    book.subGenre === 'Teknoloji ve Yazılım' ||
    book.subGenre === 'Doğa ve Hayvanlar Alemi';

  if (book.mainCategory === 'kurgu-disi' || isNonFictionSubGenre) {
    const themeFocus = pickUnique(NONFICTION_THEMES, pageSeed, 2);
    const caseInsight = pickUnique(NONFICTION_CASES, pageSeed, 5);
    const secondInsight = pickUnique(NONFICTION_CASES, pageSeed, 10);
    const paragraphs = [
      `${epigraph}\n\n${book.title} • ${book.author} (${book.subGenre}) — Bölüm ${num} / ${total}`,
      num === 1
        ? `Giriş ve Çerçeve: ${book.synopsis} Bu eser, ${themeFocus} ekseninde karmaşık konuları sade, belgeli ve hayatın içinden örneklerle sunarak okura sağlam bir düşünce rehberi kazandırmayı amaçlar.`
        : `${num}. Bölüm Odak Noktası (${themeFocus}): ${act.stageDesc} Önceki bölümlerde temelleri atılan kavramlar, bu sayfada ${propDetail.toLowerCase()} imgesini hatırlatan somut bir vaka ile derinleştirilir.`,
      `${book.subGenre} perspektifinden bakıldığında, ${caseInsight.toLowerCase()}. Tarihsel belgeler ile çağdaş gözlemler yan yana konduğunda, insan düşüncesinin zaman içinde nasıl katmanlı ve tutarlı bir birikime dönüştüğü açıkça görülür. ${sensory}`,
      `Araştırma ve Gözlem Notu (Sayfa ${num}): Bilgiyi kalıcı kılan unsur, yalnızca verileri art arda sıralamak değil; neden-sonuç ilişkilerini kurarak günlük hayata ve karar alma süreçlerine aktarabilmektir. ${book.author}, bu kısımda teorik çerçeveyi gerçek yaşam gözlemleriyle destekler ve şu temel ilkeyi vurgular: ${speechLine}`,
      `Yöntemsel Derinleşme: ${secondInsight}. ${psycheLayer} Bu bağlamda okurun kendi çevresindeki örnekleri sorgulaması kalıcı öğrenmeyi güçlendirir.`,
      `Uygulama Perspektifi: Okuyucu, ${num}. bölümde ele alınan ${themeFocus} yaklaşımını kendi günlük düzenine uyarladığında yalnızca bilgi edinmekle kalmaz; olaylara daha geniş bir ufuktan bakma becerisi kazanır. ${bridge}`,
      `${reflection} Okur kendi deneyimleriyle bu sayfadaki ilkeleri karşılaştırdığında soyut kavramların somut çözümlere dönüştüğünü fark edecektir.`,
      isLastPage
        ? `Sonuç Değerlendirmesi (${total}/${total}): "${book.title}" boyunca incelenen bütün ana başlıklar, kanıtlar ve uygulama önerileri bu son sayfayla bütüncül bir çerçeveye kavuşmuştur.`
        : `Bölüm ${num} Çıkarımı: ${nextHook}`
    ];
    return {
      title: `${act.actTitle} — Bölüm ${num} / ${total}`,
      chapterLabel: `Bölüm ${num}`,
      footnotes: [
        {
          id: 1,
          term: themeFocus,
          note: `${book.title} (${num}. sayfa) içerisinde incelenen temel araştırma ekseni.`
        }
      ],
      content: paragraphs.join('\n\n')
    };
  }

  if (book.language === 'en') {
    const enTimes = [
      'As the morning mist lifted over the quiet harbor',
      'Under the amber glow of late afternoon streetlamps',
      'While rain traced silver patterns along the windowpane',
      'At midnight, when distant footsteps echoed down the avenue',
      'Under the pale winter sun of an unhurried Sunday morning',
      'Just before dawn, when the horizon turned pale violet',
      'During the golden hush of early autumn across the courtyard',
      'As evening settled softly over the stone rooftops'
    ];
    const enEvents = [
      'an unexpected letter slipped from between the worn pages of an old diary',
      'a forgotten melody from the radio unlocked a memory everyone thought lost',
      'two old friends finally broke years of careful silence with one honest question',
      'a small brass key on the table pointed directly to the missing clue',
      'a sudden change in the weather forced the travelers to shelter together and talk',
      'the final line of the archive ledger revealed a connection spanning three decades',
      'footsteps on the wooden staircase announced the arrival of an unanticipated witness',
      'fresh ink on an unsigned note hinted that someone else already knew the truth'
    ];
    const enReflections = [
      'Patience and quiet courage often turn scattered fragments into clarity.',
      'True character is revealed not in grand speeches, but in steady, compassionate choices.',
      'Even the oldest mysteries yield when examined with empathy and honest curiosity.',
      'Sometimes leaving behind an old fear is the only way to recognize a new beginning.',
      'Every journey reshapes the traveler long before the final destination appears.',
      'Words spoken calmly in a tense room carry more weight than a storm of accusations.'
    ];
    const enAtmosphere = [
      'A gentle breeze carried the scent of cedar and salt water across the open terrace, stirring the curtains while distant city bells marked the passing hour.',
      'Warm lamplight pooled across stacks of annotated notebooks and maps, casting long, quiet shadows that seemed to hold decades of unspoken history.',
      'Sunlight slanted through tall arched windows onto polished floorboards, illuminating dust motes drifting calmly in the stillness between sentences.',
      'Heavy rain drummed a steady rhythm along the slate roof outside, turning the parlor into an isolated island of reflection and quiet candor.'
    ];
    const enDialoguesExtra = [
      'Both travelers sat in thoughtful silence for a full minute, weighing how far they had come since the opening chapters of their journey.',
      'Every memory of earlier choices resurfaced with newfound clarity, revealing connections that had escaped even the most observant bystander.',
      'Far below the balcony, lanterns flickered along the quiet quay as evening settled over old stone bridges and narrow winding lanes.',
      'With steady determination, the protagonist underlined a single phrase in the ledger—knowing full well that tomorrow’s chapter would test every conviction.'
    ];
    const enLiteraryDepth = [
      'Outside, the shifting weather mirrored the quiet uncertainty inside the room: mist gathered along the distant rooftops while streetcars clattered softly down wet cobblestones, carrying ordinary commuters unaware of how dramatically one conversation was reshaping three intertwined lives.',
      'For years, everyone involved had relied on polite half-truths to keep old wounds covered, yet page after page proved how fragile comfortable illusions really are when confronted with honest memory and patient scrutiny.',
      'Each chapter of the chronicle gathered subtle threads—a torn ticket stub, an unposted postcard, a hurried signature on the back of a receipt—and wove them together into a portrait of resilience that spoke directly to any thoughtful reader.',
      'Neither fear nor pride could alter what had already been set in motion; only clear-eyed empathy and the willingness to listen without judgment could bridge the distance between estranged hearts.'
    ];
    const enSensoryScenes = [
      'A silver pocket watch ticked steadily beside an open brass compass, while fresh coffee steamed near stacks of correspondence tied with faded ribbon and stamped from three distant ports.',
      'Shadows lengthened across the oak floor as evening deepened into indigo; somewhere in the courtyard below, a violin practiced a slow, familiar phrasing before fading into calm night air.',
      'Crisp autumn air drifted past linen curtains, bringing faint notes of woodsmoke and pine resin that stirred vivid recollections of summers spent along the rocky northern coast.',
      'Through tall leaded panes, amber harbor beacons blinked in measured intervals across dark water, guiding returning vessels safely past the breakwater just as truth steadied every trembling step indoors.'
    ];
    const tEn = pickUnique(enTimes, pageSeed, 1);
    const eEn = pickUnique(enEvents, pageSeed, 2);
    const rEn = pickUnique(enReflections, pageSeed, 3);
    const rEn2 = pickUnique(enReflections, pageSeed, 7);
    const atmEn = pickUnique(enAtmosphere, pageSeed, 4);
    const dlgEn = pickUnique(enDialoguesExtra, pageSeed, 9);
    const depthEn = pickUnique(enLiteraryDepth, pageSeed, 13);
    const senseEn = pickUnique(enSensoryScenes, pageSeed, 14);

    const paragraphs = [
      `${book.title} by ${book.author} — Chapter ${num} of ${total}`,
      num === 1
        ? `${book.synopsis} From the opening lines, the reader enters a richly textured world where quiet choices carry lasting weight.`
        : `Chapter ${num}: ${tEn}, the narrative takes an unexpected turn as ${eEn}.`,
      atmEn,
      senseEn,
      `Inside the quiet room, small details carried profound meaning. Every gesture felt deliberate, echoing conversations from earlier pages while opening new questions about loyalty, memory, and timing. ${rEn}`,
      `"We cannot rewrite yesterday," one voice murmured steadily toward the window, "yet the step we take on page ${num} still belongs entirely to us." The stillness that followed held both resolve and quiet anticipation. ${dlgEn}`,
      depthEn,
      `Across the wider backdrop of ${book.subGenre}, tension and reflection balanced in measured rhythm. What seemed at first like a minor coincidence gradually revealed itself as an essential link in the entire story. ${rEn2}`,
      `Turning toward the broader horizon of "${book.title}", each character now faced a quiet crossroads between past expectations and honest conviction. The smallest promise made earlier in the story began to ripple through every conversation on page ${num}.`,
      isLastPage
        ? `[The End — Thank you for reading "${book.title}" with Kitabım Burada.]`
        : `As chapter ${num} draws to a close, new footsteps and unanswered questions await beyond page ${num + 1}.`
    ];
    return {
      title: `Chapter ${num} of ${total} • ${book.title}`,
      content: paragraphs.join('\n\n')
    };
  }

  // General Turkish Fiction (Roman, Öykü, Gençlik, vb.) — every page fully unique & full length!
  const paragraphs = [
    num === 1
      ? `${epigraph}\n\n${book.title} — ${book.author}\n\n${book.synopsis} İlk satırlarla birlikte okur, kelimelerin ördüğü canlı dünyanın içine adım atar ve karakterlerin nefesini hemen yanı başında hissetmeye başlar.`
      : `${epigraph}\n\n${book.title} — ${num}. Sayfa\n${timeDetail}, olayların akışı yepyeni bir yön kazanıyor ve ${propDetail}.`,
    `${sensory} Bu bölüm boyunca ${book.moods.join(', ')} atmosferi adım adım yoğunlaşır. Hikâyenin ${num}. adımında ${eventLine.toLowerCase()}.`,
    `${atmosphereExtra}`,
    `Odadaki sessizliği bozan ilk cümle beklenmedik bir netlik taşıyordu: ${speechLine} Kahramanımız bir yandan geçmişin izlerini çözmeye çalışırken, diğer yandan karşısına çıkan yeni seçimlerin sorumluluğunu omuzlarında hissediyordu.`,
    `${bridge} Daha önce önemsiz sanılan küçük bir ayrıntı, ${num}. sayfada hikâyenin bütün gidişatını aydınlatan kilit bir parçaya dönüştü. Karakterler artık yalnızca dış olaylarla değil, kendi iç dünyalarındaki şüphe ve umutlarla da yüzleşiyordu.`,
    `${psycheLayer}`,
    `${act.stageDesc} ${reflection}${slangNote}`,
    isLastPage
      ? `[Kitabın Son Sayfası — "${book.title}" (${total}/${total}) eserinin tam okuma ve sesli dinleme yolculuğu başarıyla tamamlandı.]`
      : `Sayfa ${num}/${total} geride kalırken: ${nextHook}`
  ];

  return {
    title: `${act.actTitle} — Sayfa ${num} / ${total}`,
    chapterLabel: act.actTitle,
    footnotes: [
      {
        id: 1,
        term: book.subGenre,
        note: `"${book.title}" eserinin ${num}. sayfasındaki anlatı tonu: ${book.moods.join(', ')}.`
      },
      {
        id: 2,
        term: book.author,
        note: `${book.author} imzalı eserin ${act.actIndex}. perde dönüm noktası.`
      }
    ],
    content: paragraphs.join('\n\n')
  };
}

export function getBookPages(book: Book, allowSlang: boolean): BookPage[] {
  const pages: BookPage[] = [];
  for (let i = 0; i < book.pageCount; i++) {
    pages.push(getBookPage(book, i, allowSlang));
  }
  return pages;
}
