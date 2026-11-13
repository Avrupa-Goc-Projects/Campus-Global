---
# WP-12: /lise/kanada/ (T04). No mock page: built from the mock lise/abd skeleton with the live copy of /lise/kanada/.
path: /lise/kanada/
template: T04
title: "Kanada’da lise: district, private, homestay | Campus Global"
description: "Kanada’da lise: eyalet seçimi, public district ya da private school, ESL desteği, homestay ve study permit süreci. Planı ailece birlikte yazalım."
h1: "Kanada’da lise: Kredi yapısı eyaletten eyalete değişir."
lead: "Kredi yapısı ve mezuniyet koşulları eyaletten eyalete değişir. Transkriptine, İngilizce seviyene ve ailenin beklentisine göre gerçekçi bir yol haritası çıkaralım."
pill: "Yurtdışında lise · Ülke rehberi"
line: lise
country: kanada
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Yurtdışında lise", "/lise/"]
  - ["Kanada", "/lise/kanada/"]
priority: P2
phase: "1"
updatedDate: 2026-11-10
noindex: false
headTerm: "kanada lise"
sections:
  heads:
    facts: { title: "Kanada’da lise, kısaca" }
    chooser: { title: "Hangi okul modeli?", lead: "Model, öğrencinin hedefine, İngilizce seviyesine ve ailenin bütçe beklentisine göre seçilir. Birine dokun." }
    topics: { title: "Kanada lise sisteminde bakılanlar", lead: "Okul seçerken aile olarak konuştuğumuz başlıklar." }
    process: { title: "Kanada’da lise okumak için gerekenler, adım adım", lead: "Dört adımda ne olacağını, hem öğrencinin hem ailenin sorularıyla anlatalım." }
    costs: { title: "Kanada lise bütçesi", lead: "Eyalete, okul modeline ve konaklamaya göre değişir. Rakamları teklifte yazılı olarak veriyoruz." }
    faq: { title: "Kanada lise hakkında sorulanlar", lead: "En sık gelen sorular, kısa cevaplarıyla." }
    related: { title: "Kanada’yı başka açılardan da bak", lead: "Lise sayfalarının geri kalanı ve komşu programlar." }
    lead: { title: "Kanada lise planını şimdi kuralım", lead: "Transkript, İngilizce seviyesi, hedef alan ve ailenin beklentisini ele alıp bir yol haritası çıkaralım." }
  hero:
    railTitle: "Aileler anlatıyor"
    trust:
      - { icon: users, text: "Aile kararı, veli sorularına ayrı sekme" }
  stories: [veli]
  facts:
    - { value: "Eyalet", label: "kredi sayısı, zorunlu dersler ve takvim eyalete göre değişir" }
    - { value: "2", label: "model: public district okulu ve private school" }
    - { value: "ESL", label: "akademik İngilizceye uyum desteği, mezuniyet kredisine etkisi baştan sorulur" }
    - { value: "", label: "eyalete ve okul modeline göre, teklifte yazılı", gap: "yıllık okul ücreti" }
  chooser:
    qid: calise
    question: "Hangi okul modelini düşünüyorsunuz?"
    options:
      - icon: school
        name: "Public district"
        hint: "Yerel öğrencilerle aynı sınıfta, bölge okulunda"
        detail: "Belirli bir okul bölgesine bağlı devlet okullarında eğitim imkânı sunar. Çoğu zaman erişilebilir ücret yapısı nedeniyle tercih edilir; okul yerleştirmesi, kontenjan ve ders seçenekleri district politikasına bağlıdır."
      - icon: building-2
        name: "Private school"
        hint: "Küçük sınıf, yoğun akademik takip"
        detail: "Daha küçük sınıf mevcudu, yoğun akademik takip, üniversite danışmanlığı ya da özel program seçenekleri sunabilir."
        link: { label: "Yatılı lise rehberine bak", path: /lise/yatili-okullar/ }
      - icon: home
        name: "Homestay"
        hint: "Aile yanı konaklama"
        detail: "Yerel kültüre ve günlük İngilizce kullanımına uyumu destekleyebilir. Ev-okul mesafesi, ulaşım, ev kuralları, denetim sistemi ve acil iletişim önceden netleştirilir."
  topics:
    title: "Kanada lise sisteminde bakılanlar"
    items:
      - { icon: map, title: "Eyalet ve kredi sistemi", body: "Mezuniyet için gereken kredi sayısı, zorunlu dersler ve diploma koşulları eyalete göre değişir. Eyalet yalnızca iklim ya da şehir tercihiyle seçilmez.", checks: ["Başvuru öncesi mevcut transkript analiz edilir"] }
      - { icon: school, title: "Public district ya da private", body: "Public districtte öğrenci çoğu zaman bir okul bölgesine kabul edilir; yerleştirme kontenjana göre yapılabilir. Private okulda akademik takip ve üniversite danışmanlığı beklentisi ayrıca sorulur." }
      - { icon: languages, title: "ESL ve akademik destek", body: "ESL, zayıf olunduğu anlamına gelmez; doğru planlandığında ders başarısını ve sınıf katılımını destekler.", checks: ["ESL’nin mezuniyet kredisine ve başvuru zamanlamasına etkisi baştan sorulur"] }
      - { icon: file-check, title: "Kredi transferi ve sınıf seviyesi", body: "Önceki derslerin tanınması ve kalan zorunlu dersler okul tarafından değerlendirilir. 11. ya da 12. sınıfta geçişte bu analiz daha da kritiktir.", checks: ["Eksik kredi planı üniversite başvurusunu geciktirebilir"] }
      - { icon: home, title: "Homestay ve güvenlik", body: "Ev-okul mesafesi, ulaşım, yemek düzeni, ev kuralları, aile profili ve denetim sistemi önceden belirlenir.", checks: ["Okul ya da district tarafından organize edilen aileler belirli kontrollerden geçebilir"] }
      - { icon: plane, title: "Study permit", body: "Kabul mektubu, mali belgeler ve güncel resmî gereklilikler önemlidir. Karar resmî makamlara aittir.", checks: ["Sonucun garanti edilemeyeceği aileyle açıkça konuşulur"] }
  process:
    variant: basic
    steps:
      - label: "Profil ve eyalet"
        studentQ: "Hangi eyalet bana uygun?"
        studentA: "Bütçeni, okul kontenjanını, ESL ihtiyacını ve hedef üniversite bölgeni aynı anda değerlendiririz. Ontario ve British Columbia gibi eyaletler aynı öğrenci için aynı sonucu vermeyebilir."
        parentQ: "Hangi eyalet ve şehir çocuğumuza uygun?"
        parentA: "Büyük şehirler daha fazla sosyal imkân sunarken küçük şehirler uyumu kolaylaştırabilir. Seçeneklerin yazılı karşılaştırmasını veririz."
      - label: "Okul ve kredi planı"
        studentQ: "11. sınıfta mı 12. sınıfta mı geçmeliyim?"
        studentA: "Transkriptini analiz eder, kredi transferini ve kalan zorunlu dersleri okulla konuşup kesinleştiririz. Erken analiz zaman baskısını azaltır."
        parentQ: "Public district mi private mı?"
        parentA: "Kontenjan, ders seçenekleri, ulaşım mesafesi ve uluslararası öğrenci destek ekibini yan yana koyarız."
      - label: "Başvuru ve konaklama"
        studentQ: "Başvuruda neler isteniyor?"
        studentA: "Okula göre transkript, İngilizce seviyesi ve referanslar. Homestay seçeneklerini ev kuralları ve ulaşım açısından karşılaştırırız."
        parentQ: "Homestay güvenli mi, nasıl denetleniyor?"
        parentA: "Aile profili, denetim sistemi ve acil iletişim prosedürünü başvuru öncesinde yazılı hale getiririz."
      - label: "Study permit ve uyum"
        studentQ: "Study permit için ne hazırlayacağım?"
        studentA: "Kabul mektubu, mali belgeler ve güncel resmî gereklilikler için takvim çıkarırız. İlk dönem ESL ve uyum desteğini sorarız."
        parentQ: "Vize çıkacak mı?"
        parentA: "Karar resmî makamlarındır; sonucu garanti edemeyiz. Doğru evrak hazırlığı ve zaman yönetimiyle yanınızdayız."
  costs:
    title: "Kanada lise planındaki kalemler"
    rows:
      - { label: "Okul ücreti", note: "Public district ya da private school", value: null, gap: "yıllık ücret aralığı" }
      - { label: "Homestay ya da yatılı konaklama", note: "Eyalete ve modele göre", value: null, gap: "yıllık konaklama aralığı" }
      - { label: "Başvuru ve depozito", note: "Okulun iade politikasıyla", value: null, gap: "tutar ve koşullar" }
      - { label: "Study permit, sigorta ve uçuş", note: "Resmî ücretler dahil", value: null, gap: "tutarlar" }
    footnote: "Sözleşme, iptal ve erteleme koşullarını imzadan önce yazılı isteyin."
  faqs:
    - lise/kanada-da-hangi-eyalet-lise-icin-daha-uygun
    - lise/kanada-lisesine-11-sinifta-mi-12-sinifta-mi-gecmek-daha-dogru
    - lise/homestay-guvenli-midir
    - lise/kanadada-esl-destegi-almak-dezavantaj-mi
    - lise/study-permit-sureci-garanti-edilebilir-mi
    - lise/lise-kanada--2
  related:
    - /lise/
    - /lise/amerika/
    - /rehber/yurtdisi-lise-secimi/
    - /yaz-okulu/kanada/
---
