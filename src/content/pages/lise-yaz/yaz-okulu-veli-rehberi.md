---
# WP-12: /yaz-okulu/veli-rehberi/ (T07). Mock: yaz-okulu/guvenlik (gen-c/pg_yaz.py page_yaz_guvenlik). CONTENT TYPE CHANGE for the
# user to confirm: the mock topic page (güvenlik) becomes the parent guide. Live sources: /yaz-okulu/guvenlik/ (moved, `tasi`) plus four
# merged pages (`birlestir`): grup-akisi, kalite-standarti, konaklama, transfer. Each merged page keeps its substance in a topic card
# whose `anchor` becomes the element id (needs the `anchor` key on topics.items from WP-04/WP-08).
path: /yaz-okulu/veli-rehberi/
template: T07
title: "Yaz okulu veli rehberi: güvenlik ve sigorta | Campus Global"
description: "Yaz okulu veli rehberi: sigorta, sağlık, ilaç, refakat, konaklama, transfer ve dijital izinler için velilerin tek listede kontrol soruları."
cardText: "Sigorta kapsamı, sağlık, ilaç ve dijital izinler."
h1: "Yaz okulu veli rehberi: güvenlik, korkutmadan ve tek tek."
lead: "Sigorta, sağlık, ilaç, refakat ve dijital izinler tek listede. Veli olarak sormanız gereken soruları baştan yazdık; yaz kısa sürdüğü için ilk gün her şey yerinde olsun."
pill: "Yaz okulu · Veliler için"
line: yaz
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Yaz okulu", "/yaz-okulu/"]
  - ["Veli rehberi", "/yaz-okulu/veli-rehberi/"]
priority: P1
phase: "1"
legacyPaths:
  - /yaz-okulu/guvenlik/
mergedFrom:
  - path: /yaz-okulu/grup-akisi/
    anchor: grup-akisi
  - path: /yaz-okulu/kalite-standarti/
    anchor: kalite-standarti
  - path: /yaz-okulu/konaklama/
    anchor: konaklama
  - path: /yaz-okulu/transfer/
    anchor: transfer
updatedDate: 2026-11-04
noindex: false
headTerm: "yaz okulu veli rehberi"
sections:
  heads:
    facts: { title: "Güvenlik, bir duvardan fazlası", lead: "Sadece kampüs güvenliği değil: sigorta, sağlık iletişimi, refakat, konaklama ve dijital izinler bir paket." }
    chooser: { title: "Önce hangisini netleştirelim?", lead: "Birine dokun; ne sormanız gerektiğini kısaca yazalım." }
    topics: { title: "Velinin bilmesi gerekenler", lead: "Güvenlik notlarımızdan derlediğimiz kontrol başlıkları: sigortadan transfere, tek sayfada." }
    process: { title: "Güvenlik için dört kontrol", lead: "Yaz kısa sürdüğü için ilk gün aksayan bir ayrıntı tüm deneyimi etkileyebilir. Soruları sohbet gibi dizdik." }
    costs: { title: "Güvenlik kalemleri neyi kapsar?", lead: "Limitleri ve kapsamı teklifte, okunabilir bir tabloyla veriyoruz." }
    faq: { title: "Aileler sordu", lead: "Ailelerin en sık sorduğu altı soru." }
    related: { title: "Buradan nereye?", lead: "Yaz okulunun geri kalanı ve uzun dönem için veli rehberleri." }
    lead: { title: "Sorularınızı yanıtlayalım", lead: "Poliçe, sağlık ve izin sorularınızı danışmanınıza yazılı iletebilirsiniz. Formu gönderdiğinizde danışmanımız sizinle iletişime geçer." }
  hero:
    railTitle: "Aileler anlatıyor"
    micro: "Kendi sorularınızı ayrı bir sekmede de bulabilirsiniz."
    trust:
      - { icon: shield-check, text: "Poliçe dili, limitler ve istisnalar tek tek okunur" }
  stories: [veli, yaz_gb]
  facts:
    - { value: "6", label: "poliçe kalemi ayrı okunur: iptal, bagaj, üçüncü şahıs, ferdi kaza, ayakta tedavi, hastane limiti" }
    - { value: "9", label: "kontrol başlığı: sigortadan transfere, tek listede" }
    - { value: "1", label: "yazılı okul prosedürü ve açık bir iletişim hattı" }
    - { value: "", label: "program bazında yazılı verilir", gap: "okul acil hattı" }
  chooser:
    qid: guvch
    question: "Aklınıza en çok ne takılıyor?"
    options:
      - icon: umbrella
        name: "Sigorta kapsamı"
        hint: "“Sigorta dahil” yazıyor, ne demek?"
        detail: "“Sigorta dahil” ifadesi yeterli değil. Poliçe dili, limitler ve istisnalar okunmalı. Spor, yüzme, kayak ya da su aktivitesi varsa poliçenin bunları kapsayıp kapsamadığı ayrıca kontrol edilir."
      - icon: heart-pulse
        name: "Sağlık ve ilaç"
        hint: "Reçeteli ilaç, alerji, özel beslenme"
        detail: "Reçeteli ilaçlar okul hemşiresi prosedürüne uymalı. Orijinal kutu, reçete kopyası ve İngilizce açıklama gerekebilir; bu yüzden son hafta değil, başvuru aşamasında hazırlanır."
      - icon: smartphone
        name: "Dijital güvenlik"
        hint: "Telefon, konum, fotoğraf izni"
        detail: "Wi-Fi, cihaz kuralları ve sosyal medya paylaşımı genç gruplarda sınırlanabilir. Fotoğraf ve video izni, veri saklama politikası velinin bilmesi gereken başlıklardır."
      - icon: plane
        name: "Transfer ve varış"
        hint: "İlk gün kim karşılıyor?"
        detail: "Havalimanında karşılama noktası, gecikme iletişimi ve yurt teslimi yazılı netleşmeli. Çocuk yolcu (UM) hizmetinde havayolu ile okulun teslim protokolü uyumlu olmalı."
  topics:
    title: "Velinin bilmesi gerekenler"
    items:
      - { icon: umbrella, title: "Sigorta kapsamı", body: "Seyahat iptali, bagaj, üçüncü şahıs sorumluluğu, ferdi kaza, ayakta tedavi ve hastane limitleri ayrı kalemlerdir.", checks: ["Etkinlik programındaki her aktivite poliçede olmayabilir"] }
      - { icon: heart-pulse, title: "Sağlık ve ilaç", body: "Reçeteli ilaçlar okul hemşiresi prosedürüne uymalı; belgeler önceden hazır olmalı.", checks: ["Orijinal kutu, reçete kopyası, İngilizce açıklama"] }
      - { icon: utensils, title: "Alerji ve beslenme", body: "Alerji ve özel beslenme bilgisi hem okulla hem konaklama sağlayıcıyla paylaşılır.", checks: ["Aile yanında yemek hassasiyeti, yurtta yemekhane seçenekleri ayrıca sorulur"] }
      - { icon: smartphone, title: "Dijital izinler", body: "Wi-Fi, cihaz, konum paylaşımı ve acil durumda kime ulaşılacağı netleşmeli.", checks: ["Küçük yaş gruplarında mahremiyet de güvenlik kadar önemli"] }
      - { icon: camera, title: "Fotoğraf ve video izni", body: "Öğrencinin fotoğrafının okul, acente ya da grup hesaplarında kullanılması için veli izin formu gerekir." }
      - { id: grup-akisi, icon: users, title: "Refakat ve grup akışı", body: "Okul öğretmeni, yerel operatör, kampüs ekibi ve veli arasında yetki net olmalı. Günlük yoklama, akşam dönüş kontrolü ve acil durumda okul ile veli arasında köprü refakatçinin görevidir.", checks: ["Kaç öğrenciye kaç yetişkin düştüğü yazılı teyit edilir", "Veliye günlük net bilgilendirme, acil durumda tek numara"] }
      - { id: kalite-standarti, icon: badge-check, title: "Kalite ve sözleşme", body: "Akreditasyon önemli bir sinyal ama günlük deneyimi garanti etmez. Sınıf mevcudu, öğretmen niteliği, geri bildirim sistemi ve destek hattı da bakılacak başlıklardır.", checks: ["Gizli ücret, depozito iadesi ve iptal maddeleri tek tabloda okunur", "Şikâyet için somut bir iletişim kanalı bulunmalı"] }
      - { id: konaklama, icon: bed-double, title: "Konaklama", body: "Yurt, rezidans ya da aile yanı; her birinin dönüş saati, yemek, oda arkadaşı ve sosyal ortam politikası farklıdır. Okula uzaklık kısa programda yorgunluk yaratır.", checks: ["“Konaklama dahil” yetmez: oda tipi ve yemek düzeni faturada görünmeli", "Gece dışarı çıkış kuralları yazılı olmalı"] }
      - { id: transfer, icon: plane, title: "Transfer ve varış", body: "Karşılama noktası, gecikme iletişimi, yurt teslimi ve veliye varış bildirimi aynı akışın parçasıdır. Çocuk yolcu (UM) hizmetinde havayolu ile okulun teslim protokolü uyumlu olmalı.", checks: ["24 saat acil hattı ve gecikme planı sorulur", "Transferin ücrete dahil olup olmadığı fatura öncesi kontrol edilir"] }
  process:
    variant: basic
    steps:
      - label: "Poliçeyi okumak"
        studentQ: "Okulun sigortası yetiyor mu?"
        studentA: "Faydalı olabilir ama tek başına yeterli sayılmamalı. Limitleri, muafiyetleri, diş tedavisini, özel hastaneyi, spor kazasını ve bagajı ayrıca okuruz."
        parentQ: "Sigortada neye bakmalıyız?"
        parentA: "İptal, bagaj, üçüncü şahıs, ferdi kaza, ayakta tedavi ve hastane limitlerini ayrı ayrı. “Dahil” yazması yetmiyor."
      - label: "Sağlık formları"
        studentQ: "İlaç kullanıyorum, ne yapmalıyım?"
        studentA: "Reçeteyi, orijinal kutuyu ve İngilizce açıklamayı başvuru aşamasında hazırlarız. Alerji ve acil temas bilgisi yazılı iletilir."
        parentQ: "Alerji ve kronik hastalığı nasıl bildireceğiz?"
        parentA: "Alerji, kronik hastalık, düzenli ilaç ve acil temas bilgisini yazılı bildiririz; okulun ilaç saklama yöntemini önceden sorarız."
      - label: "Refakat ve iletişim"
        studentQ: "Orada kime ulaşacağım?"
        studentA: "Acil durumda kime ulaşacağını başlangıçta belirleriz. Telefon ve konum paylaşımı kuralları okulun prosedürüne göre."
        parentQ: "Çocuğumuza nasıl ulaşacağız?"
        parentA: "Okulun iletişim hattını, veli bilgilendirme ritmini ve telefon kurallarını baştan yazılı alırız."
      - label: "İzinler"
        studentQ: "Fotoğraflarım paylaşılacak mı?"
        studentA: "Okul, acente ya da grup hesaplarında kullanım için veli izin formu gerekir; izin vermeden paylaşılmaz."
        parentQ: "Fotoğraf izni zorunlu mu, veri nasıl saklanıyor?"
        parentA: "Fotoğraf izni, kişisel veri ve yayın politikasını ayrı ayrı soruyoruz. İsterseniz izin vermeyebilirsiniz."
  costs:
    icon: umbrella
    title: "Poliçe ve prosedür özeti"
    rows:
      - { label: "Seyahat sağlık sigortası", note: "Ayakta tedavi ve hastane limitleri ayrı", value: null, gap: "limitler ve istisnalar" }
      - { label: "Ferdi kaza", note: "Spor ve su aktiviteleri dahil mi?", value: null, gap: "kapsam" }
      - { label: "İptal ve bagaj", note: "Poliçe dilindeki koşullar", value: null, gap: "limitler" }
      - { label: "Okul acil iletişim hattı", note: "Program bazında yazılı", value: null, gap: "telefon ve prosedür" }
    footnote: "Poliçenin istisnalarını satın almadan önce okuyabilmeniz için yazılı paylaşırız."
  faqs:
    - yaz/okul-sigortasi-yeterli-mi
    - yaz/alerji-formlari
    - yaz/sosyal-medya-fotografi
    - yaz/veli-refakati
    - yaz/iptal-politikasi
    - yaz/transfer-ucrete-dahil-mi
    - yaz/veli-nasil-bilgilendirilir
    - yaz/rehber-ogrenci-orani
  related:
    - /yaz-okulu/
    - /yaz-okulu/ingiltere/
    - { path: /rehber/cocugumu-yurtdisinda-okutmak/, text: "Yaz okulundan sonra uzun dönem: lise ve üniversite için veli rehberi." }
    - { path: /rehber/almanya-veli-rehberi/, text: "Almanya’da üniversite düşünen aileler için ayrı rehber." }
---
