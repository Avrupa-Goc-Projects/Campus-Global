---
# R056 /dil-okullari/amerika/fiyatlar/ (T06 price, P0, W4b, new-cond). Batch Amerika-dil-okullari-1+lise-1.
# Only official public fees appear as values (two university English programs, ICE, State Dept). Client prices are gaps.
path: /dil-okullari/amerika/fiyatlar/
template: T06
register: R056
title: "Amerika dil okulu fiyatları 2026: kalemler | Campus Global"
description: "Amerika dil okulu fiyatları hangi kalemlerden oluşur? Resmî üniversite sayfalarından örnek ders ücretleri, SEVIS, vize ve yaşam gideri kalemleri."
cardTitle: "Amerika dil okulu fiyatları"
cardText: "Resmî örnek ücretler ve bütçe kalemleri."
h1: "Amerika dil okulu fiyatları: Teklifi kalem kalem oku."
lead: "İki üniversitenin resmî sayfalarına göre yedi haftalık tam zamanlı İngilizce programı yalnızca ders ücretiyle 3.088 ile 5.426 dolar. Konaklama, sigorta ve vize ayrıca eklenir."
pill: "Dil okulu · Amerika fiyatları"
line: dil
country: amerika
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Dil okulları", "/dil-okullari/"]
  - ["Amerika", "/dil-okullari/amerika/"]
  - ["Fiyatlar", "/dil-okullari/amerika/fiyatlar/"]
priority: P0
phase: "2"
updatedDate: 2026-11-10
publishedDate: 2026-11-04
dataGaps: [line-confirmation, price-matrix]
headTerm: "amerika dil okulları fiyatları"
supportingTerms: ["amerika dil okulu fiyatları", "amerika dil okulu ücretleri", "new york dil okulu fiyatları", "amerikada ingilizce kursu fiyatları"]
ymyl: true
reviewBy: 2027-02-01
sources:
  - { name: "Pace University English Language Institute, ücretler ve tarihler", url: "https://www.pace.edu/eli/dates-and-prices", accessed: 2026-11-04 }
  - { name: "University of Pennsylvania English Language Programs, Intensive Program ücretleri", url: "https://www.elp.upenn.edu/programs/intensive-program/dates-prices", accessed: 2026-11-04 }
  - { name: "ICE, I-901 SEVIS ücreti tablosu", url: "https://www.ice.gov/sevis/i901", accessed: 2026-11-04 }
  - { name: "eCFR, 22 CFR 22.1 konsolosluk ücret tarifesi", url: "https://www.ecfr.gov/current/title-22/part-22/section-22.1", accessed: 2026-11-04 }
  - { name: "Study in the States (DHS), İngilizce dil eğitimi programları", url: "https://studyinthestates.dhs.gov/english-language-training", accessed: 2026-11-04 }
sections:
  heads:
    facts: { title: "Amerika bütçesi, kısaca" }
    costs: { title: "Amerika fiyatı, kalem bazında", lead: "Rakamlar resmî sayfalardan; doğrulanmamış kalemlere tutar yazmıyoruz." }
    topics: { title: "Fiyatı ne belirler?", lead: "İki teklif arasındaki fark çoğu zaman şu başlıklardan gelir." }
    faq: { title: "Amerika dil okulu fiyatları hakkında sorulanlar", lead: "Ücret, ek kalemler ve konaklama için kısa cevaplar." }
    related: { title: "Buradan nereye?", lead: "Amerika sayfası, hesaplama aracı ve şehir örneği." }
    lead: { title: "Teklifini seninle okuyalım", lead: "Aldığın teklifi paylaş; kalemleri yan yana koyup eksik olanı görelim." }
  facts:
    - { value: "3.088 $", label: "Pace ELI, yedi hafta, haftada 18 saat, yalnızca ders ücreti" }
    - { value: "5.426 $", label: "Penn ELP, yedi hafta, haftada 20 akademik saat, yalnızca ders ücreti" }
    - { value: "350 $", label: "F-1 için I-901 SEVIS ücreti (ICE tablosu)" }
    - { value: "", label: "özel okulların haftalık ücreti okula ve sezona göre değişir", gap: "okul fiyat listesi" }
  topics:
    title: "Fiyatı ne belirler?"
    items:
      - { icon: calendar-range, title: "Süre ve haftalık saat", body: "Aynı ücret iki okulda farklı sayıda ders saati satın alabilir. F-1 için sınıf ağırlıklı programda haftada en az 18 saat gerekir; fiyatı bu saate göre oku.", checks: ["Ders saatini 45 ya da 60 dakika olarak sor", "Oturum uzunluğunu hafta olarak yaz"] }
      - { icon: school, title: "Okul türü", body: "Üniversite bünyesindeki programlar ücretlerini kendi sayfalarında yayımlar. Bağımsız okullarda liste ve kampanya okula göre değişir.", checks: ["Fiyat listesinin geçerlilik dönemini sor"] }
      - { icon: map-pin, title: "Şehir ve sezon", body: "Aynı üniversitenin yaz oturumu, güz ve bahar oturumundan farklı fiyatlanabilir. Büyük şehirde konaklama ve günlük gider kursu aşabilir.", checks: ["Yaz ve güz oturumlarının ücretini ayrı oku"] }
      - { icon: receipt, title: "Okul fiyatı dışındakiler", body: "Kayıt, kurum ve teknoloji ücretleri, sağlık sigortası, SEVIS, vize, uçuş ve günlük yaşam bütçeye ayrıca eklenir.", checks: ["Teklifte her kalemi ayrı satır olarak iste"] }
  costs:
    title: "Amerika bütçesinde göreceğin kalemler"
    icon: wallet
    rows:
      - { label: "Pace ELI, Intensive English (güz ve bahar)", note: "Yedi hafta, haftada 18 saat, New York ve Westchester kampüsleri; yalnızca ders ücreti", value: "3.088 $", kind: price }
      - { label: "Pace ELI, Intensive English (yaz)", note: "Altı hafta, haftada 18 saat; yalnızca ders ücreti", value: "2.656 $", kind: price }
      - { label: "Penn ELP, Intensive Program (7 hafta)", note: "Philadelphia; haftada 20 akademik saat. Toplam: kayıt 90 $, ders 5.426 $, kurum ücretleri 726 $, sağlık sigortası 296 $", value: "6.538 $", kind: price }
      - { label: "Penn ELP, Intensive Program (4 hafta)", note: "Haftada 20 akademik saat. Toplam: kayıt 90 $, ders 3.133 $, kurum ücretleri 346 $, sağlık sigortası 148 $", value: "3.717 $", kind: price }
      - { label: "I-901 SEVIS ücreti (F-1)", note: "ICE ücret tablosu; vize öncesi ödenir", value: "350 $", kind: price }
      - { label: "Vize başvuru ücreti (F, M)", note: "Dışişleri ücret tarifesinde öğrenci vizesi için yazan tutar", value: "185 $", kind: price }
      - { label: "Özel okul kursu", note: "Okulun güncel fiyat listesine göre", value: null, gap: "okul fiyat listesi", kind: price }
      - { label: "Konaklama", note: "Homestay ya da öğrenci apartmanı", value: null, gap: "konaklama aralığı", kind: price }
      - { label: "Uçuş ve günlük yaşam", note: "Şehre ve sezona göre", value: null, gap: "tutar aralıkları", kind: price }
    footnote: "Tutarlar okulların ve kurumların resmî sayfalarından Kasım 2026 itibarıyla alındı; bu iki üniversite örnektir, Campus Global ortağı olduğu anlamına gelmez. Kayıttan önce güncel sayfadan teyit edin."
  faqs:
    - dil/dil-okullari-amerika-fiyatlar--1
    - dil/dil-okullari-amerika-fiyatlar--2
    - dil/dil-okullari-amerika-fiyatlar--3
    - dil/dil-okullari-amerika-fiyatlar--4
  related:
    - /dil-okullari/amerika/
    - /araclar/dil-okulu-fiyat-hesaplama/
    - /dil-okullari/amerika/new-york/
    - /ulkeler/amerika/yasam-maliyeti/
---
Amerika (ABD) dil okulu fiyatları tek bir rakam değildir: ders ücreti, kurum ve kayıt ücretleri, sağlık sigortası, SEVIS ve vize ücreti, konaklama ve günlük yaşam ayrı kalemlerdir. İki üniversitenin resmî sayfalarına göre yedi haftalık tam zamanlı İngilizce programı, yalnızca ders ücretiyle 3.088 ile 5.426 dolar arasındaydı. Okul seçimi ve statü kuralları için [Amerika dil okulu](/dil-okullari/amerika/) sayfasına bak.

> Son kontrol: Kasım 2026. Ücretler her akademik yıl güncellenir; başvurudan önce okulun ve kurumların resmî sayfasından teyit edin. Campus Global kendi program fiyatlarını bu sayfada yayımlamaz; teklif kalemler halinde ve yazılı gelir.

## İki resmî örnek

Aşağıdaki iki program yalnızca fiyatın ölçeğini göstermek için seçildi. Okulların kendi sayfalarında yayımlanan ücretleri aynen aktarıyoruz; bunlar bir öneri ya da ortaklık anlamına gelmez.

| Program | Süre ve yoğunluk | Ders ücreti | Başlıca ek kalemler |
|---|---|---|---|
| Pace University ELI, Intensive English (New York ve Westchester) | 7 hafta, haftada 18 saat (güz ve bahar) | 3.088 $ | Tam zamanlı kayıt 155 $ (tek sefer), genel kurum ücreti 200 $, teknoloji ücreti 55 $ (ilk oturum), kitap ders başına en fazla 60 $, F-1 için sağlık sigortası (tutarı henüz açıklanmamış) |
| Pace University ELI, Intensive English (yaz) | 6 hafta, haftada 18 saat | 2.656 $ | Aynı ek kalemler |
| Penn English Language Programs, Intensive Program (Philadelphia) | 7 hafta, haftada 20 akademik saat | 5.426 $ | Kurum ücretleri 726 $, sağlık sigortası 296 $, kayıt ücreti 90 $ |
| Penn English Language Programs, Intensive Program (Philadelphia) | 4 hafta, haftada 20 akademik saat | 3.133 $ | Kurum ücretleri 346 $, sağlık sigortası 148 $, kayıt ücreti 90 $ |

Penn kendi sayfasında 7 haftalık toplamı 6.538 dolar olarak veriyor (kayıt, ders, kurum ücretleri ve sigorta birlikte); bu tarife 2026 Yaz 2 oturumundan 2027 Yaz 1 oturumuna kadar geçerli ve art arda iki ya da daha fazla oturuma kayıtta ders ücreti düşüyor. Pace ise yaşam giderini oturum başına yaklaşık 5.000 dolar olarak tahmin ediyor; bu, okulun kendi tahminidir ve şehre, konaklamaya ve alışkanlıklara göre değişir.

## New York dil okulu fiyatları neden farklı okunur

Büyük şehirde ders ücretinin yanında kira ve ulaşım da bütçeyi belirler; iki teklifi karşılaştırırken yalnızca ders ücretine bakmak yanıltır. Şehre özgü notlar için [New York dil okulu](/dil-okullari/amerika/new-york/) sayfasına geç.

## Amerika’da dil eğitimi fiyatlarının dışında kalan kalemler

F-1 statüsü için okul sana I-20 verir; vize öncesinde ICE tablosundaki I-901 SEVIS ücretini (F-1 için 350 dolar) ödersin. Dışişleri ücret tarifesinde öğrenci vizesi başvuru ücreti 185 dolar olarak yazıyor; vize verilirse ülkeye göre ek bir düzenleme ücreti çıkabilir, toplamı konsolosluktan teyit et. Adımların tamamı [F-1 vizesi](/ulkeler/amerika/vize/) rehberinde. Konaklama, sigorta, uçuş ve günlük gider için [Amerika’da yaşam maliyeti](/ulkeler/amerika/yasam-maliyeti/) sayfasına, genel bir tablo için [bütçe hesaplama](/araclar/butce-hesaplama/?ulke=amerika) aracına bakabilirsin.

## Teklifi okurken sorulacaklar

Aynı programı iki okulda karşılaştırırken şu soruların cevabını yazılı al:

- Haftada kaç saat ders var ve bir ders saati kaç dakika?
- Ücret kaç haftaya yazılmış, çok oturumlu indirim var mı?
- Kayıt, kurum, materyal ve teknoloji ücretleri ders ücretine dahil mi?
- Sağlık sigortası zorunlu mu, okul poliçesi mi alınıyor, kapsamı ne?
- Konaklama ve havalimanı transferi fiyata dahil mi, depozito nedir?
- İptal, erteleme ve iade koşulları sözleşmeden önce yazılı mı?

## Fiyat hesaplama aracı

Elindeki teklifi kalemlere bölmek istersen [dil okulu fiyat hesaplama](/araclar/dil-okulu-fiyat-hesaplama/) aracını dene; çıkan rakamı yukarıdaki resmî örneklerle karşılaştır.

## Sonraki adım

Fiyatı gördükten sonra okulu doğru seçmek için [dil okulu seçimi](/rehber/dil-okulu-secimi/) rehberine geç; teklifini bize gönderirsen kalemlerini de bu şekilde okuyalım.
