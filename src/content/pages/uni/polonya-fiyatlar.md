---
# R036 /universite/polonya/fiyatlar/ (T06 price, P0, W3, new-cond). Batch Polonya-universite-1. Also owns Polonya yaşam maliyeti.
path: /universite/polonya/fiyatlar/
template: T06
register: R036
title: "Polonya üniversite fiyatları 2026: harç | Campus Global"
description: "Polonya üniversite fiyatları: harçlar ve aylık yaşam gideri, yurt, kira, tıp ve diş hekimliği ücretleri. Resmî kaynaklı tutarlarla bütçe rehberi."
cardTitle: "Polonya fiyatları"
cardText: "Harç, yurt, kira ve aylık yaşam gideri."
h1: "Polonya üniversite fiyatları 2026: Ücreti her üniversite kendi belirler."
lead: "Polonya’da tek bir ulusal harç yoktur; ücreti her üniversite belirler. Aylık yaşam gideri ise Study in Poland’a göre 1.500 PLN’den başlayabilir."
pill: "Bütçe · Polonya"
line: uni
country: polonya
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Üniversite", "/universite/"]
  - ["Polonya", "/universite/polonya/"]
  - ["Fiyatlar", "/universite/polonya/fiyatlar/"]
priority: P0
phase: "2"
headTerm: "polonya üniversite fiyatları"
supportingTerms: ["polonya eğitim ve yaşam giderleri", "polonya üniversite harçları", "polonya yaşam maliyeti", "polonya ucuz mu"]
ymyl: true
reviewBy: 2027-02-01
updatedDate: 2026-11-10
publishedDate: 2026-11-04
dataGaps: [line-confirmation, price-matrix]
sources:
  - { name: "Study in Poland, öğrenim ücretleri (Tuition fees)", url: "https://study.gov.pl/tuition-fees", accessed: 2026-11-04 }
  - { name: "Study in Poland, yaşam maliyeti (Cost of living in Poland)", url: "https://study.gov.pl/cost-living-poland", accessed: 2026-11-04 }
  - { name: "Study in Poland, öğrenci konaklaması (Accommodation)", url: "https://study.gov.pl/accommodation", accessed: 2026-11-04 }
  - { name: "Study in Poland, sağlık sigortası (Health insurance)", url: "https://study.gov.pl/health-insurance", accessed: 2026-11-04 }
  - { name: "Study in Poland, burslar (Scholarships)", url: "https://study.gov.pl/scholarships", accessed: 2026-11-04 }
  - { name: "Varşova Tıp Üniversitesi (WUM), 2026/27 öğrenim ücreti tablosu (rektör emri 58/2026, ek)", url: "https://ed.wum.edu.pl/sites/ed.wum.edu.pl/files/2026-03/order_58_2026_of_the_muw_rector_tuition_fee.pdf", accessed: 2026-11-04 }
  - { name: "Lodz Tıp Üniversitesi, 6 yıllık MD öğrenim ücretleri", url: "https://studymed.umed.pl/admission/6-year-md-medicine/tuition-other-fees/", accessed: 2026-11-04 }
  - { name: "Lodz Tıp Üniversitesi, PREMED hazırlık kursu ücreti", url: "https://studymed.umed.pl/admission/premed/tuition/", accessed: 2026-11-04 }
  - { name: "Wroclaw Tıp Üniversitesi, İngilizce bölüm öğrenim ücreti", url: "https://admission.umw.edu.pl/tuition-fee", accessed: 2026-11-04 }
sections:
  heads:
    facts: { title: "Polonya bütçesi, kısaca" }
    costs: { title: "Polonya bütçesi: kalemler ayrı ayrı", lead: "Rakamlar resmî kaynaklardan; doğrulanmamış kalemlere tutar yazmıyoruz." }
    topics: { title: "Bütçeyi değiştirenler", lead: "Program, şehir ve konaklama türü toplam gideri en çok etkileyen üç başlıktır." }
    faq: { title: "Polonya fiyatları hakkında sorulanlar", lead: "Harç, yaşam gideri ve yurt üzerine kısa cevaplar." }
    related: { title: "Bütçe planına devam et", lead: "Ülke sayfası, vize, burslar ve bütçe aracı." }
    lead: { title: "Bütçeni birlikte çıkaralım", lead: "Hedef programını ve şehrini paylaş; resmî kaynaklı bir bütçe tablosunu sana özel kuralım." }
  facts:
    - { value: "Ulusal ücret yok", label: "ücreti her üniversite programa göre belirler" }
    - { value: "1.500 PLN’den", label: "aylık öğrenci yaşam gideri başlangıç düzeyi (yaklaşık 330 EUR)" }
    - { value: "500-1.200 PLN", label: "üniversite yurdunun aylık yaklaşık aralığı" }
  costs:
    title: "Kalem kalem Polonya bütçesi"
    icon: wallet
    rows:
      - { label: "Öğrenim ücreti (genel programlar)", note: "Programa, kuruma ve eğitim diline göre; ulusal sabit ücret yok", value: null, gap: "üniversitenin resmî ücret sayfası", kind: price }
      - { label: "Tıp, Varşova Tıp Üniversitesi", note: "2026/27, yıllık, 6 yıl", value: "18.800 EUR", kind: price }
      - { label: "Tıp, Lodz Tıp Üniversitesi", note: "Ekim 2026 başlangıçlı; 1. yıl 15.100 EUR, 2-6. yıllar yıllık 14.900 EUR", value: "15.100 EUR (1. yıl)", kind: price }
      - { label: "Tıp, Wroclaw Tıp Üniversitesi", note: "2026/27, yıllık", value: "67.900 PLN", kind: price }
      - { label: "Diş hekimliği, Varşova Tıp Üniversitesi", note: "2026/27, yıllık, 5 yıl", value: "20.900 EUR", kind: price }
      - { label: "Diş hekimliği, Lodz Tıp Üniversitesi", note: "Ekim 2026 başlangıçlı; 1. yıl 16.800 EUR, 2-5. yıllar yıllık 16.600 EUR", value: "16.800 EUR (1. yıl)", kind: price }
      - { label: "Diş hekimliği, Wroclaw Tıp Üniversitesi", note: "2026/27, yıllık", value: "78.700 PLN", kind: price }
      - { label: "Hazırlık kursu (PREMED), Lodz", note: "2026/27, kurs ücreti", value: "7.400 EUR", kind: price }
      - { label: "Aylık yaşam gideri", note: "Study in Poland: 1.500 PLN’den başlayabilir; büyük şehirlerde daha yüksek", value: "1.500 PLN’den", kind: price }
      - { label: "Üniversite yurdu (aylık)", note: "Üniversiteye, şehre ve oda tipine göre", value: "500-1.200 PLN", kind: price }
      - { label: "Paylaşımlı dairede oda (aylık)", note: "Şehre ve semte göre", value: "1.000-2.000 PLN", kind: price }
      - { label: "Bağımsız daire (aylık)", note: "Şehre ve semte göre", value: "2.500-4.000 PLN ve üzeri", kind: price }
      - { label: "Sağlık sigortası", note: "Gönüllü NFZ sigortası ya da özel sigorta; tutar kuruma göre", value: null, gap: "NFZ ya da sigortacı fiyatı", kind: price }
      - { label: "Vize ücreti ve belge giderleri", note: "Konsolosluk ve tercüme giderleri", value: null, gap: "konsolosluk resmî tutarı", kind: price }
    footnote: "Tutarlar üniversitelerin ve Study in Poland’ın sayfalarındandır (Kasım 2026 itibarıyla). Ücretler yıllık güncellenebilir; başvurudan önce resmî sayfadan teyit edin. Campus Global hizmet bedelleri bu tabloda yer almaz."
  topics:
    title: "Bütçeyi değiştirenler"
    items:
      - { icon: graduation-cap, title: "Program ve üniversite", body: "Tıp ve diş hekimliğinde yıllık ücret yüksektir ve üniversiteye göre avro ya da zloti ile ilan edilir. Diğer programlarda ücret kuruma, alana ve eğitim diline göre değişir.", checks: ["Ücreti her zaman programın kendi sayfasından oku"] }
      - { icon: map-pin, title: "Şehir", body: "Study in Poland, Varşova, Krakov ve diğer büyük ya da turistik şehirlerin küçük şehirlerden daha pahalı olabileceğini söyler. Karşılaştırmasında Varşova, Krakov, Gdansk, Wroclaw, Poznan, Lodz ve Katowice yer alır.", checks: ["Aynı bütçeyle farklı şehirde farklı yaşam standardı"] }
      - { icon: home, title: "Konaklama türü", body: "Yurt, paylaşımlı daire ve bağımsız daire arasındaki fark aylık 500 PLN’den 4.000 PLN’ye kadar uzanabilir.", checks: ["Yurt kontenjanı sınırlı olabilir, erken bak"] }
      - { icon: receipt, title: "Depozito ve ek giderler", body: "Kira depozitosu, sigorta, ulaşım ve belge giderleri tabloda ayrı satırlardır. Sözleşmeyi anlamadan imzalama.", checks: [] }
  faqs:
    - uni/universite-polonya-fiyatlar--1
    - uni/universite-polonya-fiyatlar--2
    - uni/universite-polonya-fiyatlar--3
    - uni/universite-polonya-fiyatlar--4
  related:
    - /universite/polonya/
    - /ulkeler/polonya/vize/
    - /ulkeler/polonya/burslar/
    - /araclar/butce-hesaplama/
---
Polonya’da üniversite fiyatı iki ayrı hesaptır: öğrenim ücreti ve yaşam gideri. Öğrenim ücretini üniversite programa göre belirler; ulusal bir sabit tutar yoktur. Aylık yaşam gideri ise Study in Poland’a göre 1.500 PLN’den (yaklaşık 330 EUR) başlayabilir ve şehre göre artar. Ülkenin genel çerçevesi için [Polonya’da üniversite okumak](/universite/polonya/) sayfasına bakabilirsin.

> Son kontrol: Kasım 2026. Tutarlar ve kurlar değişir; başvurudan önce üniversitenin ve Study in Poland’ın güncel sayfalarından teyit et. Bu sayfadaki hiçbir tutar Campus Global’in hizmet bedeli değildir.

## Polonya üniversite harçları nasıl belirlenir?

Study in Poland, öğrenim ücretinin kuruma, alana, eğitim düzeyine, eğitim diline ve eğitim biçimine göre önemli ölçüde değiştiğini söyler. Yabancı dilde yürütülen programlarda devlet üniversiteleri de ücret alabilir. Devlet üniversitelerinde Lehçe yürütülen tam zamanlı eğitim ise Polonya vatandaşları ile yasal muafiyet koşullarını taşıyan yabancılar (örneğin uygun AB/AEA vatandaşları ya da Karta Polaka sahipleri) için ücretsizdir. Türkiye’den başvuran bir aday için bunun anlamı şudur: İngilizce program seçiyorsan ücreti hedef üniversitenin sayfasından okumalısın. Genel ortalamalara güvenip bütçe kurma.

## Polonya üniversite bölüm fiyatları: tıp ve diş hekimliği ne kadar?

Tıp ve diş hekimliği için üniversitelerin açıkladığı ücretleri tabloya koyduk. Varşova Tıp Üniversitesi’nde tıp yılda 18.800 EUR, diş hekimliği yılda 20.900 EUR’dur (2026/27). Lodz’da tıpta ilk yıl 15.100 EUR, diş hekimliğinde 16.800 EUR’dur. Wroclaw’da yıllık tıp ücreti 67.900 PLN, diş hekimliği ücreti 78.700 PLN olarak duyurulmuştur. Programları ayrıntısıyla [Polonya’da tıp okumak](/universite/polonya/tip/) ve [Polonya’da diş hekimliği okumak](/universite/polonya/dis-hekimligi/) sayfalarında anlatıyoruz.

## Polonya eğitim ve yaşam giderleri aylık ne kadar tutar?

Study in Poland’a göre aylık yaşam gideri 1.500 PLN’den başlayabilir; gerçek tutar şehre ve yaşam tarzına göre değişir. Sayfa Varşova, Krakov, Gdansk, Wroclaw, Poznan, Lodz ve Katowice’yi ayrıca karşılaştırır. Konaklama en büyük kalemdir. Yurt yaklaşık 500-1.200 PLN, paylaşımlı dairede oda yaklaşık 1.000-2.000 PLN, bağımsız daire 2.500-4.000 PLN ve üzeridir (Kasım 2026 itibarıyla).

Yemek, ulaşım ve telefon gibi kalemler için sağlam bir resmî rakam yayımlanmıyor; bu yüzden tabloda tutar yok. Kendi şehrin için bütçeyi tek tek çıkarmak istersen [bütçe hesaplama aracını](/araclar/butce-hesaplama/?ulke=polonya) kullanabilirsin.

## Polonya yaşam maliyeti: sigorta ve ek giderler neler?

AB dışından gelen öğrencilerin Polonya’da yeterli sağlık sigortasına sahip olması gerekir. Study in Poland, Ulusal Sağlık Fonu (NFZ) ile gönüllü sigorta yapılabileceğini ve aylık katkı ödenmesi gerektiğini söyler; tutarı sayfada vermez. Sigorta, vize ve tercüme giderlerini tabloda “tutarlar” olarak bıraktık. Vize dosyası ve istenen belgeler için [Polonya öğrenci vizesi](/ulkeler/polonya/vize/) sayfasına bak.

## Polonya ucuz mu?

Study in Poland, 2025’te Polonya’daki genel tüketici fiyat düzeyinin AB ortalamasının yaklaşık %73’ü olduğunu söyler. Bu, Polonya’nın birçok Batı Avrupa ülkesinden daha uygun bir başlangıç noktası olabileceğini gösterir. Ama “ucuz” kelimesini tek başına kullanmıyoruz: tıp gibi alanlarda öğrenim ücreti yüksektir, Varşova gibi şehirlerde kira da yükselir. Doğru soru, “hangi programda ve hangi şehirde, hangi toplam bütçeyle” sorusudur.

## Bütçeyi hafifletmek için seçenekler

Burs seçeneklerine [Polonya burs rehberinden](/ulkeler/polonya/burslar/) bakabilirsin. Study in Poland, NAWA bursları, Banach NAWA Programı ve Erasmus+ gibi programları listeler. Banach programı yalnızca seçilmiş gelişmekte olan ülkelerden yüksek lisans (ikinci döngü) adaylarını destekler; lisans için bir seçenek değildir. Her programın kendi uygunluk şartları vardır; başvurudan önce güncel çağrıyı oku, burs garantisi yoktur.

## Tabloyu nasıl okumalı

Tabloda avro ve zloti karışık yer alır, çünkü üniversiteler ücreti farklı para birimleriyle ilan eder. Kur değişir; bu yüzden iki üniversiteyi doğrudan kıyaslarken aynı tarihli kurla çevirmek gerekir. Wroclaw’ın sayfası ücretlerin tüketici fiyat endeksine göre yıllık güncellenebileceğini de belirtir. Yani gelecek yılların tutarı bugünkü tablodan farklı çıkabilir. Tutar yazmayan satırlar, resmî bir rakamı olmayan kalemlerdir; bu kalemler için tahmin yürütmüyoruz.

## Sonraki adım

Bütçeyi gözden geçirdiysen [uygunluk kontrolümüzü](/araclar/uygunluk-kontrolu/) kullanarak profilinle hangi programların uyduğuna bak, sonra vize dosyasına geç.
