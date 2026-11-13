---
# R033 /araclar/nc-hesaplama/ (T10 tool, P0, W2). Tool agent "nc". Island: src/components/tools/tool-nc-hesaplama.astro.
path: /araclar/nc-hesaplama/
template: T10
register: R033
title: "NC puanı hesaplama: Almanya notunu çevir | Campus Global"
description: "NC puanı hesaplama aracı: en yüksek, geçme ve kendi notunu yaz; modifiye Bayern formülüyle Alman notunu kişisel bilgi vermeden gör."
cardTitle: "Almanya NC hesaplama"
cardText: "Notunu Alman sistemine çevir, sonucu hemen gör."
h1: "Almanya NC puanı hesaplama: Notunu Alman sistemine çevir."
lead: "Üç not yaz, modifiye Bayern formülüyle Alman notunu gör. Sonuç kişisel bilgi istemeden çıkar; resmî dönüşümü başvurduğun kurum yapar."
pill: "Araçlar · Almanya"
line: uni
country: almanya
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Araçlar", "/araclar/"]
  - ["Almanya NC hesaplama", "/araclar/nc-hesaplama/"]
priority: P0
phase: "1"
headTerm: "nc puanı hesaplama"
supportingTerms: ["almanya nc hesaplama", "nc puan hesaplama", "almanya not hesaplama", "almanya üniversite puan hesaplama", "bayerische formel", "almanya not sistemi hesaplama", "uni assist nc hesaplama"]
reviewBy: 2027-03-01
updatedDate: 2026-11-10
publishedDate: 2026-11-05
sources:
  - { name: "KMK, Vereinbarung über die Festsetzung der Gesamtnote bei ausländischen Hochschulzugangszeugnissen (Beschluss vom 15.03.1991 i. d. F. vom 12.09.2013), madde 3 ve ek", url: "https://www.kmk.org/fileadmin/Dateien/pdf/ZAB/Hochschulzugang_Beschluesse_der_KMK/GesNot05.pdf", accessed: 2026-11-05 }
  - { name: "TUM, yurt dışında alınmış notlar için not dönüşüm formülü", url: "https://www.tum.de/en/studies/application/application-info-portal/grade-conversion-formula-for-grades-earned-outside-germany", accessed: 2026-11-05 }
  - { name: "uni-assist, çevrim içi başvuru SSS", url: "https://www.uni-assist.de/en/faqs/apply-online/", accessed: 2026-11-05 }
sections:
  heads:
    topics: { title: "Nasıl hesaplıyoruz?", lead: "Formül, resmî bir karardan geliyor. Aracın eklediği tek şey, girdiğin üç sayıyı o formüle koymak." }
    faq: { title: "Almanya not hesaplama hakkında sorulanlar", lead: "Formülün ne yaptığını ve ne yapmadığını kısaca yazdık." }
    related: { title: "Sonucu planına çevir", lead: "NC, başvuru kanalı ve alternatif rota için." }
  topics:
    title: "Nasıl hesaplıyoruz?"
    items:
      - icon: scale
        title: "Modifiye Bayern formülü"
        body: "Kültür Bakanları Konferansı’nın (KMK) kararındaki formül kullanılır: 1 + 3 × (Nmax − Nd) / (Nmax − Nmin). Nmax en iyi not, Nmin geçme notu, Nd senin ortalaman."
        checks: ["Not sistemi hangi yöne giderse gitsin çalışır", "Sonuç her zaman 1,0 ile 4,0 arasında çıkar"]
      - icon: pen-line
        title: "Virgülden sonra tek basamak, yuvarlama yok"
        body: "KMK’ya göre Alman notu virgülden sonra bir basamak olarak belirlenir ve yuvarlanmaz. 1,96 çıkan sonuç 2,0 değil 1,9 olur; araç bunu aynen uygular."
        checks: ["Ham sonucu da yan satırda görürsün"]
      - icon: file-text
        title: "Eşik değerleri sen girersin"
        body: "Nmax ve Nmin, diplomanın türüne göre ZAB’ın değerlendirme önerilerinde yazar. Araç hazır bir ülke ya da diploma tablosu sunmaz; yanlış eşik, yanlış not demektir."
        checks: ["KMK kararı, kaynağı anabin veri tabanı olarak gösterir", "Emin değilsen başvuracağın kuruma sor"]
      - icon: shield-check
        title: "Ön hesap, kabul değil"
        body: "Sonuç yalnızca notunun Alman ölçeğindeki karşılığıdır. NC sınırı her dönem değişir; bu araç kabul, burs ya da vize hakkında bir şey söylemez."
  faqs:
    - genel/araclar-nc-hesaplama--1
    - genel/araclar-nc-hesaplama--2
    - genel/araclar-nc-hesaplama--3
    - genel/araclar-nc-hesaplama--4
    - genel/araclar-nc-hesaplama--5
  related:
    - /universite/almanya/nc-puani/
    - /universite/almanya/uni-assist/
    - /universite/almanya/studienkolleg/
    - /araclar/uygunluk-kontrolu/
---
## NC puanı hesaplama aracı neyi hesaplar?

Bu araç, kendi not sistemindeki bir ortalamayı Alman notuna çevirir. Almanya’da üniversiteler ve uni-assist, yabancı notları KMK’nın kararında yazan "modifiye Bayern formülü" (Bayerische Formel) ile çevirir. Aracın sonucu, bu formülün sana ne vereceğine dair bir ön hesaptır. Almanya’da NC’nin ne olduğunu ve kontenjanlı bölümleri [Almanya NC puanı](/universite/almanya/nc-puani/) sayfasında anlattık; burada yalnızca notun dönüşümüne bakıyoruz.

> Son kontrol: Kasım 2026. Formül ve yuvarlama kuralı KMK kararının 12.09.2013 tarihli sürümüne dayanır.

## Formül nasıl çalışır?

KMK’nın kararındaki ek, formülü şöyle yazıyor: X = 1 + 3 × (Nmax − Nd) / (Nmax − Nmin). Buradaki harfler şunlar:

- **X:** aranan Alman notu.
- **Nmax:** diplomanın not sistemindeki üst eşik değeri, yani en iyi not.
- **Nmin:** alt eşik değeri, yani geçmek için gereken en düşük not.
- **Nd:** senin yabancı not ortalaman.

Nmax ve Nmin, KMK’nın metnine göre ZAB’ın değerlendirme önerilerine bağlıdır. Yani her diplomanın eşik değerleri aynı olmak zorunda değil. Bu yüzden araç hazır bir tablo vermez, değerleri senin yazmanı ister.

## Yuvarlama kuralı: neden 1,96 değil 1,9?

KMK kararında not "virgülden sonra bir basamak" olarak belirlenir ve yuvarlanmaz. Örneğin hesap 1,96 verirse sonuç 2,0 olmaz, 1,9 olur. Aynı şekilde 1,75 sonucu 1,7’ye düşer. Araç ham sonucu ve kesilmiş sonucu yan yana gösterir; böylece hangi sayının nereden geldiğini görürsün.

Örnek, yalnızca formülü göstermek için uydurulmuş sayılarla: Nmax 10, Nmin 5, Nd 8 ise 1 + 3 × (10 − 8) / (10 − 5) = 2,2 çıkar. Bu sayılar hiçbir ülkenin ya da diplomanın gerçek eşik değeri değildir.

## Almanya not sistemi nasıl okunur?

Alman ölçeğinde 1,0 en iyi, 4,0 geçme sınırıdır. TUM’un not açıklamasına göre 1,0 ile 1,5 arası "sehr gut" (çok iyi), 1,6 ile 2,5 arası "gut" (iyi), 2,6 ile 3,5 arası "befriedigend" (orta), 3,6 ile 4,0 arası "ausreichend" (yeterli) sayılır. Araç sonucun hangi bantta olduğunu da yazar.

## Birden fazla not varsa ne olur?

KMK kararına göre birden fazla lise ortalaması varsa önce aritmetik ortalaması alınır, sonra formülle çevrilir. Not hem lise hem üniversite ortalamasından oluşuyorsa her biri ayrı çevrilir, sonra bu iki sonucun ortalaması alınır. Hangi belgelerin hesaba girdiğini belirleyen şey ZAB’ın değerlendirmesidir; bu araç tek bir ortalamayı çevirir.

## Resmî dönüşümü kim yapar?

uni-assist, çevrim içi başvuru sayfasında notları kendisinin Alman not sistemine çevirdiğini yazıyor. Üniversiteler de kendi kurallarına göre çevirebilir. TUM, kendi aracı için sonucun yalnızca bilgi amaçlı ve bağlayıcı olmadığını, resmî dönüşümün ilgili programın yönetmeliğine göre yapıldığını yazıyor. Bu araç için de aynısı geçerli: sonuç bir ön hesaptır, belgendeki değerleri başvuracağın kurum belirler. Başvuru kanalını [uni-assist sayfasında](/universite/almanya/uni-assist/) bulabilirsin.

## Hesapladıktan sonra ne yapmalı?

Alman notun NC’li bir programın geçen yılki sınırına yakınsa, sonucu tek başına yorumlama. NC sınırı her dönem değişir ve programa göre ek ölçütler gelebilir. Notun düşükse Almanya’daki bütün yollar kapanmış olmaz; hazırlık yolunu [Studienkolleg](/universite/almanya/studienkolleg/) sayfasında okuyabilirsin. Notunu, alanını ve dil seviyeni birlikte okumak istersen yandaki formu doldurabilirsin; formu gönderirsen girdilerin ve sonucun danışmana iletilir, göndermezsen bize ulaşmaz. Ülke karşılaştırması için [uygunluk kontrolünü](/araclar/uygunluk-kontrolu/), YKS puanınla Almanya’daki bölüm ve üniversite seçeneklerini görmek için [YKS ile Almanya tercih robotunu](/araclar/yks-ile-almanya-tercih-robotu/) kullanabilirsin.

## Sonraki adım

Notunu çevirdiysen başvuru adımlarına [Almanya üniversite başvurusu](/universite/almanya/basvuru/) sayfasından devam et.
