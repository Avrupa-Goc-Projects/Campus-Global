---
# WP-10 + R002 /universite/italya/ (T07 pillar, P0, W1). Seeds: live /universite/italya/ + /universite/italya-sinavlar-genel/ (merged). Batch İtalya-universite-1.
# The merged page lands in the topic card with id `sinavlar` (mergedFrom anchor; needs topics.items[].id support in TopicCards).
path: /universite/italya/
template: T07
register: R002
title: "İtalya’da üniversite okumak: yol haritası | Campus Global"
description: "İtalya’da üniversite okumak için ne gerekir? Sınav, Universitaly ön kayıt, DSU, belgeler ve vize sırası; resmî kaynaklarla hazırlanmış yol haritası."
cardTitle: "İtalya’da üniversite"
cardText: "Sınav, ön kayıt, DSU ve vize sırası."
h1: "İtalya’da üniversite okumak: Önce bölümün sınavına bak."
lead: "İtalya’da lisans için tek merkezi sınav yok; bölüm, sınav, Universitaly ön kaydı, DSU ve vize aynı takvimde ilerler. Sırayı baştan bilirsen plan gerçekçi olur."
pill: "Üniversite · Ülke rehberi"
line: uni
country: italya
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Üniversite", "/universite/"]
  - ["İtalya", "/universite/italya/"]
priority: P0
phase: "1"
headTerm: "italya üniversite"
supportingTerms: ["italya'da üniversite okumak", "italya'da üniversite okumak için gerekenler", "italya'da üniversite okumak zor mu", "italya da üniversite okumak mantıklı mı", "italya da üniversite okumak için hangi sınava girilir"]
ymyl: true
reviewBy: 2027-03-01
legacyPaths:
  - /universite/italya/
  - /universite/italya-sinavlar-genel/
mergedFrom:
  - { path: /universite/italya-sinavlar-genel/, anchor: sinavlar }
updatedDate: 2026-11-12
publishedDate: 2026-11-04
sources:
  - { name: "MUR, öğrenci ön kayıt, vize ve kayıt prosedürleri genelgesi (2026/27 ve 2027/28; Ferrara Üniversitesi’nin yayımladığı kopya)", url: "https://www.unife.it/it/internazionale/venire/iscriversi/informazioni/circolare_2026-2027_studenti_internazionali.pdf", accessed: 2026-11-04 }
  - { name: "İstanbul İtalya Başkonsolosluğu, üniversite kaydı için öğrenci vizesi belge listesi", url: "https://consistanbul.esteri.it/wp-content/uploads/2026/07/01_STUDIO-Immatricolazione_ITA_CG-ISTANBUL-1.pdf", accessed: 2026-11-04 }
  - { name: "Bologna Üniversitesi, harçlar ve muafiyetler (2026/27)", url: "https://www.unibo.it/en/study/enrolment-fees-and-other-procedures/degree-programmes/tuition-fees-and-exemptions", accessed: 2026-11-04 }
  - { name: "ER.GO (Emilia-Romagna), 2026/27 burs ve hizmetler başvuru rehberi", url: "https://www.er-go.it/cosa-fare-per/bandi-di-concorso/leggi-il-bando/guide-to-application-announcement-a-y-2025_26/@@download/file", accessed: 2026-11-04 }
sections:
  heads:
    facts: { title: "İtalya’da lisans, kısaca" }
    chooser: { title: "Bölümün hangi yolla öğrenci alıyor?", lead: "Aynı ülkede bölümler farklı kabul araçları kullanıyor. Birine dokun, ne anlama geldiğini görelim." }
    topics: { title: "İtalya’ya özel olanlar", lead: "Başvuru kanalı, sınavlar, DSU, belge ve vize: planı belirleyen başlıklar." }
    process: { title: "İtalya için adım adım", lead: "Başvurudan kabule kadar dört durakta anlatalım, her birinde en sık sorduğun soruyla." }
    costs: { title: "İtalya bütçesi, kalem kalem", lead: "Toplam maliyet yalnızca harçtan oluşmaz. Tabloyu şu başlıklarla kuruyoruz." }
    faq: { title: "İtalya hakkında sorulanlar", lead: "İtalya başvurusunda en çok sorulanlar." }
    related: { title: "İtalya’yı konu başlıklarıyla derinleştir", lead: "Başvuru, burs ve belge rehberleri." }
    lead: { title: "İtalya için planını yazalım", lead: "Hedef bölümünü, sınav durumunu, dil seviyeni ve bütçeni birlikte değerlendirip takvimi çıkaralım." }
  hero:
    railTitle: "Üniversiteye gidenlerin hikâyeleri"
    trust:
      - { icon: clipboard-check, text: "Sınav, DSU ve belge tek zaman çizelgesinde" }
  stories: [veli]
  facts:
    - { value: "Portal", label: "birçok üniversitede başvuru okulun kendi portalıyla başlar" }
    - { value: "Universitaly", label: "vize gereken öğrenciler için resmî ön kayıt portalı" }
    - { value: "Sınav", label: "TOLC, CEnT-S ya da IMAT: bölüme göre değişir, bazı programlar sınavsız" }
    - { value: "DSU", label: "bölgesel destek; sonuç belge, gelir beyanı ve son tarihe bağlı" }
  chooser:
    qid: itch
    question: "Hedef bölümün nasıl öğrenci alıyor?"
    options:
      - icon: clipboard-check
        name: "Sınavlı program"
        hint: "Mühendislik, ekonomi ya da fen alanı düşünüyorum"
        detail: "Bu alanlarda TOLC ya da CEnT-S türü sınavlar gündeme gelebilir. Hangi modülün istendiği bölümün resmî sayfasından kontrol edilir."
      - icon: stethoscope
        name: "İngilizce tıp"
        hint: "IMAT ile başvurmayı düşünüyorum"
        detail: "Tıp alanında erişim kuralları 2025’te yeni bir kanunla değişti; yabancı öğrenciler için uygulamayı Bakanlık ayrı bir notla açıklayacak. IMAT dahil güncel durumu resmî duyurudan izle."
      - icon: file-text
        name: "Sınavsız ya da kurum içi"
        hint: "Not ya da belge değerlendirmesiyle başvurmak istiyorum"
        detail: "Bazı programlar not ortalaması, belge değerlendirmesi ya da kurum içi kriterlerle öğrenci alabilir. Bu bölüme ve üniversiteye göre değişir."
  topics:
    title: "İtalya’ya özel olanlar"
    items:
      - { icon: layers, title: "Başvuru kanalları", body: "Birçok üniversitede başvuru okulun kendi portalıyla başlar; vize gereken öğrenciler için ön kayıt Universitaly portalından yapılır. Hangi adımın önce gelmesi gerektiği okula ve bölüme göre değişir.", checks: ["Bölüm dili, kontenjan tipi, diploma şartı ve belge formatını başvurudan önce netleştir"] }
      - id: sinavlar
        icon: clipboard-check
        title: "Sınav mantığı: TOLC, CEnT-S, IMAT"
        body: "İtalya’da tek bir merkezi lisans sınavı yoktur. Mühendislik, ekonomi, psikoloji, tasarım ya da tıp farklı başvuru araçları kullanabilir; “İtalya sınavı” sorusunun cevabı hedef bölümle başlar."
        checks: ["Sınavı kazanmak kadar doğru programa doğru tarihte başvurmak da önemli", "Aynı sınavın puanı her üniversitede aynı anlama gelmez"]
      - { icon: calendar-range, title: "Hazırlık takvimi", body: "Her bölüm için sınav türü, son tarih, belge, dil şartı ve DSU takvimi ayrı sütunlarda izlenir. En büyük risk, sınav tarihi ile belge hazırlığının üst üste binmesi.", checks: ["Diploma, transkript, pasaport, çeviri ve apostil sınav dönemine sıkışmasın"] }
      - { icon: wallet, title: "DSU, harç ve yaşam bütçesi", body: "DSU bölgesel bir destektir; kapsam ve sonuç bölgeye, belgeye, kontenjana ve son tarihe bağlıdır. Bu yüzden minimum güvenli bütçe ayrıca korunur.", checks: ["Milano ve Roma gibi şehirlerde kira baskısı daha yüksek olabilir"] }
      - { icon: file-check, title: "Belge ve vize", body: "Diploma, transkript, yeminli tercüme, apostil, pasaport ve dil belgesi birbirine bağlı ilerler. Küçük bir tarih ya da isim hatası vize ve kayıtta zaman kaybettirir.", checks: ["Diplomanın Türkiye’deki karşılığını (YÖK denkliği) okul seçerken öğren"] }
  process:
    variant: basic
    steps:
      - label: "Bölüm ve sınav"
        studentQ: "Hangi bölüm için hangi sınav gerekli?"
        studentA: "Hedef bölüm listesini çıkarır, her birinin sınav türünü, kontenjan tipini ve son tarihini tabloya alırız. Sınavsız seçenekleri de yan yana koyarız."
        parentQ: "Sınav kazanılmazsa ne olur?"
        parentA: "Alternatif bölüm, şehir ve ülke seçeneklerini baştan yazarız. Kabul garantisi vermeyiz; riski dağıtırız."
      - label: "Başvuru ve ön kayıt"
        studentQ: "Üniversite portalı ile Universitaly nasıl eş zamanlı işliyor?"
        studentA: "Her okul için hangi adımın önce geldiğini kontrol ederiz. Portal yüklemeleri ve ön kayıt tek takvimde durur."
        parentQ: "Belgeleri kim takip edecek?"
        parentA: "Belge listesini ve tarihleri biz kurarız, kritik günlerde hatırlatma gider."
      - label: "Belge ve DSU"
        studentQ: "DSU için ne yapmam gerekiyor?"
        studentA: "Hedef bölge ve üniversiteye göre belge listesini, tercümeleri ve apostili kabulle paralel hazırlarız. DSU kesin değildir; bütçeyi ona bağlamayız."
        parentQ: "DSU çıkmazsa bütçe yeter mi?"
        parentA: "Minimum güvenli bütçe planını ayrıca yazarız; burs çıkarsa üstüne koyarız."
      - label: "Vize ve yerleşim"
        studentQ: "Kabul gelince hangi adımlar var?"
        studentA: "Vize randevusu, banka hesabı ve konaklama başvurusunu aynı çizelgede ilerletiriz. Pasaport süresi ve belge formatını baştan kontrol ederiz."
        parentQ: "Karar kimde?"
        parentA: "Kabul ve vize kararları üniversite ve resmî kurumlara aittir. Biz dosyanın eksiksiz ve zamanında gitmesine bakarız."
  costs:
    title: "İtalya planındaki kalemler"
    rows:
      - { label: "Harç", note: "Üniversiteye ve gelir durumuna göre", value: "Bologna örneği: 157,04 € sabit kalem, üstü gelire göre" }
      - { label: "Konaklama ve yaşam", note: "Şehre göre, büyük şehirlerde yüksek", value: null, gap: "aylık kira aralığı" }
      - { label: "Sınav ve başvuru ücretleri", note: "TOLC, CEnT-S, IMAT, portal", value: null, gap: "tutarlar" }
      - { label: "Belge, tercüme ve apostil", note: "Resmî işlemler", value: null, gap: "tutarlar" }
      - { label: "Vize, sigorta ve uçuş", note: "Kabul sonrası", value: null, gap: "tutarlar" }
    footnote: "DSU ve burs ihtimalini bütçenin dayanağı yapmıyoruz; temkinli plan kuruyoruz."
  faqs:
    - uni/universite-italya--1
    - uni/universite-italya--2
    - uni/universite-italya--3
    - uni/tolc-tek-bir-sinav-mi
    - uni/italyada-sinavsiz-lisans-basvurusu-mumkun-mu
    - uni/italyada-ingilizce-lisans-yaygin-mi
    - uni/imat-sadece-tip-icin-mi
    - uni/campus-global-bu-surecte-nasil-destek-olur
  related:
    - /ulkeler/italya/
    - /universite/italya/basvuru/
    - /universite/italya/dsu-bursu/
    - /araclar/uygunluk-kontrolu/
---
İtalya’da üniversite okumak için üç şey belirler: bölümün giriş yolu, ön kayıt ile vize takvimi, belge setin. Türkiye’den başvuran öğrenci önce programa karar verir, sonra Universitaly portalında ön kayıt yapar, üniversite onayladıktan sonra konsolosluktan vize alır. Bu yolun her adımı için ayrı rehberlerimiz var; ülke genelindeki seçenekler için [İtalya ülke rehberi](/ulkeler/italya/) sayfasına da bakabilirsin.

> Son kontrol: Kasım 2026. Aşağıdaki bilgiler İtalya Üniversite ve Araştırma Bakanlığı’nın 2026/27 ve 2027/28 genelgesine, İstanbul Başkonsolosluğu’nun belge listesine ve üniversite ile bölgesel kurum sayfalarına dayanır. Kurallar değişebilir; başvurudan önce resmî sayfadan teyit et. Kabul garantisi vermeyiz.

## İtalya’da üniversite okumak için gerekenler

Bakanlık genelgesine ve konsolosluk listesine göre lisans için temel gereklilikler şunlar:

- En az 12 yıllık okul eğitimiyle alınmış bir lise diploması. Bu süreden kısa diplomalar için ayrı bir düzenleme var.
- Programın dilinde yeterlilik: İtalyanca programlarda üniversitenin yaptığı, en az B2 düzeyinde bir İtalyanca sınavı (tanınmış bir B2 sertifikası olan bu sınavdan muaf tutulur); İngilizce programlarda vize için en az B2 düzeyinde, dört beceriyi kapsayan bir belge.
- Universitaly ön kaydı ve üniversitenin onayı. Adımlar için [Universitaly ön kayıt](/universite/italya/universitaly-on-kayit/) rehberine bak.
- Diploma belgesi: konsolosluk lisans vizesi için CIMEA belgesi ya da DoV istiyor. Ayrıntı [İtalya DoV belgesi](/universite/italya/dov-cimea/) sayfasında.
- Mali kanıt, konaklama belgesi ve sağlık sigortası: tutarlar ve koşullar [İtalya öğrenci vizesi](/ulkeler/italya/vize/) sayfasında.

Sıranın tamamı, YKS ve yaş sorusu gibi ayrıntılarla ayrı bir başvuru rehberinde anlatılıyor (aşağıda, sonraki adımda).

## İtalya’da üniversite okumak için hangi sınava girilir

Tek bir cevap yok. Genelge giriş sınavı zorunlu olan programlar olarak mimarlığa yönelik bölümleri ve ilkokul öğretmenliğini belirtiyor; tıp, diş hekimliği ve veterinerlik için erişim kuralı 2025 tarihli bir kanunla yeniden düzenlendi. Diğer alanlarda sınavı ya da değerlendirmeyi üniversite kendisi belirliyor: bazı programlar merkezi bir test kullanıyor, bazıları belge ve not değerlendirmesiyle ilerliyor. Test tarafı için [TOLC ve CEnT-S sınavı](/sinavlar/tolc-cent-s/) sayfası var; İngilizce tıp için [IMAT](/sinavlar/imat/) sayfasına bak. Tıp başvurusunun bütününü [İtalya’da tıp okumak](/universite/italya/tip/) rehberinde topladık. Alanlara göre giriş yolunu tek sayfada görmek için [İtalya lisans bölümleri](/universite/italya/bolumler/) sayfasına geç.

## İtalya’da üniversite okumak zor mu

“Zor” sorusunun cevabı akademik düzeyden çok sürece bağlı. Zorlayan kısım genellikle sıralama ve evrak: üniversite her yıl yabancı öğrenciler için sınırlı sayıda kontenjan ayırıyor, vize başvurusu 2026/27’de 30 Kasım 2026’ya kadar yapılabiliyor ve yalnızca üniversitece onaylanmış ön kaydı olan adaylar vize başvurusu yapabiliyor. 2026/27’den itibaren üniversiteler kontenjanın en fazla yüzde 20 fazlasına kadar ön kaydı onaylayabiliyor; yani yer, ön kayıt yapan herkese ayrılmış değil.

Bunu bilen öğrenci için süreç yönetilebilir. Zorluk, takvimi sona bırakmaktan ve belge setini eksik göndermekten çıkıyor.

## İtalya’da üniversite okumak mantıklı mı

Maliyet tarafı kararın bir parçası. Üniversite harçları ailenin ekonomik durumuna göre değişiyor. Örneğin Bologna Üniversitesi’nde 2026/27 için sabit kalem 157,04 euro; ailenin ISEE değeri 27.000 euroya kadar ise değişken kalemden muafiyet var. Yurt dışı geliri olan aileler için bunun nasıl hesaplandığı [ISEE parificato](/universite/italya/isee-parificato/) sayfasında.

Bölgesel burs (DSU) bu tabloyu iyileştirebilir. ER.GO’nun 2026/27 çağrısında, ailesi okul şehrinden uzakta yaşayan ve şehirde en az 10 ay kirada ya da yurtta kalan (non-resident) öğrenci için en yüksek burs yılda 7.171,11 euro. Yine de burs ihtimaldir; bütçeyi onun üzerine kurmak yerine [İtalya DSU bursu](/universite/italya/dsu-bursu/) sayfasındaki gibi önce güvenli bir bütçe yap. Vize için de burs başvurusu mali kanıt sayılmıyor.

Ebeveynler için kısa özet: siz maliyeti ve belge yükünü, öğrenci ise dil ve sınav yükünü taşıyor. Hedef programın kabulü ve vize kararı kurumlara ait olduğundan, plan her zaman alternatif bir bölüm ve şehir seçeneğiyle yazılmalı.

## Bölge ve şehir seçimi neyi değiştirir

İtalya’da öğrenim hakkı desteği (DSU) bölgesel kurumlarca yürütülür; bu yüzden şehir seçimi hem burs takvimini hem belge listesini hem de yaşam giderini etkiler. Emilia-Romagna, Piemonte ve Lazio’nun 2026/27 çağrıları farklı tarihlerde ve farklı koşullarla açıldı. Program kadar şehir de karar kriteridir: yurt kapasitesi, kira ve burs eşiği şehre göre değişir. Okul listesini kurarken hedef şehrin bölgesel kurum sayfasını da aç. İtalya’nın 20 bölgesini ve en kalabalık şehirlerini [İtalya şehirleri](/rehber/ulkeler/italya/sehirler/) sayfasında ISTAT verileriyle verdik. Sicilya’da okumayı düşünüyorsan bölgenin özerklik statüsünü ve şehirlerini [Sicilya rehberinde](/rehber/ulkeler/italya/sicilya/) topladık.

## Diploman Türkiye’de nasıl değerlendirilir

İtalyan diploması aldıktan sonra Türkiye’de çalışmayı ya da okumayı düşünüyorsan, diplomanın karşılığını okul seçerken öğren. Bu ayrı bir resmî süreçtir ve YÖK yürütür; bilgi için [YÖK denkliği](/rehber/yok-denkligi/) sayfasına bak.

## İtalya’da üniversite eğitimi: konu konu

- **Başvuru ve takvim:** yıllık sırayı [İtalya başvuru takvimi](/universite/italya/basvuru-takvimi/) sayfasında, diploma değerlendirmesini [İtalya DoV ve CIMEA](/universite/italya/dov-cimea/) sayfasında anlattık.
- **Harç ve burs:** [İtalya’da ücretsiz üniversite](/universite/italya/ucretsiz-universite/), [ISEE parificato](/universite/italya/isee-parificato/) ve [İtalya’da özel üniversite fiyatları](/universite/italya/ozel-universiteler/).
- **Bölümler:** [İtalya’da mühendislik okumak](/universite/italya/muhendislik/), [İtalya’da mimarlık okumak](/universite/italya/mimarlik/) ve [İtalya’da İngilizce programlar](/universite/italya/ingilizce-programlar/).
- **İtalya’daki üniversiteler ve şehirler:** [İtalya üniversite sıralaması](/universite/italya/en-iyi-universiteler/), [Milano](/universite/italya/milano/), [Roma](/universite/italya/roma/), [Torino](/universite/italya/torino/), [Bologna](/universite/italya/bologna/) ve [Padova](/universite/italya/padova/); özel üniversite profili olarak [Bocconi Üniversitesi](/universite/italya/bocconi-universitesi/); sanat, moda ve tasarım için [Accademia Italiana](/universite/italya/accademia-italiana/).

## Sonraki adım

Hedef bölümünü seçtiysen [İtalya üniversite başvuru](/universite/italya/basvuru/) rehberine geç ve yedi adımlı sırayı kendi takvimine uyarla.
