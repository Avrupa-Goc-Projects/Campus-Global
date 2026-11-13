---
# WP-08 fixture (preview only): the line hub skeleton (R 01 section 3.2) with the mock
# universite/hub copy (gen-c/pg_uni.py page_uni_hub). noindex + dataGaps keep it out of production.
# `heads`, `hero`, `chooser.qid` and the chooser `places`/`link` keys are the requested schema
# extension (WP-04); until it lands the zod parse drops them and the template defaults apply.
path: /fixture/hub/
template: T02
title: "Şablon kontrolü: hat ana sayfası | Campus Global"
description: "Önizleme sayfası: hat ana sayfası şablonunun bölüm sırasını ve bloklarını mock C üniversite sayfasının metniyle gösterir."
h1: "Lisansı dünyanın başka bir yerinde yaz."
lead: "Her ülkenin başvuru yolu, dil şartı ve bütçesi farklı. Önce gidenlerin hikâyelerine bak; sonra bölümünü, ülkeni ve takvimini birlikte netleştirelim."
pill: "Üniversite · Lisans"
line: uni
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Şablon: hat ana sayfası", "/fixture/hub/"]
priority: P2
phase: "1"
updatedDate: 2026-11-04
noindex: true
dataGaps: ["fixture"]
sections:
  heads:
    facts: { title: "Üniversite yolu kısaca", lead: "Detayı ülke sayfalarında, özeti burada." }
    chooser: { title: "Hangi yoldan gireceksin?", lead: "Birini seç; ne demek olduğunu kısaca anlatalım. Hangisinin sana uyduğuna transkriptine bakarak birlikte karar veririz." }
    destinations: { title: "Nereye gitmek istersin?", lead: "Ülkeye dokun; başvuru takvimini, dil şartını ve bütçe kalemlerini o ülkenin sayfasında anlatıyoruz." }
    process: { title: "Üniversite başvurusu nasıl ilerliyor?", lead: "Beş adım var ve her birinde ne olacağını baştan bilirsin. Sık gelen soruları sohbet gibi dizdik." }
    costs: { title: "Bütçeyi baştan görmek", lead: "Ücretler ve depozito okul bazında değişir. Rakamları teklifle birlikte, kalem kalem ve yazılı veriyoruz." }
    faq: { title: "Aklına takılanlar", lead: "Üniversite için en çok sorulanlar." }
    related: { title: "Buradan nereye?", lead: "Ülke sayfası, komşu programlar ve dil hazırlığı." }
  hero:
    railTitle: "Üniversiteye gidenlerin hikâyeleri"
    trust:
      - { icon: graduation-cap, text: "Tıptan tasarıma geniş bölüm yelpazesi" }
  stories: [de_lisans, nl_lisans, gb_lisans, veli]
  facts:
    - { value: "12", label: "ülke için üniversite rehberi" }
    - { value: "4", label: "adım: profil, kısa liste, başvuru, vize" }
    - { value: "3", label: "giriş modeli: doğrudan lisans, foundation ya da pathway, community college" }
    - { value: "1", label: "dosya: başvuru, belge ve vize aynı takvimde" }
  chooser:
    qid: unich
    question: "Lisansa nasıl başlamayı düşünüyorsun?"
    options:
      - icon: graduation-cap
        name: "Doğrudan lisans"
        hint: "Liseden birinci sınıfa başvurmak istiyorum"
        detail: "Başvuru portalı (İngiltere’de UCAS gibi), ek sorular ve motivasyon metniyle ilerler. Dil yeterliliği ve belgeler ülkeye göre değişir."
        places: "Almanya, İngiltere, Hollanda, İtalya, Polonya, Macaristan"
        link: { label: "Almanya rehberine bak", path: /fixture/detail/ }
      - icon: route
        name: "Foundation ya da pathway"
        hint: "Doğrudan girişe bir hazırlık adımıyla köprü kurmak istiyorum"
        detail: "Foundation, pathway ya da Almanya’daki Studienkolleg gibi hazırlık hatları, bazı profiller için gündeme gelir. Kimin için gerektiği diploman, dersin ve hedef bölümüne göre değişir."
      - icon: school
        name: "Community college"
        hint: "ABD’de farklı bir giriş modeli arıyorum"
        detail: "ABD’de community college ya da doğrudan lisans gibi giriş modelleri var. Seçim bölümüne, bütçene ve takvimine göre yapılır."
  destinations:
    - { country: almanya, line: uni }
    - { country: ingiltere, line: uni }
    - { country: italya, line: uni }
    - { country: polonya, line: uni }
    - { country: hollanda, line: uni }
    - { country: macaristan, line: uni }
    - { country: amerika, line: uni }
    - { country: avustralya, line: uni }
    - { country: kanada, line: uni }
    - { country: cekya, line: uni }
    - { country: fransa, line: uni }
    - { country: guney-kore, line: uni }
  process:
    variant: basic
    steps:
      - label: "Profil"
        studentQ: "Notlarım ortalama, şansım var mı?"
        studentA: "Transkriptine, dil seviyene ve hedef bölümüne bakıp hangi ülke ve bölümün gerçekçi olduğunu konuşuruz. Belgelerini ön kontrolden geçiririz; kabul sözü vermeyiz."
        parentQ: "Hangi ülke ve bölüm gerçekçi, nasıl anlayacağız?"
        parentA: "Eğitim geçmişini, sınavları, dil yeterliliğini ve kariyer hedefini birlikte yazarız. Gerçekçi seçenekleri gerekçeleriyle gösteririz."
      - label: "Kısa liste"
        studentQ: "Doğrudan lisans mı foundation mı?"
        studentA: "Giriş şartlarını, burs fırsatlarını, maliyeti ve süreyi yan yana koyarız. Foundation ya da doğrudan lisans karşılaştırması bu adımda yapılır."
        parentQ: "Toplam maliyeti nasıl öğreneceğiz?"
        parentA: "Harç, konaklama ve şehre göre yaşam gideri önce şeffaf bir tabloda olur. Ücret ve depozito okul bazında değiştiği için yazılı özet veririz."
      - label: "Başvuru"
        studentQ: "Motivasyon mektubu ve ek sorular gözümü korkutuyor."
        studentA: "Taslak ve revizyon turlarıyla yanındayız. Portal yüklemeleri, referanslar ve son tarihler tek takvimde durur."
        parentQ: "Belge ve tarihleri kim takip edecek?"
        parentA: "Belge ve referans düzenini biz kurarız, kritik tarihlerde hatırlatma gider. Sizden gereken belgeleri baştan söyleriz."
      - label: "Vize"
        studentQ: "Kabul gelince ne yapacağım?"
        studentA: "Kabulden sonra konsolosluk evrakları ve finans kanıtı hazırlanır. CAS ya da I-20 gibi ülkeye özel belgeler, randevu ve mülakat hazırlığı bu adımda."
        parentQ: "Mali belge ne zaman gerekiyor?"
        parentA: "Finans kanıtı için gereken belgeleri kabulden önce söyleriz. Tutar ve biçim ülkeye göre değişir, resmi kaynaktan teyit ederiz."
      - label: "Yerleşim"
        studentQ: "Gidince yalnız kalır mıyım?"
        studentA: "Konaklama, banka ve oryantasyon için kontrol listeleri veririz; ilk dönemin pratik adımlarını birlikte çıkarırız."
        parentQ: "Güvenle yerleştiğinden nasıl emin olacağız?"
        parentA: "Yerleşim kontrol listesini ve ilk dönem adımlarını sizinle de paylaşırız."
  costs:
    title: "Üniversite bütçesinde göreceğin kalemler"
    rows:
      - { label: "Harç", note: "Ülkeye ve okula göre", value: null, gap: "yıllık harç aralığı" }
      - { label: "Konaklama ve yaşam", note: "Şehre ve konaklama tipine göre", value: null, gap: "aylık yaşam gideri aralığı" }
      - { label: "Başvuru ve sınav ücretleri", note: "Portal, skor gönderimi, dil sınavı", value: null, gap: "tutarlar" }
      - { label: "Finans kanıtı", note: "Ülkenin vize kuralına göre", value: null, gap: "ülke bazlı tutar" }
      - { label: "Sigorta, vize ve uçuş", note: "Kabul sonrası", value: null, gap: "tutarlar" }
    footnote: "Gizli kalem yok: iptal ve depozito koşulları imzadan önce yazılı elinde."
  faqs:
    - genel/hangi-ulke-yurtdisi-egitim-planim-icin-daha-uygun
    - genel/ucretsiz-veya-dusuk-harcli-yurtdisi-universite-mumkun-mu
    - genel/yurtdisi-diplomasi-icin-yok-denkligi-sureci-nasil-isler
    - uni/campus-global-kabul-garantisi-verir-mi
  related:
    - /fixture/detail/
    - /araclar/uygunluk-kontrolu/
    - /ofisler/
    - /iletisim/
---
