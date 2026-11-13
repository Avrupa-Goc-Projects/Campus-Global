# Font Araştırması: Başarılı Siteler Gerçekte Hangi Fontları Kullanıyor?

- **Tarih:** 2026-11-02
- **Hazırlayan:** Mary (BMAD İş Analisti)
- **Kapsam:** Campus Global yeni pazarlama sitesi (Astro + Tailwind + shadcn/ui), tüm metin Türkçe
- **Soru:** "En başarılı şirketler hangi fontları kullanıyor?" (A, B, C mock'larındaki fontlar reddedildi)

## Özet (önce sonuç)

1. **Doğrulanan en başarılı tüketici markalarının hepsi başlıkta kendi ya da lisanslı özel fontunu kullanıyor** (Airbnb Cereal, Stripe Söhne, Apple SF Pro, Spotify Mix, EF Circular, Wise Sans, Duolingo Feather, Preply Platform). Bunlar Campus Global için kullanılabilir değil.
2. **Açık lisans tarafında kazananların ortak paydası Inter** (IDP, Wise, Notion'ın NotionInter'i, Preply'nin PreplyInter'i). Eğitim sektörü liderleri ise modern geometrik Google fontlarına yöneliyor (Plus Jakarta Sans, Outfit, Figtree, Farro). Türk rakiplerin tamamı 2010'ların yaygın fontlarında (Open Sans, Montserrat, Poppins, Source Sans Pro).
3. **Öneri:** 1) **Figtree** tek aile (başlıkta `ss01` ile tek katlı "a"), 2) **Inter** tek aile (başlıkta `cv11` + `opsz`). İkisi de Türkçe harf ve ligatür testlerini geçti (Figtree'de yalnız ₺ glifi yok); seçim, logoyla uyum ve hafiflik (Figtree) ile kanıt yoğunluğu ve okunurluk (Inter, IDP Türkiye dahil) arasında. Gerekçeler ve diğer üç seçenek aşağıda.

## Yöntem ve sınırlar

- Her site için ana sayfa HTML'i `curl` ile çekildi (masaüstü Chrome 130 UA, `Accept-Language: tr-TR`). Bağlı CSS dosyaları (site başına en fazla 25) ve satır içi `<style>` blokları tarandı; `@font-face` aileleri, `html` / `body` / `h1` / `h2` kuralları ve font CSS değişkenleri çıkarıldı. Başlık fontu için sayfadaki gerçek `<h1>` / `<h2>` sınıflarının kuralları izlendi.
- curl'ü engelleyen sitelerde WebFetch denendi; o da engellendiyse satır **doğrulanamadı** olarak işaretlendi. Bot korumasını aşmaya yönelik hiçbir deneme yapılmadı, tahmin yazılmadı.
- Font dosyalarının sahipliği (foundry, telif) dosyaların `name` tablosundan okundu (fontTools). x-yüksekliği `x` glifinin üst sınırından ölçüldü (x/em). Türkçe şekillendirme HarfBuzz 14.4 ile test edildi (`hb-shape --language=tr`, `fi` / `fl` / `ı` / `İ`). Harf biçimleri (tek / çift katlı "a") `hb-view` ile çizilip gözle kontrol edildi.
- **Sınırlar:** Tarayıcıda canlı render yapılmadı (Türkçe `locl` davranışı HarfBuzz ile doğrulandı; Chrome ve Firefox HarfBuzz kullanır, Safari ayrıca test edilmedi). Değişken fontlarda ölçümler varsayılan örnek üzerinden. Kaskad sırası nedeniyle küçük belirsizlik olan satırlar "çıkarım" diye işaretlendi.

## 1. Tablo: siteler ve fontları

Kısaltmalar: **Özel** = markaya özel ya da ücretli lisanslı font; **Açık** = OFL / açık lisans.

### Yurtdışı eğitim ve eğitim liderleri

| # | Site | Başlık fontu | Gövde fontu | Özel / Açık | Kanıt (CSS URL veya kesit) | Durum |
|---|---|---|---|---|---|---|
| 1 | idp.com (→ /turkey/, `lang="tr"`, Türkçe içerik) | Farro 700 | Inter 300-700 | Açık (ikisi de siteden self-host; iki dosyada da Türkçe glifler tam) | `www.idp.com/_next/static/chunks/0lxv6pu_yxl-s.css`: `h1,h2,h3,h4,h5,h6{font-family:var(--font-heading)}`, `--font-heading:"Farro"`, `body{font-family:var(--font-para)}`, `--font-para:"Inter"`; dosyalar `/fonts/farro-bold.woff2`, `/fonts/inter-regular.woff2` | doğrulandı |
| 2 | ef.com (→ /wwen/) | EF Circular VF | EF Circular VF | Özel (dosya: "© 2018, Copyright by Lineto") | satır içi `<style>`: `html, body{font-family: EF Circular VF, Helvetica, Open Sans, ...}`; `ef.com/assetscdn/ef-global/fonts/v1.10.1/variable/EF-Circular-VF-Latin.woff2` | doğrulandı |
| 3 | ef.com.tr | EF Circular VF | EF Circular VF | Özel | aynı satır içi kural; font Latin / Dia / Extended / Cyrillic dosyalarına `unicode-range` ile bölünmüş | doğrulandı |
| 4 | aeccglobal.com | Outfit | Outfit | Açık (next/font self-host, wght 100-900) | `aeccglobal.com/_next/static/css/eb27b39529704cd1.css`: `*{font-family:var(--font-outfit)}`; `2c5eb706bc56af9c.css`: `.__className_a80a2d{font-family:Outfit,...}` ve `<body class="__className_a80a2d ...">` | doğrulandı |
| 5 | leverageedu.com | Source Serif Pro 400 (hero h1); alt başlık ve CTA Proxima Nova | Rubik | Karışık: Source Serif Pro ve Rubik açık, Proxima Nova özel | `leverageedu.com/_next/static/css/4732c561c565f591.css`: `.hero_heading__PGY9b{font-family:"Source Serif Pro",serif}`, `.hero_subheading__IY5tM{font-family:Proxima Nova,sans-serif}`; `adf671bc60db52e6.css`: `body,html{font-family:Rubik}` | doğrulandı |
| 6 | studyportals.com | Plus Jakarta Sans (h1 kendi fontunu tanımlamıyor, miras) | Plus Jakarta Sans | Açık (self-host) | `studyportals.com/app/themes/studyportals/public/css/app.dbb98f.css`: `html{font-family:Plus Jakarta Sans,sans-serif}`; `.text-hero` yalnız boyut ve ağırlık veriyor | doğrulandı |
| 7 | positivelylanguages.com (kaplaninternational.com buraya yönleniyor) | Sofia Sans Extra Condensed 900 (hero h2), Instrument Serif (hero h1 alt başlık) | Instrument Sans | Açık | `positivelylanguages.com/files/css/css_E98j0m4q...css`: `.site-kaplan .hero-image-grid__field-title{font-family:"Sofia Sans Extra Condensed",sans-serif;font-weight:900}`, `...__field-subtitle{font-family:"Instrument Serif",serif}`; `body{font-family:var(--font-instrument-sans)}` | doğrulandı |
| 8 | crimsoneducation.org | - | - | - | curl: HTTP 429, başlık "Vercel Security Checkpoint"; WebFetch: HTTP 429 | doğrulanamadı |
| 9 | applyboard.com | Montserrat | Open Sans | Açık (Google Fonts) | satır içi Elementor kiti: `.elementor-kit-5088{--e-global-typography-secondary-font-family:"Montserrat"; --e-global-typography-text-font-family:"Open Sans"}`, sayfa başlıkları `.elementor-heading-title{font-family:"Montserrat"}`, satır içi `body{font-family:"Open Sans"}`. Tema `style.css` içindeki `h1...h6{font-family:'Circular'}` kuralının Elementor kurallarınca ezildiği **çıkarım** | doğrulandı |
| 10 | duolingo.com | feather ("Feather Bold", Fontsmith Ltd) | duolingo-sans (Bézier Inc., wght 100-900) | Özel | satır içi JS: `new FontFace("duolingo-sans", ...)`, `new FontFace("feather", ...)`; `d35aaqx5ub95lt.cloudfront.net/css/app-f58b2376.css`: `*,:after,:before,button,...{font-family:duolingo-sans,sans-serif}`, pazarlama başlık sınıfları `font-family:feather,sans-serif`. h1 istemci tarafında çiziliyor | doğrulandı |
| 11 | coursera.org | Source Sans Pro (Source Sans 3) | Source Sans Pro | Açık | satır içi: `:root{--cds-font-family-title:var(--cds-font-family-source-sans-pro); --cds-font-family-body:...}`, `body{font:var(--cds-typography-body-primary)}`, `h1{font:var(--cds-typography-title-large)}`; dosya `web/type/source-sans-3-optimized/ss3-latin-normal.woff2` | doğrulandı |

### Türk rakipler

| # | Site | Başlık fontu | Gövde fontu | Özel / Açık | Kanıt (CSS URL veya kesit) | Durum |
|---|---|---|---|---|---|---|
| 12 | academix.com.tr | Source Sans Pro (miras) | Source Sans Pro | Açık (latin-ext self-host) | satır içi: `body{font-family:"Source Sans Pro",Arial,sans-serif}`, `h1,h2,...{font-family:inherit}` | doğrulandı |
| 13 | elt.com.tr | Montserrat (miras) | Montserrat | Açık (latin + latin-ext self-host) | satır içi: `--font:'Montserrat',system-ui,...`, `body{font-family:var(--font)}`; `wp-content/themes/meridyen/assets/fonts/montserrat/latin-ext.woff2` | doğrulandı |
| 14 | icesturkey.com | Poppins | Poppins | Açık (cdn.icesturkey.com self-host) | `cdn.icesturkey.com/front/assets/css/main.css`: `*{font-family:poppins,sans-serif}` | doğrulandı |
| 15 | atlasedu.com | Open Sans (miras) | Open Sans | Açık | `atlasedu.com/content/css/main.css`: `.form-control.select label,body{font-family:"Open Sans",sans-serif}`, başlıklar `inherit` | doğrulandı |
| 16 | global-yurtdisiegitim.com | Roboto Slab (h1-h4) | Open Sans | Açık | `global-yurtdisiegitim.com/css/style.css`: `body{font-family:'Open Sans',sans-serif}`, `h1,h2,h3,h4{font-family:'Roboto Slab',serif}` | doğrulandı |

### Dönüşüm UX'i ile bilinen tüketici markaları

| # | Site | Başlık fontu | Gövde fontu | Özel / Açık | Kanıt (CSS URL veya kesit) | Durum |
|---|---|---|---|---|---|---|
| 17 | airbnb.com (→ airbnb.com.tr) | Airbnb Cereal VF | Airbnb Cereal VF | Özel (dosya: Dalton Maag Ltd, "Copyright ... Airbnb") | satır içi: `body{font-family: Airbnb Cereal VF, Circular, -apple-system, ...}`, `--typography-font-family-cereal-font-family:'Airbnb Cereal VF',...` | doğrulandı |
| 18 | stripe.com | sohne-var (Söhne) | sohne-var | Özel (dosya: Klim Type Foundry) | `b.stripecdn.com/mkt-ssr-statics/assets/_next/static/css/d0587afad5d01631.css`: `:root{--hds-font-family:"sohne-var","SF Pro Display",sans-serif}`, `html{font-family:var(--hds-font-family)}`, `.hds-heading{font-family:var(--hds-font-family)}` | doğrulandı |
| 19 | booking.com | - | - | - | curl: HTTP 202, başlığı boş JS doğrulama sayfası; WebFetch: boş içerik | doğrulanamadı |
| 20 | wise.com (TR sayfası) | Wise Sans (h1 display, dosya: Feliciano Type) | Inter (h2 dahil) | Karışık: Wise Sans özel, Inter açık | `wise.com/static-assets/app/_next/static/css/c724f2ab90e482a1.css`: `.np-theme-personal:lang(...,tr,...) .mw-display-3{font-family:var(--font-family-display)}`, `--font-family-display:"Wise Sans",Inter,sans-serif`, `html{font-family:var(--wds-font-family-regular)}` (Inter,...), `.eds-heading-1{font-family:var(--eds-font-family-text)}` | doğrulandı |
| 21 | revolut.com | - | - | - | curl: HTTP 403 "Just a quick security check"; WebFetch: 403. (Engel sayfasının kendi CSS'inde Inter ve Aeonik Pro var; ana sayfa değil, kanıt sayılmadı) | doğrulanamadı |
| 22 | notion.com | NotionInter (h1 dahil) | NotionInter | Özel ad, Inter tabanlı (dosyanın `name` tablosu: aile "Inter", "© The Inter Project Authors") | `notion.com/_next/static/chunks/2wheuos_fypx5.css`: `--tatami-font-family-primary-sans:NotionInter`, `body,html{font-family:var(--tatami-font-family-sans)}`; `<html class="QPCBRq_theme">` → `08h5_hme3e2pc.css`: `.QPCBRq_theme{--tatami-typography-global-title-md-font:var(--tatami-typography-sans-900-bold-font)}` | doğrulandı |
| 23 | apple.com | SF Pro Display | SF Pro Text | Özel (Apple) | `apple.com/v/homepage/a/styles/main.built.css`: `body{font-family:SF Pro Text,SF Pro Icons,Helvetica Neue,...}`, `.typography-tile-headline{font-family:SF Pro Display,...}` | doğrulandı |
| 24 | spotify.com (kök → open.spotify.com; pazarlama: /tr-tr/premium/) | SpotifyMixUITitleVariable (Dinamo Typefaces, "© 2024 Spotify") | SpotifyMixUI | Özel | `wwwmarketing.scdn.co/_next/static/css/0e5b3e462dd0f5ec.css`: `--encore-variable-font-stack:SpotifyMixUITitleVariable,...`, `.e-10750-variable-text{font-family:var(--encore-variable-font-stack)}`, `--encore-body-font-stack:SpotifyMixUI,...` | doğrulandı |

### Türk tüketici markaları

| # | Site | Başlık fontu | Gövde fontu | Özel / Açık | Kanıt (CSS URL veya kesit) | Durum |
|---|---|---|---|---|---|---|
| 25 | getir.com | Open Sans (miras) | Open Sans | Açık (Google Fonts) | satır içi: `body{font-family:"Open Sans","Helvetica Neue",...}`, `--pn-font-family:'Open Sans',...`; başlık sınıfları yalnız boyut ve ağırlık veriyor | doğrulandı |
| 26 | trendyol.com | - | - | - | curl: HTTP 403, 0 bayt; WebFetch: 403 | doğrulanamadı |
| 27 | hepsiburada.com | - | - | - | curl: HTTP 403, "Güvenlik" başlıklı engel sayfası; WebFetch: 403 | doğrulanamadı |
| 28 | papara.com | - | - | - | curl: HTTP 403 "Bir Hata oluştu" (hata sayfasının CSS'inde `font-family:'averta'` var; ana sayfa değil, kanıt sayılmadı); WebFetch: 403 | doğrulanamadı |
| 29 | yemeksepeti.com | Open Sans | Open Sans | Açık (Delivery Hero CDN self-host) | `micro-assets.foodora.com/...` CSS: `body{font-family:Open Sans,arial,sans-serif}`, tüm `--bdsTypographyTitle*FontFamily:'Open Sans'`. Aynı paylaşılan CSS'te PP Agrandir ve Right Grotesk `@font-face` var ama Yemeksepeti seçicilerinde kullanılmıyor | doğrulandı |

### Eklenen siteler (doğrudan ilgili oldukları için)

| # | Site | Başlık fontu | Gövde fontu | Özel / Açık | Kanıt (CSS URL veya kesit) | Durum |
|---|---|---|---|---|---|---|
| 30 | campusglobal.com.tr (mevcut site, referans) | DM Sans Variable | DM Sans Variable | Açık (Fontsource) | `campusglobal.com.tr/_astro/_slug_.DtdStd5N.css`: `html,body{font-family:DM Sans Variable,DM Sans,system-ui,...}` | doğrulandı |
| 31 | preply.com/tr (eğitim pazaryeri, Türkçe sayfa) | Platform (dosya: Commercial Type, Berton Hasebe) | Figtree (yalnız `:lang(tr)`) | Karışık: Platform özel, Figtree açık | satır içi: `[data-preply-ds-theme='tokyo-ui'] *:lang(tr){font-family:'Figtree',...}`, `.preply-ds-heading:lang(tr){font-family:'Platform',...}`; Preply'nin kendi PreplyInter dosyası (name tablosu: "© 2020 The Inter Project Authors") yalnız `U+0020-007F` kapsıyor | doğrulandı |
| 32 | kaplaninternational.com | → satır 7 | → satır 7 | - | curl son URL: `positivelylanguages.com`, `<body class="site-kaplan ...">` | doğrulandı (yönlendirme) |
| 33 | topuniversities.com | - | - | - | curl: HTTP 403 "Just a moment..." (Cloudflare); WebFetch: 403 | doğrulanamadı |
| 34 | britishcouncil.org | - | - | - | curl: HTTP/2 akışı sunucu tarafından kesildi (INTERNAL_ERROR); WebFetch: zaman aşımı | doğrulanamadı |

**Sayım:** İstenen 29 siteden 23'ü doğrulandı, 6'sı doğrulanamadı (Crimson, Booking, Revolut, Trendyol, Hepsiburada, Papara). Eklenen 5 siteden 3'ü doğrulandı, 2'si doğrulanamadı. Toplam 34 denemede 26 doğrulandı, 8 doğrulanamadı.

## 2. Desenler

1. **Marka sesi özel fontla kuruluyor.** Doğrulanan en güçlü tüketici markalarının 6/6'sı (Airbnb #17, Stripe #18, Wise #20, Notion #22, Apple #23, Spotify #24) ve eğitimde EF #2-3, Duolingo #10, Preply #31 başlıkta kendine ait ya da kendi adını verdiği bir font kullanıyor (Notion'ınki Inter'in yeniden adlandırılmış hâli). Dosyaların `name` tablolarında Dalton Maag, Klim, Apple, Dinamo, Lineto, Feliciano, Fontsmith / Bézier ve Commercial Type görünüyor. **Çıkarım:** Bu düzeyde bir fontu Campus Global'in lisanslaması gerçekçi değil; açık bir aileyi tutarlı kullanmak bunun en yakın karşılığı.
2. **Tek aile baskın; eşleştirme varsa "karakterli başlık + nötr iş atı".** Doğrulanan 24 markanın 16'sı başlık ve gövdede tek aile (ya da aynı süper aile) kullanıyor (#2-4, #6, #11-15, #17, #18, #22-25, #29, #30). Eşleştirme yapan 8 markanın düzeni: karakterli display + nötr gövde (Wise Sans + Inter #20, Feather + Duolingo Sans #10, Farro + Inter #1, Platform + Figtree #31; ayrıca #5, #7, #9, #16).
3. **Açık lisansta ortak payda Inter; eğitim liderlerinde modern geometrik Google fontları; Türk rakiplerde eski yaygın fontlar.** Inter: IDP gövde (#1), Wise gövde (#20), Notion'ın NotionInter'i Inter'in kendisi (#22), Preply'nin varsayılan `*` kuralındaki PreplyInter (#31; dosyanın `name` tablosu "© 2020 The Inter Project Authors"). Eğitim liderleri: Plus Jakarta Sans (#6), Outfit (#4), Farro (#1), Figtree (#31, Türkçe). Türk rakipler: Source Sans Pro (#12), Montserrat (#13), Poppins (#14), Open Sans (#15, #16). **Çıkarım:** Daha yeni kuşak bir aile seçmek (dosya telif yılları: Figtree 2022, Outfit 2021, Plus Jakarta Sans 2020) Türk rakiplerden görsel olarak ayrışmanın düşük maliyetli bir yolu.
4. **Gövdede çift katlı "a" ve yüksek x-yüksekliği; tek katlı "a" yalnız display'de.** Ölçülen x/em değerleri: Cereal 0,518, Söhne 0,523, SF Pro Text 0,526, Circular 0,477, Spotify Mix 0,495, Platform 0,535, Duolingo Sans 0,475, NotionInter 0,545. Render'da bu sekiz fontun ve IDP'nin başlık fontu Farro'nun (#1, x/em 0,600) hepsinde "a" çift katlı; tek katlı "a" yalnız Duolingo'nun başlık fontu Feather'da (#10) var. **Çıkarım (dokuz font, genelleme sınırlı):** Logodaki tek katlı "a"yı başlıklarda yakalayıp gövdede okunaklı çift katlı "a" ile kalmak kazananların düzenine uyuyor.
5. **Türkçe ve performans için dil bazlı dosya bölme.** Wise, `:lang(tr)` için Wise Sans'ı açıkça listeliyor ama az, ru, uk gibi dillerde Inter'e düşüyor (#20). Preply'nin özel fontu yalnız temel Latin'i kapsadığı için Türkçede `*:lang(tr)` ile Figtree'ye geçiyor (#31). EF (#2-3), Notion (`-i18n` dosyası `U+100-17F`, #22) ve Airbnb (#17) fontu `unicode-range` ile bölüyor; değişken font yaygın (Cereal VF, Söhne var wght 1-1000, EF Circular VF, Spotify Mix Title wdth/wght/opsz, Outfit 100-900, mevcut sitede DM Sans Variable). **Çıkarım:** Seçilecek fontun latin-ext kapsaması ve `lang="tr"` altında `locl` davranışı mutlaka test edilmeli; aşağıdaki kısa listede bu yapıldı.

## 3. Kısa liste: 5 seçenek

Ortak testler (hepsi için yapıldı): Google Fonts css2 API'ye `text=çğıİöşüÇĞÖŞÜ` ile istek atılıp dönen alt küme fontunda 12 karakterin glif karşılığı kontrol edildi; normal css2 yanıtında `latin-ext` alt kümesi arandı; `hb-shape --language=tr` ile `fi`, `fl`, `ı`, `İ` şekillendirildi; boyutlar Fontsource değişken dosyalarından (`@fontsource-variable/*`, Google ile aynı alt kümeler) ölçüldü. "TR alt küme" değeri, benim `pyftsubset` ile ürettiğim tek dosyalık Türkçe odaklı alt kümedir (Temel Latin, Latin-1, Latin Ext-A, noktalama, €, ₺). KB = 1024 bayt.

| Seçenek | Başlık | Gövde | Türkçe 12 glif | `fi` (TR) | ₺ | Değişken | latin + latin-ext | Lisans |
|---|---|---|---|---|---|---|---|---|
| A | Figtree (`ss01`) | Figtree | 12/12 | ligatür yok, `i.loclTRK` | yok | wght 300-900 | ~29,7 KB | OFL 1.1 |
| B | Inter (`cv11`, opsz 32) | Inter | 12/12 | ligatür yok | var | wght 100-900, opsz 14-32 | ~130,2 KB | OFL 1.1 |
| C | Jost | Inter | 12/12 + 12/12 | ikisinde de ligatür yok | Jost'ta yok, Inter'de var | Jost wght 100-900 | ~42,7 + ~130,2 KB | OFL 1.1 |
| D | Plus Jakarta Sans | Plus Jakarta Sans | 12/12 | `locl` ligatürü bozuyor (doğru) | var | wght 200-800 | ~47,9 KB | OFL 1.1 |
| E | Outfit | Outfit | 12/12 | **ligatür Türkçede de oluşuyor, i'nin noktası ayrı görünmüyor** | yok | wght 100-900 | ~46,0 KB | OFL 1.1 |

### A. Figtree (tek aile; başlıkta `ss01`)

- **Neden kazananlara uyuyor:** Preply, Türkçe sayfalarda kendi fontunu bırakıp gövdeyi bilinçli olarak Figtree'ye geçiriyor (#31; özel fontu Türkçe karakterleri kapsamıyor). Yani Türkçe için seçilmiş, sahada kullanılan bir font. Geometrik ve sıcak çizgisi eğitim liderleriyle aynı yönde (#4, #6); tek aile düzeni (desen 2). x/em 0,500, kazananların aralığında.
- **En yakın özel font:** yok (atıf yapılabilir bir karşılaştırma bulamadım).
- **Türkçe:** 12/12 glif, `latin-ext` alt kümesi var. `fi` ligatürü hiç yok; `lang=tr` ile `i → i.loclTRK` uygulanıyor. ₺ glifi yok: yazı yığınına ₺ içeren bir yedek font eklenmeli ya da "TL" yazılmalı.
- **Değişken / ağırlık:** wght 300-900. `ss01` tek katlı "a" veriyor (render ile doğrulandı); yalnız başlıklarda açılırsa logoya yaklaşır.
- **Lisans:** SIL OFL 1.1 (Reserved Font Name yok), self-host serbest.
- **Boyut:** latin 19,7 KB + latin-ext 10,0 KB = ~29,7 KB (tüm ağırlıklar). TR alt küme ~22,5 KB. Adaylar içinde en hafifi.

### B. Inter (tek aile; başlıkta `cv11` ve opsz 32)

- **Neden kazananlara uyuyor:** Açık lisanslı fontlar içinde kazananlarda en sık doğrulanan: IDP (#1), Wise (#20), Notion (#22, h1 dahil tek aile), Preply varsayılan kural (#31, PreplyInter). Bunların ikisi Türkçe sayfada: IDP Türkiye ("Yurt dışı eğitim maceranızı başlatın", `lang="tr"`) ve Wise Türkiye (`lang="tr-TR"`) gövdede Inter kullanıyor; IDP doğrudan rakip bir yurtdışı eğitim danışmanlığı. x/em 0,546 (ölçülenlerin en yükseği, NotionInter'in 0,545 değeriyle neredeyse aynı).
- **En yakın özel font:** NotionInter. Notion'ın fontu Inter'in yeniden adlandırılmış hâli (dosyanın `name` tablosu: aile "Inter", "© The Inter Project Authors"). Başka atıf yapılabilir benzerlik: yok.
- **Türkçe:** 12/12 glif, `locl` özelliği var, `fi` ligatürü varsayılan olarak oluşmuyor, ₺ var. Adaylar içinde en eksiksiz Türkçe destek.
- **Değişken / ağırlık:** wght 100-900 ve opsz 14-32 (başlıkta Display optik boyutu). `cv11` tek katlı "a" veriyor (render ile doğrulandı).
- **Lisans:** SIL OFL 1.1.
- **Boyut:** latin 47,1 KB + latin-ext 83,1 KB = ~130,2 KB. opsz sabitlenip TR alt küme hazırlanırsa ~69,8 KB (ölçtüm). En ağır seçenek. **Çıkarım:** Tek başına kullanıldığında "SaaS / fintech" havası verir, marka karakteri renk ve logodan gelmeli.

### C. Jost (başlık) + Inter (gövde)

- **Neden kazananlara uyuyor:** Wise (#20: Wise Sans + Inter), Duolingo (#10: Feather + Duolingo Sans) ve IDP (#1: Farro + Inter) düzeni: karakterli başlık + Inter iş atı. Jost'un tek katlı "a"sı (render) logoyla en güçlü akrabalığı kuruyor.
- **En yakın özel font:** **Futura.** Kaynak: Luc Devroye'nin tipografi arşivi (luc.devroye.org/fonts-91889.html): "Renner (2017). A revival, from scratch, of Paul Renner's Futura." ve "due to a trademark dispute Renner became Jost in August 2018." Gövde için: NotionInter (B'deki gibi).
- **Türkçe:** Jost 12/12 glif, `fi` ligatürü oluşturmuyor (`locl` yok ama gerekmiyor). ₺ Jost'ta yok; yığın `Jost, Inter, sans-serif` olursa ₺ Inter'den gelir. Inter: B'deki gibi.
- **Değişken / ağırlık:** Jost wght 100-900; Inter wght 100-900 + opsz.
- **Lisans:** ikisi de SIL OFL 1.1.
- **Boyut:** ~42,7 KB + ~130,2 KB = ~173 KB; TR alt kümelerle ~34,5 + ~69,8 = ~104 KB.
- **Risk (çıkarım):** Jost, reddedilen B mock'undaki League Spartan ile aynı Futura soyundan; yan yana kalın render'da biçimler çok yakın görünüyor. x/em 0,460 (düşük), yalnız başlıkta kullanılmalı.

### D. Plus Jakarta Sans (tek aile)

- **Neden kazananlara uyuyor:** Studyportals tüm metinde kullanıyor (#6); doğrudan yurtdışı eğitim lideri. x/em 0,536 (yüksek), tek aile düzeni.
- **En yakın özel font:** Tasarımcının resmi açıklaması (google/fonts `ofl/plusjakartasans/DESCRIPTION.en_us.html`): "Taking inspiration in Neuzeit Grotesk, Futura, and 1930s grotesque sans serifs". Yani Neuzeit Grotesk ve Futura esin kaynağı olarak beyan edilmiş.
- **Türkçe:** 12/12 glif. İngilizcede `fi` ligatürü oluşuyor, `lang=tr` altında `locl` bunu bozup `f + i.loclTRK` kullanıyor (doğru davranış). ₺ var.
- **Değişken / ağırlık:** wght 200-800. "a" çift katlı; `ss01` tek katlı "a" veriyor ama u, n, r gibi başka harfleri de değiştiriyor (render), bu yüzden önermiyorum.
- **Lisans:** SIL OFL 1.1.
- **Boyut:** latin 26,7 KB + latin-ext 21,2 KB = ~47,9 KB; TR alt küme ~37,1 KB.

### E. Outfit (tek aile; logoya en yakın tek aile)

- **Neden kazananlara uyuyor:** AECC tüm metinde kullanıyor (#4); varsayılan "a"sı tek katlı ve geometrik (render), bu yüzden tek aile seçenekleri içinde logoya en yakını.
- **En yakın özel font:** yok (Google açıklaması yalnız "outfit.io'nun kurumsal fontu" diyor).
- **Türkçe:** 12/12 glif var, **ancak Türkçe `locl` yok**: `fi` ligatürü `lang=tr` altında da oluşuyor ve i'nin noktası f'nin ucuna gömülüyor (render: "fiyat" kelimesi "fıyat" gibi okunabiliyor). Ligatür kapatılmalı: HarfBuzz'da `liga` kapatılınca noktanın geri geldiği render ile doğrulandı; CSS karşılığı `font-variant-ligatures: no-common-ligatures` (tarayıcıda test edilmedi). ₺ yok.
- **Değişken / ağırlık:** wght 100-900. x/em 0,460 (düşük). **Çıkarım:** uzun Türkçe gövde metninde Inter ve Plus Jakarta Sans'tan daha az rahat okunur.
- **Lisans:** SIL OFL 1.1.
- **Boyut:** latin 31,5 KB + latin-ext 14,5 KB = ~46,0 KB; TR alt küme ~38,0 KB.

### Değerlendirilip listeye alınmayanlar

- **Satoshi (Fontshare):** Türkçe 12/12, `locl` doğru, wght 300-900, `ss01` tek katlı "a", tek woff2 ~41,6 KB. Ancak ITF Free Font License v2.0 (17 Ağustos 2026, indirilen paketteki `FFL.txt`) ticari kullanıma ve self-host'a izin verirken **alt küme oluşturmayı ve format dönüştürmeyi yasaklıyor**, dosyanın ajans veya yükleniciye verilmesini ve herkese açık depoda paylaşılmasını da yasaklıyor. Kazanan sitelerde görülmedi.
- **General Sans, Switzer (Fontshare):** `locl` özelliği var ama Türkçede `fi` ligatürünü engellemiyor (`lang=tr` altında da ligatür oluşuyor).
- **Kumbh Sans:** Türkçede `fi` ligatürü i'nin noktasını siliyor (render).
- **Urbanist, Lexend, Mona Sans:** tek katlı "a" ve Türkçe uygun, ama kazanan sitelerde görülmedi.
- **Geist, Manrope:** Türkçe `locl` doğru, "a" çift katlı, kazanan sitelerde görülmedi. **DM Sans** zaten mevcut sitede (#30).

## 4. Öneri

1. **Figtree (tek aile, başlıkta `ss01`)**: Preply'nin Türkçe sayfalarda özellikle seçtiği gövde fontu; Türkçe `locl` doğru, ~30 KB ile en hafif, `ss01` ile logodaki tek katlı "a" başlıklara taşınıyor.
2. **Inter (tek aile, başlıkta `cv11` + opsz 32)**: IDP Türkiye ve Wise Türkiye'nin gövde fontu, Notion ve Preply'nin de temeli; Türkçe desteği (`locl`, ₺) adaylar içinde en eksiksiz; bedeli ~70-130 KB dosya boyutu.

**Uygulama notları (hangi seçenek seçilirse):**

- `<html lang="tr">` şart: `locl` (Türkçe i) ancak dil etiketiyle devreye giriyor (HarfBuzz testinde `--language=en` ile `locl` uygulanmadı, `--language=tr` ile uygulandı).
- Fontsource değişken paketi (`@fontsource-variable/figtree` ya da `@fontsource-variable/inter`) ile self-host; mevcut site de bu yöntemi kullanıyor (#30).
- Türkçe sayfada `latin` ve `latin-ext` dosyalarının ikisi de iner (ğ, İ, ş latin-ext aralığında). Tek dosyalık TR alt kümesi OFL kapsamında serbest ve istekleri azaltır.
- ₺ kullanılacaksa (Figtree, Jost, Outfit) yığına ₺ içeren bir yedek font eklenmeli.
