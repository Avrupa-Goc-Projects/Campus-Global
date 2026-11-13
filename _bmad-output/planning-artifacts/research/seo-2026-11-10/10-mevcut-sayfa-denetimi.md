# Mevcut sayfa denetimi: anahtar kelime havuzu ile sayfa eşlemesi

Tarih: 10 Kasım 2026. Salt okunur denetim; `src/` altında hiçbir dosya değiştirilmedi. Makine okunur çıktı: `data/page-keyword-map.json` (sayfa başına birincil, ikincil, boşluklar; ayrıca sayfası olmayan kümeler).

Etiketler: **[V]** = Semrush verisinde doğrudan gördüğüm (hacim, KD, rakip sıralaması ve URL). **[Ç]** = benim çıkarımım (sorgunun hangi sayfaya ait olduğu, birincil seçimi, EV ağırlıkları, rota ve başlık önerileri). Çıkarımlar kesin gerçek değildir.

## 1. Özet

| Ölçü | Değer |
|---|---|
| Denetlenen sayfa (src/content/pages, 2 fixture hariç) | 310 |
| SEO kapsamındaki sayfa (yasal metinler, teşekkür, iletişim, hakkımızda, nasıl çalışıyoruz, ücretsiz danışmanlık, 3 referans sayfası, ofis kökü hariç) | 299 |
| En az bir boşluğu olan sayfa | 195 (65%) |
| "Sert" boşluğu olan sayfa (birincil sorgu title/H1/description eksik, yıl etiketi, çakışma, headTerm sapması) | 104 |
| Havuzdan birincil sorgusu bulunabilen sayfa | 194 / 299 |
| Production'da yayınlanmayan sayfa (dataGaps ya da noindex) | 75 (düzeltmeler yayın öncesi serbestçe uygulanabilir) |
| Havuz: toplam kelime / hacim [V] | 25.763 / 12.328.430 |
| Havuz: bir eğitim sayfasının dürüstçe yanıtlayabileceği kelime [Ç] | 5.111 kelime, 1.315.130 hacim |
| Bunlardan hacmi >= 100 olanlar | 1.755 kelime, 1.188.580 hacim |
|   - mevcut bir sayfayla birebir örtüşen [Ç] | 680 kelime, 472.680 hacim |
|   - mevcut sayfa var ama alt konu başlığı/SSS yok [Ç] | 108 kelime, 51.850 hacim |
|   - hiçbir sayfanın karşılamadığı (yeni sayfa önerisi) [Ç] | **967 kelime, 664.050 hacim** (yıl/yazım varyantları teke indirilince 504.070) |
| Yeni sayfa kümesi sayısı | 346 |

Hacim toplamları aynı arama niyetinin yıl ve yazım varyantlarını ayrı kelime olarak sayar (ör. "malta dil okulu fiyatları 2021/2023/2024"). Bu yüzden sıralamada ham toplam değil, varyantları teke indiren "etkin hacim" ve buna dayanan EV kullanıldı.

### Öne çıkan bulgular (hesaplanan sayılarla)

1. **"{ülke} ingilizce" kalıbı:** 14 ülke dil okulu sayfasının title'ında havuzdaki birincil sorgu yok; bu sorgular toplam 26.830 hacim [V]. Sayfalar "{Ülke}'da dil okulu" diye adlandırılmış, "İngilizce" kelimesi title'da geçmiyor. Ancak bu sorguların niyeti karışık: rakiplerin sıraladığı URL'lerin türleri (kelime-rakip çifti sayısı) dil okulu sayfası: 30, üniversite/hazırlık sayfası: 17, diğer (blog, ülke rehberi): 9 [V]. Yani niyet yalnızca dil okulu değil; İngilizce programlı üniversite ve hazırlık araması da var [Ç]. Başlığa "İngilizce" eklemek yine de ucuz bir deneme; EV'yi yarıya indirdim. Örnekler: hollanda ingilizce (4400), isviçre ingilizce (4400), fransa ingilizce (2900), ispanya ingilizce (2400), macaristan ingilizce (2400), almanya ingilizce (1900).
2. **Ofis sayfaları:** 6 ofis sayfasının title'ında "yurtdışı eğitim danışmanlığı" kalıbı yok (title: "İstanbul ofisi: ücretsiz ön görüşme" biçiminde). Havuzda "{şehir} yurtdışı eğitim danışmanlığı" sorguları var ama tek tek 90-320 hacim [V].
3. **Yıl etiketi:** 14 fiyat sayfasından 12 tanesinin title/H1/description alanında 2026 ya da sonrası yok; bunların 4 tanesinde havuz yıl etiketli varyant gösteriyor (örn. Malta birincil sorgusunun yıl varyantları toplam 3.460 hacim [V]). Kapsam içi kelimelerde (eğitim sayfasının yanıtlayabileceği) yıl dağılımı, kelime sayısı / hacim: 2021: 24 / 26.710, 2022: 41 / 43.990, 2023: 32 / 51.680, 2024: 18 / 21.350, 2025: 9 / 14.820, 2026: 8 / 8.450, 2027: 1 / 30 [V]. Tüm havuzda 2026 etiketli 72 kelime (210.000 hacim) var, ama bunun yalnızca yaklaşık %4'i kapsam içi (kapsam dışı kalan 2026 etiketli hacmin %89'sı pasaport ve ALES sorguları). Yani kapsam içi yıl etiketli talebin büyük bölümü 2021-2024 etiketli eski sorgularda; 2026 ve 2027 etiketli kapsam içi sorgular henüz küçük. Sentez raporunda 2021-2024 etiketli rakip sayfaların hâlâ sıralandığı yazılı; yıl etiketi bir fırsat olabilir [Ç].
4. **Sınav alt sayfaları:** Sınav sayfaları ana sorgularla birebir eşleşiyor (eşleşen kelime sayısı: IELTS 107, SAT 21, TOEFL 68). Ama ücret/tarih/puan/örnek soru alt sorgularının sayfası yok: 28 yeni alt sayfa kümesi, toplam 85.710 ham hacim [Ç].
5. **Hikaye/yaşam sorguları havuzda küçük:** "{ülke}de yaşam", "nasıl bir ülke", "öğrenci olmak" kalıbındaki 115 kelimenin (hacim >= 10) toplamı 11.140; hacmi >= 100 olanlar 34 kelime, 8.110 hacim. En büyüğü: kanada nasıl bir ülke (590), ispanya nasıl bir ülke (590), isviçre de yaşam (590), avustralyada yaşam (480) [V]. "Öğrenci deneyimi" kalıbı havuzda neredeyse yok; rakipler bu niyette sıralanmıyor ya da Semrush dışa aktarımının 10K sınırında kesilmiş olabilir [Ç].
6. **Asgari ücret kümeleri hacmin büyük bölümünü şişiriyor ama niyet zayıf:** 22 ülke için "{ülke} asgari ücret {yıl}" kümesi var, ham toplam 181.450; niyeti göçmen/iş piyasası olduğu için EV ağırlığını 0,15 yaptım [Ç]. Yaşam maliyeti sayfalarının yan konusu olarak ele alınabilir.
7. **İçerik derinliği:** SEO kapsamındaki sayfalarda (gövde + bölüm metinleri) medyan 854 kelime, 25. yüzdelik 583, 75. yüzdelik 1130; 400 kelimenin altında 27 sayfa var [V, kendi sayımım].

## 2. En değerli 30 düzeltme (mevcut sayfalar)

Sıralama: düzeltme EV = sum(hacim x (1 - KD/100)) x boşluk ağırlığı (title 1,0; H1 0,5; description 0,3; yıl 0,6; ikincil başlık 0,5; çakışma 0,5; headTerm sapması 0,4) [Ç]. Hacim ve KD [V]. "Önizleme" = sayfa production'da yayınlanmıyor (dataGaps/noindex).

| # | Sayfa | Birincil sorgu (hacim, KD; en iyi rakip) [V] | Yapılacak [Ç] | EV |
|---|---|---|---|---|
| 1 | `/rehber/yurtdisi-universite-burslari/` | ylsy (12100, KD 21; endlessabroad.com.tr #10) | 'ylsy' (12100/ay, KD 21) şu alanlarda yok: title, H1, description. Title şu an: "Yurtdışı bursları: kurumlar ve başvuru".<br>Title ve H1'e yıl etiketi ekle (2026, ocaktan itibaren 2027). Havuzdaki yıl varyantları [V]: ylsy: 2021=8100, 2023=3600; ylsy başvuru: 2021=1470, 2022=580, 2026=2400.<br>Başlık/SSS ekle: [H2] Jean monnet bursu: başvuru ve son tarihler (3600); [H2] Ylsy başvuru: başvuru ve son tarihler (2900); [H2] Ylsy bursu: başvuru ve son tarihler (1600)<br>headTerm 'yurtdışı bursları' havuzda 320 hacim; havuz birincili 'ylsy' 12100 hacim. Birincil olarak yeniden değerlendir. | 32.253 |
| 2 | `/universite/mavi-diploma-faq/` | mavi diploma veren üniversiteler (4400, KD 15; icesturkey.com #5) | 'mavi diploma veren üniversiteler' (4400/ay, KD 15) şu alanlarda yok: title, H1, description. Title şu an: "Mavi diploma ve IB sık sorulanlar".<br>Title ve H1'e yıl etiketi ekle (2026, ocaktan itibaren 2027). Havuzdaki yıl varyantları [V]: mavi diploma veren üniversiteler: 2018=260, 2021=390, 2022=390, 2023=1000, 2024=1000.<br>Başlık/SSS ekle: [H2] Hangi bölümlerde mavi diploma var? (590) / Gövdede geçir: 'mavi diploması olan üniversiteler' (260), 'mavi diplomalı üniversiteler' (170) | 9.611 |
| 3 | `/sinavlar/gre/` | gre test (6600, KD 41; icesturkey.com #3) | 'gre test' (6600/ay, KD 41) şu alanlarda yok: title, H1. Title şu an: "GRE sınav rehberi: Quant, Verbal, AWA".<br>Başlık/SSS ekle: [H2] Gre exam: kısa rehber (6600) / Gövdede geçir: 'gre general' (110), 'gre general test' (110)<br>headTerm 'gre sınavı' havuzda 320 hacim; havuz birincili 'gre test' 6600 hacim. Birincil olarak yeniden değerlendir. | 8.707 |
| 4 | `/rehber/yok-denkligi/` | yök denkliği olan üniversiteler (320, KD 30; academix.com.tr #1) | 'yök denkliği olan üniversiteler' (320/ay, KD 30) şu alanlarda yok: title, H1, description. Title şu an: "YÖK denkliği ve yurtdışı diploma tanıma".<br>Başlık/SSS ekle: [H2] Denklik belgesi nedir? (12100); [H2] Denklik belgesi nasıl alınır? (1900) / Gövdede geçir: 'st clements university yök denkliği' (170) | 5.518 |
| 5 | `/sinavlar/toefl/` | toefl (18100, KD 39; global-yurtdisiegitim.com #5) | Başlık/SSS ekle: [H2] Toefl sınavı: kısa rehber (6600); [H2] Ets toefl: kısa rehber (2400); [H2] Toefl kaç üzerinden? (480) | 3.915 |
| 6 | `/sinavlar/` | - | Başlık/SSS ekle: [H2] İngilizce sınavı: kısa rehber (2900); [H2] Yabancı dil sınavı: kısa rehber (2400); [H2] Dil sınavı: kısa rehber (1300) | 3.495 |
| 7 | `/universite/italya/bolumler/` | italya daki üniversiteler ve bölümleri (1300, KD 10; elt.com.tr #1) | 'italya daki üniversiteler ve bölümleri' (1300/ay, KD 10) şu alanlarda yok: title, H1, description. Title şu an: "İtalya lisans bölümleri: alan ve sınav".<br>Gövdede geçir: 'italya üniversiteleri bölümleri' (50), 'italya da okunacak bölümler' (40)<br>headTerm 'italya lisans bölümleri' havuzda yok; havuz birincili 'italya daki üniversiteler ve bölümleri' 1300 hacim. Birincil olarak yeniden değerlendir.<br>Çakışma: close_score_competition -> /universite/italya/roma/ (sapienza university of rome bölümleri); close_score_competition -> /universite/italya/milano/ (bocconi üniversitesi bölümleri). Tek niyet seç: biri hub, diğeri alt konu; ya da birleştir. | 3.201 |
| 8 | `/rehber/` | yurtdışı eğitim (1600, KD 67; icesturkey.com #1) | 'yurtdışı eğitim' (1600/ay, KD 67) şu alanlarda yok: title, H1, description. Title şu an: "Yurtdışında okumak rehberi: adım adım".<br>Başlık/SSS ekle: [H2] Abroad: kısa rehber (880); [H2] Yurtdışında okumak için gerekenler: kısa rehber (720); [H2] Yurt dışında okumak: kısa rehber (590)<br>headTerm 'yurtdışında okumak rehberi' havuzda yok; havuz birincili 'yurtdışı eğitim' 1600 hacim. Birincil olarak yeniden değerlendir. | 2.439 |
| 9 | `/universite/italya/milano/` | milano üniversitesi (1000, KD 25; elt.com.tr #1) | 'milano üniversitesi' (1000/ay, KD 25) şu alanlarda yok: title, H1, description. Title şu an: "Politecnico di Milano bölümleri ve Milano".<br>Başlık/SSS ekle: [H2] Milano politeknik üniversitesi: kısa rehber (590) / Gövdede geçir: 'milano teknik üniversitesi' (170), 'milano üniversitesi bölümleri' (90)<br>headTerm 'politecnico di milano bölümleri' havuzda 210 hacim; havuz birincili 'milano üniversitesi' 1000 hacim. Birincil olarak yeniden değerlendir.<br>Çakışma: close_score_competition -> /universite/italya/bolumler/ (bocconi üniversitesi bölümleri). Tek niyet seç: biri hub, diğeri alt konu; ya da birleştir. | 2.419 |
| 10 | `/lise/ingiltere/` | ingiltere lise eğitimi (1600, KD 13; global-yurtdisiegitim.com #1) | 'ingiltere lise eğitimi' (1600/ay, KD 13) şu alanlarda yok: title, H1. Title şu an: "İngiltere’de lise: A-Level, IB ve boarding".<br>Gövdede geçir: 'oxford lisesi' (110), 'ingiltere de lise okumak' (70), 'ingiltere de lise okumak için gerekenler' (70) | 2.278 |
| 11 | `/dil-okullari/hollanda/` (önizleme) | hollanda ingilizce (4400, KD 31; elt.com.tr #13) | 'hollanda ingilizce' (4400/ay, KD 31) şu alanlarda yok: title. Title şu an: "Hollanda’da dil okulu: şehir ve kurs".<br>Not: '{ülke} ingilizce' sorgusunun niyeti karışık (rakip URL'leri dil okulu, İngilizce programlı üniversite ve hazırlık sayfaları karışık); bu yüzden EV'si yarıya indirildi [Ç].<br>Gövdede geçir: 'hollanda dil kursu' (110), 'hollanda da dil eğitimi' (30), 'hollanda da ingilizce dil eğitimi' (30)<br>headTerm 'hollanda dil okulu' havuzda 260 hacim; havuz birincili 'hollanda ingilizce' 4400 hacim. Birincil olarak yeniden değerlendir. | 2.225 |
| 12 | `/dil-okullari/fransa/` | fransa ingilizce (2900, KD 34; elt.com.tr #7) | 'fransa ingilizce' (2900/ay, KD 34) şu alanlarda yok: title, H1, description. Title şu an: "Fransa’da dil okulu: şehir, kurs, konaklama".<br>Not: '{ülke} ingilizce' sorgusunun niyeti karışık (rakip URL'leri dil okulu, İngilizce programlı üniversite ve hazırlık sayfaları karışık); bu yüzden EV'si yarıya indirildi [Ç].<br>Gövdede geçir: 'fransa milleti ingilizce' (110), 'fransızca dil okulu' (70), 'fransa nın milleti ingilizce' (30)<br>headTerm 'fransa dil okulu' havuzda 210 hacim; havuz birincili 'fransa ingilizce' 2900 hacim. Birincil olarak yeniden değerlendir. | 2.191 |
| 13 | `/dil-okullari/isvicre/` (önizleme) | isviçre ingilizce (4400, KD 30; academix.com.tr #20) | 'isviçre ingilizce' (4400/ay, KD 30) şu alanlarda yok: title. Title şu an: "İsviçre’de dil okulu: Zürih ve Cenevre".<br>Not: '{ülke} ingilizce' sorgusunun niyeti karışık (rakip URL'leri dil okulu, İngilizce programlı üniversite ve hazırlık sayfaları karışık); bu yüzden EV'si yarıya indirildi [Ç].<br>headTerm 'isviçre dil okulu' havuzda 170 hacim; havuz birincili 'isviçre ingilizce' 4400 hacim. Birincil olarak yeniden değerlendir. | 2.156 |
| 14 | `/dil-okullari/ispanya/` | ispanya ingilizce (2400, KD 34; global-yurtdisiegitim.com #3) | 'ispanya ingilizce' (2400/ay, KD 34) şu alanlarda yok: title, H1, description. Title şu an: "İspanya’da dil okulu: şehir, kurs, konaklama".<br>Not: '{ülke} ingilizce' sorgusunun niyeti karışık (rakip URL'leri dil okulu, İngilizce programlı üniversite ve hazırlık sayfaları karışık); bu yüzden EV'si yarıya indirildi [Ç].<br>Gövdede geçir: 'ispanya dil kursu' (50), 'ispanyolca kursu ispanya' (30), 'ispanya nın milleti ingilizce' (30)<br>headTerm 'ispanya dil okulu' havuzda 480 hacim; havuz birincili 'ispanya ingilizce' 2400 hacim. Birincil olarak yeniden değerlendir. | 1.799 |
| 15 | `/universite/` | yurtdışı üniversite (1600, KD 29; academix.com.tr #1) | Başlık/SSS ekle: [H2] Yurtdışında üniversite okumak: kısa rehber (1300); [H2] Yurt dışında üniversite okumak: kısa rehber (720); [H2] Yurt dışı üniversite sınavları: kısa rehber (480) | 1.728 |
| 16 | `/dil-okullari/` | dil okulu (3600, KD 63; elt.com.tr #1) | Başlık/SSS ekle: [H2] İngilizce dil okulu: kısa rehber (880); [H2] Yurtdışı dil eğitimi: kısa rehber (480); [H2] Yurt dışı dil okulları: kısa rehber (390)<br>Çakışma: close_score_competition -> /dil-okullari/kurslar/ (dil okulu). Tek niyet seç: biri hub, diğeri alt konu; ya da birleştir. | 1.722 |
| 17 | `/dil-okullari/almanya/` | almanya ingilizce (1900, KD 21; icesturkey.com #3) | 'almanya ingilizce' (1900/ay, KD 21) şu alanlarda yok: title, H1, description. Title şu an: "Almanya dil okulu: Almanca kurs planı".<br>Not: '{ülke} ingilizce' sorgusunun niyeti karışık (rakip URL'leri dil okulu, İngilizce programlı üniversite ve hazırlık sayfaları karışık); bu yüzden EV'si yarıya indirildi [Ç].<br>Gövdede geçir: 'almanca dil okulu' (260), 'almanya daki dil okulları' (140), 'almanyada dil okuluna gidip çalışmak' (110) | 1.557 |
| 18 | `/dil-okullari/fiyatlar/` (önizleme) | yurtdışı dil okulu fiyatları (1300, KD 47; academix.com.tr #1) | 'yurtdışı dil okulu fiyatları' (1300/ay, KD 47) şu alanlarda yok: title, H1, description. Title şu an: "Dil okulu fiyatları: ülkeye göre kalem kalem".<br>Başlık/SSS ekle: [H2] Yurtdışı dil eğitimi fiyatları: güncel fiyatlar ve neye dahil (320) / Gövdede geçir: '3 aylık yurtdışı dil eğitimi fiyatları' (210), 'filipinler dil okulu fiyatları' (140) | 1.554 |
| 19 | `/universite/lisans-tamamlama-avrupa/` | yurtdışında lisans tamamlama (880, KD 12; elt.com.tr #1) | 'yurtdışında lisans tamamlama' (880/ay, KD 12) şu alanlarda yok: title, H1, description. Title şu an: "Avrupa’da lisans tamamlama: kredi transferi". | 1.393 |
| 20 | `/dil-okullari/macaristan/` (önizleme) | macaristan ingilizce (2400, KD 18; elt.com.tr #3) | 'macaristan ingilizce' (2400/ay, KD 18) şu alanlarda yok: title. Title şu an: "Macaristan’da dil okulu: Budapeşte".<br>Not: '{ülke} ingilizce' sorgusunun niyeti karışık (rakip URL'leri dil okulu, İngilizce programlı üniversite ve hazırlık sayfaları karışık); bu yüzden EV'si yarıya indirildi [Ç].<br>headTerm 'macaristan dil okulu' havuzda yok; havuz birincili 'macaristan ingilizce' 2400 hacim. Birincil olarak yeniden değerlendir. | 1.377 |
| 21 | `/work-and-travel/basvuru-takvimi/` | work and travel tarihleri (590, KD 8; elt.com.tr #2) | 'work and travel tarihleri' (590/ay, KD 8) şu alanlarda yok: title, H1, description. Title şu an: "Work & Travel başvuru takvimi".<br>Başlık/SSS ekle: [SSS] Work and travel ne zaman gidilir? (110) / Gövdede geçir: 'work and travel başvuru tarihleri' (110), 'work and travel son başvuru tarihi' (30)<br>headTerm 'work and travel başvuru takvimi' havuzda yok; havuz birincili 'work and travel tarihleri' 590 hacim. Birincil olarak yeniden değerlendir. | 1.370 |
| 22 | `/sinavlar/ielts/` | ielts (22200, KD 56; global-yurtdisiegitim.com #2) | Başlık/SSS ekle: [H2] İelts kaç yıl geçerli? (720); [H2] İelts kaç üzerinden? (720); [H2] İelts geçerlilik süresi: kısa rehber (590) | 1.348 |
| 23 | `/work-and-travel/fiyatlar/` (önizleme) | work and travel fiyatları (1900, KD 9; elt.com.tr #1) | 'work and travel fiyatları' (1900/ay, KD 9) şu alanlarda yok: description. Title şu an: "Work & Travel fiyatları: bütçe kalemleri".<br>Başlık/SSS ekle: [H2] Work and travel ücretleri: güncel fiyatlar ve neye dahil (1000); [SSS] Work and travel kaç tl? (210); [SSS] Work and travel ne kadar? (210) | 1.338 |
| 24 | `/work-and-travel/j1-vizesi/` | j1 vizesi nedir (590, KD 14; elt.com.tr #1) | 'j1 vizesi nedir' (590/ay, KD 14) şu alanlarda yok: title, H1, description. Title şu an: "J-1 vizesi: DS-2019, SEVIS ve vize adımları".<br>Başlık/SSS ekle: [H2] J1: kısa rehber (590) / Gövdede geçir: 'amerika j1 vizesi' (170), 'j1 2 yıl kuralı' (30) | 1.257 |
| 25 | `/dil-okullari/italya/` | italya ingilizce (1300, KD 20; academix.com.tr #6) | 'italya ingilizce' (1300/ay, KD 20) şu alanlarda yok: title, H1, description. Title şu an: "İtalya dil okulu: şehir, kurs ve vize planı".<br>Not: '{ülke} ingilizce' sorgusunun niyeti karışık (rakip URL'leri dil okulu, İngilizce programlı üniversite ve hazırlık sayfaları karışık); bu yüzden EV'si yarıya indirildi [Ç].<br>Gövdede geçir: 'italya nın dili ingilizce' (40), 'italya ile ilgili bilgiler ingilizce' (30)<br>headTerm 'italya dil okulu' havuzda 260 hacim; havuz birincili 'italya ingilizce' 1300 hacim. Birincil olarak yeniden değerlendir. | 1.170 |
| 26 | `/dil-okullari/dubai/` | birleşik arap emirlikleri ingilizce (880, KD 33; ef.com.tr #4) | 'birleşik arap emirlikleri ingilizce' (880/ay, KD 33) şu alanlarda yok: title, H1, description. Title şu an: "Dubai’de dil okulu: iş İngilizcesi ve bütçe".<br>Gövdede geçir: 'dubai dil eğitimi' (70), 'es dubai dil okulu' (70), 'dubai ingilizce dil kursu' (30) | 1.161 |
| 27 | `/dil-okullari/kurslar/` | - | Çakışma: close_score_competition -> /dil-okullari/ (dil okulu). Tek niyet seç: biri hub, diğeri alt konu; ya da birleştir. | 1.080 |
| 28 | `/sinavlar/sat/` | sat (22200, KD 18; global-yurtdisiegitim.com #3) | Başlık/SSS ekle: [H2] Sat açılımı: kısa rehber (1300); [H2] Sat exam questions: kısa rehber (880) / Gövdede geçir: 'amerika sat' (170) | 1.054 |
| 29 | `/` | yurtdışı eğitim danışmanlığı (1600, KD 64; academix.com.tr #1) | 'yurtdışı eğitim danışmanlığı' (1600/ay, KD 64) şu alanlarda yok: description. Title şu an: "Yurtdışı eğitim danışmanlığı".<br>Başlık/SSS ekle: [H2] Yurtdışı danışmanlık: kısa rehber (590); [H2] En iyi yurtdışı eğitim danışmanlık şirketleri: kısa liste ve ölçütler (480); [H2] Eğitim irlanda yurtdışı eğitim danışmanlığı: kısa rehber (390) | 1.045 |
| 30 | `/dil-okullari/avusturya/` (önizleme) | avusturya ingilizce (1600, KD 19; elt.com.tr #1) | 'avusturya ingilizce' (1600/ay, KD 19) şu alanlarda yok: title. Title şu an: "Avusturya’da dil okulu: Viyana ve Salzburg".<br>Not: '{ülke} ingilizce' sorgusunun niyeti karışık (rakip URL'leri dil okulu, İngilizce programlı üniversite ve hazırlık sayfaları karışık); bu yüzden EV'si yarıya indirildi [Ç].<br>Gövdede geçir: 'avusturya da dil eğitimi' (30)<br>headTerm 'avusturya dil okulu' havuzda 140 hacim; havuz birincili 'avusturya ingilizce' 1600 hacim. Birincil olarak yeniden değerlendir. | 921 |

## 3. En değerli 50 yeni sayfa (mevcut sayfaların karşılamadığı sorgular)

Kapsam: hacmi >= 100 olan, bir eğitim sayfasının yanıtlayabileceği kelimeler. Rota önerisi mevcut URL kalıplarını izler [Ç]. "Ham" = kümedeki kelime hacimlerinin toplamı; "Etkin" = yıl ve yazım varyantları teke indirilmiş toplam; KD medyanı kümedeki kelimelerin. EV = Etkin hacim x (1 - KD/100) x ağırlık [Ç]. En iyi rakip: kümenin en yüksek hacimli kelimesinde en iyi sıradaki rakip [V].

| # | Önerilen rota | Tür | Birincil sorgu (hacim) | Ham | Etkin | Kelime | KD med. | En iyi rakip | EV |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `/araclar/ingilizce-seviye-testi/` | guide | ingilizce seviye testi (18100) | 53.870 | 50.800 | 37 | 21 | ef.com.tr #17 | 15.952 |
| 2 | `/universite/ingiltere/oxford/` | money | oxford üniversitesi (9900) | 13.350 | 12.930 | 14 | 13 | academix.com.tr #5 | 8.921 |
| 3 | `/rehber/erasmus/` | guide | erasmus (22200) | 72.230 | 52.720 | 78 | 21 | ef.com.tr #1 | 8.531 |
| 4 | `/universite/amerika/harvard/` | money | harvard üniversitesi (14800) | 16.440 | 16.440 | 7 | 24 | onedu.com.tr #3 | 4.832 |
| 5 | `/sinavlar/ielts/ucret/` | fresh | ielts sınav ücreti (5400) | 12.120 | 9.800 | 11 | 18 | global-yurtdisiegitim.com #4 | 4.196 |
| 6 | `/sinavlar/ielts/takvim/` | fresh | ielts sınavı ne zaman (2900) | 15.960 | 10.500 | 15 | 15 | global-yurtdisiegitim.com #1 | 4.136 |
| 7 | `/universite/ingiltere/cambridge/` | money | cambridge üniversitesi (6600) | 6.820 | 6.820 | 3 | 19 | academix.com.tr #4 | 3.749 |
| 8 | `/sinavlar/pte/` | guide | pte (4400) | 14.430 | 13.560 | 11 | 29 | icesturkey.com #1 | 3.710 |
| 9 | `/sinavlar/toefl/ucret/` | fresh | toefl sınavı ücreti (4400) | 11.290 | 7.690 | 8 | 16 | academix.com.tr #1 | 3.138 |
| 10 | `/sinavlar/toefl/takvim/` | fresh | toefl sınavı ne zaman (2400) | 12.180 | 6.710 | 17 | 13 | global-yurtdisiegitim.com #1 | 2.838 |
| 11 | `/universite/avusturya/viyana/` | money | viyana üniversitesi (3600) | 4.110 | 4.000 | 4 | 10 | icesturkey.com #2 | 2.605 |
| 12 | `/ulkeler/amerika/fulbright-bursu/` | guide | fulbright (5400) | 9.860 | 9.180 | 11 | 40 | icesturkey.com #6 | 2.560 |
| 13 | `/universite/ingiltere/exeter/` | money | exeter üniversitesi (1900) | 3.040 | 3.040 | 3 | 25 | onedu.com.tr #4 | 2.281 |
| 14 | `/ulkeler/almanya/daad-bursu/` | guide | daad (4400) | 5.820 | 5.390 | 5 | 22 | global-yurtdisiegitim.com #8 | 2.211 |
| 15 | `/universite/fransa/sorbonne/` | money | sorbonne üniversitesi (4400) | 5.030 | 5.030 | 4 | 24 | onedu.com.tr #12 | 2.203 |
| 16 | `/okullar/kaplan/` | money | kaplan dil okulları (720) | 3.790 | 3.090 | 14 | 29 | academix.com.tr #1 | 2.157 |
| 17 | `/ulkeler/amerika/asgari-ucret/` | fresh | amerika asgari ücret (6600) | 46.380 | 16.110 | 44 | 19 | endlessabroad.com.tr #5 | 2.004 |
| 18 | `/universite/almanya/lmu-munih/` | money | lmu üniversitesi (2900) | 4.380 | 4.380 | 3 | 37 | elt.com.tr #3 | 1.608 |
| 19 | `/sinavlar/ielts/puan/` | guide | ielts 6.5 hangi seviye (720) | 5.210 | 3.500 | 18 | 9 | onedu.com.tr #1 | 1.575 |
| 20 | `/universite/kanada/toronto/` | money | toronto üniversitesi bölümleri (1000) | 2.110 | 2.000 | 3 | 12 | onedu.com.tr #1 | 1.550 |
| 21 | `/universite/amerika/columbia/` | money | columbia üniversitesi (4400) | 4.400 | 4.400 | 1 | 42 | onedu.com.tr #4 | 1.531 |
| 22 | `/sinavlar/ielts/ornek-sorular/` | guide | ielts sınavı örnek (880) | 4.080 | 3.490 | 8 | 12 | academix.com.tr #4 | 1.487 |
| 23 | `/ulkeler/almanya/ev-kiralari/` | fresh | almanya'da ev kirası (1000) | 4.380 | 2.870 | 10 | 13 | endlessabroad.com.tr #19 | 1.469 |
| 24 | `/universite/ingiltere/durham/` | money | durham üniversitesi (1900) | 1.900 | 1.900 | 1 | 25 | onedu.com.tr #3 | 1.425 |
| 25 | `/universite/almanya/heidelberg/` | money | heidelberg üniversitesi (1900) | 2.160 | 2.160 | 2 | 28 | elt.com.tr #1 | 1.407 |
| 26 | `/okullar/oxford-house/` | money | oxford house work and travel (1000) | 1.920 | 1.920 | 4 | 27 | elt.com.tr #39 | 1.337 |
| 27 | `/universite/amerika/brown/` | money | brown üniversitesi (3600) | 3.860 | 3.860 | 2 | 37 | onedu.com.tr #4 | 1.318 |
| 28 | `/sinavlar/gre/ornek-sorular/` | guide | gre test exam (6600) | 6.600 | 6.600 | 1 | 62 | icesturkey.com #30 | 1.254 |
| 29 | `/universite/ingiltere/londra/` | money | londra üniversiteleri (480) | 1.920 | 1.530 | 6 | 19 | elt.com.tr #4 | 1.222 |
| 30 | `/sinavlar/sat/takvim/` | fresh | sat tarihleri (480) | 2.590 | 2.590 | 8 | 8 | academix.com.tr #14 | 1.190 |
| 31 | `/ulkeler/almanya/asgari-ucret/` | fresh | almanya asgari ücret {yıl} (8100) | 14.370 | 10.040 | 11 | 22 | endlessabroad.com.tr #30 | 1.164 |
| 32 | `/okullar/ilac/` | money | ilac college (590) | 1.830 | 1.510 | 7 | 20 | global-yurtdisiegitim.com #2 | 1.135 |
| 33 | `/universite/italya/sanat-tasarim/` | money | italya güzel sanatlar üniversiteleri (880) | 1.360 | 1.360 | 2 | 7 | atlasedu.com #14 | 1.134 |
| 34 | `/sinavlar/duolingo/` | guide | duolingo nedir (4400) | 4.510 | 4.510 | 2 | 39 | global-yurtdisiegitim.com #7 | 1.117 |
| 35 | `/ulkeler/fransa/asgari-ucret/` | fresh | fransa da asgari ücret (6600) | 10.110 | 9.380 | 5 | 24 | endlessabroad.com.tr #9 | 1.065 |
| 36 | `/universite/amerika/yale/` | money | yale üniversitesi (4400) | 4.540 | 4.540 | 2 | 37 | onedu.com.tr #1 | 1.051 |
| 37 | `/universite/amerika/kaliforniya/` | money | güney california üniversitesi (720) | 1.860 | 1.750 | 6 | 40 | atlasedu.com #3 | 1.051 |
| 38 | `/okullar/st-giles/` | money | st giles international (590) | 1.760 | 1.760 | 6 | 32 | academix.com.tr #4 | 1.032 |
| 39 | `/universite/italya/sapienza/` | money | sapienza university of rome bölümleri (880) | 2.310 | 2.310 | 4 | 31 | elt.com.tr #6 | 1.032 |
| 40 | `/universite/isvicre/` | money | isviçre üniversiteler (880) | 1.690 | 1.100 | 4 | 11 | endlessabroad.com.tr #2 | 963 |
| 41 | `/universite/amerika/mit/` | money | mit üniversitesi (2400) | 2.820 | 2.650 | 4 | 30 | onedu.com.tr #1 | 948 |
| 42 | `/universite/almanya/tu-munih/` | money | münih teknik üniversitesi (1600) | 2.330 | 2.330 | 4 | 28 | elt.com.tr #1 | 938 |
| 43 | `/universite/amerika/cornell/` | money | cornell üniversitesi (2900) | 2.900 | 2.900 | 1 | 49 | onedu.com.tr #4 | 887 |
| 44 | `/ulkeler/ingiltere/asgari-ucret/` | fresh | ingiltere asgari ücret (3600) | 19.960 | 7.190 | 23 | 21 | global-yurtdisiegitim.com #1 | 879 |
| 45 | `/sinavlar/duolingo/ucret/` | fresh | duolingo ücretli mi (1600) | 2.760 | 2.760 | 5 | 30 | global-yurtdisiegitim.com #18 | 874 |
| 46 | `/okullar/ec-english/` | money | ec english (390) | 1.050 | 1.050 | 4 | 23 | atlasedu.com #1 | 810 |
| 47 | `/dil-okullari/letonya/` | money | letonya ingilizce (1000) | 1.000 | 1.000 | 1 | 22 | icesturkey.com #16 | 780 |
| 48 | `/universite/amerika/boston/` | money | boston üniversiteleri (880) | 1.760 | 880 | 2 | 34 | atlasedu.com #1 | 765 |
| 49 | `/universite/ingiltere/brunel/` | money | brunel üniversitesi (1600) | 1.600 | 1.600 | 1 | 21 | academix.com.tr #4 | 758 |
| 50 | `/ulkeler/isvicre/asgari-ucret/` | fresh | isviçre asgari ücret (4400) | 24.090 | 6.190 | 16 | 24 | endlessabroad.com.tr #1 | 756 |

Notlar: `/universite/{ülke}/{üniversite}/` ve `/okullar/{okul}/` kalıpları planın F3 aşamasındaki `okullar/{okul}` fikrinden türetildi [Ç]. `Erasmus` kümesi (rota `/rehber/erasmus/`) hacmi çok büyük ama Campus Global'in satış hizmeti olmadığı için ağırlığı 0,25 verildi [Ç]. Şehir adıyla biten rotalar (Oxford, Cambridge, Viyana) aslında üniversite adı sorgularıdır; sayfa hem şehri hem üniversiteyi anlatmalı [Ç].

## 4. Kategori listeleri

### 4.1 Para sayfaları (okul, program, şehir, fiyat)

Toplam 255 küme; ilk 20 gösteriliyor, tamamı JSON'da.

| # | Rota | Birincil sorgu (hacim) | Ham | Etkin | KD med. | En iyi rakip | EV |
|---|---|---|---|---|---|---|---|
| 1 | `/universite/ingiltere/oxford/` | oxford üniversitesi (9900) | 13.350 | 12.930 | 13 | academix.com.tr #5 | 8.921 |
| 2 | `/universite/amerika/harvard/` | harvard üniversitesi (14800) | 16.440 | 16.440 | 24 | onedu.com.tr #3 | 4.832 |
| 3 | `/universite/ingiltere/cambridge/` | cambridge üniversitesi (6600) | 6.820 | 6.820 | 19 | academix.com.tr #4 | 3.749 |
| 4 | `/universite/avusturya/viyana/` | viyana üniversitesi (3600) | 4.110 | 4.000 | 10 | icesturkey.com #2 | 2.605 |
| 5 | `/universite/ingiltere/exeter/` | exeter üniversitesi (1900) | 3.040 | 3.040 | 25 | onedu.com.tr #4 | 2.281 |
| 6 | `/universite/fransa/sorbonne/` | sorbonne üniversitesi (4400) | 5.030 | 5.030 | 24 | onedu.com.tr #12 | 2.203 |
| 7 | `/okullar/kaplan/` | kaplan dil okulları (720) | 3.790 | 3.090 | 29 | academix.com.tr #1 | 2.157 |
| 8 | `/universite/almanya/lmu-munih/` | lmu üniversitesi (2900) | 4.380 | 4.380 | 37 | elt.com.tr #3 | 1.608 |
| 9 | `/universite/kanada/toronto/` | toronto üniversitesi bölümleri (1000) | 2.110 | 2.000 | 12 | onedu.com.tr #1 | 1.550 |
| 10 | `/universite/amerika/columbia/` | columbia üniversitesi (4400) | 4.400 | 4.400 | 42 | onedu.com.tr #4 | 1.531 |
| 11 | `/universite/ingiltere/durham/` | durham üniversitesi (1900) | 1.900 | 1.900 | 25 | onedu.com.tr #3 | 1.425 |
| 12 | `/universite/almanya/heidelberg/` | heidelberg üniversitesi (1900) | 2.160 | 2.160 | 28 | elt.com.tr #1 | 1.407 |
| 13 | `/okullar/oxford-house/` | oxford house work and travel (1000) | 1.920 | 1.920 | 27 | elt.com.tr #39 | 1.337 |
| 14 | `/universite/amerika/brown/` | brown üniversitesi (3600) | 3.860 | 3.860 | 37 | onedu.com.tr #4 | 1.318 |
| 15 | `/universite/ingiltere/londra/` | londra üniversiteleri (480) | 1.920 | 1.530 | 19 | elt.com.tr #4 | 1.222 |
| 16 | `/okullar/ilac/` | ilac college (590) | 1.830 | 1.510 | 20 | global-yurtdisiegitim.com #2 | 1.135 |
| 17 | `/universite/italya/sanat-tasarim/` | italya güzel sanatlar üniversiteleri (880) | 1.360 | 1.360 | 7 | atlasedu.com #14 | 1.134 |
| 18 | `/universite/amerika/yale/` | yale üniversitesi (4400) | 4.540 | 4.540 | 37 | onedu.com.tr #1 | 1.051 |
| 19 | `/universite/amerika/kaliforniya/` | güney california üniversitesi (720) | 1.860 | 1.750 | 40 | atlasedu.com #3 | 1.051 |
| 20 | `/okullar/st-giles/` | st giles international (590) | 1.760 | 1.760 | 32 | academix.com.tr #4 | 1.032 |

### 4.2 Güncel veri sayfaları (ücret, maliyet, tarih)

Toplam 38 küme; ilk 20 gösteriliyor, tamamı JSON'da.

| # | Rota | Birincil sorgu (hacim) | Ham | Etkin | KD med. | En iyi rakip | EV |
|---|---|---|---|---|---|---|---|
| 1 | `/sinavlar/ielts/ucret/` | ielts sınav ücreti (5400) | 12.120 | 9.800 | 18 | global-yurtdisiegitim.com #4 | 4.196 (yıllık yenileme) |
| 2 | `/sinavlar/ielts/takvim/` | ielts sınavı ne zaman (2900) | 15.960 | 10.500 | 15 | global-yurtdisiegitim.com #1 | 4.136 (yıllık yenileme) |
| 3 | `/sinavlar/toefl/ucret/` | toefl sınavı ücreti (4400) | 11.290 | 7.690 | 16 | academix.com.tr #1 | 3.138 (yıllık yenileme) |
| 4 | `/sinavlar/toefl/takvim/` | toefl sınavı ne zaman (2400) | 12.180 | 6.710 | 13 | global-yurtdisiegitim.com #1 | 2.838 (yıllık yenileme) |
| 5 | `/ulkeler/amerika/asgari-ucret/` | amerika asgari ücret (6600) | 46.380 | 16.110 | 19 | endlessabroad.com.tr #5 | 2.004 (yıllık yenileme) |
| 6 | `/ulkeler/almanya/ev-kiralari/` | almanya'da ev kirası (1000) | 4.380 | 2.870 | 13 | endlessabroad.com.tr #19 | 1.469 (yıllık yenileme) |
| 7 | `/sinavlar/sat/takvim/` | sat tarihleri (480) | 2.590 | 2.590 | 8 | academix.com.tr #14 | 1.190 (yıllık yenileme) |
| 8 | `/ulkeler/almanya/asgari-ucret/` | almanya asgari ücret {yıl} (8100) | 14.370 | 10.040 | 22 | endlessabroad.com.tr #30 | 1.164 (yıllık yenileme) |
| 9 | `/ulkeler/fransa/asgari-ucret/` | fransa da asgari ücret (6600) | 10.110 | 9.380 | 24 | endlessabroad.com.tr #9 | 1.065 (yıllık yenileme) |
| 10 | `/ulkeler/ingiltere/asgari-ucret/` | ingiltere asgari ücret (3600) | 19.960 | 7.190 | 21 | global-yurtdisiegitim.com #1 | 879 (yıllık yenileme) |
| 11 | `/sinavlar/duolingo/ucret/` | duolingo ücretli mi (1600) | 2.760 | 2.760 | 30 | global-yurtdisiegitim.com #18 | 874 (yıllık yenileme) |
| 12 | `/ulkeler/isvicre/asgari-ucret/` | isviçre asgari ücret (4400) | 24.090 | 6.190 | 24 | endlessabroad.com.tr #1 | 756 (yıllık yenileme) |
| 13 | `/sinavlar/pte/takvim/` | pte sınavı başvuru (320) | 1.250 | 1.250 | 16 | academix.com.tr #7 | 524 (yıllık yenileme) |
| 14 | `/sinavlar/pte/ucret/` | pte sınav ücreti (480) | 1.010 | 1.010 | 16 | elt.com.tr #1 | 425 (yıllık yenileme) |
| 15 | `/ulkeler/polonya/asgari-ucret/` | polonya asgari ücret (2900) | 14.230 | 3.220 | 20 | endlessabroad.com.tr #3 | 399 (yıllık yenileme) |
| 16 | `/ulkeler/italya/asgari-ucret/` | italya asgari ücret (2400) | 10.240 | 3.380 | 21 | icesturkey.com #13 | 399 (yıllık yenileme) |
| 17 | `/sinavlar/sat/ucret/` | sat sınav ücreti (590) | 870 | 870 | 10 | academix.com.tr #1 | 385 (yıllık yenileme) |
| 18 | `/ulkeler/rusya/asgari-ucret/` | rusya asgari ücret {yıl} (1900) | 3.410 | 3.150 | 20 | endlessabroad.com.tr #20 | 385 (yıllık yenileme) |
| 19 | `/sinavlar/telc/takvim/` | telc sınav merkezleri (480) | 790 | 790 | 5 | elt.com.tr #37 | 354 (yıllık yenileme) |
| 20 | `/ulkeler/belcika/asgari-ucret/` | belçika asgari ücret (2900) | 8.780 | 3.220 | 24 | endlessabroad.com.tr #2 | 352 (yıllık yenileme) |

### 4.3 Hikaye sayfaları (öğrenci deneyimi, ülkede yaşam)

Toplam 15 küme; ilk 15 gösteriliyor, tamamı JSON'da.

| # | Rota | Birincil sorgu (hacim) | Ham | Etkin | KD med. | En iyi rakip | EV |
|---|---|---|---|---|---|---|---|
| 1 | `/ulkeler/kanada/yasam/` | kanada nasıl bir ülke (590) | 1.300 | 1.160 | 13 | global-yurtdisiegitim.com #1 | 399 |
| 2 | `/ulkeler/isvicre/yasam/` | isviçre de yaşam (590) | 1.350 | 1.350 | 27 | global-yurtdisiegitim.com #1 | 396 |
| 3 | `/ulkeler/avustralya/yasam/` | avustralya da yaşam (480) | 1.330 | 850 | 22 | academix.com.tr #1 | 269 |
| 4 | `/ulkeler/ispanya/yasam/` | ispanya nasıl bir ülke (590) | 590 | 590 | 21 | global-yurtdisiegitim.com #1 | 186 |
| 5 | `/ulkeler/dubai/yasam/` | dubai nasıl bir yer (320) | 490 | 490 | 19 | ef.com.tr #1 | 156 |
| 6 | `/ulkeler/malta/yasam/` | malta nasıl bir yer (210) | 460 | 460 | 19 | icesturkey.com #18 | 147 |
| 7 | `/ulkeler/almanya/yasam/` | almanya nasıl bir yer (260) | 430 | 430 | 18 | icesturkey.com #23 | 140 |
| 8 | `/ulkeler/amerika/yasam/` | amerika nasıl bir yer (170) | 420 | 420 | 26 | atlasedu.com #17 | 125 |
| 9 | `/ulkeler/ingiltere/yasam/` | ingiltere nasıl bir yer (170) | 390 | 390 | 25 | global-yurtdisiegitim.com #16 | 118 |
| 10 | `/ulkeler/irlanda/yasam/` | irlanda da yaşam (320) | 320 | 320 | 15 | academix.com.tr #14 | 108 |
| 11 | `/ogrenci-hikayeleri/` | param yok ama yurtdışında okumak istiyorum (260) | 260 | 260 | 17 | atlasedu.com #5 | 86 |
| 12 | `/ulkeler/yeni-zelanda/yasam/` | yeni zelanda nasıl bir ülke (170) | 170 | 170 | 23 | ef.com.tr #29 | 52 |
| 13 | `/ulkeler/belarus/yasam/` (hizmet hattı yok) | belarus nasıl bir ülke (140) | 140 | 140 | 21 | atlasedu.com #38 | 44 |
| 14 | `/ulkeler/polonya/yasam/` | polonya da yaşam (140) | 140 | 140 | 26 | icesturkey.com #23 | 41 |
| 15 | `/ogrenci-hikayeleri/malta/` | malta dil okulları yorumları (110) | 110 | 110 | 16 | ef.com.tr #44 | 37 |

### 4.4 Rehber sayfaları

Toplam 38 küme; ilk 20 gösteriliyor, tamamı JSON'da.

| # | Rota | Birincil sorgu (hacim) | Ham | Etkin | KD med. | En iyi rakip | EV |
|---|---|---|---|---|---|---|---|
| 1 | `/araclar/ingilizce-seviye-testi/` | ingilizce seviye testi (18100) | 53.870 | 50.800 | 21 | ef.com.tr #17 | 15.952 |
| 2 | `/rehber/erasmus/` | erasmus (22200) | 72.230 | 52.720 | 21 | ef.com.tr #1 | 8.531 |
| 3 | `/sinavlar/pte/` | pte (4400) | 14.430 | 13.560 | 29 | icesturkey.com #1 | 3.710 |
| 4 | `/ulkeler/amerika/fulbright-bursu/` | fulbright (5400) | 9.860 | 9.180 | 40 | icesturkey.com #6 | 2.560 |
| 5 | `/ulkeler/almanya/daad-bursu/` | daad (4400) | 5.820 | 5.390 | 22 | global-yurtdisiegitim.com #8 | 2.211 |
| 6 | `/sinavlar/ielts/puan/` | ielts 6.5 hangi seviye (720) | 5.210 | 3.500 | 9 | onedu.com.tr #1 | 1.575 |
| 7 | `/sinavlar/ielts/ornek-sorular/` | ielts sınavı örnek (880) | 4.080 | 3.490 | 12 | academix.com.tr #4 | 1.487 |
| 8 | `/sinavlar/gre/ornek-sorular/` | gre test exam (6600) | 6.600 | 6.600 | 62 | icesturkey.com #30 | 1.254 |
| 9 | `/sinavlar/duolingo/` | duolingo nedir (4400) | 4.510 | 4.510 | 39 | global-yurtdisiegitim.com #7 | 1.117 |
| 10 | `/universite/amerika/common-app/` | common app (2400) | 2.400 | 2.400 | 52 | onedu.com.tr #7 | 691 |
| 11 | `/sinavlar/ielts/hazirlik/` | ielts kursu (1900) | 2.280 | 2.280 | 46 | ef.com.tr #33 | 575 |
| 12 | `/sinavlar/cambridge-sinavlari/` | cambridge sınavı (390) | 2.120 | 1.690 | 19 | ef.com.tr #1 | 523 |
| 13 | `/sinavlar/act/` | act test (5400) | 5.890 | 5.720 | 10 | elt.com.tr #32 | 441 |
| 14 | `/sinavlar/toefl/puan/` | toefl puanlama (390) | 1.030 | 1.030 | 16 | onedu.com.tr #27 | 434 |
| 15 | `/sinavlar/sat/ornek-sorular/` | sat çıkmış sorular (320) | 740 | 740 | 7 | icesturkey.com #69 | 335 |
| 16 | `/sinavlar/toefl/hazirlik/` | toefl kursu (720) | 940 | 940 | 40 | ef.com.tr #86 | 286 |
| 17 | `/yuksek-lisans/doktora/` | yurtdışı doktora bursu (210) | 550 | 550 | 16 | academix.com.tr #22 | 255 |
| 18 | `/ulkeler/malta/ogrenciyken-calismak/` | malta dil okulu çalışma izni (390) | 390 | 390 | 10 | academix.com.tr #1 | 210 |
| 19 | `/universite/kibris/ozel-universiteler/` (hizmet hattı yok) | kıbrıs ta özel üniversite fiyatları (390) | 390 | 390 | 15 | elt.com.tr #13 | 198 (yıllık yenileme) |
| 20 | `/sinavlar/sat/hazirlik/` | sat kursu (320) | 630 | 460 | 13 | academix.com.tr #10 | 192 |

## 5. Çakışma (kanibalizasyon) uyarıları

Aynı sorgu için iki mevcut sayfanın puanı birbirine yakın çıktıysa listelendi (iki sayfa da >= 9 puan, fark <= 1) [Ç]. Hacim, çakışan sorguların toplamı [V].

| Sayfa çifti | Kelime | Hacim | Örnek sorgular |
|---|---|---|---|
| `/dil-okullari/`<br>`/dil-okullari/kurslar/` | 2 | 7.200 | dil okulu (3600); dil okulları (3600) |
| `/rehber/italya-ogrenci-vizesi-evraklari/`<br>`/ulkeler/italya/vize/` | 4 | 1.130 | italya ogrenci vizesi (390); italya öğrenci vizesi (390); italya öğrenci vizesi kaç günde çıkar (210) |
| `/universite/italya/bolumler/`<br>`/universite/italya/roma/` | 1 | 880 | sapienza university of rome bölümleri (880) |
| `/universite/almanya/devlet-universiteleri/`<br>`/universite/almanya/ucretsiz-universite/` | 3 | 750 | almanya devlet üniversiteleri (320); almanya devlet üniversitesi (320); almanya da devlet üniversiteleri (110) |
| `/rehber/yurtdisinda-tip-okumak/`<br>`/universite/avrupada-tip-lisans/` | 4 | 680 | uluslararası tıp nedir (260); yurt dışında tıp (170); yurt dışında tıp okumak (140) |
| `/universite/almanya/studienkolleg-giris-sinavi/`<br>`/universite/almanya/studienkolleg/` | 2 | 650 | studienkolleg (390); studienkolleg nedir (260) |
| `/dil-okullari/ingiltere/fiyatlar/`<br>`/dil-okullari/ingiltere/londra/` | 2 | 530 | londra dil okulu fiyatları (390); londra dil okulları fiyatları (140) |
| `/dil-okullari/ingiltere/`<br>`/ulkeler/ingiltere/vize/` | 1 | 170 | ingiltere dil okulu vizesi (170) |
| `/universite/italya/bolumler/`<br>`/universite/italya/milano/` | 1 | 140 | bocconi üniversitesi bölümleri (140) |
| `/universite/polonya/universiteler/`<br>`/universite/polonya/varsova/` | 1 | 140 | varşova üniversitesi dünya siralamasi (140) |
| `/rehber/universite-basvuru-belgeleri/`<br>`/rehber/yurtdisi-universite-basvurusu/` | 1 | 110 | yurtdışı okul başvuruları (110) |
| `/universite/almanya/bremen/`<br>`/universite/almanya/sartli-kabul/` | 1 | 110 | bremen üniversitesi şartlı kabul (110) |

headTerm/supportingTerms alanlarında aynı terim kümesini paylaşan sayfa çifti bulunmadı (check-seo korumasıyla tutarlı): sıfır. Aynı havuz birincilini paylaşan sayfa çifti: 0.

## 6. Yıl etiketi bulguları

| Sayfa | Havuzdaki yıl varyantları [V] | Mevcut title |
|---|---|---|
| `/dil-okullari/almanya/fiyatlar/` | almanya dil okulu fiyatları: 2022=210 | Almanya dil okulu fiyatları: kalem kalem / Campus Global |
| `/dil-okullari/irlanda/fiyatlar/` | irlanda dil okulu fiyatları: 2020=170 2021=590 | İrlanda dil okulu fiyatları: şehir ve vize / Campus Global |
| `/dil-okullari/kanada/fiyatlar/` | kanada dil okulları fiyatları: 2021=880 | Kanada dil okulu fiyatları: CAD, vize, izin / Campus Global |
| `/dil-okullari/malta/fiyatlar/` | malta dil okulu fiyatları: 2021=1000 2022=140 2023=1600 2024=720 | Malta dil okulu fiyatları: süre, sezon, vize / Campus Global |
| `/rehber/yurtdisi-universite-burslari/` | ylsy: 2021=8100 2023=3600, ylsy başvuru: 2021=1470 2022=580 2026=2400 | Yurtdışı bursları: kurumlar ve başvuru / Campus Global |
| `/universite/mavi-diploma-faq/` | mavi diploma veren üniversiteler: 2018=260 2021=390 2022=390 2023=1000 2024=1000 | Mavi diploma ve IB sık sorulanlar / Campus Global |

Title/H1/description'da yıl geçen 16 sayfa var; yıl dağılımı: {'2019': 2, '2026': 8, '2027': 7}. Eski yıl taşıyan (2026 altı) sayfalar: `/work-and-travel/basvuru-takvimi/` (2019), `/work-and-travel/j1-vizesi/` (2019).

## 7. Sayfa grupları

| Grup (ilk URL parçası) | Sayfa | Boşluklu | Sert boşluklu | Havuz birincili var | Medyan kelime | Önizleme |
|---|---|---|---|---|---|---|
| universite | 94 | 68 | 35 | 69 | 1037 | 20 |
| dil-okullari | 48 | 34 | 26 | 36 | 605 | 24 |
| yuksek-lisans | 36 | 22 | 9 | 28 | 1036 | 20 |
| ulkeler | 35 | 13 | 7 | 12 | 1066 | 8 |
| rehber | 22 | 12 | 8 | 5 | 1117 | 0 |
| lise | 10 | 6 | 2 | 5 | 717 | 0 |
| yaz-okulu | 10 | 6 | 2 | 6 | 524 | 0 |
| sinavlar | 10 | 10 | 3 | 9 | 1241 | 0 |
| sertifika | 8 | 5 | 1 | 4 | 588 | 0 |
| work-and-study | 7 | 4 | 0 | 7 | 539 | 0 |
| araclar | 6 | 2 | 1 | 1 | 881 | 2 |
| work-and-travel | 6 | 6 | 3 | 5 | 617 | 1 |
| ofisler | 6 | 6 | 6 | 6 | 47 | 0 |
| ana-sayfa | 1 | 1 | 1 | 1 | 0 | 0 |

## 8. Campus Global'in şu anki sıralamaları (Semrush, eski site URL'leri)

Havuzda campusglobal.com.tr için 192 kelime var; ilk 20'de olanlar aşağıda (marka aramaları dahil) [V]. URL'ler eski site yapısına ait; yeni siteye geçişte 301 haritasıyla (`redirects.json`) korunmalı.

| Kelime | Hacim | Sıra | URL |
|---|---|---|---|
| global dil eğitim kurumları | 260 | 1 | campusglobal.com.tr/ |
| campus global | 30 | 1 | campusglobal.com.tr/ |
| yurtdışı üniversite eğitim danışmanlığı | 30 | 2 | campusglobal.com.tr/ |
| campusum | 30 | 2 | campusglobal.com.tr/ |
| polonyada yüksek lisans | 390 | 5 | www.campusglobal.com.tr/yuksek-lisans/polonya/ |
| campus | 12100 | 6 | campusglobal.com.tr/ |
| campus work and travel | 30 | 6 | campusglobal.com.tr/work-travel/overview |
| polonya ingilizce | 880 | 10 | www.campusglobal.com.tr/dil-okullari/polonya/ |
| global yurtdışı eğitim danışmanlığı | 110 | 10 | campusglobal.com.tr/ |
| ib kabul eden üniversiteler | 30 | 10 | www.campusglobal.com.tr/universite/ib-diploma-notu/ |
| global yurtdışı eğitim | 260 | 12 | campusglobal.com.tr/ |
| global yurtdışı | 90 | 12 | campusglobal.com.tr/ |
| varşova ingilizce | 260 | 14 | www.campusglobal.com.tr/dil-okullari/polonya/ |
| global yurtdışı danışmanlık | 30 | 14 | campusglobal.com.tr/ |
| ib baccalaureate | 110 | 15 | www.campusglobal.com.tr/universite/ib-diploma-notu/ |
| ispanya da ingilizce konuşulur mu | 30 | 17 | campusglobal.com.tr/dil-okullari/ispanya |
| polonya da dil okulu fiyatları | 30 | 17 | www.campusglobal.com.tr/dil-okullari/polonya/ |
| güney kore yüksek lisans programları | 30 | 17 | www.campusglobal.com.tr/yuksek-lisans/guney-kore/ |
| campusedu | 390 | 18 | campusglobal.com.tr/ |
| campus edu | 260 | 19 | campusglobal.com.tr/ |

## 9. Yöntem ve sınırlar

**Yöntem.** (1) `src/content/pages/**/*.md` ön yüzü ve gövdesi okundu (YAML ayrıştırma), H2/H3, bölüm başlıkları, SSS soruları (`src/content/faqs`) ve kelime sayısı çıkarıldı. (2) `universe.json` içindeki 25.763 kelime kural tabanlı sınıflandırıldı: hat (dil, üniversite, yüksek lisans, lise, yaz okulu, work and travel/study, sınav, ofis), ülke, şehir, üniversite/okul markası, alt konu (fiyat, vize, burs, başvuru, takvim, şartlar, bölüm, sıralama, hikaye, yaşam maliyeti...). (3) Her kelime, sayfa şablonundan ve yoldan türetilen konum bilgisiyle (hat, ülke, şehir, alt konu, özel konu) puanlanarak en yakın mevcut sayfaya atandı; birebir örtüşenler "birincil/ikincil", daha geniş sayfaya düşenler "üst sayfa" sayıldı. (4) Mevcut sayfası olmayan kelimeler önerilen rotaya göre kümelendi. (5) Title/H1/description/başlık kontrolü, Türkçe ek toleranslı kök eşleşmesiyle yapıldı.

**Çıkarımla kurulan kısımlar [Ç]:**

- "Dürüstçe yanıtlanabilir" filtresi kural tabanlı; geçerli sınıflandırma dışında kalanlar atıldı. Atılanlar (kelime / hacim): no-line: 11.433 / 5.312.020; excl:trivia: 6.068 / 4.561.130; no-ctx: 1.886 / 723.710; excl:domestic: 685 / 196.510; dil-no-ctx: 306 / 135.800; vize-generic: 196 / 67.500; excl:ambiguous-exam: 34 / 8.100; excl:long: 28 / 8.010; excl:brand-nav: 16 / 520. `no-line` = çalışma alanıyla ilgisiz (şehir/ülke çıplak adı, gramer, pasaport harcı, tatil vb.), `excl:trivia` = açık dışlama listesi, `no-ctx` = yurt dışı/ülke bağlamı olmayan genel sorgu (ör. "master", "yüksek lisans nedir"), `excl:domestic` = Türkiye'deki okul/şehir sorguları, `vize-generic` = niyeti turist/öğrenci belirsiz vize sorguları, `excl:ambiguous-exam` = başka anlamı olan sınav kısaltması (ör. Türkçe "sat" fiili, CAE mühendislik), `excl:long` = 9 kelimeden uzun soru metni, `excl:brand-nav` = rakip ofis markası sorgusu, `dil-no-ctx` = Türkiye'deki genel dil kursu sorgusu.
- Çıplak ülke ve şehir adları (ör. "freiburg" 49.500, "ingiltere" 165.000) bilerek dışarıda; niyetleri belirsiz ve dönüşüm getirmiyor. Bunları şehir/ülke rehberiyle almak ayrı bir otorite kararı.
- Rakip marka sorguları (academix, elt, ef, ices, atlas, endless, onedu) ve Türkiye'deki dil okulu zincirleri dışlandı. "ekşi" eki taşıyan forum sorguları dışlandı.
- Birincil sorgu = sayfa konumuyla birebir örtüşen sorgu ailelerinin en yüksek hacimlisi. Eşleştirme sezgisel; 680 birebir eşleşmenin tamamını elle doğrulamadım, yalnızca rastgele örneklem ve en yüksek hacimli satırları kontrol ettim.
- Havuzda birebir eşleşen sorgusu olmayan sayfalarda (SEO kapsamında 105) birincil sorgu "yok" bırakıldı; bu, sorgunun aranmadığı anlamına gelmez, yalnızca 9 rakibin sıralanmadığı ya da 10K sınırında kesildiği anlamına gelir.
- EV ağırlıkları (para 1,0; fresh 0,6; rehber 0,5; hikaye 0,4; asgari ücret 0,15; Erasmus 0,25; üniversite profili 0,6) benim yargım. Sıralamayı değiştirir, ama hacim ve KD ham veridir.
- Başlık/SSS önerileri şablon tabanlı taslaktır; yazım ve içerik doğrulaması editörde yapılmalı.
- Title uzunluğu (60) ve description uzunluğu (155) kontrolü şema kuralıyla aynı; `content.config.ts` bu sınırları zaten zorunlu kıldığı için ihlal beklenmez. Sayım: title > 60: 0, description > 155: 0 (title uzunluğu markalı " | Campus Global" ile birlikte).

**Veri sınırları [V].** Semrush dışa aktarımı alan adı başına 10.000 satırla kesildi (academix, elt, ef, ices, gyde); uzun kuyruk eksik. Hacimler Semrush TR aylık tahminidir; KD 0-100 Semrush ölçeğidir. Havuzdaki 9 alan adından biri Campus Global'in kendisi; "en iyi rakip" hesabında dışlandı, yalnızca mevcut sıralama olarak gösterildi. Havuzda yalnızca bu 9 sitenin sıralandığı kelimeler var; hiçbir rakibin sıralanmadığı sorgular (Keyword Magic taraması yapılmadı) yok. Yeni sayfa önerileri için Google sonuç sayfası elle kontrol edilmedi; rakip URL'leri havuzdan geldi. Tarayıcı kullanılmadı, siteye istek atılmadı; sayfa içeriği yerel dosyalardan okundu. Canlı/preview sitedeki çıktının (örneğin başlık şablonu ekleri) dosyalardan farklı olma ihtimalini kontrol etmedim.
