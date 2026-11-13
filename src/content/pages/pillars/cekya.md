---
# R145 /ulkeler/cekya/ (T03 country pillar, P1, W3). Batch Çekya-ulkeler-1. No `line`. Gated: line-confirmation.
path: /ulkeler/cekya/
template: T03
register: R145
title: "Çekya yurtdışı eğitim danışmanlığı rehberi | Campus Global"
description: "Çekya’da lisans, yüksek lisans ve Çekçe hazırlık; başvuru, öğrenci vizesi, harç ve bütçe adımları. Çekya yurtdışı eğitim danışmanlığı rehberi."
cardTitle: "Çekya"
cardText: "Lisans, yüksek lisans, vize, harç ve bütçe."
h1: "Çekya yurtdışı eğitim danışmanlığı: Çekçe harçsız, İngilizce ücretli olabilir."
lead: "Çekya’da Çekçe programlar devlet üniversitelerinde harçsızdır, İngilizce programlar ücretli olabilir. Başvuru her üniversiteye ayrı yapılır; vize, burs ve bütçe adımlarını burada sırayla görürsün."
pill: "Ülke rehberi · Çekya"
country: cekya
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Ülkeler", "/ulkeler/"]
  - ["Çekya", "/ulkeler/cekya/"]
priority: P1
phase: "2"
headTerm: "çekya yurtdışı eğitim danışmanlığı"
supportingTerms: ["çekya eğitim danışmanlığı", "çekya yurtdışı danışmanlık", "çekya’da okumak için ne gerekir"]
updatedDate: 2026-11-10
publishedDate: 2026-11-04
dataGaps: [line-confirmation]
sources:
  - { name: "Study in Czechia, başvuru nasıl yapılır", url: "https://studyin.gov.cz/plan-your-studies/how-to-apply", accessed: 2026-11-04 }
  - { name: "Study in Czechia, harçlar ve burslar", url: "https://studyin.gov.cz/plan-your-studies/scholarships-and-finances", accessed: 2026-11-04 }
  - { name: "Study in Czechia, yaşam maliyeti", url: "https://studyin.gov.cz/get-ready-for-czechia/living-costs", accessed: 2026-11-04 }
  - { name: "Study in Czechia, vize ve oturum izinleri", url: "https://studyin.gov.cz/get-ready-for-czechia/visas-and-permits", accessed: 2026-11-04 }
  - { name: "Çekya Dışişleri Bakanlığı, Ankara Büyükelçiliği uzun dönemli vize sayfası", url: "https://mzv.gov.cz/ankara/en/visa_and_consular_information/visas/index.html", accessed: 2026-11-04 }
  - { name: "Çekya Dışişleri Bakanlığı, İstanbul Başkonsolosluğu vize sayfası", url: "https://mzv.gov.cz/istanbul/en/visa_and_consular_information/visas_1/index.html", accessed: 2026-11-04 }
sections:
  heads:
    facts: { title: "Çekya’da eğitim, kısaca" }
    chooser: { title: "Hangi yol seni ilgilendiriyor?", lead: "Birine dokun; ne anlama geldiğini görelim, ilgili sayfaya oradan geçebilirsin." }
    topics: { title: "Çekya’ya özel olanlar", lead: "Hangi yolu seçersen seç karşına çıkan beş başlık: vize, bütçe, belge tanıma, burs ve konaklama." }
    process: { title: "Çekya için adım adım", lead: "Süreci dört durakta anlatalım: başvurudan yerleşmeye kadar. Her durağın en sık sorulan sorusu da burada." }
    faq: { title: "Çekya hakkında sorulanlar", lead: "Danışmanlık, başvuru yolu ve ilk adım üzerine kısa cevaplar." }
    related: { title: "Çekya’yı farklı başlıklarla gez", lead: "Vize, bütçe, burs ve ülke karşılaştırması." }
    lead: { title: "Çekya için planını yazalım", lead: "Hedefini, not durumunu, dil seviyeni ve bütçeni paylaş; yol haritasını bu bilgilerle çıkaralım." }
  stories: [veli]
  hero:
    trust:
      - { icon: scale, text: "Kabul ve vize kararını kurumlar verir, biz planı birlikte kurarız" }
  facts:
    - { value: "Çekçe", label: "devlet üniversitelerinde Çekçe öğretim harçsızdır (Study in Czechia)" }
    - { value: "0-6.000 €", label: "İngilizce programlarda tipik yıllık harç aralığı; tıp ve sanatta daha yüksek olabilir" }
    - { value: "500-800 €", label: "öğrencinin temel aylık gideri için Study in Czechia’nın verdiği aralık; Prag ve Brno’da artar" }
  chooser:
    qid: czulke
    question: "Çekya’da hangi yola bakıyorsun?"
    options:
      - icon: graduation-cap
        name: "Lisans"
        hint: "Çekçe ya da İngilizce programlar"
        detail: "Çekya’da programlar Çekçe, İngilizce ve başka dillerde açılır. Başvuru için tek bir merkezî form yoktur; her üniversitenin kendi sistemi ve kendi şartı vardır."
        link: { label: "Çekya üniversite sayfası", path: /universite/cekya/ }
      - icon: book-open
        name: "Yüksek lisans"
        hint: "Lisans diplomanla ikinci kademe"
        detail: "Yüksek lisansta da başvuru doğrudan üniversiteye yapılır. Lisans diploman, transkriptin ve dil belgen istenen belgeler arasındadır; ayrıntı programa göre değişir."
        link: { label: "Çekya yüksek lisans sayfası", path: /yuksek-lisans/cekya/ }
      - icon: languages
        name: "Çekçe hazırlık"
        hint: "Harçsız yolun ilk adımı"
        detail: "Çekçe programlara başlamak için dil seviyesi gerekir. Hazırlık dönemi hem dil temeli hem de başvuru takvimi açısından erken planlanması gereken bir adımdır."
        link: { label: "Çekya Çekçe hazırlık sayfası", path: /universite/cekya/cekce-hazirlik/ }
      - icon: school
        name: "Dil kursu"
        hint: "Kısa ya da uzun süreli dil eğitimi"
        detail: "Programa başlamadan önce dil seviyeni yükseltmek istiyorsan kurs seçeneklerine bakabilirsin. Kursun süresi ve türü, başvuracağın vize türünü etkileyebilir."
        link: { label: "Çekya dil okulu sayfası", path: /dil-okullari/cekya/ }
  topics:
    title: "Çekya’ya özel olanlar"
    items:
      - { icon: id-card, title: "Öğrenci vizesi", body: "90 günden uzun kalacaksan kabulden sonra uzun dönemli vize ya da öğrenim amaçlı oturum izni gerekir. Başvuru, ikamet ettiğin ile göre Ankara Büyükelçiliği’ne ya da İstanbul Başkonsolosluğu’na, e-postayla alınan randevuyla yapılır.", checks: ["Belge listesini temsilciliğin güncel sayfasından oku", "Vize kararını yalnızca konsolosluk verir"] }
      - { icon: wallet, title: "Harç ve bütçe", body: "Çekçe programlar devlet üniversitelerinde harçsızdır. İngilizce programlarda harç yılda yaklaşık 0-6.000 euro aralığında görülürken tıp ve sanat gibi alanlarda 8.000-25.000 euro’ya çıkabilir.", checks: ["Harcı programın resmî sayfasından kontrol et", "Temel aylık gider için 500-800 euro aralığı verilir"] }
      - { icon: file-check, title: "Belgelerin tanınması", body: "Çekya dışında alınmış bir diploma, ilgili Çekya makamında nostrifikasyon denen resmî tanımayla ya da üniversite bu imkânı sunuyorsa kabul sürecindeki tanımayla değerlendirilir. İkincisi genellikle yalnızca o üniversite için geçerlidir.", checks: ["Tanıma süresini başvuru takvimine ekle"] }
      - { icon: award, title: "Burslar", body: "Çekya hükümeti belirli ülkelerden gelen öğrencilere burs verir; üniversiteler de kendi kurallarıyla indirim ve burs sunar. Türkiye’nin kapsamda olup olmadığını güncel çağrıdan kontrol et.", checks: ["Tutar ve koşulları bursu veren kurum belirler"] }
      - { icon: bed-double, title: "Konaklama", body: "Study in Czechia’ya göre öğrenci yurdunda ortak oda aylık yaklaşık 160-330 euro, paylaşımlı daire odası 250-500 euro aralığında görülebilir. Prag ve Brno’da fiyatlar yükselir.", checks: ["Yurt başvurusunu kabulden hemen sonra sor"] }
  process:
    variant: basic
    steps:
      - { label: "Yol", studentQ: "Hangi yol bana uyar?", studentA: "Hedefini, notlarını ve dil seviyeni aynı anda okuruz. Çekçe ve İngilizce programları, harç ve takvim farklarıyla yan yana koyarız.", parentQ: "Ne kadar sürer, ne gerekir?", parentA: "Program türüne göre değişir; takvimi baştan yazarız. Kabul garantisi vermeyiz." }
      - { label: "Başvuru", studentQ: "Nereden başlarım?", studentA: "Her üniversite kendi sistemiyle başvuru alır. Belgeleri, dil belgesini ve sınav tarihlerini tek kontrol listesine alırız.", parentQ: "Belgeleri kim takip eder?", parentA: "Eksikleri ve tarihleri takvimde işaretleriz; imza ve onay sizde kalır." }
      - { label: "Vize", studentQ: "Vize ne zaman?", studentA: "Kabul belgesi elinde olunca. Temsilciliğin güncel belge listesine göre dosyayı baştan sona gözden geçiririz.", parentQ: "Mali belge ne olmalı?", parentA: "Kabul edilecek kanıtları temsilcilik belirler; belgeleri ona göre sıralarız." }
      - { label: "Varış", studentQ: "Varınca ne yaparım?", studentA: "Konaklama, sağlık sigortası ve yabancı polisine kayıt adımlarını sırayla anlatırız.", parentQ: "Orada nasıl haber alacağız?", parentA: "Dönem boyunca ulaşabileceğiniz bir iletişim hattı açık kalır." }
  faqs:
    - genel/ulkeler-cekya--1
    - genel/ulkeler-cekya--2
    - genel/ulkeler-cekya--3
    - genel/ulkeler-cekya--4
    - genel/ulkeler-cekya--5
  related:
    - /ulkeler/cekya/vize/
    - /universite/cekya/fiyatlar/
    - /ulkeler/cekya/burslar/
    - /ulkeler/polonya-macaristan-cekya-karsilastirma/
---
Çekya’da okumak istiyorsan ilk adım bir program seçmektir; Study in Czechia’ya göre tüm üniversiteler için tek bir merkezî başvuru formu yoktur ve her kurum kendi sistemini kullanır. Vize, bütçe ve burs konuları kabulden sonra ya da kabulle aynı anda sıraya girer. Bu sayfa Çekya’ya özel konuları tek yerde toplar ve her birinin ayrıntılı sayfasına yönlendirir.

## Program seçerek başla

Çekçe programlar devlet üniversitelerinde harçsızdır; bu yolun şartı dildir. İngilizce programlarda ise harç değişir ve program başına resmî sayfadan okunmalıdır. Lisansta nereden başlayacağına karar verirken [Çekya’da üniversite okumak](/universite/cekya/) sayfasına, lisans diplomanla ilerlemek istiyorsan [Çekya yüksek lisans](/yuksek-lisans/cekya/) sayfasına bak. Çekçe yolu düşünüyorsan [Çekya Çekçe hazırlık](/universite/cekya/cekce-hazirlik/) süreci ve takvimi anlatır.

## Vize ne zaman gerekir

Üniversite kabulünden sonra, 90 günden uzun kalışlar için uzun dönemli vize ya da öğrenim amaçlı oturum izni gerekir. Belge listesi, randevu ve ücret konusunda güncel bilgi için [Çekya öğrenci vizesi](/ulkeler/cekya/vize/) rehberine geç.

## Bütçe ve burs neye göre değişir

Toplam maliyet, Çekçe ya da İngilizce program seçimine ve yaşayacağın şehre göre belirgin biçimde değişir. Kalemleri [Çekya üniversite fiyatları](/universite/cekya/fiyatlar/) sayfasında topluyoruz. Destek arıyorsan [Çekya bursu](/ulkeler/cekya/burslar/) rehberi hangi seçeneklerin Türkiye’den başvuruya açık olduğunu ve neleri kontrol etmen gerektiğini anlatır.

## Çekya yurtdışı eğitim danışmanlığı gerekli mi

Çekya başvurusunu kendin de yürütebilirsin; danışmanlık bir zorunluluk değil. Çekçe harçsız yol ile İngilizce ücretli program arasında kararsızsan ya da tanınma (nostrifikasyon) adımını takvime nasıl yerleştireceğini bilmiyorsan, bu konuları [ücretsiz ilk görüşmede](/ucretsiz-danismanlik/) birlikte konuşabiliriz. Kabul kararı üniversiteye, vize kararı Çekya makamlarına aittir; bizim işimiz dosyanı ve takvimini sağlam kurmak.

Çekya’yı Polonya ve Macaristan ile yan yana düşünüyorsan [üç ülke karşılaştırması](/ulkeler/polonya-macaristan-cekya-karsilastirma/) kararı kolaylaştırır.

> Son kontrol: Kasım 2026. Harç, yaşam gideri ve vize bilgileri değişebilir; karar vermeden önce üniversitenin ve bağlı olduğun Çekya temsilciliğinin resmî sayfasından teyit et.
