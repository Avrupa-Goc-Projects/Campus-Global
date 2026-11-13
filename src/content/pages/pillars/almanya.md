---
# WP-20: /ulkeler/almanya/ (row 21, T03, P2). New pillar, no live source. Links the country's line pages.
# The master's link points to a conditional page that is not written yet (kept as a planned link on preview).
# Preview only until the client confirms the lines served per country (Q5, `line-confirmation`).
# R017 /ulkeler/almanya/ (T03 country pillar, P0, W1, exists). Batch Almanya-ulkeler-1+ulkeler-2. Retargeted to "almanya üniversite danışmanlık".
# Decision: `line-confirmation` gate removed (register status is `exists`, pillar is the P0 router; line pages carry their own gates).
path: /ulkeler/almanya/
template: T03
register: R017
title: "Almanya eğitim danışmanlığı: yol haritası | Campus Global"
description: "Almanya eğitim danışmanlığı: kamu üniversitesi, Studienkolleg ve yüksek lisans yolları, dil şartı, vize, bloke hesap ve bütçe. Almanya ülke rehberi."
cardTitle: "Almanya"
cardText: "Üniversite, yüksek lisans, dil şartı, vize ve bütçe."
h1: "Almanya eğitim danışmanlığı: Yolunu seç, belgeleri erken hazırla."
lead: "Almanya eğitim danışmanlığı arayan öğrenci ve veli için: hangi yolun uyduğunu, dil şartını, vizeyi, bloke hesabı ve bütçeyi tek sayfada görürsün."
pill: "Ülke rehberi · Almanya"
country: almanya
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Ülkeler", "/ulkeler/"]
  - ["Almanya", "/ulkeler/almanya/"]
priority: P0
phase: "1"
headTerm: "almanya eğitim danışmanlığı"
supportingTerms: ["almanya üniversite danışmanlık", "almanya da üniversite danışmanlık şirketi ücretleri", "almanyada okumak için danışmanlık", "almanya master danışmanlık", "almanya üniversite danışmanlık ücretleri", "almanya danışmanlık şirketleri"]
reviewBy: 2027-02-01
updatedDate: 2026-11-10
publishedDate: 2026-11-04
sources:
  - { name: "Almanya’nın Türkiye’deki temsilcilikleri, Almanya’da yüksek öğrenim bilgi notu (Ağustos 2025)", url: "https://tuerkei.diplo.de/resource/blob/2730508/cac0ec3ac67784a9af9d37917a45dbeb/merkblatt-studium-tur-data.pdf", accessed: 2026-11-04 }
  - { name: "DAAD, eğitim ve yaşam maliyetleri", url: "https://www.daad.de/en/studying-in-germany/living-in-germany/finances/", accessed: 2026-11-04 }
  - { name: "Almanya Federal Dışişleri Bakanlığı, Sperrkonto (bloke hesap) sayfası", url: "https://www.auswaertiges-amt.de/de/sperrkonto/375488", accessed: 2026-11-04 }
  - { name: "Techniker Krankenkasse, öğrenci sigortası prim tutarları (1 Ocak 2026)", url: "https://www.tk.de/techniker/versicherung/gut-versichert-in-jeder-lebenslage/versichert-als-studierende/haeufige-fragen-fuer-studierende/beitrag-studierende-2131472", accessed: 2026-11-04 }
sections:
  heads:
    facts: { title: "Almanya’da eğitim, kısaca" }
    chooser: { title: "Hangi yol seni ilgilendiriyor?", lead: "Birine dokun, Almanya’da ne anlama geldiğini görelim; ilgili sayfaya oradan geçebilirsin." }
    topics: { title: "Almanya’ya özel olanlar", lead: "Planı belirleyen başlıklar: dil, harç, bloke hesap, belge ve takvim." }
    process: { title: "Almanya için adım adım", lead: "Başvurudan yerleşmeye kadar dört durakta anlatalım, her birinde en sık sorduğun soruyla." }
    costs: { title: "Almanya bütçesi, kalem kalem", lead: "Toplam maliyet yalnızca harçtan oluşmaz. Resmî kaynaklı kalemler burada." }
    faq: { title: "Almanya ve danışmanlık hakkında sorulanlar", lead: "Danışman seçimi, ücret ve süreç üzerine kısa cevaplar." }
    related: { title: "Almanya’yı sırayla gez", lead: "Üniversite, vize, bütçe ve dil okulu." }
    lead: { title: "Almanya için planını yazalım", lead: "Hedef bölümünü, not profilini, dil seviyeni ve bütçeni paylaş; yol haritasını birlikte çıkaralım." }
  stories: [de_lisans, de_yl, veli]
  hero:
    railTitle: "Almanya’ya gidenlerin hikâyeleri"
    trust:
      - { icon: calendar-days, text: "Belge hatasına az yer var, erken başlıyoruz" }
  facts:
    - { value: "Kamu", label: "birçok devlet programında öğrenim harcı alınmaz; dönem katkı payı ve yaşam gideri ayrıdır" }
    - { value: "Almanca", label: "programların önemli kısmı Almancadır; İngilizce programlar sınırlı olabilir" }
    - { value: "11.904 €", label: "vize için bir yıllık mali kanıt (aylık 992 €); tutar güncellenir" }
  chooser:
    qid: deulke
    question: "Almanya’da hangi yola bakıyorsun?"
    options:
      - icon: languages
        name: "Dil okulu"
        hint: "Almanca ya da İngilizce hazırlık"
        detail: "Dil okulu, üniversite öncesi hazırlık için kullanılabilir. Almanca bilmeden başlamak mümkün olsa da hedef programın dil şartı süreyi belirler."
        link: { label: "Almanya dil okulu sayfası", path: /dil-okullari/almanya/ }
      - icon: graduation-cap
        name: "Üniversite (lisans)"
        hint: "Kamu üniversitesi, NC ve belge seti"
        detail: "Diploman ve derslerin birinci sınıfa uyabilir ya da hazırlık yılı gündeme gelebilir. Kontenjanlı bölümlerde NC ve dil kanıtı başvuruyu şekillendirir."
        link: { label: "Almanya üniversite sayfası", path: /universite/almanya/ }
      - icon: route
        name: "Studienkolleg"
        hint: "Bazı profiller için hazırlık yılı"
        detail: "Bazı profiller için Studienkolleg hazırlık yılı gerekir. Herkese şart değil; lise türün, derslerin ve hedef bölümün aynı anda okunması gerekir."
        link: { label: "Studienkolleg sayfası", path: /universite/almanya/studienkolleg/ }
      - icon: book-open
        name: "Yüksek lisans"
        hint: "Kabul şartları programa göre değişir"
        detail: "Not ortalaması, dil kanıtı ve programın özel şartları dosyanın parçasıdır. Program dili Almanca mı İngilizce mi, buna göre dil kanıtı değişir."
        link: { label: "Almanya yüksek lisans sayfası", path: /yuksek-lisans/almanya/ }
      - icon: clipboard-check
        name: "Dil sınavları"
        hint: "TestDaF ve DSH"
        detail: "Almanca programlar için TestDaF, DSH ya da eşdeğeri istenebilir. Hangisinin kabul edildiği üniversiteye göre değişir, bu yüzden hedef kurumun şartını baştan kontrol et."
        link: { label: "TestDaF ve DSH sayfası", path: /sinavlar/testdaf-dsh/ }
  topics:
    title: "Almanya’ya özel olanlar"
    items:
      - { icon: languages, title: "Dil planı", body: "Lisansın önemli kısmı Almancadır; TestDaF, DSH, telc ya da eşdeğeri istenebilir. İngilizce programlar var ama sayıları ve kontenjanları sınırlı olabilir.", checks: ["“İngilizce bir program bulurum” demeden hedef program listesini erken doğrula"] }
      - { icon: wallet, title: "Harç ve yaşam gideri", body: "DAAD’a göre birçok devlet programında öğrenim harcı yok; dönem katkı payı ise 70 ile 430 euro arasında. Kira, sağlık sigortası ve yemek ayrı kalemler; Baden-Württemberg’de AB dışı öğrencilere dönem başına 1.500 euro harç var, Bavyera’da üniversiteler AB dışı öğrencilerden harç alabiliyor.", checks: ["Büyük şehirlerde kira daha yüksek, küçük üniversite şehirleri bütçeyi rahatlatabilir"] }
      - { icon: lock, title: "Bloke hesap", body: "Alman temsilcilik bilgi notlarında aylık en az 992, yıllık 11.904 euro yazıyor. Tutar güncellenebilir, bloke hesap kabul ya da vize anlamına gelmez.", checks: ["Güncel tutarı başvurudan hemen önce temsilcilik sayfasından kontrol et"] }
      - { icon: file-text, title: "Belge seti", body: "Lise diploması, ders geçmişi, not dönüşümü, dil kanıtı ve vize dosyası aynı takvimde ilerler. Belgelerdeki bilgiler birbiriyle tutarlı olmalı.", checks: ["Çeviri ve onay adımları için takvimde tampon bırak"] }
      - { icon: landmark, title: "İki üniversite türü", body: "Universität daha akademik ve araştırma temelli; uygulamalı bilimler üniversitesi (Fachhochschule) uygulama ve sektör bağlantısıyla öne çıkar.", checks: ["Hedef alanına göre ayrımı baştan yap"] }
      - { icon: award, title: "Çalışma saati ve burs", body: "Öğrenci iznine bağlı çalışma hakkı yılda 140 tam gün ya da 280 yarım gün olarak sayılır. Burslar giderin bir kısmını karşılayabilir; ikisi de garantili gelir gibi planlanmaz.", checks: ["Bütçeyi bursa ve çalışmaya dayandırmadan kur"] }
  process:
    variant: basic
    steps:
      - label: "Profil ve hedef"
        studentQ: "Almanya bana uyar mı?"
        studentA: "Önce hedefini soruyoruz: dil, lisans ya da yüksek lisans? Diploman, dersin ve dil seviyeni temel alarak Almanya’nın sana uyup uymadığını yazılı karşılaştırırız."
        parentQ: "Çocuğumuz için hangi giriş yolu uygun?"
        parentA: "Lise türü, dersler ve not profiline göre doğrudan lisans ve Studienkolleg senaryolarını yazılı karşılaştırırız. Kabul garantisi vermeyiz."
      - label: "Dil ve sınav"
        studentQ: "Almanca bilmiyorum, olur mu?"
        studentA: "İngilizce programlar sınırlı. Almanca programlar için TestDaF, DSH ya da eşdeğeri takvimde yer alır; gerekirse dil hazırlığı paralel eklenir."
        parentQ: "Dil planı başvuruyu geciktirir mi?"
        parentA: "Dil sınavı, başvuru son tarihi ve vize dosyasını aynı takvime koyarız; tekrar ihtimalini de hesaba katarız."
      - label: "Başvuru ve vize"
        studentQ: "Hangi belgeler gerekiyor?"
        studentA: "Başvuru belgeleri, bloke hesap belgesi ve vize dosyasını tek takvimde topluyoruz. Kuralları resmî kaynaktan teyit ederiz; sonuç garantisi vermeyiz."
        parentQ: "Evrak tarafında bize ne düşer?"
        parentA: "İstenecek mali belgeleri baştan söyleriz, randevu ve eksik evrak hatırlatmalarını takip ederiz. Kararı yetkili kurumlar verir."
      - label: "Varış"
        studentQ: "İlk gün ne olacak?"
        studentA: "Kayıt, konaklama ve oryantasyon adımları için ilk hafta notları hazır olur. Sorun çıkarsa kime yazacağını bilirsin."
        parentQ: "Orada nasıl haber alacağız?"
        parentA: "Dönem boyunca ulaşabileceğiniz tek bir koordinatör hattı açık kalır."
  costs:
    title: "Almanya bütçesinde göreceğin kalemler"
    rows:
      - { label: "Dönem katkı payı", note: "üniversiteye göre değişir (DAAD)", value: "70-430 €", kind: price }
      - { label: "Vize için mali kanıt", note: "bir yıl, aylık 992 € (Alman temsilcilik notları)", value: "11.904 €", kind: price }
      - { label: "Yurt odası", note: "Studierendenwerk ortalaması, aylık (DAAD)", value: "280 €", kind: price }
      - { label: "Yasal sağlık sigortası", note: "öğrenci tarifesi, aylık (TK, Ocak 2026)", value: "141-146 €", kind: price }
    footnote: "Ayrıntılı tablo yaşam maliyeti sayfasında. Tutarlar Kasım 2026 itibarıyla kaynak sayfalara dayanır; başvurudan önce güncel sayfadan teyit edin."
  faqs:
    - genel/ulkeler-almanya--1
    - genel/ulkeler-almanya--2
    - genel/ulkeler-almanya--3
    - genel/ulkeler-almanya--4
    - genel/ulkeler-almanya--5
  related:
    - /universite/almanya/
    - /ulkeler/almanya/vize/
    - /ulkeler/almanya/yasam-maliyeti/
    - /dil-okullari/almanya/
---
Almanya üniversite danışmanlık hizmeti arayan bir öğrenci ya da veli için asıl soru şu: hangi yolla, hangi takvimde ve hangi belgelerle başlanır? Almanya’da yükseköğretim başvurusu üniversite ve program bazında değişir; dil kanıtı, kabul belgesi, bloke hesap ve vize aynı takvimde ilerler. Bu sayfa ülkenin tüm konularını bir araya getiren giriş sayfasıdır; ayrıntılar alt sayfalarda. Resmî kaynaklarla Almanya’nın dili dışındaki yönleri (din, tatiller, görgü kuralları, gelenekler) [Almanya kültürü](/rehber/ulkeler/almanya/kultur/) sayfasında.

## Danışmanlık nerede işe yarar

Almanya’da okumak için danışmanlık almak zorunlu değil. Alman temsilciliklerinin Türkiye bilgi notu, belirli konularda doğrudan üniversiteye başvurmayı da öneriyor. Danışmanlık; hangi programın profiline uyduğunu görmek, belge listesini kurmak ve takvimi birbirine bağlamak için anlamlı. Kabulü, vizeyi ya da bursu garanti eden bir hizmet yoktur; Campus Global da bunu vaat etmez. Çalışma biçimimizi [nasıl çalışıyoruz](/nasil-calisiyoruz/) sayfasında, ilk görüşmeyi ise [ücretsiz danışmanlık](/ucretsiz-danismanlik/) sayfasında bulabilirsin.

## Hangi yol sana uyar

Doğrudan lisans, Studienkolleg ve yüksek lisans farklı belgeler ve dil kanıtları gerektirir. Lisans yolunu [Almanya’da üniversite okumak](/universite/almanya/) sayfasında, hazırlık yılını [Studienkolleg nedir](/universite/almanya/studienkolleg/) sayfasında anlattık. Giriş yeterliliği için [Almanya üniversite şartları](/universite/almanya/sartlar/), başvuru portalı için [uni-assist](/universite/almanya/uni-assist/) sayfasına bak. Bölümleri yan yana görmek için [Almanya’da hangi bölümler var](/universite/almanya/bolumler/) sayfası, notunun Alman sistemindeki yaklaşık karşılığı için [Almanya NC hesaplama](/araclar/nc-hesaplama/) aracı var. YKS puanınla sana uygun bölüm ve üniversite listesini görmek istersen [YKS ile Almanya tercih robotunu](/araclar/yks-ile-almanya-tercih-robotu/) dene. Eyalet ve şehir ayrımı için [Almanya eyaletleri](/rehber/ulkeler/almanya/eyaletler/) rehberine, Almancanın hangi ülkelerde resmî dil olduğu için [Almanca konuşulan ülkeler](/rehber/almanca-konusulan-ulkeler/) rehberine bak.

## Vize, bloke hesap ve bütçe

Vize başvurusu kabulden sonra yapılır; ayrıntı [Almanya öğrenci vizesi](/ulkeler/almanya/vize/) rehberinde. Mali kanıt için [bloke hesap Almanya](/ulkeler/almanya/bloke-hesap/), sigorta için [Almanya öğrenci sağlık sigortası](/ulkeler/almanya/ogrenci-sigortasi/) sayfası var. Harcama tarafını [Almanya yaşam maliyeti](/ulkeler/almanya/yasam-maliyeti/) tablosunda topladık.

## Çalışma ve burs

Öğrencilik sırasında çalışma kuralları [Almanya’da öğrenciyken çalışmak](/ulkeler/almanya/ogrenciyken-calismak/) sayfasında, burslar ise [Almanya bursları](/ulkeler/almanya/burslar/) sayfasında. Asgari ücret tutarı için [Almanya asgari ücret](/ulkeler/almanya/asgari-ucret/) sayfasına bak. Yalnızca Almanca kursu için gidenler [Almanya dil kursu vizesi](/ulkeler/almanya/dil-kursu-vizesi/) rehberine bakmalı.

## Sonraki adım

Hedefin lisans ise [Almanya üniversite başvuru](/universite/almanya/basvuru/) adımlarına geç; yüksek lisans için [Almanya’da yüksek lisans](/yuksek-lisans/almanya/) sayfasına bak.
