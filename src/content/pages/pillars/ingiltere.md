---
# WP-20 / R042: /ulkeler/ingiltere/ (T03, P0, W4b). Retargeted to "ingilterede eğitim". Batch İngiltere-ulkeler-1.
# Preview only until the client confirms the lines served per country (Q5, `line-confirmation`).
path: /ulkeler/ingiltere/
template: T03
register: R042
title: "İngiltere eğitim danışmanlığı: yol haritası | Campus Global"
description: "İngiltere eğitim danışmanlığı: dil okulu, lisans, yüksek lisans, lise ve yaz okulu yolları. Hangi yol kime uyar, UCAS, vize ve bütçe nasıl planlanır?"
h1: "İngiltere eğitim danışmanlığı: önce programı, sonra şehri seç."
lead: "Dil okulundan lisansa, liseden yaz okuluna geniş bir seçenek var. Hangi programın sana uyduğunu, takvimi ve bütçeyi tek sayfada görüp doğru ülke sayfasına geç."
pill: "Ülke rehberi · İngiltere"
country: ingiltere
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Ülkeler", "/ulkeler/"]
  - ["İngiltere", "/ulkeler/ingiltere/"]
priority: P0
phase: "2"
updatedDate: 2026-11-10
publishedDate: 2026-11-04
headTerm: "ingiltere eğitim danışmanlığı"
supportingTerms: ["ingilterede eğitim", "ingilterede okumak", "ingiltere eğitim sistemi", "ingiltere eğitim"]
reviewBy: 2027-02-01
cardTitle: "İngiltere"
cardText: "Programlar, UCAS, vize ve bütçe, tek sayfada."
sources:
  - { name: "GOV.UK, Student visa (kimler başvurur, ücret, süre)", url: "https://www.gov.uk/student-visa", accessed: 2026-11-04 }
  - { name: "GOV.UK, Student visa: para şartı", url: "https://www.gov.uk/student-visa/money", accessed: 2026-11-04 }
  - { name: "GOV.UK, Student visa: İngilizce bilgisi şartı", url: "https://www.gov.uk/student-visa/knowledge-of-english", accessed: 2026-11-04 }
  - { name: "GOV.UK, Standard Visitor ile eğitim (6 aya kadar kurslar)", url: "https://www.gov.uk/standard-visitor/visit-to-study", accessed: 2026-11-04 }
  - { name: "GOV.UK, Short-term study visa (6-11 ay İngilizce kursları)", url: "https://www.gov.uk/study-visit-visa", accessed: 2026-11-04 }
  - { name: "GOV.UK, Immigration Health Surcharge tutarları", url: "https://www.gov.uk/healthcare-immigration-application/how-much-pay", accessed: 2026-11-04 }
  - { name: "UKCISA, öğrenciler için konaklama türleri (bağımsız hayır kurumu)", url: "https://www.ukcisa.org.uk/student-advice/life-in-the-uk/accommodation/", accessed: 2026-11-04 }
dataGaps:
  - line-confirmation
sections:
  heads:
    facts: { title: "İngiltere’de eğitim, kısaca" }
    chooser: { title: "Hangi program seni ilgilendiriyor?", lead: "Birine dokun, İngiltere’de ne anlama geldiğini görelim; ilgili sayfaya oradan geçebilirsin." }
    topics: { title: "İngiltere’ye özel olanlar", lead: "Programdan bağımsız olarak planı etkileyen başlıklar." }
    process: { title: "İngiltere için adım adım", lead: "İngiltere’de eğitim için dört durak var, başvurudan yerleşmeye kadar; her durakta kendi sorusu var." }
    costs: { title: "İngiltere bütçesi, kalem kalem", lead: "Program ne olursa olsun bütçe okul ücretinden fazlasını içerir. Tabloyu şu başlıklarla kuruyoruz." }
    faq: { title: "İngiltere hakkında sorulanlar", lead: "Ülke seçimi, vize ve konaklama üzerine kısa cevaplar." }
    related: { title: "İngiltere’de bir sonraki adım", lead: "Vize, bütçe, lisans ve UCAS rehberleri." }
    lead: { title: "İngiltere için planını yazalım", lead: "Programını, seviyeni, hedef şehrini ve bütçeni paylaş; yol haritasını senin için çıkaralım." }
  stories: [gb_dil, gb_lisans, gb_yl, veli]
  hero:
    railTitle: "İngiltere’ye gidenlerin hikâyeleri"
    trust:
      - { icon: calendar-days, text: "Başvuru, dil sınavı ve vize tek takvimde" }
  facts:
    - { value: "6", label: "program türü: dil okulu, lisans, yüksek lisans, lise, yaz okulu, sertifika" }
    - { value: "UCAS", label: "lisans başvurularının merkezi sistemi; tercih sayısı sınırlı" }
    - { value: "£", label: "ücretler çoğunlukla sterlinle yazılır, kur farkı bütçeyi etkiler" }
  chooser:
    qid: ukulke
    question: "İngiltere’de ne yapmayı düşünüyorsun?"
    options:
      - icon: languages
        name: "Dil okulu"
        hint: "İngilizceni yerinde geliştir"
        detail: "Genel, yoğun, akademik ya da sınav odaklı programlar bulunur. Şehir, konaklama ve süre aynı anda seçilir; kısa ve uzun programların hedefi farklıdır."
        link: { label: "İngiltere dil okulu sayfası", path: /dil-okullari/ingiltere/ }
      - icon: graduation-cap
        name: "Üniversite (lisans)"
        hint: "UCAS, foundation ya da doğrudan birinci sınıf"
        detail: "Lisans başvurusu UCAS üzerinden yürür. Diploman ve derslerine göre doğrudan birinci sınıf ya da foundation yılı gündeme gelebilir. Kabul çoğu zaman not ve dil şartına bağlı bir offer olarak gelir."
        link: { label: "İngiltere üniversite sayfası", path: /universite/ingiltere/ }
      - icon: book-open
        name: "Yüksek lisans"
        hint: "Kabul şartları programa göre değişir"
        detail: "Master başvurusunda not ortalaması, dil kanıtı, referans ve kişisel metin bir bütün olarak değerlendirilir; şartlar üniversiteye göre değişir."
        link: { label: "İngiltere yüksek lisans sayfası", path: /yuksek-lisans/ingiltere/ }
      - icon: school
        name: "Lise"
        hint: "Yatılı okul ve A-Level yolu"
        detail: "Lise döneminde okul seçimi, program türü (A-Level, IB gibi) ve üniversite hedefi aynı anda düşünülür. Yaş ve gözetim koşulları okul seçiminin ayrı bir parçasıdır."
        link: { label: "İngiltere lise sayfası", path: /lise/ingiltere/ }
      - icon: sun
        name: "Yaz okulu"
        hint: "Kısa süreli program, tatil dönemi"
        detail: "Dil, sosyal aktivite ve kısa akademik içerik birleşebilir; yerler erken dolabildiği için tarihi erken belirle."
        link: { label: "İngiltere yaz okulu sayfası", path: /yaz-okulu/ingiltere/ }
      - icon: file-text
        name: "Diploma ve sertifika"
        hint: "Meslekî ya da kısa akademik programlar"
        detail: "Sertifika programları süre ve düzey açısından çok farklıdır; lisansa geçişe izin verip vermediği baştan sorulur."
        link: { label: "İngiltere sertifika sayfası", path: /sertifika/ingiltere/ }
  topics:
    title: "İngiltere’ye özel olanlar"
    items:
      - { icon: clipboard-check, title: "UCAS ve offer", body: "Lisans başvuruları UCAS üzerinden yapılır ve tercih sayısı sınırlıdır. Kabul çoğu zaman not ve dil şartına bağlı bir koşullu offer olarak gelir.", checks: ["Her bölümün güncel şartını üniversitenin kendi sayfasından teyit et"] }
      - { icon: languages, title: "Dil şartı", body: "Bölüme göre IELTS ya da eşdeğeri istenir; toplam skor kadar bölüm alt skorları da önemlidir. Sınav tarihini başvuru takvimine göre geriye doğru kur.", checks: ["Tekrar sınavı için takvimde tampon bırak"] }
      - { icon: map-pin, title: "Şehir seçimi", body: "Londra okul çeşitliliğiyle öne çıkar ama yaşam maliyeti yüksek olabilir; Londra dışı şehirler ve İskoçya bütçeyi değiştirir.", checks: ["İskoçya’daki bir üniversiteyi düşünüyorsan program süresini ve giriş şartlarını üniversitenin kendi sayfasından kontrol et"] }
      - { icon: bed-double, title: "Konaklama", body: "Aile yanı, yurt, rezidans ve paylaşımlı daire seçenekleri vardır; depozito ve iptal koşullarını yazılı oku.", checks: ["Okul ile konaklama arasındaki gerçek ulaşım süresini ölç"] }
      - { icon: file-check, title: "Vize ve evrak", body: "Vize türü eğitim süresine ve programa göre değişir; kararı yetkili kurum verir.", checks: ["Kısa dönem ziyaret ile öğrenci statüsü arasındaki farkı baştan ayırt et"] }
      - { icon: briefcase, title: "Çalışma ve sonrası", body: "Öğrenci statüsüyle çalışma hakkı ve mezuniyet sonrası seçenekler politika güncellemelerine bağlıdır. Bu bilgi bütçede garantili gelir olarak yazılmaz.", checks: ["Güncel kuralı resmî göçmenlik kaynağından doğrula"] }
  process:
    variant: basic
    steps:
      - label: "Hedef ve program"
        studentQ: "İngiltere bana uyar mı?"
        studentA: "Önce hedefini soruyoruz: dil mi, lisans mı, yüksek lisans mı? Programı, bütçeni ve takvimini birlikte okuruz."
        parentQ: "Çocuğumuz için hangi program uygun?"
        parentA: "Yaşına, seviyesine ve ilk yurtdışı deneyimine bakarız. Seçenekleri okul ve konaklama koşullarıyla yazılı sunarız."
      - label: "Okul ve şehir"
        studentQ: "Londra mı başka şehir mi?"
        studentA: "Bütçeni, beklentini ve sınav planını şehirle eşleştiririz."
        parentQ: "Güvenlik ve konaklamayı nasıl değerlendiriyorsunuz?"
        parentA: "Konaklama türlerini, okulun refah ve gözetim uygulamalarını ve acil durum iletişimini sözleşmeden önce yazılı netleştiririz."
      - label: "Başvuru ve vize"
        studentQ: "Evrak ve vize tarafında ne gerekiyor?"
        studentA: "Kabul belgesi, mali belge ve dil kanıtını tek takvimde topluyoruz. Vize kuralını resmî kaynaktan teyit ederiz; sonuç garantisi vermeyiz."
        parentQ: "Evrak tarafında bize ne düşer?"
        parentA: "İstenecek mali belgeleri baştan söyleriz, randevu ve eksik evrak hatırlatmalarını takip ederiz. Kararı yetkili kurumlar verir."
      - label: "Varış"
        studentQ: "İlk gün ne olacak?"
        studentA: "Transfer, oryantasyon ve ilk hafta notları hazır olur. Okul ya da konaklama sorun çıkarırsa kime yazacağını bilirsin."
        parentQ: "Orada nasıl haber alacağız?"
        parentA: "Dönem boyunca ulaşabileceğiniz tek bir koordinatör hattı açık kalır."
  costs:
    title: "İngiltere teklifinde göreceğin kalemler"
    rows:
      - { label: "Okul ücreti", note: "Programa ve süreye göre", value: null, gap: "güncel ücret aralığı" }
      - { label: "Konaklama", note: "Aile yanı, yurt, rezidans ya da paylaşımlı daire", value: null, gap: "konaklama aralığı" }
      - { label: "Student visa ücreti", note: "Ülke dışından yapılan başvuru", value: "558 £", kind: price }
      - { label: "Sağlık ücreti (IHS)", note: "Öğrenciler için yıllık", value: "776 £", kind: price }
      - { label: "Vize için aylık yaşam gideri kanıtı", note: "Londra kursları, en çok 9 ay (Londra dışı: 1.171 £)", value: "1.529 £", kind: price }
      - { label: "Ulaşım ve günlük yaşam", note: "Şehre göre", value: null, gap: "aylık yaşam gideri" }
    footnote: "Resmî tutarlar GOV.UK kaynaklıdır (Kasım 2026 itibarıyla; başvurudan önce teyit edin). Okul ücreti ve kira okul teklifinden doğrulanmadan yazılmaz. Ücretler çoğunlukla sterlinle yazılır."
  faqs:
    - genel/ulkeler-ingiltere--1
    - genel/ulkeler-ingiltere--2
    - genel/ulkeler-ingiltere--3
    - genel/ulkeler-ingiltere--4
    - genel/ulkeler-ingiltere--5
  related:
    - /ulkeler/ingiltere/vize/
    - /ulkeler/ingiltere/yasam-maliyeti/
    - /universite/ingiltere/
    - /universite/ingiltere/ucas/
---
İngiltere’de okumanın tek bir kapısı yok: dil okulu, lisans, yüksek lisans, lise ve yaz okulu ayrı yollardır ve her birinin başvuru takvimi, dil şartı ve vizesi farklıdır. Önce hangi yolu istediğine karar ver, sonra şehri ve bütçeyi o yola göre kur. Yola özel ayrıntılar yukarıdaki seçiciden ilgili sayfalara açılır.

## İngiltere eğitim sistemi nasıl işler

Sistem aşamalıdır: lise döneminde A-Level ya da IB gibi programlar, ardından lisans, sonra yüksek lisans. Aşama, başvuru kanalını ve vizeyi belirler. Lise seviyesi için [İngiltere lise](/lise/ingiltere/) sayfasına bak; üniversite aşaması aşağıda. Ülkenin kendisini (başkent, saat farkı, para birimi, nüfus ve Birleşik Krallık farkı) [İngiltere ülke rehberinde](/rehber/ulkeler/ingiltere/) topladık.

## Hangi yol kime uyar

Lisans için başvuru, UCAS adı verilen merkezi sistemden yürür; ayrıntıları [UCAS başvurusu](/universite/ingiltere/ucas/) rehberinde bulabilirsin. Önceki eğitimin doğrudan birinci sınıfa yetmiyorsa [foundation programı](/universite/ingiltere/foundation/) bir yol olabilir. Yüksek lisansta kurumun kendi şartları belirleyici olur.

## Hangi vize türü gerekir

Lisans, yüksek lisans ve altı aydan uzun akademik programlar için Student visa gerekir. Akredite kurumlarda en çok 6 aylık kurslar, dil kursları dahil, ziyaretçi vizesiyle alınabilir; 6 aydan uzun ve en fazla 11 ay süren İngilizce kursları için ise Short-term study visa vardır (GOV.UK, Kasım 2026 itibarıyla). Student visa başvurusunun üç ayağı CAS belgesi, mali kanıt ve İngilizce yeterliliğidir; lisans ve üzeri düzeyde CEFR B2 aranır. Ayrıntılı anlatım [İngiltere öğrenci vizesi](/ulkeler/ingiltere/vize/) sayfasında.

## Bütçede hangi kalemler var

Okul ücretinin yanında vize ücreti, sağlık ücreti ve aylık yaşam gideri var. Vize için kanıtlanması gereken yaşam gideri Londra’da ve Londra dışında farklıdır. Tüm kalemler [İngiltere’de yaşam maliyeti](/ulkeler/ingiltere/yasam-maliyeti/) sayfasında tek tabloda.

## Eğitimden sonra çalışma hakkı garantili sayılmaz

Öğrenci statüsüyle çalışma hakkı ve mezuniyet sonrası seçenekler ayrı kurallara bağlıdır ve değişebilir; bunu bütçede garantili gelir gibi yazma. Ayrıntı için [mezuniyet sonrası çalışma izni](/rehber/mezuniyet-sonrasi-calisma-izni/) rehberine bak.

## İngiltere eğitim danışmanlığı nerede işe yarar

Danışmanlık, programı, şehri ve bütçeyi eşleştirmek; UCAS, dil sınavı ve vize takvimini tek planda toplamak için işe yarar. Kabul kararını üniversiteler, vize kararını yetkili kurum verir; Campus Global yalnızca dosyanı düzenli hazırlamana yardımcı olur, sonuç garantisi vermez.

## Sonraki adım

Hangi yolun sana uyduğunu bilmiyorsan [uygunluk kontrolü](/araclar/uygunluk-kontrolu/) ile başla, sonra seçtiğin yolun sayfasına geç.
