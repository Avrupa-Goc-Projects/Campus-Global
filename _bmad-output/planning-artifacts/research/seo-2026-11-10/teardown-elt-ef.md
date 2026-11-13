# ELT ve EF rakip teardown: sayfa şablonları, URL envanteri, fiyat sunumu, yayın temposu

Tarih: 2026-11-10. Kapsam: elt.com.tr (ana odak), ef.com.tr (hafif geçiş: /pg/dil-okullari/ yapısı ve fiyat sunumu). Salt okunur araştırma.
Önceki rapor (tr-competitors-report.md) tekrar edilmedi, derinleştirildi.

## 0. Okuma notu

Etiketler:

- **[D]** = indirilen HTML, sitemap, JS dosyası ya da herkese açık WP REST yanıtında doğrudan gördüm.
- **[Ç]** = benim çıkarımım, kanıt dolaylı. Kesin gerçek gibi okunmamalı.
- **[S]** = sınır / doğrulamadım.

Yöntem:

- Yalnızca curl, genel Chrome User-Agent, kişisel bilgi yok. Her istekten önce 1 sn bekleme (script içinde `sleep 1`).
- İstek sayısı: ELT 53 (robots 1, sitemap 5, HTML 37, JS 1, WP REST 8 + HEAD 1), EF 18 (robots 1, sitemap 8, HTML 9). Her site için 60 sınırının altında.
- Hiçbir tarayıcı / Playwright / Chrome aracı kullanılmadı. JS çalıştırılmadı: ELT fiyat konfigüratörünün AJAX uç noktası çağrılmadı, yalnızca JS kaynağı okundu.
- Kelime sayımı: `<main>` ile footer arası görünür metin, tablolar hariç, boşlukla ayrılmış token. Tablo hücreleri ayrı sayıldı. "İlginizi çekebilir" kartları ve SSS bu sayıya dahildir.
- ELT yayın tarihleri için sitemap `lastmod` yetersiz olduğundan (toplu güncelleme gürültüsü) herkese açık `wp-json/wp/v2/posts` yanıtı kullanıldı (`date`, `modified`, `link` alanları; robots.txt yalnızca /wp-admin/ engelliyor). Toplam 720 yazı, sitemapteki 720 ile örtüşüyor [D].

### 0.1 Önceki rapora düzeltme ve eklemeler

| Önceki rapor | Bu çalışmada ölçülen |
|---|---|
| "Hiçbirinde hafta + şehir + konaklama seçip toplam veren hesaplayıcı yok" | **Yanlış genelleme, ELT için düzelttim.** `/fiyat-teklifi-iste` 5 adımlı bir fiyat/teklif konfigüratörü: ülke, şehir, okul, kurs başlangıç tarihi (yalnız pazartesi), kurs, hafta, konaklama, ek hizmetler, kişisel bilgi; sağda canlı "Teklif Özetin". Fiyatı CRM'den `getProductPriceList` ile çekiyor (aşağıda 3.10). [D, kaynak kod okundu, canlı çalıştırmadım] |
| ELT İngiltere "860 satır", "~12.000 kelime" | 875 `<tr>` (1 başlık + 47 kampüs bloğu + 130 bölüm satırı + 697 ürün satırı), 4.691 GBP hücresi. Ana içerik nesri ~3.950 kelime + ~13.300 tablo token'ı. Sayım yöntemi farkı. [D] |
| 1.892 URL, 711 yazı, 330 gidenler anlatıyor | Güncel sitemap: 1.902 satır, 1.899 tekil URL. 720 yazı (323 gidenler anlatıyor + 7 hub/kategori ayrı). [D] |
| "4 alanlı form + KVKK" | Biraz eksik: 3 adımlı bottom-sheet (1 Program seç, 2 Ülke(ler) seç, 3 Bilgiler). 3. adım: Ad Soyad*, Telefon*, E-posta*, Bulunduğunuz Şehir* (açılır), Şube* (açılır), Mesaj (isteğe bağlı) + KVKK / Ön Görüşme Açık Rıza onay kutusu. Yani 5 zorunlu alan, ama ilk 2 adım tek dokunuş. [D] |
| ELT "Product/aggregateRating" | Doğru, ama yalnızca `name + aggregateRating` (offers yok) ve rehber/vize/NC sayfalarında da var (3.0 ve 7). [D] |

---

## 1. ELT: teknik özet

- WordPress, All in One SEO v5.0.5 sitemap'i (sitemap.xml içindeki yorum satırı), özel tema "meridyen", özel eklenti `elt-fiyat-listesi` (script yolu `/wp-content/plugins/elt-fiyat-listesi/assets/js/eltfl.js`), Cloudflare önünde. [D]
- robots.txt: yalnızca `Disallow: /wp-admin/` (admin-ajax izinli), `Sitemap: /sitemap.xml` ve `/sitemap.rss`. [D] (https://www.elt.com.tr/robots.txt)
- Sitemap: `post-sitemap.xml` (720), `page-sitemap.xml` (1.000), `page-sitemap2.xml` (162), `category-sitemap.xml` (20). Hepsinde `lastmod`, `changefreq`, `priority` ve görsel var. [D]
- Footer: "(c) 2026 ELT Yurtdışı Eğitim, Mavi Diploma markasıdır." [D]
- Ölçüm: GA4, Google Ads (dönüşüm + remarketing), Meta Pixel, Ahrefs Analytics, Koko Analytics; CRM izleme noktası `lift.applytogo.com/api/Anonymous/TrackPoint` (inline config, /fiyat-teklifi-iste sayfası). Çerez rızası kendi "mrd_consent" mekanizması. [D]
- Her sayfada ~580-710 `<a>` (mega menü + footer); ana içerik alanında ülke sayfasında 25, şehir sayfasında 31, okul sayfasında yalnızca 2 iç link. [D]

---

## 2. ELT: URL envanteri (sitemap, 1.899 tekil URL)

Sınıflandırma URL yolundan yapıldı, sayfa içeriğine tek tek bakılmadı; "[Ç]" olanlar yaklaşık.

| Desen | Adet | Örnek / kanıt | Not |
|---|---:|---|---|
| Dil okulu **ülke hub** `/{ülke}-dil-okullari` | 20 | /ingiltere-dil-okullari, /amerika-dil-okullari, /malta-dil-okullari | Almanya, Amerika, Avustralya, Avusturya, Çin, Dubai, Fransa, Güney Afrika, İngiltere, İrlanda, İskoçya, İspanya, İtalya, Japonya, Kanada, Macaristan, Malta, Rusya, Ukrayna, Yeni Zelanda. Hepsi lastmod 2026-09/10. [D] |
| Dil okulu **şehir** `/{ülke}-dil-okullari/{şehir}-dil-okullari` | 85 | /ingiltere-dil-okullari/londra-dil-okullari | İngiltere 20, Amerika 11, Almanya 8, Avustralya 6, İspanya 6, Fransa 5, İtalya 5, Kanada 5, İrlanda 4, Malta 4, diğerleri 1-2. Lastmod: 24'ü 2026, 20'si 2025, 40'ı 2024. [D] |
| Dil okulu **okul sayfası** `/{ülke}.../{şehir}.../{okul}` | 276 (derinlik 3) + 29 (ülke altında doğrudan okul/rehber) + 1 (derinlik 4 program) = 306 | /ingiltere-dil-okullari/oxford-dil-okullari/kings-education-oxford-dil-okulu | Lastmod yılı (276): 2022:5, 2023:2, 2024:154, 2025:109, **2026:6**. Yani %97,8'i 2026 öncesi. [D] |
| Üniversite **ülke hub** | 20 | /almanyada-universite-egitimi, /ingilterede-universite | 19 ülke + genel /universite. [D] |
| Üniversite / program / rehber (hub altı) | 483 + 7 | /ingilterede-universite/university-of-law | Üniversite sayfaları ve rehber sayfaları karışık [Ç]. Lastmod: 416'sı 2026 (toplu yenileme). Ukrayna ayrı: 39 sayfa + 1 hub (/ukrayna/*). |
| Yüksek lisans | 19 hub + 35 sayfa = 54 | /ingilterede-yuksek-lisans, /yurtdisinda-yuksek-lisans/yurtdisinda-yuksek-lisans-maliyetleri | [D] |
| Yurtdışı lise | 1 hub + 6 ülke hub + 46 okul/rehber = 53 | /yurtdisinda-lise/ingilterede-lise/kings-ely | Ülke hub'ları altında okul sayfaları: İngiltere 29, İsviçre 5, Kanada 4, İrlanda 2; ayrıca Amerika, Almanya, Dubai, İtalya (H-Farm) ve 3 rehber sayfası. [D] |
| Yaz okulu | 9 hub + 34 sayfa = 43 | /ingiltere-yaz-okullari/embassy-summer-londra-mile-end-yaz-okulu | Sayfa = okul x konaklama varyantı (örn. "did-munih-residence-konaklama", "malta-ese-salina-yaz-okulu-salina-bay-aile-yani"). `*-yaz-okullari` altında Almanya 8, Amerika 7, Malta 6, İngiltere 3, İrlanda 2, Kanada 1, İspanya 1 (28) + `/yazokullari/*` altında 6. [D] |
| Work and Travel / Work and Study / Amerika'da staj | 67 (+ blogda 24 W&T yazısı) | /workandtravel/*, /work-and-study/*, /amerikadastaj/* | 2012 kaynaklı eski yazılar çoğunlukta. [D] |
| Sınav / kurs (`/dilokullari/*`) | 23 | /dilokullari/ielts, /toefl, /testdaf-sinavi, /gre-sinavi-graduate-record-examination, /teachertraining, /havacilik-ingilizce | Programatik değil, elle yazılmış. [D] |
| Sertifika programları | 10 | /sertifika/* | [D] |
| **Vize** sayfası | ~3 | /ingilterede-universite/ingiltere-ogrenci-vizesi, /workandtravel/j1-vizesi-nedir (+ haber: malta-vize-randevulari-aciliyor) | Programatik vize şablonu **yok**. [D] |
| **Sınav tarihi / burs** | haber akışında | "sinav" geçen 31 URL, "burs" geçen 24 URL (çoğu /haberiniz-olsun/) | Burs hub'ı yok, haber olarak yayınlıyor. [D] |
| **Blog** | 132 yazı + 9 hub/kategori (8 kategori) | /blog, /blog/sehir-rehberi/valencia | Kategori sayıları: yurtdışı lisans 41, work & travel 24, şehir rehberi 21, yüksek lisans 18, dil okulu 17, yaz okulu 5, work & study 4, lise 2. Hub 7 sayfa sayfalı. [D] |
| **Haberiniz Olsun** (kampanya/burs/başvuru haberi) | 181 + 1 hub | /haberiniz-olsun/ue-ocak-2027-burs-indirim | [D] |
| **Gidenler Anlatıyor** (referans) | 323 + 7 hub/kategori | /gidenler-anlatiyor/ref-dil-okulu/sercan-o-ec-brighton | Alt kategori: ref-dil-okulu 123, ogrenci-gorusleri 80, ref-universite 66, ref-yuksek-lisans 41, ref-work-and-travel 10, ref-yaz-okulu 3. [D] |
| **Şube** `/{şehir}-yurtdisi-egitim` | 13 | /izmir-yurtdisi-egitim | Beşiktaş, Bakırköy, Kadıköy, Ankara, İzmir, Bursa, Antalya, Adana, Mersin, Sakarya, Gaziantep, Bodrum, Kocaeli. [D] |
| **Araç** | 3 | /almanyada-universite-egitimi/nc-puan-hesaplama, /ingilizce-seviye-testi, /fiyat-teklifi-iste | Fiyat listesi tabloları ayrıca ülke/şehir sayfalarında. [D] |
| İK / franchise / yasal / diğer | ~19 | /bizimle-calismak-ister-misiniz-*, /franchise-basvurusu | [D] |

Programatik tür özeti:

- ELT **okul ve şehir** düzeyinde programatik (306 + 85), **ülke** düzeyinde fiyat tablosu var.
- **Vize, sınav tarihi, burs, yaz okulu** için programatik şablon yok; yaz okulu hariç hepsi elle yazılmış sayfa ya da haber.
- **Üniversite** düzeyi güçlü: 20 ülke hub + ~480 üniversite/rehber sayfası.

---

## 3. ELT: şablon anatomisi

### 3.0 Ortak iskelet (tüm tipler) [D]

1. **Hero ("cover")**: breadcrumb, H1, kısa lead, puan şeridi (yıldız + "4.6 (370 değerlendirme)"), 2 CTA (örn. "Okulları Keşfet" #ssb-liste + "Ücretsiz Fiyat Al" /fiyat-teklifi-iste), güven sayacı ("15,000+ başarılı öğrenci yerleşimi"), "26 Yıllık Sektör Deneyimi" rozeti, `Son güncelleme <time datetime=...>`, kare görsel.
2. **İki sütun**: `ssb-main` + `ssb-aside`; aside'da daraltılabilir "İçindekiler" (TOC, "Tümünü göster"). Okul sayfasında aside'da okul logosu da var.
3. İçerik blokları `ssb-block` (H2 başlıklı, `rte` gövde).
4. Sayfa sonu kalıbı: "İlginizi Çekebilir" kartları (`ssb-schools`), SSS, "Ücretsiz Detaylı Bilgi Al", "Şubelerimiz" (13 şube), mega footer ("Programlar", "Öne Çıkanlar", "Popüler Programlar" ~650 kelimelik bağlantı listesi).
5. **Dönüşüm katmanı**:
   - Mobil: sabit alt "actionbar" 4 öğe (Ara | WhatsApp | Hızlı Başvuru | Şubeler). CSS'te `.actionbar{display:none}` varsayılan, yalnız `@media (max-width:768px)` içinde `display:flex; position:fixed; bottom:0`; gizleme sınıfı mevcut (`html.is-chrome-hidden .actionbar{transform:translateY(100%)}`), tetikleyicinin kaydırma olduğu benim çıkarımım [Ç].
   - Masaüstü: sol altta yüzen "Ücretsiz Bilgi" butonu + `contact-fab` (Ara, WhatsApp).
   - Ara/WhatsApp açılınca 13 şubenin listesi (tel: + wa.me, her şube için "Ara"/"Yaz"). Toplam 13 tel + 13 wa.me bağlantısı her sayfada.
   - "Hızlı Başvuru" = 3 adımlı bottom-sheet form: Program (dinamik yüklenir), Ülke(ler) (çoklu), Bilgiler (Ad Soyad*, Telefon*, E-posta*, Bulunduğunuz Şehir*, Şube*, Mesaj [ops.], KVKK + Ön Görüşme Açık Rıza onayı). Seviye testi akışında aynı form "Bilgileriniz Wall Street English ile paylaşılacaktır" notunu taşıyor.
6. JSON-LD ortak çekirdek: BreadcrumbList, Organization (sameAs: Instagram, TikTok, Pinterest, YouTube, LinkedIn, Tumblr), WebPage (`datePublished`, `dateModified`), WebSite. Üzerine tipe göre eklenenler aşağıda.
7. **Product + aggregateRating** çoğu şablonda: yalnızca `{"@type":"Product","name":...,"aggregateRating":{ratingValue,reviewCount,bestRating:5,worstRating:1}}`, `offers` yok. Görünür tarafta sadece yıldız + sayı var, **yorum listesi yok**. Ölçülen örnekler: İngiltere ülke 4.6/370, Londra şehir 4.8/420, Amerika 4.7/690, Malta 4.8/451, Kings Oxford okul 4.7/500, ESE Malta 4.5/573, LSI Hampstead 4.5/569, King's Ely lise 4.4/56, TUM 4.9/104, Almanya üniversite hub 4.4/529, IELTS 4.9/138, **NC Puan Hesaplama 4.7/92**, **İngiltere Öğrenci Vizesi 4.7/88**. Sayılar sayfa başına sabit, görünür oy/yorum mekanizması yok. [D] Oy verilebilir bir widget olmaması nedeniyle değerlerin elle girildiği izlenimi [Ç].
8. Her sayfada "Son güncelleme" etiketi, sitemap lastmod ve JSON-LD `dateModified` ile **aynı zaman damgası**: örn. İngiltere 2026-09-30T11:38:32+03:00 = sitemap 2026-09-30T08:38:32+00:00. [D] Yani etiket WP "değiştirilme" zamanı; fiyat verisinin tazelik zamanı olduğuna dair bir işaret yok [Ç].

### 3.1 Ülke fiyat sayfası (dil okulu) [D]

Örnekler: /ingiltere-dil-okullari, /amerika-dil-okullari, /malta-dil-okullari, /kanada-dil-okullari, /almanya-dil-okullari.

**Title / meta kalıbı**

| Sayfa | Title | Meta description |
|---|---|---|
| İngiltere | `İngiltere Dil Okulu - İngiltere Dil Okulu Fiyatları` | "İngiltere dil okulları, İngiltere dil okulu fiyatları, dil eğitimi ve konaklama giderleri, programlar, dil okulu vizesi, çalışma izni hakkında bilgiler" (virgüllü anahtar kelime listesi) |
| Amerika | `Amerika Dil Okulları \| Amerika Dil Okulu Fiyatları` | "Amerika dil okulları, Amerika dil okulu fiyatları, Amerika'da en ucuz dil okulları, ..." |
| Kanada | `Kanada Dil Okulu \| Kanada Dil Okulu Fiyatları` | benzer liste |
| Almanya | `Almanya Dil Okulu \| Almanya Dil Okulu Fiyatları` | benzer liste |
| Malta | `Malta Dil Okulu \| Malta'da Dil Eğitimi Fiyatları 2027` | "Malta dil okulu; yüksek eğitim kalitesi, ekonomik dil okulu fiyatları, ..." |

Kalıp: `{Ülke} Dil Okulu | {Ülke} Dil Okulu Fiyatları`. Yıl yalnız Malta title'ında ("2027"). H1 = `{Ülke} Dil Okulu` (kısa, hero içinde).

**H2 sırası (İngiltere, kanonik iskelet)**

1. {Ülke} Dil Okulları: İngilizceyi Doğal Ortamında Öğrenin (giriş)
2. Neden {Ülke} Dil Okulları?
3. **{Ülke} Dil Okulu Fiyatları** (içinde fiyat tablosu, ardından fiyat metni; H3: Fiyatları Etkileyen Faktörler)
4. {Ülke}'de Dil Eğitimi Alabileceğiniz Şehirler (şehir kartları, JSON-LD ItemList)
5. {Ülke} Kampanyalı Dil Okulu Fiyatları (yalnız 48 kelime + statik GIF banner)
6. Dil Eğitimi Programları
7. Dil Okullarında Sunulan Programlar
8. Konaklama Seçenekleri
9. Dil Okulu Vizesi
10. Dil Eğitimi ve Çalışma İzni
11. Yaşam Maliyetleri
12. Sosyal Hayat
13. Ücretsiz Danışmanlık
14. İlginizi Çekebilir
15. Sıkça Sorulanlar
16. Ücretsiz Detaylı Bilgi Al (form çağrısı)

Malta farkı: fiyat bölümünde 4 H3 (Başlıca Etkenler, Uluslararası Zincir Okullar ve Yerel Alternatifler, Çok Daha Avantajlı, Kampanyalar için ELT Yanınızda), sosyal yaşam altında 4 H3 (Tarihi Yerler, Plajlar, Gece Hayatı, Mutfak).

**Uzunluk ve tablo**

| Sayfa | Ana içerik nesri | Fiyat tablosu | Hücre / para birimi | FAQ | ItemList |
|---|---:|---|---|---:|---:|
| İngiltere | ~3.950 kelime | 875 `<tr>`: 47 kampüs bloğu, 697 ürün satırı, 8 sütun | 4.691 hücre, GBP | 8 soru | 21 şehir |
| Amerika | ~2.830 | 468 `<tr>`: 32 kampüs, 343 ürün | 2.259 hücre, $ | 8 | 11 |
| Kanada | (ölçmedim) | 332 `<tr>`: 17 kampüs, 266 ürün | 1.788 hücre, CAD | 7 | 5 |
| Almanya (dil) | (ölçmedim) | 242 `<tr>`: 19 kampüs, 181 ürün | 1.180 hücre, euro | **0 (FAQPage yok)** | 8 |
| Malta | ~3.440 | 107 `<tr>`: 6 kampüs, 87 ürün | 519 hücre, euro | 10 | 4 |

Tablo anatomisi (eklenti `elt-fiyat-listesi`, sınıf `eltfl-table eltfl-table--dilokulu eltfl-table--multi`):

- `<caption>` = "{Ülke} Dil Okulu Fiyatları"; `scroll` kabı `role="region" tabindex="0" aria-label`.
- Sütunlar: Ürün | 2 Hafta | 4 Hafta | 8 Hafta | 12 Hafta | 16 Hafta | 24 Hafta | 36 Hafta. Hücreler **haftalık değil, o süre için toplam**; boşsa "-" (`eltfl-empty`, aria-label "Fiyat yok"). Her `<td>` `data-label="12 Hafta"` taşıyor (mobilde kart/yığın görünümü için [Ç]).
- Satır tipleri: `eltfl-school` (kampüs başlığı, örn. "BAYSWATER COLLEGE (Londra)", colspan 8) > `eltfl-section--education|accommodation|other` ("Eğitim", "Konaklama", "Diğer Masraflar") > ürün satırları.
- Ürün adı örnekleri: "Genel İngilizce - 20 Ders/Hafta", "Aile Yanı VIP - Tek Kişilik Oda - Özel Tuvalet/Banyo", "Kayıt Ücreti", "Bedding Pack - Residence". Konaklama kısaltmaları (TK, ÇK, YP, BB) sayfanın hiçbir yerinde açıklanmıyor (tablo dışı metinde 0 geçiş); tablo hücrelerinde 53 adet "*" var ama dipnot yok. [D]
- Filtre / arama / sıralama / satır çapası **yok** (tek `<table>`, kampüs başlıkları `id` taşımıyor). Tablo hemen H2'nin altında, açıklayıcı metin tablodan **sonra**.
- Tablo UUID'li örnek: `data-eltfl="2df4b9b1-..."`, yani WP admin'de yönetilen "fiyat listesi" nesnesi, şehir sayfalarında filtreli kopyası var (aşağıda).

**Sayfa içi çelişki**: Fiyat metni "4 haftalık programlar 600 GBP'den başlamaktadır" diyor; aynı sayfadaki tabloda 4 haftalık eğitim satırlarının en ucuzu 420 GBP (SPEAKUP LONDON, Genel İngilizce Akşam), tam gün programda en ucuzu 800 GBP (Atlas Language School Liverpool), medyan 1.560 GBP (173 satır). [D, tablodan hesapladım]

**Kampanya bölümü**: "Kampanyalı Dil Okulu Fiyatları" = 48 kelime + `<a href="../ingiltere-dil-okullari"><img src=".../ingiltere_dil-okullari-fiyatlari.gif">` (bozuk göreli bağlantı ile sayfanın kendisine dönen GIF). Tarihli, metin halinde kampanya yok. [D]

**Dönüşüm**: hero'da "Ücretsiz Fiyat Al" (/fiyat-teklifi-iste), alt blokta "Ücretsiz Detaylı Bilgi Al", ayrıca sayfa içi "SINAV TALEBİ OLUŞTUR" butonu (seviye testi) görüldü. Sayfa içi form yok, global modal form var.

### 3.2 Şehir sayfası [D]

| Örnek | Title | Meta | Nesir | Tablo | Diğer |
|---|---|---|---:|---|---|
| /ingiltere-dil-okullari/londra-dil-okullari | `Londra Dil Okulu \| Londra İngilizce Kursları ve Fiyatları` | "Londra dil okulları ile İngilizce öğrenin! İngilizce'nin anavatanında, kaliteli eğitim ..." | ~2.260 | **yok** | ItemList **30 okul**, Product 4.8/420, FAQ yok, son güncelleme 15 Eylül 2026 |
| .../brighton-dil-okullari | `Brighton Dil Okulları: En İyi Brighton İngilizce Kursları` | "İngiltere'nin canlı şehri Brighton'da ..." | ~1.130 | **124 satır** (6 kampüs, 658 GBP hücresi; ülke tablosunun şehir süzgeci) | ItemList, Product, son güncelleme 2 Kasım 2026 |
| .../kanada-dil-okullari/toronto-dil-okullari | `Toronto'da İngilizce Öğren: En İyi Dil Kursları` | "Toronto'da İngilizce öğrenin! Kültürel çeşitlilik, güvenli ortam ..." | ~1.010 | **yok** | ItemList, Product, son güncelleme 21 Eylül 2026 |

- Londra H2 sırası: Londra Dil Okulları (H3: Kültürlerin Buluşma Noktası; Avantajlarla Dolu Bir Deneyim) > Londra Dil Okulu Fiyatları > Neden Londra Dil Okulları? > Londra Hakkında > Ulaşım > Konaklama Seçenekleri > İklim > Öğrenci Yaşamı > Bilmeniz Gerekenler. Brighton'da kısa: Brighton Dil Okulları > Fiyatları > Hakkında > İklim > Sosyal Hayat > Gezilecek Yerler.
- **Şehir şablonu tutarsız**: 3 örnekten yalnız Brighton'da fiyat tablosu var. Londra'da fiyat bölümü genel aralık metni ("Genel İngilizce haftalık £150-£300, yoğun £250-£400, sınav hazırlık £200-£350, iş İngilizcesi £300-£500") ve tablo yok, oysa ülke tablosunda Londra kampüsleri (Bayswater, CES, English Path, Kensington, Kings, LSI, OHC, SpeakUp, St Giles x2, Stafford House, Twin, Positively Languages ...) mevcut. [D]
- Okul listesi şehir sayfasında kart/ItemList olarak (Londra'da 30), 29 iç bağlantı okul sayfalarına gidiyor.

### 3.3 Okul sayfası [D]

Örnekler: kings-education-oxford-dil-okulu, ese-malta-dil-okulu, lsi-london-hampstead-dil-okulu.

| | Kings Oxford | ESE Malta | LSI Hampstead |
|---|---|---|---|
| Title | `Kings Education Oxford - Oxford'da Dil Okulu` | `ESE Malta \| Malta'da En İyi Dil Okulu` | `LSI London Hampstead Dil Okulu \| Kurslar ve Fiyatları` |
| H1 | Kings Education Oxford | ESE Malta | LSI London Hampstead |
| Nesir | ~875 | ~2.100 | ~1.050 |
| Son güncelleme (görünür) | 22 Ekim 2026 | **27 Ağustos 2025** | **5 Ocak 2025** |
| Tablo | **yok** | **yok** | **yok** |
| JSON-LD | Product 4.7/500 | Product 4.5/573 | Product 4.5/569 |

H2 iskeleti: `{Okul} Dil Okulu` > `{Okul} Dil Okulu Fiyatları` (ya da "Kurs Fiyatları") > Eğitim Programları (id `ssb-liste`) > Video (YouTube facade) > Sosyal Etkinlikler > Konaklama Seçenekleri > `{Şehir} Öğrenci Hayatı` > Uluslararası Öğrenci Oranı > GALERİ > HARİTA. ESE'de ek: "GİDEN ÖĞRENCİLER ANLATIYOR" bloğu (referans sayfalarına bağ).

**Fiyat bölümü boş söz veriyor**: Kings Oxford "Aşağıdaki tabloda detaylı fiyat bilgisini görebilirsiniz." diyor, ESE "Aşağıda ... hazırladığımız tabloyu inceleyebilirsiniz." diyor; ikisinde de sayfada tablo yok (`eltfl` 0 eşleşme). LSI: "İndirimli fiyat ve kampanyalardan yararlanmak için size en yakın ELT ofisi ile iletişime geçebilirsiniz" (fiyat yok). [D] Tablo ülke sayfasına taşınmış, okul sayfasından kalkmış gibi [Ç].

Okul sayfasında ana içerik alanında yalnız 2 iç link, "benzer okullar" bloğu yok, FAQ yok. [D]

### 3.4 Üniversite şablonu ve NC aracı [D]

**Ülke hub** (/almanyada-universite-egitimi): title `Almanya Üniversiteleri | Almanyada Üniversite Okumak`; ~3.720 kelime nesir; H2: Almanyada Üniversite Okumak, Başvuru ve Kabul Şartları, Şartlı Kabul, En İyi Alman Üniversiteleri, Almanya Üniversiteleri (tablo), Gerekli Belgeler, Ücretsiz Üniversite, Aylık Yaşam Masrafı, Lisans Süresi, Çalışma İzni, Neden..., Öğrenci Vizesi, ELT Olarak Verdiğimiz Hizmetler, ... İlgili Yazılar, SSS. **Tablo: 241 `<tr>` x 6 sütun = 1 başlık + 240 üniversite** (189 DEVLET, 51 ÖZEL; sütunlar Okul Adı | Orijinal Adı | Şehir | Okul Türü | **QS 2027 | THE 2027**); QS sütunu 60, THE sütunu 61 satırda dolu (örn. RWTH Aachen 104 / 90), kalanı boş; FAQPage **20 soru**; ItemList 16; Product 4.4/529.

**Üniversite sayfası** (/almanyada-universite-egitimi/munih-teknik-universitesi): title `Münih Teknik Üniversitesi: Bölümleri, Başvuru, Ücretleri`; ~3.200 kelime; yayın 2025-10-16, değişiklik 2026-11-02; H2: (TUM) > Neden > Kabul Şartları (H3 Lisans/Yüksek Lisans) > İngilizce Bölümleri > **Bölümleri ve Eğitim Ücretleri** > Tesisler ve Kütüphaneler > İş Birlikleri > Konaklama > Oryantasyon > Kampüs Hayatı > Mensa > Spor/Sağlık/Sanat > Şehir Rehberi > HARİTA. **Tablo 1: 121 satır x 5 sütun** (Program Adı | Süre (Dönem) | Eğitim Dili | Başlangıç | Ücret), **Tablo 2: 7 satır** (Kampüs | Lokasyon | Tür). Ücret sütununda birim/dönem etiketi yok: "6.800€", "194€", "4.600€", "28.000€" yan yana (bir kısmı dönemlik katkı payı, bir kısmı toplam program ücreti olabilir [Ç]). Product 4.9/104.

Diğer örnek (The University of Law): ~1.030 kelime, tablo yok, Product 4.7/398.

**NC aracı** (/almanyada-universite-egitimi/nc-puan-hesaplama): title `NC Puanı Nedir? NC Puan Hesaplama`, ~650 kelime, Product 4.7/92. İstemci tarafı hesap: `data-formula="(((560-USAP)/(560-180))*3)+1"` (Lise: Üniversite Sınavı Puanı 180-560), `(((4-OLDN)/(4-2))*3)+1` (Ön Lisans) ve `(((4-LDN)/(4-2))*3)+1` (Lisans notu 2-4). Yani Bavyera formülü ile not dönüşümü, **üniversiteye özgü NC eşiği veya kabul olasılığı vermiyor**; sayfa kendisi "bu sonuç kabul garantisi değildir" diyor. Yayın 2025-08-27.

### 3.5 Yaz okulu, lise, vize, sınav, maliyet [D]

- **Yaz okulu** `/ingiltere-yaz-okullari/embassy-summer-londra-mile-end-yaz-okulu`: ~170 kelime. "Program Detayı" anahtar bilgi bloğu: ÜLKE / ŞEHİR / OKUL / TARİH ARALIĞI / YAŞ ARALIĞI + "Fiyata Dahil Hizmetler" listesi + "Fiyata Dahil Olmayan Hizmetler" listesi + fiyatlar ("2668 GBP 2 HAFTA, 3888 GBP 3 HAFTA, 5108 GBP 4 HAFTA"). JSON-LD **Course + 3 x CourseInstance + Offer** (price, priceCurrency GBP, availability InStock, courseWorkload P2W/P3W/P4W). **Bayat veri**: görünen tarih aralığı "24.06 - 19.08.2025", meta description "Queen Mary University 2025", sayfa 1 Ekim 2026'da değiştirilmiş ve Offer hâlâ InStock. [D]
- **Lise** (/yurtdisinda-lise/ingilterede-lise/kings-ely): title `King's Ely | GCSE, IGCSE ve A Level - İngiltere'de Yatılı Lise`; ~1.950 kelime; 18 H2 (Hakkında, Neden, Tarihi, Akademik Programlar [H3 GCSE/IGCSE, Bir Yıllık IGCSE, Sixth Form], A Level Sonuçları, Üniversite Hazırlığı, Başvuru ve Kabul Koşulları, Burslar, Yatılılık, Sanat/Müzik, Spor, Kimler İçin Uygun, ELT Desteği, Galeri, Harita); anahtar bilgi tablosu 14 satır x 2 sütun (Okul türü, Yer, Yaş aralığı, Programlar, Öğrenci sayısı "1.155 - Mart 2025 ISI raporu", yatılı sayısı, yurt sayısı, Cambridge/Londra ulaşım süresi); Product 4.4/56. Ücret tablosu yok (meta "ücret yapısı" diyor).
- **Vize** (/ingilterede-universite/ingiltere-ogrenci-vizesi): title `İngiltere Öğrenci Vizesi: Student Visa ve eVisa`; ~1.140 kelime; 9 H2 (Nasıl Yapılır, Belgeler, Ücreti ve IHS, eVisa, Share Code, Çalışma Hakkı, Dikkat Edilecekler, ELT Süreci); tablo yok; Product 4.7/88; yayın 2026-05-04.
- **Sınav** (/dilokullari/ielts): title `IELTS - IELTS Sınavı - IELTS Sınav Ücreti & Tarihleri 2026`; ~1.440 kelime; 2 tablo (13 satır sınav tarihi/ay, 10 satır band puan); Product 4.9/138.
- **Maliyet sayfaları**: 
  - /yurtdisinda-yuksek-lisans/yurtdisinda-yuksek-lisans-maliyetleri (yayın 2012-03-04, değişiklik 2026-01-23): 3 tablo (TL devlet/vakıf/KKTC; 7 ülke euro-dolar; 5 ülke yerel para) satırlar: Aylık Konaklama, Yeme-İçme, Ulaşım ...
  - /universite/maliyetler: başlık "AKADEMİK EĞİTİM YILLIK MALİYET TABLOSU (**2025**)" (sayfa 2026-10-27'de değişmiş), 4 tablo, hücreler "1.200 $ USD", "850 £ GBP", "900 $ CAD" (yerel para, TL karşılığı yok).
  - /macaristanda-universite-egitim/macaristan-universite-fiyatlari: ~1.890 kelime, "Toplam Maliyet Hesaplama (Örnek Senaryolar)" 3 senaryo (Budapeşte mühendislik lisans, Szeged yüksek lisans, Szeged tıp), 2 tablo (üniversite x bölüm x yıllık ücret; aylık gider); meta "**2025** yılına özel güncel bilgiler", H2 "(**2026**)", yani yıl etiketi çelişkili.

### 3.6 Blog yazısı [D]

Örnekler: yurtdisi-egitim-danismanligi-fiyatlari, valencia, neden-kings-college-london, neden-maltada-dil-okulu, istanbul-work-and-travel.

| Yazı | Title | Nesir | H2/H3 | Tablo | Yayın / değişiklik |
|---|---|---:|---|---|---|
| /blog/yurtdisi-lisans-blog/yurtdisi-egitim-danismanligi-fiyatlari | `Yurtdışı Eğitim Danışmanlığı Fiyatları 2026 \| Ortalama Bütçe` | ~3.090 | 14 H2 + 24 H3 (SSS H3'leri 7 soru) | yok | 2026-06-08 / 2026-08-25 |
| /blog/sehir-rehberi/valencia | `Valencia: Şehri Rehberi, İklimi, Gezilecek Yerler, Yemekleri` (başlıkta "Şehri" yazım hatası) | ~3.460 | 10 H2 + 23 H3 | 1 (7 satır x 3: Harcama Kalemi / Ortalama Aylık Maliyet / Açıklama) | 2025-12-17 / 2026-10-27 |
| /blog/yurtdisi-lisans-blog/neden-kings-college-london | `King's College London: Londra'da Üniversite Eğitimi` | ~1.660 | 16 H2 | yok | 2026-05-24 / 2026-05-24 |
| /blog/yurtdisi-dil-okulu-blog/neden-maltada-dil-okulu | `Malta Dil Okulu: Uygun Fiyat, Kolay Vize, Mükemmel Eğitim!` | ~725 | 8 H2 | yok | **2015-06-21** / 2025-02-26 |
| /blog/work-and-travel-blog/istanbul-work-and-travel | `İstanbul Work and Travel Şirketleri \| En İyi WAT Şirketleri` | ~590 | 1 H2 + 1 H3 | yok | **2012-02-15** / 2026-10-27 |

Şablon:

- Hero: breadcrumb (Anasayfa > Kategori), H1, lead (özet 30 kelime + "..."), kategori bağlantısı, **tek tarih: "Son güncelleme"** (görünür tarih değişiklik tarihi; yayın tarihi yalnız JSON-LD'de).
- Aside: daraltılabilir TOC. Altta: yazar kutusu "Yazar Mesut Demirci, Tüm yazıları (710)" (**720 yazının tamamı tek yazar hesabına bağlı** [D], bkz. 3.7), "İlginizi Çekebilir" 5 kart, "Son Yazılar" 5 kart.
- JSON-LD: Article (`author` -> Person "Mesut Demirci" `/author/mesut`, `publisher` -> Organization, `image`, `datePublished`, `dateModified`, `articleSection` = kategori adı) + Breadcrumb + Organization + WebPage + WebSite. **FAQPage yok**, SSS bölümü olan yazılarda bile. Product yok.
- Blog hub (/blog): CollectionPage; 7 sayfa; kartta tarih gösteriyor (kartlardaki tarih değişiklik tarihine benziyor, örn. danışmanlık yazısı 25 Ağustos 2026 görünüyor) [Ç].
- Başlık kalıpları: `Neden {Üniversite}?` (yurtdışı lisans, ~1.650 kelime), `{Şehir} Şehir Rehberi / {Şehir}'de Öğrenci Yaşamı` (~3.000+), `{Konu} {Yıl} | ...`.

### 3.7 Gidenler Anlatıyor (referans) [D]

- Hub /gidenler-anlatiyor: CollectionPage, 17 sayfa, sekmeler: Üniversite, Yüksek Lisans, Dil Okulu, Yaz Okulu, Lise, Öğrenci Görüşleri. Kartta başlık + 25 kelimelik özet + tarih.
- Detay (/gidenler-anlatiyor/ref-dil-okulu/sercan-o-ec-brighton): title `Sercan O. - EC Brighton | İngiltere Dil Okulu`; meta = öğrencinin ilk cümleleri; H1 = `Ad S. - Okul Şehir`; anahtar bilgiler **"Ülke: İngiltere / Program: Dil Eğitimi (İngilizce) / Okul: EC Brighton/BBSI Bournemouth"** (düz metin, yapısal veri değil); ~330 kelimelik serbest metin (~420 kelime sayfa içeriği); aynı kategoriden 5 "İlginizi çekebilir" referans kartı + 5 haber.
- JSON-LD: **Article** (Review değil), `author` = personel Mesut Demirci (öğrenci değil), yayın 2013-04-13 (eski siteden taşınmış), değişiklik 2026-11-02.
- Öğrenci ismi "Ad S." biçiminde kısaltılmış; fotoğraf yerine hero görseli; puan/yıldız yok; okul sayfasına geri bağ yok (sayfa içi 2 link: kategori + yazar). Yeni örnek (casa-bremen-hazirlik-sakarya-merve): H1 "Merve, ELT Sakarya ile Almanya'da Üniversite Eğitimine Başladı!", ~380 kelime, hikaye bir şube danışmanına bağlı.
- Dağılım (yayın yılı): ref-dil-okulu 123 yazının **52'si 2019'da**, 2025'te 10, 2026'da 2; ogrenci-gorusleri kategorisi (80) 2024'te 29, 2025'te 33; tüm kategoriler toplamı 2024: 29, 2025: 78, 2026: 5 (son yeni referans 2026-08-26).

### 3.8 Haberiniz Olsun (kampanya / burs / son başvuru haberleri) [D]

- 181 yazı; **2026'da 89** (Şub 2, Mar-Haz 0, Tem 36, Ağu 18, Eyl 6, Eki 17, 1-9 Kas 10). Başlık kalıbı `{Kurum} {Yıl/Dönem} {burs|indirim|başvuru}`: "ue-ocak-2027-burs-indirim", "cats-academy-boston-2027-spor-bursu", "tum-ogrenim-ucretleri-2027-2028", "italya-ingilizce-tip-taban-puanlari-2026", "testdaf-2026-sinav-tarihleri".
- Örnek: /haberiniz-olsun/cats-academy-boston-2027-spor-bursu: title `Boston'da Lise | Basketbol ve Voleybol Bursu 2027`, ~565 kelime, 5 H2, tablo yok, Article + Person. /haberiniz-olsun/tum-ogrenim-ucretleri-2027-2028: ~400 kelime, 3x3 ücret tablosu (Eğitim düzeyi | Mevcut genel ücretler | 2027/28 kış dönemi yeni kayıtlar: Lisans 2.000 veya 3.000 avro -> 2.300 veya 3.400 avro). Yayın 2026-11-02 15:54, değişiklik 18:02.
- **Zaman duyarlı sorguları yakalayan hızlı üretim hattı**; yeni içerik fiilen buradan geliyor [Ç].

### 3.9 Şube sayfası [D]

/izmir-yurtdisi-egitim: title `İzmir Yurtdışı Eğitim Danışmanlığı | ELT İzmir`; H1 `İzmir Yurtdışı Eğitim`; ~515 kelime (3 H2); **LocalBusiness JSON-LD**: name, alternateName, parentOrganization, PostalAddress (Plevne Blv. No:18 K:3 D:5 Alsancak, Konak, İzmir 35220), GeoCoordinates, hasMap (place_id'li), telephone, email, openingHoursSpecification (Pzt-Cum 09:00-18:00), areaServed. Hero sayaçları: "50.000+ başarılı öğrenci yerleşimi", "%98 Başarı ortalaması", "4.9 Değerlendirme", "13 Deneyimli şube". Aggregate rating yok (LocalBusiness'ta).

Tutarsız güven sayıları: program sayfalarında "15,000+ başarılı öğrenci yerleşimi", şubede "50.000+", ana sayfada "50B+ giden öğrenci", "%99+ kabul oranı" (şubede "%98"), puan 4.9 (ana sayfa) ile 4.4-4.9 (sayfa başı). [D]

### 3.10 Araçlar [D]

1. **/fiyat-teklifi-iste** (title `Fiyat Teklifi İste - Dil Okulu Fiyat Teklifi Al`, H1 "Gitmek istediğiniz ülke, okul ve tarih bilgisini girerek güncel fiyatı sadece 30 saniyede alabilirsiniz."): 5 adım (1 Okul, 2 Kurs, 3 Konaklama, 4 Diğer, 5 Bilgiler). Alanlar: Ülke (18 ülke), Şehir, Okul, Kurs Başlangıç Tarihi (`type=date step=7`, "Yalnızca pazartesi seçilebilir"), Kurs, Kurs Haftası, Konaklama Başlangıç Tarihi ("Genellikle kurstan bir gün önce"), Konaklama, Konaklama Süresi, Ek Hizmetler, Ad Soyad, kullanıcı ili... Sağda yapışkan canlı **"Teklif Özetin"** (Okul / Kurs / Konaklama / Diğer tabloları).
   JS (`fiyat-olustur.min.js`, 20 KB): `admin-ajax.php` üzerinden `action=mrd_fiyat_proxy` + `process=getProductPriceList&urunKodu=...`; dönen alanlar `BaslangicTarihi, BitisTarihi, MinHafta, MaxHafta, Fiyat, FiyatTipi ("Katalog Fiyatı" ya da kampanya), Sezon, Onay`; kampanya fiyatı ile katalog fiyatı eşleştirilip `OldPrice` ve `Discount` hesaplanıyor; hafta aralığı dışı ise "hafta minimum X, maksimum Y" uyarısı; tamamlanınca teklif kaydedilip `/fiyat-teklifi?id={n}` adresine yönlendiriyor. [D, kaynak kod; canlı çalıştırmadım; çıktının sayfa türü ve indekslenebilirliği doğrulanmadı]
   Çıkarım: fiyatlar CRM'de (ApplyToGo/LIFT izleme noktası aynı sayfada) tutuluyor, ülke sayfasındaki tablo bu verinin statik özeti [Ç].
2. **NC Puan Hesaplama**: bkz. 3.4.
3. **İngilizce Seviye Testi** (/ingilizce-seviye-testi, yayın 2026-10-28): "ELT ve Wall Street English iş birliğiyle sunulan test", A1-C1; ~720 kelime; 6 satırlık CEFR tablosu; FAQPage 7 soru; akış: form doldur > test > sonuç e-postayla; CTA "Sınav Talebi Oluştur" (/iletisim#iletisim-adresler). Form-önce lead yakalama.

### 3.11 Ana sayfa [D]

Title `En İyi Yurtdışı Eğitim Danışmanlığı - ELT Yurtdışı Eğitim`; H1 "Yurtdışı eğitim, 26 yıldır ile." ; ~3.430 kelime; hero: "4.9/5 binlerce mutlu öğrenci değerlendirmesi", 26+ yıl, 30+ ülke, 500+ partner okul, 13+ şube, %99+ kabul, 50B+ giden öğrenci, akreditasyon logoları, "Kaldığın yerden devam et" (kaldığın yer hatırlatması); H2: Yurt Dışı Eğitim, En İyi Danışmanlık Firması, Dil Okulları, Üniversite Okumak (Avrupa / Amerika & Okyanusya), Yabancı Dil Sınavlarına Hazırlık, **Kampanyalı Dil Okulları**, Yüksek Lisans, ELT'den Haberler, SSS. JSON-LD: FAQPage 7 soru (Product yok).

---

## 4. ELT: okul fiyatları nasıl sunuluyor

| Boyut | Gözlem [D] |
|---|---|
| Para birimi | Ülkenin yerel parası: İngiltere GBP, Amerika $, Kanada CAD, Malta/Almanya euro. **TL yok**, kur tarihi yok. Yaz okulunda GBP. Maliyet sayfalarında karışık ($, GBP, AU$, CAD, euro, TL). |
| Birim | Satırda süre bazlı **toplam** (2/4/8/12/16/24/36 hafta), haftalık değer yok, "haftalık x hafta" hesabı okuyucuya bırakılmış. Ayrı bölüm: Eğitim, Konaklama, Diğer Masraflar (kayıt ücreti, kitap, bedding). Ders yoğunluğu ürün adında (20/25/30 ders). |
| Yıl etiketi | Tabloda **yok**. Title'da yalnız Malta "2027"; UK/US/CA/DE yok. Maliyet sayfalarında çelişkili (2025/2026). |
| Tazelik | Sayfa düzeyi "Son güncelleme" = WP değişiklik zamanı. UK, US, CA, Almanya dil sayfaları **aynı gün 2026-09-30** (toplu fiyat içe aktarma izlenimi [Ç]); Malta 2026-10-17; Brighton şehir 2026-11-02. Okul sayfaları çoğunlukla 2024/2025. |
| Kaynak ifadesi | Yok ("okulun resmi fiyat listesi, tarih X" gibi bir cümle yok). Tek ipucu: kampanya/danışmanlık yönlendirmesi ("en güncel fiyat için ofisi arayın"). |
| Kampanya / promosyon tarihi | Sayfada metin olarak **yok**; ülke sayfasında statik GIF banner; "yüzde 50'ye varan indirim" genel cümlesi. Tarihli kampanyalar `/haberiniz-olsun/*` haberlerinde ("Ocak 2027 burs", "Kasım indirimi"), fiyat tablosuna bağlı değil. Konfigüratör kampanya fiyatını (FiyatTipi) ve indirimi canlı hesaplıyor. |
| Okul düzeyi | Okul sayfalarında fiyat **yok** (3 örnek, hepsi "tablo" diyor ama tablo yok). Fiyatlar yalnız ülke sayfasında ve (Brighton gibi) bazı şehir sayfalarında. |
| Başlayan fiyat | Metinde ("4 haftalık programlar 600 GBP'den") tabloyla çelişiyor; şehir sayfasında haftalık aralıklar. |
| Hesaplayıcı | Konfigüratör var ama form kapısı arkasında bir "teklif" akışı; paylaşılabilir/indekslenebilir bir sonuç sayfası kanıtlanmadı. |

---

## 5. ELT: yayın temposu ve yenileme (WP REST, 720 yazı)

### 5.1 Tür bazında yayın yılları (yayın tarihi)

| Tür | n | İlk | Son | Yıllara göre |
|---|---:|---|---|---|
| haberiniz-olsun | 181 | 2012-01-15 | 2026-11-09 | 2019:13, 2021:7, 2023:5, 2024:9, **2025:48, 2026:89** |
| gidenler-anlatiyor | 323 | 2007-06-21 | 2026-08-26 | 2012:16, 2016:21, 2018:21, **2019:59**, 2020:23, 2024:29, **2025:78**, 2026:5 |
| blog | 132 | 2012-01-03 | **2026-07-16** | 2012:25, 2017:5, 2019:11, **2024:34**, 2025:23, 2026:21 |
| workandtravel | 37 | 2012-01-06 | 2017-01-20 | 2012:33 |
| ukrayna | 35 | 2012-01-15 | 2022-02-08 | 2019:27 |
| dilokullari | 9 | 2012-01-10 | 2019-08-25 | 2012:8 |

### 5.2 Blog ritmi (yalnız /blog/, 132 yazı)

- Patlama halinde: 2012 (25), 2019 Ağu-Eyl (11), **Kas 2024 22 + Ara 2024 11 + Oca-Şub 2025 16**, Nis-May 2026 (6 + 12). Arada aylarca sessizlik (Mar 2025 3, Nis 1, sonra 2025-10 ve 2025-12'de 1+2, Oca-Mar 2026 0).
- Son yazı 2026-07-16; bugüne (2026-11-10) 117 gün **yeni blog yazısı yok**. 2026'da 21 blog yazısı, bunların 18'i 14 Nisan - 24 Mayıs penceresinde.
- Tüm yazı türleri toplam aylık: 2026-04: 6, 05: 12, 06: 2, 07: 40, 08: 19, 09: 6, 10: 17, 11 (ilk 9 gün): 10. Hacim blogdan değil **haber akışından** geliyor.

### 5.3 Son 30 blog yazısı (yayın tarihi / değişiklik tarihi)

| Yayın | Değişiklik | Yazı |
|---|---|---|
| 2026-07-16 | 2026-07-16 | yurtdisi-lisans-blog/kozminski-university-neden-one-cikiyor |
| 2026-07-10 | 2026-07-12 | sehir-rehberi/berlinde-ogrenci-yasami |
| 2026-06-08 | 2026-08-25 | yurtdisi-lisans-blog/yurtdisi-egitim-danismanligi-fiyatlari |
| 2026-05-24 | 2026-05-24 | yurtdisi-lisans-blog/neden-kings-college-london |
| 2026-05-18 | 2026-05-29 | yurtdisi-lisans-blog/neden-queen-mary-universitesi |
| 2026-05-16 | 2026-05-16 | sehir-rehberi/brighton-sehir-rehberi |
| 2026-05-16 | 2026-07-19 | yurtdisi-lisans-blog/neden-university-of-birmingham |
| 2026-05-15 | 2026-05-15 | yurtdisi-lisans-blog/neden-sussex-universitesi |
| 2026-05-14 | 2026-05-14 | sehir-rehberi/glasgow-sehir-rehberi |
| 2026-05-14 | 2026-05-15 | yurtdisi-lisans-blog/neden-glasgow-universitesi |
| 2026-05-13 | 2026-05-13 | sehir-rehberi/birmingham-sehir-rehberi |
| 2026-05-13 | 2026-05-17 | yurtdisi-lisans-blog/birmingham-universitesi-kampusleri-ve-tesisleri |
| 2026-05-12 | 2026-05-12 | sehir-rehberi/bristol-sehir-rehberi |
| 2026-05-11 | 2026-05-11 | yurtdisi-lisans-blog/neden-university-of-kent |
| 2026-05-07 | 2026-05-08 | yurtdisi-lisans-blog/almanyada-en-iyi-muhendislik-isleri |
| 2026-04-29 | 2026-04-29 | sehir-rehberi/berlin-universiteleri-ve-uluslararasi-ogrenci-deneyimi |
| 2026-04-28 | 2026-04-28 | sehir-rehberi/berlinde-ogrenci-olmak |
| 2026-04-27 | 2026-04-28 | sehir-rehberi/berlin-nasil-bir-sehir-tarihi-kulturu-ve-yasam-rehberi |
| 2026-04-17 | 2026-04-18 | yurtdisi-lisans-blog/neden-semmelweis-universitesi |
| 2026-04-15 | 2026-04-30 | sehir-rehberi/seul-nasil-bir-sehir |
| 2026-04-14 | 2026-04-22 | sehir-rehberi/busan-sehri-ve-ogrenci-yasami |
| 2025-12-17 | 2026-10-27 | sehir-rehberi/valencia |
| 2025-12-02 | 2025-12-17 | sehir-rehberi/leeds |
| 2025-10-30 | 2025-10-30 | yurtdisi-dil-okulu-blog/headway-institute-dubai-emirhan |
| 2025-04-05 | 2025-04-28 | yurtdisi-lisans-blog/almanyada-universite-egitimi-konusunda-en-cok-tercih-edilen-sehirler |
| 2025-03-23 | 2025-03-25 | yurtdisi-yuksek-lisans-blog/almanyada-yuksek-lisans-kariyerinize-yon-verin |
| 2025-03-10 | 2025-04-02 | yurtdisi-lisans-blog/constructor-universityde-staj-ve-kariyer-firsatlari |
| 2025-03-03 | 2025-03-03 | yurtdisi-lisans-blog/heidelberg-university-almanya |
| 2025-02-27 | 2025-02-27 | yurtdisi-yuksek-lisans-blog/constructor-university-data-engineering-yuksek-lisans-programi |
| 2025-02-26 | 2025-04-17 | yurtdisi-yuksek-lisans-blog/bsbi-fashion-and-luxury-brand-management-master-programi |

Not: son 30 **herhangi tür** yazının (haber + blog + referans) yayın tarihi 2026-09-07 ile 2026-11-09 arasında (2 ayda 30 yazı, çoğu haber).

Tipik konular (blog): "Neden {Üniversite}?" (Kozminski, KCL, Queen Mary, Birmingham, Sussex, Glasgow, Kent, Semmelweis), "{Şehir} Şehir Rehberi / Öğrenci Yaşamı" (Berlin x4, Brighton, Glasgow, Birmingham, Bristol, Seul, Busan, Valencia, Leeds), "Almanya'da mühendislik işleri", "Danışmanlık fiyatları". Dil okulu bloğu 17 yazı, çoğu 2024-2025 başı ve çok kısa (~700 kelime).

### 5.4 Yenileme (güncelleme) davranışı

- 720 yazının **485'i (%67)** yayından >30 gün sonra değiştirilmiş; medyan 1.039 gün; 414'ü >365 gün sonra. Ancak 720 yazının **344'ünün** `modified` tarihi, aynı gün >=10 yazının değiştiği 18 "toplu gün"den birine denk geliyor (örn. 2025-04-21: 47, 2025-05-12: 33, 2025-01-12: 32, 2025-05-26: 32, 2026-09-23: 25, 2026-09-15: 15). Bu **toplu işlem izlenimi**, editoryal yenileme olduğu kanıtlı değil [Ç].
- Eski taşınmış yazılar: 2012'de yayınlanmış "İstanbul Work and Travel Şirketleri" 589 kelime, 2026-10-27'de "güncellenmiş" görünüyor; yani etiket "yenilik" sinyali veriyor ama içerik ~14 yıl önceki kısa metin [D].
- Referans sayfaları: 323'ün 255'i (%78) yayından >30 gün sonra değişmiş; çoğu 2025-04-21 ve 2025-05 toplu günlerinde.

---

## 6. EF (hafif geçiş: /pg/dil-okullari/)

### 6.1 Teknik / envanter [D]

- Next.js (`__NEXT_DATA__`, buildId `cefcom-pg-...`, sayfa 0,68-0,84 MB HTML, ~0,5 MB gömülü JSON). Meta robots yok (indekslenebilir). Sayfa içi hreflang yok (sitemap'te diğer EF ülke siteleri için `xhtml:link` alternates var).
- robots.txt: `Sitemap: /sitemap-index-tr.xml`; arama/ödeme/teşekkür/online-booking sorgu yolları kapalı; OAI-SearchBot ve OAI-AdsBot izinli.
- Sitemap: 7 alt sitemap, **hiçbirinde lastmod yok** (0/1.117 URL). Blog sitemap'inde yalnızca /blog/ (yazılar yok).

| Desen | Adet | Kanıt |
|---|---:|---|
| `/pg/dil-okullari/` hub | 1 | https://www.ef.com.tr/pg/dil-okullari/ |
| Dil sayfaları (almanca, fransizca, ingilizce, ispanyolca, italyanca, japonca) | 6 | /pg/dil-okullari/ingilizce/ |
| **Ülke** `/pg/dil-okullari/{ülke}/` | 17 | Almanya, Amerika, Avustralya, Dubai, Fransa, Güney Afrika, İngiltere, İrlanda, İspanya, İtalya, Japonya, Kanada, Kore, Kosta Rika, Malta, Singapur, Yeni Zelanda |
| **Şehir** `/pg/dil-okullari/{ülke}/{şehir}/` | 29 | bkz. 9.3 |
| **Fiyat listesi** | 1 | /pg/dil-okullari-fiyat-listesi/ |
| Yaz okulu (`/pg/yaz-okullari/`) | 31 (hub 1, dil 5, ülke 12, şehir 13) | |
| Üniversite (`/pg/universite/`) | 30 (hub 1, ülke 16, şehir 13) | |
| Aynı coğrafyanın diğer şablonları | /pg/dil-ogren 15, /pg/kamp 15, /pg/yurtdisi-egitim 18, /pg/amerika 8, /pg/ingiltere 8 ... | Aynı ülke/şehir birden çok şablonda (anahtar kelime çakışması riski [Ç]) |
| Lise, değişim, MBA, doktora, staj vb. (`/pg/yurtdisi-lise-*`, `/pg/ogrenci-degisim-programlari-*`) | ~20 | |
| Değerlendirmeler (`/degerlendirmeler/destinasyonlar/{ülke}/{şehir}/`) | 42 | /degerlendirmeler/destinasyonlar/ingiltere/londra/ |
| Konu rehberleri | /ingilizce-sinavlari 52 (Cambridge 11, TOEFL 11, IELTS 10, TOEIC 10, EFSET 7), /malta-rehberi 12, /dil-ogrenmek 8, /erasmus 7, /burslar 3 | |
| İngilizce öğrenme kaynakları | /ingilizce-ogreniyorum 153 (gramer 137, kelime 7, sözler 4) | |
| Ürün siteleri | /ils 81, /ils-hs 67, /ils-sr 62, /illj 48, /ils-jr 37, /upa 36, /aya 83, /tz 17 | `/ils` = 18+ yaş (price-quotation title'ından) [D]; diğerlerinin kapsamı URL'den çıkarım [Ç] |
| Ofis sayfaları | /contact/{şehir} 17 + dünya | Adana, Ankara, Bursa, Denizli, Edirne, Eskişehir, Gaziantep, İstanbul x3, İzmir, Kocaeli, Muğla, Samsun, Tekirdağ |
| EPI (English Proficiency Index) | 127 | /epi/ |
| Okul sayfası | **0** | EF yalnız kendi merkezlerini satıyor, üçüncü taraf okul yok |

### 6.2 Şablon (ülke / şehir) [D]

| | Hub | İngiltere (ülke) | Londra (şehir) | Fiyat listesi |
|---|---|---|---|---|
| Title | `Yurtdışı Dil Okulları ile Yurtdışı Dil Eğitimi \| EF` | `İngiltere Dil Okulları \| İngiltere Dil Eğitimi \| EF` | `Londra Dil Okulları \| EF Londra Dil Kursu` | `Yurtdışı Dil Okulları Fiyatları 2026 \| Yurtdışı Dil Eğitimi Fiyatları` |
| Meta | "...17 ülkede yurtdışı dil okulları fırsatlarını keşfedin!" | "İngiltere dil okullarımızda en iyi öğretmenler ve uygun fiyatlarla İngiltere dil kursu! (onay işaretli 3 madde) 60 yıllık deneyim, her şey dahil" | "EF Londra dil okullarıyla Londra'da dil eğitimi. (onay işaretli maddeler)" | "...Malta, ABD, İngiltere'deki farklı EF Dil Okullarının fiyat örnekleri..." |
| H1 | Yurtdışı Dil Okulları | İngiltere Dil Okulları | Londra Dil Okulları | Yurtdışı Dil Okulları Fiyatları |
| Nesir (H1-footer arası, tekrarlayan blok dahil) | ~2.330 | ~1.900 | ~1.000 | ~1.140 |
| Tablo | 6x4 program tablosu | 5x2 anahtar bilgiler (Program uzunluğu 2-52 hafta, Min yaş: grup 7 / bireysel 16, Konaklama, Gezi tipleri, Dil seviyesi) | 6x4 program tablosu (Yoğun kurs 32 ders, Genel kurs 26 ders, ... Dil Sınavlarına Hazırlık 8-52 hafta, Akademik Yıl 6, 9 veya 11 ay) | 2 tablo (6'şar satır) |
| JSON-LD | FAQPage (7) + Breadcrumb | FAQPage (6) + Breadcrumb | FAQPage (4) + Breadcrumb | Breadcrumb |
| Tarih | yok | yok | yok | yok |

Ortak iskelet: H1 + kısa lead (~55-76 kelime) + 2 CTA ("Merkezleri keşfet", "Ücretsiz katalog"); sekme çubuğu "Tüm Programlar | Program Detayları | Fiyatlar | SSS"; yaşa göre program kartları (7-16, 16-18, 18-25, 25+, 50+, tekrarlanan 9 "EF Yurt dışı dil programları" bloğu); "Merkezleri keşfet" şehir seçici (kartlar `cityPickerPriceSymbol` ve `cityPickerPriceIndex` taşıyor); H2 soru biçiminde bölümler; "Neden EF?" 5 madde; "Daha fazlasını keşfet"; footer ("Türkiye'deki Ofisleri").
Telefon 0850 202 1000; **WhatsApp yok**; sayfada statik formda alan yok (form istemci tarafında üretiliyor [S]).

**Şehir seçici fiyat endeksi**: İngiltere sayfasının gömülü verisinde şehirlerin göreli endeksi: Eastbourne 2, Bournemouth 3, Manchester 5, Brighton 6 ("$"), Cambridge 7, Londra 8, Oxford 9 ("$$"). Rakamsız "ucuz/pahalı" ipucu; arayüzde gösterilip gösterilmediği canlı doğrulanmadı [S].

### 6.3 Fiyat sunumu (EF) [D]

- Ülke ve şehir sayfalarında **hiç fiyat rakamı yok** ($ aramasında 0 sonuç). Şehir sayfasında yalnız: "Fiyatlar yayımlandığı tarih itibariyle günceldir ve değişikliğe tabiidir. ... ücretsiz kataloğumuzu indirin." (yayın tarihi gösterilmiyor). Ülke sayfasında: "Seçtiğiniz kurs uzunluğu, kurs tipi, konaklama türünüz ve istediğiniz ekstralara göre net fiyat belirlenir."
- Tek fiyat yüzeyi: `/pg/dil-okullari-fiyat-listesi/` **2 hafta, USD, "ortalama başlangıç"**:

| İngilizce merkezleri | 2 hafta | Diğer diller | 2 hafta |
|---|---:|---|---:|
| İngiltere | 1210 $ | Almanya | 1450 $ |
| Kanada | 1170 $ | Fransa | 1450 $ |
| Amerika | 1490 $ | İspanya | 1350 $ |
| Avustralya | 1350 $ | İtalya | 1450 $ |
| Malta | 1190 $ | Kore | 1470 $ |
| İrlanda | 1510 $ | Japonya | 1750 $ |

  Dipnot: "*Fiyatlar ortalama başlangıç fiyatlarıdır ve seçeceğiniz kurs, konaklama opsiyonu, süre ve şehire göre değişkenlik gösterir." Satırdaki "Şehir seçin ve detaylı bilgi alın" bağlantısı ülke sayfasına gidiyor, yani rakamsız sayfaya.
- Fiyata dahil olanlar listeleniyor (haftada 20/26/32 ders, aile yanı iki kişilik oda ya da yurt, yarım pansiyon, EF dijital araçlar, EF SET testi, Wi-Fi, 6 aya kadar online kurs vb.).
- Sayfada "kendiniz hesaplayabilirsiniz" deniyor ama statik HTML'de hesaplayıcı yok; teklif akışı `/ils/price-quotation/` (title "Fiyat teklifi | EF Yurt Dışı Dil Programları (18+ Yaş)"), form istemci tarafında üretildiğinden alan sayısını bu çalışmada doğrulamadım (önceki raporda "4 seçim + 6 kişisel alan" geçiyor) [S].
- Promosyon sayfası `/burslar/ayricalikli-fiyatlandirma/` ("Üniversitelilere ayrıcalıklı fiyatlar"): "2027 eğitim yılı", "%15'e varan indirim", koşul: 4+ hafta EF Yoğun programı, anlaşmalı üniversite öğrencileri; "Kampanya hangi tarihler arasında geçerli?" SSS'si var, FAQPage 4 soru; title tam bir cümle (>100 karakter) ve meta description yok. [D]
- Değerlendirmeler: `/degerlendirmeler/destinasyonlar/ingiltere/londra/` ("EF Londra Dil Okulu Yorumları | Öğrenci hikayeleri | EF Türkiye"); 6 yorum başlığı (Marta, Joana Miguel, Nicolò, Geraldine, Joel, Cecile Marlène, hepsi yabancı isim) + 3 Türk öğrenci hikayesi ("Deniz Ege", "Onur", "Şerife"); sayfa verisinde `isRatingsEnabled: false`, puan 0. JSON-LD yalnız Breadcrumb.

---

## 7. Zayıflıklar (ELT ve EF) ve nasıl aşılır

### 7.1 ELT

| # | Zayıflık | Kanıt | Bizim hamle (öneri, [Ç]) |
|---|---|---|---|
| 1 | **Okul sayfalarında fiyat yok**, ama metin "aşağıdaki tablo" diyor | Kings Oxford, ESE, LSI Hampstead (3/3, `eltfl` 0) | Her okul sayfasında kendi fiyat tablosu + kampüs/şehir bağlantısı; "tablo yok" boşluğunu doldur |
| 2 | **Okul sayfalarının %97,8'i 2026 öncesi** | 276 okul sayfasından 270'i lastmod 2022-2025 | Tarihli, yenilenen okul sayfaları; "Son kontrol: gg.aa.yyyy" damgası |
| 3 | Tek dev tablo (875 satır), filtre/sıralama/çapa yok, haftalık değer yok, TL yok | /ingiltere-dil-okullari | Şehir/okul/süre filtreli, haftalık+toplam+TL, satır çapalı tablo + hesaplayıcı |
| 4 | Fiyat belgelenmemiş: yıl etiketi yok, kaynak cümlesi yok, "600 GBP" metni tabloyla çelişiyor | UK tablo vs metin | "2026-2027 fiyatları", "kaynak: okulun resmi fiyat listesi, tarih", otomatik başlayan-fiyat metni tablodan türetilsin |
| 5 | Kampanya = görsel GIF; tarihli metin yok; haberlerle bağlantısız | /ingiltere-dil-okullari "Kampanyalı..." bölümü | Kampanyalı fiyat satırı + bitiş tarihi metni + Offer `priceValidUntil` |
| 6 | **Şehir şablonu tutarsız**: Londra ve Toronto'da fiyat tablosu yok, Brighton'da var | 3 örnek | Her şehir sayfasına otomatik süzülmüş tablo |
| 7 | **Bayat veri + güçlü schema**: yaz okulu 2025 tarihi + `InStock` Offer (sayfa Eki 2026'da değişmiş) | /ingiltere-yaz-okullari/embassy-summer-londra-mile-end-yaz-okulu | Sezon bitince `availability` ve tarihi kendiliğinden düşüren üretici |
| 8 | **Blog durmuş**: 117 gündür yeni yazı yok, bursty, dil okulu yazıları kısa ve eski | 5.2 | Takvimli yayın: ay başına N yazı, her fiyat sayfası için "bütçe" rehberi |
| 9 | "Yenileme" gürültüsü: 344/720 `modified` toplu günlerde, 14 yıllık kısa yazı "bugün güncellendi" görünüyor | 5.4 | Gerçek revizyon notu ("Ne değişti") + yayın ve güncelleme tarihlerini ayrı göster |
| 10 | Tüm içerik tek yazar hesabında ("Mesut Demirci", 710 yazı), referanslar öğrenci değil personel adına, `Article` | /author/mesut, testimonial sayfaları | Gerçek yazar/uzman profilleri (konu uzmanı, danışman, öğrenci adıyla `Review`); Person schema |
| 11 | **Öz-beyan puan schema'sı** ve yorum listesi yok: rehber/vize/NC sayfalarında bile Product + aggregateRating | NC 4.7/92, vize 4.7/88 | Yorum sayfası olan gerçek veriden `Review`/`AggregateRating`; kendi sayfa içeriği için Product kullanma. (Google "self-serving review" politikası riski benim çıkarımım, doğrulamadım) |
| 12 | Güven sayıları tutarsız | 15.000+ / 50.000+ / 50B+; %98 / %99+ | Tek kaynak, her yerde aynı ve tarihli sayı |
| 13 | NC aracı yalnız not dönüşümü, üniversiteye özgü NC eşiği yok; sonuç sonrası yönlendirme belirsiz | nc-puan-hesaplama | Üniversite/bölüm bazlı NC eşik veritabanı + "olasılık" aralığı + sonraki adım |
| 14 | Üniversite ücret sütununda birim yok ("6.800€" ve "194€" yan yana) | TUM tablosu | "Dönemlik/yıllık/toplam" etiketli sütunlar |
| 15 | SSS schema'sı seçici: şehir, okul, blog, Almanya (dil) sayfasında FAQPage yok; vize/NC/okul sayfalarında SSS yok | 3.2, 3.3, 3.6 | Her şablonda görünür SSS + FAQPage |
| 16 | Konfigüratör form kapısı arkasında; sonuç sayfası (`/fiyat-teklifi?id=`) indekslenebilir değil gibi [Ç]; giriş akışı 5 adım, kişisel bilgi sonda | fiyat-olustur.min.js | Telefon istemeden önce fiyat gösteren, paylaşılabilir bağlantılı hesaplayıcı |
| 17 | İç bağlantı: okul sayfasında ana içerikte 2 link; her sayfada ~600 şablon linki | 1 | Okul > şehir > ülke > karşılaştırma ve "benzer okullar" |
| 18 | Title/meta anahtar kelime listesi, yıl yok (Malta hariç) | 3.1 | `{Ülke} dil okulu fiyatları 2026-2027` + ay/yıl güncelleme |

### 7.2 EF

| # | Zayıflık | Kanıt |
|---|---|---|
| 1 | Ülke ve şehir sayfalarında **sıfır fiyat**; her şey "Ücretsiz katalog"a yönlendiriliyor | $ araması 0; /pg/dil-okullari/ingiltere/, /londra/ |
| 2 | Tek fiyat tablosu: 2 hafta, USD, "ortalama başlangıç", dipnotlu, tarihsiz; şehir/konaklama/hafta kırılımı yok; bağlantılar rakamsız ülke sayfasına dönüyor | /pg/dil-okullari-fiyat-listesi/ |
| 3 | Kaynak/tarih damgası yok ("yayımlandığı tarih itibariyle güncel" ama tarih gösterilmiyor); sitemap'te lastmod yok | 6.1, 6.3 |
| 4 | Okul sayfası, karşılaştırma yok (tek marka); WhatsApp yok; formlar istemci tarafı | 6.2 |
| 5 | Aynı coğrafya 5+ şablonda (`/pg/dil-okullari`, `/dil-ogren`, `/kamp`, `/yurtdisi-egitim`, `/pg/{ülke}`): çakışma riski [Ç] | 6.1 |
| 6 | Ağır sayfa (0,7-0,8 MB HTML, ~0,5 MB JSON) [Ç: performans etkisi ölçülmedi] | 6.1 |
| 7 | TR blog sitemap'te yok (yalnız /blog/ dizini, global bloglara yönlendiriyor); içerik motoru İngilizce gramer (137) ve sınav (52) sayfaları | 6.1 |
| 8 | Yorum sayfaları çoğunlukla yabancı isimli, puan/derecelendirme kapalı, Review schema yok | 6.3 |
| 9 | Promosyon sayfasında title cümle gibi, meta description yok | /burslar/ayricalikli-fiyatlandirma/ |

---

## 8. Kopyalanacak desenler (öncelik sırasıyla)

| # | Desen | Kaynak | "Daha iyisini yap" notu [Ç] |
|---|---|---|---|
| 1 | **Fiyat tablosu = ülke sayfasının kalbi**, H2 hemen altında; satır = ürün, sütun = süre toplamı; bölümler Eğitim / Konaklama / Diğer Masraflar; `caption`, `scope`, `data-label`, `role=region` | ELT UK/US/CA/DE/MT | Okul ve şehir sayfasında da süzülmüş kopya; filtre, haftalık hesap, TL, yıl etiketi, kaynak ve tarih |
| 2 | **Canlı teklif konfigüratörü**: ülke > şehir > okul > pazartesi başlangıç > kurs > hafta > konaklama > ekstra, sağda yapışkan özet; kampanya vs katalog fiyatı ve indirim | ELT /fiyat-teklifi-iste | Fiyatı önce göster, iletişimi sonra iste; paylaşılabilir/URL'li sonuç; WhatsApp ile gönder |
| 3 | **Hero güven şeridi**: puan, "Son güncelleme" etiketi, 2 CTA (keşfet + fiyat al), sayaç | ELT tüm şablonlar | Gerçek, tek kaynaktan tutarlı sayılar; güncelleme etiketini yalnız veri değiştiğinde güncelle |
| 4 | **Mobil sabit eylem çubuğu** (Ara / WhatsApp / Hızlı Başvuru / Şubeler) + şube listesi sheet'i (her şube için Ara/Yaz) + masaüstü FAB | ELT | 6 CG şubesi, şehir bağlamlı (kullanıcının şehrine göre öne çıkar) |
| 5 | **Şube sayfası + LocalBusiness şeması** (adres, geo, saat, tel, email, areaServed) | ELT /izmir-yurtdisi-egitim | 6 şube x LocalBusiness, Google Business Profile ile eşle, şube yorumları |
| 6 | **Yaz okulu program kartı**: ÜLKE/ŞEHİR/OKUL/TARİH/YAŞ + Dahil/Hariç listeleri + süreye göre fiyat + Course/CourseInstance/Offer şeması | ELT yaz okulu | Aynı yapı, ama sezon bitince otomatik kapanan tarih/availability |
| 7 | **Üniversite hub tablosu** (Okul, Orijinal Ad, Şehir, Tür, QS, THE) ve program tablosu (Süre, Dil, Başlangıç, Ücret) | ELT Almanya hub + TUM | Ücret birimi etiketi, başvuru tarihi sütunu, tıklanır satır |
| 8 | **Haber/kampanya akışı** ("Haberiniz Olsun"): kurum + yıl + burs/indirim/başvuru; Article şeması | ELT | Fiyat satırlarına ve okul sayfalarına çift yönlü bağ; bitiş tarihi görünür |
| 9 | **Referans taksonomisi**: program türüne ve okula göre, sabit "Ülke / Program / Okul" künyesi | ELT | `Review` şeması, gerçek öğrenci adı/fotoğrafı (izinle), okul sayfasından bağlantı |
| 10 | **Şehir seçici göreli fiyat endeksi** ($, $$) | EF | Gerçek rakamlı "başlayan fiyat" + endeks birlikte |
| 11 | **Promosyon sayfası kalıbı**: yıl, % tavan, koşullar, "hangi tarihler arasında geçerli" SSS'si | EF burslar | Tarih alanı makine okunur (`priceValidUntil`) |
| 12 | **Dil/ülke/şehir ızgarası**: EF'in `{dil}` hub'ları (almanca, fransızca...) + ülke + şehir | EF | Program x ülke matrisi, tekrar eden şablonlarda kanonik karar |
| 13 | **Seviye testi ile lead** (form > test > e-postayla sonuç) | ELT (Wall Street English), EF (SET) | Önce sonucu göster, sonra iletişim iste |

---

## 9. Kapsam listeleri

### 9.1 ELT: ülkeler

- Dil okulu (20 hub): Almanya, Amerika, Avustralya, Avusturya, Çin, Dubai, Fransa, Güney Afrika, İngiltere, İrlanda, İskoçya, İspanya, İtalya, Japonya, Kanada, Macaristan, Malta, Rusya, Ukrayna, Yeni Zelanda.
- Fiyat tablosu doğrulanan ülke hub'ları: İngiltere, Amerika, Kanada, Almanya, Malta (diğer 15'ini açmadım) [S].
- Üniversite hub (19 ülke + genel): Almanya, Amerika, Avustralya, Avusturya, Çekya, Fransa, Güney Kore, Hollanda, İngiltere, İrlanda, İspanya, İsviçre, İtalya, Kanada, Letonya, Litvanya, Macaristan, Polonya, Rusya; Ukrayna ayrı bölüm.
- Yüksek lisans (18 ülke + genel): Almanya, Amerika, Avustralya, Avusturya, Çekya, Fransa, Güney Kore, Hollanda, İngiltere, İrlanda, İspanya, İsviçre, İtalya, Kanada, Letonya, Macaristan, Polonya, Ukrayna.
- Yaz okulu hub: Almanya, Amerika, Fransa, İngiltere, İrlanda, İspanya, Kanada, Malta.
- Lise: İngiltere (29 okul), İsviçre (5), Kanada (4), İrlanda (2), ayrıca Amerika, Almanya, Dubai (okul sayfası), İtalya (H-Farm).
- Konfigüratördeki 18 ülke: Avusturya, Avustralya, BAE, Kanada, İsviçre, Fransa, Almanya, İrlanda, İtalya, Letonya, Malta, Yeni Zelanda, Rusya, Güney Afrika, İskoçya, İspanya, İngiltere, Amerika.

### 9.2 ELT: dil okulu şehir sayfaları (85)

- İngiltere (20): Bath, Birmingham, Bournemouth, Brighton, Bristol, Cambridge, Canterbury (slug "cattenburry"), Chester, Eastbourne, Harrogate, Leeds, Liverpool, Londra, Manchester, Nottingham, Oxford, Portsmouth, Southampton, Torquay, Worthing.
- Amerika (11): Boston, Chicago, Houston, Los Angeles, Miami, New York, Philadelphia, San Diego, San Francisco, Seattle, Washington DC.
- Almanya (8): Berlin, Bremen, Frankfurt, Hamburg, Heidelberg, Köln, Münih, Stuttgart.
- Avustralya (6): Adelaide, Brisbane, Gold Coast, Melbourne, Perth, Sydney.
- İspanya (6): Barselona, Madrid, Málaga, Salamanca, Sevilla, Valencia.
- Fransa (5): Lyon, Montpellier, Nice, Paris, Rouen. İtalya (5): Bologna, Floransa, Milano, Roma, Siena. Kanada (5): Calgary, Montreal, Ottawa, Toronto, Vancouver.
- İrlanda (4): Cork, Dublin, Galway, Limerick. Malta (4): Gzira, Sliema, St Julian's, Valletta.
- 1-2 şehirli: Avusturya (Viyana), Çin (Pekin), Güney Afrika (Cape Town), İskoçya (Edinburgh), Japonya (Fukuoka, Tokyo), Rusya (Moskova, St Petersburg), Ukrayna (Kiev, Odessa), Yeni Zelanda (Auckland).

### 9.3 EF: ülkeler (17) ve şehirler (29)

- Ülkeler: Almanya, Amerika, Avustralya, Dubai, Fransa, Güney Afrika, İngiltere, İrlanda, İspanya, İtalya, Japonya, Kanada, Kore, Kosta Rika, Malta, Singapur, Yeni Zelanda.
- Şehirler: Berlin, Münih; Boston, Honolulu, Los Angeles, Miami, New York, San Diego, Santa Barbara; Perth, Sydney; Nice, Paris; Cape Town; Bournemouth, Brighton, Cambridge, Eastbourne, Londra, Manchester, Oxford; Dublin; Barselona, Málaga; Roma; Tokyo; Toronto, Vancouver; Auckland.

### 9.4 Okul markaları (isim listesi, 128)

**A) ELT fiyat tablolarında doğrulanan (UK, US, CA, DE, MT; 40 marka) [D]:** ACE Malta; Aktiv Sprachschule; Anglo-Continental; Anglo-German Institute; Atlas Language School; Bayswater College; Berlitz ELA Malta; Canadian College of English; CASA Bremen; CES; College of English Language (CEL); DID Deutsch-Institut; ELC; ELC Bristol; ELS; English Path; ESE Malta; F+U Academy; GLS; Go Academy; IELS Malta; ILSC; Inlingua; Kapito; Kensington Academy; Kings Education; LSI; New College Group (NCG); OHLA; Oxford House College (OHC); Oxford International; Positively Languages; Quest Language Studies; SpeakUp London; St Giles International; Stafford House; Stay Campus London; Talk Schools; Tandem Cologne; Twin Group.

**B) Yalnızca URL slug'larından ve JSON-LD ItemList'ten türetilen, sayfayı açmadığım (88 isim) [Ç]:** BEET Language Centre; Bell; Berlitz; Brighton Language College; British Study Centres; Capital School of English; David Game College; Delfin English School; English 2000; English in Chester; Eurocentres; Frances King; International House; ILC International Language Centres; Kaplan International; LAL; Language UK; Lewis School of English; LILA; London School of English; Malvern House; MC Academy; MLS BBSI; Oxford English Academy; Riviera English School; Southbourne School of English; Sprachcaffe; Studio Cambridge; The Language Gallery; The Leeds School of English; Westbourne Academy; Wimbledon School of English; Islington Centre for English; Rennert; New York Language Center (NYLC); BLI; CLLC; Hansa; SSLC; VGC International College; AM Language Studio; Easy School of Languages; ELA Malta; GBS Malta; Alpadia; BWS Germanlingua; Carl Duisberg; BCN Languages; Cervantes; Don Quijote; Enforex; Expanish; Cultura Italiana; DILIT; Scuola Leonardo da Vinci; Access Language Centre; Astley English College; Shafston International College; UIT; Accent Francais; Accord; Azurlingua; French in Normandy; Institut Linguistique Adenet; Lyon Bleu; Apollo Language Centers; ATC Language Schools; Cork English Academy; Dublin City University; ELI; Emerald Cultural Institute; Future Learning; Galway Cultural Institute; Griffith College; ISE; ISI; SWAN; Edinburgh School of English; Good Hope Studies; Derzhavin Institut; Liden & Denz; Genki; Novamova; Actilingua; Headway Institute; Embassy Summer; CATS Academy Boston; Nord Anglia Education.

**C) EF:** üçüncü taraf okul yok, tüm merkezler EF markalı (hub meta: "Tüm okulların ve programların EF tarafından yönetildiğini bilerek", "50 merkez").

Not: ELT'nin ayrıca ~480 üniversite/rehber sayfası var; üniversite adları bu listeye dahil değil.

---

## 10. Doğrulanan ve çıkarım ayrımı, sınırlar

**Doğrulandı (indirilen HTML, JS, sitemap, REST yanıtı):**
- Tüm URL sayıları, sitemap yapıları, robots.txt içerikleri.
- ELT: şablon H2 sıraları, title/meta kalıpları, tablo satır/sütun/hücre sayıları ve para birimleri, JSON-LD türleri ve değerleri (Product ratingleri, FAQ soru sayıları, LocalBusiness alanları, Course/Offer), "Son güncelleme" = `dateModified` eşitliği, sticky bar CSS'i (yalnız <=768 px), form alanları, konfigüratör JS mantığı, NC formül sabitleri.
- Yayın tarihleri (WP REST `date`), yenileme farkları, toplu gün kümeleri.
- EF: sitemap yapıları (lastmod yok), title/meta/H2/FAQ sayıları, fiyat listesi tablosu, ülke/şehir sayfalarında rakam yokluğu, gömülü veri (şehir fiyat endeksi, `isRatingsEnabled:false`).

**Çıkarım [Ç] (kesin değil):** toplu içe aktarma/mass edit yorumu, Product puanlarının elle girildiği izlenimi, "Self-serving review" politika riski, tablo ücret sütunu birim karışıklığı, okul tablosunun ülke sayfasına taşındığı, EF şablon çakışması ve sayfa ağırlığının etkisi, CRM kaynaklı fiyat akışı, ELT sonuç sayfasının indekslenmediği.

**Doğrulamadım / sınır [S]:** konfigüratörün canlı çıktısı ve `/fiyat-teklifi?id=` sayfası, EF formlarının alan sayısı (istemci tarafı), EF şehir endeksinin arayüzde görünüp görünmediği, ELT'nin diğer 15 ülke hub'ının tablosu, arama hacmi ve sıralama etkisi (bu rapor trafiği ölçmez), ELT mobil görünümünün gerçek davranışı (yalnızca CSS ve HTML okundu), okul markaları listesinin B bölümü (slug'dan).

**Önceki rapordaki "ELT'de hesaplayıcı yok" ifadesi yanlıştı**, 0.1'de düzeltildi. Diğer önceki rapor rakamları (İngiltere 4.6/370, 13 WhatsApp, sticky bar içeriği, NC aracı) doğrulandı.

### Tekrar üretme (kısa)

- ELT sitemap: `curl -sL -A "Mozilla/5.0 ..." https://www.elt.com.tr/sitemap.xml` ve alt sitemapler (post-sitemap.xml, page-sitemap.xml, page-sitemap2.xml, category-sitemap.xml).
- ELT yazı tarihleri: `https://www.elt.com.tr/wp-json/wp/v2/posts?per_page=100&page=N&orderby=date&order=desc&_fields=date,modified,link` (N=1..8; `x-wp-total: 720`).
- ELT tablo: İngiltere sayfasındaki `<table class="eltfl-table ...">`; konfigüratör JS: `/wp-content/themes/meridyen/assets/js/fiyat-olustur.min.js`.
- EF: `https://www.ef.com.tr/sitemap-index-tr.xml`, `/pg/dil-okullari-fiyat-listesi/`.
- Çalışma dosyaları (indirilen ham veri): `/private/tmp/claude-501/-Users-sucreistaken-Desktop-Projects-avrupa-campusglobal/c05a4a1c-ea24-45d7-bdf7-62143572351d/scratchpad/elt/` ve `.../ef/`.
