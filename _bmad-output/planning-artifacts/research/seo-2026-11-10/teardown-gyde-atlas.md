# SEO rakip incelemesi: global-yurtdisiegitim.com (gyde) ve atlasedu.com (atlas)

Tarih: 10 Kasım 2026. Yöntem: yalnızca curl (genel tarayıcı User-Agent, kişisel veri yok), istekler arası 1 sn. Toplam istek: gyde yaklaşık 40, atlas yaklaşık 30 (robots, sitemap, örnek sayfalar, 2+2 PDF/HEAD). Tarayıcı aracı kullanılmadı. Ham HTML/PDF dosyaları oturum scratchpad'inde.

Önceki rapor (tr-competitors-report.md) tekrar edilmedi, derinleştirildi. Önceki sitemap JSON'u ile bu turdaki canlı sitemap karşılaştırıldı (gyde'de aynı 1.313 URL, atlas'ta 3.215).

Etiketler: **[D]** = çekilen HTML/PDF/header'da doğrudan gördüm. **[Ç]** = benim çıkarımım, doğrulanmadı.

---

## 0. En kısa özet

| Konu | gyde | atlas |
|---|---|---|
| Fiyat formatı | HTML tablo (ülke başına 1 sayfa, 6 ülke), haftalık eğitim + haftalık konaklama, tek para birimi, satır başına okulun resmi PDF'i | Sadece PDF (43 adet) + HTML "indirimli okullar" tablosu (geçerlilik tarihli); PDF'te 4/8/12/24/36 hafta toplamları |
| Okul sayfası | ~900 kelime, el yazısı, fiyat yok, şema yok, canonical yok | ~650 kelime, fiyat yok, şema yok, canonical yok; üniversite sayfaları boş kabuk (17 kelime) |
| Şema (JSON-LD) | Ana sayfada Organization; fiyat/blog/yorum sayfalarında yalnızca BreadcrumbList; okul/şehir/ülke sayfalarında yok | Hiçbir sayfada yok (20'den fazla örnek) |
| Sitemap | 2018 tarihli, bayat, robots.txt 404 veren adresi gösteriyor | Tarayıcı üretimi, tüm lastmod = bugün, ~245 çöp URL içeriyor |
| Blog | ~455 yazı (46 sayfa), son görülen 5 Mayıs 2026, yazı sayfasında tarih yok | 468 yazı, 223'ü "2011" damgalı, son yazı 13 Eylül 2026, sayfa altında "güncellenmiştir" tarihi var |
| Hesaplayıcı | Yok | Yok (incelenen sayfalarda) |

---

## 1. gyde: global-yurtdisiegitim.com

### 1.1 Teknik zemin [D]

- Sunucu LiteSpeed. HTML boyutları 50-206 KB, curl TTFB 0.17-0.74 sn (tek örnek, CWV ölçülmedi). Okul sayfasında 19 harici script + 7 satır içi, 10 CSS dosyası, `loading="lazy"` hiç yok (30 görsel). Fiyat sayfasında 269 görsel (satır ikonları), 253'ünde alt metni yok. Kaynak: `/ingiltere-dil-okulu-fiyatlari`.
- robots.txt: `User-agent: *` için yalnızca `Disallow: /admin`. Ayrıca 44 ayrı bot için tam engel (ClaudeBot, anthropic-ai, PerplexityBot, ChatGPT-User, OAI-SearchBot, Applebot-Extended, Bytespider, meta-externalagent vb.). GPTBot, Google-Extended, CCBot listede yok. `Sitemap:` satırı `https://www.global-yurtdisiegitim.com/crawl/sitemap.xml` adresini gösteriyor ve bu adres **404** dönüyor. Kaynak: `/robots.txt`.
- `/sitemap.xml` çalışıyor ama dosya `Last-Modified: 23 Jan 2021`; içindeki 1.313 URL'nin **hepsi** `lastmod 2018-09-21`, `changefreq daily`. Yani sitemap gerçek siteyi yansıtmıyor.
- **Sitemap'teki URL şeması canlı siteden farklı**: `/dil-okulu/ingiltere` 301 ile `/ingiltere-dil-okullari` adresine gidiyor; `/dil-okulu/ingiltere/londra` ve okul düzeyindeki eski URL'ler de 301. Londra'da canlı sayfada 33 okul linki var, sitemap'te 25; canlıdaki 20 okul sitemap'te yok, sitemap'teki 12 okul canlı listede linklenmiyor. Sonuç: sitemap'in önemli bölümü yönlendirme zinciri, gerçek envanter sitemap'ten büyük [D, Londra örneği; genelleme Ç].
- Canonical hataları [D]:
  - Şehir sayfaları (Londra, Brighton, ikisi de kontrol edildi): `<link rel="canonical" href="https://www.global-yurtdisiegitim.com/-dil-okullari/İngiltere">`. Bozuk bir adrese işaret ediyor (adres 200 dönüyor, içeriğini doğrulamadım). Meta description da şablon artığı: "Dil Okulları İngiltere Londra Okullari".
  - 6 ülke fiyat sayfasının hepsinde canonical çift eğik çizgili: `https://www.global-yurtdisiegitim.com//ingiltere-dil-okulu-fiyatlari`.
  - Okul sayfalarında (5 örnek) ve yaz okulu okul sayfasında canonical yok, `og:image` yok.
  - Öğrenci yorumu detay sayfasında `<title></title>` boş (`/ogrenci-yorumlari/hilal-kaci-ils-nottingham`), `og:updated_time` 2018-10-11.
- Ana sayfa JSON-LD `Organization`: kuruluş 1989, kurucu Mesud Erşahin, İstanbul Beşiktaş adresi, telefon, `SearchAction`, `sameAs` içinde 2019'da kapanan `plus.google.com` bağlantısı. `aggregateRating`/`Review` yok.

### 1.2 URL envanteri

**Sitemap sayıları (bayat anlık görüntü) [D]**

| Desen | Sayı | Not |
|---|---|---|
| `/dil-okulu/{ülke}` | 36 | 36 ülke |
| `/dil-okulu/{ülke}/{şehir}` | 253 | şehir sayfası |
| `/dil-okulu/{ülke}/{şehir}/{okul}` | 537 | okul sayfası (195 tekil okul slug'ı) |
| `/yaz-okulu/{ülke}` + `/yaz-okulu/{ülke}/{şehir}/{okul}-yaz-okulu` | 12 + 135 | 77 şehir |
| `/yurtdisinda-lise/...` | 56 | 4 ülke, 51 okul |
| `/diploma-sertifika/...` | 56 | 9 ülke, 46 okul |
| `/yurtdisinda-universite/...` | 35 | yalnız İngiltere, 34 üniversite |
| `/executive-english/...` | 11 | 4 ülke, 5 okul |
| `/promosyonlar/{ülke}` | 8 | |
| `/ogrenci-yorumlari/...` | 16 | 13 yorum + liste sayfaları |
| `/blog/{slug}` | 147 (+1 liste) | |
| Üst düzey liste sayfaları | 16 | ana sayfa, hakkımızda, iletişim, yüksek lisans, MBA vb. |

**Canlı sitede gördüklerim (sitemap'te olmayanlar) [D]**

- Ülke fiyat sayfaları: `/{ülke}-dil-okulu-fiyatlari` yalnızca **6 ülke** için (İngiltere, Amerika, Kanada, İrlanda, Malta, Almanya). Hepsini çektim. Fransa, İspanya, İtalya, Avustralya için fiyat sayfası yok, nav'da link verilmiyor.
- Ülke merkezleri: `/{ülke}-dil-okullari`, `-yaz-okulu`, `-lise`, `-universiteleri`, `-yuksek-lisans/`, `-sertifika-programlari`. Dil okulu merkezinde alt menüde 25 ülke.
- Şehir: `/{ülke}-dil-okullari/{şehir}` (İngiltere'de 38 şehir linki). Okul: `/{ülke}-dil-okullari/{şehir}/{okul}`.
- Üniversite alt sayfaları: İngiltere üniversite sayfasında 67 üniversite linki (`/ingiltere-universiteleri/{x}/{y}`).
- Yaz okulu: İngiltere yaz okulu sayfasında 129 okul linki.
- Ülke hub blog alt sayfaları: `/{ülke}-dil-okullari/blog/{slug}` (aynı yazı `/blog/{slug}` altında canonical).
- Fiyat PDF'leri: `/okul-fiyatlar/{id}-{slug}-fiyatlari-{yıl}aralik-pdf.pdf`. 6 fiyat sayfasında toplam yaklaşık 196 PDF bağlantısı.
- Şubeler: `/subelerimiz/{..}` (İstanbul Beşiktaş merkez, İstanbul Ataşehir, İngiltere Londra; sadece 3 ofis). Site içi arama: `/okul-arama/`.
- Blog: liste `/blog` + `/blog/sayfa/2 ... 46` (46 sayfa, tam sayfada 10 yazı, son sayfada 5), yani yaklaşık 455 yazı [Ç: sayfa başına 10 varsayımı; sitemap'teki 147 sayı güncel değil].

**Dönüşüm bileşenleri (tüm sayfa türlerinde) [D]:** sayfa başına 1 WhatsApp linki (`api.whatsapp.com/send?phone=+905427700532`), 0 `tel:` linki, 0 `mailto:`, 3-5 form (bilgi isteme formu: ad, soyad, e-posta, cep telefonu, şehir, program(lar), ülke(ler), not, KVKK onayı, reCAPTCHA = 8 alan + onay), e-bülten, yapışkan alt çubuk "Okul Ara / Bilgi İste" (önceki rapor ek olarak WhatsApp'ı doğruladı).

### 1.3 Şablon anatomisi

#### A) Ülke hub: `/ingiltere-dil-okullari` [D]
- Title: `İngiltere Dil Okulu - İngiltere Dil Okulları | Global Yurtdışı Eğitim` (kalıp: `{Ülke} Dil Okulu - {Ülke} Dil Okulları | Global Yurtdışı Eğitim`).
- Description: "İngiltere dil okulu programlarına katılın, İngilizceyi anavatanında öğrenin! İngiltere dil okulları bilgileri ve fiyatları için bize ulaşın."
- H1: "İngiltere Dil Okulları". H2 sırası: "İngiltere Dil Okulu", "Neden İngiltere Dil Okullarını Tercih Etmelisiniz?". Ardından 8 soru biçiminde H3: Avantajları Nelerdir? / En Popüler Programlar Nelerdir? / Konaklama Seçenekleri Nelerdir? / En Popüler Şehirler Hangileridir? / Seçerken Dikkat Edilecek Püf Noktalar Nelerdir? / Sonrası Üniversite ve Yüksek Lisansa Geçiş Yapılabilir mi? / Yaşam Maliyeti Nasıldır? / Hangi Vizeye Başvurmalıyım? Sonra "Global Yurtdışı Eğitim Danışmanlığı ile ...", "Faydalı Bilgiler".
- Kelime: yaklaşık 2.270 (ana içerik ~1.500). Tablo yok. FAQ şeması yok (soru-H3'ler düz HTML).
- İç link: her soru-H3 bir alt yazıya gidiyor (`/ingiltere-dil-okullari/blog/{soru-slug}`, 9 adet). Ayrıca 38 şehir linki, diğer ülke hub'ları, `/ingiltere-dil-okulu-fiyatlari`, yaz okulu/lise/üniversite/yüksek lisans/sertifika kardeş sayfaları (menü).
- JSON-LD yok. Görsel 54. Form 4.

#### B) Ülke fiyat sayfası: `/ingiltere-dil-okulu-fiyatlari` [D]
- Title: `İngiltere Dil Okulu Fiyatları | Global Yurtdışı Eğitim` (kalıp: `{Ülke} Dil Okulu Fiyatları | ...`). Description: "İngiltere dil okulu fiyatları ne kadar? En uygun fiyat garantisi ile İngiltere dil okulu fiyatlarına buradan ulaşabilirsiniz."
- H1 "İngiltere Dil Okulu Fiyatları"; tek H2 "İngiltere Dil Okulu Fiyatları 2027". Giriş ~200 kelime: şehirler, "fiyatlar her sene başında okullarca belirlenir, yıl içinde promosyon ve indirimlerle sunulur, okullar ücret değişikliğine gidebilir, 2027 yılı fiyatları aşağıda listelenmiştir, bunlar liste fiyatlarıdır; indirimli liste için tıklayın". Tablodan sonra yalnızca "* Başlayan Fiyatlarla." dipnotu.
- Tablo: 1 adet, 88 `<tr>` (84 okul satırı, 19 şehir, şehir hücresi rowspan'li), 7 sütun: Şehir | Dil Okulu (okul sayfasına link) | *Haftalık Eğitim Ücreti | *Haftalık Konaklama Ücreti | Fiyat Listesi (PDF ikonu) | İndirimli Ücretleri İncele (`/promosyonlar/ingiltere`) | Fiyat Teklifi Al (`/bilgi-istek-formu`). Örnek satır: Londra, St Giles London Central, 249 GBP, 226 GBP.
- Para birimi sayfa başına tek: İngiltere GBP, Amerika USD, Malta/İrlanda/Almanya EUR, Kanada CAD. Okul satırı sayıları: UK 84, Amerika ~25, Malta ~21, Kanada ~23, İrlanda ~22, Almanya ~28.
- Toplam fiyat, hafta seçimi, süre, ders saati yok; sadece "başlayan" haftalık ücret. Görünür "son güncelleme" yok; sayfa `og:updated_time` meta'sında tarih var (aşağıda 1.4).
- JSON-LD: yalnız BreadcrumbList (2. öğenin adı boş string). `Product`, `Offer`, `FAQPage`, `Table` yok. Hesaplayıcı yok, form sadece "Fiyat Teklifi Al" ikonu ve alt çubuk.
- Kelime ~1.000 (ana ~835).

#### C) Şehir sayfası: `/ingiltere-dil-okullari/londra` [D]
- Title: `Londra Dil Okulları | Global Yurtdışı Eğitim`. Description şablon artığı: "Dil Okulları İngiltere Londra Okullari". Canonical bozuk (bkz. 1.1).
- H1: "Londra Dil Okulları"; tek H3 tekrarı. İçerik: 6 seçimli filtre formu (eğitim türü, ülke, şehir, program türü) + okul kartları (Londra'da 33, kart = görsel + ad + "dil okulu bilgilerini görüntülemek için tıklayın") + sayfa altında tek editoryal paragraf (Londra 93 kelime, Brighton 73 kelime). Tablo yok, şema yok. Diğer şehirlere ve fiyat sayfalarına linkler.
- Kelime ~960, ama büyük kısmı filtre açılır listeleri ve kart metni.

#### D) Okul sayfası: `/ingiltere-dil-okullari/londra/st-giles-international-colleges` [D]
- Title: `{Okul} - {Şehir} | Global Yurtdışı Eğitim`. Description tek sabit şablon: "Global Yurtdışı Eğitim olarak, {Okul} - {Şehir} okulu bilgilerini, programlarını ve fiyatlarını en uygun tekliflerle 1989'dan beri size ücretsiz sunuyoruz." (okul sayfalarında ve yaz okulu okul sayfasında aynı).
- H1: `{Okul} - {Şehir}`. H2: `{Okul} {Şehir} Dil Okulu`. H3 iskeleti (hepsinde aynı): Neden {Okul}? / Programları / Olanakları / Aktiviteleri / Konaklama Seçenekleri (veya Alternatifleri) / Konumu Avantajları / Uluslararası Öğrenci Oranı (+ bazı okullarda Öğrenci Yaş Aralığı). Sonra H4 "İlgili Okullar" (aynı şehirdeki 17-33 okul linki).
- Sekmeler: Okul Bilgileri | Video (YouTube) | Harita | Bilgi İste (form).
- Tablo: 1 adet, "Ülke | Öğrenci Oranı" (10 satır x 2 sütun, örn. Japonya %15, Türkiye %13). Fiyat tablosu **yok**; sayfada fiyat geçmiyor (yalnız GBP/£ ve "haftalık" için 0-1 eşleşme).
- Editoryal kelime ~900 (Kings Londra 626, Kings Bournemouth 823). Tarih/son güncelleme yok. Okul yaşı ve ödül gibi olgusal ifadeler ("2024 yılında 100 farklı milliyetten 7000 öğrenci") var.
- JSON-LD yok, canonical yok, hreflang yok, `og:title` başlıktan hafif farklı.
- Görsel ~30 (sadece 1 alt'sız).

**Okul sayfaları arası metin tekrarı (kontrol edildi) [D]:** 6 kelimelik kalıp örtüşmesi (alt çubuk/form metni dışında):
- St Giles Londra ile Kaplan Londra: %16 (kalıp başlıklar ve ortak ifadeler), özdeş cümle 0.
- Kaplan Londra ile EC Brighton: %16, özdeş cümle 0.
- Aynı marka iki şehir (Kings Londra ve Kings Bournemouth): %21-26, özdeş cümle 0.
Yani metin el yazısı ve okul başına özgün; yalnızca başlık iskeleti ve marka giriş cümleleri tekrar ediyor. Çoğaltılmış/ince programatik içerik değil.

#### E) Yaz okulu [D]
- Ülke sayfası `/ingiltere-yaz-okulu`: başlık `İngiltere Yaz Okulu | İngiltere Yaz Okulları - Global Yurtdışı Eğitim`, ~4.700 kelime, H2: İngiltere Yaz Okulu / İngiltere Yaz Okulu ve Vize; H3: Faydaları, Program Seçenekleri, Konaklama, Kayıt Dönemi, Velilerimize, Global ile Yaz Okulu. 129 okul linki, 142 görsel, tablo yok, şema yok. Sayfa boyutu 206 KB, 1.9 sn tam yükleme (curl).
- Okul sayfası `/ingiltere-yaz-okulu/oxford/oxford-royale-academy-yaz-okulu`: ~1.400 kelime, aynı sabit description, fiyat yok.
- Fiyat içeriği blogda: `/blog/yurtdisi-yaz-okulu-fiyatlari` (~770 kelime, H3'ler: İngiltere, Aile Yanı Konaklamalı, Kampüs Konaklamalı, Standart/Akademik/Spor/Sanat Programlı), `/blog/kampus-konaklamali-yaz-okulu-fiyatlari` (tablo: "İngiltere Yaz Okulları | Haftalık : 995 GBP *", İsviçre 1.610 CHF, Fransa 990 EUR, Amerika 1.235 USD; yani ülke başına tek "haftalık başlangıç" rakamı).

#### F) Üniversite: `/ingiltere-universiteleri` [D]
~3.970 kelime, 17 H2 (UCAS, International Foundation, Year One, Work Placement, En İyi Üniversiteler, Evraklar, Üniversite Fiyatları, Konaklama ve Yaşam Maliyeti, Burs, Vize, Çalışma İzni, YÖK Denkliği...). Tek tablo: "En iyi 10 üniversite" (sıra, kuruluş yılı, öğrenci sayısı, akademisyen sayısı). Fiyat yalnız metin: "yıllık 13.000-14.000 Pound'dan başlayıp 25.000 Pound'a kadar". Üniversite başına ücret tablosu yok.

#### G) Promosyon: `/promosyonlar/ingiltere` [D]
277 kelime, 1 tablo (7 satır x 2): okul | şehir ve "Kampanya Bitiş" tarihi (31/12/2026, 01/01/2027, 19/12/2026). İngiltere'de 6 kampanya. Başlık: `İngiltere Dil Okulu Promosyonları | Global Yurtdışı Eğitim`. Fiyat sayfasındaki her satırdan bu sayfaya link var.

#### H) Öğrenci yorumları [D]
`/ogrenci-yorumlari` liste + detay sayfası ("Hilal Kaci | ILS Nottingham", ~510 kelime serbest metin). Detayda `<title>` boş. JSON-LD yalnız BreadcrumbList (Review/AggregateRating yok). Puan/yıldız yok.

#### I) Blog yazısı [D]
Örnek: `/ingiltere-dil-okullari/blog/ingilterede-yasam-maliyeti-nasildir` (canonical `/blog/ingilterede-yasam-maliyeti-nasildir`).
- Title: `{Soru/Başlık} | Global Yurtdışı Eğitim`. Description tek cümle (örn. "İngiltere'de dil eğitimine gitmeden önce yaşam masraflarını göz önünde bulundurmak önemlidir.").
- H1 + tek H2; ana metin ~530-770 kelime; görsel 17-24; tablo çoğunda yok (yaz okulu fiyat yazılarında var). JSON-LD yalnız BreadcrumbList. **Yazı sayfasında tarih, yazar, kategori yok**; tarih yalnız liste sayfasında. `og:updated_time` örnek yazıda `0000-00-00 00:00:00` (geçersiz).
- Aynı yazı iki URL'de (`/blog/...` ve `/{ülke}-dil-okullari/blog/...`), canonical `/blog/` olana.

### 1.4 Fiyat sunumu [D]

- Birim: **haftalık**, okul başına iki sayı (eğitim + konaklama). Sütun başlığındaki "*" dipnotu "Başlayan Fiyatlarla" (en düşük program/oda tipi), hangi kurs olduğu yazmıyor. St Giles Londra satırı: 249 GBP eğitim, 226 GBP konaklama. Okulun resmi PDF'ine (aşağıda) bakınca Brighton sayfasında haftalık £241 ile £541 arası kademeler var (hafta sayısına ve kurs tipine göre); tablodaki tek rakamın hangi program, şube ve kademe olduğunu doğrulamadım.
- Yıl etiketi tutarsız: H2 etiketleri İngiltere, Amerika, Kanada, İrlanda için **2027**; Malta ve Almanya için **2026**. PDF dosya adlarındaki yıl: İngiltere 58 adet `2027aralik` + 24 adet `2026aralik`; Amerika 13 + 12; Kanada 10 (2027) + 10 (2026) + 2 etiketsiz; İrlanda 13 + 8; Malta 17 (2026) + 2 (2024) + 1 (2025); Almanya 21 (2026) + 5 (2024). "aralik" = Aralık (December) olduğunu varsayıyorum [Ç].
- Tazelik (`og:updated_time` meta'sı, ekranda görünmüyor): İngiltere 2026-10-19, Amerika 2026-10-12, İrlanda 2026-10-12, Kanada 2026-10-13, Malta 2026-01-12, Almanya 2026-01-18.
- Kaynak ifadesi: her satırda okulun **kendi resmi broşür PDF'i** (örn. St Giles "COURSE DATES & PRICES 2027", 20 sayfa, Adobe InDesign, HTTP Last-Modified 5 Ekim 2026, Brighton sayfasında kayıt ücreti £88, "Number of weeks & price per week" tabloları). Yani fiyat kaynağı bağlantılı. Eski örnek: Star Exeter PDF'i `2026aralik`, Last-Modified 11 Ocak 2026. Sayfada "kaynak: okul fiyat listesi" yazan bir cümle yok [D, cümle araması].
- Promo tarihi: ayrı sayfada (`/promosyonlar/{ülke}`), satır başına bitiş tarihi, sayfa yalnız 6-7 okul listeliyor. Ana fiyat tablosunda promo tarihi yok.
- Giriş metni "liste fiyatları" ve "okullar yıl içinde ücret değiştirebilir" uyarısı var; "teklif için iletişime geçin" CTA'sı her satırda.
- Hesaplayıcı yok; toplam maliyet (hafta x ücret + kayıt + materyal + transfer) hesaplanmıyor.

### 1.5 Blog [D]

- Liste: `/blog` + 46 sayfa, 10 yazı/sayfa, her kartta başlık + tarih + 1-2 cümle + "Devamını gör". Kategori sayfası, etiket, yazar yok. Liste sırası tarih sırası değil (örn. 1. sayfada 16 Mar 2026, 2 Mar 2026, 9 Şub 2026, 29 Ara 2025, **15 Ağu 2025**, 26 Ara 2025...). Çektiğim 7 liste sayfasından (`/blog`, sayfa 2, 3, 4, 5, 23, 46; çakışmalar atılınca 64 tekil tarihli yazı) en yeni 20:

| Tarih | Başlık |
|---|---|
| 2026-05-05 | Cambridge Üniversitesi'nden Mezun Olan Ünlüler |
| 2026-04-27 | Yurtdışında İngilizce Öğrenirken Sosyalleşme Yöntemleri |
| 2026-03-16 | Türkiye'nin En İyi Üniversiteleri 2026 |
| 2026-03-02 | Dünyanın En İyi Üniversiteleri 2026 |
| 2026-03-02 | Akademik Program Sunulan Yaz Okulu Fiyatları |
| 2026-02-28 | İngilizlerle Daha İyi İletişim Kurmak İçin 7 Altın Kural |
| 2026-02-23 | Kampüs Konaklamalı Yaz Okulu Fiyatları |
| 2026-02-11 | Aile Yanı Konaklamalı Yaz Okulu Fiyatları |
| 2026-02-09 | Yurtdışı Yaz Okulu Fiyatları |
| 2026-01-23 | İngilizcenizi Geliştirebileceğiniz En İyi Filmler |
| 2026-01-08 | Times Higher 2026 Dünya Üniversite Sıralaması |
| 2026-01-03 | 2026 Pasaport Ücretleri |
| 2025-12-29 | İngiltere'nin En İyi Liseleri 2026 |
| 2025-12-26 | İngiltere'nin En İyi GCSE Liseleri |
| 2025-12-26 | İngiltere'nin En Başarılı GCSE Liseleri 2025 |
| 2025-12-25 | İngiltere'nin En İyi A Level Liseleri |
| 2025-12-24 | İngiltere'nin En Başarılı IB Liseleri 2025 |
| 2025-12-20 | İngiltere'nin En İyi Liseleri 2025 |
| 2025-12-20 | İngiltere'de Lise Eğitimi Hakkında Bilgiler |
| 2025-11-24 | Akademik İngilizce Nedir? |

- Sınırlama: 46 sayfanın yalnız 5'ini + 23. + 46. sayfayı çektim; yeni yazı eski sayfalara gizlenmiş olabilir ama liste en yeni tarihleri başta gösteriyor. Son yazı **5 Mayıs 2026** (6 ay önce) [D, örnek içinde]. Örnekte yıl dağılımı: 2026: 12, 2025: 13, 2024: 16, 2023: 14, 2022: 4, 2021: 5.
- Kadans: son 12 ayda (örnekte) en az 20 yazı, ama kümeler halinde (Aralık 2025'te 7 lise yazısı, Şubat-Mart 2026'da 5 yaz okulu/sıralama yazısı); Mayıs 2026'dan sonra görünür yazı yok.
- Konular: üniversite sıralamaları (QS, Times, URAP; **her yıl yeni URL**: "2022/2024/2025/2026" ayrı yazılar), pasaport ücretleri (2022-2026 ayrı yazılar), İngiltere lise listeleri (GCSE, A Level, IB, genel), sınavlar (IELTS/TOEFL tarih-ücret), vize, yaz okulu fiyatları, okul tanıtımları (Kaplan Pathways, ONCAMPUS), akademik terimler (GPA, Erasmus, Analysis Essay), eğlence/İngilizce tavsiyesi. Eski yıllık yazılar silinmeden duruyor (parçalanmış otorite).
- Uzunluk 530-780 kelime (fiyat yazıları 770-1.050). Yazılar güncelleniyor mu: görünür tarih yok, `og:updated_time` yazıda 0000 ya da liste tarihi ile aynı (yaz okulu fiyat yazıları 2026-02/03). Yıllık kopya yazı üretiyorlar, yerinde güncelleme değil.

### 1.6 gyde zayıflıkları (bizim geçebileceğimiz noktalar)

1. Sitemap 2018'lik, robots.txt'deki sitemap adresi 404, sitemap URL'lerinin büyük kısmı 301. Tarama bütçesi israfı, yeni sayfalar keşfedilmiyor [D].
2. Tüm şehir sayfalarında bozuk canonical + sabit meta description ("Dil Okulları İngiltere Londra Okullari") [D, 2 şehir].
3. Fiyat sayfalarında çift eğik çizgili canonical; BreadcrumbList'te boş ad; sayfa başına 250'den fazla ikon görsel, alt'sız [D].
4. Fiyat yalnız "haftalık başlangıç"; toplam maliyet, süre, hafta seçimi, kayıt/materyal/transfer yok; 6 ülke dışında fiyat sayfası yok; yıl etiketi ülkeler arasında 2026/2027 karışık, PDF'lerin 2024-2026 etiketli olanları duruyor [D].
5. Okul, şehir, ülke ve yaz okulu sayfalarında hiç JSON-LD yok (Course, Offer, LocalBusiness, FAQPage, Review yok); yalnız Organization (ana sayfa) ve BreadcrumbList [D].
6. Yorum: sitemap'te yalnız 16 sayfa, puan/şema yok, detay sayfasında boş title [D].
7. Mobil/hız: lazy-load yok, 26 script, jQuery+Bootstrap [D]; gerçek CWV ölçülmedi.
8. İletişim: sayfa başına 1 WhatsApp, `tel:` linki yok, form 8 alanlı + KVKK + reCAPTCHA (uzun) [D].
9. Şehir sayfaları ince: filtre + kartlar + 73-93 kelimelik tek paragraf [D].
10. Blog yazıları tarihsiz/yazarsız, `og:updated_time` geçersiz; yıllık kopya yazılar; son yazı 5 Mayıs 2026 [D].
11. Telif: copyright satırı "2022", `sameAs` içinde ölü Google+ [D].
12. Sunucu tarafı AI botlarına tam engel (Claude, Perplexity, ChatGPT-User, OAI-SearchBot) [D]; AI özetlerinde alıntılanma şansı düşük [Ç].

### 1.7 gyde: marka, şehir, ülke kapsamı

**Ülkeler (dil okulu, sitemap 36):** Almanya, Amerika, Arjantin, Avustralya, Avusturya, Belçika, Brezilya, Çin, Fas, Fransa, Galler, Güney Afrika, Güney Kore, Hollanda, İngiltere, İrlanda, İskoçya, İspanya, İsviçre, İtalya, Japonya, Kanada, Kolombiya, Küba, Letonya, Malta, Meksika, Mısır, Peru, Portekiz, Rusya, Tayvan, Ukrayna, Ürdün, Yeni Zelanda, Yunanistan.
**Şehir sayısı (dil okulu):** sitemap 253 ülke/şehir kombinasyonu (Amerika 51, İngiltere 39 [canlıda 38], Almanya 15, Fransa 15, İspanya 15, Avustralya 12, İtalya 12, Kanada 11, Malta 9, İrlanda 9...). Yaz okulu 12 ülke / 77 şehir; lise 4 ülke / 34 şehir; sertifika 9 ülke / 29 şehir; üniversite İngiltere / 23 şehir.
**İngiltere şehirleri (canlı, 38):** Londra, Cambridge, Oxford, Bournemouth, Brighton, Manchester, Bristol, Liverpool, Canterbury, Bath, Belfast, Birmingham, Broadstairs, Bury St Edmunds, Cardiff, Cheltenham, Chester, Chichester, Colchester, Eastbourne, Edinburgh, Exeter, Hastings, Jersey, Leeds, Margate, Newcastle, Nottingham, Norwich, Plymouth, Portsmouth, Ramsgate, Reading, Sheffield, Shrewsbury, Southampton, Stratford upon Avon, Saint Agnes, Torbay, Totnes, Woking, Worcester, Worthing, York.

**Dil okulu markaları (150, sitemap'teki 195 slug'dan; marka adı slug'dan türetildi, bayat olabilir):**
Ability English, Accent Francais, Accord Ecole de Langues, ACET Active Centre of English, Actilingua Academy, AIL Academia Internacional de Lenguas, Alexander the Great, Alpadia Language Schools, Alpha School of English, Amira Language School, Anglo Continental, Anglolang Academy, Asana School of English, ATC Language Schools, Atlantic Language School, Atlas Language School, Azurlingua Ecole de Langues, Bay Language Institute, Bell English, BELS Business English Language School, Berlitz International Schools, BLC Dutch School, Bloomsbury International, BLS English, Bridge Mills Language Centre, Bristol Language Centre, British Study Centres, Brooklyn School of Languages, Browns Language Schools, BWS Germanlingua, California Language Academy, Cambridge Academy of English, Caminhos Language Centre, Campus International de Cannes, Capital School of English, CCEL College, CDC Carl Duisberg Centrum, Celt School of English, Celtic English Academy, Central School of English, Centro Giacomo Puccini, Centro Italiano, CES Centre of English Studies, CESC, Chamber College, Chichester College, Churchill House School of English, CIA Centre International d'Antibes, CIAL Centro de Linguas, CIEL Centre International d'Etudes de Langues, CLLC College, Clubclass Language School, Colon Language Center, Concorde International, Converse International School, Cork English College, Cosmocollege, CREF Language School, Derzhavin Institute, Dialoge Sprachschule, Dialogo Language School, DID Deutsch in Deutschland, Easy School of Languages, EC English, Eckersley School of English, Ecole France Langue, ECSL East Coast School of Languages, Educa Language Center, ELC English Language Centre, ELS Language Centers, Embassy English, Emerald Cultural Institute, Enforex Spanish School, English in Chester, English in Margate, Enjoy Language School, ESE European School of English, ETC International College, Eurocentres, Europass Centro Studi Europeo, Excel English, Fast Forward Institute, FLS International Schools, Frances King School of English, French in Normandy, Galway Cultural Institute, Genki Japanese School, Glasgow School of English, Global Village English Centres, GLS German Language School, Griffith College, Guilford College, Harven School of English, Hilderstone College, Horizonte Sprachschule, Humboldt Institut, ICTQ Centre for English, IFALPES Institut Francais des Alpes, ILA Institut Linguistique Adenet, ILAC International Academy, ILM Istituto Linguistico Mediterraneo, ILS English, ILSC Education Group, Inlingua International Schools, Institut Destination Langues, Instituto de Idiomas Ibiza, Instituut Jeroen Bosch, International House, INTO Education Higher, Island Vibe Language School, Istituto Venezia, Kaplan International Colleges, Kensington Academy of English, Kings Education, Kingsway English Centre, Kudan Institute, L'Italiano Porticando, LAL Language Centres, Language Specialist, Langue Onze, Lewis School of English, Lexis Language School, Liden Denz Institute, Lila Academy, Linguaviva Language School, Link School of English, Liverpool School of English, Loxdale English Centre, LSC London School of Commerce, LSF Language School in France, LSI International, Mackdonald Language Academy, Malaca Instituto, Manchester Central School of English, Mandarin House, Mandarin Rocks, Meridian School of English, Metropolitan College, MLS International College, Mosaico Idiomas, Navitas English, New College Group, New England School of English, Novamova Language Schools, Nueva Lengua Spanish School, NZLC Language Centres, OISE, OISE Language Coaching, Olinda Language School.
(Sitemap'te alfabetik devam eden diğer ~45 slug: Oxford International Schools, Pilgrims English, Regent Language Training, Rennert Bilingual, Select English, Sprachcaffe Languages Plus, Stafford House School of English, St Giles International Colleges, Tamwood Language Centres, TLG The Language Gallery, Wimbledon School of English, Welc Waterford English Language Centre vb.)

**Canlı Londra listesinde (33, doğrulandı) sitemap'te olmayanlar:** Bayswater College, Berlitz, Burlington School of English, Docklands Academy, English Path Canary Wharf, ES World, Frances King, Islington Centre for English, Kaplan London 30, KKCL English, Lexis, NACEL, ... (toplam 20).
**Diğer programlar (sitemap):** lise 51 (Abbey College, Bellerbys, Brighton College, CATS, Clifton College, Hurtwood House, Mill Hill, Wells Cathedral School, Appleby College, Ridley College, College du Leman...), üniversite 34 İngiltere (Anglia Ruskin, Bournemouth, Brunel, Coventry, Kingston, Warwick, Birmingham, Bristol, Leeds, Surrey, UEA...), sertifika 37 (Le Cordon Bleu, Istituto Marangoni, Domus Academy, NYFA, UC Berkeley/UCLA/UCSD/Irvine, Humber, Seneca, George Brown...), yaz okulu 135 (Oxford Royale, Cambridge University, Eton, Harrow, Trinity College Dublin, Yale, McGill, UBC, Humboldt, Alpadia...), executive English 5.

---

## 2. atlas: atlasedu.com

### 2.1 Teknik zemin [D]

- Cloudflare önde (`server: cloudflare`); sitemap PHP üreticisiyle yapılmış, arka uç teknolojisini doğrulamadım [Ç]. HTML 50-130 KB (blog listesi 455 KB tek sayfa), curl TTFB 0.21-0.31 sn. 17-20 script + 11 satır içi, 2-4 CSS. İncelenen okul sayfasında `viewport` içinde `user-scalable=no, maximum-scale=1` (erişilebilirlik kusuru).
- robots.txt (Last-Modified Jan 2020): `User-agent: *` ve 11 `Disallow` (`/kasa/`, `/admin/`, `/doviz/`, `/sources/`, `/api/`, `/kasa_eski/`, `/konaklama/`, `/yeni/`, `/ua/`, `/dokumanlar/`, `/musiad/`). **`Sitemap:` satırı yok.** AI botlarına engel yok.
- sitemap.xml: "PHP-sitemap-generator" (tarayıcı çıktısı), yorum satırında "3215 total pages". **Tüm URL'lerde `lastmod = 2026-11-09` (üretim günü), `changefreq weekly`, `priority 1`** (yani sinyal değeri yok).
- Sitemap çöp içeriyor: 220 `/cdn-cgi/l/email-protection` URL'si, kırık dış linkler (`https://atlasedu.com/www.ets.org/...`, `tel:`, `javascript:;`, `%s`, `#`) yaklaşık 25, `/../indirimler/...` altında 34 dosya. Gerçek sayfa sayısı ≈ 2.970 [Ç: sayım kural tabanlı].
- www → non-www 301, ama ana sayfa canonical'ı `https://www.atlasedu.com/` (yönlendirilen adres). Alt sayfaların çoğunda canonical hiç yok [D]. `/dil-okullari/ingiltere` (eğik çizgisiz) **404**, eğik çizgili çalışıyor.
- Her sayfada **iki H1**: site geneli "ATLAS YURTDIŞI EĞİTİM - 37. YIL" + sayfa başlığı. Meta description'lar çoğunda boş ya da site geneli şablon ("Yurtdışı Eğitim 37. yıl, Yurtdışı Dil Okulu, Ücretsiz Danışmanlık. Çağrı Merkezi 0212 249 53 10"), okul sayfalarında ~250 karakterde cümle ortasında kesiliyor. `meta keywords` hâlâ dolduruluyor. `og:`/Twitter etiketi yok. JSON-LD hiçbir örnekte yok (home, ülke, şehir, okul, üniversite, blog, yorum, şube, şehir rehberi, fiyat sayfaları: çektiğim 23 HTML sayfasının hiçbirinde).
- Her sayfada 13 `tel:` linki (15 şubenin telefonu), 2-3 WhatsApp linki, yapışkan alt çubuk yok. İletişim formu `/statik/bilgi-istek/` ayrı sayfada: alanlar son_ziyaret, egitim_turu, sure, dil_seviyesi, sehir, aranmak_istedigi_saat, isim, email, telefon, ozel_istek + reCAPTCHA (10 alan).

### 2.2 URL envanteri (sitemap, 3.215 giriş) [D]

| Desen | Sayı | Ne |
|---|---|---|
| `/dinamik/{slug}` | 777 | ülke rehberi, üniversite tanıtımı, öğrenci hikayesi, duyuru (çoğu blog/sayfa ile aynı kayıt: 398 kesişim; 301 tanesi yalnız burada) |
| `/blog/{slug}` | 479 | aynı içeriğin canonical'ı |
| `/sayfa/{slug}` | 101 | kurumsal + üniversite rehberleri (canonical /blog/'a) |
| `/butun/{slug}` | 10 | haber |
| `/okullar/{ülke}/{şehir}/{kurum}` | 587 | üniversite, kolej, TAFE vb. (559 tekil ad, 17 ülke) |
| `/okullar/{ülke}/{şehir}`, `/okullar/{ülke}`, kök | 254 | |
| `/dil-okullari/{ülke}/{şehir}/{okul}` | 246 | **dil okulu sayfası** (122 tekil etiket) |
| `/dil-okullari/{ülke}/{şehir}` | 78 | şehir (İngiltere 25, Amerika 24, Kanada 7, Avustralya 7...) |
| `/dil-okullari/{ülke}`, kök | 13 | 12 ülke |
| `/atlas_fiyat_listeleri/*.pdf` | 43 | **fiyat PDF'leri**: 13 dil okulu ülke PDF'i, 6 özel kurs (iş/hukuk/executive/öğretmen), 7 sertifika, 2 master, üniversite listesi, yıllık üni+master giderleri, 13 yaz okulu |
| `/../indirimler/*` | 34 | okul promosyon broşürü (29 PDF + JPG) |
| `/statik/*` | 6 | fiyatlar, indirimli-okullar, bilgi-istek, iletişim... |
| `/ogrenci-yorumlari/` | 125 | öğrenci hikayeleri |
| `/universitelerden-secmeler/` | 60 | üniversite haberleri/röportajları |
| `/dil-okullarindan-secmeler/` | 57 | dil okulu tanıtım yazıları (okul sponsorlu içerik) |
| `/sehir-rehberi/` | 46 | şehir rehberleri |
| `/etkinlik/` | 23 | okul temsilcisi görüşme etkinlikleri |
| `/subeler/` | 15 | şube sayfaları (İstanbul Levent, Taksim, Kadıköy, Nişantaşı, Ankara, İzmir, Antalya, Kayseri, Bodrum, Konya, Samsun, Çanakkale, Adana, Melbourne, Sydney) |
| `/duyuru/`, `/ulkeler/` | 6 + 4 | |
| çöp (cdn-cgi, dış link, tel:) | ~245 | |

**Tekrar [D]:** `/dinamik/malta-da-dil-egitimi/`, `/blog/malta-da-dil-egitimi/` ve `/sayfa/japonya-da-universite-egitimi/` ile `/dinamik/japonya-...` aynı gövdeyi veriyor; ikisinde de canonical `/blog/` olana. dinamik ile blog slug kesişimi 398, dinamik ile sayfa 91; birleşim 870 tekil slug. Yani 3.215 girişin yaklaşık 870'i tekil makale, geri kalanı ya kopya ya program sayfası ya da çöp.
**Fiyat sayfaları:** HTML ülke fiyat sayfası yok; `/statik/fiyatlar/` yalnız PDF linkleri (151 kelime). Fiyat sinyali PDF'ler ve `/statik/indirimli-okullar/`.

### 2.3 Şablon anatomisi

#### A) Ülke sayfası `/dil-okullari/ingiltere/` [D]
Title: `İngiltere Dil Okulları - Atlas Yurtdışı Eğitim Danışmanlığı`; **description boş**; H1 (ikinci): "Temsilcisi Olduğumuz İngiltere Dil Okulları". İçerik yalnız 25 şehir linki, ~45 kelime. Gerçek "pillar" metin `/dinamik/ingiltere-de-ingilizce/` ve benzerlerinde. Şema, canonical yok.

#### B) Şehir sayfası `/dil-okullari/ingiltere/london/` [D]
Title: `İngiltere - London Dil Okulları - Atlas Yurtdışı Eğitim Danışmanlığı`; description 1 cümle ("Londra'daki en fazla dil okulu seçeneğini sizlere ücretsiz danışmanlık hizmeti ile sunuyoruz...") + keywords; H1: "Temsilcisi Olduğumuz Dil Okulları - İngiltere - London". 17 okul linki, ~90 kelime. Tablo yok.

#### C) Okul sayfası `/dil-okullari/ingiltere/london/St--Giles-1/` [D]
- URL kirliliği: büyük harf, `--`, sondaki tire, `-1` eki (`St--Giles-1`, `Kaplan-International-College---Covent-Garden-`).
- Title: `{Okul} ({Şehir} / {Ülke}) - Atlas Yurtdışı Eğitim Danışmanlığı`. Description okula özel ilk paragrafın ilk 250 karakteri (cümle ortasında kesik). Bazı okullarda boş (Kings Brighton, University of Bath).
- H1 ikincisi: `{Okul} (İngiltere/London)`. H3 iskeleti (H2 yok): Hakkında Genel Bilgiler (mini tablo: Okul Tipi, Lokasyon, Kapasite, Sınıf Sayısı, Sınıf Mevcudu, Alt Yaş Sınırı) / Neden {Okul}? / (Neden {Şehir}?) / Ayrışan Özellikler / Sunulan Programlar / Dil Seviyeleri / Sosyal Aktiviteler / Double Banking / Akreditasyon ve Ödüller / İmkanlar / Konaklama Alternatifleri.
- Editoryal kelime ~600-700 (okul metni bölümünün sayımı; sayfa toplamı mega menü metni yüzünden 900-1.050 görünür). Aynı marka iki şehir (Kings Londra ve Brighton): 6-gram örtüşmesi **%40-43**; farklı markalar (St Giles ve Kaplan) %6-8. Özdeş cümle 0.
- Fiyat sayfada yok; metin "fiyat teklifi için ofis, form ya da WhatsApp". Altta "İndirim Dosyası / Atlas Fiyat Listeleri / İndirimli Okullar Listesi" menüsü her sayfada PDF'lere gidiyor.
- Eski olgular: "2015 Queen's Award", "2018 Yılın Merkezi" (St Giles). Görsel 38 (34 alt'sız). Tarih ya da güncelleme satırı yok.

#### D) Üniversite/kurum sayfası `/okullar/ingiltere/bath/University-Of-Bath-/` [D]
Title: `University Of Bath (Bath / İngiltere) - Atlasedu`; description ve keywords **boş**; H1: "University Of Bath (İngiltere/Bath)"; **ana metin 17 kelime** ("Okul Bilgisi" sekmesi boş). Ülke sayfası `/okullar/ingiltere/` yalnız kurum adı listesi (53 tablo, ~410 kelime). 587 benzer sayfa = ince/boş şablon.

#### E) Ülke rehberi makalesi `/dinamik/malta-da-dil-egitimi/` = `/blog/malta-da-dil-egitimi/` [D]
Title: `Malta'da dil eğitimi | Malta Dil Okulları ve Güncel Fiyatlar - Atlasedu`; description ilk paragraf (~250 karakterde kesik); H1 aynı; ~1.850 kelime; tablo yok (başlığa rağmen fiyat içeriği yok, PDF'e yönlendiriyor); sayfa sonu **"Bu yazı 05/10/2026 tarihinde güncellenmiştir"**. "Mayıs 2004 / Ocak 2008" gibi eski tarihler metinde. JSON-LD yok.
`/blog/italya-da-universite-egitimi-italya-universiteleri/`: ~3.220 kelime, H2 tek ("İtalya'da Üniversite Eğitimi"), "güncellenmiştir 18/10/2026".

#### F) Maliyet makalesi `/blog/karsilastirmali-maliyetler-ile-yurtdisinda-egitim/` [D]
Title `2027 İçin Maliyet Karşılaştırması - Atlasedu`, ~1.380 kelime, **2 tablo** (8 satır x 4 sütun: ülke, vize harcı, zorunlu sağlık, 1 yıllık toplam; ikinci tablo: gösterilecek tutar, bekleme şartı, öğrenim ücreti dahil mi), "güncellenmiştir 30/08/2026". Örnek rakamlar: Birleşik Krallık vize 558 GBP + sağlık 776 GBP/yıl = 1.722 GBP; Kanada gösterilecek tutar 23.448 CAD (1 Eylül 2026'dan itibaren), Almanya bloke hesap 11.904 EUR. Metinde "IRCC bu tutarı her yıl 1 Eylül'de Statistics Canada verilerine göre güncelliyor" gibi kaynak adı geçiyor ama tabloda kaynak linki yok [D]. Bu, Atlas'ın en güçlü maliyet içeriği ve **güncel**.

#### G) Şehir rehberi `/sehir-rehberi/dublin/` [D]
Title `Dublin - Atlasedu`; ~390 kelime; canonical var; "güncellenmiştir **01/10/2014**" (12 yıl eski). 45 şehir rehberi bu şablonda.

#### H) Şube sayfası `/subeler/atlas-izmir-subesi/` [D]
~96 kelime ("İzmir Ofis Ekibimiz"), description site geneli, LocalBusiness şeması yok, 14 `tel:` + 4 WhatsApp linki.

#### I) Öğrenci yorumu `/ogrenci-yorumlari/furkan-asaga-melbourne-de/` [D]
Başlık `Furkan Aşağa Melbourne'de - Atlasedu`, ~55 kelime ana metin, canonical var, "güncellenmiştir 25/01/2024"; description hikayenin ilk paragrafı. Yıldız puanı, Review şeması yok. 125 yorum sayfasının çoğu bu inceliğte (örnek: 1) [Ç: 1 örnek, genelleme].

#### J) İndirimli okullar `/statik/indirimli-okullar/` [D]
Başlık "İndirimli Okullar", description boş. ~840 kelime; **19 tablo / 85 satır**, her tablo bir ülke (Amerika, İngiltere, Avustralya...), sütunlar: "Okul Adı | Geçerlilik Tarihi" (62 satır 31 Aralık 2026, 11 satır 15 Aralık 2026, 6 satır 31 Ocak 2027, 4 satır 30 Kasım 2026...). Her satır okulun resmi indirim broşürüne (PDF/JPG) bağlı. Uyarı metni: "İndirimli dil okulu fiyatları okulların kendi belirttiği fiyatlardır ve bütün sorumluluk kendilerine aittir." Bu, Atlas'ın promo-tarihi kalıbı.

### 2.4 Fiyat sunumu [D]

İncelenen 2 PDF (HEAD + pdftotext):

1. `/atlas_fiyat_listeleri/ingiltere-dil-okullari-fiyat-listesi.pdf`: 1,38 MB, 5 sayfa A4 yatay, **Microsoft Excel'den dışa aktarım**, HTTP Last-Modified **13 Ekim 2026**, PDF ModDate 14 Ekim 2026. Başlık "İNGİLTERE İNDİRİMLİ DİL OKULLARI" (yani tam liste değil, indirimli alt küme). 8 şehir tablosu (Bournemouth, Brighton, Bristol, Cambridge, Liverpool, Londra, Manchester, Oxford), 89 fiyat satırı, 31 okul etiketi. Sütunlar: Okul | Haftalık Ders Saati (20/25/28/30) | **4, 8, 12, 24, 36 hafta toplam eğitim ücreti (GBP)** | Promosyon Bitiş Tarihi | Konaklama Türü (Homestay Single HB, yurt vb.) | Aylık (4 hafta) konaklama ücreti | Kayıt ücreti | Konaklama bulma ücreti | Materyal | Havaalanı karşılama. Para birimi GBP, haftalık değil **toplam**; yıl etiketi başlıkta yok (tarihler 2026-2027'ye işaret ediyor).
   - Tazelik sorunu: 80 tarihli promosyon satırından **48'i bugün (10 Kasım 2026) itibarıyla süresi dolmuş** (en erken 31.08.2026), 32'si geçerli, 9 satırın tarihi yok. Dosya 13 Ekim'de güncellenmiş ama süresi biten promosyonlar çıkarılmamış.
   - Veri kalitesi: Excel ondalık hataları ("1,17 / 2,19 / 3,195" The English Language Centre Brighton satırında 1.170 yerine; "1044,4").
   - PDF indexlenebilir; önceki rapora göre "ingilterede dil okulu fiyatları" aramasında PDF 1. sırada (önceki rapor, ben doğrulamadım).
2. `/atlas_fiyat_listeleri/yillik-universite-master-programlari-egitim-giderleri.pdf`: 128 KB, 1 sayfa, **Last-Modified 16 Şubat 2020, oluşturma 26 Ocak 2018**. Aralıklar: eğitim İngiltere £5.000-25.000, Amerika $10.000-50.000, Kanada CAD 12.000-40.000, Avustralya AU$ 14.000-40.000; konaklama £3.600-11.500...; "Toplam" £11.400-37.400, $21.450-66.800, CAD 23.700-47.400, AU$ 27.800-51.300 (sütun eşlemesi pdftotext düzeninden, ±). Yani üniversite maliyet PDF'i 6 yıllık.

Diğer fiyat sinyalleri: `/statik/indirimli-okullar/` (yukarıda), maliyet makalesi (2027 için vize/sağlık/gösterilecek tutar), ülke PDF'leri (13 dil okulu, 13 yaz okulu, 7 sertifika, 2 master). Hiçbirinde hesaplayıcı yok. Fiyat kaynağı: okulların kendi beyanı ("bütün sorumluluk kendilerine aittir").

### 2.5 Blog [D]

- `/blog/` tek sayfa, 468 tarihli yazı (tarih gg/aa/yyyy, azalan sıra), sayfalama yok, 455 KB HTML. Başlık: "Blog Kategorisindeki Yazılar". Kategori sayfası yok; sözde kategoriler ayrı prefix'ler: duyuru, etkinlik, universitelerden-secmeler, dil-okullarindan-secmeler, sehir-rehberi, ogrenci-yorumlari.
- Yıl dağılımı: **2011: 223** (muhtemelen toplu içe aktarma tarihi [Ç]), 2020: 42, 2016: 27, 2014: 27, 2015: 26, 2018: 21, 2012: 17, **2025: 15**, 2021: 12, 2019: 11, 2017: 10, **2024: 9**, **2026: 8**, 2022: 8, 2023: 7, 2013: 5.
- En yeni 20 yazı:

| Tarih | Başlık |
|---|---|
| 2026-09-13 | Hangi İngilizce Sınavına Girmeliyim? |
| 2026-09-06 | Yılın Acentası Ödülü 2026'da da Atlas'ın |
| 2026-08-30 | 2027 İçin Maliyet Karşılaştırması |
| 2026-08-22 | Eylül Başlangıcını Kaçıranlar için: Ocak dönemi |
| 2026-08-16 | Yola Çıkmadan Önce: Ülke Ülke Varış Kontrol Listesi |
| 2026-04-28 | Geleceğin Teknolojisini Yerinde Öğrenmeye Hazır Mısın? |
| 2026-03-19 | Arjantin'de Üniversite Eğitimi |
| 2026-01-16 | Rome University of Fine Arts RUFA Ofisimizde Öğrencilerle Buluşuyor |
| 2025-10-14 | Avustralya Öğrenci Vizelerinde Dil Yeterlikleri Güncellendi |
| 2025-10-13 | İtalya'da Yaz Okulları ve Kısa Dönem Programlar |
| 2025-10-13 | İtalya'da İtalyanca Üniversite Eğitimi |
| 2025-10-13 | İtalya'da Yüksek Lisans Bölümler ve Başvuru Koşulları |
| 2025-10-13 | İtalya'da Ekonomi İşletme ve Sosyal Bilimler Eğitimi |
| 2025-10-13 | İtalya'da Hukuk Eğitimi |
| 2025-10-13 | İtalya'da Mimarlık Eğitimi |
| 2025-10-13 | İtalya'da Mühendislik Eğitimi |
| 2025-10-13 | İtalya'da Hazırlık Eğitimi (Foundation) |
| 2025-10-12 | İtalya'da İtalyanca ve İngilizce Tıp Eğitimi |
| 2025-09-13 | İtalya Sınav Sisteminde Büyük Değişiklik |
| 2025-09-02 | Yılın Acentası Ödülü 2025'te de Atlas'ın |

- Kadans: 2026'da 8 yazı (Ocak 1, Mart 1, Nisan 1, Ağustos 3, Eylül 2), son yazı 58 gün önce. Ekim 2025'te 10 yazılık İtalya küme yayını (konu kümesi stratejisi [Ç]).
- Konular: ülke bazlı üniversite rehberleri (Finlandiya, Arjantin, Hollanda, Letonya, Çekya, Macaristan, İtalya...), burs (36 slug), vize (23), sınav, MBA, work and travel, okul tanıtım advertorial'ları ("{Okul} ile Hayalindeki Eğitimi Yaşa"), etkinlik davetleri, ödül duyuruları.
- Yazılar **yerinde güncelleniyor** (sayfa altında "güncellenmiştir" tarihi: Malta 05/10/2026, İtalya 18/10/2026, maliyet 30/08/2026), ama liste tarihi ilk yayın tarihi olarak kalıyor [D, 3 yazı]. Uzunluk 1.380-3.220 kelime (ülke rehberleri), şehir rehberi 390, yorum 55.
- Yazı sayfasında yazar ve şema yok.

### 2.6 atlas zayıflıkları

1. Sıfır JSON-LD, sıfır OG/Twitter, 2 H1 her sayfada, boş/kesik/site geneli meta description'lar [D].
2. Sitemap kendi kendini işaretlemiyor (robots.txt'te yok, tüm lastmod bugün, 220 cdn-cgi + kırık dış linkler) ve ~870'lik tekil içeriğe karşı 3.215 giriş [D].
3. Canonical karmaşası: ana sayfa canonical'ı www (yönlendirilen host); şehir/okul/üniversite sayfalarında canonical yok; aynı makale 3 prefix altında [D].
4. Üniversite katmanı boş: 587 `/okullar/...` sayfası, örnekte 17 kelime, description yok [D, 1 örnek + ülke sayfası; genelleme Ç].
5. Fiyat: yalnız PDF ve Excel dışa aktarımı; hata ve süresi dolmuş promosyon (80 tarihten 48'i); üniversite maliyet PDF'i 2020; HTML fiyat sayfası yok; hesaplayıcı yok [D].
6. Okul sayfasında fiyat yok, CTA'lar mega menü + 13 telefon; form ayrı sayfada, 10 alan [D].
7. Şehir/ülke sayfaları çok ince (45-90 kelime), URL'ler kirli (`St--Giles-1`), aynı marka şehirleri arasında %40+ metin tekrarı [D].
8. Blog tarihleri güvenilmez (223 yazı 2011 damgalı), son 12 ayda 8 yazı; yorum sayfaları 55 kelime [D].
9. Şube sayfaları LocalBusiness şeması olmadan 96 kelime [D].
10. Eski olgular (2015/2018 ödülleri, Dublin rehberi 2014) [D].

### 2.7 atlas: marka, şehir, ülke kapsamı

**Dil okulu ülkeleri (sitemap /dil-okullari/):** İngiltere (76 okul sayfası), Amerika (60), Avustralya (40), Kanada (27), İrlanda (23), Malta (8), Yeni Zelanda (4), İskoçya (2), Güney Afrika (2), Güney Kore (2), Almanya (1), Fransa (1). 78 şehir sayfası (İngiltere 25, Amerika 24, Kanada 7, Avustralya 7, Malta 4, İrlanda 4...). PDF fiyat listesi ayrıca Dubai, İspanya, İtalya, İsviçre, Yeni Zelanda için de var.
**Üniversite/kurum ülkeleri (/okullar/, 587 sayfa):** İngiltere 146, Avustralya 119, Amerika 93, Kanada 62, Polonya 46, Ukrayna 41, İtalya 30, Rusya 17, Belarus 9, İrlanda 6, Malta 5, Almanya 4, Hollanda 3, İskoçya 2, İsviçre 2, Güney Kore 1, İsveç 1; 172 ülke/şehir kombinasyonu.
**Şehir rehberi (45):** Calgary, Cork, Dublin, Portland, Torbay, Washington DC, Canterbury, Oxford, Cambridge, Amsterdam, Valletta, San Francisco, Sydney, Melbourne, Brisbane, Toronto, Boston, Manchester, Devon, New Haven, Vancouver, Roma, Barselona, Los Angeles, Auckland, Brighton, New York, Londra...

**Marka listesi (dil okulu, 122 tekil etiketten yinelenenler birleştirilmiş, ~80):** ATLAS Language School, Albright Institute, Alpha College of English, Apollo Language Centre, Atlantic Language, Australian Institute of Professional Technique, BEET Language Centre, Bayswater College, Bell, Boston University, British Study Centres, Browns English Language School, CES (Centre of English Studies), CLLC, Celtic English Academy, Churchill House, Clubclass, Delfin English School, Devon School of English, EC, EDM Korean Global Campus, ELS (Barry, Concordia, Hofstra, Northern Illinois, Saint Joseph's, Stetson, Tampa, St Thomas), Elsis ECA College, Einstein College of Australia, Emerald Cultural Institute, English in Chester, English Language Centre (ELC), English Path, Eurospeak, FLS, Galway Cultural Institute, Greenwich College, Greystone College, Griffith College, Hawthorn, Horner School of English, IELS, ILAC, ILSC (Adelaide), ISI, Inlingua, Insight Academy, International House (Dublin), Kaplan International College (Covent Garden, SOHO, Highline CC, Golden West College), Kings Education, LAL (Massachusetts, Twickenham), La Trobe University, Langports, Lexis, Link School of English, Liverpool School of English, London School of English, Melbourne City College, Navitas English, New College Group (Dublin), New Zealand College, New Zealand Language Centres, Oxford House College (Richmond), Oxford International, Phoenix Academy, Regent, Rennert, SACE, SELC, SIGNET Institute, San Diego State University, Shafston International College, Sprachcaffe, Sprott Shaw Language College, St Clares College, St Giles (Central, Highgate), Stafford House School of English, Studio Cambridge, Swan Training Institute, Tufts University, UBC, University of Malta, UC Irvine, UCLA, UC San Diego, Victoria University, Western Australia University, Zoni.
**Üniversite ve kolej örnekleri (/okullar/, 559 tekil addan ~70):** Abbey DLD Colleges, Academy of Art University, Algonquin College, American Intercontinental University, Anglia Ruskin, Arizona State, Bath Spa, Birmingham City, Bocconi, Bond University, Boston University, Bournemouth University, Brunel, Cardiff University, Charles Sturt, Columbia University, Coventry University, Curtin, Deakin, Domus Academy, Durham, Edith Cowan, Flinders, Fanshawe College, George Brown, Georgetown, Glasgow Caledonian, Griffith University, Heriot-Watt, Humber College, IED, James Cook University, King's College London, Kingston University, La Trobe, Lancaster, Le Cordon Bleu, LUISS, Macquarie, McGill, Middlesex, Monash, Nottingham Trent, Oxford Brookes, Politecnico di Milano, Queen Mary, RMIT, Royal Holloway, Sapienza, Sheffield Hallam, Simon Fraser, SOAS, Temple, TAFE (NSW, Queensland, WA), Thompson Rivers, Torrens, UNSW, University of Sydney, UTS, University of Edinburgh, Glasgow, Manchester, Warwick, York, Moskova Devlet Üniversitesi (Lomonosov), St Petersburg Devlet Üniversitesi, Kharkiv, Odessa, Wroclaw, Poznan, Krakow Jagiellonian, Varşova üniversiteleri.

---

## 3. Karşılaştırma ve bizim için çıkarımlar [Ç: bu bölüm benim çıkarımım]

### 3.1 Kopyalanacak desenler

1. **Satır başına okulun resmi fiyat PDF'ine bağlanan HTML ülke fiyat tablosu (gyde).** Şehir | okul | haftalık eğitim | haftalık konaklama | PDF | promosyon | teklif al. SEO sorgusu "ülke dil okulu fiyatları" için doğru şekil. Biz bunu: toplam hesaplayıcı + hafta seçimi + yıl etiketi + "son güncelleme" tarihi + kaynak PDF linki ile birleştirebiliriz (iki rakip de bunu yapmıyor).
2. **Promo bitiş tarihi sütunu (atlas PDF'i + indirimli okullar tablosu).** Geçerlilik tarihini görünür tutmak güven sinyali; ama süresi dolanı otomatik gizleyen bir veri akışı kurarak rakibin 48/80 bayat satır hatasını açıkça aşarız.
3. **Soru-H3 hub deseni (gyde ülke sayfası).** 8 soru-H3 (avantajlar, program, konaklama, şehirler, seçim, sonrası, yaşam maliyeti, vize) ve her birinden alt makaleye link. FAQPage JSON-LD ile eşleştirip derinleştirebiliriz.
4. **Aynı CMS kaydından birden fazla URL yerine tek canonical (atlas yanlış yapıyor)**: biz tek URL + 301.
5. **"Bu yazı gg/aa/yyyy tarihinde güncellenmiştir" satırı (atlas blog) + üstüne dateModified.** Gyde bunu hiç göstermiyor.
6. **Vize/sağlık/gösterilecek tutar karşılaştırma tablosu (atlas maliyet yazısı).** Ülke x kalem tablosu, kaynak adı, güncelleme tarihi: kopyala, kaynak linkleri ve `Table`/`FAQPage` şemasıyla güçlendir.
7. **Küme yayını (atlas İtalya 10 yazı).** Ülke x program (hukuk, mimarlık, tıp, foundation) alt yazıları tek günde yayımlama; biz hub-and-spoke ile iç linkleyebiliriz.
8. **İndirimli okul tablosu: okul | geçerlilik | resmi broşür (atlas).** Kaynak sorumluluğu ifadesini de benimseyebiliriz ("okulların kendi beyanı").

### 3.2 Geçilecek noktalar (en yüksek getiri)

| # | Fırsat | Kanıt |
|---|---|---|
| 1 | Tüm şablonlarda geçerli JSON-LD: Organization + LocalBusiness x 6 şube, Course/Offer (okul), FAQPage, BreadcrumbList, Review/AggregateRating (yalnız doğrulanabilir puan), Article/BlogPosting + dateModified | gyde yalnız Organization/BreadcrumbList; atlas sıfır |
| 2 | Temiz teknik temel: sitemap (gerçek lastmod), robots.txt içinde sitemap, tek canonical, tek H1, her sayfada benzersiz title/description | gyde bozuk canonical + 2018 sitemap + 404 sitemap adresi; atlas boş description + çift H1 + sahte lastmod |
| 3 | Fiyat: HTML + hesaplayıcı + toplam (4/8/12/24/36 hafta) + yıl + son güncelleme + promo bitişi + kaynak PDF | gyde yalnız "haftalık başlayan", yıl 2026/2027 karışık; atlas PDF + 48/80 süresi dolmuş satır |
| 4 | Okul sayfasında fiyat bloğu (haftalık ders saati, süre kademeleri, konaklama tipleri) | ikisinde de okul sayfasında fiyat yok |
| 5 | Şehir sayfası: gerçek içerik (yaşam maliyeti, ulaşım, okullar, fiyat aralığı) | gyde 73-93 kelime + filtre; atlas 90 kelime |
| 6 | Üniversite ve master maliyet tabloları (okul başına, yıllık, ülke karşılaştırmalı) | gyde yalnız aralık cümlesi; atlas 2020 PDF + 17 kelimelik kabuk sayfalar |
| 7 | Yorum katmanı: program/okul sayfasına bağlı, şemalı, doğrulanabilir | gyde 16 sayfa, boş title; atlas 55 kelimelik yorumlar |
| 8 | Mobil CTA: yapışkan WhatsApp/telefon + kısa form (3-4 alan) | gyde 1 WA, tel yok, 8 alan; atlas 13 tel ama yapışkan yok, 10 alan ayrı sayfada |
| 9 | Blog: tarih + yazar + yerinde güncelleme + yıllık kopya yerine tek URL | gyde yıllık kopya ve tarihsiz yazılar; atlas 2011 damgalı 223 yazı |
| 10 | AI görünürlüğü: botları engellememek, llms.txt/yapılandırılmış veri | gyde 44 botu engelliyor; atlas engellemiyor ama şemasız |

### 3.3 Karşılaştırılabilir ölçüler (örneklerden)

| Ölçü | gyde | atlas |
|---|---|---|
| Ülke hub kelime | ~1.500-2.270 | ~45 (ülke), pillar ayrı: 1.850-3.220 |
| Okul sayfası editoryal kelime | 630-910 | 600-700 |
| Aynı marka şehirler arası örtüşme | %21-26 | %40-43 |
| Fiyat tablosu | 1/ülke, 84 satır (UK), 7 sütun | yok (PDF 89 satır x ~14 sütun; HTML 85 satır x 2) |
| JSON-LD türleri | Organization, Breadcrumb | yok |
| Görünür güncelleme tarihi | yok | var (blog), yok (okul/şehir) |
| Blog son yazı | 5 May 2026 | 13 Eyl 2026 |
| TTFB (tek örnek) | 0.17-0.74 sn | 0.21-0.31 sn |

---

## 4. Doğrulama sınırları

- Doğrulanan: robots.txt ve sitemap içerikleri, sayfa HTML'i (title, description, canonical, H1-H3, tablolar, JSON-LD, form/tel/WA sayıları), PDF üst verisi ve metni (gyde 1 PDF + 2 HEAD, atlas 2 PDF), blog liste sayfaları ve tarihler, aynı marka ve farklı marka okul sayfaları arası 6-gram metin örtüşmesi.
- Doğrulanmayan/çıkarım: canlı URL envanterinin gerçek büyüklüğü (gyde için sitemap bayat, yalnız Londra ve UK örneklerinden genelleme); gyde blog toplamı (46 sayfa x 10); `aralik` = Aralık varsayımı; atlas'taki `/dinamik`, `/sayfa` kopya oranı (iki örnek canonical'a bakıldı, 870 kesişim sayısı slug karşılaştırmasından); atlas 2011 tarihlerinin toplu içe aktarma olduğu; öğrenci yorumu ve üniversite sayfalarının tüm sitedeki ince olduğu (1-2 örnek); fiyat sütunundaki "başlayan fiyat" tanımı (hangi kurs/oda tipi olduğu sayfada yazmıyor); CWV/hız (yalnız curl TTFB); tüm yazıların gerçek yayın tarihi (liste tarihi ile sayfa tarihi farklı olabilir); gyde Google profilleri ve sıralamalar (önceki rapordan).
- JS ile geç yüklenen içerik curl'de görünmez; incelenen tablolar, başlıklar ve linkler sunucu HTML'inde olduğundan etkilenmedi.
- Atlas PDF'inde "ingilterede dil okulu fiyatları" 1. sıra bilgisi önceki rapordandır.

## 5. Kanıt URL'leri (örnekler)

gyde: `https://www.global-yurtdisiegitim.com/` , `/robots.txt`, `/sitemap.xml`, `/crawl/sitemap.xml` (404), `/ingiltere-dil-okullari`, `/ingiltere-dil-okullari/londra`, `/ingiltere-dil-okullari/brighton`, `/ingiltere-dil-okullari/londra/st-giles-international-colleges`, `/ingiltere-dil-okullari/londra/kaplan-international-colleges`, `/ingiltere-dil-okullari/brighton/ec-english`, `/ingiltere-dil-okullari/londra/kings-education`, `/ingiltere-dil-okullari/bournemouth/kings-education`, `/ingiltere-dil-okulu-fiyatlari`, `/amerika-dil-okulu-fiyatlari`, `/malta-dil-okulu-fiyatlari`, `/kanada-dil-okulu-fiyatlari`, `/irlanda-dil-okulu-fiyatlari`, `/almanya-dil-okulu-fiyatlari`, `/okul-fiyatlar/207-st-giles-dil-okulu-fiyatlari-2027aralik-pdf.pdf`, `/okul-fiyatlar/1827-star-exeter-dil-okulu-fiyatlari-2026aralik-pdf.pdf`, `/promosyonlar/ingiltere`, `/ingiltere-yaz-okulu`, `/ingiltere-yaz-okulu/oxford/oxford-royale-academy-yaz-okulu`, `/ingiltere-universiteleri`, `/blog`, `/blog/sayfa/2`, `/blog/sayfa/3`, `/blog/sayfa/4`, `/blog/sayfa/5`, `/blog/sayfa/23`, `/blog/sayfa/46`, `/ingiltere-dil-okullari/blog/ingilterede-yasam-maliyeti-nasildir`, `/blog/yurtdisi-yaz-okulu-fiyatlari`, `/blog/kampus-konaklamali-yaz-okulu-fiyatlari`, `/ogrenci-yorumlari`, `/ogrenci-yorumlari/hilal-kaci-ils-nottingham`.

atlas: `https://atlasedu.com/`, `/robots.txt`, `/sitemap.xml`, `/dil-okullari/ingiltere/`, `/dil-okullari/ingiltere/london/`, `/dil-okullari/ingiltere/london/St--Giles-1/`, `/dil-okullari/ingiltere/london/Kaplan-International-College---Covent-Garden-/`, `/dil-okullari/ingiltere/london/Kings-Education-/`, `/dil-okullari/ingiltere/brighton/Kings-Education-/`, `/okullar/ingiltere/`, `/okullar/ingiltere/bath/University-Of-Bath-/`, `/statik/fiyatlar/`, `/statik/indirimli-okullar/`, `/statik/bilgi-istek/`, `/dinamik/malta-da-dil-egitimi/`, `/blog/malta-da-dil-egitimi/`, `/dinamik/japonya-da-universite-egitimi/`, `/sayfa/japonya-da-universite-egitimi/`, `/blog/`, `/blog/karsilastirmali-maliyetler-ile-yurtdisinda-egitim/`, `/blog/italya-da-universite-egitimi-italya-universiteleri/`, `/sehir-rehberi/dublin/`, `/subeler/atlas-izmir-subesi/`, `/ogrenci-yorumlari/`, `/ogrenci-yorumlari/furkan-asaga-melbourne-de/`, `/atlas_fiyat_listeleri/ingiltere-dil-okullari-fiyat-listesi.pdf`, `/atlas_fiyat_listeleri/yillik-universite-master-programlari-egitim-giderleri.pdf`.
