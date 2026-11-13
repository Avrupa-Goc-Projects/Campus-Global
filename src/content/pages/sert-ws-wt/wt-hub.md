---
# WP-19: /work-and-travel/ (row 96, T02). Mock: work-travel/overview (gen-c/pg_wt.py page_wt_overview).
# A hub without destinations shows its topics in that slot. Merged live pages: overview (primary source,
# anchor genel-bakis), abd (abd-rotasi) and guney (guney-yari-kure). Fee, sponsor and dates are gaps (Q-WT).
path: /work-and-travel/
template: T02
title: "Work & Travel nedir: ABD J-1 ve diğer hatlar | Campus Global"
description: "Work & Travel kültürel değişim, sezonluk iş ve vize planıdır. ABD J-1 hattını, güney yarı küre seçeneklerini, sponsor ve bütçe başlıklarını anlatıyoruz."
cardTitle: "Work & Travel"
cardText: "Sezonluk iş, kültürel değişim ve J-1 vizesi."
h1: "Work & Travel nedir? Tatile benzer, ama bir programdır."
lead: "Sponsor, iş, vize ve bütçe aynı planın parçası olunca yaz gerçekten yaz olur. Önce yazı yaşayanların hikâyelerine bak, sonra hattını seçelim."
pill: "Work & Travel · Genel bakış"
line: wt
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Work & Travel", "/work-and-travel/"]
priority: P0
phase: "1"
headTerm: "work and travel"
supportingTerms: ["work and travel nedir"]
legacyPaths:
  - /work-travel/overview/
mergedFrom:
  - { path: /work-travel/overview/, anchor: genel-bakis }
  - { path: /work-travel/abd/, anchor: abd-rotasi }
  - { path: /work-travel/guney/, anchor: guney-yari-kure }
updatedDate: 2026-11-10
sources:
  - { name: "ABD Dışişleri Bakanlığı, Summer Work Travel programı (J-1)", url: "https://j1visa.state.gov/programs/summer-work-travel", accessed: 2026-11-10 }
sections:
  heads:
    facts: { title: "Work & Travel kısaca", lead: "Kültürel değişim amacıyla, çoğu zaman sezonluk iş deneyimi planlayan bir ürün grubu." }
    chooser: { title: "Hangi hattı düşünüyorsun?", lead: "Aynı adı taşıyan programlar her ülkede aynı vize, aynı iş modeli ya da aynı süre anlamına gelmez. Birine dokun." }
    topics: { title: "Programın kapsamı", lead: "Sözleşmeyi okurken bakacağın başlıklar." }
    process: { title: "Work & Travel nasıl ilerliyor?", lead: "Beş adım var ve her birinde ne olacağını baştan bilirsin." }
    costs: { title: "Paketi okumak", lead: "Hangi kalemin pakete dahil olduğu her zaman aynı değil. Rakamları teklifte yazılı olarak veriyoruz." }
    faq: { title: "Aklına takılanlar", lead: "En çok sorulanlar, kısa cevaplarıyla." }
    related: { title: "Buradan nereye?", lead: "Şartlar ve komşu programlar." }
  hero:
    railTitle: "Work & Travel’a gidenlerin hikâyeleri"
  stories: [us_wt, us_wt2, veli]
  facts:
    - { value: "3", label: "program seçeneği", href: "#yolunu-sec", title: "Program seçenekleri" }
    - { value: "8", label: "bilmen gereken konu", href: "#spec-title", title: "Bilmen gerekenler" }
    - { value: "5", label: "başvuru adımı", href: "#nasil-calisiyoruz", title: "Başvuru adımları" }
    - { value: "5", label: "bütçe kalemi", href: "#cost-title", title: "Bütçe kalemleri" }
  chooser:
    qid: wtch
    question: "Neyi planlıyorsun?"
    options:
      - icon: flag
        name: "ABD J-1 Summer Work Travel"
        hint: "Sponsorlu, sezonluk iş ve kültürel değişim"
        detail: "Program süresi, DS-2019 üzerindeki tarihler, sponsor kuralları ve işveren bildirimleri çalışma ve seyahat esnekliğini belirler."
        link: { label: "Şartlara bak", path: /work-and-travel/sartlar/ }
      - icon: globe
        name: "Güney yarı küre seçenekleri"
        hint: "Farklı izin ve başvuru mantığı"
        detail: "Güney yarı küre seçenekleri farklı izin ve başvuru mantığıyla değerlendirilir; ABD hattıyla aynı kabul edilmez."
      - icon: graduation-cap
        name: "Aslında Work & Study ya da turistik vize"
        hint: "Farkı anlamak istiyorum"
        detail: "Work & Study eğitim statüsü ve ders devamı üzerinden ilerler. Turistik ya da ziyaretçi statüde çalışmak ise genellikle yasaktır ve ciddi statü riski oluşturur."
        link: { label: "Work & Study sayfasına bak", path: /work-and-study/ }
  topics:
    title: "Programın kapsamı"
    items:
      - id: genel-bakis
        icon: clipboard-check
        title: "Süreç adımları"
        body: "Sponsor onayı, iş ya da iş bankası modeli, SEVIS kaydı, DS-2019 formu, konsolosluk ve vize adımları, oryantasyon, konaklama ve sigorta tek elden yönetilir."
      - { icon: file-text, title: "Pakete ne dahil?", body: "Hangi kalemlerin paket ücretine dahil olduğu her zaman aynı değil. Sözleşmedeki “dahil”, “opsiyonel”, “iade edilebilir” ve “aday sorumluluğu” alanlarını ayrı ayrı okuruz." }
      - { icon: users, title: "Kültürel değişim yönü", body: "Sezonluk iş yalnızca gelir değil: müşteri iletişimi, vardiya disiplini ve günlük İngilizce pratiği. Haftalık saat, bahşiş ve konaklama lokasyona göre çok değişebilir." }
      - { icon: store, title: "İş seçimi", body: "Sponsorun onaylamadığı ya da riskli görülen roller program dışı kalabilir. İlanı yalnızca maaşa ya da şehre göre değil; konaklama, ulaşım, vardiya ve sponsor onayına göre değerlendiririz." }
      - { icon: scale, title: "Statüyü korumak", body: "Sponsor raporlaması, adres bildirimi, iş yeri kuralları, sigorta ve dönüş yükümlülükleri vardır. Program süresince statüyü korumak iş deneyimi kadar kritik." }
      - { icon: calendar-days, title: "Dönüş ve seyahat penceresi", body: "Program bitişi ve seyahat penceresi sponsor belgeleri ve vize statüsüyle sınırlı. Dönüş ve kapanış takvimi baştan planlanır." }
      - id: abd-rotasi
        icon: flag
        title: "ABD rotası"
        body: "Aday genelde haziran başında varır, yoğun sezonda çalışır, sonra dönüşü ya da sponsorun izin verdiği kısa seyahat penceresini planlar. Şehri seçerken iş ile konut arasındaki mesafeye bak, dönüşü son haftaya bırakma."
      - id: guney-yari-kure
        icon: globe
        title: "Güney yarı küre seçenekleri"
        body: "Avustralya Working Holiday ve Yeni Zelanda WHV, ABD J-1 ile aynı kurallara bağlı değil: yaş, kontenjan ve iş arama sorumluluğu farklı. Kontenjanı ve tarihleri resmî kaynaklardan takip et."
  process:
    variant: basic
    steps:
      - label: "Uygunluk"
        studentQ: "Bana uygun bir program mu?"
        studentA: "Önce uygunluk ve hedefi netleştiririz: öğrencilik durumun, takvimin ve beklentin. Sonra sponsor ve iş modeline geçeriz."
        parentQ: "Çocuğumuz için bu program güvenli mi?"
        parentA: "Sponsorun kuralları, işveren beklentisi, konaklama, sigorta ve dönüş yükümlülüklerini yazılı gösteririz. Tatil değil, bir program olduğunu baştan söyleriz."
      - label: "Sponsor ve iş"
        studentQ: "İş garantisi var mı?"
        studentA: "Hayır. İş seçimi sponsorun sunduğu modele, İngilizce seviyene, mülakat performansına, sezon ihtiyacına ve işveren onayına göre ilerler."
        parentQ: "İşyerini nasıl seçeceğiz?"
        parentA: "Konaklama, ulaşım, vardiya ve sponsor onayını tek tek okuruz; yalnızca maaş ya da şehre göre karar vermeyiz."
      - label: "Belgeler"
        studentQ: "Hangi belgeler lazım?"
        studentA: "Öğrenci belgesi, transkript, pasaport, biyometrik fotoğraf, sponsor formları ve varsa iş teklifi. DS-2019 ve SEVIS aşamasında bilgilerin tutarlı olması gerekir."
        parentQ: "Evrakta bizim yapacağımız bir şey var mı?"
        parentA: "Mali durum ve Türkiye ile bağlar konsoloslukta sorgulanabilir. Gerekli mali belgeleri baştan söyleriz."
      - label: "Vize"
        studentQ: "Vize randevusunu ne zaman almalıyım?"
        studentA: "Takvimi başlangıçta seninle çıkarırız; geç randevu ve pahalı uçuş baskısı yaşamamak için bütçeyi ve randevuyu önceden planlarız. Karar resmî kurumlarındır."
        parentQ: "Vize garanti mi?"
        parentA: "Hayır. Nihai vize kararı, sponsor onayı ve resmî değerlendirmeler yetkili kurumlara aittir."
      - label: "Varış ve dönüş"
        studentQ: "Orada ne olacak, sonra ne yapacağım?"
        studentA: "Varış öncesi oryantasyon, konaklama ve sigorta hazır olur. Program bitişi ve seyahat penceresi sponsor belgeleriyle sınırlıdır; dönüş takvimini baştan yazarız."
        parentQ: "Programdan sonra ABD’de kalabilir mi?"
        parentA: "Hayır, program bitişi ve seyahat penceresi statüyle sınırlı. İzinsiz kalış ciddi risk doğurur, bu yüzden dönüş baştan planlanır."
  costs:
    title: "Work & Travel kalemleri"
    rows:
      - { label: "Program ücreti", note: "Sponsor ve pakete göre", value: null, gap: "program ücreti" }
      - { label: "Sponsor, SEVIS, vize", note: "Resmî ve sponsor ücretleri", value: null, gap: "sponsor adı ve ücretleri" }
      - { label: "Uçuş ve ilk dönem giderleri", note: "Randevu ve sezona göre", value: null, gap: "uçuş aralığı" }
      - { label: "Konaklama ve ulaşım", note: "İş lokasyonuna göre", value: null, gap: "aylık tutar" }
      - { label: "Bütçe tamponu", note: "İlk maaşa kadar", value: null, gap: "önerilen tutar" }
    footnote: "“Dahil”, “opsiyonel”, “iade edilebilir” ve “aday sorumluluğu” alanlarını ayrı ayrı okuyoruz."
  faqs:
    - wt/work-travel-her-ulkede-ayni-mi
    - wt/is-garantisi-var-mi-work-travel-overview
    - wt/danismanlikta-neler-ele-alinir
    - wt/work-travel-ile-work-study-ayni-mi
    - wt/programdan-sonra-abdde-kalabilir-miyim
    - wt/wt-hub--1
    - wt/wt-hub--2
    - wt/wt-hub--3
  related:
    - /work-and-travel/sartlar/
    - /work-and-study/
    - /yaz-okulu/ingiltere/
    - /work-and-travel/basvuru-takvimi/
---
