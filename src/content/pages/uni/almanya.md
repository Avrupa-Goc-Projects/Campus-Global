---
# R018 /universite/almanya/ (T07 country-line pillar, exists, P0, W1). Batch Almanya-universite-1. Retarget: the application head term moved to /universite/almanya/basvuru/.
path: /universite/almanya/
template: T07
register: R018
title: "Almanya’da üniversite okumak: yol haritası | Campus Global"
description: "Almanya’da üniversite okumak için diploma, Almanca, Studienkolleg, NC, harç ve bloke hesap planı. Türkiye’den gidecekler için resmî kaynaklı yol haritası."
cardTitle: "Almanya’da üniversite"
cardText: "Kamu üniversitesi, Studienkolleg, NC ve blokaj planı."
h1: "Almanya’da üniversite okumak: Kamu üniversitesi planlı bir yol ister."
lead: "Almanya’da üniversite okumak için önce diplomanın doğrudan geçerli olup olmadığına, sonra Almanca ve bütçe planına bakılır. Harç düşük olabilir; toplam maliyet yalnızca harçtan oluşmaz."
pill: "Üniversite · Almanya"
line: uni
country: almanya
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Üniversite", "/universite/"]
  - ["Almanya", "/universite/almanya/"]
priority: P0
phase: "1"
headTerm: "almanya üniversiteleri"
supportingTerms: ["almanya'da üniversite okumak", "almanya'da okumak için gerekenler", "almanya da lisans okumak için gerekenler"]
reviewBy: 2027-02-01
legacyPaths:
  - /universite/almanya/
updatedDate: 2026-11-12
sources:
  - { name: "DAAD, Requirements for studying in Germany", url: "https://www.daad.de/en/studying-in-germany/requirements/overview/", accessed: 2026-11-04 }
  - { name: "DAAD, Costs of education and living", url: "https://www.daad.de/en/studying-in-germany/living-in-germany/finances/", accessed: 2026-11-04 }
  - { name: "DAAD, The Right University (kurum türleri)", url: "https://www.daad.de/en/studying-in-germany/universities/universities/", accessed: 2026-11-04 }
  - { name: "Alman Büyükelçiliği Ankara, Almanya’da yüksek öğrenim bilgi notu (son güncelleme 18.08.2025)", url: "https://tuerkei.diplo.de/resource/blob/2730508/cac0ec3ac67784a9af9d37917a45dbeb/merkblatt-studium-tur-data.pdf", accessed: 2026-11-04 }
sections:
  heads:
    facts: { title: "Almanya’da lisans, kısaca" }
    chooser: { title: "Hangi giriş yoluna yakınsın?", lead: "Almanya’da en kritik soru, diploman ve derslerinin giriş koşullarıyla ne kadar uyduğu. Birine dokun, ne anlama geldiğini görelim." }
    topics: { title: "Almanya’ya özel olanlar", lead: "Planı belirleyen başlıklar: üniversite türü, dil, bütçe, blokaj ve belge seti." }
    process: { title: "Almanya için adım adım", lead: "Başvurudan kabule kadar dört durakta anlatalım, her birinde en sık sorduğun soruyla." }
    costs: { title: "Almanya bütçesi, kalem kalem", lead: "Toplam maliyet yalnızca harçtan oluşmaz. Tabloyu şu başlıklarla kuruyoruz." }
    faq: { title: "Almanya hakkında sorulanlar", lead: "Almanya başvurusunda en çok sorulanlar." }
    related: { title: "Almanya’yı başka açılardan da bak", lead: "Studienkolleg, NC ve dil hazırlığı." }
    lead: { title: "Almanya için planını yazalım", lead: "Hedef bölümünü, not profilini, dil seviyeni ve bütçeni birlikte değerlendirip yol haritası çıkaralım." }
  hero:
    railTitle: "Almanya’ya gidenlerin hikâyeleri"
    trust:
      - { icon: calendar-days, text: "Belge hatasına az yer var, erken başlıyoruz" }
  stories: [de_lisans, nl_lisans, veli]
  facts:
    - { value: "2", label: "üniversite türü: Universität ve uygulamalı bilimler (UAS)" }
    - { value: "2", label: "giriş yolu: doğrudan lisans ya da Studienkolleg" }
    - { value: "NC", label: "kontenjanlı bölümlerde not ve ek kriterle sıralama" }
    - { value: "992 €", label: "vize için kanıtlanması istenen aylık geçim tutarı (DAAD ve Alman Büyükelçiliği)" }
  chooser:
    qid: deyol
    question: "Başvurunu nasıl düşünüyorsun?"
    options:
      - icon: graduation-cap
        name: "Doğrudan lisans"
        hint: "Diploman ve derslerin birinci sınıfa uyabilir"
        detail: "Bazı profiller doğrudan birinci sınıfa başvurabilir. Bu; lise diploman, dersin, hedef bölümün ve not profiline göre değişir. Transkriptini baştan inceleriz."
      - icon: route
        name: "Studienkolleg"
        hint: "Hazırlık yılı gündeme gelebilir"
        detail: "Bazı profiller için Studienkolleg hazırlık yılı gerekir. Yılın sonundaki Feststellungsprüfung ana programa geçişte belirleyici olabilir. Herkese şart değil."
      - icon: stethoscope
        name: "NC’li bölüm"
        hint: "Tıp, diş hekimliği, eczacılık gibi kontenjanlı alan"
        detail: "NC tek sabit bir puan değildir; başvuru yılı, kontenjan, aday profili ve üniversite politikasıyla şekillenir. Strateji bu yüzden erken kurulur."
  topics:
    title: "Almanya’ya özel olanlar"
    items:
      - { icon: landmark, title: "İki üniversite türü", body: "Universität daha akademik ve araştırma temelli; UAS (Fachhochschule) uygulama, staj ve sektör bağlantısı açısından daha pratik bir çizgide.", checks: ["Hedef alanına göre ayrım önem kazanır"] }
      - { icon: languages, title: "Dil planı", body: "Lisansın önemli kısmı Almanca. TestDaF, DSH, telc ya da eşdeğeri istenebilir. İngilizce lisans programları var ama sayıları sınırlı olabilir.", checks: ["“İngilizce bir program bulurum” demeden hedef bölüm listesini erken doğrula"] }
      - { icon: wallet, title: "Harç ve yaşam gideri", body: "Kamu üniversitelerinde harç birçok programda erişilebilir. Ama dönem katkı payı, kira, sağlık sigortası, ulaşım ve yemek de hesabın parçası.", checks: ["Büyük şehirlerde kira ve yaşam gideri daha yüksek olabilir", "Daha küçük üniversite şehirleri bütçe avantajı sağlayabilir"] }
      - { icon: lock, title: "Blokaj hesabı", body: "Mali ispatın önemli parçalarından biri. Tutar dönemsel güncellenebileceğinden başvuru öncesi resmî kaynaktan doğrulanır.", checks: ["Blokaj kesin kabul anlamına gelmez"] }
      - { icon: file-text, title: "Belge seti", body: "Lise diploması, ders geçmişi, not dönüşümü, dil kanıtı ve vize dosyası aynı takvimde ilerler.", checks: ["Belgelerde bilgiler birbiriyle tutarlı olmalı"] }
      - { icon: scale, title: "Burs ve çalışma beklentisi", body: "Burs ya da çalışma gelirini garanti gelir gibi yazmayız; daha temkinli bir finansal plan kurarız." }
  process:
    variant: basic
    steps:
      - label: "Profil ve diploma"
        studentQ: "Benim lisem Almanya’da doğrudan geçerli mi?"
        studentA: "Transkriptine, ders içeriğine ve hedef bölümüne bakarız. Doğrudan lisans mı, Studienkolleg mi gündemde, bunu başvurudan önce açıkça ortaya koyarız."
        parentQ: "Çocuğumuz için hangi giriş yolu uygun?"
        parentA: "Lise türü, dersler ve not profiline göre iki senaryoyu yazılı karşılaştırırız. Kabul garantisi vermeyiz, gerçekçi bir çerçeve çizeriz."
      - label: "Dil ve sınav"
        studentQ: "Almanca bilmiyorum, olur mu?"
        studentA: "İngilizce programlar var ama sınırlı. Almanca programlar için TestDaF, DSH ya da eşdeğeri takvimde yer alır; gerekirse dil okulu ya da hazırlık süreci paralel eklenir."
        parentQ: "Dil planı başvuruyu geciktirir mi?"
        parentA: "Dil sınavı, başvuru son tarihi ve vize dosyasını aynı takvime koyarız; tekrar ihtimalini de hesaba katarız."
      - label: "Bütçe ve blokaj"
        studentQ: "Toplam bütçem ne olacak?"
        studentA: "Harç, dönem katkı payı, konaklama, sağlık sigortası, uçuş, depozito, vize masrafı ve ilk ay giderlerini ayrı kalemlerde çıkarırız. Blokaj tutarını resmî kaynaktan teyit ederiz."
        parentQ: "Blokaj hesabı nasıl işliyor, bize ne düşüyor?"
        parentA: "Mali ispat için gereken belgeleri baştan söyleriz. Blokaj kabul demek değildir; bunu açıkça anlatırız."
      - label: "Başvuru ve vize"
        studentQ: "Başvurudan sonra ne yapıyoruz?"
        studentA: "Belge kontrol listesi, üniversite ve şehir kısa listesi ve vize takvimi bir arada ilerler. Nihai kararı üniversite ve resmî kurumlar verir."
        parentQ: "Süreç boyunca bilgilendirilecek miyiz?"
        parentA: "Kritik tarihlerde hatırlatma gider, eksik evrak için uyarı alırsınız. Dosya bir koordinatörde toplanır."
  costs:
    title: "Almanya planındaki kalemler"
    rows:
      - { label: "Dönem katkı payı", note: "Üniversiteye göre; öğrenci hizmetleri dahil; birçok kurumda toplu taşıma bileti de içinde", value: "70-430 € / dönem", kind: price }
      - { label: "Öğrenim harcı", note: "Çoğu kamu üniversitesinde yok; Baden-Württemberg’de AB dışı öğrenciden alınır", value: "1.500 € / dönem (Baden-Württemberg)", kind: price }
      - { label: "Konaklama", note: "Şehre göre, büyük şehirlerde yüksek", value: null, gap: "aylık kira aralığı" }
      - { label: "Sağlık sigortası", note: "DAAD’ın ortalama öğrenci gider dökümünde aylık kalem", value: "yaklaşık 100 € / ay", kind: price }
      - { label: "Vize için geçim kanıtı", note: "Blokaj hesabı ya da yükümlülük beyanı; tutar güncellenir", value: "992 € / ay (yıllık 11.904 €)", kind: price }
      - { label: "Vize, uçuş, depozito, ilk ay", note: "Yerleşim giderleri", value: null, gap: "tutarlar" }
    footnote: "Tutarlar DAAD ve Alman Büyükelçiliği sayfalarından alındı (Kasım 2026 itibarıyla); başvurudan önce resmî sayfadan teyit edin. Burs ya da çalışma gelirini bütçenin dayanağı yapmıyoruz."
  faqs:
    - uni/universite-almanya--1
    - uni/almanca-bilmeden-almanyada-universite-okunur-mu
    - uni/studienkolleg-herkese-sart-mi
    - uni/almanyada-kamu-universiteleri-ucretsiz-mi
    - uni/universite-almanya--2
    - uni/blokaj-hesabi-kesin-kabul-anlamina-gelir-mi
    - uni/nc-puani-ne-anlama-gelir
  related:
    - /ulkeler/almanya/
    - /universite/almanya/sartlar/
    - /universite/almanya/basvuru/
    - /araclar/uygunluk-kontrolu/
---
Almanya’da üniversite okumak, üç soruyu doğru sırayla cevaplamakla başlar: Diplomanla doğrudan lisansa başvurabilir misin, yoksa bir hazırlık yılı mı gerekir? Almanca (ya da İngilizce) seviyen hedef programa yetiyor mu? Toplam bütçeyi, harcın ötesinde, bloke hesabıyla kurabiliyor musun? Aşağıda bu üç sorunun çerçevesini, resmî kaynaklara dayanarak topladık. Ayrıntı için her başlığın altındaki sayfaya geçebilirsin.

## Almanya’da okumak için gerekenler, beş satırda

DAAD’a göre başlangıç noktası, okul diplomanın Almanya’da yükseköğretime giriş yeterliliği (HZB) olarak tanınıp tanınmadığıdır. Tanınmıyorsa Studienkolleg adı verilen hazırlık kursuna gidilir. Türkiye’den başvuranlar için bu değerlendirmenin nasıl işlediğini şartlar sayfasında ayrıntılı anlattık. Özet olarak şunlara bakılır:

- **Diploma ve giriş yeterliliği:** Lise diploman ve YKS sonrası bir programa yerleşip yerleşmediğin bir arada okunur.
- **Dil:** DAAD, programların çoğunda en az B2 düzeyinde Almanca ister. İngilizce programlarda ise üniversitenin kabul ettiği İngilizce sınavı geçerlidir.
- **Başvuru kanalı:** Üniversiteye doğrudan, uni-assist üzerinden ya da merkezi kontenjanlı bölümlerde Stiftung für Hochschulzulassung üzerinden başvurulur.
- **Mali kanıt:** Vize için aylık 992 euro tutarında geçim kanıtı gerekir; bloke hesapta bu, yıllık 11.904 euro eder (DAAD ve Alman Büyükelçiliği bilgi notu).
- **Belge seti:** Noter onaylı diploma, yeminli tercüme ve dil belgesi aynı takvimde ilerler.

## İki üniversite türü, farklı çalışma biçimi

DAAD, Almanya’daki kurumları üç ana türde anlatır. Universität (üniversite) daha çok kuramsal bilgi ve araştırmaya odaklanır; bir kısmı uzmanlaşıp kendine teknik üniversite (Technische Universität, TU) der. Almanya’daki teknik üniversitelerden örnekler (TUM, TU Dresden, RWTH Aachen) [devlet üniversiteleri listesinde](/universite/almanya/devlet-universiteleri/) yer alıyor; TUM ve RWTH için ayrı sayfalarımız var: [Münih Teknik Üniversitesi](/universite/almanya/munih-teknik-universitesi/) ve [Aachen Teknik Üniversitesi](/universite/almanya/aachen-teknik-universitesi/). Diğer üniversite profillerimiz: [Darmstadt Teknik Üniversitesi](/universite/almanya/darmstadt-teknik-universitesi/), [Stuttgart Üniversitesi](/universite/almanya/stuttgart-universitesi/), [Duisburg-Essen Üniversitesi](/universite/almanya/duisburg-essen-universitesi/), [Giessen Üniversitesi](/universite/almanya/giessen-universitesi/) ve [Wuppertal Üniversitesi](/universite/almanya/wuppertal-universitesi/). [Mannheim](/universite/almanya/mannheim-universitesi/), [Bochum](/universite/almanya/bochum-universitesi/) ve [Mainz](/universite/almanya/mainz-universitesi/) üniversite profillerimiz de var. Uygulamalı bilimler üniversiteleri (Fachhochschule) ise uygulama odaklıdır; staj, uzun proje dönemleri ya da bütün bir uygulama yarıyılı programın parçası olabilir. Sanat ve müzik yüksekokullarında yetenek sınavı aranır. DAAD’ın verdiği tabloya göre kurumların kabaca yüzde 60’ı devletten finanse edilir ve çoğunda öğrenciler öğrenim harcı ödemez; yüzde 30’u devletçe tanınan özel kurumlardır ve bunlar çoğu zaman ücret alır. Devlet ve özel kurum ayrımını [Almanya devlet üniversiteleri](/universite/almanya/devlet-universiteleri/) ve [Almanya’da özel üniversite fiyatları](/universite/almanya/ozel-universiteler/) sayfalarında ayrı ayrı ele alıyoruz. Hangi bölümün hangi üniversitede okutulduğunu bulmak için [Almanya’da hangi bölümler var](/universite/almanya/bolumler/) sayfasına bak.

## Doğrudan lisans mı, Studienkolleg mi?

Alman Büyükelçiliği’nin Türk adaylar için hazırladığı bilgi notu, genel lise mezunlarının belirli koşullarla (bir programa yerleşmiş olmak gibi) aldıkları dalda ya da benzer bir dalda doğrudan kabul edilebileceğini yazar. Önlisans mezunları ve açıköğretimde iki yıl başarılı öğrenim görenler için de ayrı kurallar vardır. Bu koşullara uymayanlar için DAAD’ın tarif ettiği yol, genellikle iki yarıyıl süren Studienkolleg ve sonundaki Feststellungsprüfung sınavıdır. Karar herkes için aynı değildir; [Studienkolleg nedir](/universite/almanya/studienkolleg/) sayfasında hazırlık yılının ne olduğunu, [YKS gerekli mi](/universite/almanya/yks-sarti/) sayfasında ise YKS’nin bu kararda nerede durduğunu anlattık. Hazırlık kursuna kabul için yapılan sınavı [Studienkolleg giriş sınavı](/universite/almanya/studienkolleg-giris-sinavi/) sayfasında açtık.

## Kontenjanlı bölümlerde NC

Tıp, diş hekimliği, eczacılık gibi bölümlerde ve bazı popüler alanlarda başvurular not ve ek ölçütlerle sıralanır. Bu sıralama mantığına NC denir; tek sabit bir puan değildir, her yıl kontenjana ve aday havuzuna göre değişir. [Almanya NC puanı](/universite/almanya/nc-puani/) sayfasında nasıl okunacağını, [NC hesaplama aracında](/araclar/nc-hesaplama/) ise kendi notunla bir ön hesabı bulabilirsin. YKS puanınla Almanya’da hangi bölümlerin ve üniversitelerin öne çıktığını görmek için [YKS ile Almanya tercih robotunu](/araclar/yks-ile-almanya-tercih-robotu/) kullanabilirsin.

## Harç düşük, bütçe yalnızca harçtan oluşmaz

DAAD’a göre Almanya’daki devlet kurumlarının çoğunda lisans için öğrenim harcı yoktur. Baden-Württemberg bunun istisnasıdır: AB dışından gelen öğrenciden dönem başına 1.500 euro alınır. Her öğrenci ayrıca dönem katkı payı öder; bu tutar kuruma göre 70 ile 430 euro arasında değişir. Aylık yaşam gideri için DAAD 900-1.200 euro aralığını verir. Kira, sağlık sigortası, uçuş, depozito ve ilk ay giderleri bunun üstüne eklenir; bu yüzden bütçeyi şehre göre kurmak gerekir. Blokaj hesabının nasıl çalıştığı için [Almanya bloke hesap](/ulkeler/almanya/bloke-hesap/) rehberine bakabilirsin.

> Son kontrol: Kasım 2026. Harç, dönem katkısı ve geçim kanıtı tutarları değişebilir. Başvurudan önce hedef üniversitenin ve DAAD’ın resmî sayfasından teyit edin. Campus Global kabul garantisi vermez; kararı üniversite ve resmî kurumlar verir.

## Almanya’da nasıl üniversite okunur? Başvuru adımları

Başvuru dönemleri genel olarak kış yarıyılı için yaz aylarında, yaz yarıyılı için ocak ayında kapanır; tarihler üniversiteye ve programa göre değişir. Hangi kanaldan başvuracağını, belgelerin sırasını ve uni-assist’in rolünü [Almanya üniversite başvuru](/universite/almanya/basvuru/) rehberinde topladık. Kendi profilinin hangi yola yakın olduğunu görmek istersen [uygunluk kontrolünü](/araclar/uygunluk-kontrolu/) doldurabilirsin.

## Almanya’daki üniversiteler: konu konu

- **Başvuru:** [uni-assist](/universite/almanya/uni-assist/), [Almanya başvuru belgeleri](/universite/almanya/basvuru-belgeleri/) ve [Almanya üniversite başvuru tarihleri](/universite/almanya/basvuru-takvimi/). Lise diplomanla doğrudan girişi [lise mezunu Almanya’da okuyabilir mi](/universite/almanya/lise-mezunu/) sayfasında, dil şartına bağlı kabulü [Almanya şartlı kabul](/universite/almanya/sartli-kabul/) sayfasında ele aldık.
- **Harç:** [Almanya’da ücretsiz üniversite](/universite/almanya/ucretsiz-universite/).
- **Bölümler:** [Almanya’da tıp okumak](/universite/almanya/tip/), [Almanya’da mühendislik okumak](/universite/almanya/muhendislik/), [Almanya’da psikoloji okumak](/universite/almanya/psikoloji/) ve [Almanya’da İngilizce lisans eğitimi](/universite/almanya/ingilizce-programlar/).
- **Üniversiteler ve şehirler:** [Almanya en iyi üniversiteler](/universite/almanya/en-iyi-universiteler/), [Bremen](/universite/almanya/bremen/), [Dortmund](/universite/almanya/dortmund/), [Freiburg](/rehber/sehirler/freiburg/) ve [Heidelberg](/rehber/sehirler/heidelberg/) şehir rehberleri.

## Sonraki adım

Önce kendi diplomanın hangi yola girdiğini netleştir: [Almanya’da üniversite okuma şartları](/universite/almanya/sartlar/) sayfasına geç.
