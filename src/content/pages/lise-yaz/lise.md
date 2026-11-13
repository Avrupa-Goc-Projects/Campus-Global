---
# WP-12: /lise/ hub (T02). Mock: lise/overview (gen-c/pg_lise.py page_lise_overview), live copy of /lise/overview/.
# `heads`, `hero`, `chooser.qid`, `places` and `link` are the extension keys requested from WP-04;
# until the schema carries them the zod parse drops them and the template defaults show.
path: /lise/
template: T02
title: "Yurt dışı lise eğitimi: IB, A-Level, AP | Campus Global"
description: "Yurt dışı lise eğitimi için IB, A-Level, AP ve yatılı okul seçenekleri; ülke, okul ve üniversite hedefini ailece birlikte planlayalım."
cardTitle: "Yurtdışında lise"
cardText: "Üniversite yoluna lise yıllarında başlamak."
h1: "Yurt dışı lise eğitimi: Üniversite yolu lisede çizilir."
lead: "Bu karar aile masasında alınır. IB, A-Level, AP ve yatılı okul seçeneklerini, ülkeyi ve öğrencinin hazırlığını aynı görüşmede konuşalım; veliler için ayrı bir yol da var."
pill: "Yurtdışında lise · Genel bakış"
line: lise
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Yurtdışında lise", "/lise/"]
priority: P1
phase: "1"
legacyPaths:
  - /lise/overview/
updatedDate: 2026-11-10
noindex: false
headTerm: "yurt dışı lise eğitimi"
supportingTerms: ["yurtdışında lise", "yurtdışı lise", "yurtdışında lise okumak"]
sections:
  heads:
    facts: { title: "Yurtdışında lise kısaca", lead: "Bu sayfada sırayla anlattıklarımız. Birine dokun, o bölüme gidelim." }
    chooser: { title: "Hangi model sana ya da çocuğunuza yakın?", lead: "Aynı hedefe hizmet etmeyen dört ana yol var. Birine dokun, ne demek olduğunu kısaca anlatalım." }
    destinations: { title: "Ülke sayfaları", lead: "Lise için dört ülke sayfamız var. Ülkeye dokun, müfredat ve okul türlerini orada anlatıyoruz." }
    process: { title: "Yurtdışında lise nasıl ilerliyor?", lead: "Dört adım var ve her birinde ne olacağını baştan bilirsiniz. Öğrencinin ve ailenin sorularını sohbet gibi dizdik." }
    costs: { title: "Bütçe nasıl kurulur?", lead: "Okul ve ülkeye göre değişir. Okul ücreti, konaklama ve harçlar yazılı teklifte ayrı satırlarda durur." }
    faq: { title: "Aklınıza takılanlar", lead: "Ailelerin en çok sorduğu sorular." }
    related: { title: "Buradan nereye?", lead: "Ülke sayfası ve komşu programlar." }
    lead: { title: "Lise planını şimdi kuralım", lead: "Öğrenci profili ve ailenin beklentisiyle başlıyoruz. Formu gönderdiğinizde danışmanımız sizinle iletişime geçer." }
  hero:
    railTitle: "Lise için gidenlerin hikâyeleri"
    micro: "İlk görüşmeye ikiniz de gelebilirsiniz, ofiste ya da online."
    trust:
      - { icon: users, text: "Karar aile masasında: veli sorularına ayrı sekme" }
  stories: [lise_us, lise_gb, veli]
  facts:
    - { value: "4", label: "lise modeli", href: "#yolunu-sec", title: "Lise modelleri" }
    - { value: "{tiles}", label: "ülke rehberi", gap: "ülke sayısı", href: "#ulkeler", title: "Ülkeler" }
    - { value: "4", label: "başvuru adımı", href: "#nasil-calisiyoruz", title: "Başvuru adımları" }
    - { value: "4", label: "bütçe kalemi", href: "#cost-title", title: "Bütçe kalemleri" }
  chooser:
    qid: lisech
    question: "Lise için hangi yolu düşünüyorsunuz?"
    options:
      - icon: globe
        name: "IB Diploma"
        hint: "Disiplinler arası, farklı ülkelere açık bir yol"
        detail: "Akademik disiplinler arasında bağ kurmak isteyen ve farklı ülkelerdeki üniversitelere açık bir başvuru stratejisi hedefleyenler için güçlü bir model."
      - icon: book-marked
        name: "A-Level"
        hint: "Seçtiğin derslerde derinleşmek"
        detail: "Özellikle İngiltere ve UCAS odaklı başvurularda belirli derslerde derinleşme imkânı sağlar. Ders kombinasyonu erken planlanır."
        places: "İngiltere"
        link: { label: "İngiltere lise sayfasına bak", path: /lise/ingiltere/ }
      - icon: trophy
        name: "AP ağırlıklı Kuzey Amerika lisesi"
        hint: "GPA, kulüpler ve sınav stratejisi tek planda"
        detail: "ABD ve Kanada başvurularında GPA, ders zorluğu, kulüp faaliyetleri ve sınav stratejisi tek bütün olarak ele alınır."
        places: "Amerika, Kanada"
        link: { label: "Amerika lise sayfasına bak", path: /lise/amerika/ }
      - icon: home
        name: "Yatılı lise"
        hint: "Kampüs yaşamı ve bağımsızlık"
        detail: "Akademik programın yanında kampüs yaşamı, refah sistemi ve bağımsızlık becerisiyle öne çıkar. Öğrencinin hazırlığı bu yüzden ayrıca konuşulur."
        link: { label: "Yatılı lise rehberine bak", path: /lise/yatili-okullar/ }
  destinations:
    - { country: amerika, line: lise }
    - { country: ingiltere, line: lise }
    - { country: isvicre, line: lise }
    - { country: kanada, line: lise }
  process:
    variant: basic
    steps:
      - label: "Profil ve hedef"
        studentQ: "Yurtdışında lise bana uygun mu?"
        studentA: "Akademik geçmişine, hedef ülkene, bütçene ve üniversite hedefine aynı anda bakarız. “Hangi okul iyi?” sorusundan önce “hangi akademik yol sana uygun?” diye sorarız."
        parentQ: "Çocuğumuz buna hazır mı, nasıl anlayacağız?"
        parentA: "Yaş, not dökümü, dil seviyesi, aileden ayrı kalma deneyimi ve öğrencinin kendi motivasyonuna aynı anda bakarız. Akademik uygunluk kadar duygusal hazırlık da önemli."
      - label: "Ülke ve müfredat"
        studentQ: "IB mi A-Level mı AP mı?"
        studentA: "Hedef üniversite ülkene, güçlü olduğun derslere ve öğrenme stiline göre seçeriz. Ülke ve müfredat tek başına değil, bir bütün olarak değerlendirilir."
        parentQ: "Ülkeyi ve müfredatı nasıl seçeceğiz?"
        parentA: "Ülke, okul ve müfredatı çocuğunuzun hedefi ve ailenin bütçesiyle yazılı karşılaştırırız. Yalnızca “en popüler ülke” üzerinden karar vermeyiz."
      - label: "Başvuru ve belgeler"
        studentQ: "Başvuruda neler isteniyor?"
        studentA: "Okula göre transkript, referans, dil seviyesi ve bazen mülakat ya da değerlendirme. Evrak setini profiline göre hazırlar, okulla yazışmayı takip ederiz."
        parentQ: "Okulun koşullarını nasıl anlayacağız?"
        parentA: "Son başvuru tarihlerini, depozito ve iade politikasını, uluslararası öğrenci kontenjanını ve konaklama sorumluluklarını baştan açıklığa kavuştururuz."
      - label: "Konaklama, vize ve uyum"
        studentQ: "Orada kimle kalacağım?"
        studentA: "Yatılı okul ile aile yanı konaklama arasındaki farkı konuşuruz. Vize kontrol listesi, uçuş ve ilk dönem uyum desteği bu adımda planlanır."
        parentQ: "Orada nasıl haber alacağız, acil durumda ne olacak?"
        parentA: "İletişim beklentisini, ziyaret planını, acil durum prosedürünü, sağlık sigortasını ve okulun veli bilgilendirme sistemini baştan netleştiririz."
  costs:
    title: "Lise planındaki kalemler"
    rows:
      - { label: "Okul ücreti", note: "Okul türüne göre: day school, yatılı", value: null, gap: "yıllık ücret aralığı" }
      - { label: "Konaklama", note: "Yatılı, aile yanı ya da başka model", value: null, gap: "yıllık konaklama aralığı" }
      - { label: "Başvuru ve depozito", note: "Okulun iade politikası dahil", value: null, gap: "tutar ve iade koşulları" }
      - { label: "Sigorta, vize, uçuş", note: "Ülkeye göre", value: null, gap: "tutarlar" }
    footnote: "Sözleşme, iptal ve erteleme koşullarını imzadan önce yazılı isteyin."
  faqs:
    - lise/yurtdisinda-lise-egitimine-hangi-yasta-baslanabilir
    - lise/yurtdisi-lise-diplomasi-turkiye-de-taninir-mi
    - lise/ib-a-level-ve-ap-arasinda-nasil-secim-yapilir
    - lise/yatili-lise-mi-aile-yani-konaklama-mi-daha-uygun
    - lise/campus-global-bu-surecte-neye-destek-olur
    - lise/lise--1
    - lise/lise--2
  related:
    - /lise/amerika/
    - /universite/
    - /yaz-okulu/
    - /rehber/yurtdisi-lise-secimi/
---
