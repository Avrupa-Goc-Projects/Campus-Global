---
# WP-10: /universite/hollanda/ (row 50, T07, L+). Seeds: live /universite/hollanda/ + /universite/hollanda-uni-turleri/ (birlestir).
# The merged page lands in the topic card with id `uni-turleri` (mergedFrom anchor; needs topics.items[].id support in TopicCards).
path: /universite/hollanda/
template: T07
title: "Hollanda üniversite başvurusu: Studielink | Campus Global"
description: "Hollanda’da üniversite: research university ve UAS farkı, Studielink, numerus fixus ve konaklama zamanlaması. Planı birlikte yazalım, kabul garantisi yok."
cardTitle: "Hollanda’da üniversite"
cardText: "Başka bir Avrupa rotası: Studielink ve program türleri."
h1: "Hollanda üniversite başvurusu: doğru kurum türü, işin yarısı."
lead: "Research university mi, UAS mi? Studielink takvimini kaçırmadan, kontenjanlı programlara yedek plan koyarak ve konaklamayı erkenden düşünerek ilerleyelim."
pill: "Üniversite · Ülke rehberi"
line: uni
country: hollanda
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Üniversite", "/universite/"]
  - ["Hollanda", "/universite/hollanda/"]
priority: P2
phase: "1"
headTerm: "hollanda üniversiteleri"
supportingTerms: ["hollanda üniversite başvurusu"]
legacyPaths:
  - /universite/hollanda/
  - /universite/hollanda-uni-turleri/
mergedFrom:
  - { path: /universite/hollanda-uni-turleri/, anchor: uni-turleri }
updatedDate: 2026-11-12
sections:
  heads:
    facts: { title: "Hollanda’da lisans, kısaca" }
    chooser: { title: "Hangi kurum türüne yakınsın?", lead: "Aynı bölüm adı iki kurum türünde çok farklı bir deneyim olabilir. Birine dokun, ne anlama geldiğini görelim." }
    topics: { title: "Hollanda’ya özel olanlar", lead: "Kurum türü, Studielink, kontenjan ve konaklama: planı belirleyen başlıklar." }
    process: { title: "Hollanda için adım adım", lead: "Hollanda üniversite başvurusu: başvurudan kabule kadar dört durak var; her durakta en çok sorduğun soru burada." }
    costs: { title: "Hollanda bütçesi, kalem kalem", lead: "Toplam maliyet yalnızca harçtan oluşmaz. Tabloyu şu başlıklarla kuruyoruz." }
    faq: { title: "Hollanda hakkında sorulanlar", lead: "Hollanda başvurusunda en çok sorulanlar." }
    related: { title: "Hollanda’yı başka açılardan da bak", lead: "Başka Avrupa rotaları ve lisans sonrası." }
    lead: { title: "Hollanda için planını yazalım", lead: "Hedef bölümünü, öğrenme tarzını, dil seviyeni ve bütçeni değerlendirip kısa listeyi çıkaralım." }
  hero:
    railTitle: "Hollanda’ya gidenlerin hikâyeleri"
    trust:
      - { icon: bike, text: "Kurum türü, kontenjan ve konaklama tek takvimde" }
  stories: [nl_lisans, de_lisans, veli]
  facts:
    - { value: "2", label: "kurum türü: research university ve uygulamalı bilimler (UAS)" }
    - { value: "Studielink", label: "çoğu başvurunun ilk adımı; okul portalında ek belge olabilir" }
    - { value: "NF", label: "numerus fixus: kontenjanlı programlarda son tarih daha erken kapanabilir" }
    - { value: "Erken", label: "konaklamaya kabulden hemen sonra başlamak gerekir" }
  chooser:
    qid: nlch
    question: "Nasıl bir eğitim arıyorsun?"
    options:
      - icon: microscope
        name: "Research university"
        hint: "Teorik, akademik ve araştırma odaklı"
        detail: "Literatür okuma, analiz, akademik yazım ve yöntem dersleri ağırlıktadır. Yüksek lisans ya da doktora hedefleyenler için güçlü bir zemin sunabilir."
      - icon: wrench
        name: "UAS"
        hint: "Proje, staj ve sektör bağlantısı ağırlıklı"
        detail: "UAS daha düşük seviye değil, farklı bir pedagoji. Vaka, proje ve staj öne çıkar; mezuniyet sonrası doğrudan iş piyasasına yönelmek isteyenler için uygun olabilir."
      - icon: lock
        name: "Numerus fixus"
        hint: "Psikoloji, tıp ya da işletme gibi kontenjanlı alan"
        detail: "Kontenjanı sınırlı programlarda ek seçim süreci olur ve son tarihler daha erken kapanabilir. Tek bir seçeneğe bağlı kalmamak için alternatif program ve şehirler paralel planlanır."
  topics:
    title: "Hollanda’ya özel olanlar"
    items:
      - id: uni-turleri
        icon: landmark
        title: "Research university ve UAS"
        body: "Aynı bölüm adı iki kurum türünde farklı yaşanır: biri daha analitik ve teorik, diğeri daha vaka, proje ve staj ağırlıklı. Seçim okul sıralamasıyla değil, öğrenme stilin ve kariyer hedefinle yapılır."
        checks: ["UAS mezunlarında master geçişinde pre-master ya da bridging şartı gündeme gelebilir", "Hedef master şartlarını lisansa başlamadan oku"]
      - { icon: file-text, title: "Studielink ve okul portalı", body: "Başvurular çoğunlukla Studielink üzerinden başlar; birçok program ek belgeyi okul portalında ister. Motivasyon mektubu, CV, portföy, sınav ya da mülakat bölüme göre değişir.", checks: ["Yalnızca Studielink kaydı çoğu zaman yetmez"] }
      - { icon: lock, title: "Numerus fixus", body: "Kontenjanlı programlarda seçim prosedürü ve son tarih diğerlerinden önce kapanabilir. Tek programa bağlanmak risk yaratır.", checks: ["Alternatif program ve şehirleri paralel planla"] }
      - { icon: home, title: "Konaklama ve şehir", body: "Amsterdam, Rotterdam, Utrecht, Eindhoven ya da Groningen gibi şehirlerde konaklama baskısı farklıdır. Kabul sonrası geç kalmak ciddi sorun yaratabilir.", checks: ["Kira, depozito, ulaşım, sağlık sigortası ve ilk ay giderlerini ayrı kalemlere yaz"] }
      - { icon: languages, title: "Dil ve program seçimi", body: "Birçok alanda İngilizce lisans var; kontenjan ve dil eşiği program bazında kontrol edilir. Bölüm adı tek başına yetmez, müfredat, staj ve akademik seviye de okunur." }
  process:
    variant: basic
    steps:
      - label: "Kurum türü ve liste"
        studentQ: "Research university mi UAS mi seçmeliyim?"
        studentA: "Hedef bölümünü, öğrenme stilini, staj beklentini ve mezuniyet sonrası planını tek sayfada yazarız. İki kurum türünden gerekçeli bir kısa liste çıkar; kabul sözü vermeyiz."
        parentQ: "Hangi tür kuruma güvenebiliriz?"
        parentA: "İki türün farkını örneklerle anlatır, çocuğunuzun hedefiyle eşleştirir ve gerekçesini yazılı veririz."
      - label: "Başvuru ve belgeler"
        studentQ: "Studielink yeterli mi?"
        studentA: "Çoğu başvuru Studielink ile başlar; okul portalındaki ek belgeleri, motivasyon mektubunu, portföyü ve sınavları programa göre takvime koyarız."
        parentQ: "Belgeleri kim takip edecek?"
        parentA: "Okul bazında bir kontrol listesi kurarız. Hangi belge, hangi portalda, hangi tarihte gerekiyor, baştan görürsünüz."
      - label: "Kontenjan ve alternatif"
        studentQ: "Numerus fixus programa girmezsem ne olacak?"
        studentA: "Kontenjanlı program için erken son tarihleri izler, yanına alternatif program ve şehirler ekleriz. Tek seçeneğe bağlı kalmazsın."
        parentQ: "Yedek plan şart mı?"
        parentA: "Kontenjanlı alanlarda şart gibi düşünmenizi öneririz. Yedek planı sizinle, gerekçeleriyle yazarız."
      - label: "Konaklama ve vize"
        studentQ: "Kabul gelince oda nasıl bulacağım?"
        studentA: "Konaklama araştırmasını kabulden hemen sonra başlatırız. Oturum ve vize adımlarını resmî kaynaklardan teyit edip belge listesini çıkarırız."
        parentQ: "Güvenli konaklama nasıl bulunur?"
        parentA: "Resmî sağlayıcıları ve üniversite önerilerini karşılaştırır, sözleşmenin kritik maddelerini sizinle okuruz."
  costs:
    title: "Hollanda planındaki kalemler"
    rows:
      - { label: "Harç", note: "Kurum türüne, programa ve statüne göre", value: null, gap: "yıllık harç aralığı" }
      - { label: "Konaklama", note: "Şehre göre, büyük şehirlerde yüksek", value: null, gap: "aylık kira aralığı" }
      - { label: "Sağlık sigortası ve ulaşım", note: "Bisiklet dahil", value: null, gap: "aylık tutar" }
      - { label: "Depozito ve ilk ay", note: "Yerleşim giderleri", value: null, gap: "tutarlar" }
      - { label: "Oturum, vize ve uçuş", note: "Resmî kaynaktan teyit edilir", value: null, gap: "tutarlar" }
    footnote: "Rakamları kurumların ve resmî kurumların güncel duyurusundan teyit ediyoruz."
  faqs:
    - uni/studielink-tek-basina-yeterli-mi
    - uni/uas-daha-dusuk-seviye-mi-universite-hollanda-uni-turleri
    - uni/numerus-fixus-nedir
    - uni/hollandada-ingilizce-lisans-var-mi
    - uni/konaklama-ne-zaman-aranmali
    - uni/uastan-mastera-gecilir-mi
    - uni/hollanda-universite-okumak-icin-gerekenler
    - uni/hollanda-lisans-egitimi-nasil-isler
  related:
    - /universite/almanya/
    - /yuksek-lisans/hollanda/
    - /universite/hollanda/vrije-universiteit-amsterdam/
    - /araclar/uygunluk-kontrolu/
---
