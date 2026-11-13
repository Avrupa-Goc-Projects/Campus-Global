---
# R160 /ulkeler/amerika/yasam-maliyeti/ (T06 price, P1, W4b, new). Batch Amerika-ulkeler-1+universite-1+yaz-okulu-1+yuksek-lisans-1.
path: /ulkeler/amerika/yasam-maliyeti/
template: T06
register: R160
title: "Amerika’da yaşam masrafları: öğrenci bütçesi | Campus Global"
description: "Amerika’da yaşam masrafları ve öğrenci maliyeti: okul türüne göre ortalama ücretler, SEVIS ücreti, konaklama, sigorta ve vize için mali kanıt."
cardTitle: "Amerika yaşam maliyeti"
cardText: "Okul ücreti, konaklama, sigorta ve ek giderler."
h1: "Amerika’da yaşam masrafları: bütçeyi okul türüyle kur."
lead: "Amerika’da yaşam masraflarını en çok okul türü ve şehir belirler. Ortalama ücretleri resmî kaynaklarıyla gösteriyor, değişken kalemleri nasıl hesaplayacağını anlatıyoruz."
pill: "Bütçe · Amerika"
line: rehber
country: amerika
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Ülkeler", "/ulkeler/"]
  - ["Amerika", "/ulkeler/amerika/"]
  - ["Yaşam maliyeti", "/ulkeler/amerika/yasam-maliyeti/"]
priority: P1
phase: "2"
headTerm: "amerika da yaşam masrafları"
supportingTerms: ["amerikada yaşam maliyeti", "amerikada öğrenci masrafları", "amerikada üniversite ücretleri", "new york yaşam maliyeti"]
ymyl: true
reviewBy: 2027-02-01
updatedDate: 2026-11-12
publishedDate: 2026-11-04
sources:
  - { name: "College Board, Trends in College Pricing 2026: ortalama yayımlanan ücretler", url: "https://research.collegeboard.org/trends/college-pricing/highlights", accessed: 2026-11-12 }
  - { name: "ICE, I-901 SEVIS ücreti", url: "https://www.ice.gov/sevis/i901", accessed: 2026-11-04 }
  - { name: "Study in the States (DHS), Form I-20", url: "https://studyinthestates.dhs.gov/students/prepare/students-and-the-form-i-20", accessed: 2026-11-04 }
  - { name: "Federal Register, DHS nihai kuralı: F, J ve I için sabit kabul süresi (17 Temmuz 2026)", url: "https://www.federalregister.gov/documents/2026/07/17/2026-14439/establishing-a-fixed-time-period-of-admission-and-an-extension-of-stay-procedure-for-nonimmigrant", accessed: 2026-11-04 }
sections:
  heads:
    facts: { title: "Amerika bütçesi, kısaca" }
    costs: { title: "Bütçe kalemleri", lead: "Rakamlar resmî ya da ulusal veri kaynaklarından; doğrulanmamış kalemlere tutar yazmıyoruz." }
    topics: { title: "Bütçeyi değiştirenler", lead: "Aynı programın maliyeti şehre, okul türüne ve yaşam biçimine göre ciddi biçimde değişir." }
    faq: { title: "Amerika’da maliyet hakkında sorulanlar", lead: "Ücret, aid ve mali belge üzerine kısa cevaplar." }
    related: { title: "Bütçe sonrası adımlar", lead: "Vize, program ve araç sayfaları." }
    lead: { title: "Bütçeni netleştirelim", lead: "Hedef okul türünü ve şehrini paylaş; toplam planı kalem kalem çıkaralım." }
  facts:
    - { value: "4 tür", label: "okul ücret grubu: iki yıllık devlet, devlet eyalet içi, devlet eyalet dışı, özel" }
    - { value: "350 $", label: "SEVIS ücreti (F ve M vizesi, ICE)" }
    - { value: "I-20", label: "okul, belgeyi düzenlemeden önce mali desteğini doğrular" }
  costs:
    title: "Amerika’da öğrenci bütçesi"
    icon: wallet
    rows:
      - { label: "Devlet iki yıllık kolej (in-district)", note: "2026-27 ortalama yayımlanan öğrenim ücreti ve harçlar", value: "4.210 $", kind: price }
      - { label: "Devlet dört yıllık üniversite (eyalet içi)", note: "2026-27 ortalama", value: "12.290 $", kind: price }
      - { label: "Devlet dört yıllık üniversite (eyalet dışı)", note: "2026-27 ortalama", value: "32.730 $", kind: price }
      - { label: "Özel kâr amacı gütmeyen dört yıllık üniversite", note: "2026-27 ortalama", value: "46.350 $", kind: price }
      - { label: "SEVIS ücreti (F ve M vizesi)", note: "Bir kez, vize başvurusundan önce", value: "350 $", kind: price }
      - { label: "Konaklama ve yemek", note: "Şehre ve kampüs seçeneğine göre", value: null, gap: "okulun gider tablosu", kind: price }
      - { label: "Sağlık sigortası", note: "Okulun şartına göre", value: null, gap: "okulun sigorta sayfası", kind: price }
      - { label: "Vize ücreti ve uçuş", note: "Konsolosluk ve zamana göre", value: null, gap: "konsolosluk duyurusu", kind: price }
    footnote: "Ortalama rakamlar yayımlanan ücretlerdir, tek bir okulun tutarı değildir. Kendi okulunun güncel tablosunu kullan."
  topics:
    title: "Bütçeyi değiştirenler"
    items:
      - { icon: school, title: "Okul türü", body: "İki yıllık kolejler ile dört yıllık özel üniversiteler arasındaki fark, ortalamalarda bile on kattan fazla olabilir.", checks: ["Aynı derece için iki yıllık başlangıcı değerlendir"] }
      - { icon: map-pin, title: "Şehir", body: "Büyük şehirlerde konaklama ve ulaşım gideri ayrı bir bütçe kalemidir; kampüs konaklaması alternatif olabilir.", checks: ["Okulun yayımladığı tahmini yaşam gideri tablosuna bak"] }
      - { icon: award, title: "Finansal destek", body: "Okullar kendi aid ve burs koşullarını belirler; uluslararası öğrenciler için kapsam okuldan okula değişir.", checks: ["Aid beklentisini bütçenin dayanağı yapma"] }
      - { icon: shield-check, title: "Sağlık sigortası", body: "Birçok okul sigorta şartı koyar; kapsam ve muafiyet koşulları yazılı sorulmalıdır.", checks: ["Sigorta ücretini ayrı satır olarak gör"] }
  faqs:
    - rehber/ulkeler-amerika-yasam-maliyeti--1
    - rehber/ulkeler-amerika-yasam-maliyeti--2
    - rehber/ulkeler-amerika-yasam-maliyeti--3
    - rehber/ulkeler-amerika-yasam-maliyeti--4
  related:
    - /ulkeler/amerika/
    - /ulkeler/amerika/vize/
    - /universite/amerika/community-college/
    - /araclar/butce-hesaplama/
---
Amerika’da yaşam maliyeti tek bir rakam değildir; en büyük kalemi okul türü belirler, ikinci büyük kalemi şehir ve konaklama. College Board’un 2026-27 verisine göre ortalama yayımlanan öğrenim ücreti ve harçlar, devlet iki yıllık kolejlerde (bölge sakinleri için) 4.210 dolar, devlet dört yıllık üniversitelerde eyalet içi 12.290 dolar, eyalet dışı 32.730 dolar ve özel kâr amacı gütmeyen dört yıllık üniversitelerde 46.350 dolardır. Bu rakamlara konaklama, yemek, sigorta ve diğer giderler eklenir. Genel çerçeveyi [Amerika ülke rehberinde](/ulkeler/amerika/) de görebilirsin.

> Son kontrol: Kasım 2026. Ücretler her akademik yıl güncellenir; kendi okulunun tutarını okulun resmî ücret sayfasından teyit et.

## Amerika’da üniversite ücretleri nasıl okunur

Tablodaki tutarlar ulusal ortalamalardır ve tek bir okulu temsil etmez. Aynı devlet üniversitesi eyalet içi ve eyalet dışı öğrenciye farklı ücret uygular. Uluslararası öğrenciye hangi grubun uygulandığı okulun kendi politikasına bağlıdır; bu yüzden dört grubu yalnızca çerçeve olarak kullan, kesin tutar için okulun sayfasına bak. Ayrıca yayımlanan ücret, finansal desteği düşmeden önceki tutardır. Desteğin kapsamı ve uluslararası öğrenciler için geçerli olup olmadığı okuldan okula değişir.

Lisans başvurusunda ücret tablosunu kabul koşullarıyla beraber düşünmek için [Amerika’da üniversite okumak](/universite/amerika/) sayfasına bakabilirsin. Maliyet kaygısı önde ise iki yıllık bir başlangıcı anlatan [community college rehberi](/universite/amerika/community-college/) da seçenekler arasında.

## Amerika’da öğrenci masrafları: ücretin dışında kalanlar

Öğrenim ücretinin dışındaki giderlerde okulun yayımladığı tahmini bütçe tablosu (cost of attendance) en güvenilir başlangıçtır. Konaklama ve yemek, sağlık sigortası, kitap, ulaşım ve kişisel giderler bu tabloda ayrı satırlar hâlinde görünür. Kampüs konaklaması ile kampüs dışı kiralık ev arasındaki fark şehre göre büyür; bu yüzden aynı okul için iki senaryo hesapla.

Bunlara bir de tek seferlik kalemler eklenir. F-1 vizesi için ICE’in yayımladığı SEVIS ücreti 350 dolardır. Konsolosluk vize ücretini ve uçuş maliyetini bu sayfada yazmıyoruz; güncel tutar konsolosluğun duyurusunda yer alır. Adımların tamamı için [F-1 vizesi rehberine](/ulkeler/amerika/vize/) bak.

## New York yaşam maliyeti ve şehir farkı

New York gibi büyük şehirlerde kira ve ulaşım, kampüs şehirlerindeki ortalamanın çok üzerinde olabilir. Şehir bazlı bir kira rakamı yazmıyoruz, çünkü bunu doğrulayan güvenilir bir resmî kaynak yok. Bunun yerine şu yöntemi öneriyoruz: hedef okulun uluslararası öğrenci sayfasında yer alan tahmini konaklama giderini bul, kampüs dışı kiralık ilanlarla karşılaştır ve ikisinin farkını bütçene "şehir payı" olarak ekle.

## Vize için mali kanıt

Okul, I-20 belgesini düzenlemeden önce mali desteğinin yeterli olduğunu doğrulamak zorundadır (DHS) ve bu belge vize dosyanın temelini oluşturur. Okula verdiğin mali belgelerle konsolosluğa götürdüklerinin tutarlı olması gerekir; hangi belgenin kabul edildiğini okulun ve konsolosluğun yönergesinden öğren. Burs ya da aid beklentisini mali planın tek dayanağı yapma, temkinli bir plan kur.

## Amerika aylık gider nasıl hesaplanır

- Hedef okul türünü seç ve yukarıdaki dört gruptan hangisine yakın olduğunu belirle.
- Okulun güncel ücret ve cost of attendance sayfasını aç, iki konaklama senaryosunu hesapla.
- Konaklama, yemek, ulaşım ve kişisel giderleri aylık gider olarak yaz; okulun tablosundaki tutarın hangi dönemi kapsadığına dikkat et.
- Sigorta, vize, uçuş ve ilk ay giderlerini ayrı satır olarak ekle.
- Toplamı dolar cinsinden çıkar, kur değişimine karşı bir pay bırak ve aile bütçenle karşılaştır.

[Bütçe hesaplama](/araclar/butce-hesaplama/?ulke=amerika) aracıyla kalemleri tek ekranda toplayabilirsin.

## Sonraki adım

Bütçe netleştiyse vize adımlarına [F-1 vizesi](/ulkeler/amerika/vize/) sayfasından devam et.
