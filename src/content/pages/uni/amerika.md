---
# R053 /universite/amerika/ (T07 spoke, P0, W4b, exists). Batch Amerika-ulkeler-1+universite-1+yaz-okulu-1+yuksek-lisans-1.
# Retargeted from "amerika üniversite başvurusu" to "amerikada üniversite okumak". Community-college copy moved to R161.
path: /universite/amerika/
template: T07
title: "Amerika’da üniversite okumak: başvuru planı | Campus Global"
description: "Amerika’da üniversite okumak için Common App, SAT/ACT politikası, essay, referans ve mali yardım. Okul listeni ve takvimini birlikte kurmak için rehber."
cardTitle: "Amerika’da üniversite"
cardText: "Common App, SAT/ACT, essay ve mali yardım."
h1: "Amerika’da üniversite okumak: tek formdan fazlası."
lead: "Amerika’da lisans başvurusu notları, testi, essay’i ve bütçeyi aynı çerçevede okur. Common App’ten mali yardıma (financial aid) kadar süreci ve takvimi bu sayfada sırayla görürsün."
pill: "Üniversite · Amerika"
line: uni
country: amerika
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Üniversite", "/universite/"]
  - ["Amerika", "/universite/amerika/"]
priority: P0
phase: "1"
register: R053
headTerm: "amerika üniversiteleri"
supportingTerms: ["amerikada üniversite", "amerika üniversite başvurusu common app", "amerikada burslu üniversite", "yurtdışında lisans tamamlama ücretleri", "amerikada üniversite okumak"]
reviewBy: 2027-02-01
legacyPaths:
  - /universite/amerika/
updatedDate: 2026-11-12
publishedDate: 2026-11-04
sources:
  - { name: "Common App, ilk kez üniversiteye başvuru ve transfer", url: "https://www.commonapp.org/", accessed: 2026-11-04 }
  - { name: "College Board, SAT (dijital format, Bluebook uygulaması ve uluslararası sınav kaydı)", url: "https://satsuite.collegeboard.org/sat", accessed: 2026-11-04 }
  - { name: "College Board, Trends in College Pricing 2026 özeti", url: "https://research.collegeboard.org/trends/college-pricing/highlights", accessed: 2026-11-12 }
  - { name: "Study in the States (DHS), Form I-20", url: "https://studyinthestates.dhs.gov/students/prepare/students-and-the-form-i-20", accessed: 2026-11-04 }
sections:
  heads:
    facts: { title: "Amerika’da lisans, kısaca" }
    chooser: { title: "Hangi başvuru yoluna yakınsın?", lead: "Aynı ülkede farklı giriş modelleri ve başvuru türleri var. Birine dokun, ne anlama geldiğini görelim." }
    topics: { title: "Amerika başvurusunda bakılanlar", lead: "Dosyanın parçaları birbirine bağlı; küçük bir gecikme tüm takvimi etkileyebilir." }
    process: { title: "Amerika için adım adım", lead: "Amerika’da üniversite okumak nasıl işler? Başvurudan kabule kadar, dört durakta, sık sorulan sorularla anlatılır." }
    costs: { title: "Amerika bütçesi, kalem kalem", lead: "Maliyet okul türüne ve şehre göre değişir. Tabloyu şu başlıklarla kuruyoruz." }
    faq: { title: "Amerika hakkında sorulanlar", lead: "Amerika başvurusunda en çok sorulanlar." }
    related: { title: "Amerika’yı başka açılardan da bak", lead: "Sınav hazırlığı, lisans sonrası ve lise yolu." }
    lead: { title: "Amerika için planını yazalım", lead: "Hedef bölümünü, not profilini, sınav durumunu ve bütçeni değerlendirip okul listesini kuralım." }
  hero:
    railTitle: "Üniversiteye gidenlerin hikâyeleri"
    trust:
      - { icon: target, text: "Reach, match ve safety dengesiyle okul listesi" }
  stories: [de_lisans, gb_lisans, veli]
  facts:
    - { value: "3", label: "yaygın başvuru yolu: Common App, Coalition ya da okulun kendi portalı" }
    - { value: "3", label: "yaygın başvuru turu: Early Decision, Early Action, Regular Decision; okul bazında değişir" }
    - { value: "SAT/ACT", label: "test politikası okuldan okula değişir" }
    - { value: "Aid", label: "finansal destek okul bazında, ayrı formlarla ve ayrı son tarihlerle" }
  chooser:
    qid: usch
    question: "Başvurunu nasıl düşünüyorsun?"
    options:
      - icon: graduation-cap
        name: "Doğrudan lisans"
        hint: "Liseden birinci sınıfa başvurmak istiyorum"
        detail: "Başvuru Common App, Coalition ya da okulun kendi portalıyla yapılır. Not ortalaması, dersler, aktiviteler, essay ve referanslar bir arada okunur."
      - icon: school
        name: "Community college"
        hint: "Önce iki yıllık bir college ile başlamayı düşünüyorum"
        detail: "İki yıllık başlangıç ayrı bir plan gerektirir; transfer ve vize ayrıntıları kendi rehberinde."
        link: { label: "Community college rehberi", path: /universite/amerika/community-college/ }
      - icon: calendar-days
        name: "Erken başvuru"
        hint: "Early Decision ya da Early Action düşünüyorum"
        detail: "Bu turlar farklı taahhüt ve zaman baskısı getirir. Bağlayıcı olanlarda mali yardım beklentisini ve aile bütçesini başvurudan önce netleştirmek gerekir."
  topics:
    title: "Amerika başvurusunda bakılanlar"
    items:
      - { icon: layers, title: "Başvuru sistemi", body: "Kişisel bilgiler, akademik geçmiş, aktivite listesi, essay, referans ve okul tercihleri portalda birleşir. Belge tarihi, referans formatı ve ek sınavlar birbirine bağlıdır.", checks: ["Her okul için ayrı bir takip tablosu tut"] }
      - { icon: clipboard-check, title: "Akademik profil ve test", body: "GPA, okulun zorluk seviyesi ve aldığın dersler tek bütün olarak okunur. AP, IB, A-Level ya da honors dersleri akademik derinliği gösterebilir. SAT ve ACT politikaları okuldan okula değişir.", checks: ["Test optional okulda skoru göndermek profilin geri kalanına bağlı bir karar"] }
      - { icon: pen-line, title: "Essay ve aktiviteler", body: "Essay, başarıların kadar düşünme biçimini ve motivasyonunu gösterir. Aktivite listesi çok sayıda yüzeysel işten çok süreklilik, liderlik ve bölümle ilişkiyle okunur.", checks: ["Şablon ve abartılı metinler yerine gerçek deneyim"] }
      - { icon: wallet, title: "Bütçe ve mali yardım", body: "Harç, konaklama, yemek planı, sağlık sigortası, kitap ve ulaşım toplamda hesaplanır. Özel üniversitelerde maliyet yüksek olabilir; kamu üniversitelerinde out-of-state harç ayrıca dikkate alınır.", checks: ["CSS Profile ve ek finans formları ayrı bir takvim ister"] }
      - { icon: target, title: "Okul listesi", body: "Reach, match ve safety dengesiyle kurulan liste, akademik gücünü, hedef bölümünü, bütçeni ve sınav sonucunu tek çerçevede yansıtır.", checks: ["Daha yüksek sıralamalı okul her zaman daha doğru seçim değil"] }
      - { icon: calendar-days, title: "Takvim", body: "İdeal olarak 11. sınıfta okul listesi, sınav ve aktivite stratejisi netleşir. 12. sınıfta başlamak mümkün, ama takvim daha sıkışık olur." }
  process:
    variant: basic
    steps:
      - label: "Profil ve liste"
        studentQ: "Notlarım ve aktivitelerim yeter mi, nereye başvurmalıyım?"
        studentA: "Not ortalamana, derslerine, sınav planına, hedef bölümüne ve bütçene bakıp reach, match ve safety dengesiyle bir liste çıkarırız. Kabul sözü vermeyiz."
        parentQ: "Hangi okullar bütçemize uyar?"
        parentA: "Kamu ve özel okulların toplam maliyetini ve mali yardım ihtimalini yazılı karşılaştırırız. Bütçeye uymayan seçenekleri baştan eleriz."
      - label: "Sınav ve takvim"
        studentQ: "SAT ya da ACT şart mı, ne zaman girmeliyim?"
        studentA: "Her okulun test politikasını tabloya alırız. Sonuç açıklanma tarihi, tekrar hakkı ve başvuru son tarihini aynı takvimde tutarız."
        parentQ: "Son sınıfta işler üst üste binmez mi?"
        parentA: "Sınav, essay, belge ve vize hazırlığını son sınıfa sıkıştırmamak için takvimi erkenden geriye doğru kurarız."
      - label: "Essay ve dosya"
        studentQ: "Essay’i nasıl yazacağım?"
        studentA: "Essay senin sesinle yazılır. Biz fikir geliştirme, yapı ve revizyon turlarında yanındayız; aktivite listesini ve referansları aynı hikâyeye bağlarız."
        parentQ: "Metni kim yazıyor?"
        parentA: "Metin öğrenciye ait kalır. Danışmanlık yapı, akış ve dil geri bildirimi verir, öğrencinin yerine hikâye üretmez."
      - label: "Aid, kabul ve vize"
        studentQ: "Kabul gelince ne yapacağım?"
        studentA: "Mali yardım formlarını, depozitoyu ve kabul sonrası vize belgelerini okul bazında takip ederiz. Ülkeye özel evraklar resmî kaynaklarla kontrol edilir."
        parentQ: "Burs ya da aid kesin mi?"
        parentA: "Hayır. Tam burs mümkün olabilir ama çok rekabetçidir. Karar okulun; biz başvuru zamanını ve belge düzenini planlarız."
  costs:
    title: "Amerika planındaki kalemler"
    rows:
      - { label: "Harç", note: "Kamu ya da özel okula göre", value: null, gap: "yıllık harç aralığı" }
      - { label: "Konaklama ve yemek planı", note: "Kampüs ve şehre göre", value: null, gap: "yıllık tutar" }
      - { label: "Sağlık sigortası, kitap, ulaşım", note: "Okul kapsamına göre", value: null, gap: "tutarlar" }
      - { label: "Başvuru ve skor gönderimi", note: "Her okul için ayrı", value: null, gap: "tutarlar" }
      - { label: "Vize ve ilk ay giderleri", note: "Kabul sonrası", value: null, gap: "tutarlar" }
    footnote: "Burs ya da aid beklentisini bütçenin dayanağı yapmıyoruz; temkinli plan kuruyoruz."
  faqs:
    - uni/abd-basvurusu-ne-zaman-baslamali
    - uni/common-app-tum-okullar-icin-yeterli-mi
    - uni/sat-sart-mi
    - uni/essayi-kim-yazmali
    - uni/tam-burs-almak-mumkun-mu
    - uni/universite-amerika--1
  related:
    - /ulkeler/amerika/
    - /universite/amerika/community-college/
    - /ulkeler/amerika/yasam-maliyeti/
    - /sinavlar/sat/
---
Amerika’da üniversite okumak için tek bir merkezî sınav ya da yerleştirme yoktur. Her okul kendi kabul koşullarını belirler; ortak başvuru platformları, test politikaları, essay ve referanslar dosyanın parçalarıdır. Lisansa hazırlanıyorsan [Amerika ülke rehberindeki](/ulkeler/amerika/) genel çerçeveyle başla, sonra bu sayfada okul listesini ve takvimi kur.

## Amerika’da üniversite sistemi: önce okul türünü seç

ABD üniversiteleri ve kolejleri devlet ya da özel olabilir, iki yıllık ya da dört yıllık program sunabilir. Bu fark ücreti de, kabul yöntemini de değiştirir. Bütçeyi daha sınırlı tutmak isteyenler için iki yıllık başlangıç ayrı bir yol olarak [community college rehberinde](/universite/amerika/community-college/) anlatılıyor. Dört yıllık okullarda ise devlet ve özel üniversitelerin ücret yapıları birbirinden çok farklıdır; ayrıntı [Amerika’da yaşam maliyeti](/ulkeler/amerika/yasam-maliyeti/) sayfasında. İki örnek okul profili için [Harvard Üniversitesi](/universite/amerika/harvard-universitesi/) (özel) ve [Michigan Üniversitesi](/universite/amerika/michigan-universitesi/) (devlet) sayfalarına bakabilirsin. Sekiz özel üniversiteden oluşan spor ligi için [Ivy League](/universite/amerika/ivy-league/) sayfasına bak. Boston çevresindeki okulları [Boston üniversiteleri](/universite/amerika/boston-universiteleri/) sayfasında yan yana koyduk. Sinema ve medya alanında özel bir okul örneği için [Los Angeles Film School](/universite/amerika/los-angeles-film-school/) profiline bak.

## Amerika üniversite başvurusu: Common App nasıl çalışır

Common App, ilk kez üniversiteye başvuranların ve transfer öğrencilerin okulları keşfedip başvuru göndermesi için kurulmuş ortak bir platformdur ve sitesi 1.200’den fazla üye kolejden söz eder. Kişisel bilgilerini bir kez girer, ardından her okul için ek soru ve essay’leri tamamlarsın. Her okulun son tarihi, ücreti ve ek belgesi ayrıdır; bu yüzden okul bazlı bir takip tablosu şarttır.

Tüm okullar Common App kullanmaz. Kimisi kendi portalını ister, kimisi başka bir ortak platformu kullanır. Listene eklediğin her okulun başvuru yolunu okulun kendi kabul sayfasından teyit et. Devlet üniversitesi örneği olarak [UCLA](/universite/amerika/ucla/) profilimizde kabul takvimini, test politikasını ve uluslararası öğrenci ücretini anlattık. Özel üniversite ve teknik alan için [MIT](/universite/amerika/mit/) profilimize de bak.

## SAT ve ACT: test politikası okula göre değişir

Bazı okullar SAT ya da ACT skoru ister, bazıları test optional uygular. College Board’a göre SAT dijital biçimde, Bluebook uygulamasıyla yapılıyor; uluslararası sınav kaydı için College Board’un uluslararası sınav sayfası kullanılır. Skor göndermenin profilini güçlendirip güçlendirmediğine, okulun güncel politikasını okuyarak karar ver. Sınav ayrıntıları için [SAT sınavı](/sinavlar/sat/) rehberine bak.

## Amerika’da burslu üniversite ve mali yardım

Finansal destek okul bazında belirlenir ve uluslararası öğrenciler için kapsamı farklı olabilir. Bazı okullar yalnızca ihtiyaca dayalı, bazıları başarıya dayalı destek verir; ayrı formlar ve ayrı son tarihler gündeme gelir. Tam destek mümkün olabilir ama çok rekabetçidir. Bu yüzden bütçeyi burs beklentisine değil, temkinli senaryoya dayandır.

## Lisans ücretleri: yurtdışında lisans maliyeti nasıl okunur

Lisans ücretini okurken önce okulun türüne bak: devlet üniversitesinde eyalet dışı öğrenciye uygulanan ücret ile özel bir üniversitenin ücreti arasında büyük fark olur; uluslararası öğrenciye hangi tarifenin uygulandığını okulun ücret sayfası gösterir. College Board’un 2026-27 ortalamalarını ve konaklama, sigorta gibi diğer kalemleri [Amerika’da yaşam maliyeti](/ulkeler/amerika/yasam-maliyeti/) sayfasında topladık. Ulusal ortalama tek bir okulun tutarı değildir; hedef okulunun güncel ücretini okulun kendi ücret sayfasından kontrol et.

## Kabulden sonra: I-20 ve vize

Kabul sonrası okulun uluslararası öğrenci ofisi I-20 belgesini düzenler; bu belge F-1 vizesi başvurusunun temelidir. Okul kodu, başlangıç tarihi ve SEVIS numarası belgenin üzerinde yer alır. Adımlar için [F-1 vizesi](/ulkeler/amerika/vize/) rehberini kullan. Vize kararını konsolosluk verir; Campus Global dosya düzeninde yardımcı olur, sonuç garantisi vermez.

> Son kontrol: Kasım 2026. Test politikaları, ücretler ve başvuru takvimleri okulun güncel sayfasında yayımlanır ve değişebilir.

## Sonraki adım

Profilini ve bütçeni hızlıca özetlemek için [uygunluk kontrolü](/araclar/uygunluk-kontrolu/) aracını kullan; ardından hedef okul listesini kur.
