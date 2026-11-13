---
# R067 /araclar/butce-hesaplama/ (T10 tool, P0, W2, new-cond). Tool agent "budget". Island: src/components/tools/tool-butce-hesaplama.astro.
# Gated until an advisor reviews the presets (src/data/budgetPresets.ts, BUDGET_REVIEWED).
path: /araclar/butce-hesaplama/
template: T10
register: R067
title: "Yurt dışında üniversite okumanın maliyeti | Campus Global"
description: "Yurt dışında üniversite okumanın maliyetini yedi ülke için kalem kalem hesapla: resmî kaynaklı örnekler, kendi giderlerin ve toplam."
cardTitle: "Bütçe hesaplama"
cardText: "Yedi ülke için maliyeti satır satır gör."
h1: "Yurtdışında üniversite okumanın maliyeti: Kalem kalem hesapla."
lead: "Ülkeni seç, resmî sayfalardan aldığımız rakamları oku, bildiğin kalemleri yaz. Programın tamamı için toplamı, kişisel bilgi vermeden gör."
pill: "Araçlar · Bütçe"
line: uni
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Araçlar", "/araclar/"]
  - ["Bütçe hesaplama", "/araclar/butce-hesaplama/"]
priority: P0
phase: "1"
headTerm: "yurt dışında üniversite okumanın maliyeti"
supportingTerms: ["yurtdışında okumak için ne kadar para gerekli", "yurtdışında okumak için bankada ne kadar para olmalı", "yurtdışında üniversite fiyatları", "yurtdışı üniversite bütçe hesaplama"]
ymyl: true
reviewBy: 2027-02-01
dataGaps: [line-confirmation, cost-data]
updatedDate: 2026-11-04
publishedDate: 2026-11-04
sources:
  - { name: "DAAD, giriş koşulları ve vize için mali kanıt (992 € aylık, 11.904 € yıllık)", url: "https://www.daad.de/en/studying-in-germany/requirements/overview/", accessed: 2026-11-04 }
  - { name: "DAAD, Almanya’da finansman ve yaşam maliyeti", url: "https://www.daad.de/en/studying-in-germany/living-in-germany/finances/", accessed: 2026-11-04 }
  - { name: "Baden-Württemberg Bilim Bakanlığı, uluslararası öğrenciler için harçlar", url: "https://mwk.baden-wuerttemberg.de/de/hochschulen-studium/studieren-in-bw/studienfinanzierung/gebuehren-fuer-internationale-studierende-und-zweitstudium/tuition-fees-for-international-students", accessed: 2026-11-04 }
  - { name: "İtalya Ankara Büyükelçiliği, öğrenci vizesi (kayıt) belgesi 2026/27", url: "https://ambankara.esteri.it/wp-content/uploads/2026/07/01_STUDIO-Immatricolazione_ENG.pdf", accessed: 2026-11-04 }
  - { name: "İtalya İstanbul Başkonsolosluğu, vize ücretleri", url: "https://consistanbul.esteri.it/tr/servizi-consolari-e-visti/servizi-per-il-cittadino-straniero/visti/quanto-costa-un-visto-e-come-pagare/", accessed: 2026-11-04 }
  - { name: "Padova Üniversitesi, öğrenim ücretleri 2026/27", url: "https://www.unipd.it/en/tuition-fees", accessed: 2026-11-04 }
  - { name: "GOV.UK, Student vizesi: gereken para", url: "https://www.gov.uk/student-visa/money", accessed: 2026-11-04 }
  - { name: "GOV.UK, Student vizesi başvuru ücreti", url: "https://www.gov.uk/student-visa/apply", accessed: 2026-11-04 }
  - { name: "GOV.UK, Immigration Health Surcharge tutarları", url: "https://www.gov.uk/healthcare-immigration-application/how-much-pay", accessed: 2026-11-04 }
  - { name: "Cambridge Üniversitesi, uluslararası lisans ücretleri (2027 girişi)", url: "https://www.undergraduate.study.cam.ac.uk/international-students/international-fees-and-costs", accessed: 2026-11-04 }
  - { name: "MIT, lisans yıllık öğrenci bütçesi 2026-27", url: "https://sfs.mit.edu/undergraduate-students/the-cost-of-attendance/annual-student-budget/", accessed: 2026-11-04 }
  - { name: "UC Berkeley, lisans maliyet tablosu 2026-27", url: "https://financialaid.berkeley.edu/cost-of-attendance/", accessed: 2026-11-04 }
  - { name: "Study in Czechia, yaşam maliyeti", url: "https://studyin.gov.cz/get-ready-for-czechia/living-costs", accessed: 2026-11-04 }
  - { name: "Karlova Üniversitesi, yabancı dilde programların öğrenim ücretleri", url: "https://www.cuni.cz/UKEN-372.html", accessed: 2026-11-04 }
  - { name: "Study in Poland, öğrenim ücretleri ve yaşam maliyeti", url: "https://study.gov.pl/tuition-fees", accessed: 2026-11-04 }
  - { name: "Study in Poland, Polonya’da yaşam maliyeti", url: "https://study.gov.pl/cost-living-poland", accessed: 2026-11-04 }
  - { name: "Wrocław Tıp Üniversitesi, öğrenim ücretleri 2026/27", url: "https://admission.umw.edu.pl/tuition-fee", accessed: 2026-11-04 }
  - { name: "Semmelweis Üniversitesi, konaklama", url: "https://semmelweis.hu/admission/life-at/housing/", accessed: 2026-11-04 }
  - { name: "Stipendium Hungaricum, burs kapsamı", url: "https://stipendiumhungaricum.hu/about/", accessed: 2026-11-04 }
  - { name: "Debrecen Üniversitesi, öğrenim ücretleri 2026/27", url: "https://edu.unideb.hu/p/tuition-fee-application-entrance-fee", accessed: 2026-11-04 }
sections:
  heads:
    topics: { title: "Nasıl hesaplıyoruz?", lead: "Araç yalnızca senin yazdığın tutarları toplar. Resmî rakamlar sana örnek ve kaynak olarak gösterilir, kendiliğinden hesaba girmez." }
    faq: { title: "Maliyet hesabıyla ilgili sorulanlar", lead: "Sonucun ne anlama geldiğini ve ne anlama gelmediğini kısaca yazdık." }
    related: { title: "Sonucu planına çevir", lead: "Ülke seçimi, vize için gösterilecek para ve burs seçenekleri için." }
  topics:
    title: "Nasıl hesaplıyoruz?"
    items:
      - icon: calendar-range
        title: "Yıllık, aylık ve bir kez ödenenler"
        body: "Kalemler üç gruba ayrılır: her yıl ödenenler (öğrenim ücreti, sigorta, uçak), her ay ödenenler (kira, yemek, ulaşım) ve yalnızca ilk yıl ödenenler (vize harcı, depozito). Aylık kalemler, yılda kaç ay yurt dışında olacağınla çarpılır."
        checks: ["Toplam = ilk yıl + sonraki yıllar", "Boş bıraktığın kalem 0 sayılır ve sonuçta ayrıca yazılır"]
      - icon: wallet
        title: "Resmî rakam örnek olarak durur"
        body: "Her ülke için üniversite, bakanlık, konsolosluk ya da DAAD sayfalarından aldığımız tutarlar kaynak bağlantısı ve erişim tarihiyle listelenir. Bir “yaz” düğmesine basmazsan hiçbir alan dolmaz."
        checks: ["Hiçbiri Campus Global fiyatı değildir", "Resmî kaynağı olmayan rakam araçta yer almaz"]
      - icon: scale
        title: "Para birimi ülkeye göre"
        body: "Euro, sterlin, dolar ve zloti ülkeye göre seçilir; farklı para birimleri toplanmaz. İstersen kendi bildiğin güncel kuru yaz, toplamın Türk lirası karşılığını da gör. Araç kur bilgisi vermez."
        checks: ["Kur alanı isteğe bağlıdır", "Her ülkenin değerleri ayrı tutulur"]
      - icon: shield-check
        title: "Vize için gösterilecek para ayrı"
        body: "Almanya, İtalya ve İngiltere için resmî geçim kanıtı tutarı sonucun altında bilgi olarak yazılır. Bu tutar vize dosyasında göstermen gereken asgari kaynaktır; bütçenin yerine geçmez."
        checks: ["Tutarlar kaynaklarıyla birlikte verilir", "Diğer ülkeler için tutarı eklemedik"]
  faqs:
    - genel/araclar-butce-hesaplama--1
    - genel/araclar-butce-hesaplama--2
    - genel/araclar-butce-hesaplama--3
    - genel/araclar-butce-hesaplama--4
    - genel/araclar-butce-hesaplama--5
  related:
    - /araclar/uygunluk-kontrolu/
    - /rehber/italya-ogrenci-vizesi-hesapta-para/
    - /rehber/yurtdisi-universite-burslari/
    - /universite/almanya/
---
Yurt dışında üniversite okumanın maliyeti dört şeyden oluşur: öğrenim ücreti, yaşam gideri, vize ve sigorta, bir de yolculuk. Bu aracın hesabı basit: bildiğin kalemleri sen yazarsın, araç yıllık, aylık ve bir kez ödenenleri doğru çarpıp programın tamamı için toplar. Resmî rakamları örnek olarak yanında görürsün.

> Son kontrol: Kasım 2026. Aşağıdaki tutarlar kaynak sayfalarda o gün görülen rakamlardır. Bu araç tahmin üretir; kabul, burs ya da vize hakkında bir şey söylemez.

## Yurt dışında üniversite okumak için ne kadar para gerekli?

Tek bir cevap yok, çünkü öğrenim ücreti ülkeden ülkeye hatta üniversiteden üniversiteye değişir. Almanya’da devlet üniversitelerinin çoğu öğrenim ücreti almaz; Baden-Württemberg eyaleti AB dışı öğrencilerden dönem başına 1.500 € ister. Karlova Üniversitesi, yabancı dilde programlar için yılda 40 € ile 30.620 € arasında bir aralık yayımlıyor. İngiltere’de Cambridge’in 2027 girişi için ilan ettiği uluslararası lisans ücreti 30.798 £ ile 46.872 £ arasında (tıp ve veterinerlik ayrı). Bu yüzden araç sana hazır bir ortalama sunmaz; kendi programının ilanındaki tutarı yazmanı ister.

## Yurt dışında okumak için bankada ne kadar para olmalı?

Burada iki ayrı soru var. Biri bütçen, yani gerçekten harcayacağın para. Diğeri vize dosyasında göstermen gereken asgari kaynak. İkincisi resmî bir tutardır:

- **Almanya:** DAAD, vize gerektiren öğrencilerin ayda 992 €, yılda 11.904 € göstermesi gerektiğini yazıyor (1 Ocak 2025 itibarıyla). Ebeveyn geliri belgesi, bloke hesap, banka garantisi ya da tanınmış bir burs belgesi kabul ediliyor.
- **İtalya:** İtalya’nın Ankara Büyükelçiliği’nin 2026/27 belgesinde istenen kaynak yılda 10.179,85 €. Kaynağın yasal ve izlenebilir olması, tek bir aile üyesinin garantisinin de kabul edilmesi şartı belgede yazıyor.
- **İngiltere:** GOV.UK, Londra için ayda 1.529 £, Londra dışı için 1.171 £ istiyor; en fazla 9 ay üzerinden. İlk akademik yılın öğrenim ücreti de ayrıca gösterilir. Vize başvuru ücreti 558 £, sağlık ek ücreti (IHS) öğrenci için yılda 776 £.

Polonya, Macaristan, Çekya ve Amerika için geçim kanıtı tutarı araçta yer almıyor; bu ülkelerde istenen tutar başvuru türüne ve temsilciliğe göre değişebildiği için ilgili konsolosluğun sayfasından öğren. İtalya vizesinin hesap şartlarını [İtalya öğrenci vizesi hesapta para](/rehber/italya-ogrenci-vizesi-hesapta-para/) rehberinde ayrıca anlattık.

## Yurt dışında üniversite fiyatları: resmî örnekler

Aşağıdaki tablo, aracın içindeki örneklerin kısa özetidir. Örnekler ortalama ya da asgari değildir; yalnızca hangi resmî sayfada hangi rakamın yazdığını gösterir. Yalnızca öğrenim ücretini, yılı ve birimiyle ülke ülke [yurtdışı üniversite fiyatları](/universite/yurtdisi-universite-fiyatlari/) sayfasında topladık.

| Ülke | Resmî sayfadaki örnek | Not |
|---|---|---|
| İtalya | Padova Üniversitesi, AB dışı sabit ücret 2.790 € ile 2.990 € / yıl (2026/27) | Her üniversite kendi ücretini belirler |
| Almanya | Baden-Württemberg 1.500 € / dönem; TU Dortmund dönem katkı payı 339,70 € (Kış 2026/27) | Birçok programda öğrenim ücreti yok |
| Polonya | Ulusal tek ücret yok; Wrocław Tıp Üniversitesi hemşirelik 32.700 PLN / yıl | Sağlık alanından bir örnek |
| Macaristan | Stipendium Hungaricum: öğrenim ücreti muaf; Debrecen’de ücretli fen programı 6.500 USD / yıl | Burs ve ücretli yol ayrı |
| Çekya | Karlova Üniversitesi 40 ile 30.620 € / yıl; öğrenci yurdu 160 ile 450 € / ay | Programa göre çok geniş aralık |
| İngiltere | Cambridge, 2027 girişi 30.798 £ ile 46.872 £ / yıl | Tek üniversite örneği |
| Amerika | MIT 2026-27 yıllık bütçe 92.760 $; Berkeley öğrenim ve harçlar 18.214 $ artı eyalet dışı 39.270 $ | Burs öncesi fiyat |

## Aracı nasıl kullanırsın?

Önce ülkeyi seç; aşağıdaki resmî rakamlardan işine yarayanın yanındaki düğmeye basarak alanı doldurabilir ya da kendi tutarını yazabilirsin. Programın kaç yıl sürdüğünü ve yılda kaç ay yurt dışında olacağını gir. Kira, yemek ve ulaşım gibi şehre göre değişen kalemleri kendi araştırmana göre yazman gerekir; bu kalemler için hazır bir değer sunmuyoruz. Üniversite konaklama ve yemeği yıllık bir paket olarak veriyorsa tek alana yaz, aylık kira ve yemek alanlarını boş bırak, aksi halde iki kez saymış olursun.

## Sonucu nasıl yorumlamalı?

Toplam, yazdığın tutarların toplamıdır; yazmadığın kalem 0 sayılır ve sonuçta “hesaba girmeyen” olarak listelenir. Kur değişir, ücretler her yıl güncellenir, burs ve indirim hesaba katılmaz. Bir üniversitenin ilanında “ilk yıl için” yazan tutar sonraki yıllarda artabilir. Sonucu bir ön görüş olarak kullan; kesin tutar için programın resmî ücret sayfasına ve konsolosluğun güncel listesine bak.

## Sonraki adım

Bütçene uyan ülkeleri görmek için [uygunluk kontrolünü](/araclar/uygunluk-kontrolu/) yap. Bütçeni, notunu ve dil seviyeni tek yerde okumak istersen yandaki formu doldurabilirsin; formu gönderirsen girdilerin ve sonucun danışmana iletilir, göndermezsen bize ulaşmaz.
