---
# R075 /universite/italya/bolumler/ (T07 router hub, P1, W4a). Wire stage, 2026-11-05. Department chooser:
# each field is tied to its entrance route and linked to its own page. No department page exists yet for
# law, economics or business, so they get one short, sourced line each (cluster IT-17 note).
path: /universite/italya/bolumler/
template: T07
register: R075
title: "İtalya üniversiteleri ve bölümleri: sınavlar | Campus Global"
description: "İtalya üniversiteleri ve bölümleri: tıp, mühendislik, mimarlık, ekonomi ve psikoloji için hangi giriş sınavı, hangi dil şartı? Bölüm sayfalarına geç."
cardTitle: "İtalya lisans bölümleri"
cardText: "Alanlara göre giriş sınavı ve dil şartı."
h1: "İtalya üniversiteleri ve lisans bölümleri: Önce alanını, sonra sınavını seç."
lead: "İtalya’da bölüm seçimi aynı zamanda sınav seçimidir: tıpta ulusal sınav, mühendislik ve ekonomide CEnT-S ya da üniversitenin testi, mimarlıkta kontenjanlı giriş testi."
pill: "Üniversite · İtalya"
line: uni
country: italya
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Üniversite", "/universite/"]
  - ["İtalya", "/universite/italya/"]
  - ["Bölümler", "/universite/italya/bolumler/"]
priority: P1
phase: "2"
headTerm: "italya üniversiteleri bölümleri"
supportingTerms: ["italya lisans bölümleri", "italya'da üniversite bölümleri", "italya'da psikoloji okumak", "italya'da ekonomi okumak", "italya'da işletme okumak", "italya'da hukuk okumak"]
reviewBy: 2027-03-01
updatedDate: 2026-11-10
publishedDate: 2026-11-05
sources:
  - { name: "CISIA, CEnT-S duyurusu (İngilizce TOLC türlerinin yerini alan test)", url: "https://cisiaonline.it/en/news/cent-s-new-unified-cisia-english-test?page=41", accessed: 2026-11-05 }
  - { name: "Politecnico di Milano, mimarlık lisans girişi (ARCHED testi)", url: "https://www.polimi.it/en/prospective-students/how-to-apply/admission-to-laurea-programmes/architecture", accessed: 2026-11-05 }
  - { name: "Padova Üniversitesi, Psikoloji Okulu lisans programları", url: "https://www.psicologia.unipd.it/en/node/441", accessed: 2026-11-05 }
  - { name: "Bari Üniversitesi, İngilizce tıp ve cerrahi 2026/27 sayfası", url: "https://www.uniba.it/it/didattica/numero-programmato/anno-accademico-2026-2027/medicina-e-chirurgia-lingua-inglese", accessed: 2026-11-05 }
sections:
  heads:
    facts: { title: "İtalya’da bölüm seçimi, kısaca" }
    topics: { title: "Alanına göre giriş yolu", lead: "Her kartta alanın tipik giriş yolu var; ayrıntı bölümün kendi sayfasında." }
    faq: { title: "İtalya’da bölüm seçimi hakkında sorulanlar", lead: "Sınav, dil ve kontenjan üzerine kısa cevaplar." }
    related: { title: "Bölümden plana", lead: "Başvuru, takvim, İngilizce programlar ve sıralama." }
    lead: { title: "Bölümünü birlikte netleştirelim", lead: "Hedef alanını, dil seviyeni ve takvimini yaz; hangi sınav ve hangi üniversitelerin konuşmaya değer olduğunu bu görüşmede çıkaralım." }
  hero:
    trust:
      - { icon: scale, text: "Kabul garantisi vermeyiz, sınavı ve takvimi açıkça planlarız" }
  facts:
    - { value: "Ulusal sınav", label: "İngilizce tıpta giriş; kayıt Universitaly üzerinden (Bari 2026/27)" }
    - { value: "CEnT-S", label: "Kasım 2025’ten beri İngilizce TOLC-I, TOLC-E ve TOLC-F’nin yerinde" }
    - { value: "ARCHED", label: "Politecnico di Milano mimarlık lisansında zorunlu giriş testi" }
    - { value: "Kontenjan", label: "yer sayısı her yıl, üniversite ve program bazında ilan edilir" }
  topics:
    title: "Alanına göre giriş yolu"
    items:
      - { icon: stethoscope, title: "Tıp ve cerrahi", body: "İngilizce tıp programlarına giriş ulusal bir sınavla yapılır; Bari’nin 2026/27 sayfasında kayıt Universitaly portalından ve AB dışı, İtalya’da yaşamayan adaylara ayrı kontenjan var.", checks: ["Sınavın yaygın adı IMAT; ayrıntı sınav sayfasında"] }
      - { icon: wrench, title: "Mühendislik", body: "CISIA’ya göre CEnT-S, ağırlıklı olarak İngilizce yürüyen mühendislik programlarına girişte isteniyor. Bazı politeknikler kendi testini de yapıyor.", checks: ["Hangi testin kabul edildiğini programın çağrısından oku"] }
      - { icon: pen-line, title: "Mimarlık", body: "Mimarlık lisansı kontenjanlıdır. Politecnico di Milano’da zorunlu ARCHED testi var ve yerler test sonucuna ve adayın tercihlerine göre dağıtılıyor.", checks: ["Test İtalyanca ya da İngilizce yapılabiliyor (Milano)"] }
      - { icon: chart-line, title: "Ekonomi ve işletme", body: "CISIA, CEnT-S’in İngilizce ekonomi programlarında da istendiğini yazıyor. Özel üniversiteler kendi seçim sınavını yapabilir.", checks: ["Devlet ve özel üniversitede ücret farkını ayrıca oku"] }
      - { icon: users, title: "Psikoloji", body: "İngilizce psikoloji lisansına örnek olarak Padova’nın Psychological Science programı var. Diğer üniversitelerde programın dilini tek tek kontrol etmek gerekir.", checks: ["Lisans ve yüksek lisans yolunu ayrı planla"] }
      - { icon: landmark, title: "Hukuk", body: "Hukuk için henüz ayrı bir sayfamız yok. Programın dilini, dil belgesi şartını ve giriş kuralını üniversitenin kendi çağrısından kontrol et.", checks: ["Program dilini ve dil belgesi şartını ilk gün yaz"] }
  faqs:
    - uni/universite-italya-bolumler--1
    - uni/universite-italya-bolumler--2
    - uni/universite-italya-bolumler--3
  related:
    - /universite/italya/basvuru/
    - /universite/italya/ingilizce-programlar/
    - /universite/italya/basvuru-takvimi/
    - /araclar/uygunluk-kontrolu/
---
## İtalya’da bölüm seçimi neden sınav seçimidir?

İtalya’da lisans bölümünü seçtiğinde, çoğu zaman gireceğin sınavı da seçmiş olursun. Kontenjanlı programlarda yer sayısı her yıl ilan edilir ve yerler sınav sonucuna göre dağıtılır. Bu yüzden bölüm listesine bakarken şu üç soruyu sor: program hangi dilde, hangi testi kabul ediyor ve kayıt hangi tarihte açılıyor? Ülke çerçevesi için [İtalya’da üniversite okumak](/universite/italya/) sayfasından başlayabilirsin.

## İtalya’da okunacak bölümler: alan alan bölüm sayfaları

- **Tıp:** [İtalya’da tıp okumak](/universite/italya/tip/) sayfası İngilizce programları, ulusal sınavı ve Universitaly kaydını anlatır. Sınavın kendisi için [IMAT sınavı](/sinavlar/imat/) sayfasına bak.
- **Mühendislik:** [İtalya’da mühendislik okumak](/universite/italya/muhendislik/) sayfası Torino ve Milano örnekleriyle testleri ve dil şartını karşılaştırır. CISIA testleri için [TOLC ve CEnT-S](/sinavlar/tolc-cent-s/) sayfası var.
- **Mimarlık:** [İtalya’da mimarlık okumak](/universite/italya/mimarlik/) sayfası giriş testini, kontenjanı ve takvimi anlatır. Lisans sonrası için [İtalya mimarlık yüksek lisansı](/yuksek-lisans/italya/mimarlik/) sayfasına geç.
- **Psikoloji:** Lisans tarafında İngilizce örnekleri [İtalya’da İngilizce programlar](/universite/italya/ingilizce-programlar/) sayfasında topladık. Yüksek lisans için [İtalya psikoloji yüksek lisansı](/yuksek-lisans/italya/psikoloji/) sayfası var.
- **Ekonomi ve işletme:** Devlet üniversitelerinde İngilizce ekonomi programlarında CEnT-S isteniyor. Özel üniversitelerin ücret ve sınav farkı için [İtalya’da özel üniversite fiyatları](/universite/italya/ozel-universiteler/) sayfasına bak.

## İtalya’da bu bölümler hangi üniversitelerde okutuluyor?

Aynı bölüm birçok üniversitede var; şehir ve üniversite tercihini bölümden sonra yapmak daha kolaydır. Şehir sayfalarımız: [Milano](/universite/italya/milano/), [Roma](/universite/italya/roma/), [Torino](/universite/italya/torino/), [Bologna](/universite/italya/bologna/) ve [Padova](/universite/italya/padova/). Sıralamaları kaynağı ve yılıyla [İtalya üniversite sıralaması](/universite/italya/en-iyi-universiteler/) sayfasında okuyabilirsin.

## Dil şartı ve program dili

İngilizce bir programa başvurmak, İtalyanca bilmeden gidebileceğin anlamına gelmez; dil belgesi şartı programın çağrısında yazar. Politecnico di Milano mimarlık testini İtalyanca ve İngilizce ayrı günlerde yapıyor, yani dil seçimi daha test kaydında başlıyor. İtalyanca programlarda istenen dil belgesi için bölüm sayfalarındaki örneklere bak.

## Sonraki adım

Bölümünü seçtiysen sıradaki iş başvuru planı: [İtalya üniversite başvurusu](/universite/italya/basvuru/) adımları, [Universitaly ön kaydı](/universite/italya/universitaly-on-kayit/) ve [İtalya başvuru takvimi](/universite/italya/basvuru-takvimi/) bu sırayla okunur. Profilinin hangi ülkelerde gerçekçi olduğunu görmek için [uygunluk kontrolü](/araclar/uygunluk-kontrolu/) aracını da kullanabilirsin.
