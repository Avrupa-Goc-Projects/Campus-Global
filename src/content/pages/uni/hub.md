---
# WP-10: /universite/ (row 47, T02). Mock: universite/hub (gen-c/pg_uni.py page_uni_hub).
# Section copy lives in sections.heads / hero / chooser.qid, places and link (schema extension requested
# from WP-04; until it lands the parse drops those keys and the template defaults show).
path: /universite/
template: T02
title: "Yurtdışında üniversite: ülke ve bölüm | Campus Global"
description: "Yurtdışında üniversite: ülke, bölüm ve giriş yolu seçimi, başvuru takvimi ve bütçe kalemleri. Planını birlikte yazalım, kabul sözü vermeden."
cardTitle: "Üniversite"
cardText: "Tüm ülkeler ve giriş modelleri tek sayfada."
h1: "Yurtdışında üniversite: Lisansı dünyanın başka bir yerinde yaz."
lead: "Her ülkenin başvuru yolu, dil şartı ve bütçesi farklı. Önce gidenlerin hikâyelerine bak; sonra bölümünü, ülkeni ve takvimini belirleyelim."
pill: "Üniversite · Lisans"
line: uni
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Üniversite", "/universite/"]
priority: P1
phase: "1"
headTerm: "yurtdışı üniversite"
supportingTerms: ["yurtdışında üniversite"]
legacyPaths:
  - /universite/hub/
updatedDate: 2026-11-12
sections:
  heads:
    facts: { title: "Üniversite yolu kısaca", lead: "Bu sayfada sırayla anlattıklarımız. Birine dokun, o bölüme gidelim." }
    chooser: { title: "Hangi yoldan gireceksin?", lead: "Birini seç; ne demek olduğunu kısaca anlatalım. Hangisinin sana uyduğuna transkriptine bakarak karar veririz." }
    destinations: { title: "Nereye gitmek istersin?", lead: "Ülkeye dokun; başvuru takvimini, dil şartını ve bütçe kalemlerini o ülkenin sayfasında anlatıyoruz." }
    process: { title: "Üniversite başvurusu nasıl ilerliyor?", lead: "Beş adım var ve her birinde ne olacağını baştan bilirsin. Sık gelen soruları sohbet gibi dizdik." }
    costs: { title: "Bütçeyi baştan görmek", lead: "Ücretler ve depozito okul bazında değişir. Okul ücreti ve depozito, yazılı teklifte ayrı satırlarda görünür." }
    faq: { title: "Aklına takılanlar", lead: "Üniversite için en çok sorulanlar." }
    related: { title: "Buradan nereye?", lead: "Ülke sayfası, komşu programlar ve dil hazırlığı." }
  hero:
    railTitle: "Üniversiteye gidenlerin hikâyeleri"
  stories: [de_lisans, at_lisans, nl_lisans, gb_lisans, veli]
  facts:
    - { value: "3", label: "giriş yolu", href: "#yolunu-sec", title: "Giriş yolları" }
    - { value: "{tiles}", label: "ülke rehberi", gap: "ülke sayısı", href: "#ulkeler", title: "Ülkeler" }
    - { value: "5", label: "başvuru adımı", href: "#nasil-calisiyoruz", title: "Başvuru adımları" }
    - { value: "5", label: "bütçe kalemi", href: "#cost-title", title: "Bütçe kalemleri" }
  chooser:
    qid: unich
    question: "Lisansa nasıl başlamayı düşünüyorsun?"
    options:
      - icon: graduation-cap
        name: "Doğrudan lisans"
        hint: "Liseden birinci sınıfa başvurmak istiyorum"
        detail: "Başvuru portalı (İngiltere’de UCAS gibi), ek sorular ve motivasyon metniyle ilerler. Dil yeterliliği ve belgeler ülkeye göre değişir."
        places: "İtalya, Almanya, Polonya, Macaristan, Çekya, İngiltere, Hollanda"
        link: { label: "İtalya rehberine bak", path: /universite/italya/ }
      - icon: route
        name: "Foundation ya da pathway"
        hint: "Doğrudan girişe bir hazırlık adımıyla köprü kurmak istiyorum"
        detail: "Foundation, pathway ya da Almanya’daki Studienkolleg gibi hazırlık hatları, bazı profiller için gündeme gelir. Kimin için gerektiği diploman, dersin ve hedef bölümüne göre değişir."
      - icon: school
        name: "Community college"
        hint: "ABD’de farklı bir giriş modeli arıyorum"
        detail: "ABD’de community college ya da doğrudan lisans gibi giriş modelleri var. Seçim bölümüne, bütçene ve takvimine göre yapılır."
        link: { label: "Amerika rehberine bak", path: /universite/amerika/ }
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
        parentA: "Eğitim geçmişini, sınavları, dil yeterliliğini ve kariyer hedefini tek tek yazarız. Gerçekçi seçenekleri gerekçeleriyle gösteririz."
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
        parentA: "Finans kanıtı için gereken belgeleri kabulden önce söyleriz. Tutar ve biçim ülkeye göre değişir, resmî kaynaktan teyit ederiz."
      - label: "Yerleşim"
        studentQ: "Gidince yalnız kalır mıyım?"
        studentA: "Konaklama, banka ve oryantasyon için kontrol listeleri veririz; ilk dönemin pratik adımlarını sırayla çıkarırız."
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
    footnote: "İptal ve depozito koşullarını imzadan önce yazılı iste; her ücret kaleminin neyi kapsadığını sor."
  faqs:
    - uni/hangi-ulkeyi-secmeliyim
    - uni/foundation-yili-sart-mi
    - uni/burs-garantisi-var-mi
    - uni/turkiyeye-donersem-denklik-nasil-olacak
    - uni/yurtdisinda-universite-okumak-icin-gerekenler
    - uni/yurtdisinda-universite-okumak-icin-ne-yapmali
    - uni/yurtdisinda-universite-kazanmak-tek-sinava-bagli-mi
  related:
    - /universite/italya/
    - /yuksek-lisans/
    - { path: /dil-okullari/, text: "Dil seviyeni başvurudan önce yükselt." }
    - /araclar/uygunluk-kontrolu/
---
## Önce yolunu seç

Ülkeye karar vermeden önce hangi yoldan gireceğini netleştirmek işini kolaylaştırır. Harç senin için belirleyiciyse [ücretsiz üniversite olan ülkeler](/ulkeler/ucretsiz-universite-olan-ulkeler/) ve [yurtdışında en ucuz üniversite](/ulkeler/yurtdisinda-en-ucuz-universite/) karşılaştırmalarına bak. Ülkeleri aynı ölçütlerle yan yana görmek için [okumak için en iyi ülkeler](/ulkeler/okumak-icin-en-iyi-ulkeler/) sayfası var. YKS puanının ne işe yaradığını [yurtdışında okumak için YKS şart mı](/rehber/yurtdisinda-okumak-icin-yks-sart-mi/) rehberinde anlattık. Profilinin hangi ülkelerde gerçekçi olduğunu görmek için [uygunluk kontrolü](/araclar/uygunluk-kontrolu/) aracını kullanabilirsin. BA, BSc ve bachelor kısaltmalarının ne anlama geldiğini ve hangi bölümün hangi unvanı aldığını [BA hangi bölüm](/rehber/bachelor-ne-demek/) sayfasında anlattık.

## Ülkelere göre üniversite rehberleri

- **İtalya:** [İtalya’da üniversite okumak](/universite/italya/), [Universitaly ön kaydı](/universite/italya/universitaly-on-kayit/), [İtalya lisans bölümleri](/universite/italya/bolumler/) ve [DSU bursu](/universite/italya/dsu-bursu/).
- **Almanya:** [Almanya’da üniversite okumak](/universite/almanya/), [Almanya üniversite şartları](/universite/almanya/sartlar/), [uni-assist başvurusu](/universite/almanya/uni-assist/) ve [Studienkolleg](/universite/almanya/studienkolleg/).
- **Polonya:** [Polonya’da üniversite okumak](/universite/polonya/), [Polonya üniversiteleri](/universite/polonya/universiteler/) ve [Polonya üniversite fiyatları](/universite/polonya/fiyatlar/).
- **Macaristan:** [Macaristan’da üniversite okumak](/universite/macaristan/), [Stipendium Hungaricum](/universite/macaristan/stipendium-hungaricum/) ve [Macaristan hazırlık yılı](/universite/macaristan/hazirlik-yili/).
- **Çekya:** [Çekya’da üniversite okumak](/universite/cekya/), [Çekya üniversiteleri](/universite/cekya/universiteler/) ve [Çekçe hazırlık](/universite/cekya/cekce-hazirlik/).
- **İngiltere:** [İngiltere’de üniversite okumak](/universite/ingiltere/), [UCAS başvurusu](/universite/ingiltere/ucas/) ve [İngiltere foundation yılı](/universite/ingiltere/foundation/).
- **Amerika:** [Amerika’da üniversite okumak](/universite/amerika/), [community college](/universite/amerika/community-college/), [MIT](/universite/amerika/mit/), [Boston üniversiteleri](/universite/amerika/boston-universiteleri/) ve [Los Angeles Film School](/universite/amerika/los-angeles-film-school/).
- **Diğer ülkeler:** [Hollanda’da üniversite](/universite/hollanda/), [Toronto Üniversitesi](/universite/kanada/toronto-universitesi/), [Finlandiya üniversiteleri](/universite/finlandiya/universiteler/) ve [İsviçre üniversiteleri](/universite/isvicre/universiteler/).

## Tıp ve sağlık bilimleri

Tıp, diş hekimliği ve eczacılıkta giriş sınavı, dil şartı ve kontenjan ülkeden ülkeye çok farklı işler. Genel tabloyu [yurtdışında tıp okumak](/rehber/yurtdisinda-tip-okumak/), [yurtdışında diş hekimliği okumak](/rehber/yurtdisinda-dis-hekimligi-okumak/) ve [yurtdışında eczacılık okumak](/rehber/yurtdisinda-eczacilik-okumak/) rehberlerinde topladık. Dünya konu sıralamalarının tıbbı nasıl ölçtüğünü ve YÖK’ün tıpta baktığı sıralama eşiklerini [dünyanın en iyi tıp fakülteleri](/universite/dunyanin-en-iyi-tip-fakulteleri/) sayfasında anlattık.

## Başvurudan önce okunacaklar

Başvuru sırasını [yurtdışı üniversite başvurusu](/rehber/yurtdisi-universite-basvurusu/) rehberinde, belgeleri [üniversite başvuru belgeleri](/rehber/universite-basvuru-belgeleri/) sayfasında anlattık. Burs seçenekleri için [yurtdışı üniversite bursları](/rehber/yurtdisi-universite-burslari/), Türkiye’ye dönüş planı için [YÖK denkliği](/rehber/yok-denkligi/) rehberine bak. Liseden sonra yurtdışına geçişin YKS ile ilişkisini [liseden sonra yurtdışında üniversite okumak](/universite/turkiye-uni-yurtdisi/) sayfasında anlattık. Sıralamaları nasıl okuyacağını [dünya üniversite sıralaması](/universite/dunya-universite-siralamasi/) sayfasında, Amerika’daki sekiz okulluk ligi [Ivy League](/universite/amerika/ivy-league/) sayfasında anlattık. Ücretleri ülke ülke, yılı ve birimiyle [yurtdışı üniversite fiyatları](/universite/yurtdisi-universite-fiyatlari/) sayfasında, okul tanıma sorgusunu [denklik sorgulama](/rehber/yurtdisi-universite-denklik-sorgulama/) sayfasında topladık.
