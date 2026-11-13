---
# WP-12: /yaz-okulu/ hub (T02). No mock page: LineHubPage with the "Başka ülkelerde de yaz okulu var" tiles of the mock
# yaz-okulu/ingiltere page. Live sources: /yaz-okulu/dil-genel/ (moved, `tasi`) plus three merged pages (`birlestir`):
# etkinlikler, kampus, sinav. Each merged page keeps its substance in a topic card whose `anchor` becomes the element id
# (needs the `anchor` key on topics.items from WP-04/WP-08, and topics rendered on hubs that also have destinations).
path: /yaz-okulu/
template: T02
title: "Yurtdışında yaz okulu: yaş ve program seçimi | Campus Global"
description: "Yurtdışında yaz okulu: dil kampı, kampüs akademisi ve sınav odaklı yaz. Yaşı, hedefi, süreyi ve konaklamayı birlikte tartıp ülkeni seçelim."
cardTitle: "Yaz okulu"
cardText: "Yazı dil öğrenerek geçirmek isteyen gençler için."
h1: "Yurtdışında yaz okulu: Bir yaz, yeni bir dil, yeni arkadaşlar."
lead: "Yaz programı kısa olduğu için yanlış seçim hızlı hissedilir. Yaş grubunu, hedefi, süreyi ve konaklamayı aynı tabloda düşünelim; önce yazı geçirenlerin hikâyelerine bak."
pill: "Yaz okulu"
line: yaz
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Yaz okulu", "/yaz-okulu/"]
priority: P1
phase: "1"
legacyPaths:
  - /yaz-okulu/dil-genel/
mergedFrom:
  - path: /yaz-okulu/etkinlikler/
    anchor: etkinlikler
  - path: /yaz-okulu/kampus/
    anchor: kampus
  - path: /yaz-okulu/sinav/
    anchor: sinav
updatedDate: 2026-11-12
noindex: false
headTerm: "yurtdışı yaz okulu"
supportingTerms: ["yaz okulu yurtdışı", "yurt dışı yaz okulları", "yaz ingilizce", "ingilizce yaz okulu", "ingilizce yaz", "yurtdışında yaz okulu fiyatları"]
sections:
  heads:
    facts: { title: "Yaz okulu kısaca", lead: "Aynı adı taşıyan programlar çok farklı olabilir; o yüzden yan yana koyuyoruz." }
    chooser: { title: "Nasıl bir yaz istiyorsun?", lead: "Program türü günlük akışı da fiyatı da değiştirir. Birine dokun, ne anlama geldiğini görelim." }
    destinations: { title: "Hangi ülkede yaz?", lead: "Ülkeye dokun; şehir seçimini, programı ve konaklamayı o ülkenin sayfasında anlatıyoruz." }
    topics: { title: "Yaz programında nelere bakılır?", lead: "Süre, ülke, gün akışı, kampüs akademisi ve sınav bloğu: karar öncesi kontrol başlıkları." }
    process: { title: "Yaz okulu nasıl ilerliyor?", lead: "Dört adımda yaz planı, en çok sorduğun sorularla." }
    costs: { title: "Yaz okulu bütçesi", lead: "Program adı benzer olsa da fiyat kalemleri farklı olabilir; kalem kalem yan yana koyuyoruz." }
    faq: { title: "Aklına takılanlar", lead: "Yaz okulu için en çok sorulan sorular." }
    related: { title: "Buradan nereye?", lead: "Veliler için rehber ve komşu programlar." }
    lead: { title: "Yaz planını seninle yazalım", lead: "Yaş, ülke ve tarih bilgisiyle başlıyoruz. Gönderdiğinde danışmanın seni arar." }
  hero:
    railTitle: "Yaz okuluna gidenlerin hikâyeleri"
    trust:
      - { icon: users, text: "Yaş grubuna göre ayrı program, veliler için ayrı yol" }
  stories: [yaz, yaz_gb, yaz_mt, veli]
  facts:
    - { value: "4", label: "program türü", href: "#yolunu-sec", title: "Program türleri" }
    - { value: "{tiles}", label: "ülke rehberi", gap: "ülke sayısı", href: "#ulkeler", title: "Ülkeler" }
    - { value: "4", label: "planlama adımı", href: "#nasil-calisiyoruz", title: "Planlama adımları" }
    - { value: "4", label: "bütçe kalemi", href: "#cost-title", title: "Bütçe kalemleri" }
  chooser:
    qid: yazhub
    question: "Yazını nasıl geçirmek istersin?"
    options:
      - icon: languages
        name: "Yaz dil kampı"
        hint: "Ders, sosyal program ve kültür bir arada"
        detail: "İngilizce yaz okulu ya da başka bir dilde yaz kampı: sabah ders, öğleden sonra aktivite modeli yaygındır. Haftalık ders saati, sınıf mevcudu ve gezi yoğunluğu aynı tabloda karşılaştırılır."
        places: "İngiltere, İrlanda, Kanada, Malta, Amerika"
        link: { label: "İngiltere yaz okuluna bak", path: /yaz-okulu/ingiltere/ }
      - icon: graduation-cap
        name: "Üniversite kampüsü akademisi"
        hint: "Akademik keşif, proje ve laboratuvar"
        detail: "Üniversite ortamını tanımak ve akademik İngilizceyi güçlendirmek için. Kabul garantisi değil; bölüm ilgisini deneme alanı olarak düşünülür."
        places: "Amerika, Kanada"
        link: { label: "Amerika yaz kampına bak", path: /yaz-okulu/amerika/ }
      - icon: clipboard-check
        name: "Sınava özel yaz"
        hint: "IELTS, TOEFL ya da Cambridge hedefi"
        detail: "Yaz, speaking ve writing pratiğini artırmak için iyi bir pencere olabilir. Deneme sınavı, geri bildirim ve sınav tarihi tek planda kurulur."
        link: { label: "IELTS hazırlık sayfasına bak", path: /sinavlar/ielts/ }
      - icon: users
        name: "Grup çıkışlı kamp"
        hint: "İlk kez yurtdışına çıkacak gençler için"
        detail: "Uçuş, transfer, yurt teslimi, günlük yoklama ve veli iletişimi aynı sistem içinde ilerler. Roller ve acil iletişim hattı baştan yazılı olur."
        link: { label: "Veli rehberine bak", path: /yaz-okulu/veli-rehberi/ }
  destinations:
    - { country: ingiltere, line: yaz }
    - { country: irlanda, line: yaz }
    - { country: kanada, line: yaz }
    - { country: malta, line: yaz }
    - { country: amerika, line: yaz }
  topics:
    title: "Yaz programında nelere bakılır?"
    items:
      - { icon: clock, title: "Süre ve yoğunluk", body: "Haftalık ders sayısı, sınıf mevcudu, aktivite yoğunluğu ve konaklama mesafesi deneyimi doğrudan etkiler. Paket fiyatına ders saati, materyal, öğle yemeği, geziler, transfer ve sigorta dahil mi, satır satır sorulur.", checks: ["Kısa programda her gün 45 ila 60 dakika yol yorucu olabilir"] }
      - { icon: map-pin, title: "Ülke seçimi", body: "İngiltere, Malta, İrlanda, Kanada ve Amerika farklı yaşam bandı, uçuş lojistiği ve vize ya da statü beklentisi sunar. Ülke yalnızca fiyata göre seçilmez.", checks: ["Uçuş süresi, sağlık sistemi, transfer güvenliği ve veli iletişimi kararın parçası"] }
      - { icon: users, title: "Yaş grubu ve refakat", body: "Çocuk ve genç programlarında dönüş saati, refakat, aktivite, sağlık formu ve veli iletişimi daha sıkıdır; yetişkin programlarında bağımsızlık artar.", checks: ["Broşürde yaş bandı ve sınıf profili doğrulanır"] }
      - { id: etkinlikler, icon: calendar-days, title: "Gün akışı ve geziler", body: "Sabah ders, öğleden sonra aktivite, akşam sosyal etkinlik ve hafta sonu gezi sık görülür. Ders ile aktivite arasında dinlenme payı olmalı; “dahil” ve ek ücretli kalemler fatura öncesi tablolaştırılır.", checks: ["Haftalık takvimde her aktivitenin yanında dahil ya da opsiyonel bilgisi", "Hava nedeniyle iptalde alternatif iç mekan planı"] }
      - { id: kampus, icon: graduation-cap, title: "Kampüs akademisi", body: "Üniversite ortamını tanımak, laboratuvar ya da proje deneyimi kazanmak ve akademik İngilizceyi güçlendirmek için. Klasik dil kampından daha fazla ödev, sunum ve grup projesi beklenir.", checks: ["Ders içeriği, mentor profili ve proje teslimi sorulur", "Yaş, İngilizce seviyesi ya da not şartı olabilir"] }
      - { id: sinav, icon: clipboard-check, title: "Sınava özel yaz", body: "IELTS, TOEFL ya da Cambridge hedefi için yaz yoğun bir pencere olabilir. Garanti band artışı vaat etmeyiz; hedef seviye, mevcut skor, kurs yoğunluğu ve sınav tarihi tek planda değerlendirilir.", checks: ["Deneme sınavı, writing correction ve bireysel geri bildirim aranır", "Kurs bitiminden sonra en az bir hafta tampon bırakılır"] }
  process:
    variant: basic
    steps:
      - label: "Yaş ve program"
        studentQ: "Hangi programa yazılmalıyım?"
        studentA: "Yaş grubunu, hedefini (dil, sınav, kültür) ve yazın kaç haftasını ayırabileceğini konuşuruz. Yaş sınırı yalnızca sınıf için değil, konaklama ve aktivite güvenliği için de önemli."
        parentQ: "Çocuğumuza uygun program hangisi?"
        parentA: "Yaşa göre ayrı kurgulanan programları, refakat ve konaklama kurallarıyla yan yana koyarız."
      - label: "Ülke ve konaklama"
        studentQ: "Hangi ülke, hangi şehir?"
        studentA: "Havalimanını, transfer süresini, konaklama tipini ve ilk yurtdışı deneyimi olup olmadığını düşünürüz. Kısa programda uzun transfer yorucu olabilir."
        parentQ: "Konaklamada neye bakacağız?"
        parentA: "Homestay ya da rezidans seçeneklerini güvenlik, kurallar ve okul denetimi açısından okuruz."
      - label: "Ders ve gezi dengesi"
        studentQ: "Gezi fiyata dahil mi?"
        studentA: "Gezilerin ücrete dahil olup olmadığını ve isteğe bağlı ücretleri sorarız. Haftalık ders saati, sınıf mevcudu ve gezi yoğunluğu aynı tabloda görünür."
        parentQ: "Sosyal program çok yoğun olursa dil hedefi zayıflar mı?"
        parentA: "Evet, bazen. Bu yüzden ders saatleri ile sosyal programın dengesini baştan karşılaştırırız."
      - label: "Hazırlık ve varış"
        studentQ: "Giderken neyi hazırlamalıyım?"
        studentA: "Sigorta, sağlık formları ve ilaç belgeleri başvuru aşamasında hazırlanır; son haftaya kalmaz. Varış ve transfer planı yazılı gelir."
        parentQ: "Orada nasıl haber alacağız?"
        parentA: "Okulun acil iletişim hattını ve veli bilgilendirme ritmini baştan belirleriz."
  costs:
    title: "Yaz okulu teklifinde göreceğin kalemler"
    rows:
      - { label: "Program ücreti", note: "Haftalık ders saati ve süreye göre", value: null, gap: "haftalık ücret aralığı" }
      - { label: "Gezi paketi", note: "Dahil mi, isteğe bağlı mı?", value: null, gap: "gezi kalemleri" }
      - { label: "Konaklama", note: "Homestay, rezidans ya da yurt", value: null, gap: "haftalık konaklama aralığı" }
      - { label: "Transfer ve sigorta", note: "Havalimanı transferi, seyahat sağlık sigortası", value: null, gap: "tutarlar" }
    footnote: "Dahil olan ve olmayan kalemler fatura öncesi yazılı tabloda yan yana gösterilir."
  faqs:
    - yaz/2-hafta-yeterli-mi
    - yaz/cocuk-programi-ile-yetiskin-ayni-mi
    - yaz/tum-geziler-ucrete-dahil-mi
    - yaz/sinav-hazirligi-yazda-olur-mu
    - yaz/bu-program-universite-kredisi-verir-mi
    - yaz/hava-iptali-olursa
    - yaz/yaz-okulu--1
    - yaz/yaz-okulu--2
    - yaz/yaz-okulu--3
    - yaz/yurtdisinda-yaz-okulu-fiyati-neye-gore-degisir
  related:
    - /yaz-okulu/veli-rehberi/
    - /dil-okullari/
    - /lise/
    - /sinavlar/ielts/
---
