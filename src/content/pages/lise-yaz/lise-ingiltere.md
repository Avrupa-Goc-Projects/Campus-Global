---
# R157 /lise/ingiltere/ (T04 spoke, P1, W4b). Batch İngiltere-dil-okullari-1+lise-1.
# WP-12: /lise/ingiltere/ (T04). No mock page: built from the mock lise/abd skeleton with the live copy of /lise/ingiltere/.
path: /lise/ingiltere/
template: T04
register: R157
title: "İngiltere lise eğitimi: A-Level, IB | Campus Global"
description: "İngiltere’de lise eğitimi: GCSE, A-Level, IB, yatılı okul, guardian ve Child Student vizesi. Aileler için resmî kaynaklı, adım adım lise rehberi."
h1: "İngiltere lise eğitimi: A-Level, IB ve yatılı okul"
lead: "Ders kombinasyonu, vasi (guardian) düzeni ve yatılı okul yapısı ilerideki başvuru stratejisini belirler. Öğrencinin profilini ve ailenin beklentisini bu sayfada bir araya getirelim."
cardTitle: "İngiltere lise"
cardText: "GCSE, A-Level, IB, yatılı okul ve vize."
pill: "Lise · İngiltere"
line: lise
country: ingiltere
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Yurtdışında lise", "/lise/"]
  - ["İngiltere", "/lise/ingiltere/"]
priority: P1
phase: "1"
headTerm: "ingiltere lise eğitimi"
supportingTerms: ["ingiltere lise", "ingilterede lise eğitimi", "ingilterede boarding school", "yurt dışında lise bitirene sınavsız üniversite"]
ymyl: true
reviewBy: 2027-02-01
updatedDate: 2026-11-10
publishedDate: 2026-11-04
noindex: false
sources:
  - { name: "GOV.UK, Child Student visa (4-17 yaş): koşullar, ücret ve süre", url: "https://www.gov.uk/child-study-visa", accessed: 2026-11-04 }
  - { name: "GOV.UK, Child Student visa: izin verilen kurslar ve CAS", url: "https://www.gov.uk/child-study-visa/your-course", accessed: 2026-11-04 }
  - { name: "GOV.UK, Child Student visa: gereken belgeler (CAS)", url: "https://www.gov.uk/child-study-visa/documents-you-must-provide", accessed: 2026-11-04 }
  - { name: "Russell Group, Informed Choices: Qualifications (A Level ve AS Level)", url: "https://www.informedchoices.ac.uk/qualifications", accessed: 2026-11-04 }
  - { name: "GOV.UK, What qualification levels mean (GCSE, A level, IB seviyeleri)", url: "https://www.gov.uk/what-different-qualification-levels-mean/list-of-qualification-levels", accessed: 2026-11-04 }
  - { name: "Department for Education, Boarding schools: national minimum standards", url: "https://www.gov.uk/government/publications/boarding-schools-national-minimum-standards", accessed: 2026-11-04 }
  - { name: "AEGIS, Association for the Education and Guardianship of International Students", url: "https://www.aegisuk.net/", accessed: 2026-11-04 }
  - { name: "UCAS, predicted grades", url: "https://www.ucas.com/advisers/help-and-training/guides-resources-and-training/application-overview/predicted-grades-what-you-need-to-know-for-entry-this-year", accessed: 2026-11-04 }
sections:
  heads:
    facts: { title: "İngiltere’de lise, kısaca" }
    chooser: { title: "Hangi hat sana ya da çocuğunuza yakın?", lead: "İngiltere’de erken yaşta ders seçilir. Birine dokun, ne anlama geldiğini görelim." }
    topics: { title: "İngiltere lise sisteminde bakılanlar", lead: "Okul seçerken aileyle ele aldığımız başlıklar." }
    process: { title: "İngiltere lise planı, aşama aşama", lead: "Dört adımda ne olacağını, hem öğrencinin hem ailenin sorularıyla anlatalım." }
    costs: { title: "İngiltere lise bütçesi", lead: "Okul türüne ve konaklama modeline göre değişir. Okul, konaklama ve harç ayrı satırlarda, yazılı teklifte." }
    faq: { title: "İngiltere lise hakkında sorulanlar", lead: "En sık gelen sorular, kısa cevaplarıyla." }
    related: { title: "İngiltere’yi başka açılardan da bak", lead: "Lise sayfalarının geri kalanı ve sonraki aşama." }
    lead: { title: "İngiltere lise planını buradan yazalım", lead: "Yaş, not geçmişi, İngilizce seviyesi ve hedef üniversite ülkesini tek bir planda değerlendirelim." }
  hero:
    railTitle: "İngiltere’de lise okuyanların hikâyeleri"
    trust:
      - { icon: users, text: "Aileyle birlikte karar, veli sorularına ayrı sekme" }
  stories: [lise_gb, veli]
  facts:
    - { value: "4-17 yaş", label: "Child Student vizesinin yaş aralığı (GOV.UK)" }
    - { value: "£558", label: "Child Student vizesi başvuru ücreti, yurt dışından (GOV.UK, Kasım 2026)" }
    - { value: "Lisanslı okul", label: "vize için lisanslı bir Child Student sponsoru gerekir" }
    - { value: "", label: "okula ve konaklama tipine göre, teklifte yazılı", gap: "yıllık okul ücreti" }
  chooser:
    qid: gblise
    question: "Hangi akademik hattı düşünüyorsunuz?"
    options:
      - icon: book-marked
        name: "A-Level"
        hint: "Birkaç derste derinleşmek"
        detail: "Hedef bölümle doğrudan bağlantılı birkaç dersi derinlemesine okumak isteyenler için güçlü bir seçenek. Üniversitelerin ön koşul dersleri seçimden önce kontrol edilir."
      - icon: globe
        name: "IB Diploma"
        hint: "Geniş, disiplinler arası bir yapı"
        detail: "HL ve SL dersleri, Extended Essay, TOK ve CAS gibi bileşenlerle araştırma, yazı ve disiplinler arası düşünmeyi destekler. Bazı boarding okulları hem A-Level hem IB sunar."
        link: { label: "IB ve A-Level karşılaştırmasına bak", path: /rehber/ib-a-level-ap-karsilastirma/ }
      - icon: route
        name: "GCSE ya da hazırlık yılı"
        hint: "Önce doğru seviyede başlamak"
        detail: "Bazı okullar Pre-GCSE, GCSE ya da Pre-A-Level seçenekleri sunar. Hangi sınıfa geçileceği yalnızca yaşa göre değil, önceki müfredat uyumu ve İngilizce seviyesine göre belirlenir."
      - icon: home
        name: "Yatılı okul ya da day school"
        hint: "Kampüs yaşamı ya da aile düzeni"
        detail: "İngiltere boarding kültürünün güçlü olduğu bir ülke. Her okulun refah sistemi, disiplin yaklaşımı ve veli iletişim modeli farklı; öğrencinin hazırlığı ayrıca konuşulur."
        link: { label: "Yatılı lise rehberine bak", path: /lise/yatili-okullar/ }
  topics:
    title: "İngiltere lise sisteminde bakılanlar"
    items:
      - { icon: landmark, title: "GCSE, A-Level ya da IB", body: "Lise genellikle GCSE ve ardından A-Level veya IB Diploma hattı üzerinden ilerler. GCSE, sonraki ders seçimine zemin hazırlar.", checks: ["Yanlış seviye seçimi not performansını ve başvuru takvimini zorlayabilir"] }
      - { icon: chart-line, title: "Ders kombinasyonu", body: "A-Level az sayıda derste derinleşir. Mühendislikte Mathematics, Further Mathematics ve Physics; tıpta Chemistry ve Biology öne çıkabilir.", checks: ["Seçim yalnızca sevilen derslere göre değil, üniversite ön koşullarına göre yapılır"] }
      - { icon: building-2, title: "Yatılı okul kültürü", body: "Boarding okulları house sistemi, etüt saatleri, spor, sanat ve hafta sonu aktiviteleriyle bütünlüklü bir kampüs hayatı kurar.", checks: ["Refah sistemi ve veli iletişimi okuldan okula farklı"] }
      - { icon: user-check, title: "Guardian", body: "18 yaş altı öğrenciler için okul dışı izinler, tatil dönemleri, acil durumlar ve aileyle koordinasyonda rol alır.", checks: ["Hizmetin kapsamı, ücreti ve sorumluluk sınırları başvurudan önce yazılı netleşir"] }
      - { icon: file-text, title: "Başvuru ve mülakat", body: "Transcript, öğretmen referansı, İngilizce seviyesi, okul içi sınav ya da öğrenci görüşmesi istenebilir. Seçici okullarda matematik ve İngilizce değerlendirmesi olabilir.", checks: ["Takvim son ana bırakılmaz"] }
      - { icon: graduation-cap, title: "UCAS’a hazırlık", body: "Öğretmen referansları, predicted grades, personal statement ve okulun üniversite danışmanlığı sürecin parçaları. Avantaj otomatik değildir; öğrencinin performansına bağlıdır.", checks: ["16 yaş civarındaki program seçimi UCAS başvurusunun temelini oluşturur"] }
  process:
    variant: basic
    steps:
      - label: "Profil ve seviye"
        studentQ: "Hangi sınıftan başlamalıyım?"
        studentA: "Yaşına, not dökümüne, İngilizce seviyene ve hedef bölümüne bakarız. Doğrudan A-Level mı, GCSE ya da hazırlık yılı mı, bunu buradan karara bağlarız."
        parentQ: "Çocuğumuz için doğru seviye hangisi?"
        parentA: "Önceki müfredat uyumunu ve hedef ülkeyi yazılı karşılaştırırız. Yanlış seviyenin takvime etkisini de açıkça anlatırız."
      - label: "Program ve okul"
        studentQ: "A-Level mı IB mı?"
        studentA: "Hedef bölümüne, çalışma biçimine ve üniversite ülkene göre seçeriz. Ders kombinasyonu erken planlanır."
        parentQ: "Yatılı mı day school mu?"
        parentA: "Öğrencinin yaşına, bağımsızlık alışkanlığına ve okulun refah sistemine bakarız. Okulları gerekçeleriyle sunarız."
      - label: "Başvuru ve mülakat"
        studentQ: "Mülakata nasıl hazırlanacağım?"
        studentA: "Transcript, referans, İngilizce değerlendirmesi ve gerekirse akademik sınav için takvim çıkarırız. Mülakat hazırlığı bu adımda yapılır."
        parentQ: "Kayıt depozitosu ve takvimi kim takip edecek?"
        parentA: "Depozito, iade koşulları ve başvuru tarihlerini baştan yazılı netleştiririz; kritik tarihlerde hatırlatma gider."
      - label: "Guardian, vize ve uyum"
        studentQ: "Orada kime ulaşacağım?"
        studentA: "Okul, 4-17 yaş için Child Student vizesinde sponsor lisansına sahip olmalı; vize başvurusunda okulun verdiği CAS belgesi istenir. Vasi (guardian) düzeni, konaklama ve okul oryantasyonu aynı takvime bağlı ilerler."
        parentQ: "Acil durumda ne olacak?"
        parentA: "Guardian’ın rolünü, okulun acil iletişim zincirini ve veli bilgilendirme ritmini baştan yazılı alırız. Vize kararını yalnızca Birleşik Krallık makamları verir; biz genel bilgi ve evrak koordinasyonu sağlarız."
  costs:
    title: "İngiltere lise planındaki kalemler"
    rows:
      - { label: "Okul ücreti", note: "Day school ya da boarding", value: null, gap: "yıllık ücret aralığı" }
      - { label: "Konaklama", note: "Yatılı ya da aile yanı", value: null, gap: "yıllık konaklama aralığı" }
      - { label: "Guardian hizmeti", note: "18 yaş altı öğrenciler için", value: null, gap: "yıllık ücret" }
      - { label: "Başvuru, depozito, iade", note: "Okulun politikasına göre", value: null, gap: "tutar ve koşullar" }
      - { label: "Child Student vizesi başvuru ücreti", note: "GOV.UK, yurt dışından başvuru, Kasım 2026 itibarıyla", value: "£558", kind: price }
      - { label: "Sağlık harcı, sigorta, uçuş", note: "Harç vize süresine göre değişir (GOV.UK)", value: null, gap: "tutarlar" }
    footnote: "Vize tutarı değişebilir; başvurudan önce GOV.UK sayfasından teyit edin. Sözleşme, iptal ve erteleme koşullarını imzadan önce yazılı isteyin."
  faqs:
    - lise/lise-ingiltere--1
    - lise/lise-ingiltere--2
    - lise/ingiltere-de-dogrudan-a-level-programina-baslanabilir-mi
    - lise/18-yas-alti-ogrenciler-icin-guardian-gerekli-mi
    - lise/ingiltere-lise-basvurularinda-mulakat-olur-mu
    - lise/ingiltere-lisesi-ucas-basvurusu-icin-avantaj-saglar-mi
    - lise/ingilterede-ib-mi-a-level-mi-daha-mantikli
  related:
    - /ulkeler/ingiltere/
    - /lise/ingiltere/a-level/
    - /rehber/ib-a-level-ap-karsilastirma/
    - /lise/yatili-okullar/
---
İngiltere’de lise, çoğu uluslararası öğrenci için GCSE ve ardından A-Level ya da IB Diploma hattıdır. 4 ile 17 yaş arasındaki öğrenciler Child Student vizesiyle yalnızca lisanslı sponsor okullarda, yani ağırlıkla bağımsız (independent) okullarda okuyabilir. Ülkenin genel çerçevesi için [İngiltere’de eğitim](/ulkeler/ingiltere/) sayfasına, tüm lise seçenekleri için [yurtdışında lise](/lise/) sayfasına bakabilirsin.

> Son kontrol: Kasım 2026. Vize koşulları ve ücretler değişebilir; başvurudan önce GOV.UK sayfasından teyit edin. Campus Global okul seçimi ve evrak sürecinde genel bilgi ve koordinasyon sağlar; Birleşik Krallık göç kararını yalnızca resmî makamlar verir, kişisel göç tavsiyesi vermiyoruz.

## İngiltere lise eğitimi hangi basamaklardan oluşur: GCSE, A-Level, IB

GOV.UK’in nitelik seviyeleri listesinde GCSE 9-4 notları Seviye 2’de, A level, AS level ve International Baccalaureate diploması ise Seviye 3’te yer alıyor. Yani GCSE ilk basamak, A-Level ya da IB üniversiteye hazırlayan ikinci basamak. Russell Group’un Informed Choices sayfası, İngiliz okullarında A Level sınavlarının genellikle iki yıllık bir kursun sonunda yapıldığını ve AS Level’ın tek başına bir nitelik olduğunu belirtiyor. Tanım, not sistemi ve ders seçimi için [A Level nedir](/lise/ingiltere/a-level/) rehberine, IB ile A-Level arasında seçim yapmak için [IB, A-Level ve AP karşılaştırması](/rehber/ib-a-level-ap-karsilastirma/) sayfasına geç.

## İngiltere’de lise okumak için gerekenler: Child Student vizesi

GOV.UK’e göre Child Student vizesi 4 ile 17 yaş arasındaki öğrenciler için. Başvuruda lisanslı bir sponsor okuldan koşulsuz bir kabul, İngiltere’de uygun bir yaşam yeri, yeterli maddi destek ve ebeveyn ya da yasal vasi izni gerekiyor. Başvuruda okuldan alınan Confirmation of Acceptance for Studies (CAS) da isteniyor. Yurt dışından başvuru ücreti £558; sağlık harcı ayrıca ve vize süresine göre değişiyor.

- Başvuru, ders başlangıcından en erken 6 ay önce yapılabiliyor; karar genellikle 3 hafta içinde çıkıyor.
- Bu vize bağımsız (independent) okullarda eğitime izin veriyor; GOV.UK devlet okullarını yalnızca Erasmus+ programı kapsamında anıyor.
- 16 yaş ve üzeri öğrenciler dönem içinde haftada 10 saate kadar, tatillerde tam zamanlı çalışabiliyor; bunu eğitimden bağımsız bir gelir planı olarak kurmamak gerekir.

## İngiltere’de yatılı okul (boarding school): veli neye bakmalı

İngiltere’de yatılı okullar, Eğitim Bakanlığı’nın (DfE) yayımladığı ulusal asgari yatılı okul standartlarına tabi. Okulun bu standartlara göre denetlendiğini, refah sistemini, hafta sonu izin düzenini ve acil durum iletişimini yazılı sor. 18 yaş altı uluslararası öğrenciler için birçok okul, İngiltere’de bir guardian ister; bu okuldan okula değişen bir politika. Guardian kuruluşlarını denetleyen ve akredite eden bağımsız kurum olarak AEGIS kendini tanıtıyor. Yatılı ve gündüz modelini yan yana görmek için [yatılı lise](/lise/yatili-okullar/) rehberine bak.

## Veliler için İngiltere lisesinde ilk beş soru

1. Çocuğumun yaşı ve mevcut sınıfı İngiliz sistemindeki hangi seviyeye denk geliyor?
2. Okul lisanslı Child Student sponsoru mu, CAS belgesini ne zaman verecek?
3. Guardian ve konaklama düzeni yazılı olarak ne diyor?
4. Hedef üniversite ülkesi ne ve ders kombinasyonu buna uyuyor mu?
5. Toplam yıllık bütçe; okul ücreti, konaklama, guardian, vize ve uçuş dahil ne kadar?

Ülkeden bağımsız genel çerçeve için [çocuğumu yurt dışında okutmak](/rehber/cocugumu-yurtdisinda-okutmak/) rehberine, karar kriterleri için [yurtdışı lise seçimi](/rehber/yurtdisi-lise-secimi/) sayfasına bakabilirsiniz. Önce kısa bir deneyim isterseniz [yaz okulu veli rehberi](/yaz-okulu/veli-rehberi/) da bir başlangıç noktası.

## Lise sonrası: UCAS ve sınavsız üniversite beklentisi

İngiltere lisesi, UCAS başvurusu için otomatik bir avantaj değildir. UCAS, tahmini notların (predicted grades) okul ya da kolej tarafından verildiğini ve üniversitelerin bunları başka bilgilerle yan yana değerlendirdiğini söylüyor. Türkiye’deki üniversitelere yurtdışı lise diploması ile başvuru koşulları ÖSYM ve YÖK’ün güncel duyurularına bağlı; bu sayfada sonuç vaat etmiyoruz. İngiltere üniversite yolunu [UCAS başvurusu](/universite/ingiltere/ucas/) rehberinde bulursun.

## Sonraki adım

Lise hattına karar verdiysen ders kombinasyonu için [A Level nedir](/lise/ingiltere/a-level/) rehberine geç.
