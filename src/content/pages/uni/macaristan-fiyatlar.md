---
# R040 /universite/macaristan/fiyatlar/ (T06 price, P0, W3, new-cond). Batch Macaristan-universite-1. Also owns yaşam maliyeti.
path: /universite/macaristan/fiyatlar/
template: T06
register: R040
title: "Macaristan üniversite fiyatları 2026: ücret | Campus Global"
description: "Macaristan üniversite fiyatları: tıp, diş hekimliği ve işletme ücretleri, Budapeşte kirası ve aylık yaşam gideri. Resmî üniversite sayfalarından."
cardTitle: "Macaristan fiyatları"
cardText: "Öğrenim ücreti, kira ve aylık yaşam gideri."
h1: "Macaristan üniversite fiyatları 2026: Ücret ve yaşam gideri birlikte."
lead: "Macaristan'da öğrenim ücreti alana ve üniversiteye göre büyük fark gösterir. Resmî sayfalardaki ücretleri, Budapeşte ve Debrecen için kira ve yaşam gideri tahminleriyle tek tabloda topladık."
pill: "Bütçe · Macaristan"
line: uni
country: macaristan
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Üniversite", "/universite/"]
  - ["Macaristan", "/universite/macaristan/"]
  - ["Fiyatlar", "/universite/macaristan/fiyatlar/"]
priority: P0
phase: "2"
headTerm: "macaristan üniversiteleri fiyatları"
supportingTerms: ["macaristan eğitim ve yaşam maliyeti", "macaristan üniversite harçları", "macaristan üniversite ücretleri", "budapeşte kira", "macaristan üniversite fiyatları"]
ymyl: true
reviewBy: 2027-02-01
updatedDate: 2026-11-10
publishedDate: 2026-11-04
dataGaps: [line-confirmation, price-matrix]
sources:
  - { name: "Semmelweis Üniversitesi, General Medicine ücretleri", url: "https://semmelweis.hu/english/programs-to-study-at-semmelweis-university/general-medicine/", accessed: 2026-11-04 }
  - { name: "Szeged Üniversitesi Tıp Fakültesi, öğrenim ücretleri", url: "https://www.med.u-szeged.hu/english/fees-and-discounts/tuition-fees", accessed: 2026-11-04 }
  - { name: "Debrecen Üniversitesi, öğrenim ücretleri", url: "https://edu.unideb.hu/p/tuition-fee-application-entrance-fee", accessed: 2026-11-04 }
  - { name: "Debrecen Üniversitesi, konaklama", url: "https://edu.unideb.hu/p/accommodation", accessed: 2026-11-04 }
  - { name: "Corvinus Üniversitesi, ücretler ve masraflar", url: "https://www.uni-corvinus.hu/post/landing-page/application/fees-and-costs/?lang=en", accessed: 2026-11-04 }
  - { name: "Stipendium Hungaricum, program ve kapsam", url: "https://stipendiumhungaricum.hu/about", accessed: 2026-11-04 }
sections:
  heads:
    facts: { title: "Macaristan bütçesi, kısaca" }
    costs: { title: "Ücret ve yaşam gideri, satır satır", lead: "Rakamlar üniversitelerin kendi sayfalarından; para birimleri ve dönemler farklıdır." }
    topics: { title: "Bütçeyi değiştirenler" }
    faq: { title: "Macaristan fiyatları hakkında sorulanlar" }
    related: { title: "Bütçeden sonra" }
  facts:
    - { value: "Euro ve dolar", label: "üniversiteler ücreti farklı para birimleriyle yazar" }
    - { value: "Yarıyıl", label: "tıpta ücret yarıyıl ya da yıl bazında verilir" }
    - { value: "Burs", label: "Stipendium Hungaricum öğrenim ücretini karşılar" }
  costs:
    title: "Ücret ve yaşam gideri, kalem kalem"
    icon: wallet
    rows:
      - { label: "Tıp, Semmelweis (Budapeşte)", note: "yarıyıl başına", value: "9.340 euro", kind: price }
      - { label: "Tıp, Szeged", note: "2027/28, 1-5. yıl, yarıyıl başına", value: "7.900 euro", kind: price }
      - { label: "Tıp, Debrecen", note: "yıllık, 2026/27 ücret tablosu; sigorta ve sağlık kontrolü dahil", value: "16.900 ABD doları", kind: price }
      - { label: "Diş hekimliği, Debrecen", note: "yıllık, 2026/27 ücret tablosu; sigorta ve sağlık kontrolü dahil", value: "17.500 ABD doları", kind: price }
      - { label: "Lisans, Corvinus (AEA dışı)", note: "yıllık; çoğu programda 7.000, iki programda 6.600 euro", value: "6.600-7.000 euro", kind: price }
      - { label: "Yurt (Budapeşte)", note: "Corvinus tahmini, aylık", value: "100-200 euro", kind: price }
      - { label: "Özel kira (Budapeşte)", note: "Corvinus tahmini, aylık", value: "250-750 euro", kind: price }
      - { label: "Özel kira (Debrecen)", note: "Debrecen Üniversitesi tahmini, aylık", value: "120.000-140.000 forint", kind: price }
      - { label: "Yemek ve diğer", note: "Corvinus tahmini, aylık", value: "250-350 euro", kind: price }
      - { label: "Aylık toplam (Budapeşte)", note: "Corvinus tahmini", value: "yaklaşık 500-1.100 euro", kind: price }
      - { label: "Pécs, tıp ve diş hekimliği", note: "resmî ücret sayfası ayrıca kontrol edilecek", value: null, gap: "resmî ücret sayfası", kind: price }
    footnote: "Kasım 2026 itibarıyla üniversitelerin kendi sayfalarından. Ücretler her yıl değişir; başvurudan önce resmî sayfadan teyit edin."
  topics:
    title: "Bütçeyi değiştirenler"
    items:
      - { icon: stethoscope, title: "Alan", body: "Tıp ve diş hekimliği, işletme ve mühendisliğe göre belirgin biçimde pahalıdır.", checks: ["Ücreti alana göre ayrı oku"] }
      - { icon: home, title: "Konaklama", body: "Yurt ve özel kira arasındaki fark, aylık bütçenin en büyük kalemidir.", checks: ["Yurt yeri sınırlı olabilir"] }
      - { icon: map-pin, title: "Şehir", body: "Budapeşte ile bölgesel kampüsler farklı bütçe sunar.", checks: [] }
      - { icon: award, title: "Burs", body: "Burs alırsan öğrenim ücreti düşer, yaşam giderine kısmi katkı kalır.", checks: ["Stipendium Hungaricum rehberine bak"] }
  faqs:
    - uni/universite-macaristan-fiyatlar--1
    - uni/universite-macaristan-fiyatlar--2
    - uni/universite-macaristan-fiyatlar--3
    - uni/universite-macaristan-fiyatlar--4
    - uni/universite-macaristan-fiyatlar--5
  related:
    - /universite/macaristan/
    - /universite/macaristan/tip/
    - /universite/macaristan/stipendium-hungaricum/
    - /araclar/butce-hesaplama/
---
Üniversitelerin resmî sayfalarına göre Macaristan’da öğrenim ücreti alana ve üniversiteye göre yıllık yaklaşık 6.600 euro ile 17.500 ABD doları arasında görünüyor; tıpta ücret daha yüksek, işletme gibi alanlarda daha düşük. Yaşam gideri için Corvinus Üniversitesi Budapeşte’de aylık yaklaşık 500 ile 1.100 euro tahmin ediyor. [Macaristan’da üniversite okumak](/universite/macaristan/) sayfasında yolu, bu sayfada rakamları görürsün.

> Son kontrol: Kasım 2026. Ücretler ve kurlar değişir, bu tablo bir bütçe başlangıcıdır. Campus Global kendi hizmet bedelini bu sayfada yazmaz; onu danışmanlık görüşmesinde ayrıca konuşuruz.

## Macaristan üniversite fiyatları nasıl okunur?

Tablodaki ücretler üniversitelerin kendi sayfalarından alındı ve aynı ölçüde karşılaştırılabilir değil. Semmelweis ve Szeged yarıyıl başına ücret yazar; Debrecen ve Corvinus yıllık yazar. Para birimleri de farklıdır: euro, ABD doları ve forint yan yana görünür. Karşılaştırma yaparken önce tüm ücretleri yıllık ve tek para birimine çevir, sonra neyin dahil olduğuna bak. Örneğin Debrecen’in sayfası sağlık sigortası, sağlık kontrolü ve öğrenci kartını ücrete dahil sayar; diğer üniversiteler bu kalemleri ayrı yazabilir. Türkiye uyruklular için 2027/2028 dönem ücreti örneği: [Nyíregyháza Üniversitesi](/universite/macaristan/nyiregyhaza-universitesi/).

Tek seferlik ücretleri de unutma. Semmelweis için başvuru işlem ücreti 250 euro, kayıt ücreti 230 euro ve depozito 2.000 euro’dur; depozito ilk yarıyılın ücretinden düşülür. Debrecen için başvuru ücreti 150 dolar, giriş sınavı ücreti 350 dolardır. Corvinus lisans başvurusunda 100 euro başvuru ücreti alır; 2027 kabul döneminde ödenen öğrenim ücretinin 500 euro’luk kısmı iade edilmeyen kayıt bedeli sayılır. Corvinus’un ücretini ve giriş sınavını [Corvinus Üniversitesi](/universite/macaristan/corvinus-universitesi/) sayfasında anlattık.

## Macaristan üniversitelerinin bölümlerine göre fiyatlar: tıp ve diş hekimliği

Sağlık alanları tablonun en pahalı satırlarıdır. Semmelweis’te tıp yarıyıl başına 9.340 euro, yani yılda yaklaşık 18.680 euro; Szeged’de 2027/28 için yarıyıl başına 7.900 euro, yani yılda 15.800 euro. Debrecen’de tıp yıllık 16.900, diş hekimliği 17.500 ABD dolarıdır. Altı yıllık bir programda toplamı yıllık rakamdan kabaca tahmin edebilirsin; ancak ücretler yıllar içinde değişebilir. Szeged’de 6. yıl için tek seferde 7.900 euro yazılıdır; öğrenci stajların yarısından fazlasını üniversite hastanelerinde yapmak isterse fark orantılı olarak ödenir. Sınav, ayrıntı ve kabul koşulları için [Macaristan’da tıp okumak](/universite/macaristan/tip/) sayfasına bak.

## Budapeşte’de kira ve aylık yaşam maliyeti ne kadar?

Corvinus Üniversitesi aylık yurt masrafını 100-200 euro, özel daire kirasını 250-750 euro, yemek ve diğer giderleri 250-350 euro olarak tahmin eder ve toplamı yaklaşık 500-1.100 euro verir. Bu, üniversitenin kendi tahminidir; mahalleye, daire türüne ve yaşam tarzına göre sapabilir. Bölgesel şehirlerde fark vardır: Debrecen Üniversitesi özel daire kirasını ayda 120.000-140.000 forint olarak yazar. Hangi şehrin sana uyduğunu [Debrecen’de üniversite okumak](/universite/macaristan/debrecen/) ve [Budapeşte’de üniversite okumak](/universite/macaristan/budapeste/) sayfalarında karşılaştır.

## Burs bütçeyi nasıl değiştirir?

Stipendium Hungaricum bursu resmî sayfaya göre öğrenim ücretini karşılar. Ayrıca aylık harçlık (lisans ve yüksek lisans için 43.700 forint), ücretsiz yurt ya da ayda 40.000 forint kira katkısı, sağlık hizmeti ve tamamlayıcı sağlık sigortası sağlar. Bunlar yaşam giderine kısmi katkıdır; geri kalanı senin bütçenden karşılanır. Kapsam, takvim ve şartlar için [Stipendium Hungaricum](/universite/macaristan/stipendium-hungaricum/) rehberine bak.

## Kendi bütçeni hesapla

Kendi toplamını çıkarmak için [bütçe hesaplama](/araclar/butce-hesaplama/?ulke=macaristan) aracına bakabilirsin. Profilinin hangi seçeneklere uyduğunu görmek için [uygunluk kontrolü](/araclar/uygunluk-kontrolu/) de var. Vize için gereken mali belgeler ve tutarlar ayrı bir konudur; [Macaristan öğrenci vizesi](/ulkeler/macaristan/vize/) rehberinde güncel konsolosluk bilgisini kontrol et.

## Sonraki adım

Bütçeni çıkardıysan sıradaki adım sınavdır: [Macaristan üniversite giriş sınavı](/universite/macaristan/giris-sinavi/) sayfasında formatı ve hazırlığı görürsün.
