---
# R048 /dil-okullari/ingiltere/ (T04 spoke, P0, W4b). Batch İngiltere-dil-okullari-1+lise-1.
# WP-09: England language school page (T04), merged page. Sources: live /dil-okullari/ingiltere/,
# /dil-okullari/ingiltere-sehir/ and /dil-okullari/iskocya/ (301 map: birlestir). The merged content
# sits behind two anchors that exist in the built HTML: `sehir-title` (city chooser heading, the
# former ingiltere-sehir page) and `sehir-d3` (the Edinburgh and Glasgow panel, the former iskocya page).
# F2 (not in this build): /dil-okullari/ingiltere/edinburgh/.
path: /dil-okullari/ingiltere/
template: T04
register: R048
title: "İngiltere’de dil okulu: şehir, süre ve bütçe | Campus Global"
description: "İngiltere’de dil okulu: Londra, sahil kentleri, Manchester ve İskoçya arasında şehir, kurs süresi, konaklama ve bütçe kalemlerini birlikte seç."
cardTitle: "İngiltere dil okulu"
cardText: "Şehir, süre, vize türü ve bütçe kalemleri."
h1: "İngiltere’de dil okulu: Şehir bütçeni ve sınav planını belirler."
lead: "Şehir; bütçeni, sosyal pratiğini ve sınav planını belirler. Londra mı, sahil kenti mi, Manchester mı ya da İskoçya mı? Kursu ve konaklamayı şehre göre seçelim."
pill: "Dil okulları · Ülke rehberi"
line: dil
country: ingiltere
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Dil okulları", "/dil-okullari/"]
  - ["İngiltere", "/dil-okullari/ingiltere/"]
priority: P0
phase: "1"
legacyPaths:
  - /dil-okullari/ingiltere/
  - /dil-okullari/ingiltere-sehir/
  - /dil-okullari/iskocya/
mergedFrom:
  - { path: /dil-okullari/ingiltere-sehir/, anchor: sehir-title }
  - { path: /dil-okullari/iskocya/, anchor: sehir-d3 }
updatedDate: 2026-11-10
headTerm: "ingiltere dil okulu"
supportingTerms: ["ingilterede dil okulu", "ingilizce dil okulu yurtdışı", "en iyi ingiltere dil okulu şehirleri"]
ymyl: true
reviewBy: 2027-02-01
publishedDate: 2026-11-04
sources:
  - { name: "GOV.UK, Standard Visitor: visit to study (6 aya kadar kurslar)", url: "https://www.gov.uk/standard-visitor/visit-to-study", accessed: 2026-11-04 }
  - { name: "GOV.UK, Short-term study visa (6-11 aylık İngilizce kursları)", url: "https://www.gov.uk/study-visit-visa", accessed: 2026-11-04 }
  - { name: "GOV.UK, Short-term study visa: akredite kurum tanımı ve akreditasyon kuruluşları", url: "https://www.gov.uk/study-visit-visa/your-course", accessed: 2026-11-04 }
  - { name: "GOV.UK, Standard Visitor: yapılabilecek ve yapılamayacak işler", url: "https://www.gov.uk/standard-visitor", accessed: 2026-11-04 }
  - { name: "GOV.UK, Standard Visitor visa ücreti ve başvuru", url: "https://www.gov.uk/standard-visitor/apply-standard-visitor-visa", accessed: 2026-11-04 }
  - { name: "GOV.UK, Immigration Rules: Visitor visa national list", url: "https://www.gov.uk/guidance/immigration-rules/immigration-rules-appendix-visitor-visa-national-list", accessed: 2026-11-04 }
sections:
  heads:
    facts: { title: "İngiltere’de dil okulu, kısaca" }
    chooser: { title: "Hangi tip şehir sana yakın?", lead: "Şehir kararı, program kalitesi kadar önemli. Birine dokun, ne anlama geldiğini görelim." }
    topics: { title: "İngiltere’ye özel notlar", lead: "Karar vermeden önce bakman gereken başlıklar." }
    process: { title: "İngiltere için adım adım", lead: "Süreci dört durakta anlatalım: başvurudan derse başlamaya kadar. Her durağın en sık sorulan sorusu da burada." }
    costs: { title: "İngiltere bütçesi, kalem kalem", lead: "Okul ücreti tek başına yetmez. Rakamları, her kalem ayrı satırda ve yazılı olarak teklifte sunuyoruz." }
    faq: { title: "İngiltere hakkında sorulanlar", lead: "Şehir, İskoçya, konaklama ve üniversite geçişi üzerine kısa cevaplar." }
    related: { title: "İngiltere’yi başka açılardan da bak", lead: "Fiyat sayfası, şehir rehberi ve dilden sonraki adım." }
    lead: { title: "İngiltere için planını yazalım", lead: "Hedefini, seviyeni, şehir tercihini ve bütçeni paylaş; okul kısa listeni sana özel çıkaralım." }
  hero:
    railTitle: "İngiltere’ye gidenlerin hikâyeleri"
    trust:
      - { icon: scale, text: "Vize türü ve akredite okul kuralları resmî kaynaktan, garanti vermeden" }
  stories: [gb_dil, mt_dil, ie_dil, veli]
  facts:
    - { value: "6 aya kadar", label: "akredite bir okulda kurs, ziyaretçi vizesi kapsamında okunabilir" }
    - { value: "6-11 ay", label: "arası İngilizce kursları için kısa dönem öğrenim vizesi var" }
    - { value: "Akredite", label: "okul şartı: lisanslı sponsor ya da resmî akreditasyon listesi" }
    - { value: "", label: "kurs ücreti (teklifte ayrı satır)", gap: "haftalık ücret aralığı" }
  chooser:
    qid: sehir
    question: "Nasıl bir şehir istiyorsun?"
    options:
      - icon: landmark
        name: "Londra"
        hint: "Etkinlik, iş ağı ve okul çeşitliliği çok"
        detail: "Müze, etkinlik, iş ağı ve ulaşım seçenekleri güçlü; ama konaklama ve günlük yaşam maliyeti yüksek olabilir. Okul ile konaklama arasındaki mesafeyi haritada değil, gerçek ulaşım süresiyle ölçeriz."
        link: { label: "Londra rehberine bak", path: /dil-okullari/ingiltere/londra/ }
      - icon: waves
        name: "Brighton ve sahil kentleri"
        hint: "Daha rahat tempo, öğrenci atmosferi"
        detail: "Sahil yaşamı, yürünebilir alanlar ve öğrenci toplulukları konuşma pratiğini destekleyebilir. Yaz sezonunda konaklama talebi ve kalabalık artar; tarihi buna göre seç."
      - icon: building-2
        name: "Manchester"
        hint: "Dengeli maliyet, öğrenci şehri temposu"
        detail: "Kuzey İngiltere’de öğrenci şehri dinamiği ve kültür-sanat ortamı güçlü. Londra’ya göre daha yönetilebilir bir tempo arayanlar için uygun olabilir. Okulun bölgesine, konaklama ulaşımına ve havalimanı bağlantısına bakarız."
        link: { label: "Manchester rehberine bak", path: /dil-okullari/ingiltere/manchester/ }
      - icon: compass
        name: "Edinburgh ve Glasgow"
        hint: "İskoçya: tarihi doku, festival atmosferi"
        detail: "Edinburgh tarihi doku ve festival dönemiyle, Glasgow daha geniş şehir altyapısı ve sosyal çeşitlilikle öne çıkar. Festival ve yoğun sezonlarda konaklama erken dolabilir. Bölgesel aksan başta zorlayabilir, uzun vadede dinleme çeşitliliği sağlar. İskoçya Birleşik Krallık içinde olduğu için vize ve giriş koşullarını güncel resmî kaynaklardan kontrol ederiz."
  topics:
    title: "İngiltere’ye özel notlar"
    items:
      - { icon: layers, title: "Program çeşitliliği", body: "Genel, yoğun ve akademik İngilizce, IELTS hazırlığı, iş İngilizcesi ve üniversite öncesi hazırlık aynı ülkede bulunabilir. Modül yapısı okuldan okula değişir.", checks: ["Haftalık ders sayısı, yazma geri bildirimi ve speaking pratiğini tek tabloda karşılaştır"] }
      - { icon: clock, title: "Süre ve vize türü", body: "Kurs süresi, hangi vizeye ihtiyaç duyacağını belirler: 6 aya kadar kurslar ziyaretçi vizesiyle, 6 ile 11 ay arası İngilizce kursları kısa dönem öğrenim vizesiyle, daha uzun programlar Student vizesiyle planlanır.", checks: ["Kurs tarihlerini seçmeden önce resmî GOV.UK sayfasından teyit et", "Süre ilerlemeyi garanti etmez; sonucu başlangıç seviyen ve çalışma düzenin belirler"] }
      - { icon: bed-double, title: "Konaklama ve ulaşım", body: "Aile yanı günlük konuşma pratiği, yurt ve rezidans bağımsızlık ve akran çevresi sunar. Paylaşımlı daire uzun dönemde ekonomik görünebilir; depozito, fatura ve sözleşme sorumluluğu sende kalır.", checks: ["Londra gibi şehirlerde mesafeyi kilometreyle değil, gerçek ulaşım süresiyle ölç"] }
      - { icon: clipboard-check, title: "Sınav hazırlığı", body: "Hedefin sınavsa sınav merkezi, deneme sınavı takvimi ve yazma geri bildirimi belirleyici. Hedefin sosyal pratikse öğrenci topluluğu ve etkinlik ağına bak.", checks: ["Sabah genel İngilizce, öğleden sonra IELTS ya da birebir speaking desteği bazı öğrenciler için daha verimli"] }
      - { icon: school, title: "Üniversiteye geçiş", body: "Pathway ya da foundation tarihleriyle dil okulunun bitişi uyumlu olmalı. IELTS ya da TOEFL isteniyorsa sınav modülü ve merkez lojistiği baştan planlanır.", checks: ["Hedef kurumun güncel şartnamesini resmî kaynaktan doğrula"] }
      - { icon: wallet, title: "Bütçe kalemleri", body: "Kayıt, materyal, sınav denemesi, konaklama, yemek, ulaşım, sağlık sigortası ve vize giderleri okul ücretinin yanında hesaplanır.", checks: ["İptal, erteleme, okul değiştirme ve ücret iadesi koşullarını yazılı oku"] }
  process:
    variant: basic
    steps:
      - label: "Şehir ve okul"
        studentQ: "Londra mı Manchester mı, karar veremiyorum."
        studentA: "Önce hedefini soruyoruz: sınav mı, konuşma pratiği mi, üniversite hazırlığı mı? Şehir ve okul listesini buna ve bütçene göre daraltıyoruz."
        parentQ: "Çocuğumuz için hangi şehir daha uygun?"
        parentA: "Yaşına, ilk yurtdışı deneyimine ve okul ile konaklama arasındaki gerçek ulaşım süresine bakarız. Şehirleri yazılı karşılaştırmayla gösteririz."
      - label: "Kurs ve konaklama"
        studentQ: "Aile yanı mı rezidans mı?"
        studentA: "Aile yanı, yurt ve rezidans, paylaşımlı daireyi yan yana koyarız. Depozito, iptal ve ücret iadesi koşulları sözleşmeden önce yazılı gelir."
        parentQ: "Konaklamayı ne zaman netleştirmeliyiz?"
        parentA: "Kabul mektubu ve kurs tarihleri netleşince hemen. Yaz ve popüler şehirlerde yerler erken dolabildiği için seçenekleri erken karşılaştırırız."
      - label: "Vize ve evrak"
        studentQ: "Kısa dönem ziyaret ile öğrenci statüsü arasındaki fark ne?"
        studentA: "Fark kurs süresine, pasaportuna ve okulun verdiği belgelere göre değişir. Genel çerçeveyi ve resmî GOV.UK kaynaklarını gösteririz; kişisel göç tavsiyesi vermeyiz, garanti de vermeyiz."
        parentQ: "Evrak tarafında bize ne düşer?"
        parentA: "Okul belgelerini ve başvuru takvimini sizinle takip ederiz. Vize kararını yalnızca Birleşik Krallık makamları verir."
      - label: "Varış"
        studentQ: "Şehre varınca ne olacak?"
        studentA: "Transfer, ilk gün ve oryantasyon notları hazır olur. Okul değiştirmek ya da şubeler arası transfer gerekirse koşulları baştan yazılı sorarız."
        parentQ: "Orada nasıl haber alacağız?"
        parentA: "Okul yazışması ve evrak tek koordinatörde kalır; dönem boyunca ulaşabileceğiniz bir hat açık."
  costs:
    title: "İngiltere teklifinde göreceğin kalemler"
    rows:
      - { label: "Kurs ücreti", note: "Standart, yoğun ya da sınav hazırlığı", value: null, gap: "haftalık ücret aralığı" }
      - { label: "Konaklama", note: "Aile yanı, yurt, rezidans ya da paylaşımlı daire", value: null, gap: "haftalık konaklama aralığı" }
      - { label: "Kayıt, materyal ve sınav denemesi", note: "Okula göre değişir", value: null, gap: "ücret kalemleri" }
      - { label: "Ziyaretçi vizesi (6 aya kadar kurs)", note: "GOV.UK, Kasım 2026 itibarıyla", value: "£135", kind: price }
      - { label: "Kısa dönem öğrenim vizesi (6-11 ay)", note: "GOV.UK; sağlık harcı genellikle £776 olarak yazılıyor, ayrıca ödenir", value: "£228", kind: price }
      - { label: "Uçuş, sigorta ve günlük yaşam", note: "Kurs süresine, şehre ve sezona göre", value: null, gap: "tutar aralıkları" }
    footnote: "Ücretler çoğunlukla sterlinle yazılır. Vize tutarları değişebilir; başvurudan önce GOV.UK sayfasından teyit edin. İptal ve depozito koşulları teklifte yazılı yer alır."
  faqs:
    - dil/dil-okullari-ingiltere--1
    - dil/dil-okullari-ingiltere--2
    - dil/dil-okullari-ingiltere--3
    - dil/londra-disi-sehirler-gercekten-daha-uygun-maliyetli-mi
    - dil/edinburgh-mu-glasgow-mu-secilmeli
    - dil/ingilterede-konaklama-secimini-ne-zaman-yapmaliyim
    - dil/iskocya-vizesi-ingiltere-ile-ayni-midir
    - dil/okul-degistirmek-veya-sehir-transferi-mumkun-mu
  related:
    - /ulkeler/ingiltere/
    - /dil-okullari/ingiltere/fiyatlar/
    - /dil-okullari/ingiltere/londra/
    - /araclar/dil-okulu-fiyat-hesaplama/
---
İngiltere’de dil okulu seçmek, önce iki karara bağlı: kursun kaç hafta süreceği ve hangi şehirde olacağı. Süre, hangi vizeye ihtiyaç duyacağını belirler; şehir ise bütçeyi, konuşma pratiğini ve sınav planını. Ülkenin geneli için [İngiltere’de eğitim](/ulkeler/ingiltere/) sayfasına, maliyet kalemleri için [İngiltere dil okulu fiyatları](/dil-okullari/ingiltere/fiyatlar/) sayfasına bakabilirsin.

> Son kontrol: Kasım 2026. Vize kuralları ve ücretler değişebilir; başvurudan önce GOV.UK sayfalarından teyit et. Campus Global okul ve evrak sürecinde genel bilgi ve koordinasyon sağlar; Birleşik Krallık göç kararını yalnızca resmî makamlar verir, kişisel göç tavsiyesi vermiyoruz.

## İngiltere dil okulu vizesi: süreye göre üç yol

İngiltere’ye dil okuluna gitmek için gereken vize, kursun süresine bağlı. GOV.UK’e göre akredite bir kurumda alacağın kurs 6 ayı geçmiyorsa ziyaretçi vizesi (Standard Visitor) kapsamında okuyabilirsin. İngiltere’deki İngilizce kursun 6 aydan uzun ama 11 ayı geçmiyorsa kısa dönem öğrenim vizesi (Short-term study visa) gerekir. Daha uzun programlar için Student vizesi devreye girer. Türkiye vatandaşları, Birleşik Krallık’ın resmî vize listesinde yer aldığı için kısa kurslarda bile vizeyle başvurur.

| Kurs süresi | Vize türü | Resmî ücret (Kasım 2026) |
|---|---|---|
| 6 aya kadar | Ziyaretçi vizesi | £135 |
| 6 aydan uzun, en çok 11 ay | Kısa dönem öğrenim vizesi | £228 (sağlık harcı ayrıca, genellikle £776) |
| 11 aydan uzun | Student vizesi | Resmî sayfadan bakılır |

Bu iki vizede de çalışmak yasak: ziyaretçi vizesinde ücretli ya da ücretsiz iş yapılamaz, kısa dönem öğrenim vizesinde de iş ve staj yapılamaz. Yani dil okulunu çalışma planı olarak değil, eğitim planı olarak kurmak gerekir.

## Akredite İngiltere dil okulu nasıl anlaşılır

Her iki kısa vize yolunda da kursun akredite bir kurumda olması şart. GOV.UK’e göre akredite kurum, ya öğrenci sponsor lisansına sahip olur ya da Accreditation UK, British Accreditation Council, Ofsted, Independent Schools Inspectorate gibi resmî listelerde yer alır. Okul seçerken akreditasyon belgesini ve listedeki adını yazılı iste.

## En iyi İngiltere dil okulu şehirleri: sana uyanı seç

“En iyi” şehir yok, sana uyan şehir var. [Londra’da dil okulu](/dil-okullari/ingiltere/londra/) seçeneği geniş, ama konaklama ve ulaşım maliyeti yüksek olabilir; bölgeyi ve metro hattını okula göre değerlendirmek gerekir. [Manchester’da dil okulu](/dil-okullari/ingiltere/manchester/) daha dengeli bir tempo arayanlar için bir alternatif. [Bristol](/rehber/sehirler/bristol/) iki üniversitesi olan ve Londra dışında sayıldığı için öğrenci vizesinde aylık para şartı daha düşük kalan bir şehir; okul ve fiyat için [International House Bristol](/dil-okullari/ingiltere/bristol/international-house-bristol/) sayfasına bak. Sahil kentleri daha sakin bir öğrenci hayatı, Edinburgh ve Glasgow ise farklı bir kültürel doku sunar. Karar vermeden önce okul ile konaklama arasındaki gerçek yol süresini ölç. Resmî şehir listesi ve şehir nüfusları için [İngiltere şehirleri](/rehber/ulkeler/ingiltere/sehirler/) sayfasına bak. İskoçya’da dil, para birimi ve vize kuralı için [İskoçya rehberine](/rehber/ulkeler/iskocya/) bak.

## İngilizce dil okulu yurtdışı seçenekleri içinde İngiltere

İngiltere’yi seçmek; İngiliz aksanı, sınav merkezi çeşitliliği ve üniversite öncesi hazırlık planlarıyla uyum açısından mantıklı olabilir. Alternatifleri yan yana görmek için [diğer ülkelerdeki dil okullarına](/dil-okullari/) göz at. Hedefin IELTS ise [IELTS sınavı](/sinavlar/ielts/) sayfasında formatı ve hazırlık planını bulursun; kurs süresini de sınav tarihine göre geriye doğru kur. İngiliz ve Amerikan İngilizcesi arasındaki farkları örneklerle [İngiltere İngilizcesi ve Amerikan İngilizcesi](/rehber/ingiltere-ingilizcesi-amerikan-ingilizcesi/) rehberinde anlattık.

## Bütçeyi kalemlere ayırarak kur

Kurs ücreti tek başına yetmez. Konaklama, kayıt ve materyal, sınav denemesi, uçuş, sigorta ve günlük yaşam ayrı satırlar. Bu kalemleri kendi süreni girerek görmek için [dil okulu fiyat hesaplama](/araclar/dil-okulu-fiyat-hesaplama/) aracını kullanabilirsin. Dil okulundan sonra üniversiteye geçmeyi düşünüyorsan [İngiltere’de üniversite okumak](/universite/ingiltere/) sayfasındaki takvimle kurs bitişini uyumlu tut.

## Sonraki adım

Şehir ve süre kararını verdiysen vize adımlarına [İngiltere dil okulu vizesi](/ulkeler/ingiltere/vize/) rehberinden devam et.
