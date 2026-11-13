---
# R001 /ulkeler/italya/ (T03 country pillar, P0, W1). Batch İtalya-ulkeler-1. No `line`.
path: /ulkeler/italya/
template: T03
register: R001
title: "İtalya eğitim danışmanlığı: yol haritası | Campus Global"
description: "İtalya eğitim danışmanlığı: lisans, yüksek lisans, dil okulu ve sertifika yolları; vize, burs, yaşam maliyeti ve varış adımları. Resmî kaynaklı rehber."
cardTitle: "İtalya"
cardText: "Lisans, yüksek lisans, dil okulu, vize ve bütçe."
h1: "İtalya eğitim danışmanlığı: Dört yol var: hangisi senin?"
lead: "İtalya’da okumanın dört yolu var: lisans, yüksek lisans, dil okulu ve sertifika. Hangisinin sana uyduğunu vize, burs ve bütçeyle bir arada burada görürsün."
pill: "Ülke rehberi · İtalya"
country: italya
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Ülkeler", "/ulkeler/"]
  - ["İtalya", "/ulkeler/italya/"]
priority: P0
phase: "1"
headTerm: "italya eğitim danışmanlığı"
supportingTerms: ["italya yurtdışı eğitim", "italya yurtdışı danışmanlık", "italya üniversite danışmanlık ücretleri", "italya lisans eğitimi", "italya üniversite danışmanlık izmir", "italya üniversite danışmanlık ankara"]
updatedDate: 2026-11-10
publishedDate: 2026-11-04
sources:
  - { name: "Study in Italy (İtalya Dışişleri Bakanlığı), kayıt prosedürleri", url: "https://studyinitaly.esteri.it/Static/ProcedureIscrizione", accessed: 2026-11-04 }
  - { name: "Study in Italy, İtalya’da kalış için faydalı bilgiler (oturum izni, vergi numarası)", url: "https://studyinitaly.esteri.it/Static/InformazioniSoggiorno", accessed: 2026-11-04 }
  - { name: "İtalya İstanbul Başkonsolosluğu, eğitim kayıt vizesi (2026/27) belge listesi", url: "https://consistanbul.esteri.it/wp-content/uploads/2026/07/01_STUDIO-Immatricolazione-TR_CG-ISTANBUL-1.pdf", accessed: 2026-11-04 }
  - { name: "ER.GO (Emilia-Romagna), burs başvurusu ve ISEE şartı", url: "https://www.er-go.it/international-students/benefits/focus-on-scholarship", accessed: 2026-11-04 }
sections:
  heads:
    facts: { title: "İtalya’da eğitim, kısaca" }
    chooser: { title: "Hangi yol seni ilgilendiriyor?", lead: "Birine dokun; ne anlama geldiğini görelim, ilgili sayfaya oradan geçebilirsin." }
    topics: { title: "İtalya’ya özel olanlar", lead: "Hangi yolu seçersen seç karşına çıkan beş başlık: vize, bütçe, burs, varış ve çalışma kuralları." }
    process: { title: "İtalya için adım adım", lead: "İtalya eğitim danışmanlığı: başvurudan yerleşmeye kadar dört durak var; her durakta en çok sorduğun soru burada." }
    faq: { title: "İtalya hakkında sorulanlar", lead: "Danışmanlık, ilk görüşme ve ofisler üzerine kısa cevaplar." }
    related: { title: "İtalya’yı başlık başlık gez", lead: "Vize, bütçe, burs ve varış rehberleri." }
    lead: { title: "İtalya için planını yazalım", lead: "Hedefini, not durumunu, dil seviyeni ve bütçeni paylaş; yol haritasını senin için çıkaralım." }
  stories: [veli]
  hero:
    trust:
      - { icon: scale, text: "Kabul ve vize kararını kurumlar verir, biz planı senin için kurarız" }
  facts:
    - { value: "Ön kayıt", label: "üniversite yolu, Universitaly ön kaydıyla başlar" }
    - { value: "Vize", label: "uzun süreli öğrenci vizesi, ön kayıt doğrulandıktan sonra alınır" }
    - { value: "ISEE", label: "bölgesel burs gelir belgesine göre değerlendirilir" }
  chooser:
    qid: itulke
    question: "İtalya’da hangi yola bakıyorsun?"
    options:
      - icon: graduation-cap
        name: "Üniversite (lisans)"
        hint: "Devlet ve özel üniversiteler"
        detail: "Başvuru, Universitaly ön kaydı ve diploma belgeleri aynı takvimde ilerler. Programın dili ve giriş sınavı en erken netleşmesi gereken iki şeydir."
        link: { label: "İtalya üniversite sayfası", path: /universite/italya/ }
      - icon: book-open
        name: "Yüksek lisans"
        hint: "İngilizce ve İtalyanca programlar"
        detail: "Lisans diplomanla başlanan iki yıllık programlar. Program seçimi, dil belgesi ve ön kayıt takvimi lisansla benzer adımları izler."
        link: { label: "İtalya yüksek lisans sayfası", path: /yuksek-lisans/italya/ }
      - icon: languages
        name: "Dil okulu"
        hint: "İtalyanca kursları"
        detail: "Kısa ya da uzun süreli İtalyanca kursları. Kursun süresi ve haftalık ders saati, hangi vizeye başvuracağını belirler."
        link: { label: "İtalya dil okulu sayfası", path: /dil-okullari/italya/ }
      - icon: award
        name: "Sertifika programları"
        hint: "Kısa süreli, alana özel"
        detail: "Belirli bir alanda yoğunlaşmak isteyenler için kısa programlar. Süre ve vize türü programa göre değişir."
        link: { label: "İtalya sertifika sayfası", path: /sertifika/italya/ }
  topics:
    title: "İtalya’ya özel olanlar"
    items:
      - { icon: id-card, title: "Öğrenci vizesi", body: "Üniversite programları için Türkiye’den başvuruda kayıt vizesi istenir. Üniversite ön kaydını doğrulamadan vize süreci ilerlemez.", checks: ["Belge listesi temsilciliğe ve akademik yıla göre güncellenir"] }
      - { icon: wallet, title: "Yaşam maliyeti", body: "Kira şehre ve konaklama türüne göre değişir. Vize için istenen mali kanıt ise yaşam maliyetinden ayrı, resmî bir tutardır.", checks: ["Büyük şehirlerde kira belirgin biçimde yüksektir"] }
      - { icon: trophy, title: "Burslar", body: "Bölgesel DSU bursu gelir belgesine, üniversitelerin kendi bursları ise akademik başarıya bağlıdır. Her birinin takvimi ayrıdır.", checks: ["Burs başvurusunu kabul mektubunu beklemeden planla"] }
      - { icon: file-check, title: "Varışta idari adımlar", body: "İtalya’ya varınca vergi numarası (codice fiscale) ve oturum izni başvurusu gündeme gelir. Oturum izni için sekiz iş günü sınırı vardır.", checks: ["Varış haftanı bu iki adıma göre planla"] }
      - { icon: clock, title: "Öğrenciyken çalışma", body: "Öğrenci oturum izniyle haftalık ve yıllık saat sınırı içinde çalışmak mümkündür. Gelir planının temeli olarak yazılmaz.", checks: ["Çalışma geliri vize mali kanıtının yerine geçmez"] }
  process:
    variant: basic
    steps:
      - { label: "Yol", studentQ: "Hangi yol bana uyar?", studentA: "Hedefini, notlarını ve dil seviyeni birlikte okuruz. Lisans, yüksek lisans, dil okulu ya da sertifika seçeneklerini gerekçeleriyle yan yana koyarız.", parentQ: "Ne kadar sürer, ne gerekir?", parentA: "Program türüne göre süre değişir; takvimi baştan yazarız. Kabul garantisi vermeyiz." }
      - { label: "Başvuru", studentQ: "Nereden başlarım?", studentA: "Programın başvuru koşullarını ve Universitaly ön kaydını sırayla izleriz. Belgeler için kontrol listesi çıkarırız.", parentQ: "Belgeleri kim takip eder?", parentA: "Eksikleri ve tarihleri takvimde işaretleriz; imza ve onay sizde kalır." }
      - { label: "Vize", studentQ: "Vize ne zaman?", studentA: "Üniversite ön kaydını doğruladıktan sonra. Temsilciliğin güncel belge listesine göre dosyayı tek tek kontrol ederiz.", parentQ: "Mali belge ne olmalı?", parentA: "Tutar ve kaynak kuralları temsilciliğin resmî sayfasındadır; belgeleri ona göre sıralarız." }
      - { label: "Varış", studentQ: "Varınca ne yaparım?", studentA: "Vergi numarası, oturum izni kiti ve konaklama adımlarını sırayla anlatırız.", parentQ: "Orada nasıl haber alacağız?", parentA: "Dönem boyunca ulaşabileceğiniz bir iletişim hattı açık kalır." }
  faqs:
    - genel/ulkeler-italya--1
    - genel/ulkeler-italya--2
    - genel/ulkeler-italya--3
    - genel/ulkeler-italya--4
    - genel/ulkeler-italya--5
  related:
    - /ulkeler/italya/vize/
    - /ulkeler/italya/yasam-maliyeti/
    - /ulkeler/italya/burslar/
    - /ulkeler/italya/codice-fiscale/
---
İtalya yurtdışı eğitim planı, hangi eğitim yolunu seçtiğinle başlar; sonra vize, bütçe ve varış adımları o yola oturur. Bu sayfa İtalya’ya özel konuları tek yerde toplar ve her konunun ayrıntılı sayfasına yönlendirir.

## Eğitim yolları ve sınavlar

Lisans için [İtalya’da üniversite okumak](/universite/italya/) sayfasından başla; alanına göre giriş yolunu [İtalya lisans bölümleri](/universite/italya/bolumler/), başvuru sırasını [İtalya üniversite başvurusu](/universite/italya/basvuru/) anlatır. Lisans sonrası için [İtalya’da yüksek lisans](/yuksek-lisans/italya/), dil hazırlığı için [İtalya dil okulu](/dil-okullari/italya/) ve [İtalya dil okulu fiyatları](/dil-okullari/italya/fiyatlar/), kısa programlar için [İtalya’da sertifika programları](/sertifika/italya/) sayfaları var. Giriş sınavlarını [IMAT](/sinavlar/imat/) ve [TOLC ve CEnT-S](/sinavlar/tolc-cent-s/) sayfalarında ayrı ayrı anlattık.

## Vize ve mali kanıt

Üniversite programı için uzun süreli öğrenci vizesi gerekir ve başvuru, üniversitenin Universitaly ön kaydını doğrulamasından sonra yapılır. Belge listesi, ücret ve son tarihler için [İtalya öğrenci vizesi](/ulkeler/italya/vize/) rehberine bak.

## Bütçe ve burs

Toplam gider kira, yemek, ulaşım, sağlık sigortası ve oturum izni masraflarından oluşur. Resmî kaynaklı rakamları [İtalya yaşam maliyeti](/ulkeler/italya/yasam-maliyeti/) sayfasında şehir şehir topladık. Destek arıyorsan [İtalya burs](/ulkeler/italya/burslar/) rehberi DSU, devlet bursu ve üniversite bursları arasındaki farkı anlatır.

## Varıştan sonra

İtalya’da banka hesabı, kira sözleşmesi ve sağlık sistemi kaydı için vergi numarası gerekir. [Codice fiscale nasıl alınır](/ulkeler/italya/codice-fiscale/) sayfası öğrenci için sırayı gösterir. Çalışma saatlerini merak ediyorsan [öğrenciyken çalışma kuralları](/ulkeler/italya/ogrenciyken-calismak/) sayfasına geç.

## İtalya eğitim danışmanlığı nasıl işler

Ofislerimizde ya da online görüşebilirsin; [İzmir ofisi](/ofisler/izmir/) ve [Ankara ofisi](/ofisler/ankara/) dahil altı şehirde ofisimiz var. İlk görüşme [ücretsiz](/ucretsiz-danismanlik/). Kabul ve vize kararını üniversite ile konsolosluk verir; biz planı, belgeleri ve takvimi tek elden düzenleriz.
