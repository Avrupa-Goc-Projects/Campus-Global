---
# R050 /dil-okullari/ingiltere/londra/ (T05 city, P0, W4b). Batch İngiltere-dil-okullari-1+lise-1.
# No school list exists yet, so the page stays preview only (dataGaps city-school-list).
path: /dil-okullari/ingiltere/londra/
template: T05
register: R050
title: "Londra’da dil okulu: bölge, ulaşım ve bütçe | Campus Global"
description: "Londra dil okulu seçerken bölge, metro bölgeleri ve haftalık ulaşım tavanı bütçeyi nasıl değiştirir? Resmî TfL tarifeleriyle Londra şehir rehberi."
h1: "Londra’da dil okulu: Bölge ve ulaşım süresiyle başlar."
lead: "Okul, konaklama ve günlük rota Londra’da birbirine bağlı. Mesafeyi harita değil gerçek ulaşım süresi belirler; bölgeyi ve bütçeyi şimdi seçelim."
cardTitle: "Londra dil okulu"
cardText: "Bölge, ulaşım tavanı ve konaklama planı."
pill: "Dil okulu · Londra"
line: dil
country: ingiltere
city: londra
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Dil okulları", "/dil-okullari/"]
  - ["İngiltere", "/dil-okullari/ingiltere/"]
  - ["Londra", "/dil-okullari/ingiltere/londra/"]
priority: P0
phase: "1"
headTerm: "londra dil okulu"
supportingTerms: ["londra dil okulları", "londrada ingilizce kursu"]
reviewBy: 2027-02-01
updatedDate: 2026-11-10
publishedDate: 2026-11-04
dataGaps: ["city-school-list"]
sources:
  - { name: "Transport for London, Fare capping (günlük ve haftalık tavanlar)", url: "https://tfl.gov.uk/fares/find-fares/capping", accessed: 2026-11-04 }
  - { name: "Transport for London, 18+ Student Oyster photocard (uygunluk koşulları)", url: "https://tfl.gov.uk/fares/free-and-discounted-travel/18-plus-student-oyster-photocard", accessed: 2026-11-04 }
  - { name: "GOV.UK, Standard Visitor: visit to study", url: "https://www.gov.uk/standard-visitor/visit-to-study", accessed: 2026-11-04 }
sections:
  heads:
    facts: { title: "Londra’da dil okulu, kısaca" }
    chooser: { title: "Londra’da neye öncelik veriyorsun?", lead: "Okul ile konaklama arasındaki mesafe bütçeyi de zamanı da belirler. Birine dokun, ne anlama geldiğini görelim." }
    topics: { title: "Londra’ya özel notlar", lead: "Bölge, ulaşım tavanı, öğrenci indirimi ve sınav hazırlığı: dört başlıkta özet." }
    process: { title: "Londra için adım adım", lead: "Londra’da dil okulu için dört durak var, başvurudan derse başlamaya kadar; her durakta kendi sorusu var." }
    costs: { title: "Londra bütçesi, kalem kalem", lead: "Konaklama ve günlük yaşam maliyeti yüksek olabilir. Rakamları teklifte ayrı satırlar halinde, yazılı sunuyoruz." }
    faq: { title: "Londra hakkında sorulanlar", lead: "Maliyet, bölge seçimi ve sınav hazırlığı için kısa cevaplar." }
    related: { title: "Londra’yı başka açılardan da bak", lead: "İngiltere rehberi, fiyat sayfası ve konaklama." }
    lead: { title: "Londra için planını yazalım", lead: "Hedefini, seviyeni ve bütçeni paylaş; bölge ve okul kısa listeni hemen çıkaralım." }
  hero:
    railTitle: "İngiltere’ye gidenlerin hikâyeleri"
    trust:
      - { icon: landmark, text: "Müze, etkinlik ve okul çeşitliliği yüksek bir şehir" }
  stories: [gb_dil, mt_dil, ie_dil, veli]
  facts:
    - { value: "£44,70", label: "1-2. bölge haftalık ulaşım tavanı (TfL, yetişkin pay as you go, Kasım 2026)" }
    - { value: "£26,10", label: "yalnızca otobüs ve tramvay kullanana haftalık tavan (TfL)" }
    - { value: "14 hafta", label: "18+ Student Oyster için aynı kursta en az süre; haftada 15 ders saati şartı var" }
    - { value: "", label: "kurs ücreti (teklifte ayrı satır)", gap: "haftalık ücret aralığı" }
  chooser:
    qid: oncelik
    question: "Londra’da neyi öne alıyorsun?"
    options:
      - icon: home
        name: "Okula yakın yaşamak"
        hint: "Yolda az zaman harcamak istiyorum"
        detail: "Okula yakın yaşamak ulaşım süresini kısaltır ama bütçeyi artırabilir. Bölgeyi, metro hattını ve konaklamayı birlikte karşılaştırırız."
      - icon: route
        name: "Daha uzak, daha uygun bölge"
        hint: "Bütçeyi öne alıyorum"
        detail: "Uzak bölgeler konaklamayı rahatlatabilir ama ulaşım süresini uzatır. Günlük rutini gerçekçi hesaplarız: sabah yoğunluğu, aktarma ve güvenli dönüş saatleri dahil."
      - icon: clipboard-check
        name: "Sınav hazırlığı"
        hint: "IELTS ya da başka bir sınav hedefim var"
        detail: "Sınav merkezi ve deneme sınavı programı değerlendirmeye eklenir. Haftalık ulaşım kartı ve ders saatleri bu hesaba girer."
        link: { label: "IELTS rehberine bak", path: /sinavlar/ielts/ }
  topics:
    title: "Londra’ya özel notlar"
    items:
      - { icon: route, title: "Bölge ve ulaşım tavanı", body: "Transport for London, contactless ya da Oyster ile pay as you go yapanlara günlük ve haftalık tavan uyguluyor. Kasım 2026’da yetişkin tarifesinde haftalık tavan 1-2. bölge için £44,70, 1-3. bölge için £52,50, 1-4. bölge için £64,20 yazıyor.", checks: ["Her yolculukta giriş ve çıkış yap, aynı kartı ya da cihazı kullan; yoksa tavan uygulanmaz", "Okul ile konaklama arasındaki bölge sayısını teklif aşamasında sor"] }
      - { icon: wallet, title: "18+ Student Oyster indirimi", body: "Transport for London, dönem boyunca Londra’da yaşayan 18 yaş üstü öğrencilere yetişkin tarifeli dönemlik Travelcard ve Bus & Tram Pass biletlerinde %30 indirim veriyor. Ancak kurs, TfL programına kayıtlı bir okulda, haftada en az 15 saat ders içermeli ve aynı kurs en az 14 hafta sürmeli.", checks: ["Kısa dil kurslarının çoğu bu koşulu karşılamayabilir; okula önce sor", "Başvuru ancak kursa kayıt yaptırdıktan sonra yapılabiliyor; TfL £22 idari ücret alıyor"] }
      - { icon: bed-double, title: "Konaklama", body: "Aile yanı, yurt, rezidans ve paylaşımlı daire farklı maliyet ve sorumluluk yaratır. Yaz ve popüler dönemlerde yerler erken dolabilir.", checks: ["Depozito, iptal koşulu ve ulaşım süresini yazılı teyit et"] }
      - { icon: clipboard-check, title: "Sınav hazırlığı", body: "Sınav hedefin varsa sınav merkezi ve deneme sınavı programı değerlendirmeye eklenmeli.", checks: ["Sınav tarihini kurs bitişine kilitlemeden önce merkez kontenjanını kontrol et"] }
  process:
    variant: basic
    steps:
      - label: "Hedef ve bölge"
        studentQ: "Hangi bölgede kalmalıyım?"
        studentA: "Önce hedefini, bütçeni ve günlük rutinini soruyoruz. Okul ile konaklama arasındaki gerçek ulaşım süresine göre bölgeleri yazılı karşılaştırıyoruz."
        parentQ: "Çocuğumuz için hangi bölge uygun?"
        parentA: "Yaşına, ilk yurtdışı deneyimine ve eve dönüş saatlerine bakarız. Bölgeleri gerekçeleriyle gösteririz."
      - label: "Okul ve konaklama"
        studentQ: "Aile yanı mı rezidans mı?"
        studentA: "Aile yanı, yurt ve rezidans, paylaşımlı daireyi yan yana koyarız. Depozito, iptal ve ücret iadesi koşulları sözleşmeden önce yazılı gelir."
        parentQ: "Konaklamayı ne zaman netleştirmeliyiz?"
        parentA: "Kabul mektubu ve kurs tarihleri netleşince hemen. Popüler dönemlerde yerler erken dolabilir."
      - label: "Vize ve evrak"
        studentQ: "Vize süreci nasıl işliyor?"
        studentA: "Vize türü ve istenen belgeler eğitim süresine, pasaportuna ve okul belgelerine göre değişir. Güncel kuralları resmî kaynaklardan teyit ederiz; garanti vermeyiz."
        parentQ: "Evrak tarafında bize ne düşer?"
        parentA: "İstenecek mali belgeleri baştan söyleriz, randevu ve eksik evrak hatırlatmalarını takip ederiz. Kararı yetkili kurumlar verir."
      - label: "Varış"
        studentQ: "Şehre varınca ne olacak?"
        studentA: "Transfer, ilk gün ve oryantasyon notları hazır olur. Dönem boyunca ulaşabileceğin bir hat açık kalır."
        parentQ: "Orada nasıl haber alacağız?"
        parentA: "Okul yazışması ve evrak tek koordinatörde kalır; size de düzenli bilgi gelir."
  costs:
    title: "Londra teklifinde göreceğin kalemler"
    rows:
      - { label: "Kurs ücreti", note: "Genel, yoğun ya da sınav hazırlığı", value: null, gap: "haftalık ücret aralığı" }
      - { label: "Konaklama", note: "Bölgeye ve konaklama tipine göre", value: null, gap: "haftalık konaklama aralığı" }
      - { label: "Kayıt, materyal ve sınav denemesi", note: "Okula göre", value: null, gap: "ücret kalemleri" }
      - { label: "Ulaşım, 1-2. bölge haftalık tavan", note: "TfL, yetişkin pay as you go, Pazartesi-Pazar", value: "£44,70", kind: price }
      - { label: "Ulaşım, 1-3. bölge haftalık tavan", note: "TfL, yetişkin pay as you go, Pazartesi-Pazar", value: "£52,50", kind: price }
      - { label: "Sağlık sigortası, vize ve uçuş", note: "Kurs süresine ve sezona göre", value: null, gap: "tutar aralıkları" }
    footnote: "Tarifeler her yıl güncellenir; Kasım 2026’da TfL sayfasında yazan tutarlardır. Londra’da konaklama ve günlük harcama genellikle daha yüksek olabilir; okulun bölgesi, ulaşım hattı ve konaklama tipi maliyeti değiştirir."
  faqs:
    - dil/dil-okullari-ingiltere-londra--1
    - dil/dil-okullari-ingiltere-londra--2
    - dil/londra-bolge-secimi-neye-gore-yapilir
    - dil/londra-sinav-hazirligi-icin-neye-bakilir
  related:
    - /dil-okullari/ingiltere/
    - /dil-okullari/ingiltere/fiyatlar/
    - /dil-okullari/ingiltere/manchester/
    - /rehber/dil-okulu-konaklama/
---
Londra dil okulu seçerken en çok bütçeyi değiştiren şey ders ücreti değil, nerede yaşayacağın ve okula nasıl gideceğin. Şehir; bölgelerine, metro ve tren hatlarına göre çalışır, bu yüzden okul ile konaklama arasındaki mesafeyi harita yerine gerçek yolculuk süresi ve bölge sayısıyla okumak gerekir. İngiltere’nin genel çerçevesi için [İngiltere dil okulu](/dil-okullari/ingiltere/) sayfasına bak. Şehrin kendisi (nüfus, iklim, saat farkı ve kampüslerimizin semtleri) için [Londra şehir rehberine](/rehber/sehirler/londra/) bak.

> Son kontrol: Kasım 2026. Ulaşım tarifeleri ve vize kuralları değişebilir; başvurudan önce Transport for London ve GOV.UK sayfalarından teyit et.

## Londra dil okulları: bölgeyi okuldan önce seç

Londra’da dil okulları farklı bölgelere dağılmıştır ve şehir merkezine yakın olmak çoğu zaman konaklamayı pahalılaştırır. Bu yüzden önce haftalık bütçeni yaz, sonra okulun bulunduğu bölge ile yaşayabileceğin bölgeleri iki sütunda karşılaştır. Aradaki bölge sayısı, ulaşım tavanını doğrudan belirler.

Transport for London, Tube, DLR, London Overground, Elizabeth line ve National Rail için contactless ya da Oyster ile pay as you go kullanana günlük ve haftalık tavan uyguluyor. Kasım 2026’da sayfadaki yetişkin haftalık tavanları şöyle:

| Bölgeler | Haftalık tavan (Pazartesi-Pazar) |
|---|---|
| 1-2 | £44,70 |
| 1-3 | £52,50 |
| 1-4 | £64,20 |
| 1-5 | £76,40 |
| 1-6 | £81,60 |

Yalnızca otobüs ve tramvay kullanacaksan haftalık tavan £26,10. Tavanın çalışması için her yolculukta aynı kartla ya da cihazla giriş ve çıkış yapmak gerekiyor; çıkışı atlarsan tavan uygulanmayabilir.

## Londra’da İngilizce kursu için öğrenci indirimi var mı

TfL’in 18+ Student Oyster kartı, dönem boyunca Londra’da yaşayan 18 yaş üstü öğrencilere yetişkin tarifeli dönemlik Travelcard ve Bus & Tram Pass biletlerinde %30 indirim veriyor. Koşullar sıkı: okul TfL programına kayıtlı olmalı, kurs tam zamanlı olup haftada en az 15 ders saati içermeli, dersler yalnızca hafta içi (akşam dersleri hariç) olmalı ve aynı kurs en az 14 hafta sürmeli. Kısa kursların arka arkaya tekrarlanması bu süreyi doldurmuyor. Kısa dil kurslarının çoğu bu koşulu karşılamayabilir, bu yüzden uzun bir kursa kayıt olmadan önce okuldan yazılı teyit iste.

## Londra’da dil kursu için vize türü

Londra’da dil eğitimi için gereken vize, kursun süresine bağlı. Kursun 6 ayı aşmıyorsa ziyaretçi vizesiyle okunabiliyor; kurs 6 ile 11 ay arasındaysa kısa dönem öğrenim vizesi gerekiyor. Her ikisinde de çalışmak yasak, yani Londra’daki yüksek yaşam giderini çalışarak karşılama planı kurma. Süreye göre doğru vizeyi görmek için [İngiltere dil okulu vizesi](/dil-okullari/ingiltere/) bölümündeki tabloya bak.

## Londra dil okulu fiyatları: ders, konaklama ve ulaşım bütçesi

Haftalık ders ücreti, konaklama ve ulaşım ayrı satırlar. Resmî kaynaklı vize ve ulaşım tutarlarını [İngiltere dil okulu fiyatları](/dil-okullari/ingiltere/fiyatlar/) sayfasında bir arada bulursun; süreni girip toplamı görmek için [dil okulu fiyat hesaplama](/araclar/dil-okulu-fiyat-hesaplama/) aracını kullan. Konaklama türlerini karşılaştırmak için [dil okulu konaklama](/rehber/dil-okulu-konaklama/) rehberi işine yarar.

## Londra mı Manchester mı

Londra, okul çeşitliliği ve sınav merkezi seçeneğiyle öne çıkıyor; ama günlük giderler yüksek. Daha dengeli bir tempo arıyorsan [Manchester’da dil okulu](/dil-okullari/ingiltere/manchester/) sayfasına da bak. IELTS hedefin varsa [IELTS sınavı](/sinavlar/ielts/) rehberindeki formatı kurs programınla eşleştirerek düşün.

## Sonraki adım

Bölge ve bütçe netleştiyse vize adımlarını [İngiltere öğrenci vizesi](/ulkeler/ingiltere/vize/) rehberinden kontrol et.
