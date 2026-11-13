---
# R060 /ulkeler/ (T03H, P0, W1). Wire stage 2026-11-05: retargeted from "yurtdışı eğitim ülke seçimi" to the
# register's "yurtdışında okunacak ülkeler" (no "en iyi" or "seçimi" in title or H1: those belong to the
# comparison page R068). Plain destination index: the 7 priority pillars first, then the others, plus the
# comparison pages. Still preview only until the client confirms which lines CG serves per country (Q5).
path: /ulkeler/
template: T03H
register: R060
title: "Yurtdışında okunacak ülkeler: ülke rehberi | Campus Global"
description: "Yurtdışında okunacak ülkeler: İtalya, Almanya, Polonya, Macaristan, Çekya, İngiltere ve Amerika için programlar, vize, burs ve bütçe rehberleri."
h1: "Yurtdışında okunacak ülkeler: Her ülke için ayrı bir rehber."
lead: "Ülke kararı dil, bütçe, vize koşulları ve hedef programa birlikte bağlı. Bir ülke seç; o ülkede hangi programların olduğunu ve nelere dikkat edeceğini gör."
pill: "Ülke rehberi"
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Ülkeler", "/ulkeler/"]
priority: P0
phase: "1"
updatedDate: 2026-11-12
publishedDate: 2026-11-04
headTerm: "yurtdışında okunacak ülkeler"
supportingTerms: ["yurtdışında okumak için ülkeler", "yurtdışı eğitim ülkeleri"]
dataGaps:
  - line-confirmation
sections:
  heads:
    facts: { title: "Ülke seçimi kısaca" }
    chooser: { title: "Hangi ülkeyi inceleyelim?", lead: "Bir ülkeye dokun, ne anlattığını görelim; rehber sayfasında o ülkedeki programlara geçebilirsin." }
    topics: { title: "Ülke seçerken bakılacak başlıklar", lead: "Aynı program iki ülkede çok farklı bir bütçe ve takvim çıkarabilir. Karşılaştırırken şu altı başlığa bak." }
    related: { title: "Ülkeden programa", lead: "Ülkeyi daralttıysan programlara ve rehberlere bak." }
    lead: { title: "Ülke kısa listeni çıkaralım", lead: "Hedef programını, bütçeni, dil seviyeni ve takvimini yaz. İki ya da üç ülkeyi yazılı olarak yan yana koyalım." }
  stories: [gb_dil, ie_dil, us_yl, veli]
  hero:
    railTitle: "Farklı ülkelere gidenlerin hikâyeleri"
    trust:
      - { icon: globe, text: "Ülkeleri aynı ölçütlerle karşılaştırıyoruz" }
  facts:
    - { value: "9", label: "ülke rehberi: önce İtalya, Almanya, Polonya, Macaristan ve Çekya" }
    - { value: "Dil", label: "eğitim dili ve dil şartı ülkeye ve programa göre değişir" }
    - { value: "Vize", label: "koşulları ülkenin resmî kurumları belirler, garanti verilmez" }
    - { value: "2-3", label: "ülkeyi yazılı karşılaştırmak, tek ülkeye erken kilitlenmekten iyidir" }
  chooser:
    qid: ulkech
    question: "Hangi ülkeyi düşünüyorsun?"
    options:
      - icon: landmark
        name: "İtalya"
        hint: "Lisans, yüksek lisans, dil okulu ve sertifika"
        detail: "İtalya’da okumanın dört yolu var. Universitaly ön kaydı, vize, DSU bursu ve yaşam maliyeti ülke rehberinde sırayla anlatılıyor."
        link: { label: "İtalya rehberine bak", path: /ulkeler/italya/ }
      - icon: building-2
        name: "Almanya"
        hint: "Kamu üniversiteleri, Almanca ağırlıklı programlar"
        detail: "Dil şartı erken planlanır; vize, bloke hesap, sigorta ve bütçe aynı dosyada ilerler."
        link: { label: "Almanya rehberine bak", path: /ulkeler/almanya/ }
      - icon: map
        name: "Polonya, Macaristan, Çekya"
        hint: "Orta Avrupa’da İngilizce ve yerel dilde programlar"
        detail: "Başvuru çoğu zaman doğrudan üniversiteye yapılır. Üç ülkenin vize, burs ve bütçe farklarını ülke rehberlerinde ayrı ayrı anlatıyoruz."
        link: { label: "Polonya rehberine bak", path: /ulkeler/polonya/ }
      - icon: flag
        name: "İngiltere"
        hint: "İngilizce, UCAS sistemi, dil okulundan lisansa"
        detail: "Lisans başvurusu merkezi UCAS sistemiyle yapılır. Vize ve yaşam maliyeti için ayrı sayfalar var."
        link: { label: "İngiltere rehberine bak", path: /ulkeler/ingiltere/ }
      - icon: globe
        name: "Amerika"
        hint: "İki ve dört yıllık kurumlar, geniş program yelpazesi"
        detail: "Okul ve eyalet çeşitliliği büyük; testler, F-1 vizesi ve bütçe okula göre ayrı okunur."
        link: { label: "Amerika rehberine bak", path: /ulkeler/amerika/ }
      - icon: compass
        name: "Kanada ve İrlanda"
        hint: "İngilizce konuşulan diğer seçenekler"
        detail: "Kanada’da eğitim sistemi eyaletlere göre işler; İrlanda AB içinde İngilizce eğitim sunar. Kurallar resmî kaynaktan teyit edilir."
        link: { label: "Kanada rehberine bak", path: /ulkeler/kanada/ }
  topics:
    title: "Ülke seçerken bakılacak başlıklar"
    items:
      - { icon: languages, title: "Eğitim dili", body: "Program İngilizce mi, ülkenin dilinde mi? Dil şartı başvuruyu, takvimi ve hazırlık süresini doğrudan etkiler.", checks: ["Hedef programın dilini ve dil kanıtı şartını ilk gün yaz"] }
      - { icon: wallet, title: "Toplam bütçe", body: "Okul ücreti tek kalem değil. Konaklama, yaşam gideri, sigorta, vize ve uçuş da ülkeye göre ayrı ayrı hesaplanır.", checks: ["Her ülkeden aynı kalemlerle yazılı teklif iste"] }
      - { icon: file-check, title: "Vize ve evrak", body: "Öğrenci vizesi koşulları, mali belge ve randevu takvimi ülkeden ülkeye değişir. Kararı ilgili ülkenin yetkili kurumu verir.", checks: ["Kuralları yalnızca resmî kaynaklardan teyit et"] }
      - { icon: briefcase, title: "Çalışma hakkı", body: "Öğrenci vizesiyle çalışma hakkı ve haftalık saat sınırı politika güncellemelerine bağlıdır. Tek bir ülkenin kuralını diğerine uygulama.", checks: ["Çalışma gelirini bütçenin garantili kalemi sayma"] }
      - { icon: calendar-days, title: "Takvim", body: "Başvuru dönemleri, sınav tarihleri ve vize randevusu ülkeye göre farklı akar. Geriye doğru plan yapmak en güvenli yöntemdir.", checks: ["Dil sınavı ve başvuru son tarihini aynı takvime koy"] }
      - { icon: route, title: "Sonraki adım", body: "Dil okulundan lisansa, lisanstan yüksek lisansa geçiş mümkün olsa da kurala ve programa bağlıdır. Sonraki adımı baştan düşün.", checks: ["Geçiş şartlarını okul yazılı olarak teyit etsin"] }
  faqs:
    - uni/hangi-ulkeyi-secmeliyim
    - dil/hub-iki-ulkeyi-karsilastirabilir-miyim
    - dil/hub-vize-garanti-mi
    - uni/ogrenci-vizesi-calisma-hakki-verir-mi
    - uni/alternatif-ulke-dusunmek-gerekir-mi
  related:
    - /dil-okullari/
    - /universite/
    - /yuksek-lisans/
    - /rehber/
---
## Ülke rehberleri

- **İtalya:** [İtalya eğitim danışmanlığı](/ulkeler/italya/) sayfası lisans, yüksek lisans, dil okulu ve sertifika yollarını toplar. Ülke çapındaki konular: [İtalya öğrenci vizesi](/ulkeler/italya/vize/), [İtalya yaşam maliyeti](/ulkeler/italya/yasam-maliyeti/), [İtalya bursları](/ulkeler/italya/burslar/), [codice fiscale](/ulkeler/italya/codice-fiscale/) ve [İtalya’da öğrenciyken çalışmak](/ulkeler/italya/ogrenciyken-calismak/).
- **Almanya:** [Almanya üniversite danışmanlığı](/ulkeler/almanya/) sayfası yolu baştan sona anlatır. Ülke çapındaki konular: [Almanya öğrenci vizesi](/ulkeler/almanya/vize/), [bloke hesap](/ulkeler/almanya/bloke-hesap/), [Almanya yaşam maliyeti](/ulkeler/almanya/yasam-maliyeti/), [öğrenci sigortası](/ulkeler/almanya/ogrenci-sigortasi/), [Almanya bursları](/ulkeler/almanya/burslar/), [dil kursu vizesi](/ulkeler/almanya/dil-kursu-vizesi/) ve [Almanya’da öğrenciyken çalışmak](/ulkeler/almanya/ogrenciyken-calismak/).
- **Polonya:** [Polonya eğitim rehberi](/ulkeler/polonya/), [Polonya öğrenci vizesi](/ulkeler/polonya/vize/) ve [Polonya bursları](/ulkeler/polonya/burslar/).
- **Macaristan:** [Macaristan eğitim rehberi](/ulkeler/macaristan/) ve [Macaristan öğrenci vizesi](/ulkeler/macaristan/vize/).
- **Çekya:** [Çekya eğitim rehberi](/ulkeler/cekya/) ve [Çekya öğrenci vizesi](/ulkeler/cekya/vize/).
- **İngiltere:** [İngiltere’de eğitim](/ulkeler/ingiltere/), [İngiltere öğrenci vizesi](/ulkeler/ingiltere/vize/) ve [İngiltere yaşam maliyeti](/ulkeler/ingiltere/yasam-maliyeti/).
- **Amerika:** [Amerika’da eğitim](/ulkeler/amerika/), [F-1 öğrenci vizesi](/ulkeler/amerika/vize/) ve [Amerika yaşam maliyeti](/ulkeler/amerika/yasam-maliyeti/).
- **Diğer ülkeler:** [Kanada](/ulkeler/kanada/) ve [İrlanda](/ulkeler/irlanda/). Kanada için vize ve öğrenim izni adımlarını [Kanada vizesi](/ulkeler/kanada/vize/) sayfasında anlattık.
- **Asgari ücret:** ülke ülke resmî tutarlar için [Almanya](/ulkeler/almanya/asgari-ucret/), [Amerika](/ulkeler/amerika/asgari-ucret/), [İngiltere](/ulkeler/ingiltere/asgari-ucret/), [Belçika](/ulkeler/belcika/asgari-ucret/), [İsveç](/ulkeler/isvec/asgari-ucret/), [İsviçre](/ulkeler/isvicre/asgari-ucret/), [İrlanda](/ulkeler/irlanda/asgari-ucret/), [Danimarka](/ulkeler/danimarka/asgari-ucret/) ve [Japonya](/ulkeler/japonya/asgari-ucret/) asgari ücret sayfalarına bak.

## Ülkeleri karşılaştırmak istersen

Henüz tek bir ülkeye karar vermediysen karşılaştırma sayfalarıyla başla: [okumak için en iyi ülkeler](/ulkeler/okumak-icin-en-iyi-ulkeler/), [Almanya mı İtalya mı](/ulkeler/almanya-mi-italya-mi/), [Polonya mı Macaristan mı Çekya mı](/ulkeler/polonya-macaristan-cekya-karsilastirma/), [ücretsiz üniversite olan ülkeler](/ulkeler/ucretsiz-universite-olan-ulkeler/) ve [yurtdışında en ucuz üniversite](/ulkeler/yurtdisinda-en-ucuz-universite/). Profilinin hangi ülkelerde gerçekçi olduğunu görmek için [uygunluk kontrolü](/araclar/uygunluk-kontrolu/) aracını kullanabilirsin.
