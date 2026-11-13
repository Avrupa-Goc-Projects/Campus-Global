---
# WP-19: /sertifika/ (row 82, T02). Mock: sertifika/hub (gen-c/pg_sertifika.py page_sertifika_hub).
# Merged live pages (birlestir) land in the `topics` cards below; each card id is the mergedFrom anchor.
path: /sertifika/
template: T02
title: "Yurtdışında sertifika programları | Campus Global"
description: "Yurtdışında mesleki sertifika ve kısa programlar: süre, giriş koşulu ve vize tipi birlikte. Önce hedefini, sonra ülke ve program tipini seçelim."
cardTitle: "Diploma & sertifika"
cardText: "Mesleki sertifika ve kısa programlar: süre, şart ve vize."
h1: "Yurtdışında sertifika programları: kısa program, net süre."
lead: "Meslek sertifikası, college modülü ya da lisansa köprü: süreyi, giriş koşulunu ve vize tipini tek planda görelim. Önce bu yolu seçenlerin hikâyelerine bak."
pill: "Diploma ve sertifika"
line: sertifika
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Diploma ve sertifika", "/sertifika/"]
priority: P2
phase: "1"
headTerm: "yurtdışı sertifika programları"
supportingTerms: ["yurtdışında sertifika programları"]
legacyPaths:
  - /sertifika/hub/
mergedFrom:
  - { path: /sertifika/nedir/, anchor: nedir }
  - { path: /sertifika/kisa-program/, anchor: kisa-program }
  - { path: /sertifika/katilim-profili/, anchor: katilim-profili }
  - { path: /sertifika/dil-meslek/, anchor: dil-meslek }
updatedDate: 2026-11-04
sections:
  heads:
    facts: { title: "Sertifika yolu kısaca", lead: "Bu sayfada sırayla anlattıklarımız. Birine dokun, o bölüme gidelim." }
    chooser: { title: "Hangi profildesin?", lead: "Birine dokun; hangi süre ve yoğunluğun uygun olabileceğini kısaca anlatalım." }
    destinations: { title: "Nereye gitmek istersin?", lead: "Ülke sayfasında program tipini, giriş koşulunu ve vize çerçevesini anlatıyoruz." }
    topics: { title: "Sertifikayı doğru okumak", lead: "Sertifika nedir, kime uyar, ne kadar sürer ve dil okuluyla nasıl zincirlenir: dört kısa başlık." }
    process: { title: "Sertifika nasıl ilerliyor?", lead: "Dört adım var ve her birinde ne olacağını baştan bilirsin." }
    costs: { title: "Sertifika bütçesi", lead: "Program tipine ve ülkeye göre değişir. Program ücreti ve ek giderler yazılı teklifte ayrı satırlarda yer alır." }
    faq: { title: "Aklına takılanlar", lead: "Sertifika için ortak sorular." }
    related: { title: "Buradan nereye?", lead: "Ülke sayfası ve komşu programlar." }
  hero:
    railTitle: "Sertifika için gidenlerin hikâyeleri"
  stories: [ser_ca, ser_gb, veli]
  facts:
    - { value: "3", label: "durum", href: "#yolunu-sec", title: "Kimler için" }
    - { value: "{tiles}", label: "ülke rehberi", gap: "ülke sayısı", href: "#ulkeler", title: "Ülkeler" }
    - { value: "4", label: "başvuru adımı", href: "#nasil-calisiyoruz", title: "Başvuru adımları" }
    - { value: "4", label: "bütçe kalemi", href: "#cost-title", title: "Bütçe kalemleri" }
  chooser:
    qid: serch
    question: "Sertifika programını neden düşünüyorsun?"
    options:
      - icon: refresh-cw
        name: "Kariyerime ara verdim"
        hint: "Hızlıca iş piyasasına dönmek istiyorum"
        detail: "Kariyer arası verenler için süre ve yoğunluk seçimi önemlidir. Haftalık ders yükünü karşılaştırır, dil seviyen yetersizse dil okulu ile sertifikayı zincirleriz."
      - icon: graduation-cap
        name: "Yeni mezunum"
        hint: "Diplomama uygulamalı bir modül eklemek istiyorum"
        detail: "Önceki diploman ve iş deneyimin hangi modüllere uygun olduğunu belirler. Kısa program mı, lisansa köprü pathway mi, seninle tartarız."
      - icon: shuffle
        name: "Alan değiştiriyorum"
        hint: "Yeni bir mesleğe geçmek istiyorum"
        detail: "Meslek değiştiren profiller için sektör odaklı modüller ve staj ya da proje bileşenleri incelenir."
  destinations:
    - { country: avustralya, line: sertifika }
    - { country: amerika, line: sertifika }
    - { country: ingiltere, line: sertifika }
    - { country: irlanda, line: sertifika }
    - { country: italya, line: sertifika }
    - { country: kanada, line: sertifika }
  topics:
    title: "Sertifikayı doğru okumak"
    items:
      - id: nedir
        icon: file-badge
        title: "Sertifika programı nedir?"
        body: "Belirli bir beceriye ya da sektöre odaklanan, lisanstan daha kısa ve daha uygulamalı bir eğitim modelidir. Program adı ülkeden ülkeye değişir: Amerika’da certificate, Kanada’da college certificate, Avustralya’da VET, İngiltere’de FE college."
        checks: ["Belgeyi hangi kurum, hangi seviyede veriyor, baştan sor", "Vize, çalışma ve denklik beklentisini resmî kaynaktan teyit et"]
      - id: kisa-program
        icon: clock
        title: "Kısa program mı, uzun diploma mı?"
        body: "Kısa programlar çoğunlukla birkaç aydan bir yıla kadar sürer; sektör sertifikası, bootcamp ve college certificate gibi formatları var. Süreden çok, sürenin hedefle ne kadar örtüştüğü önemli."
        checks: ["Kariyer desteği ile iş garantisi aynı şey değildir", "Bütçeye eğitim ücreti dışında konaklama, sigorta ve iş arama dönemini de ekle"]
      - id: katilim-profili
        icon: users
        title: "Kimler için uygun?"
        body: "Alan değiştirenler, kariyerine pratik bir beceri eklemek isteyenler, yeni mezunlar ve lisans öncesi ya da sonrası boşluğu verimli kullanmak isteyenler için mantıklı olabilir. Regüle mesleklerde tek başına yeterli olmayabilir."
        checks: ["Hedef: iş, üst eğitim, portföy ya da alan denemesi mi?", "Dil seviyesi ana programa doğrudan yetiyor mu?"]
      - id: dil-meslek
        icon: route
        title: "Dil + meslek zinciri"
        body: "Dil seviyesi ana programa henüz yetmiyorsa önce dil okulu, sonra meslek programı planlanır. Bazı paketler tek kurumda ilerler, bazıları iki ayrı kurumla. En kritik nokta takvim: dil, IELTS tarihi, ana program başlangıcı ve vize süresi aynı çizelgede olmalı."
        checks: ["Dil programına kayıt, ana programa otomatik geçiş demek değildir", "Toplam bütçe iki ayrı eğitim kaleminden oluşur"]
  process:
    variant: basic
    steps:
      - label: "Görüşme"
        studentQ: "Hangi programa uygun olduğumu nasıl bileceğim?"
        studentA: "Hedef sektörünü, süreni, bütçeni ve mevcut dil seviyeni konuşuruz. Önceki diploman ya da iş deneyimin özetlenir; ülke ve program tipini ön seçeriz."
        parentQ: "Çocuğumuz için kısa program mantıklı mı?"
        parentA: "Hedefi, süreyi ve maliyeti açıkça yazarız. Lisansa köprü bir pathway mi yoksa kısa meslek sertifikası mı, nedenleriyle gösteririz."
      - label: "Teklif"
        studentQ: "Toplam ne kadar tutacak?"
        studentA: "Okul ve tarih alternatiflerini, modül ücretini, konaklamayı ve yan kalemleri yazılı özetleriz. Gerekirse dil okulu ön okuma seçeneğini de ekleriz."
        parentQ: "İptal koşulları nedir?"
        parentA: "İptal ve depozito koşulları teklifte yazılı yer alır."
      - label: "Başvuru"
        studentQ: "Evrak ve vize nasıl yürüyor?"
        studentA: "Kabul için evrak seti ve gerekiyorsa vize dosyası paralel hazırlanır. Pasaport ve finans kanıtı için checklist alırsın; kurumla yazışma tek kanalda."
        parentQ: "Mali belgeler ne zaman gerekiyor?"
        parentA: "Kabul mektubu alındığında finans kanıtı da hazırlanır; gerekenleri baştan söyleriz."
      - label: "Gidiş"
        studentQ: "Varınca ne olacak?"
        studentA: "Kabul sonrası konaklama, uçuş ve yerel kayıt adımlarını tamamlarız. Varış ve okul kaydı hatırlatmaları ile acil iletişim bilgileri sende olur."
        parentQ: "Orada nasıl haber alacağız?"
        parentA: "Acil iletişim bilgileri ve okul kaydı hatırlatmaları sizinle de paylaşılır."
  costs:
    title: "Sertifika teklifinde göreceğin kalemler"
    rows:
      - { label: "Modül ya da program ücreti", note: "Program tipi ve süreye göre", value: null, gap: "program ücreti aralığı" }
      - { label: "Konaklama", note: "Okula ya da şehre göre", value: null, gap: "aylık konaklama aralığı" }
      - { label: "Dil okulu ön okuma", note: "Gerekirse, opsiyonel", value: null, gap: "haftalık ücret aralığı" }
      - { label: "Sigorta, vize, uçuş", note: "Ülkeye göre", value: null, gap: "tutarlar" }
    footnote: "İptal ve depozito koşulları teklifte ayrıca yazılı belirtilir."
  faqs:
    - sertifika/sertifika-diploma-midir
    - sertifika/sertifika-programlari-ne-kadar-surer
    - sertifika/dil-seviyesi-dusukse-sertifika-programina-baslanabilir-mi
    - sertifika/sertifika-programi-is-bulmak-icin-yeterli-olur-mu
    - sertifika/calisan-profesyoneller-sertifika-programina-katilabilir-mi
    - sertifika/yurtdisi-sertifika-programi-turkiye-de-denklik-alir-mi
    - sertifika/sertifika-mi-yuksek-lisans-mi-secmeliyim
    - sertifika/18-yasindan-kucukler-sertifika-programina-katilabilir-mi
  related:
    - /sertifika/kanada/
    - /dil-okullari/
    - /work-and-study/
    - /universite/
---
## Ülkelere göre sertifika programları

- [İtalya’da sertifika ve kısa programlar](/sertifika/italya/)
- [İngiltere’de sertifika ve meslek programları](/sertifika/ingiltere/)
- [Amerika’da sertifika ve community college](/sertifika/amerika/)
- [İrlanda’da sertifika ve PLC programları](/sertifika/irlanda/)
- [Kanada’da sertifika ve college](/sertifika/kanada/)
- [Avustralya’da sertifika ve VET programları](/sertifika/avustralya/)

Sertifikadan lisansa geçmeyi düşünüyorsan ülkelerin giriş yollarını [yurtdışında üniversite](/universite/) sayfasında karşılaştırabilirsin.
