---
# R023 /universite/almanya/studienkolleg/ (T07 spoke, exists, P0, W1). Batch Almanya-universite-1. Retargeted to "studienkolleg nedir": what it is, courses, cost, calendar. The "direct or Studienkolleg" decision links to yks-sarti and lise-mezunu.
path: /universite/almanya/studienkolleg/
template: T07
register: R023
title: "Studienkolleg nedir? Süre, kurs ve şartlar | Campus Global"
description: "Studienkolleg nedir? Almanya’da hazırlık kursunun süresi, kurs türleri (T, M, W, G, S), giriş sınavı, Almanca şartı ve ücreti. Resmî kaynaklı özet."
cardTitle: "Studienkolleg"
cardText: "Hazırlık kursu: süre, kurs türleri ve şartlar."
h1: "Studienkolleg nedir? Süre, kurs türleri ve şartlar."
lead: "Studienkolleg, diploması Almanya’da giriş yeterliliği sayılmayan adayların gittiği hazırlık kursudur. Genellikle iki yarıyıl sürer ve Feststellungsprüfung sınavıyla biter."
pill: "Üniversite · Almanya"
line: uni
country: almanya
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Üniversite", "/universite/"]
  - ["Almanya", "/universite/almanya/"]
  - ["Studienkolleg", "/universite/almanya/studienkolleg/"]
priority: P0
phase: "1"
headTerm: "studienkolleg"
supportingTerms: ["studienkolleg nedir", "studienkolleg şartları", "studienkolleg in germany", "studienkolleg in germany for international students", "studienkolleg ücretleri", "almanya üniversite hazırlık fiyatları", "studienkolleg sommersemester 2026"]
reviewBy: 2027-02-01
legacyPaths:
  - /universite/tr-lise-alman-uni/
updatedDate: 2026-11-04
sources:
  - { name: "DAAD, Studienkollegs", url: "https://www.daad.de/en/studying-in-germany/requirements/studienkollegs/", accessed: 2026-11-04 }
  - { name: "DAAD, Requirements for studying in Germany", url: "https://www.daad.de/en/studying-in-germany/requirements/overview/", accessed: 2026-11-04 }
  - { name: "uni-assist, Studienkolleg", url: "https://www.uni-assist.de/bewerben/vorab-informieren/studienkolleg/", accessed: 2026-11-04 }
  - { name: "Universität Stuttgart, Studienkolleg (örnek kurum sayfası)", url: "https://www.uni-stuttgart.de/studium/bewerbung/international-degree/studienkolleg/", accessed: 2026-11-04 }
  - { name: "Alman Büyükelçiliği Ankara, Almanya’da yüksek öğrenim bilgi notu (son güncelleme 18.08.2025)", url: "https://tuerkei.diplo.de/resource/blob/2730508/cac0ec3ac67784a9af9d37917a45dbeb/merkblatt-studium-tur-data.pdf", accessed: 2026-11-04 }
sections:
  heads:
    facts: { title: "Studienkolleg, kısaca" }
    chooser: { title: "Hangi kurs türü sana yakın?", lead: "Kurs türü, hedef bölümüne göre seçilir. Birine dokun, ne anlama geldiğini görelim." }
    topics: { title: "Studienkolleg’de bakılanlar", lead: "Kurs türleri, giriş sınavı, süre, ücret ve takvim." }
    process: { title: "Studienkolleg planı adım adım", lead: "Studienkolleg süreci, başvurudan kabule kadar dört durakta anlatılır; her durakta kendi sorusu var." }
    costs: { title: "Studienkolleg ve sonrası: kalemler", lead: "Kamu Studienkolleg’inde dönem katkı payı dışında ücret yok; ama yaşam gideri ve bloke hesap şartı hazırlık yılında da sürer." }
    faq: { title: "Studienkolleg hakkında sorulanlar", lead: "Süre, ücret ve kurs türü üzerine en çok sorulanlar." }
    related: { title: "Almanya’yı başka açılardan da bak", lead: "Ülke rehberi, şartlar, YKS ve NC." }
    lead: { title: "Hazırlık planını netleştirelim", lead: "Diplomanı, Almanca seviyeni ve hedef bölümünü paylaş; Studienkolleg’in sana gerekip gerekmediğini ve hangi kursa gireceğini birlikte görelim." }
  hero:
    railTitle: "Almanya’ya gidenlerin hikâyeleri"
    trust:
      - { icon: route, text: "Hazırlık yılı ve doğrudan lisans aynı çerçevede" }
  stories: [de_lisans, nl_lisans, veli]
  facts:
    - { value: "2 yarıyıl", label: "genellikle süre; başarılı öğrenciler için bir yarıyıl da mümkün (DAAD)" }
    - { value: "5", label: "kurs türü: T, M, W, G ve S (üniversite yolu için)" }
    - { value: "FSP", label: "Feststellungsprüfung: kurs sonunda giriş yeterliliğini veren sınav" }
  chooser:
    qid: stch
    question: "Hedef bölümün hangi gruba giriyor?"
    options:
      - icon: wrench
        name: "T kursu: teknik ve matematik-fen"
        hint: "Mühendislik, bilişim, fen bilimleri"
        detail: "DAAD’a göre T kursu matematik-fen ve teknik alanlar içindir. Hedef bölümün hangi kursu istediğini üniversitenin sayfasından kontrol et."
      - icon: stethoscope
        name: "M kursu: tıp, biyoloji, eczacılık"
        hint: "Sağlık ve yaşam bilimleri"
        detail: "M kursu tıp, biyoloji ve eczacılık gibi alanları kapsar. Bu bölümler kontenjanlı olabilir; NC ayrıca değerlendirilir."
      - icon: briefcase
        name: "W kursu: işletme, iktisat, sosyal bilimler"
        hint: "Ekonomi ve toplum odaklı bölümler"
        detail: "W kursu işletme, iktisat ve sosyal bilimlere hazırlar. Bazı yerlerde G, S ve W tek bir kurs olarak sunulur; örneğin Universität Stuttgart, adaylarını bu alanlarda Heidelberg’deki G/S/W kursuna, teknik alanlarda KIT Karlsruhe’deki T kursuna yönlendirir."
      - icon: book-open
        name: "G ve S kursları: beşeri bilimler ve diller"
        hint: "Edebiyat, Germanistik, dil programları"
        detail: "G kursu beşeri bilimlere ve Germanistik’e, S kursu dil programlarına yönelik hazırlık sağlar."
  topics:
    title: "Studienkolleg’de bakılanlar"
    items:
      - { icon: layers, title: "Kurs türleri", body: "Üniversite yolu için M, W, G, T ve S kursları vardır; uygulamalı bilimler üniversiteleri için TI, WW, GD ve SW gibi ayrı kurslar sunulur. Kurs, hedef bölümüne göre seçilir.", checks: ["Hedef bölümün hangi kursu kabul ettiğini üniversiteden teyit et"] }
      - { icon: clipboard-check, title: "Giriş sınavı ve Almanca", body: "Kurs Almanca verildiği için başvuruda yeterli Almanca beklenir. Universität Stuttgart örneğinde en az 500-800 saatlik Almanca bilgisi ve iki dersten bir giriş sınavı istenir; sınav yalnızca bir kez tekrarlanabilir.", checks: ["Kurum kurum değişir; kendi Studienkolleg’inin şartını oku"] }
      - { icon: calendar-range, title: "Süre ve Feststellungsprüfung", body: "DAAD’a göre hazırlık genellikle iki yarıyıl sürer; çok başarılı öğrenciler bir yarıyılda bitirebilir. Kurs sonundaki FSP geçilirse hedef alandaki lisans programlarına başvuru hakkı doğar.", checks: ["FSP, kursun alanıyla uyumlu bölümler için geçerlidir"] }
      - { icon: wallet, title: "Ücret", body: "DAAD’a göre kamu Studienkolleg’leri dönem katkı payı dışında ücretsiz programlar sunar; özel Studienkolleg’ler çoğu zaman ücret alır.", checks: ["Özel kurumlarda ücret listesini yazılı iste"] }
      - { icon: calendar-days, title: "Başvuru takvimi", body: "Başvuru dönemleri kurumdan kuruma değişir. Universität Stuttgart örneğinde kış yarıyılı için 15 Mayıs-15 Temmuz, yaz yarıyılı için 15 Kasım-15 Ocak arası başvuru alınır.", checks: ["uni-assist üzerinden başvuruyorsan en az sekiz hafta önceden başla"] }
  process:
    variant: basic
    steps:
      - label: "Gerekiyor mu?"
        studentQ: "Studienkolleg bana gerekli mi?"
        studentA: "Diploma türünü, YKS durumunu ve hedef bölümü aynı anda okuruz; doğrudan lisans ya da hazırlık yılı ihtimalini yazılı ayırırız."
        parentQ: "Bir yıl kaybı olur mu?"
        parentA: "Süre ve maliyeti baştan yazarız; karar sizindir, gerekçesi görünür olur."
      - label: "Kurs ve kurum"
        studentQ: "Hangi kursa ve hangi Studienkolleg’e başvurmalıyım?"
        studentA: "Hedef bölümün kurs türünü, kurumun giriş sınavını ve takvimini yan yana koyarız."
        parentQ: "Kamu mu özel mi?"
        parentA: "Ücret, takvim ve kabul koşullarını iki seçenek için ayrı çıkarırız."
      - label: "Dil ve giriş sınavı"
        studentQ: "Almanca için ne zaman hazırlanmalıyım?"
        studentA: "Giriş sınavı ve başvuru son tarihinden geriye doğru bir Almanca takvimi kurarız; tekrar için tampon bırakırız."
        parentQ: "Dil süreci uzar mı?"
        parentA: "Dil, başvuru ve vize takvimini tek çizelgede gösteririz."
      - label: "Bütçe ve vize"
        studentQ: "Hazırlık yılında ne kadar para gerekir?"
        studentA: "Dönem katkısı, konaklama, sigorta ve geçim kanıtını ayrı kalemlerde çıkarırız."
        parentQ: "Mali belgeleri ne zaman hazırlamalıyız?"
        parentA: "Güncel tutarları resmî kaynaktan teyit eder, gereken belgeleri baştan söyleriz."
  costs:
    title: "Studienkolleg ve sonrası: kalemler"
    rows:
      - { label: "Kamu Studienkolleg’i", note: "Dönem katkı payı hariç ücretsiz (DAAD)", value: "ücretsiz (dönem katkısı hariç)", kind: text }
      - { label: "Özel Studienkolleg", note: "Kuruma göre; çoğu zaman ücretli", value: null, gap: "kurumun resmî ücret sayfası" }
      - { label: "Dönem katkı payı", note: "Üniversiteye göre; DAAD genel aralığı", value: "70-430 € / dönem", kind: price }
      - { label: "Almanca hazırlık ve sınav", note: "TestDaF, DSH ya da kurumun kabul ettiği sınav", value: null, gap: "sınav ücretleri" }
      - { label: "Geçim kanıtı", note: "Blokaj hesabı ya da yükümlülük beyanı", value: "992 € / ay", kind: price }
    footnote: "Tutarlar DAAD sayfalarından alındı (Kasım 2026 itibarıyla); başvurudan önce kurumun resmî sayfasından teyit edin."
  faqs:
    - uni/universite-almanya-studienkolleg--1
    - uni/universite-almanya-studienkolleg--2
    - uni/universite-almanya-studienkolleg--3
    - uni/studienkolleg-kesin-yil-kaybi-mi
    - uni/campus-global-kabul-garantisi-verir-mi
    - uni/turkiye-lisesiyle-dogrudan-kabul-mumkun-mu
  related:
    - /universite/almanya/
    - /universite/almanya/yks-sarti/
    - /universite/almanya/nc-puani/
    - /araclar/uygunluk-kontrolu/
---
Studienkolleg, Almanya’da okul diploması yükseköğretime giriş yeterliliği olarak tanınmayan uluslararası adayların gittiği hazırlık kursudur. DAAD’a göre kurs, Almanya’da öğrenim için gereken genel, alana özgü ve dil yeterliliklerini kazandırır; Almancayı C1 düzeyine kadar öğretir, genellikle iki yarıyıl sürer ve Feststellungsprüfung (FSP) sınavıyla biter. Bu sınavı geçenler hedef alanda lisans programlarına başvurabilir. Studienkolleg’in sana gerekip gerekmediği ise diplomana ve YKS durumuna bağlıdır; bu kararı [Almanya’da üniversite okumak için YKS gerekli mi](/universite/almanya/yks-sarti/) rehberinde ayrıntılı ele aldık. Ülkenin genel çerçevesi için [Almanya’da üniversite okumak](/universite/almanya/) sayfasına bakabilirsin.

> Son kontrol: Kasım 2026. Aşağıdaki bilgiler DAAD, uni-assist ve bir üniversite sayfasına dayanır; şartlar, ücretler ve tarihler Studienkolleg’den Studienkolleg’e değişir. Başvurudan önce kurumun resmî sayfasından teyit edin. Campus Global kabul garantisi vermez.

## Studienkolleg kimler için?

DAAD’a göre Studienkolleg, okul diploması yükseköğretime giriş yeterliliği sayılmayan adaylar içindir. Türkiye’den başvuranlarda bu durum lise türüne, YKS’de bir programa yerleşilip yerleşilmediğine ve hedef bölüme göre değişir. Açık lise, meslek lisesi ve önlisans gibi özel durumları [lise mezunu Almanya’da üniversite okuyabilir mi](/universite/almanya/lise-mezunu/) rehberinde topladık. Kesin cevap için hedef üniversitenin kabul sayfası ve DAAD’ın kabul koşulları veritabanı karşılaştırmalı okunmalıdır; veritabanı yalnızca yol göstericidir.

## Studienkolleg in Germany: kurs türleri

Studienkolleg’ler hedef bölümüne göre kurslara ayrılır. DAAD üniversite yolu için beş tür sayar: M (tıp, biyoloji, eczacılık), W (işletme, iktisat, sosyal bilimler), G (beşeri bilimler, Germanistik), T (matematik-fen ve teknik) ve S (dil programları). Uygulamalı bilimler üniversitelerine hazırlayan kurslar ise TI (teknik), WW (ekonomi), GD (yaratıcı ve sanatsal) ve SW (sosyal bilimler) olarak adlandırılır. Her Studienkolleg her türü sunmaz; bu yüzden önce hedef bölümünü, sonra o bölümün hangi kursu kabul ettiğini belirlemelisin.

## Studienkolleg şartları

Kursa girmek için okul diplomanın Almanya’da doğrudan geçerli sayılmaması ve yeterli Almanca gerekir; kurumlar ayrıca bir giriş sınavı yapabilir. uni-assist, kursun Almanca verildiği için başvuruda yeterli Almanca beklendiğini, bunun sonradan İngilizce programda okuyacaklar için de geçerli olduğunu yazar. Universität Stuttgart’ın sayfasında en az 500-800 saatlik Almanca bilgisi, iki dersten bir giriş sınavı ve sınavın yalnızca bir kez tekrarlanabilmesi öngörülür. Başka kurumların sınavı ve dil seviyesi farklı olabilir. Sınavın ayrıntısı için [Studienkolleg giriş sınavı](/universite/almanya/studienkolleg-giris-sinavi/) rehberine geç.

## Studienkolleg ücretleri: kamu ve özel fark ediyor

DAAD’a göre kamu Studienkolleg’leri dönem katkı payı dışında ücretsiz programlar sunar. Özel Studienkolleg’ler ise çoğu zaman ücret alır. Almanya üniversite hazırlık fiyatları kurumdan kuruma değişir; bu nedenle bir özel kurumun ücretini yalnızca kendi resmî sayfasından yazılı olarak teyit etmelisin. Hazırlık yılında kursun ücretinden bağımsız olarak konaklama, sağlık sigortası ve vize için geçim kanıtı maliyeti sürer; bu kalemleri [Almanya bloke hesap](/ulkeler/almanya/bloke-hesap/) rehberiyle de düşünmek gerekir.

## Studienkolleg sommersemester: takvim

Studienkolleg başvuru dönemleri kurumdan kuruma değişir. Universität Stuttgart örneğinde kış yarıyılı için 15 Mayıs-15 Temmuz, yaz yarıyılı (Sommersemester) için 15 Kasım-15 Ocak arası başvuru alınır; bu üniversite Studienkolleg başvurusunu kendi C@MPUS portalından alır. Başvuru uni-assist üzerinden yürüyorsa uni-assist, değerlendirmenin standart işlemde dört ila altı hafta sürdüğünü yazar ve başvuruyu son tarihten en az sekiz hafta önce yapmanı önerir. Güncel tarihi her zaman başvuracağın kurumun sayfasından kontrol et.

## Studienkolleg sonrası: lisansa geçiş

FSP’yi geçtikten sonra hedef alandaki lisans programlarına başvurursun. Kontenjanlı bölümlerde NC ayrıca devreye girer; mantığını [Almanya NC puanı](/universite/almanya/nc-puani/) sayfasında anlattık. Hazırlık yılının dışında kalan seçenekleri ve yaygın şartları [Almanya’da üniversite okuma şartları](/universite/almanya/sartlar/) sayfasında bulabilirsin.

## Aileler için kısa not

Siz de hazırlık yılını bir zaman kaybı olarak değil, ayrı bir planlama kalemi olarak görün. Süre, ücret ve geçim kanıtı baştan yazıldığında sürprizler azalır. Kamu Studienkolleg’inde dönem katkı payı dışında ücret alınmaz, ama yer ve başvuru dönemi sınırlı olabileceğinden alternatif planı da hazırda tutmak gerekir.

## Sonraki adım

Studienkolleg sana gerekliyse önce giriş sınavı takvimini kur; gerekli değilse başvuru kanalını seçmek için [Almanya üniversite başvuru](/universite/almanya/basvuru/) rehberine geç. Profilini hızlıca görmek için [uygunluk kontrolünü](/araclar/uygunluk-kontrolu/) kullanabilirsin.
