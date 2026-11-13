---
# R104 /universite/almanya/bolumler/ (T07 router hub, P1, W4a). Wire stage, 2026-11-05. Thin, link-heavy
# router to the Germany department pages (cluster DE 1.1 note); facts only from the sources below.
path: /universite/almanya/bolumler/
template: T07
register: R104
title: "Almanya’da hangi üniversite bölümleri var? | Campus Global"
description: "Almanya’da hangi üniversite bölümleri var, nasıl bulunur? Tıp, mühendislik, psikoloji ve İngilizce programlar için giriş yolu ve resmî program arama."
cardTitle: "Almanya’da hangi bölümler var"
cardText: "Bölüm arama, Studienkolleg kursu ve giriş yolu."
h1: "Almanya’da üniversite bölümleri: Resmî veritabanında ara, sonra seç."
lead: "Almanya’da bölümleri resmî veritabanlarında ararsın: Hochschulkompass tüm programları, DAAD uluslararası programları listeler. Tıp gibi bazı alanların başvuru yolu ayrıdır."
pill: "Üniversite · Almanya"
line: uni
country: almanya
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Üniversite", "/universite/"]
  - ["Almanya", "/universite/almanya/"]
  - ["Bölümler", "/universite/almanya/bolumler/"]
priority: P1
phase: "2"
headTerm: "almanya üniversite bölümleri"
supportingTerms: ["almanya da hangi üniversite bölümleri var", "almanya da yüksek lisans bölümleri", "almanya'da okunabilecek bölümler"]
reviewBy: 2027-03-01
updatedDate: 2026-11-10
publishedDate: 2026-11-05
sources:
  - { name: "Hochschulrektorenkonferenz (HRK), Hochschulkompass program arama", url: "https://www.hochschulkompass.de/en/degree-programmes.html", accessed: 2026-11-05 }
  - { name: "DAAD, uluslararası programlar veritabanı", url: "https://www2.daad.de/deutschland/studienangebote/international-programmes/en/", accessed: 2026-11-05 }
  - { name: "hochschulstart.de, uluslararası başvuranlar", url: "https://www.hochschulstart.de/informieren-planen/internationale-bewerbende", accessed: 2026-11-05 }
  - { name: "DAAD, Studienkolleg kursları ve süresi", url: "https://www.daad.de/de/in-deutschland-studieren/voraussetzungen/studienkollegs/", accessed: 2026-11-05 }
sections:
  heads:
    facts: { title: "Almanya’da bölüm seçimi, kısaca" }
    topics: { title: "Alanına göre giriş yolu", lead: "Her kartta alanın giriş yolu ve ayrıntılı sayfası var." }
    faq: { title: "Almanya’da bölümler hakkında sorulanlar", lead: "Program arama, tıp başvurusu ve Studienkolleg üzerine kısa cevaplar." }
    related: { title: "Bölümden plana", lead: "Şartlar, başvuru, NC ve İngilizce programlar." }
    lead: { title: "Bölümünü netleştirelim", lead: "Hedef alanını, diplomanı ve dil seviyeni yaz; hangi programların ve hangi giriş yolunun sana uyduğunu çıkaralım." }
  hero:
    trust:
      - { icon: scale, text: "Kabul garantisi vermeyiz, bölümü ve yolu birlikte seçeriz" }
  facts:
    - { value: "HRK", label: "Hochschulkompass: bilgiyi yükseköğretim kurumlarının kendisi girer" }
    - { value: "DAAD", label: "uluslararası programlar: lisans, yüksek lisans ve doktora, dile göre filtre" }
    - { value: "4 bölüm", label: "tıp, diş hekimliği, veterinerlik ve eczacılık hochschulstart kapsamında" }
    - { value: "2 dönem", label: "Studienkolleg genellikle bu kadar sürer, alana göre kurs seçilir" }
  topics:
    title: "Alanına göre giriş yolu"
    items:
      - { icon: stethoscope, title: "Tıp ve sağlık", body: "Tıp, diş hekimliği, veterinerlik ve eczacılık hochschulstart kapsamında. Almanlarla eşit sayılmayan uluslararası adaylar ise kural olarak doğrudan üniversiteye ya da uni-assist üzerinden başvurur.", checks: ["Hangi yolun sana uyduğunu üniversite sayfasından teyit et"] }
      - { icon: wrench, title: "Mühendislik", body: "Mühendislik hem araştırma üniversitesinde hem uygulamalı bilimler üniversitesinde (FH) okunur. Studienkolleg gerekiyorsa üniversitede T-Kurs, FH’de TI-Kurs bu alana hazırlar.", checks: ["Okul türünü bölüme göre seç"] }
      - { icon: users, title: "Psikoloji", body: "Psikoloji lisansı çoğu zaman Almanca yürür ve kontenjanlıdır. İngilizce seçenekler azdır; yolu baştan ayırmak gerekir.", checks: ["Lisans ve yüksek lisans yolunu ayrı oku"] }
      - { icon: chart-line, title: "Ekonomi ve işletme", body: "Studienkolleg gerekiyorsa üniversitede W-Kurs ekonomi ve sosyal bilimlere, FH’de WW-Kurs ekonomi programlarına hazırlar. Özel üniversitelerde ücret ayrıca okunur.", checks: ["Devlet ve özel üniversiteyi ayrı karşılaştır"] }
      - { icon: globe, title: "İngilizce programlar", body: "DAAD’ın uluslararası programlar veritabanı İngilizce yürüyen lisans programlarını da listeler ve dile göre filtrelenir.", checks: ["Dil belgesi ve giriş yeterliliğini ayrı kontrol et"] }
      - { icon: book-open, title: "Beşeri bilimler ve diller", body: "Studienkolleg gerekiyorsa G-Kurs beşeri bilimlere ve Almanca filolojisine, S-Kurs dil programlarına hazırlar.", checks: ["Program dilinin çoğu zaman Almanca olduğunu baştan hesaba kat"] }
  faqs:
    - uni/universite-almanya-bolumler--1
    - uni/universite-almanya-bolumler--2
    - uni/universite-almanya-bolumler--3
  related:
    - /universite/almanya/sartlar/
    - /universite/almanya/basvuru/
    - /araclar/nc-hesaplama/
    - /araclar/uygunluk-kontrolu/
---
## Almanya’daki üniversiteler ve bölümleri nerede aranır?

Almanya’da hangi bölümün hangi üniversitede okutulduğunu iki resmî veritabanından bulursun. Rektörler Konferansı’nın (HRK) **Hochschulkompass** portalı lisans, yüksek lisans ve devlet sınavıyla biten programları listeler; bilgiyi yükseköğretim kurumlarının kendisi girer ve günceller. **DAAD’ın uluslararası programlar veritabanı** ise uluslararası öğrencilere yönelik lisans, yüksek lisans ve doktora programlarını gösterir ve eğitim diline göre filtrelenir. Ülke çerçevesi için [Almanya’da üniversite okumak](/universite/almanya/) sayfasından başla.

## Bölüm sayfaları

- **Tıp:** [Almanya’da tıp okumak](/universite/almanya/tip/) sayfası maliyeti, Almanca şartını ve başvuru yolunu anlatır. Kontenjanlı bölümlerin mantığı için [Almanya NC puanı](/universite/almanya/nc-puani/) sayfasına bak.
- **Mühendislik:** [Almanya’da mühendislik okumak](/universite/almanya/muhendislik/) sayfası araştırma üniversitesi ile FH arasındaki farkı ve dil şartını karşılaştırır.
- **Psikoloji:** [Almanya’da psikoloji okumak](/universite/almanya/psikoloji/) sayfasında lisans ve yüksek lisans yolları ayrı ayrı anlatılır.
- **İngilizce programlar:** [Almanya’da İngilizce lisans eğitimi](/universite/almanya/ingilizce-programlar/) sayfası program bulmayı, dil belgesini ve harcı anlatır.

## Almanya’da hangi bölüm okunmalı? Seçenekleri daraltma sırası

Bu sayfa sana tek bir bölüm önermez; doğru bölüm ilgine, notuna ve giriş yoluna göre değişir. Almanya’da okunabilecek bölümler çok; okunacak bölümleri şu sırayla daraltabilirsin:

1. İlgilendiğin alanı Hochschulkompass ve DAAD veritabanında ara; programın öğretim dilini not al.
2. Bölümün kontenjanlı olup olmadığına bak. Kontenjanlıysa NC mantığı devreye girer.
3. Giriş yolunu kontrol et: diploman doğrudan girişe yetmiyorsa Studienkolleg gündeme gelir ve kurs bölüme göre seçilir.
4. Okul türünü ve şehri seç; bunu bir sonraki bölümde topladık.

## Üniversite türü ve şehir

Aynı bölümü devlet üniversitesinde, uygulamalı bilimler üniversitesinde ya da özel bir üniversitede okuyabilirsin. Farkları [Almanya devlet üniversiteleri](/universite/almanya/devlet-universiteleri/) ve [Almanya özel üniversiteler](/universite/almanya/ozel-universiteler/) sayfalarında anlatıyoruz. Sıralamaları kaynak ve yılıyla [Almanya en iyi üniversiteler](/universite/almanya/en-iyi-universiteler/) sayfasında okuyabilirsin. Şehir örnekleri için [Bremen](/universite/almanya/bremen/) ve [Dortmund](/universite/almanya/dortmund/) sayfaları var.

## Studienkolleg gerekiyorsa kurs bölüme göre seçilir

Diploman doğrudan girişe yetmiyorsa Studienkolleg gündeme gelir. DAAD’a göre hazırlık genellikle iki dönem sürer ve hedef bölüme göre bir kurs seçilir: üniversitede tıp, biyoloji ve eczacılık için M-Kurs, matematik, fen ve teknik bölümler için T-Kurs, ekonomi ve sosyal bilimler için W-Kurs, beşeri bilimler için G-Kurs, dil programları için S-Kurs. Uygulamalı bilimler üniversitelerinde TI, WW, GD ve SW kursları var. Ayrıntı için [Studienkolleg](/universite/almanya/studienkolleg/) ve [Studienkolleg giriş sınavı](/universite/almanya/studienkolleg-giris-sinavi/) sayfalarına bak.

## Yüksek lisans bölümleri

Lisans sonrası için aynı veritabanlarında yüksek lisans programlarını da ararsın. Yol ve belgeler için [Almanya yüksek lisans](/yuksek-lisans/almanya/) ve [Almanya İngilizce yüksek lisans](/yuksek-lisans/almanya/ingilizce/) sayfalarına geç.

## Sonraki adım

Bölümünü daralttıysan [Almanya üniversite şartları](/universite/almanya/sartlar/) ile giriş yeterliliğini kontrol et, sonra [Almanya üniversite başvurusu](/universite/almanya/basvuru/) adımlarına geç. Notunun Alman sistemindeki karşılığını görmek için [Almanya NC hesaplama](/araclar/nc-hesaplama/) aracını kullanabilirsin.
