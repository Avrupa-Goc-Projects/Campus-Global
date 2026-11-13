---
# R049 /dil-okullari/ingiltere/fiyatlar/ (T06 price, P0, W4b). Batch İngiltere-dil-okullari-1+lise-1.
path: /dil-okullari/ingiltere/fiyatlar/
template: T06
register: R049
title: "İngiltere dil okulu fiyatları 2026: kalemler | Campus Global"
description: "İngiltere dil okulu fiyatları hangi kalemlerden oluşur? Resmî vize ücretleri, örnek haftalık ders ücreti, Londra ulaşım tavanı ve süreye göre bütçe."
cardTitle: "İngiltere dil okulu fiyatları"
cardText: "Ders, konaklama, vize ve ulaşım kalemleri."
h1: "İngiltere dil okulu fiyatları 2026: hangi kalem ne kadar tutar?"
lead: "İngiltere’de dil okulu bütçesi haftalık ders ücretinden, konaklamadan, vize harçlarından ve günlük yaşamdan oluşur. Resmî rakamları burada, süreye göre hesabı araçta gör."
pill: "Dil okulu · İngiltere fiyatları"
line: dil
country: ingiltere
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Dil okulları", "/dil-okullari/"]
  - ["İngiltere", "/dil-okullari/ingiltere/"]
  - ["Fiyatlar", "/dil-okullari/ingiltere/fiyatlar/"]
priority: P0
phase: "1"
headTerm: "ingiltere dil okulu fiyatları"
supportingTerms: ["ingilterede dil okulu fiyatları", "ingiltere dil okulu ücretleri"]
ymyl: true
reviewBy: 2027-02-01
updatedDate: 2026-11-10
publishedDate: 2026-11-04
dataGaps: ["price-matrix"]
sources:
  - { name: "University of Manchester, University Centre for Academic English: genel İngilizce kursu tarih ve ücretleri 2026/27", url: "https://www.ucae.manchester.ac.uk/study/general-english-language-skills/dates-and-fees/", accessed: 2026-11-04 }
  - { name: "GOV.UK, Short-term study visa (6-11 aylık İngilizce kursları): ücret ve sağlık harcı", url: "https://www.gov.uk/study-visit-visa", accessed: 2026-11-04 }
  - { name: "GOV.UK, Standard Visitor visa ücreti", url: "https://www.gov.uk/standard-visitor/apply-standard-visitor-visa", accessed: 2026-11-04 }
  - { name: "Transport for London, Fare capping (günlük ve haftalık tavan)", url: "https://tfl.gov.uk/fares/find-fares/capping", accessed: 2026-11-04 }
sections:
  heads:
    facts: { title: "İngiltere bütçesi, kısaca" }
    costs: { title: "İngiltere fiyatı: her kalem ayrı satırda", lead: "Resmî kaynağı olan kalemlerde tutar var; okul teklifine bağlı kalemler teklifle netleşir." }
    topics: { title: "Fiyatı ne belirler?", lead: "Aynı şehirde bile iki teklif arasındaki fark çoğu zaman şu başlıklardan gelir." }
    faq: { title: "Fiyatla ilgili sorulanlar", lead: "Okul fiyatı, süre, vize harcı ve konaklama hakkında en çok sorulanlar." }
    related: { title: "Buradan nereye?", lead: "Hesaplama aracı, ülke rehberi ve diğer fiyat sayfaları." }
  facts:
    - { value: "£430", label: "haftalık ders ücreti: Manchester Üniversitesi genel İngilizce kursu, 2026/27, konaklama hariç" }
    - { value: "£135", label: "ziyaretçi vizesi, 6 aya kadar kurslar için (GOV.UK)" }
    - { value: "£228", label: "kısa dönem öğrenim vizesi, 6-11 aylık İngilizce kursları (GOV.UK)" }
    - { value: "", label: "haftalık konaklama ücreti tipine ve şehre göre değişir", gap: "konaklama aralığı" }
  topics:
    title: "Fiyatı ne belirler?"
    items:
      - { icon: calendar-range, title: "Süre ve ders yoğunluğu", body: "Haftalık ücret, haftadaki ders saatine ve kaç hafta kalacağına göre değişir. Manchester Üniversitesi’nin yayımladığı ücret, haftada 18 saate kadar eğitmenli ders için geçerli; başka okulda saat sayısı ve içerik farklı olabilir.", checks: ["Teklifleri haftalık ders saatine bölerek karşılaştır"] }
      - { icon: bed-double, title: "Konaklama tipi", body: "Öğrenci yurdu, rezidans, paylaşımlı daire ve bazı programlarda aile yanı değerlendirilebilir. Depozito, giriş ve çıkış tarihleri, yemek planı ve okula uzaklık yazılı olarak kontrol edilmelidir.", checks: ["Manchester Üniversitesi’nin kurs ücreti konaklamayı içermiyor, benzer şekilde sorulmalı"] }
      - { icon: map-pin, title: "Şehir ve ulaşım", body: "Londra’da günlük ulaşım ayrı bir bütçe kalemidir. Transport for London, pay as you go kullanıma günlük ve haftalık tavan uyguluyor; hangi bölgelerde yaşadığın ve okula gittiğin tavanı belirler.", checks: ["Okul ile konaklama arasındaki bölge sayısını teklif aşamasında sor"] }
      - { icon: receipt, title: "Okul fiyatı dışındakiler", body: "Kayıt, materyal ve sınav ücretleri, konaklama depozitosu, uçuş, seyahat sigortası, vize harçları ve günlük yaşam gideri bütçeye ayrıca eklenir.", checks: ["Teklifte dahil olanla olmayanı satır satır yazdır"] }
  costs:
    title: "İngiltere bütçesinde göreceğin kalemler"
    rows:
      - { label: "Haftalık ders ücreti, örnek: Manchester Üniversitesi", note: "Genel İngilizce kursu, haftada 18 saate kadar ders, konaklama hariç, 2026/27", value: "£430", kind: price }
      - { label: "Haftalık ders ücreti, okul teklifleri", note: "Okula ve ders yoğunluğuna göre", value: null, gap: "haftalık ücret" }
      - { label: "Konaklama", note: "Tipine göre haftalık; depozito ayrıca", value: null, gap: "haftalık konaklama" }
      - { label: "Kayıt ve materyal ücreti", note: "Bir kez ödenir", value: null, gap: "tutar" }
      - { label: "Ziyaretçi vizesi", note: "6 aya kadar kurslar, GOV.UK", value: "£135", kind: price }
      - { label: "Kısa dönem öğrenim vizesi", note: "6-11 aylık İngilizce kursları, GOV.UK", value: "£228", kind: price }
      - { label: "Sağlık harcı (kısa dönem öğrenim vizesi)", note: "GOV.UK sayfasında genellikle bu tutar yazıyor", value: "£776", kind: price }
      - { label: "Londra’da ulaşım, 1-2. bölge haftalık tavan", note: "Transport for London, yetişkin pay as you go, Pazartesi-Pazar", value: "£44,70", kind: price }
    footnote: "Tutarlar Kasım 2026’da ilgili resmî sayfalarda yazan değerlerdir ve değişebilir; başvurudan önce teyit edin. £430 tek bir üniversite merkezinin yayımlanmış ücretidir, İngiltere ortalaması değildir. Kesin okul teklifi onay ve görüşmeyle netleşir; kur sonucu değiştirir."
  faqs:
    - dil/dil-okullari-ingiltere-fiyatlar--1
    - dil/dil-okullari-ingiltere-fiyatlar--2
    - dil/dil-okullari-ingiltere-fiyatlar--3
    - dil/londra-disi-sehirler-gercekten-daha-uygun-maliyetli-mi
    - dil/okul-fiyati-disinda-hangi-kalemleri-butceye-eklemeliyim
  related:
    - /dil-okullari/ingiltere/
    - /araclar/dil-okulu-fiyat-hesaplama/
    - /dil-okullari/fiyatlar/
    - /dil-okullari/ingiltere/londra/
---
İngiltere dil okulu fiyatları tek bir rakamdan oluşmaz: haftalık ders ücreti, konaklama, vize harçları ve şehirdeki günlük giderler ayrı kalemlerdir. Kamuya açık bir örnek vermek gerekirse Manchester Üniversitesi’nin genel İngilizce kursu 2026/27 için haftalık £430, haftada 18 saate kadar eğitmenli ders ve konaklama hariç. Bu, bir üniversite merkezinin yayımlanmış ücretidir; özel dil okullarının fiyatları farklı olabilir ve teklif aldığında kalemler tek tek karşılaştırılmalıdır. Ülkenin genel çerçevesi için [İngiltere dil okulu](/dil-okullari/ingiltere/) sayfasına bakabilirsin.

> Son kontrol: Kasım 2026. Aşağıdaki tutarlar GOV.UK, Transport for London ve Manchester Üniversitesi sayfalarından alındı; kur ve tarifeler değişebilir. Başvurudan önce resmî sayfaları yeniden kontrol et.

## İngiltere’de dil okulu fiyatları: ders ücretini nasıl okumalı

İngiltere dil kursu fiyatları okula, haftalık ders saatine ve kurs süresine göre değişir; haftalık ücreti tek başına karşılaştırmak yanıltır. Aynı tutar bir okulda haftada 15 saat, başka bir okulda 25 saat ders anlamına gelebilir. Manchester örneğinde ücret, haftada 18 saate kadar eğitmenli çalışmaya dayanıyor. Kursun kaç haftalık seçenekleri olduğuna da bak: aynı örnekte 2026/27 için yayımlanan başlangıçlarda seçenekler 5 haftadan başlıyor ve başlangıç tarihine göre en çok 20 haftaya çıkıyor.

Örnek bir hesap: haftalık £430 üzerinden 8 hafta £3.440, 12 hafta £5.160 eder. Bu yalnızca ders ücretidir; konaklama, vize, uçuş, sigorta ve günlük yaşam üstüne eklenir. Kendi sürene göre hesaplamak için [dil okulu fiyat hesaplama](/araclar/dil-okulu-fiyat-hesaplama/) aracını kullanabilirsin.

## İngiltere’de 3 aylık dil eğitimi fiyatları ne tutar?

3 aylık bir kursu, teklifte yazan hafta sayısıyla hesapla. Yukarıdaki örnek hesapta 12 haftalık satır, 3 aylık bir kursa en yakın olanıdır; konaklama, vize, uçuş, sigorta ve günlük yaşam bunun üstüne eklenir. Kurs 6 ayı geçmediği için ziyaretçi vizesi (£135) kapsamında kalır.

## İngiltere’de 2 haftalık dil kursu fiyatları

Bu sayfadaki Manchester Üniversitesi örneğinde yayımlanan başlangıçlar 5 haftadan başlıyor; bu kaynaktan 2 haftalık bir kurs için ders ücreti çıkaramıyoruz. İngiltere’de 2 haftalık dil kursu fiyatlarını okulun kendi fiyat listesinden ya da yazılı tekliften öğren. Ziyaretçi vizesi (£135) 6 aya kadar kurslar için geçerlidir ve kurs ücretinin dışında ayrı bir kalemdir.

## İngiltere dil okulu ücretleri dışında kalan resmî harçlar

Kurs 6 ayı geçmiyorsa ziyaretçi vizesi başvurusu için GOV.UK’te £135 yazıyor. Kurs 6 ay ile 11 ay arasındaysa kısa dönem öğrenim vizesi £228; GOV.UK ayrıca sağlık harcının genellikle £776 olduğunu belirtiyor. Bu iki vizede de çalışma izni yok, bu yüzden dil okulunu çalışarak finanse etmeyi planlama.

## Londra dil okulu fiyatları ve şehir etkisi

Londra’da ders ücretinden çok konaklama ve günlük yaşam belirleyici olur. Ulaşım için Transport for London, pay as you go kullanıma günlük ve haftalık tavan uyguluyor: Kasım 2026’da sayfada yetişkin tarifesiyle 1-2. bölge için haftalık tavan £44,70, 1-3. bölge için £52,50 yazıyor. Yaşadığın bölge ne kadar dışarıdaysa bu kalem o kadar büyür. Bölge ve okul seçimi için [Londra dil okulu fiyatları](/dil-okullari/ingiltere/londra/) sayfasındaki yöntemi izle.

## Başka ülkelerle karşılaştırırken

Başka ülkelerle kıyaslıyorsan, aynı kalemleri aynı sırayla yazdığından emin ol. [Dil okulu fiyatları](/dil-okullari/fiyatlar/) sayfası ülkelerden bağımsız çerçeveyi veriyor. Toplam yaşam gideri için ayrıca [İngiltere’de yaşam maliyeti](/ulkeler/ingiltere/yasam-maliyeti/) rehberine ve [bütçe hesaplama](/araclar/butce-hesaplama/?ulke=ingiltere) aracına bak.

## Sonraki adım

Bütçeni çıkardıysan, vize adımlarını [İngiltere öğrenci vizesi](/ulkeler/ingiltere/vize/) rehberinden kontrol et.
