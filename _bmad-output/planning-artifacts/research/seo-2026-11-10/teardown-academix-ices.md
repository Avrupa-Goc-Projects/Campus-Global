# Rakip teardown: Academix ve ICES Turkey (sayfa şablonları, SEO, fiyat sunumu)

Hazırlanma tarihi: 10 Kasım 2026. Kapsam: academix.com.tr ve icesturkey.com. Salt okunur araştırma.
Önceki çalışma: `tr-competitors-report.md` ve `tr-competitor-sitemap-urls.json` (2 Kasım 2026). Burada onları tekrar etmedim, derinleştirdim.

## 0. Yöntem, sınırlar, okuma anahtarı

- Yöntem: yalnızca `curl` (genel Chrome kullanıcı aracısı, kişisel bilgi yok, istekler arası ~1 sn). Academix için 43, ICES için 48 istek attım (sınır ~60). Hiçbir tarayıcı/Playwright/Chrome aracı kullanılmadı.
- Etiketler: **(D)** = indirdiğim HTML, sitemap veya HTTP başlığında doğrudan gördüm. **(Ç)** = benim çıkarımım, emin değilim.
- Sınırlar:
  - JavaScript çalıştırmadım. Sonradan yüklenen widget'lar (ör. ICES yorumlar sayfası) görünmez.
  - Google sıralaması, trafik, Core Web Vitals ölçmedim. TTFB değerleri tek makineden, elle okunmuş curl çıktısıdır.
  - Her şablon için 1 ila 5 örnek sayfa çektim. Örneklerden "tüm sayfalarda böyle" demek benim genellemem, her yerde (Ç) olarak işaretledim.
  - "Ana içerik kelime sayısı" regex ile hesaplandı (menü, footer, form modalı dışı). Yaklaşık değerdir.
  - Academix sitemap `lastmod` değerleri toplu güncelleniyor gibi görünüyor (aşağıda 2.5), bu yüzden "son güncelleme" kanıtı sayılmaz.
- Önceki rapora göre düzeltme/derinleştirme: Academix `/yurtdisinda-dil-okulu/*` altındaki 803 URL "okul/şehir" değil, tamamı şöyle bölünüyor: 200 şehir, 22 ülke, 8 ülke fiyat sayfası, 159 okul markası, 406 okul x şube, 5 özel program, 3 hub/fiyat listesi (D).

## 1. Tek bakışta karşılaştırma

| Konu | Academix | ICES Turkey |
|---|---|---|
| Sitemap URL (10 Kasım) | 4.443 (D) | 787 (D) |
| Altyapı | IIS 10 + ASP.NET MVC 5.2, Plesk Windows (D) | Cloudflare önünde Laravel (XSRF + session çerezi) (D) |
| HTML boyutu (ham) | 320-500 KB, blog dizini 1 MB; brotli ile 102 KB (Londra sayfasında ölçtüm) (D) | 85-210 KB; brotli ile 12 KB (Leeds sayfasında ölçtüm) (D) |
| TTFB (curl) | genelde 0,2-0,6 sn, en yüksek 1,15 sn; 43 istekten 4'ü zaman aşımı (üçü yeniden denemede açıldı, biri denenmedi) (D) | ~28 sayfada 0,87-1,49 sn (yalnız form sayfası 0,31 sn), `cf-cache-status: DYNAMIC`, `cache-control: no-cache, private` (D) |
| Fiyat sunumu | Şehir sayfalarında HTML tablo (GBP/EUR/CAD, 4/12/24 hafta, eğitim + konaklama ayrı). Okul sayfasında yalnız PDF (D) | Genel aralık tabloları ("£1.000 - £1.500"); üniversite sayfalarında bölüm bazlı yıllık ücret tablosu (D) |
| Yıl etiketi | "2026" her yerde, "2027" hiçbir fiyat sayfasında yok (D) | Ülke sayfalarında "2025 yılı itibarıyla"; üniversite sayfalarında QS 2020 (D) |
| Hesaplayıcı | Fiyat hesaplayıcı yok; 5 seviye tespit sınavı sayfası var (lead aracı) (D) | Yok; dış "Kendin Başvur" portalı linki var (D) |
| FAQ şeması | Hiçbir örnekte FAQPage yok, FAQ H3 olarak sayfada (D) | 11 sayfada FAQPage var (D) |
| Makale şeması | Yok (D) | Article + Person + Organization, datePublished/dateModified (D) |
| Blogda görünür tarih | Yok (D) | Var ("29 Haziran 2026", "3 Dakika") (D) |
| WhatsApp | Taradığım 36 sayfanın hiçbirinde link yok (D) | Her sayfada 9-10 wa.me linki + kayan widget (D) |
| Telefon linki | Yalnız İzmir şube sayfasında `tel:` (D) | Her sayfada `tel:4442203` (D) |
| Form | Okul/üniversite sayfalarında 7 alanlı form, içerik sayfalarında yalnız bülten (D) | Her sayfada 7 alanlı form (modal + sayfa) (D) |

## 2. ACADEMIX

### 2.1 Teknik notlar (D)
- `robots.txt` (608 B): her şeye izin, yalnız `/cms/`, `/formlar/`, `/yeni/`, `/assets/html/`, `/font/` engelli. Tek `sitemap.xml` (685 KB, sitemap index yok), `lastmod` var, `changefreq/priority` yok.
- Kanonikal: ülke/fiyat/şehir/blog sayfalarında mutlak URL. Okul ve üniversite sayfalarında göreli (`/yurtdisinda-dil-okulu/kaplan-international-languages/london-covent-garden`).
- Eski slug 301 ile yeni slug'a gidiyor (`/kaplan-international-english/london-covent-garden` -> `/kaplan-international-languages/london-covent-garden`) ama şehir sayfasının "en iyi okullar" paragrafındaki linkler hâlâ eski slug'ı kullanıyor (yani her tıklamada 301 sıçraması).
- Her sayfada site genelinde `Organization` + `aggregateRating 4.9 / 822` (kendi beyanı) basılıyor. Telefon JSON-LD'de `+90-212-249-9489`.

### 2.2 URL envanteri (sitemap, 4.443 URL) (D)

| Desen | Adet | Not |
|---|---:|---|
| Dil okulu: hub `/yurtdisinda-dil-okulu` | 1 | |
| Dil okulu: ülke `/{ülke}-dil-okulu` | 22 | UK, ABD, İspanya, Almanya, Kanada, İrlanda, Avustralya, Malta, G. Afrika, Fransa, İtalya, Rusya, Çin, G. Amerika, Dubai, Japonya, Kore, Y. Zelanda, Avusturya, Online, İsviçre, Tayland |
| Dil okulu: şehir `/{şehir}-dil-okullari` | 200 | UK 33, ABD ~60, İspanya, Almanya, Kanada, Avustralya vb. (liste 2.7) |
| Dil okulu: ülke fiyat `/{ülke}-dil-okulu-fiyatlari` | 8 | UK, ABD, Kanada, Avustralya, Malta, İrlanda, Y. Zelanda, G. Afrika |
| Dil okulu: fiyat listesi / promosyon hubı | 2 | `/fiyat-listeleri`, `/guncel-dil-okulu-promosyonlari` |
| Dil okulu: okul markası `/{marka}` | 159 | |
| Dil okulu: okul x şube/şehir `/{marka}/{şube}` | 406 | 151 farklı marka (ör. Kaplan 19, Don Quijote 16, OHC 14, LSI 13, ELS 11, Goethe 11, Enforex 10) |
| Dil okulu: özel program | 5 | CELTA-DELTA, iş/hukuk/tıp İngilizcesi, online |
| Yaz okulu | 381 | hub 1, ülke/şehir 103, marka 47, marka x şube 230 |
| Lise | 111 | hub 1, ülke 16, okul/program 94 |
| Foundation / pathway | 140 | UK foundation 71, ABD pathway 48, Avustralya 7, İrlanda 6, Kanada 4, Hollanda 3, İtalya 1 |
| Üniversite `/{ülke}-universite/{üni}` | 590 | + `/yurtdisinda-universite/*` 72 |
| Master `/{ülke}-master/{üni}` | 474 | + `/yurtdisinda-master-mba/*` 30 |
| Sertifika / semester abroad / summer session (üni) | 85 / 30 / 21 | |
| Vize `/yurtdisi-vize/{ülke}-vizesi` | 13 | hub + 12 ülke |
| Sınav hazırlık kursları | 23 | SAT, ACT, AP, IB, A-Level, IELTS... |
| Şehir rehberi `/sehir-rehberi/{şehir}` | 84 | |
| Şube `/iletisim/{şehir}-yurtdisi-egitim-danismanlik` | 19 | 18 şube + hub |
| Seviye tespit sınavı | 5 | İngilizce, İtalyanca, İspanyolca, Almanca + hub |
| Blog: makaleler `/yurtdisi-egitim-makaleleri/*` | 550 | |
| Blog: danışman yorumları (danışman yazıları) | 223 | |
| Öğrenci yorumları (okul/şehir bazlı) | 395 | |
| Burs haberleri / haberler / etkinlikler | 143 / 104 / 141 | |
| Kurumsal + formlar | 6 | |

Kritik gözlem (D): `/ingilterede-universite/{üni}` ve `/ingilterede-master/{üni}` aynı sayfayı iki URL'den veriyor. Aston için üç URL de 200 dönüyor (`/ingilterede-universite/aston-university`, `/ingilterede-master/aston-university`, `/yurtdisinda-universite/aston-university`), başlık, meta description, kanonikal (`/yurtdisinda-universite/aston-university`) ve gövde metni %99,9 aynı (940 kelime). Alvernia (ABD) için de aynı sonuç (1.114 kelime, aynı kanonikal). Sitemap'te `{ülke}-universite/` ve `{ülke}-master/` altında 425 üniversite slug'ı iki kez listeleniyor (D), yani yaklaşık 1.000 URL kendi kanonikalı olmayan sayfa ve sitemap'e yine de konmuş (Ç: bunların hepsinin Aston/Alvernia gibi davrandığını iki örnekten çıkarıyorum).

### 2.3 Şablon anatomisi

#### A) Ülke dil okulu sayfası (`/yurtdisinda-dil-okulu/ingilterede-dil-okulu`) (D)
- Title: `İngiltere'de Dil Okulu: 2026 Fiyatları, Okullar ve Vize` (kalıp: `{Ülke}'de Dil Okulu: 2026 Fiyatları, Okullar ve Vize`).
- Meta description: `İngiltere dil okulları 2026 fiyatları, programlar, şehirler, konaklama ve vize seçenekleri. Hedefinize uygun okul için kapsamlı rehberi inceleyin.`
- H1: `İNGİLTERE DİL OKULLARI 2026: FİYATLAR, PROGRAMLAR, ŞEHİRLER VE VİZE REHBERİ`
- H2 sırası: İngiltere'de Dil Eğitimi > Neden Gitmelisiniz? > Kimler İçin Uygundur? > Dil Okulu Programları > Ne Kadar Sürer? > Fiyatları 2026 > Bütçe Nasıl Hesaplanır? > En Popüler Şehirler (7 H3: Londra, Brighton, Bournemouth, Oxford, Cambridge, Manchester, Liverpool) > Konaklama Seçenekleri (3 H3) > Vizesi (3 H3: 6 aya kadar, 6-11 ay, 11 ay üstü) > Çalışma İzni > Seçerken Nelere Dikkat > Başvuru Süreci > Academix ile Başvuru > SSS (10 H3 soru) > H3 "İngiltere'de dil eğitimi alınabilecek şehirler" kart bloğu.
- Ana içerik ~3.850 kelime (tüm görünür metin 4.570).
- Tablolar (5): program türleri (8 satır x 3 sütun), süre tablosu (5 x 2), **fiyat örneği (3 satır x 4 sütun: şehir+program / eğitim / konaklama / toplam, yalnız 4 hafta + aile yanı: Londra LSI 1.435 + 900 = 2.335 GBP, Bournemouth Bayswater 1.275 + 690 = 1.965 GBP, Cambridge LSI 1.435 + 860 = 2.295 GBP)**, şehir özet tablosu (7 şehir x 3 sütun), **vize tablosu (3 satır x 4 sütun: süre / vize türü / resmi ücret / çalışma hakkı; 6 aya kadar Standard Visitor 135 GBP, 6-11 ay Short-term Study 228 GBP, 11 ay üstü Student 558 GBP)**.
- Fiyat tablosunun altında "Güncel okul, program ve süre bazındaki ayrıntılı rakamları İngiltere Dil Okulları 2026 Fiyatları sayfasında inceleyebilirsiniz" cümlesi, yani ülke sayfası fiyat sayfasına iç link veriyor.
- Tarih: yalnızca "2026" etiketi, "son güncelleme" yok.
- FAQ: 10 soru H3 + cevap; **FAQPage şeması yok**.
- JSON-LD: Organization (+ContactPoint, AggregateRating, 10 SiteNavigationElement) + `Service` (name, description, url, brand) + `BreadcrumbList` (3 öğe).
- CTA: üst menüde "Bilgi İste" (`/bilgi-istek-formu`), sayfada yalnız bülten formu (3 input), "Yabancı dil seviyenizi biliyor musunuz? Hemen öğrenin" seviye tespit bloğu. WhatsApp yok, `tel:` yok, telefon footer'da düz metin.
- İç link blokları (ana içerik): 33 şehir sayfası, 16 öğrenci yorumu, 16 danışman yazısı, 4 makale, 1 fiyat sayfası, 1 vize, 1 şehir rehberi.
- Görsel: 39 `<img>`, hepsinde alt var, lazy yükleme JS ile (`class="lazy"` + `data-src`).

#### B) Ülke fiyat sayfası (`/yurtdisinda-dil-okulu/ingiltere-dil-okulu-fiyatlari`) (D)
- Title: `İngiltere Dil Okulları 2026 Fiyatları`. Meta: `İngiltere dil okullarının 4, 8, 12, 24 ve 36 haftalık 2026 fiyatları için sitemizi hemen ziyaret edebilirsiniz.` (Aynı cümle UK, Malta, İrlanda fiyat sayfalarında yalnızca ülke adı değişerek tekrarlıyor; sitenin kendi sitesinde "sitemizi ziyaret edin" demesi zayıf. Ayrıca meta 5 süre sayıyor, UK tablosunda yalnız 4/12/24 hafta var.)
- H1: `İNGİLTERE DİL OKULLARI 2026 FİYATLARI`.
- H2 sırası: Dil Okulu Fiyatları (giriş) > **2026 Dil Okulu ve Konaklama Fiyatları (tablo)** > Program Türleri ve Fiyat Farkları (haftalık GBP aralıkları) > IELTS/TOEFL Hazırlık > Şehirlere Göre Fiyat (haftalık aralık + aylık yaşam maliyeti) > Konaklama, Kayıt ve Ek Masraflar > Vize ve Fiyatlarla İlişkisi > Gerçekçi Öğrenci Senaryoları (2 profil, toplam aralık) > SSS (5 soru) > Academix ile Planlama.
- Ana içerik ~3.865 kelime.
- **Tablo: tek `<table>`, 93 satır x 9 sütun.** Yapı: şehir başlık satırı ("Londra Dil Okulları | Eğitim Ücretleri | Konaklama Ücretleri") > `Okul | Program | 4 Hafta | 12 Hafta | 24 Hafta | (boş) | 4 Hafta | 12 Hafta | 24 Hafta`. 9 şehir (Londra, Bournemouth, Cambridge, Eastbourne, Manchester, Liverpool, Brighton, Oxford, Leeds), 66 program satırı, 15 okul markası. Her satırda **bir konaklama tipi** (ör. "Homestay Single half board" ya da "Scape Wembley Studio Private BR") ve onun 3 fiyatı. Toplam sütunu yok, haftalık birim fiyat yok, tarih yok, kaynak yok.
- Veri kalitesi (D): 107 hücrede sayı biçimi tutarsız (`1,620 GBP` ile `4.775 GBP`, `£1,515 GBP`, `6,706GBP`, `1.200 GBP` karışık), 1 boş hücre. Malta tablosunda `.000€` bozuk hücre, ve iki tablo aynı veriyi tekrar ediyor.
- Tutarsızlık (D): bu sayfa "6 aya kadar olan dil okulları için Short-Term Study Visa alınır" diyor; aynı sitenin ülke sayfası doğrusunu söylüyor (6 aya kadar Standard Visitor, 6-11 ay Short-term study). Ülke sayfası ve Londra şehir sayfası Short-term study ücretini £228 veriyor, yaz okulu sayfası £214 veriyor.
- FAQ: 5 soru, şema yok. JSON-LD: Organization + Service + BreadcrumbList.
- ABD fiyat sayfası farklı şablon (`/amerika-dil-okulu-fiyatlari`): başlık `Amerika'da Dil Okulu Fiyatları | Bütçe Rehberi`, **sayfada hiç fiyat tablosu yok**, "aynı fiyat tablolarını tekrar ederek güncelleme yükünü artırmak yerine şehir sayfasına geçebilirsiniz" diyor ve 8 şehir sayfasına yönlendiriyor. Tek rakamlı tablo vize ücretleri (SEVIS 350 USD, MRV 185 USD). Yani Academix fiyat verisini şehir sayfalarına taşıma (tek kaynak) yönünde ilerliyor (Ç: ABD sayfasındaki cümleden çıkarım).
- Malta fiyat sayfası: 9 satır x 6 sütun, `Okul (20/30 ders) | 4 | 8 | 12 | 24 | 36 hafta`, para birimi `€`, 5 okul.
- `/fiyat-listeleri` (7 tablo, 4.267 kelime): Londra 93 satır, Boston 68, Toronto 16 (CAD), Adelaide 34 (12/24/36 hafta), Malta 10, Dublin 16 (12/25/35 hafta), G. Afrika 12; yani başlıkta "2026 Fiyat Listesi" ama ülkelere göre hafta sütunları farklı.

#### C) Şehir sayfası (`/yurtdisinda-dil-okulu/londra-dil-okullari`) (D)
- Title: `Londra Dil Okulları ve Dil Eğitimi Fiyatları` (kalıp `{Şehir} Dil Okulları ve Dil Eğitimi Fiyatları`).
- **Meta description: `İngiltere`** (yalnızca ülke adı). Beş örnekte de böyle: Londra (`İngiltere`), Manchester (`İngiltere`), Canterbury (`İngiltere`), New York (`Amerika`), Toronto (`Kanada`).
- H1: `LONDRA DİL OKULLARI` (Canterbury sayfasında 2 H1).
- H2 sırası (23): Londra Dil Okulları > Neden Tercih Edilir > Kimler İçin > En İyi Londra Dil Okulları (35 okul adı düz paragraf, bir kısmı link) > **2026 Dil Okulu ve Konaklama Fiyatları (tablo)** > Program Türleri > (aynı H2 ikinci kez) > Fiyatları Etkileyen Faktörler > İndirim Fırsatları > Başvuru Süreci > Başvuru Dönemi ve Tarihleri > Kabul ve Başvuru Şartları > Vize > Çalışma İzni > Süreler > Konaklama Alternatifleri > Yaşam Masrafları > Ulaşım > İklim > Nasıl Gidilir > Zaman Farkı > Örnek Profiller > Eğitim Danışmanlığı. Altında H3 "EN İYİ LONDRA DİL OKULLARI" kart listesi (26 okul x şube kartı).
- Ana içerik: Londra ~5.485, Manchester ~4.593, New York ~5.451, Canterbury ~5.147, Toronto ~2.542 kelime.
- Tablo: Londra tablosu fiyat sayfasındaki Londra bloğunun birebir kopyası (16 program satırı). Manchester 8 satır, New York 16, Toronto 17 (`Eğitim Ücretleri (CAD)` / `Konaklama Ücretleri (CAD)`), Canterbury 0 (tablo yok).
- Metin tekrarı (D, cümle eşleşmesi, şehir adı normalleştirilmiş): Manchester vs Canterbury %15-17, Londra vs Manchester %7-9, New York vs Toronto %3-7; ortak cümleler esasen yorum widget'ı ve footer. Yani **şehir metinleri büyük ölçüde özgün yazılmış** (kopya-yapıştır değil), ama H2 iskeleti aynı.
- İç linkler: 44 okul x şube sayfası, 16 öğrenci yorumu, 16 danışman yazısı, ülke sayfası, ülke fiyat sayfası, şehir rehberi, vize.
- JSON-LD: Organization + Service + BreadcrumbList (4 öğe). FAQPage yok.

#### D) Okul markası ve okul x şube sayfası (`/yurtdisinda-dil-okulu/kaplan-international-languages/london-covent-garden`) (D)
- Title: `Kaplan International Languages London - Covent Garden Dil Okulu | Dil Eğitimi Programları ve Fiyatları`. Meta: `İngiltere Londra'da İngilizce dil eğitim kursları sunan Kaplan International English Covent Garden dil okulunun sunduğu kurslar, konaklamalar, etkinlikleri, fiyatlar ve promosyonlar.` Marka sayfası: `... Dil Okulu | Dil Eğitimi Programları, Fiyatları ve Danışmanlık`.
- H1: okul adı. H2: Harita, Hakkında Genel Bilgiler, Sunulan Programlar, Sosyal Aktiviteler, Konaklama Tipleri (H4 Aile Yanı, Öğrenci Rezidansları), Fotoğraf Galeri, Sokak Görüntüsü, H3 Öğrenci Yorumları, H3 "Hemen ücretsiz teklif alın" (üstte ve altta).
- Ana içerik ~900 kelime, ama okul bilgisi kısmı yalnızca **~340-430 kelime**; geri kalan öğrenci yorumları widget'ı (16 yorum, tüm Kaplan sayfalarında aynı) ve form.
- Tablolar: 2 küçük (okul tipi / kapasite / sınıf mevcudu; olanaklar listesi), her biri 5 x 2.
- **Fiyat: HTML'de yok.** Yalnız "Fiyat Listesi" PDF indirme düğmesi ve "Promosyon Bitiş Tarihi" rozeti. Kaplan Covent Garden ve Bournemouth sayfalarında rozet `31.03.2025` (yani 19 aydan eski), PDF adı `kaplan-alpadia-azurlingua-2026-price-list`. LSI London Central sayfasında `06.07.2026` ve `lsi-2026-q2-turkiye-promotions` PDF'i.
- Metin tekrarı (D): Kaplan Covent Garden vs Kaplan Bournemouth, okul bölümünün %41'i aynı satırlar (konaklama tipi şablon metni, tesis listesi, başlıklar); Kaplan vs LSI %37. Özgün kısım okulun kendi tanıtım paragrafının Türkçe çevirisi (~60-80 kelime) ve madde listeleri.
- Form: 7 alanlı "HEMEN ÜCRETSİZ TEKLİF ALIN" (Ad, Soyad, E-posta, Telefon, Nereden duydunuz, Şube, Mesaj).
- JSON-LD: yalnız Organization grafı. **BreadcrumbList bile yok** (görünür breadcrumb var). Service/Course/Offer yok.
- İç link: ana içerikte yalnız 16 öğrenci yorumu ve 1 marka linki; şehir sayfasına geri link yok (breadcrumb: Anasayfa / Yurtdışı Dil Okulları / Kaplan International Languages / London - Covent Garden).
- OG image: `default_dil_okulu.jpg` (jenerik, okula özel değil).

#### E) Üniversite sayfası (`/ingilterede-universite/aston-university`) (D)
- Title: `Aston University | Bölümler, Başvuru Şartları ve Ücretler`. Meta: `İngiltere'de lisans ve yüksek lisans programları sunan Aston University hakkında bilgiler ve fiyat listesi.`
- H2 (9): Hakkında Genel Bilgiler, Ranking Bilgileri, Sunulan Programlar, Kabul Kriterleri, Başvuru Tarihleri, **Program Ücretleri**, Burs Olanakları, Harita, Sokak Görüntüsü. Ana içerik ~940 kelime.
- Ücret tablosu: 3 satır, `Lisans £20,000 - £38,000`, `Master £18,250 - £24,000`. Yani aralık, program bazlı değil.
- Foundation sayfası (ONCAMPUS Aston) daha zengin: 6 tablo, `Program | CAS | Süre | İşletme ve Beşeri Bilimler (£) | Mühendislik ... | Geçiş` kolonlarıyla foundation, International Year One, Pre-Master fiyatları (D). Yani Academix'in en iyi fiyat tabloları pathway sayfalarında.
- Kanonikal çakışması yukarıda (2.2).

#### F) Yaz okulu, vize, şehir rehberi, lise sayfaları (D)
- `/yurtdisinda-yaz-okulu/ingilterede-yaz-okullari`: title `İngiltere Yaz Okulları ve Yaz Okulu Fiyatları`; 17 H2 (Nedir, Kimler İçin, Program Türleri, Avantajlar, Süreler, Konaklama, **Fiyatlar ve Bütçe**, Vize, Sağlık Sigortası, Ulaşım, Şehirler, Başvuru, Seçim Kriterleri, Alternatif Okullar, Senaryolar, SSS, Academix ile Planlama); ~3.550 kelime; **sıfır tablo**, fiyat tek paragraf (`4 Hafta: Okul 720£ - 2.230£ | Konaklama 840£ - 1.575£ | Toplam 1.560£ - 3.805£` ... 9 aya kadar).
- `/yurtdisi-vize/ingiltere-vizesi`: title `İngiltere Vizesi Başvurusu | Güncel Rehber`; meta description'da vize hattı `0530 178 9148` (düz metin, `tel:` değil); 17 H2; ~3.280 kelime; sıfır tablo; vize ücretini rakamla vermiyor ("güncel tutarın kontrol edilmesi gerekir"). Aynı sitenin İngiltere ülke sayfasında ise 135/228/558 GBP tablosu var.
- `/sehir-rehberi/londra`: `Londra Şehir Rehberi`, 18 H2 (ulaşım, iklim, yaşam masrafları ve numaralı müzeler, barlar, restoranlar... listesi), ~1.100 kelime, 3 görsel. Turizm ağırlıklı, fiyat yok.
- `/yurtdisinda-lise/amerikada-lise`: 17 H2, ~3.170 kelime, 1 tablo (2 satır: ülke + okullar). "Gerçekçi öğrenci senaryoları" gibi bölümlerle diğer ülke şablonlarıyla aynı iskelet. Meta description anahtar kelime yığını (virgülle ayrılmış 19 terim, "egitimi/eğitimi" yazım varyantları dahil).
- Aynı iskelet (Nedir > Kimler İçin > Program Türleri > Fiyat > Konaklama > Vize > Çalışma > Gerçekçi Öğrenci Senaryoları > SSS > "Academix ile ... Planlamak") ülke dil okulu, fiyat, yaz okulu, lise ve vize sayfalarında tekrar ediyor (Ç: bu bir içerik şablonu/üretim hattı izlenimi veriyor; Ağustos-Kasım 2026 toplu yenilemesi ile uyumlu).

#### G) Blog yazısı (`/yurtdisi-egitim-makaleleri/{slug}`) (D)
- Title: `{Başlık} | Yurtdışı Eğitim Makaleleri`. Meta description bilgilendirici (örn. `Constructor University 2027/28 ücretleri, 10.000 €'ya kadar burs ve Güz 2027 başvuru tarihleri...`).
- Yapı: H1 + alt başlıklar. Constructor yazısında alt başlıklar H4, ABD vizesi yazısında H2/H3 (4 soru FAQ H3), Hukuk yazısında **hiç H2 yok** (alt başlıklar düz paragraf). Yani başlık hiyerarşisi tutarsız.
- Uzunluk: ana içerik ~910-1.140 kelime. Tablo yok. Görsel 11-14.
- **Görünür tarih yok, yazar yok, `<time>` yok, Article şeması yok** (3 yazıda da `datePublished` bulunmadı).
- Yazı sonunda: "Academix Hakkında / Öğrenci Yorumları / Danışman Yorumları / Bizi Takip Edin" blokları.

#### H) Yorum ve şube sayfaları (D)
- Öğrenci yorumu `/ogrenci-yorumlari/kaplan-international-covent-garden-dil-okulu`: ~450 kelime, H1 + metin, Review şeması yok. Şehir ve okul sayfaları bu yorumlara 16'şar link veriyor (iç link omurgası bu).
- Şube `/iletisim/izmir-yurtdisi-egitim-danismanlik`: ~400 kelime, harita, galeri, **`tel:` linki burada tek yerde var**. LocalBusiness şeması yok.

### 2.4 Fiyat sunumu (D)
- **Para birimi:** ülke bazlı yerel para: GBP, EUR (`700€`), CAD, USD, AUD. Metin içinde `GBP`, `£`, `€` karışık yazılıyor.
- **Birim:** toplam dönem fiyatı (4/12/24 hafta), haftalık birim fiyat sütunu yok. Eğitim ve konaklama ayrı sütun grupları; "eğitim + konaklama toplamı" yalnız ülke sayfasındaki 3 satırlık örnekte var. Konaklama satırı okul/program satırına bitişik (okulun ilk konaklama seçeneği), tüm konaklama matrisi yok.
- **Yıl etiketi:** başlık, H1, meta ve H2'lerde "2026". Taradığım 10 fiyat/ülke/şehir/promosyon/yaz okulu/vize/lise sayfasında "2027" hiç geçmiyor, yani 10 Kasım 2026 itibarıyla 2027 fiyat sezonu için sayfa yok. Ana sayfada "2027" 4 kez geçiyor ama yalnız haber/makale başlıklarında (QS 2027, 2026-2027 İtalya vizesi).
- **Tazelik:** "son güncelleme" ifadesi hiçbir örnekte yok. Okul sayfalarındaki fiyat PDF'lerinin güncelliği değişken: `/guncel-dil-okulu-promosyonlari` tablosunda 159 okul var; 87'sinin fiyat listesi var (72'sinin yok). Bu 87 fiyat PDF'inin dosya adında 24'ünde 2026, 55'inde yalnız 2025 geçiyor, 8'inde yıl yok. 34 okulda promosyon bitiş tarihi yazıyor ve **34'ü de 10 Kasım 2026 itibarıyla geçmiş** (en yenisi LSI için 06.07.2026; 23'ü 2025, 10'u 2024 tarihli).
- **Kaynak beyanı:** yok. Sayfalar "Academix'in 2026 fiyat listesi" diyor ama okul resmi listesine link vermiyor (PDF yalnız okul sayfasında).
- **Promosyon:** tek hub (`/guncel-dil-okulu-promosyonlari`), 160 satırlık tablo: `OKUL ADI | BROŞÜR | FİYAT LİSTESİ | PROMOSYONLAR | PROMOSYON BİTİŞ TARİHİ`, her hücre PDF ikonu. Mantığı iyi, bakımı bozuk.
- **Hesaplayıcı:** yok (fiyat sayfalarında form yalnız bülten, `<select>` yok).

### 2.5 Blog ve içerik motoru (D, tarihler hariç)
- Kategoriler (sitemap'e göre): makaleler 550, danışman yazıları 223, öğrenci yorumları 395, burs haberleri 143, etkinlikler 141, haberler 104, şehir rehberi 84, vize 13.
- Makale blog dizini tek sayfada 552 yazıyı listeliyor (1 MB HTML), sayfalama yok, tarih yok.
- Tipik başlıklar: "Yurtdışında {Bölüm} Okumak" serisi (61 başlık), "2026 {Ülke} Vizesi Rehberi: ...", "{Üni} Rehberi", "{Sınav} Nedir", "Dünyada En Çok Konuşulan Diller" tipi genel merak yazıları.
- Yayın tarihi görünmediği için kadansı **CDN dosya adındaki .NET tick değerinden** (görsel yükleme zamanı) çıkardım (Ç, yayın tarihi değil yükleme tarihi). Son 20 makale: 2026-11-02 Constructor University Rehberi; 2026-09-21 Malta, Avustralya, Kanada, ABD vize rehberleri (4 yazı aynı gün); 2026-06-30 İtalya eğitim vizesi; 2026-02-26/27 "Yurtdışında {Uluslararası Ticaret, Medya, İletişim, Siyaset Bilimi, Sosyoloji, Görsel İletişim, Müzik, Oyunculuk, Animasyon, Film, Endüstriyel Tasarım, Moda, Grafik Tasarım, Genetik} Okumak" (14 yazı, 2 günde). Aralıklı ve **toplu yayın**: Şubat 2026'da 51 yazı, ardından Haziran'da 1, Eylül'de 4, Kasım'da 1. Dağılım: 2018-12'de 308 yazı (eski taşıma), 2023-2025 arası dağınık, 2026'da yaklaşık 58 yazı.
- Haberler daha düzenli (Ç, yine görsel tarihlerinden): listedeki ilk 15 haberin 13'ü Temmuz-Kasım 2026 arasında (ödüller, ABD kuralı, QS/THE 2027, AP takvimi, vize güncellemeleri), Eylül en yoğun ay.
- Güncelleme: sitemap `lastmod` 549 makaleden 545'ini 2026-08-01 ile 2026-09-30 arasında gösteriyor, günde ~10 URL düzgün aralıkla (2018 yazıları ve 2015 öğrenci yorumları dahil). Bu gerçek içerik düzenlemesi gibi durmuyor (Ç: otomatik/yuvarlanan `lastmod` damgası).
- Uzunluk: ~900-1.150 kelime, tablo yok, şema yok.

### 2.6 Yenilebilecek zayıflıklar (hepsi D, yorumlar Ç)
1. **Okul sayfası ince ve fiyatsız:** 340-430 kelime okul bilgisi, %37-41 şablon metin, fiyat PDF'te, rozet tarihi 19 ay geçmiş. Rakibi yenmek için okul x şube sayfasında HTML fiyat tablosu + tarih damgası yeter.
2. **Şehir sayfası meta description'ı tek kelime** (`İngiltere`, `Amerika`, `Kanada`), 5/5 örnekte. Başlık da jenerik. SERP snippet'i Google tarafından yeniden yazılıyor olmalı (Ç).
3. **Fiyat tablosu verisi kirli:** 107 hücrede sayı biçimi bozuk, Malta tablosunda bozuk hücre ve çift tablo, meta açıklama tabloda olmayan süreleri (8, 36 hafta) vaat ediyor.
4. **Tutarsız resmi bilgi:** kısa dönem vize ücreti £228 vs £214, UK fiyat sayfasında yanlış vize türü.
5. **Şema:** FAQPage, Article, Course, Product/Offer, LocalBusiness, Review hiçbir örnekte yok; yalnızca site genelinde Organization+aggregateRating (kendi beyanı, her sayfada) ve 13 sayfada Service+Breadcrumb. Okul/üniversite/blog sayfalarında BreadcrumbList bile yok.
6. **Kanonikal/sitemap karmaşası:** ~425 üniversite için aynı sayfa 2-3 URL'den, sitemap kanonikal olmayan URL'leri listeliyor; kanonikaller okul/üniversite sayfalarında göreli.
7. **Tarih yok:** blogda ve fiyat sayfalarında görünür tarih/yazar yok. 2027 sezon sayfası yok.
8. **Dönüşüm araçları zayıf:** fiyat/ülke/şehir sayfalarında yalnız bülten formu, WhatsApp hiçbir sayfada yok, `tel:` yalnız İzmir şube sayfasında, hesaplayıcı yok. Okul/üniversite sayfalarında 7 alanlı form var ama bu sayfalar trafik almayan uç sayfalar (Ç).
9. **Teknik:** 320-500 KB ham HTML (blog dizini 1 MB), JS tabanlı lazy-load, `cache-control: private`, 43 istekten 4 zaman aşımı (Ç: sunucu istikrarsızlığı olabilir, kesin değil, tek makineden gözlem).
10. **Fiyat tek kaynak değil:** ABD sayfasında tablo yok, UK sayfasında 9 şehir tablosu, şehir sayfalarında aynı tablo tekrar; hangi sayfa "kaynak" belli değil.
11. **Okul sayfası iç link çıkmazı:** şehir sayfasına geri link yok, ana içerikte yalnız yorumlar.

### 2.7 Kapsam listeleri
**Okul/marka sayfaları (159 marka; `/guncel-dil-okulu-promosyonlari` tablosu, ilk 150):**
Accord; Actilingua Academy; Active Language Learning; Alpadia Language Schools; Am Language Studio; Anglo Continental; Anglo-German Institute; Apollo Language Centre; ASA College; ATC Language School; Atlantic Language; Atlas Language School; Azurlingua; Bayswater College; BEET Language Centre; Berlitz ELA; Bloomsbury International; Brighton Language College; Browns English Language School; BWS Germanlingua; California Language Academy; Cambridge Academy of English; Capital School of English; Castle School of English; Cavilam; Celtica; CES Centre of English Studies; Churchill House; Clic; CLLC; Clubclass; Connect English San Diego; Converse International School of English; Cork English Academy; Cork English College CEC; Cornerstone International Community College of Canada; CPLC; Delfin English School; DID; Dilit; Discover English; Don Quijote; Dublin City University ELS; EasyFrench; ELI English Language Institute; ELS Language Centers; Emerald Cultural Institute; Enforex; English Path; ES; ESE; Estudio Sampere; ETC International; Exeter Academy; Expanish; F + U Academy of Languages; Frances King; French in Normandy; Galway Cultural Institute; Genki Japanese & Culture School; GISMA Language School; GLS German Language School; GoAcademy; Goethe Institut; Good Hope Studies; Greenwich English College; Griffith College Institute of Language; Griffith English Language Institute; Hancock International College; Hawthorn Melbourne; Headway Language Institute; Hispania Escuela De Espanol; Humboldt Institut; IELS Malta; ILA; ILSC Language Schools; Inlingua; International House; International Language Institute; ISI English Language School; ISI Japanese Language School; Kaplan International Languages; Kings Education; Kudan Institute of Japanese Language & Culture; LAL Language Centers; Leeds English Language School; Lewis School of English; Lexis English; Lexis Japan; Lexis Korea; LILA; Liden & Denz Language Centres; Linguaviva; Link School of English; Living Learning English; Living Learning Spanish; London School of English; LSI; LSI Portsmouth; LTL Language School; Malaca Instituto; Maltalingua; Manhattan Language; Mentor Language Institute; Middlesex University; Milner International College of English; Navitas English; New College Group; New York Language Center; OHC English; OISE; Oscars International; Oxford English Centre; Oxford International English Schools; PACE Language Institute; Quest Language Studies; Regent; Rennert; SCL International College; Scuola Leonardo da Vinci; Shafston International College; Skola; South & City College Birmingham; Southbourne School of English; Southern Cross Education Institute; Spinnaker School of English; Sprott Shaw Language College; St. Giles International; Stafford House; Strathfield College; Studio Cambridge; Studioitalia; Swan English Language Training; TALK English School; Tandem Germany; TEG English; Tennessee State University; That's Mandarin. (Kalan 9: The English Language Centre; The Language Academy; The Language Gallery; The New England School of English; Torquay International School; Twin; UCSD; Universal English UIT; Universal English College; University College Dublin ELA; University of California Irvine; University of Cape Town ELC; University of Delaware ELI; University of San Diego ELA; University of Toronto New College; University of Toronto SCS; VanWest College; Westbourne Academy; Wimbledon School of English; Wisconsin ESL Institute; York University.)
Ek: yaz okulu markaları (47 marka sayfası, ör. FLS, Summer Discovery, British Study Centres, Embassy Summer, Reach Cambridge, St Giles Juniors, Immerse Education, Bucksmore, Digital Media Academy, UC Berkeley Summer, Univ. of York Global Summer Schools); üniversite 625 benzersiz slug (UK 167, ABD 119, Kanada 45, İtalya 31, Almanya 23, Polonya 22, Ukrayna 21...).

**Dil okulu şehir sayfaları (200):** UK: Londra, Oxford, Cambridge, Brighton, Bournemouth, Birmingham, Bristol, Manchester, Liverpool, Bath, Canterbury, Cheltenham, Chester, Cardiff, Colchester, Devon, Eastbourne, Exeter, Harrogate, Hastings, Leeds, Newcastle, Portsmouth, Ramsgate, Southampton, Swanage, Torquay, Worthing, York, Torbay, Reading, Surrey, Edinburgh. ABD: Los Angeles, New York, San Francisco, Santa Monica, Boston, San Diego, Chicago, Berkeley, Irvine, Hollywood, Miami, Philadelphia, New Jersey, Atlanta, Atlantic City, Charlotte, Cincinnati, Cleveland, Dallas, Fort Lauderdale, Honolulu, Houston, Orlando, Phoenix, Portland, Seattle, Tampa, Washington DC ve ~30 küçük şehir. İspanya: Barselona, Madrid, Malaga, Valensiya, Sevilla, Alicante, Granada, Salamanca, Marbella, Tenerife, Cadiz. Almanya: Berlin, Münih, Bremen, Frankfurt, Köln, Hamburg, Duisburg, Stuttgart, Düsseldorf, Dresden, Hannover, Freiburg, Heidelberg, Göttingen, Bonn. Kanada: Toronto, Vancouver, Montreal, Calgary, Ottawa, Halifax, Victoria, London, Oshawa. İrlanda: Dublin, Galway, Belfast, Limerick, Cork, Bray. Avustralya: Sydney, Melbourne, Brisbane, Adelaide, Perth, Gold Coast, Cairns, Darwin, Byron Bay, Noosa. Malta: Sliema, St. Julian's, Gozo. Diğer: Cape Town, Paris, Nice, Montpellier, La Rochelle, Rouen, Milano, Roma, Floransa, Siena, Torino, St. Petersburg, Moskova, Pekin, Şanghay, Buenos Aires, Dubai, Tokyo, Osaka, Kyoto, Seul, Busan, Auckland, Viyana, Montreux, Lozan, Bangkok.

**Ülke (22 dil okulu ülke sayfası):** İngiltere, ABD, İspanya, Almanya, Kanada, İrlanda, Avustralya, Malta, Güney Afrika, Fransa, İtalya, Rusya, Çin, Güney Amerika, Dubai, Japonya, Kore, Yeni Zelanda, Avusturya, Online, İsviçre, Tayland. Lise: ABD, Kanada, UK, İrlanda, Almanya, İtalya, Fransa, İspanya, Norveç, İsveç, Finlandiya, Danimarka, İsviçre, Dubai, Tayland + online IB. Üniversite/master: İngiltere, ABD, Kanada, İtalya, Almanya, Polonya, Ukrayna, İrlanda, Hollanda, İspanya, Avustralya, Fransa, İsviçre, Dubai, Macaristan, Çekya, Çin, Kore, Singapur, Malezya, Tayland, Japonya, İsveç, Malta, Belçika, Litvanya, Vietnam. Şubeler (18): Taksim, Beşiktaş, Kadıköy, Bağdat Caddesi, Bakırköy, Ataşehir, Maslak, Ankara, İzmir, İzmit, Sakarya, Bursa, Çorlu, Kayseri, Gaziantep, Antalya, Adana, Bodrum.

## 3. ICES TURKEY

### 3.1 Teknik notlar (D)
- `robots.txt` (71 B): `Allow: /` + sitemap, hiçbir engel yok. Tek `sitemap.xml` (546 KB), `lastmod` + `changefreq` + `priority` + `image:image` etiketli. Sitemap'te `bilgi-talep-tesekkurler` (teşekkür sayfası) ve `sinav-basvurusu` gibi dönüşüm sayfaları da listeli.
- Laravel + Cloudflare: her sayfa `XSRF-TOKEN` ve `ices_turkey_session` çerezi basıyor, `cache-control: no-cache, private`, `cf-cache-status: DYNAMIC` (yani HTML Cloudflare'de önbelleklenmiyor, TTFB ~1 sn). Sayfa ham 85-210 KB, brotli ile ~12 KB (hafif).
- Ana sayfa JSON-LD: `Organization` (telefon `+90 444 22 03`, yani eksik/biçimsiz numara, adres Kadıköy, `founder`), iki `ItemList` (blog yazıları) ve **bir FAQPage bloğu (15 soru) katı JSON olarak geçersiz** (cevap metninde kontrol karakteri). Google'ın bunu tolere edip etmediğini doğrulamadım.
- Yazı yayıncısı olarak `Collab International` görünüyor; header'da "Kendin Başvur" (`collabacademic.com/icesturkey`, dış başvuru portalı) ve footer'da "Powered by Click To Peak".

### 3.2 URL envanteri (sitemap, 787 URL) (D, sınıflandırma sıra ve slug'a göre benim)

| Desen | Adet | Not |
|---|---:|---|
| Ana sayfa | 1 | ~8.000 kelime görünür metin (menü ve form dahil, uzun SEO bölümleri, yaz okulu danışmanlığı dahil) |
| Ülke / program hub'ları | 87 | üniversite (ülke) 26 (3'ü Japonya/Kore/Singapur lisans), yüksek lisans 25, dil okulu 12 (11 ülke + hub), lise 7, yaz okulu 5, sertifika 4, bölüm hub'ı 6 (mühendislik, sağlık, bilgisayar, psikoloji, işletme, mimarlık), genel hub 2 (`yurtdisi-universite-programlari`, `business-school`) |
| Şehir/şube sayfaları | 11 | 8 ofis (İstanbul Suadiye, Beşiktaş, Ankara, Adana, Bursa, Kocaeli, İzmir, Toronto) için 11 URL; Beşiktaş, Bursa ve İzmir ikişer URL'li (`izmir-egitim-danismani` ve `izmir-yurtdisi-egitim`) |
| Kurumsal/form | 4 | hakkımızda, bilgi talep formu, teşekkür sayfası, anlaşmalı okullar |
| Üniversite sayfaları | 298 | tek URL (`/university-of-leeds`), ülke/seviye ayrımı yok; Çin üniversiteleri lisans ve yüksek lisans ayrı URL |
| Dil/yaz okulu marka sayfaları | 63 | etiket "Yaz Okulları" altında bile dil okulları var (Kaplan, ILSC, LSI) |
| Lise / okul bölgesi sayfaları | 43 | Toronto District School Board, Vancouver School Board, vb. |
| Blog | 267 | 2025-03'te 114'ü aynı `lastmod` (taşınma), son 9 haftada ~2,2 yazı/hafta |
| Yazar sayfaları | 4 | `/didem-aticier` gibi (4.500 görünür kelime, yazı listesi) |
| Diğer | 9 | iletişim, blog, yorumlar, aydınlatma, açık rıza, iş fırsatları, etkinlikler, TIES, sınav başvurusu |

ICES'te **yok** (D): fiyat sayfası tipi, okul x şehir sayfası, ülke x şehir sayfası, vize sayfası tipi (vize yalnız blog yazısı: `/ogrenci-vizesi`, `/vize-nedir-vize-cesitleri-nelerdir` vb.), sınav sayfası tipi (27 civarı "X nedir" blog yazısı), burs sayfası tipi (17 civarı blog yazısı), yorum sayfası tipi (tek `/yorumlar`, içerik Elfsight widget'ı, statik HTML'de yorum yok, Review şeması yok).

### 3.3 Şablon anatomisi

#### A) Ülke x program hub'ı (`/ingiltere-dil-okullari`, `/ingiltere-universiteleri`, `/ingilterede-yuksek-lisans`, `/kanada-lise-egitimi`) (D)
- Title kalıpları:
  - Dil: `İngiltere Dil Okulu: İngilizce Dil Okul Fiyatları ve Programları`
  - Üni: `İngiltere Üniversiteleri | Lisans Eğitimi, Başvuru ve Fiyatlar`
  - YL: `İngiltere Yüksek Lisans | Master Programları, Başvuru ve Fiyatlar`
  - Lise: `Kanada'da Lise Okumak | Kanada'da Lise Eğitimi ve Fiyatları`
- Meta: `{Ülke} dil okullarına dair detaylı bilgi edinmek, {Ülke} dil okulu fiyatlarını öğrenmek için ICES Turkey kalitesini tercih edebilirsiniz.` (üni/YL: `... ICES Turkey güvencesiyle ulaşın`). Şablon, ülke adı değişiyor.
- H1: `{Ülke} Dil Okulları` (yalnız ad, yıl yok).
- H2 sırası, dil okulu (10): Neden {Ülke}'de Dil Eğitimi > Programları ve Süreleri > Popüler Dil Okulları (9 marka adı düz liste, **0 link**) > Başvuru Dönemi ve Tarihleri (tablo) > **Fiyatları ve Ücretleri (tablo)** > Konaklama > Yaşam ve Öğrenci Deneyimi > Vizesi > Çalışma > ICES Turkey Danışmanlığı. Yüksek lisans (13): Neden Avantajlı > Sistemi ve Süresi > En İyi Üniversiteler > Öne Çıkan Bölümler > Başvuru Şartları > Dönemleri > **Ücretleri** > YÖK Denkliği > Yaşam ve Konaklama > Vizesi > Çalışma > Neden İyi Bir Danışman Seçmeliyim? > ICES Danışmanlığı. Üniversite hub'ı (9-14, ülkeye göre): Başvuru Süreci > Danışmanlık Neden Önemli > **Danışmanlık Seçerken** > Personal Statement > Partner Üniversite Ağı > **Öne Çıkan Danışmanlık Firmaları (ICES, United Towers, IEFT, Atlas karşılaştırma tablosu)** > Kimler Almalı > Neden ICES.
- Kelime: dil ~1.570 (form öncesi) ile ~1.920 (footer öncesi); üniversite hub ~1.650-2.000; yüksek lisans ~1.100-1.450; Almanya üniversite hub ~3.060 görünür.
- Tablolar (D):
  - Dil: 2 tablo. **Başvuru dönemi** (`Ülke | Başvuru Dönemi | Son Tarih`, 4 satır, "Ülke" sütunu her satırda "İngiltere") ve **fiyat** (`Ülke | Program Türü | Ortalama Eğitim Ücreti`, 5 satır: Genel İngilizce 4 hafta £1.000-£1.500; Yoğun 4 hafta £1.200-£1.800; Akademik 12 hafta £3.500-£5.000; IELTS 6-8 hafta £1.800-£2.800; Yaz okulu 2-4 hafta £1.200-£2.000). Okul bazlı, şehir bazlı, konaklama toplamı yok.
  - Almanya üni: 3 tablo (THE 2025 sıralama tablosu 14 üni x 4 sütun; başvuru dönemi; ücret: devlet "ücretsiz veya düşük katkı payı", özel "ortalama 5.000-20.000 Euro").
- Tarih/yıl: "**2025 yılı itibarıyla**" 3 kez (UK dil sayfası); Almanya üni sayfasında THE 2025 ve "Ocak 2025 enflasyon". Görünür "güncelleme" tarihi yok.
- FAQ: FAQPage (D): UK dil 8, UK üni 11, UK YL 9, Kanada lise 7, Almanya üni 10 soru; cevaplar sayfa metninde de var.
- JSON-LD: BreadcrumbList + FAQPage. Organization yok (yalnız ana sayfada).
- CTA/form (D): her sayfada 4 form (modal + sayfa), formlar `bilgi-al-form` ve `iletisim-form`'a POST. Alanlar: Ad Soyad*, Telefon*, E-posta*, Okunan/Mezun Olunan Okul*, Ofis* (8 ofis), Program* (6 seçenek), Ülkeler (çoklu seçim), 2 onay kutusu (aydınlatma* ve kampanya) + gizli honeypot (`my_name`, `timestamp`). Yani **7 görünür veri alanı** (önceki rapor 8 demişti). Kayan WhatsApp widget'ı (ofis bazlı numara seçimi, 7 farklı wa.me numarası), yapışkan yan "infoModal" butonu, "Bilgi Formuna Git" bağlantısı, `tel:4442203` x3.
- İç linkler (D): her sayfada ~90 link'lik global mega-menü (ülke hub'ları) + 15 blog linki (footer "Son Bloglar"/"Popüler Bloglar"). Üniversite hub'ı 47 üniversite sayfasına link veriyor; **dil okulu hub'ı 0 marka sayfasına link vermiyor**; lise hub'ı 18 okul/bölge sayfasına link veriyor.
- Görsel: 19-66 `<img>`, hepsi native lazy, alt var (1 boş).

#### B) Üniversite sayfası (`/university-of-leeds`, `/liverpool-universitesi`) (D)
- Title: `{Üni} Üniversitesi Üniversite Değişim Programı & Kabul Şartları` (örn. `University of Leeds Üniversitesi Üniversite Değişim Programı...`: "Üniversite Üniversitesi" tekrarı ve "değişim programı" yanlış terim). Meta: `... için ücret, kabul şartları, başvuru koşulları ve detaylı program bilgilerine ICES Turkey güvencesiyle ulaşabilirsiniz.`
- H1: `University of Leeds`. H2 (13-15): Hakkında > Ranking > Mezun Kişiler ve Ünlü İsimler > Lisans Bölümleri > Yüksek Lisans > MBA > Gereken Not Ortalaması > Kabul ve Başvuru Şartları > **Fiyat ve Ücretler** > Başvuru Dönemi > Konaklama > Vize > Neden ICES > Yorumlar ve Görüşler.
- Ana içerik: form öncesi ~820-855 kelime, footer öncesi ~1.170-1.200 kelime (Leeds ve Liverpool).
- **Tablolar (Leeds):** 18 lisans bölümü x yıllık ücret (`Accounting and Finance £23.000`, ... `Medicene and Surgery £34.500`), 13 yüksek lisans (+ Full Time MBA £30.000), başvuru tarihleri. Liverpool: 2 satır aralık (`£18,800-£21,800`, `£19,900-£23,650`). Yani **bölüm bazlı yıllık ücret var**, Academix'ten daha detaylı; ama yıl etiketi yok, para sayı biçimi `£23.000` (nokta binlik).
- Bayatlık (D): "QS World Rankings 2020" (iki sayfada da), yazım hataları ("Otomtiv", "Mangement", "Emgineering", "Medicene"), İngilizce-Türkçe karışık liste.
- Metin tekrarı (D): Leeds vs Liverpool form öncesi ortak satır %2. Yani **metinler özgün (çoğu kaynak okulun tanıtımından), tekrar yok**; yalnız H2 iskeleti ortak.
- JSON-LD: yalnız `BreadcrumbList` (4 öğe: Ana Sayfa > Üniversite Programları > İngiltere Üniversiteleri > Üni). FAQ yok, Course yok.
- İddia (D): "Leeds Üniversitesi'nin Türkiye'de temsilcisi olan ICES Turkey ... başarısız olma ihtimalinizi neredeyse sıfıra indirmektedir." Doğrulanamayan, risk taşıyan metin (Ç: hukuki/Google "güvenilirlik" riski).

#### C) Dil/yaz okulu marka sayfası (`/kaplan-international`, `/ilsc`, `/lsi`) (D)
- Title: `Kaplan International Yaz Okulu Fiyat & Program Bilgileri`, `ILSC Yaz Okulu Fiyat & Program Bilgileri`, `LSI Yaz Okulu Fiyat & Program Bilgileri` (dil okulu markası da "Yaz Okulu" etiketli; breadcrumb Yaz Okulları > Amerika Yaz Okulları > ...).
- Kaplan: H2 (11) Merkezleri > Süreleri > Programı > Kabul Şartları > Başvuru Dönemi > **Fiyatları ve Ücretleri** > Konaklama > Vize > Neden ICES > Yorumlar; ~1.800 görünür kelime, 3 tablo. Fiyat: `4 hafta 1300-1500 $`, `8 hafta 2500-2700 $`, `12 hafta 3800-4000 $`, `24 hafta 6800-7600 $` ve not: "New York'daki okulun fiyatları düşünülerek yaklaşık yazılmıştır" (yani tek şehir, tek aralık, "yaklaşık").
- ILSC ve LSI: kısa (320-390 kelime), boş H2, "TIME TABLE" ve "DAHİL OLANLAR" bloğu; **ikisi arasında %30-36 aynı satır** (Derslikler, Aktiviteler, Dahil olanlar, timetable). **Fiyat yok** (LSI sayfasında sayısal ücret yok).
- JSON-LD: yalnız BreadcrumbList. İç link: marka sayfasından şehre/okula link yok.

#### D) Şehir/şube sayfası (`/istanbul-yurtdisi-egitim`, `/izmir-yurtdisi-egitim`) (D)
- Title: `İstanbul Suadiye (Merkez) Yurtdışı Eğitim Danışmanlık`, `İzmir Yurtdışı Eğitim Danışmanlığı | ICES Turkey`. Meta: `İzmir'deki en iyi ve en güvenilir yurtdışı eğitim danışmanlık hizmeti için ICES Turkey İzmir ofisimize bekleriz!` (İstanbul meta'sında "Kadıköy (Merkez)" ile başlıkta "Suadiye" tutarsız).
- H1 dışında **başka başlık yok**. İçerik: telefon, e-posta, adres, çalışma saatleri (Pzt-Cuma 10:00-18:00), form, ~1.000 kelime düz metin, 8 ofis listesi.
- JSON-LD: Breadcrumb + FAQPage (3 soru). **LocalBusiness / PostalAddress yok** (adres yalnız ana sayfadaki Organization'da).

#### E) Konu (bölüm) hub'ı (`/yurt-disi-muhendislik-egitimi`) (D)
- Title `Yurt Dışı Mühendislik Eğitimi`, **meta description yok**. 19 H2 (ülke bazlı H2'ler: Amerika, İngiltere, Almanya, Çin, Kanada, Hollanda'da Mühendislik; avantajlar; bölümler; şartlar; dil şartı; mezunlar nerede çalışır). ~970-1.320 kelime, 1 tablo (11 x 4), FAQPage 5 soru. Aynı şablon 6 bölüm hub'ında.

#### F) Blog yazısı (D)
- Title kalıbı: `{Başlık}` ya da `{Başlık} - ICES Turkey`; meta description çoğu yazıda **boş** (`2026 Yurt Dışı Eğitimde Maliyetler`) ya da başlığın kopyası (`Türkiye'de Yurtdışı Lisans Danışmanlığı: Doğru Firmayı Nasıl Seçersiniz?`). Bir yazıda 2 H1.
- Yapı: H1, görünür tarih (`29 Haziran 2026`), okuma süresi (`3 Dakika`), "İçindekiler" (TOC), H2'ler, bazı yazılarda 1-2 tablo, yazı sonunda form.
- JSON-LD: `Article` (`datePublished`, `dateModified`, `author` Person "Didem Atıcıer, Baş Yazar" + yazar sayfası URL'si, `publisher` Organization "Collab International", `image` ImageObject) + BreadcrumbList. 24/24 örnekte var.
- Uzunluk (son 20 yazı, form öncesi): 978-2.157 kelime, medyan ~1.350. Tablo: 20 yazının 8'inde var.
- Kalite: `/2026-yurt-disi-egitimde-maliyetler` yalnız ~360 kelime, 1 H2, tablo yok, ülkeler için jenerik aralıklar (Almanya 150-350 Euro katkı payı...), ama `dateModified: 2026-09-26`. `/toefl-nedir` başlığı hâlâ "TOEFL Nedir? 2020 TOEFL Sınavı Başvuru Tarihleri" (`datePublished 2025-03-04`), içerik 2020 ücretiyle.

### 3.4 Fiyat sunumu (D)
- **Para birimi:** `£`, `$`, `Euro`; sayı biçimi karışık (`£1.000 - £1.500`, `1300-1500 $`, `£23.000`, `£18,800-£21,800`).
- **Birim:** yıllık (üniversite), program süresi bazlı toplam (dil okulu), hepsi **aralık veya "ortalama"**. Okul bazlı dil okulu fiyatı yok (LSI/ILSC'de hiç yok, Kaplan'da tek şehir tahmini). Konaklama yalnız haftalık genel aralık (`£150-£350`).
- **Yıl etiketi:** fiyat bloklarında yok; metinde "2025 yılı itibarıyla" (3 kez) ve "QS 2020", "THE 2025". 10 Kasım 2026'da güncel yıl etiketi taşıyan fiyat yok. "2027" yalnız ana sayfada geçiyor, fiyatla ilişkisiz.
- **Tazelik:** blog yazılarında `dateModified` var; hub/üniversite sayfalarında görünür tarih yok. Sitemap `lastmod`: 404 üniversite/okul sayfasının çoğu 2025-08/2025-12, 55'i 2026-08 (toplu güncelleme dalgası).
- **Kaynak beyanı:** "Not: Ücretler programa ve üniversiteye göre değişiklik gösterebilir. Bu nedenle ortalama rakamlar verilmektedir." tipi sorumluluk reddi, resmi kaynak linki yok.
- **Hesaplayıcı:** yok. Header'da "Kendin Başvur" dış portalı.

### 3.5 Blog ve içerik motoru (D)
- Sitemap: 267 yazı. Dağılım (`lastmod`, taşıma dalgası dahil): 2025-03 114, 2025-05 41, 2025-09/10 30, 2026-07 27, 2026-09 17, 2026-10 15, 2026-11 3.
- **Son 20 yazı (yayın tarihi, `datePublished`; D):** 2026-11-04 Üniversite Başvurusu İçin Danışmanlık Almak Gerekli mi?; 10-14 Yurt Dışı Yüksek Lisans Rehberi; 10-14 Çalışarak Eğitim Alma 2026; 10-14 Yurtdışı Üniversite Danışmanlığı Seçerken; 10-08 En Kolay Kabul Eden Üniversiteler; 10-08 Hollanda Üniversitelerine Başvuru 2026; 10-05 Kariyer Hedefine Uygun YL Programı; 10-05 İngilizce MBA Programları; 09-26 Türk Öğrenciler için Yurtdışı Eğitim Rehberliği; 09-26 Diploma Denkliği Olan Ülkeler 2026; 09-26 Lisans için Danışmanlık (Doğru Firma); 09-26 İngiltere Rotaları ve UCAS (aile rehberi); 09-26 2026'da YL Maliyetleri; 09-26 2026 Yurtdışı Eğitim Planı; 09-21 Yurt Dışında Eğitim Seçenekleri; 09-21 Lise Değişim Maliyetleri 2026; 09-19 Master Başvurusu Rehberi; 09-19 Hangi Ülkede Öğrenci Vizesi Kolay; 09-19 2026'da Yurtdışında Eğitim; 09-01 Lisans Danışmanlığı Doğru Firma.
- **Kadans:** 20 yazı / ~9 hafta (1 Eylül - 4 Kasım) = haftada ~2,2 yazı, düzenli aralıklı. Bunların 7'si `dateModified` ile sonradan güncellenmiş (örn. 2026-09-01 yazı 11-04'te güncel).
- Kategori/Konu (slug regex, yaklaşık, benim sınıflandırmam): bölüm/okumak rehberleri ~35, eğitim sistemi/ülke ~31, sınav "X nedir" ~27, en iyi/sıralama ~23, burs ~17, maliyet ~15, İngilizce öğrenme ~14, vize/çalışma izni ~14, danışmanlık firması seçimi 5 (2026'da artan), diğer ~86.
- Strateji (Ç): 2026 Temmuz'dan itibaren yazılar "yurtdışı eğitim danışmanlığı seçimi" ve "başvuru rehberi" tipi ticari sorgulara (head term) kayıyor; hub sayfalarda da "danışmanlık firmaları karşılaştırma tablosu" var (ICES, United Towers, IEFT, Atlas). Bu, "ices" markasını ve AI özetlerini hedefleyen bir yapı gibi duruyor.
- Kanibalizasyon (D): `turkiye-de-yurtdisi-egitim-programlari-ingiltere-rotalari-ve-ucas-destegi-icin-aile-rehberi` ile `turkiye-de-yurt-disi-egitim-programlari-ingiltere-egitim-rotalari-...` aynı konu iki URL; `turkiye-de-yurtdisi-lisans-danismanligi-dogru-firmayi-nasil-secersiniz` ile `turkiye-de-lisans-egitimi-icin-yurtdisi-egitim-danismanligi-dogru-firma-nasil-secilir` aynı niyet iki URL.
- Eski yazılar: 2018-2020 dönemi içerikler hâlâ sitemap'te (`dunyanin-en-iyi-100-universitesi-2018`, `2020-2021-yili-universite-surecleri-bilgilendirme`), 2025-03'te taşınmış.

### 3.6 Yenilebilecek zayıflıklar (D, yorumlar Ç)
1. **Dil okulu fiyatı jenerik ve bayat:** 5 satırlık ortalama tablo, "2025 yılı itibarıyla", okul/şehir/konaklama bazlı rakam yok. En büyük açık.
2. **Dil okulu hub'ından marka sayfalarına 0 link** (popüler okullar düz metin), marka sayfaları 63 adet ve çoğu ince (320-390 kelime) ve "Yaz Okulu" diye yanlış etiketli.
3. **Üniversite sayfaları bayat/hatalı:** QS 2020, yazım hataları, "Üniversite Değişim Programı" yanlış terim, ücret tablosunda yıl yok.
4. **Meta description:** bölüm hub'ında yok, blog yazılarında boş veya başlığın kopyası.
5. **Şube sayfalarında LocalBusiness şeması yok**, tek H1; adres yalnız ana sayfadaki Organization'da (tek Kadıköy adresi), 8 ofis için yapılandırılmış veri yok. İstanbul Beşiktaş, Bursa ve İzmir için ikişer URL var; İzmir'de `/izmir-egitim-danismani` (941 kelime, ayrı meta, kendi kanonikalı) ile `/izmir-yurtdisi-egitim` (1.602 kelime) aynı ofis için ayrı sayfalar, cümlelerin ~%78'i ortak (çoğu form/menü), niyet çakışması benim çıkarımım (Ç).
6. **Yorumlar:** statik HTML'de sıfır yorum (Elfsight widget), Review/AggregateRating şeması yok. Google profili 4,8/447 (önceki rapor) site dışında kalıyor.
7. **Teknik:** HTML önbelleğe alınmıyor (TTFB ~1 sn, `DYNAMIC`), her sayfada çerez, ana sayfa ~8.000 kelime görünür metin, ana sayfada geçersiz FAQ JSON-LD. Telefon biçimi eksik (`+90 444 22 03`).
8. **Tarihsiz hub'lar:** ülke sayfalarında "son güncelleme" yok; blogda var ama 2020 başlıklı TOEFL yazısı gibi bayatlar duruyor.
9. **İddia riski:** "başarısız olma ihtimalinizi neredeyse sıfıra indirir", "Türkiye'de temsilcisi" gibi doğrulanamayan ifadeler.
10. **Uzun form:** 7 zorunlu/seçili alan + okul bilgisi (kapıda bekleten alan: "Okunan/Mezun Olunan Okul*" zorunlu).

### 3.7 Kapsam listeleri
**Ülkeler (üniversite hub'ları, 22 + 3):** Almanya, Amerika, Avustralya, Avusturya, Çekya, Çin, Danimarka, Estonya, Finlandiya, Fransa, Gürcistan, Hollanda, İngiltere, İrlanda, İspanya, İsveç, İtalya, Kanada, Letonya, Litvanya, Macaristan, Polonya; ayrıca Japonya, Kore, Singapur (lisans). Yüksek lisans: 25 URL (yukarıdakilere benzer + Singapur, Japonya, Kore). Dil okulu: Almanya, Amerika, Avustralya, Dubai, Fransa, İngiltere, İrlanda, İspanya, İtalya, Kanada, Malta. Lise: Amerika, Kanada, Fransa, İtalya, Almanya, İngiltere. Yaz okulu: Amerika, İngiltere, Kanada, Malta. Sertifika: Amerika, İngiltere, Kanada. **Şehirler (yalnız ofis):** İstanbul (Suadiye/Kadıköy, Beşiktaş), Ankara, Adana, Bursa, Kocaeli, İzmir, Toronto. Okul/destinasyon şehri sayfası yok.

**Dil/yaz okulu markaları (63, slug'dan türetilmiş):** ESE Malta; ILSC Avustralya; ILSC Kanada; Delfin English School; New Brunswick International Student Program; English Language Centres; The Canadian Language Learning College; LAL Apollo Irlanda; Atlas Language; CES; ACE English; French in Normandy Rouen; Oxford English Centre; David Game College; St Giles London Central; OHLA; MLS College BBSI; The Language Training Co Bournemouth; University of Toronto; VGC International College; Malaca Institut; Boston Emmanuel College; UCLA; Kaplan International; ELC UCLA; Converse International School of English; TLA; TLA Fort Lauderdale; Rennert Summer School; Keiser University; Ave Maria University; Pratt Institute; Manhattan College; ILSC; ELC; UC Berkeley; California State University; IPSA International Junior Camp; University of Reading; Queen Anne's School; Fulmer Grange College; Brunel University; Ruskin College; The Language Training Co; Harrow House; Cavendish School of English; Capital School of English; Anglo Continental; LTC; Embassy English Brighton; Brighton College; UWE; Bristol Language Centre BLC; Sir Richard College; The Bellerbys College; Royal Hospital School; Liverpool School of English LSE; LILA; Experience English; NSL National School; ESL University of Ottawa; King George International College; LSI.

**Üniversite sayfaları (298; sitemap sırasındaki ilk 87, slug'dan türetilmiş):** Liverpool; University of the Arts London; Swansea; Colorado State; Carleton; California State LA; Northampton; Boston University; City University London; Uppsala; Cardiff; Linköping; Brunel London; Stockholm; Bristol; KTH; Birmingham City; Calgary; British Columbia; Simon Fraser; Niagara International College; Seneca College; Berkeley College; Florida International; South Florida; New York Film Academy; UCLA; Central Florida; Oregon State; Nebraska Lincoln; Kansas State; George Mason; Florida Atlantic; Southern Cross; IBS University of Business; Warsaw School of Economics; University of Economics and Human Sciences Warsaw; Poznan University of Technology; Poznan University of Economics; Lazarski; Bielsko-Biala; Kozminski; Cologne Business School; Southampton; Portsmouth; Plymouth; CUNY; Sheridan; Waterloo; Pecs; Budapest METU; BME Budapest; Szeged; Bath; Dublin City; Fanshawe; Lodz; Limerick IT; Montpellier Business School; OCAD; Surrey; Padova; Pisa; Wroclaw Economics; Wroclaw Technology; Westminster; Maynooth; Toronto Metropolitan; Humber; Griffith College; Guelph; Oxford Brookes; Medical University of Warsaw; York; Western Ontario; Toronto; Politecnico di Milano; GISMA; Warsaw University; Tilburg; Erasmus Rotterdam; Warsaw University of Technology; Ca' Foscari; Aarhus; Haaga-Helia; Helsinki; Jönköping; Hanken; Universidad Europea de Madrid; Tallinn University of Technology. (Devamında Leeds, Manchester, Edinburgh, Glasgow, Trinity College Dublin, UCD, Arizona State, Northeastern ve 4 kampüsü, SRH, IU, Macromedia, Paris School of Business, Semmelweis, Çin: Tsinghua, Zhejiang, Wuhan vb. gibi ~210 sayfa daha.)

## 4. Campus Global için kopyalanacak kalıplar ve yenme planı (benim çıkarımım, Ç)

**Kopyalanacak (rakipten kanıtlı iyi pratik):**
1. **Academix'in ülke > şehir > okul x şube hiyerarşisi** ve ülke sayfasından 33 şehir sayfasına kart bloğu, şehir sayfasından 44 okul sayfasına link. Url sözdizimi: `/{ülke}-dil-okulu`, `/{şehir}-dil-okullari`, `/{marka}/{şube}`.
2. **Ülke sayfasında "fiyat örneği" tablosu** (şehir + program, eğitim, konaklama, toplam) ve oradan ayrıntı fiyat sayfasına iç link. Academix bunu yalnız 3 satırla yapıyor; biz 4/12/24 haftalık ve toplamlı yapabiliriz.
3. **Fiyat PDF'lerini bir "promosyon/fiyat listesi" hub'ında toplamak** (OKUL ADI | BROŞÜR | FİYAT LİSTESİ | PROMOSYON | BİTİŞ TARİHİ) fikri iyi; ama HTML satırı + tarih + kaynak ile.
4. **Academix'in yeni iskeleti** (Nedir > Kimler İçin > Program Türleri > Fiyat > Konaklama > Vize > Çalışma > Gerçekçi Öğrenci Senaryoları > SSS > "X ile Planlama") ve "gerçekçi öğrenci senaryoları" (profil + toplam maliyet aralığı) bloğu.
5. **ICES'in Article + Person + datePublished/dateModified + görünür tarih + okuma süresi + İçindekiler** yazı kalıbı ve haftada ~2 yazı kadansı.
6. **ICES'in ülke hub'ında FAQPage** (8-11 soru, cevap görünür), **üniversite sayfasında bölüm bazlı yıllık ücret tablosu**, **danışmanlık firması karşılaştırma tablosu** (hub'da kendini ilk sıraya koyan tablo).
7. **ICES'in her sayfada WhatsApp (ofis bazlı numara) + `tel:` + kısa form** düzeni; Academix'te bunların hiçbiri yok.
8. **Academix'in öğrenci/danışman yorumlarını okul ve şehir sayfasına 16'şar bağlama** düzeni (yorum sayfaları iç link omurgası).

**Yenme planı (zayıflıklara karşı):**
- **Tek kaynaklı HTML fiyat verisi + tarih + kaynak:** her okul x şube sayfasında 4/12/24 hafta tablo, "toplam = eğitim + konaklama" sütunu, haftalık birim fiyat, para birimi sabit (`£1.620` biçimi, tek format), `Son güncelleme: 10 Kasım 2026` ve "Kaynak: okulun resmi 2027 fiyat listesi" satırı. Academix'te okul sayfası PDF'e bağlı ve rozet 19 ay eski; ICES'te okul bazlı rakam yok.
- **2027 sezonu için ilk olmak:** iki sitede de "2027" fiyat sayfası yok (D). `{ülke} dil okulu fiyatları 2027` sayfalarını erken yayınlamak boş alan.
- **Hesaplayıcı:** iki rakipte yok (D). Okul + hafta + konaklama seçip toplam veren araç, hem SEO (etkileşim) hem lead aracı olur.
- **Her sayfa tipine doğru şema:** `Course`/`Offer` (okul x program), `FAQPage` (ülke/şehir), `BreadcrumbList`, `Article` (blog), `LocalBusiness` (6 ofis). Academix'te FAQPage/Article/Course/LocalBusiness yok, ICES'te Course/LocalBusiness/Review yok.
- **Şehir sayfalarına özgün meta description:** Academix'te tek kelime. Biz `{Şehir} dil okulu fiyatları 2027: 4, 12 ve 24 hafta, konaklama dahil | Campus Global` gibi yazarız.
- **Kanonikal/sitemap temizliği:** Academix'in 425 üniversiteyi 2-3 URL'den vermesini taklit etmeyelim; tek URL, mutlak kanonikal, sitemap yalnız kanonikalı içersin.
- **Okul sayfasında özgün içerik:** 340 kelimenin %40'ı şablon. Bizde okul başına özgün 400+ kelime, şehir sayfasına geri link, o okul için öğrenci yorumu ve sıkça sorulan 3-4 soru yeterli.
- **Dönüşüm:** fiyat/şehir sayfasında sabit WhatsApp + `tel:` + 3 alanlı form. Academix'te sıfır, ICES'te 7 alan ve zorunlu "okul" alanı.
- **Fiyat tutarlılığı:** vize ücretleri gibi resmi rakamlar için tek veri dosyası ve görünür kaynak (GOV.UK vb.), tarihle.

## 5. Doğrulanan / çıkarım özeti

**Doğruladım (indirdiğim HTML, sitemap, başlık):** tüm URL sayıları ve desenleri; title/meta/H1/H2 dizileri; tablo boyutları ve içerikleri; JSON-LD türleri (Academix 34 sayfa, ICES 45 sayfa taradım); WhatsApp/`tel:`/form alanı sayıları; iki Academix üniversite çiftinin (Aston, Alvernia) birebir aynı olması ve kanonikalı; 159 okullu promosyon tablosunun istatistikleri; okul sayfası metin örtüşmesi (cümle/satır eşleşmesiyle); ICES'in son 20 yazısının `datePublished` değerleri; fiyat sayfalarında "2027" yokluğu; sunucu başlıkları.

**Çıkarım/tahmin (kesin değil):** Academix blog yayın tarihleri (CDN dosya adındaki .NET tick değeri; yükleme zamanı), sitemap `lastmod`'un yapay olduğu, ~425 üniversite çiftinin hepsinin Aston gibi davrandığı, ICES blog konu kategorileri (slug regex), şablon metin üretim hattı yorumu, Academix zaman aşımlarının sunucu kaynaklı olduğu, ICES FAQ JSON-LD'nin Google'da işlenip işlenmediği, "ICES'in kendini ilk sıraya koyan tablosu AI özetleri içindir" yorumu, Google'ın sıralamada hangi sayfayı öne çıkardığı. Arama hacmi, trafik, Google sonuç sayfası ve mobil render bu çalışmada ölçülmedi.

## Ek: kanıt URL'leri
Academix: `/robots.txt`, `/sitemap.xml`, `/`, `/yurtdisinda-dil-okulu/ingilterede-dil-okulu`, `/yurtdisinda-dil-okulu/ingiltere-dil-okulu-fiyatlari`, `/yurtdisinda-dil-okulu/amerika-dil-okulu-fiyatlari`, `/yurtdisinda-dil-okulu/malta-dil-okulu-fiyatlari`, `/yurtdisinda-dil-okulu/irlanda-dil-okulu-fiyatlari`, `/yurtdisinda-dil-okulu/fiyat-listeleri`, `/yurtdisinda-dil-okulu/guncel-dil-okulu-promosyonlari`, `/yurtdisinda-dil-okulu/londra-dil-okullari`, `/manchester-dil-okullari`, `/new-york-dil-okullari`, `/canterbury-dil-okullari`, `/toronto-dil-okullari`, `/yurtdisinda-dil-okulu/kaplan-international-languages` (+ `/london-covent-garden`, `/bournemouth`), `/yurtdisinda-dil-okulu/lsi/london-central`, `/ingilterede-universite/aston-university`, `/ingilterede-master/aston-university`, `/yurtdisinda-universite/aston-university`, `/amerikada-universite/alvernia-university`, `/amerikada-master/alvernia-university`, `/yurtdisinda-foundation/ingilterede-foundation/oncampus-aston-university`, `/yurtdisinda-yaz-okulu/ingilterede-yaz-okullari`, `/yurtdisi-vize/ingiltere-vizesi`, `/sehir-rehberi/londra`, `/yurtdisinda-lise/amerikada-lise`, `/iletisim/izmir-yurtdisi-egitim-danismanlik`, `/ogrenci-yorumlari/kaplan-international-covent-garden-dil-okulu`, `/yurtdisi-egitim-makaleleri` (+ 3 yazı), `/yurtdisi-egitim-haberleri`, `/yurtdisi-egitim-etkinlikleri` (hepsi `https://www.academix.com.tr` altında).
ICES (`https://www.icesturkey.com` altında): `/robots.txt`, `/sitemap.xml`, `/`, `/ingiltere-dil-okullari`, `/kanada-dil-okullari`, `/ingiltere-universiteleri`, `/almanya-universiteleri`, `/ingilterede-yuksek-lisans`, `/kanada-lise-egitimi`, `/yaz-okulu-programlari`, `/university-of-leeds`, `/liverpool-universitesi`, `/kaplan-international`, `/ilsc`, `/lsi`, `/istanbul-yurtdisi-egitim`, `/izmir-yurtdisi-egitim`, `/yurt-disi-muhendislik-egitimi`, `/anlasmali-okullar`, `/yorumlar`, `/bilgi-talep-formu`, `/didem-aticier`, `/blog` ve sayfa 1'deki ilk 20 yazı, `/toefl-nedir`, `/almanya-da-yasam-maliyetleri`, `/2026-yurt-disi-egitimde-maliyetler`.
