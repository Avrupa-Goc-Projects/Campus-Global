---
# R123 /araclar/yks-ile-almanya-tercih-robotu/ (T10 tool, P1, W2). Port of Avrupa Göç's "YKS ile Almanya Tercih Robotu"
# (user decision 2026-11-05: MyGermanUniversity snapshot accepted, AG's placeholder NC table kept in
# src/data/yks-robot/nc-tables.ts until the client sends the verified one). Island: src/components/tools/tool-yks-ile-almanya-tercih-robotu.astro.
path: /araclar/yks-ile-almanya-tercih-robotu/
template: T10
register: R123
title: "YKS puanı ile Almanya’da okumak: bölümler | Campus Global"
description: "YKS puanı ile Almanya’da okumak: puanını, puan türünü ve hedef alanını gir; uygun bölümleri, devlet üniversitelerini ve dil hazırlığını sıralı gör."
cardTitle: "YKS ile Almanya tercih robotu"
cardText: "YKS puanınla Almanya’da bölüm ve üniversite listeni gör."
h1: "YKS puanı ile Almanya’da okumak: tercih robotuyla hangi bölüm, hangi üniversite?"
lead: "YKS yılını, puan türünü ve yerleştirme puanını gir, 2-3 hedef alan seç. Robot Türkiye’de tercih edebileceğin bölümleri ve Almanya’daki üniversite seçeneklerini sıralar."
pill: "Araçlar · Almanya"
line: uni
country: almanya
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Araçlar", "/araclar/"]
  - ["YKS ile Almanya tercih robotu", "/araclar/yks-ile-almanya-tercih-robotu/"]
priority: P1
phase: "1"
headTerm: "yks puanı ile almanya'da okumak"
supportingTerms: ["yks ile almanya", "yks puanı ile almanya üniversite", "almanya tercih robotu", "yks puanıyla almanya'da hangi bölüm", "yks ile almanya'da okumak"]
reviewBy: 2027-03-01
updatedDate: 2026-11-10
publishedDate: 2026-11-05
sources:
  - { name: "Alman Büyükelçiliği Ankara, Almanya’da yüksek öğrenim bilgi notu (son güncelleme 18.08.2025)", url: "https://tuerkei.diplo.de/resource/blob/2730508/cac0ec3ac67784a9af9d37917a45dbeb/merkblatt-studium-tur-data.pdf", accessed: 2026-11-04 }
  - { name: "uni-assist, Türkiye için belge bilgileri (Lise Diploması)", url: "https://www.uni-assist.de/tools/laenderhinweise/laenderdetails/country/tr/", accessed: 2026-11-04 }
  - { name: "uni-assist, çevrim içi başvuru SSS", url: "https://www.uni-assist.de/en/faqs/apply-online/", accessed: 2026-11-05 }
  - { name: "DAAD, Requirements for studying in Germany", url: "https://www.daad.de/en/studying-in-germany/requirements/overview/", accessed: 2026-11-04 }
  - { name: "DAAD, Studienkollegs", url: "https://www.daad.de/en/studying-in-germany/requirements/studienkollegs/", accessed: 2026-11-04 }
  - { name: "KMK, Vereinbarung über die Festsetzung der Gesamtnote bei ausländischen Hochschulzugangszeugnissen (Beschluss vom 15.03.1991 i. d. F. vom 12.09.2013)", url: "https://www.kmk.org/fileadmin/Dateien/pdf/ZAB/Hochschulzugang_Beschluesse_der_KMK/GesNot05.pdf", accessed: 2026-11-05 }
  - { name: "MyGermanUniversity, üniversite listesi (sıralama etiketleri, 2 Ağustos 2026 anlık görüntüsü)", url: "https://www.mygermanuniversity.com/universities", accessed: 2026-08-02 }
sections:
  heads:
    topics: { title: "Robot nasıl çalışıyor?", lead: "Üç adım var: puanın, hedef alanların ve sıralı listen. Her adımda neye baktığımızı açıkça yazdık." }
    faq: { title: "YKS ile Almanya hakkında sorulanlar", lead: "Robotun ne söylediğini ve ne söylemediğini kısaca yazdık." }
    related: { title: "Listeni planına çevir", lead: "Not dönüşümü, giriş yolu ve başvuru kanalı için." }
  topics:
    title: "Robot nasıl çalışıyor?"
    items:
      - icon: target
        title: "Puan ve hedef alan"
        body: "YKS yılını, puan türünü (SAY, EA, SÖZ, DİL) ve yerleştirme puanını yazarsın, sonra Almanya’da okumak istediğin en fazla üç alanı seçersin."
        checks: ["Puan 100 ile 560 arasında olmalı", "Kararsızsan “Henüz karar vermedim” tüm alanları gösterir"]
      - icon: list-checks
        title: "Türkiye’deki bölümler"
        body: "Robot, Alman programlarını Türkiye’deki YKS bölümleriyle eşleştiren bir rehber tablosu kullanır. Bir bölüme dokununca o bölümle başvurabileceğin üniversiteler listenin başına geçer."
      - icon: landmark
        title: "Üniversite sıralaması"
        body: "Önce alanına uyan üniversiteler gelir; aynı uyumdakiler kendi içinde MyGermanUniversity’nin sıralama etiketine ve kurumun akademik profiline göre dizilir. Aynı eyaletten ya da aynı türden çok fazla kurum üst üste gelmez."
        checks: ["Harç bilgisi her kartta yazar", "Dil hazırlığı veren kurumlar ayrı listede"]
      - icon: shield-check
        title: "Ön liste, kabul değil"
        body: "Liste, görüşmeye değer seçenekleri gösterir. Kabul kararını üniversite verir; giriş koşullarını ve kontenjanları başvurmadan önce resmî sayfadan teyit et."
  faqs:
    - genel/araclar-yks-ile-almanya-tercih-robotu--1
    - genel/araclar-yks-ile-almanya-tercih-robotu--2
    - genel/araclar-yks-ile-almanya-tercih-robotu--3
    - genel/araclar-yks-ile-almanya-tercih-robotu--4
    - genel/araclar-yks-ile-almanya-tercih-robotu--5
  related:
    - /araclar/nc-hesaplama/
    - /universite/almanya/
    - /universite/almanya/studienkolleg/
    - /universite/almanya/uni-assist/
---
## YKS tercih robotu ne yapar?

Bu araç, YKS puanıyla Almanya’da okumayı düşünen lise öğrencileri ve velileri için ilk listeyi çıkarır. Puanını, puan türünü ve hedef alanlarını girersin; robot üç şey gösterir: Türkiye’de tercih edebileceğin ve Almanya’da kapı açan YKS bölümleri, alanına uyan Alman üniversiteleri ve dil hazırlığı ya da şartlı kabul veren kurumlar. İlk üç üniversite ve sayılar kişisel bilgi istemeden görünür; listenin tamamı için adını ve telefonunu bırakırsın.

> Son kontrol: Kasım 2026. Giriş koşulları Alman Büyükelçiliği Ankara’nın bilgi notuna (son güncelleme 18.08.2025), uni-assist ve DAAD sayfalarına dayanır. Kuralları ve kontenjanları başvurudan önce hedef üniversiteden teyit et; kararı üniversite verir.

## Türkiye’den lise mezunu Almanya’ya nasıl kabul edilir?

Almanya’da lisansa başvurmak için diplomanın Almanya’daki yükseköğretim giriş yeterliliğine denk sayılması gerekir. Alman Büyükelçiliği’nin Türk adaylar için hazırladığı bilgi notu, 12 yıllık genel lise mezunlarının YKS’de belirli bir puan eşiğini aşıp bir yükseköğretim programına yerleştiklerini belgelemeleri hâlinde, yerleştikleri dalda ya da benzer bir dalda doğrudan kabul edilebileceğini yazar. Yani YKS burada bir sıralama sınavı gibi değil, giriş yeterliliğini kanıtlayan bir belge gibi çalışır. Bu yüzden robot, Türkiye’de hangi bölüme yerleşirsen Almanya’da hangi programlara yaklaşabileceğini ilk satırda gösterir.

Not "kabul edilebilir" diyor, "kabul edilir" demiyor: eşik bir hak değil, doğrudan başvurunun alt sınırıdır. Bilgi notu eşiği 2018 sınavı üzerinden verdiği için güncel rakamı burada tekrar etmiyoruz; ayrıntısını [Almanya’da üniversite okumak için YKS gerekli mi](/universite/almanya/yks-sarti/) sayfasında anlattık.

## uni-assist ve başvuru kanalı

Birçok Alman üniversitesi uluslararası başvuruları uni-assist üzerinden alır. uni-assist’in Türkiye sayfasına göre Lise Diploması ile başvuranlar diplomanın kendisini ve YKS sonuç belgesinin yerleştirmeyi gösteren ikinci bölümünü sunar. Belgelerini çevrim içi yüklersin, uni-assist inceler ve sonuç olumluysa başvurun üniversiteye gider ya da sana bir VPD belgesi düzenlenir. Her üniversite uni-assist kullanmaz; hangi kanalın geçerli olduğunu hedef üniversitenin sayfası söyler. Adımları [uni-assist rehberinde](/universite/almanya/uni-assist/) topladık.

## Doğrudan giriş mi, Studienkolleg mi?

Diploman Almanya’da doğrudan giriş yeterliliği sayılmıyorsa DAAD’ın tarif ettiği yol Studienkolleg’dir: iki yarıyıllık bir hazırlık kursu ve sonunda Feststellungsprüfung adlı bir sınav. YKS’ye girmeyen ya da bir programa yerleşemeyen adaylar için genellikle bu yol gündeme gelir. Robotun listesindeki üniversiteler doğrudan başvuru için hazırlanmıştır; kendi durumunda hangi yolun geçerli olduğunu [Studienkolleg nedir](/universite/almanya/studienkolleg/) sayfasından ve hedef üniversiteden kontrol et.

## NC nedir, robottaki NC karşılığı ne anlama gelir?

NC (Numerus clausus), kontenjanı sınırlı bölümlerde adayların not ve ek ölçütlerle sıralanmasıdır. Tıp, diş hekimliği ve eczacılık gibi alanlarda belirleyici olabilir; birçok bölümde ise kontenjan sınırı yoktur. NC her dönem başvuran sayısına göre değişir, sabit bir puan değildir.

Robotun gösterdiği "NC karşılığın", YKS puanını Alman not ölçeğinde (1,0 en iyi, 4,0 geçme sınırı) kabaca bir yere koyan bir ön tahmindir. Resmî not dönüşümü YKS puanından değil, lise diploma notundan yapılır: uni-assist ve üniversiteler, KMK kararındaki modifiye Bayern formülünü kullanır. Diploma notunun karşılığını görmek için [Almanya NC hesaplama](/araclar/nc-hesaplama/) aracını kullan.

## Puan türü neden soruluyor?

Alman programlarının Türkiye’deki karşılıkları puan türüne göre ayrılır. Örneğin bilgisayar bilimine yakın bir Alman programına SAY ile yerleşilen mühendislik bölümleri de, EA ile yerleşilen yönetim bilişim sistemleri de kapı açabilir. Robot, seçtiğin puan türüyle tercih edebileceğin bölümleri öne alır; puan türü etiketi olmayan, uygulanması belirsiz eşleşmeleri hiç göstermez. Puan türünü değiştirmek için sonuç ekranındaki "Puanı değiştir" düğmesini kullanabilirsin.

## Liste nasıl sıralanıyor?

Üniversiteler önce seçtiğin alanlara uyum derecesine göre gruplanır: tam uyanlar, yakın alandakiler, sonra diğerleri. Her grubun içinde MyGermanUniversity’nin herkese açık listesindeki dünya sıralaması etiketi, sonra kurumun akademik profili, en son da puan türün ve kontenjanlı bölümlerin önerilen YKS seviyesi hesaba girer. Liste dolarken aynı eyaletten en fazla dört, aynı kurum türünden en fazla sekiz üniversite önce alınır, yer kalırsa geri kalanlarla tamamlanır; böylece herkes aynı on kurumu görmez. Sanat ve tasarım seçenlerde sanat akademileri, uygulamalı alan seçenlerde uygulamalı bilimler üniversiteleri bir basamak öne alınır.

Harç bilgisi kart üzerinde yazar. Almanya’da devlet üniversitelerinin büyük kısmı lisansta harç almaz; Baden-Württemberg AB dışından gelen öğrencilerden harç alır, TU München de kendi harcını uygular. Tutarlar programa göre değiştiği için kartlarda rakam yerine durum yazar.

## Sonuçları nasıl okumalısın?

Liste bir başlangıç noktasıdır: hangi bölümlerin ve üniversitelerin konuşmaya değer olduğunu gösterir. Programın dili, Almanca seviyesi, başvuru tarihleri ve kontenjanlar her dönem değişebilir. Bir kartta "Bu üniversiteyi sor" dersen danışmanın o kurumla ilgili soruna döner. Formu göndermediğin sürece girdiğin puan ve seçtiğin alanlar bize ulaşmaz; gönderirsen danışman aynı soruları baştan sormadan listeni seninle birlikte okur.

## Sonraki adım

Listeni gördükten sonra genel yolu [Almanya’da üniversite okumak](/universite/almanya/) sayfasında oku, belgeleri hazırlamaya başlamadan önce [ücretsiz ön görüşme](/ucretsiz-danismanlik/) ayır.
