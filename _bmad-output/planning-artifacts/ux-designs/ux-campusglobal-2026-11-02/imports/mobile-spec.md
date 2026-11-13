# Mobil desen spesifikasyonu

Referans: avrupagoc.com (kısaltma R1) ve universite.avrupagoc.com (R2). Hedef: Campus Global yön A, B, C, D (`mockups/site/{a-net-rota,b-kup,c-hikaye,d-rehber}/`).
Hazırlayan: Sally (UX), 2026-11-03. Kod değişikliği YOK; yalnız bu belge.

## Yöntem ve sınırlar (önce bunu oku)

- Kendi sekmemde, `_review.html?f=<url>&w=390` çerçevesiyle baktım (R1 ve R2 çerçeveye girdi, `X-Frame-Options` yok). 360px'te R1 ve R2'nin ilk ekranına da baktım: yatay taşma yok, düzen 390'daki gibi sıkışıyor; R2'de yalnız `max-width:389px` kuralları var (aşağıda).
- R1 ve R2 çapraz kaynaklı olduğu için DOM'unu canlı ölçemedim. Referans değerleri 3 kaynaktan geliyor: (a) sitelerin CSS kaynağı (`curl`: R1 `app-shell.html` ve `ag-boot.js`; R2 `assets/css/ag-v16.css`, `ag-v17.css`, `ag-v16-mobile.css`), (b) 390px ekran görüntüleri, (c) `16-site-tasarim/V7-RAPOR.md` (R1'in V7 kaynağı). Ekran görüntüsünden okunan değerler `~` ile işaretli.
- Bizim A, B, C, D sayfalarını aynı çerçevenin içinden (aynı origin) `getComputedStyle` ile ölçtüm (390px). Çerçeve yüksekliği yalnız ~597px olduğu için kısa ekran etkisi var (aşağıdaki uyarı).
- UYARI (R1, yükseklik tabanlı kurallar): R1 hero'su `max-height:700/660/620px` kurallarıyla küçülüyor (rozet, bayraklar, hero butonları, `26px` H1 gizlenip kısalıyor). Benim kısa çerçevemde bu kurallar çalıştı; gerçek 390x844 telefonda H1 `7.8vw = 30.4px`, rozet görünür. Aşağıdaki R1 hero değerleri 844 yükseklik içindir (CSS'ten); ekran görüntüsündeki 26px H1 kısa çerçeve artefaktıdır.
- Çalıştırmadığım şeyler: R1'in hikâye oynatıcısı ve video sonu kartı (değerler CSS'ten), R2'nin menü sheet'inin açık hali (CSS'ten), formların gönderimi, dokunma ile kaydırma hissi (fare tekerleğiyle gezdim). Bunlar "CSS'te böyle yazıyor" düzeyinde, canlı doğrulanmadı.
- Çıkarım ile kaynağı ayırdım: "(çıkarım)" etiketi benim yorumumdur.
- Önemli çelişki: R1 ve R2'nin hero'ları koyu lacivert (foto + örtü). B ve D için kullanıcı "dark olması iç açıcı değil" dedi; bu nedenle referanstan YAPIYI alıyoruz (sıra, ölçü, davranış), koyu zemini almıyoruz (Bölüm 4).

---

## 0. Her yön, her sayfa: zorunlu açık tema kilidi (madde 0)

Sorun: hiçbir yerde `prefers-color-scheme` CSS'i yok (doğruladım: `site/` altında `color-scheme` yalnız hub `index.html` ve `404.html`'de var; dört yönün hiçbir sayfasında yok). Sistem koyu modundaki telefonlarda tarayıcı otomatik koyulaştırma uyguluyor ve C koyulaşıyor. R1 aynı kilidi kullanıyor (`:root{color-scheme:only light}`, doğruladım).

Yapılacak (her sayfa, üretici üzerinden; `site/` çıktısını elle düzenlemeyin):

1. `<head>` içine, viewport meta'dan hemen sonra: `<meta name="color-scheme" content="only light">`
2. Ana CSS'te: `:root { color-scheme: only light; }` (mevcut `:root` bloğuna satır olarak eklemek yeterli; yoksa yeni `:root{}`).

Hangi dosyaya (üretici, `.working/` altında):

| Yön | Ana sayfa kaynağı | İç sayfa/404 `head` | CSS kilidi |
|---|---|---|---|
| A | `gen-a/index.orig.html` satır 5 (patch_home.py bunu okuyup `a-net-rota/index.html` yazar) | `gen-a/lib.py` satır 676 | `gen-a/lib.py` içindeki inline `<style>` ve `index.orig.html` inline `<style>` |
| B | `gen-b/index.orig.html` satır 5 (fix_home.py okur), `:root` satır 37 | `gen-b/build.py` satır 302 (`head()`) | `gen-b/index.orig.html:37` `:root`, `gen-b/inner.css` (inner sayfalar) |
| C | `gen-c/home.orig.html` satır 5 | `gen-c/lib.py` satır 845 | `gen-c/extra/cg-extra.css` satır 9 `:root` (tüm C sayfalarında yüklenen ekleme dosyası) |
| D | `gen-d/home.py` (head'i `lib.head()` üretir) | `gen-d/lib.py` satır 42 (`head()`) | `gen-d/site.css` satır 8 `:root` |

Doğrulama (uygulayan yapsın): dört yönün ana sayfası + her ailenin 1 iç sayfası + 404 için `grep -c 'only light'` (HTML ve CSS) ve Chrome DevTools "Emulate prefers-color-scheme: dark" ile C ana sayfasında zeminin beyaz kaldığını gör. Ben koşturmadım.

---

## 1. Referans sitelerin mobil desenleri

### 1.A R1: avrupagoc.com (Poppins, lacivert `#0B2A5E`, mavi `#1557D6`, sarı `#FFC107`)

Genel kural: mobil `max-width:719px`; `isMobile = innerWidth < 720` (JS ile alt çubuk ve boşluk ayırıcı da bu eşikte).

**Token ve ölçek**

| Öğe | Değer |
|---|---|
| Yatay kenar boşluğu | Hero 16px; içerik bölümleri 24px (başlık x=24, kart genişliği ~342) |
| Bölüm dikey boşluğu | Yeni (v7/vp7/svc7) bölümlerde `44px`; hizmetler `44px 0 48px`. Eski satır içi stilli bölümlerde (`#programlar` vb.) `72px` kalmış (rail altında ~86px boşluk gözlemledim): R1 de tek tip değil |
| Bölüm zemin ritmi | Beyaz, `#F4F6FA` (`main section:has(.uni7)`), `#F5F8FD`, krem `#FFF9EA` (plan bölümü), lacivert CTA kartı; arka arkaya aynı zemin yok |
| H1 | `clamp(28px,7.8vw,36px)` = 30.4px (390), ağırlık 600, `line-height:1.05`, `letter-spacing:-0.03em`, `text-wrap:balance`, 3 satır |
| H2 | `clamp(26px,3vw,34px)` = 26px, 700, `line-height:1.2`, renk `#0B2A5E`; alt satır 16px/1.6 `#5A6475`, `margin-top:10px` |
| Eyebrow | 12.5px, 700, `letter-spacing:.14em`, büyük harf, mavi |
| Gövde | Poppins 16px; kart açıklaması 15px; küçük etiket 11-12.5px |
| Köşe yarıçapı | Düğme 8px (CTA), kart 14-18px, çip 999px, sheet üst köşe 20px |

**Header**
- `position:sticky; top:0; z-index:60`, yükseklik `76px`, `padding:0 24px`, beyaz, alt çizgi `1px #E3E7EE`.
- Logo `height:58px` (kutusu ~139px genişlik görünüyor). Sağda iki ikon düğmesi `44x44`, `radius:8`, `gap:8`: Ara (beyaz, 1px `#E3E7EE`), Menü (dolu lacivert, beyaz ikon).
- Mobilde üst bilgi şeridi (38px lacivert) hiç çizilmiyor (`notMobile` koşulu). Telefon numarası metin olarak header'da yok; Ara ikonu, alt çubuk ve menüde var.
- Menü: sağdan çekmece (genişlik ~360px, solda ~30px karartma), açıkken `body{overflow:hidden}`. İçerik sırası: (1) birincil CTA `52px`, `radius:12`, 16px/700 mavi; (2) 3 hızlı karo (Ara, WhatsApp, Program Bul) `64px` yükseklik, `radius:12`, 13px/600, ikon 22px, `gap:8`; (3) "Veliler için" sarı kart; (4) akordeon satırları (`details`): `min-height:56px`, `radius:14`, 16px/600, solda 34px ikon çipi (`radius:10`, `#EEF3FB`), sağda sayı rozeti (12.5px pill) ve dönen ok; açılınca 2 kolonlu liste, öğe `min-height:46px`, 14px/500, `gap:6`; (5) dil seçici. Çekmece `padding:14px 16px 24px`, `gap:10`.

**Hero (844 yükseklikte, formsuz)**
- `.ag-fold{min-height:calc(100svh - 145px)}`: 145 = header 76 + alt çubuk 69 (bu toplam benim çıkarımım; kaynakta yalnız 145 yazıyor). Hero + 3 rakam karosu, header ile alt çubuk arasındaki alanı tam doldurur. Yani ilk ekran = hero, kaydırma ipucu yok.
- Sıra: rozet çipi (11.5px, `padding:6px 11px 6px 8px`, ince beyaz çerçeve) > H1 > "Öğrencilerimiz anlatıyor / Dokun, izle" > 5 hikâye balonu > puan satırı > (boşluk) > 3 rakam karosu.
- Gizlenenler (mobil): `.v5-lead` (açıklama), bayraklar, hero butonları (`.v5-ctas`). Yani hero'da hiç buton yok: tek CTA sürekli görünen alt çubuk.
- `.v7-bubbles{margin-top:22px}`.
- Rakam karoları: `grid 3 sütun`, `gap:8px`, `padding:0 16px 12px`; karo `min-height:62px`, `padding:9px 6px 10px`, `radius:14`, rakam 19px/800 `line-height:1.05`, etiket 11px/600, ortalı. Koyu hero'da `rgba(255,255,255,.1)` + 1px `rgba(255,255,255,.28)` + `blur(6px)`.
- Puan satırı: `4,9` 15px/800, yıldız 13px `#F5A400`, "Google'da 100 değerlendirme" 12.5px altı çizili; `margin-top:14px`.

**Hikâye balonları (hero'daki video girişi)**
- Başlık satırı: "Öğrencilerimiz anlatıyor" 16px/700 + "Dokun, izle" 13px/600 (`gap:8`).
- Satır: `grid 5 sütun`, `gap:6px`, `margin-top:12px`. Halka `min(68px,100%)` (390'da ~67, 360'ta ~61), `padding:3px`, konik gradyan (`#FFC107,#F08A24,#E5484D,#1557D6`) 4 sn doğrusal döner (`@property --v7a`), iç foto `border:3px`. Etiket 11px/700, tek satır, `ellipsis`, `gap:7px`. `prefers-reduced-motion`: dönme yok.
- Dokununca tam ekran oynatıcı (`.v7-viewer`, `inset:0`, siyah, 9:16 çerçeve `max-width:calc(100svh*9/16)`): üstte kapat `44px` yuvarlak, altta `[ses 48px pill][durdur 48px][sarı "Ücretsiz planını al" 48px pill, flex:1]`, alt boşluk `max(12px, safe-area)+4px`. Video sonu kartı: koyu degrade örtü, 28px/700 başlık, sarı 50px CTA.

**Alt çubuk ve WhatsApp (sabit eylem)**
- `position:fixed; left/right/bottom:0; z-index:75`, beyaz, üst çizgi `1px #E3E7EE`, `padding:10px 12px`, `gap:10px`, gölge `0 -6px 20px rgba(11,42,94,.08)`. Toplam yükseklik 69px.
- Birincil: `flex:1; height:48px; radius:8; #1557D6; 15px/600` ("Ücretsiz Ön Görüşme"). İkincil: "Ara" `48px`, `padding:0 16px`, 1px `#C9D3E3`, ikon 20px.
- WhatsApp FAB `58x58`, `right:20px; bottom:84px` (çubuğun üstünde, çakışmıyor), yüzeye `opacity .25s` ile girer/çıkar.
- Sayfa sonu: footer'ın altına `height:72px` ayırıcı (son içerik çubuğun altında kalmasın).

**Plan formu ve bulucu**
- Hero'dan çıkarılmış; programlardan sonra tek kart: "Sana uygun programı bul" kartı (beyaz, `radius:18`, `padding:16-20`): etiket 13px/600, `select` yüksekliği `~47px` (kısa ekranda 42), CTA `48px`/`radius:8`/mavi, altında "Emin değilim, bana yardım et" metin bağlantısı 15px/600.
- Plan sheet (alttan): `radius:20px 20px 0 0`, `padding:16px 14px 22px`, `max-height:92svh`, giriş `.28s cubic-bezier(.2,.7,.2,1)`, karartma `rgba(7,26,61,.55)`. Alternatif "pop" (ortalı, `width:calc(100% - 24px)`, `radius:20`). Kapat düğmesi 40-44px. Form kartı başlığı 21px/600, öğrenci/veli sekmesi ~38px pill, 3 adım göstergesi 26px daire, seçenekler 3x2 çip (40px yükseklik, 13px).

**Kart ve liste desenleri**
- Yatay raylar (programlar, rehberler, araçlar, hikâyeler, webinar): `display:flex; overflow-x:auto; scroll-snap-type:x mandatory; gap:12px; margin-inline:calc(50% - 50vw); padding:4px calc(50vw - 50%) 14px; scrollbar-width:none`. Kart `flex:0 0 min(78vw,320px)` (390'da 304px; sonraki karttan ~50px görünür); webinar `min(74vw,290px)`; `scroll-snap-align:start; scroll-margin-inline:24px`.
- Program kartı: üstte 8:5 illüstrasyon (~190px), gövde `padding:20`, başlık ~18px/700, açıklama 15px, etiket çipi, "Detayları Gör →" 15px/600.
- Hizmetler: `2x2` ızgara, `gap:10`, karo `padding:16px 12px`, ikon 26px, başlık 14.5px/600, açıklama 12.5px/1.45.
- Ülkeler: harita `height:240px`; "ÜLKE SEÇ" etiketi; çip rayı `flex-wrap:nowrap; overflow-x:auto` (çip ~38px yükseklik, bayraklı); altında seçili ülke kartı: `padding:18`, 2x2 bilgi karosu `gap:8`, `padding:10px 12px`, iki düğme yan yana `height:46px; font 14px; nowrap`.
- Üniversite logoları: otomatik kayan şerit (`55s linear infinite`, `:active` ile durur, kenarlarda `8%` solma maskesi), logo kutusu `118x62`, `gap:10`.
- Video kartı (süreç): 16:9, `radius:20`, 76px beyaz oynat düğmesi, altında iki düğme.
- SSS: tam genişlik kartlar, soru 16px/600, `padding:20`, ok.
- Footer (`.f7`): `padding:40px 16px 20px`; gruplar `details` akordeonu (`min-height:52px` başlık, üst çizgi `1px rgba(255,255,255,.1)`), açılınca 2 kolonlu liste (`gap:12px 16px`), şubeler 2 kolon (≤379px tek kolon), iletişim kolonu en altta.
- Final CTA: lacivert yuvarlak kart, 28px/700 başlık, madde ikonları sarı, sarı CTA.

**Dokunma hedefleri**: header düğmeleri 44; alt çubuk 48; menü satırı 56; çipler ~38-40; metin bağlantıları 15px (satır yüksekliği ~24, 44'ün altında: R1 burada kusurlu).

### 1.B R2: universite.avrupagoc.com (Inter, `--deep #0A3350`, `--navy #0F568A`, `--signal #F2C230`)

Mobil kuralların tamamı `@media (max-width:767px)` içinde; ayrı dosya `ag-v16-mobile.css` ("masaüstü bu dosyadan etkilenmez", dosya silinse masaüstü aynı kalır). Bu, bizim "yalnız mobil, masaüstüne dokunma" kuralımızla birebir aynı mimari.

**Token (mobil)**: `--band-y:40px` (`.band` dikey boşluk, `--tight:30px`), `--gut:18px`, `--mobile-card-gap:14px`, `--mobile-header-h:68px` (ölçülen ~66), `--mobile-cta-h:54px`. `scroll-padding-top = header+12px`; bölümler `scroll-margin-top` ile header altında kalmıyor.

**Tipografi**: gövde 15.5px; `h2.title: clamp(29px,8vw,34px)/1.1 balance`; lead 15.5px/1.62, `margin-top:11px`; "başlık sonrası içerik" `margin-top:22px`; hero H1 `clamp(30px,9vw,36px)/.98` (≤389px: 34px); hero açıklama 14.5px/1.42; CTA üst boşluğu 26px; küçük etiket (chip) 10.5px.

**Header (tek kapsül)**: iki şerit tek kapsülde birleşti. `.topbar{inset:8px 0 auto}`; kapsül `padding:5px 6px 5px 12px`, `gap:8`; logo `height:42px` (≤389: 40px); sağda tek "☰ Bölümler" hap düğmesi (`min-height:36px`, `padding:8px 12px`, 12.5px/700, açık mavi zemin); kaydırınca (120px'ten sonra) logo yerine aktif bölüm adı (12.5px/800) gelir; kapsülün altında `3px` ilerleme çizgisi (`left/right:14px; bottom:-5px`, gradyan lacivert > sinyal). Toplam ~66px. Ayrı hamburger yok (`.burger{display:none}`).
- Menü: alttan sheet, `radius:32px 32px 0 0`, `padding:10px 16px 18px+safe-area`, `max-height:86svh`, tutma çubuğu `42x4`, başlık 18px/700, kapat `42px` yuvarlak, liste satırı `min-height:52px` 15.5px/600, aktif satırda 6px sinyal noktası ve sağda "3/8" sayacı, altında tam genişlik CTA (`margin-top:16`). Karartma `rgba(10,51,80,.5)` + `blur(3px)`.

**Hero**: `padding-block: header+14px 20px`; eyebrow `margin-bottom:8`; video kartı `aspect-ratio:4/5; max-height:68svh; border:5px beyaz` (kare varyant `max-height:220px`), `object-position:50% 22%` (yüz üstte kalsın); süs kemeri mobilde kaldırıldı; dil merdiveni tek satır bağlantıya indi (14px/700, altı çizgili, `min-height:44`); kanıt `2 sütun, gap:8, padding:10px 11px, 12px/1.35`; tek büyük CTA (tam genişlik) + altı çizili metin bağlantısı (`min-height:46`); 3 olgu çipi 2+1 (üçüncü ortada).

**CTA sistemi**: büyük CTA yalnız hero, güven ve final bölümlerinde; diğer bölüm CTA'ları "küçük metin bağlantısı"na iner (`min-height:44`, 14px/700, altı çizili, `data-m-cta="kucuk"`).

**Sabit CTA**: `.sticky-cta{left:12px; right:72px; bottom:calc(10px+safe-area); height:54px}` (hap), yanında WhatsApp `46px` yuvarlak (`right:14; bottom:14`), yan yana, üst üste değil. Gizlenme (`data-layer`): hero geçilmeden önce, video görüşte/oynarken, bölümün kendi CTA'sı görüşte, final/footer görüşte, modal/sheet/menü açıkken. Footer'a `padding-bottom: 54+16+safe-area`.

**Carousel (genel `.m-car`)**: JS masaüstü ızgarasına sınıf ekler. `display:flex; scroll-snap-type:x mandatory; margin-inline:-18px; padding:2px 18px 6px; gap:14`, kart `flex:0 0 84vw` (≤389: 86vw), `snap center`; aktif olmayan kart `opacity:.55; transform:scale(.972)` (`.3s`); altında sayaç şeridi "1 / 3" (12.5px/800, `tabular-nums`) + `3px` ilerleme çizgisi (`--signal`).

**İlerlemeli açıklama (progressive disclosure)**: ana ilke "Overview first, details on demand": içerik silinmiyor, katmanlanıyor.
- Aşama akordeonu: başlık `min-height:56`, 17px/600, sağda `+` (açılınca 45° döner), panel `max-height` geçişi 320ms.
- Öğrenci kartı: özet + "Hikâyenin tamamını gör" (44px, açık mavi, sağda `+`).
- Üniversite kartı: 16/11 görsel, "daha fazla" 44px düğmesi.
- Süreç: 3 aşamalı segment (`.mstepper`, `min-height:46px`, 13px/800) + yalnız aktif aşama görünür; geçiş eski içerik 180ms sola, yeni 300ms sağdan.
- SSS: ilk açılışta 4 popüler soru; "Tümünü göster" 50px hap düğmesi; 16 sorunun hepsi DOM'da ve şemada kalıyor; kategori çipleri tek satır yatay kaydırma.
- Kanıt kartı: 2 tane görünür, diğerleri akordeon "Avrupa Göç nasıl çalışıyor?" içinde.

**Hareket**: gecikme/geçiş tokenları; `prefers-reduced-motion`'da tüm geçişler kapanır ve içerik açık görünür.

### 1.C İki sitenin ortak ilkeleri (çıkarım) ve bizde alınmayacaklar

1. İlk ekran bir "kapak" gibi tasarlanmış: ilk ekranda H1, kanıt (hikâye/rakam) ve birincil eylem var; ekstra metin gizli. (R1: ekran yüksekliğine göre sığdırma; R2: tek sıkı dikey ritim.)
2. Birincil CTA her zaman bir adım uzakta ve tek: R1 alt çubuk 48px; R2 54px hap. Hero'da ikinci buton yok; ikincil eylem metin bağlantısı.
3. Uzun ızgaralar yığılmıyor: yatay snap rayları (R1 `min(78vw,320px)`, R2 `84vw`) ya da akordeon/segment. Sonraki kartın bir parçası görünür (taşma ipucu).
4. Dikey ritim sıkı ve tek kaynaktan: bölüm 40-44px (masaüstü 72-92), başlık-lead 10-12px, lead-içerik 22px, kart arası 12-14px.
5. Dokunma hedefi: ana düğmeler 46-54px, çipler 36-40px, ancak sıkça tıklanan metin bağlantılarına `min-height:44`.
6. Hareket kısıtlı ve anlamlı: yalnız halka dönüşü, sayaç şeridi, akordeon `+` dönüşü, kart opaklığı; hepsi `prefers-reduced-motion` ile kapanıyor.
7. Her şey mobil `@media` içinde; masaüstü kuralına dokunulmuyor (R2 belgeliyor).

Bizde alınmayacaklar: koyu hero zemini (B, D; kullanıcı kararı), WhatsApp yeşili FAB (bizde 3'lü çubuk zaten var), R1'in Google puanı gibi gerçek veri rozetleri (bizde `[veri: ...]` yer tutucuları kalır), R1'in tek tip olmayan eski 72px bölümleri.

---

## 2. Bizim dört yön: 390px ölçümü (aynı çerçeve, canlı DOM)

| | A Net Rota | B Küp | C Hikâye | D Rehber |
|---|---|---|---|---|
| Sayfa yüksekliği | 11601 | 10882 | 11349 | **17606** |
| Hero yüksekliği | 947 (metin 541 + foto 327) | 1046 (padding 36/92) | 665 (rail 137 dahil) | 1007 (metin 532 + sanat 339) |
| H1 | 40px/41.6 | 41.6px/42.8 | 38px/45.6 | 34px/39.2 |
| H2 | 32px | 32px | 30px | 26.4px |
| Bölüm dikey padding | 80px | 64px | 56px (48 bazı) | 56px |
| Header | 65px | 65px | 64px | 65px |
| Alt çubuk | 73px (düğme 52, 3'lü) | 69px, koyu (52) | 72px (54) | 67px (46, 13px yazı) |
| En uzun bloklar | `#rota` 2733, `#danismanlik` 1639, `#programlar` 1672, footer 1497 | `#programlar` 2653, `#form` 1703, `#ulkeler` 1491, `#nasil-calisiyoruz` 1415 | `#nasil-calisiyoruz` 2063, `#yolunu-sec` 1691, `#ucretsiz-danismanlik` 1531, footer 1498 | `#ulkeler` 3362, `tools` 1599, `guides` 1376, `#yolculuk` 1259 |
| Yatay taşma | yok | yok | yok | yok |

(R1 ve R2'nin toplam sayfa yüksekliğini çapraz kaynak nedeniyle ölçemedim.)

Genel bulgu: dört yön de masaüstü ızgarasını mobilde tek kolona yığıyor (referansın yaptığı tersi). En büyük ölçülen israf: A `#rota` 2733px, D `#ulkeler` 3362px, B `#programlar` 2653px, C `#nasil-calisiyoruz` 2063px. Ek olarak: A bölüm padding'i referansın ~2 katı (80 vs 44).

Dokunma hedefi altında kalanlar (ölçüldü, <40px yükseklik): A: `.link-quiet` ve footer bağlantıları 26-27px, "Notu kapat" 28x18 (inceleme şeridi); B: 10 adet "Danışmanlık al" 101x34, "Programı incele" ~34; C: "Veliler için" 84x20, "WhatsApp'tan yaz" 23px, ticker durdur 32x32, "Work & Study" vb. satır içi bağlantılar 17px; D: bölüm çipleri 34-36px (Psikoloji, Dil okulu...), `link-arrow` "Etkinlikleri gör/Soruları yanıtla/Örnek evrak listesi" 26px.

---

## 3. Yön bazında sıralı değişiklik listesi

Kurallar (hepsi için): yalnız `@media (max-width: …)` içinde; masaüstü ve animasyonlar aynı kalır (animasyon yalnız ölçü/sıra değişen yerde bozulmasın diye belirtildi); içerik silinmez (gizlenmez, ya ray/akordeon olur ya sıkılaşır); işaretli yerlerde asgari markup. Kesme noktaları: A `639px` (mevcut) ve `767px`; B `639px`; C `767px` (Tailwind mobil-önce, C'nin mevcut max-width kuralı yok: yeni kurallar `cg-extra.css`'e `@media (max-width:767px)`); D `639px` (mevcut) ve `559px`. Kazanç rakamları benim tahminimdir (ölçülmüş yüksekliklerden hesap), uygulamadan sonra yeniden ölçülmeli.

Ortak rayların CSS kalıbı (tek kaynak; kenar boşluğunu yönün kendi değeriyle değiştir):

```
@media (max-width: 639px) {
  .RAIL { display:flex; grid-template-columns:none; overflow-x:auto; gap:12px;
    scroll-snap-type:x mandatory; overscroll-behavior-x:contain; scrollbar-width:none;
    margin-inline:calc(var(--g) * -1); padding:4px var(--g) 14px; }   /* --g = yönün yan boşluğu */
  .RAIL::-webkit-scrollbar { display:none }
  .RAIL > * { flex:0 0 min(78vw,320px); min-width:0; scroll-snap-align:start; scroll-margin-inline:var(--g); }
}
```
Yan boşluk: A `.shell` 20px, B `.wrap` 16px, C 20px (`px-5`), D `.wrap` 16px (`width:min(100% - 32px)`).

### 3.A Yön A, Net Rota (sakin, editoryal, açık)

0. **Açık tema kilidi** (Bölüm 0).
1. **Bölüm dikey boşluğu 80 > 48px.** Hedef: `.section` (`#programlar`, `#rota`, `#kanit`, `#danismanlik`; `.section--flush-top` üstü 0 kalır), `@media (max-width:639px){ .section{padding-block:48px} }`; ek: `.section-head + *{margin-top:22px}`, `.section-head .lead{font-size:.96875rem; line-height:1.6; margin-top:11px}`. Neden: referans 40-44px; A'nın 6 bölümünde ~64px x 2 fazla (~600px kısalma, tahmin); en ucuz ve en etkili değişiklik. A'nın "sakin" kimliği boşlukla değil tipografiyle gelir, 48px hâlâ ferah.
2. **`#rota` ledger yatay snap rayı (2733px > ~700px).** Hedef: `.ledger-steps` ray; `.ledger-steps > .step{flex:0 0 min(84vw,340px)}` (R2 oranı 84vw); her `.step` içinde 3 hücre (`.step-cell`: Ne yapıyoruz, Elinize geçen, Ne ödersiniz) alt alta kalır; `.ledger-labels` zaten gizli değilse `display:none` (mobilde etiketler her hücrenin `.cell-label`'ında var). `.route-marker` dikey çizgi yerine kartın üstünde yatay ince çizgi + nokta olsun (A'nın "rota" kimliği: çizgi kalır, yönü değişir). `.pay` hücresi arka planı `surface-mist` ile ayrışsın. Neden: bu sayfanın en uzun bloğu; "adım adım, ne ödersin" A'nın vaadi; ray, referansın program/rehber raylarıyla aynı hareket. Markup gerekmez. Uyarı: ray tek bakışta 5 adımı göstermez; çözüm: ray üstüne "1 / 5" sayacı eklemek için minimal JS gerekir (referans R2'de var); yoksa kart peek'i yeterli.
3. **Hero ilk ekrana sığdırma (947 > ~600px).** Hedef: `.hero-title` (`.title-line` span'leri korunur, animasyon aynı) `font-size:clamp(2rem,8.6vw,2.25rem); line-height:1.06` (şu an 40px); `.hero-dek{font-size:.96875rem; line-height:1.55; margin-top:12px}`; `.hero-actions{margin-top:20px}` `.btn-lg{min-height:52px; width:100%}`; `.link-quiet{display:flex; justify-content:center; min-height:44px}`; `.trust-line` tek satır 12.5px (`flex-wrap:wrap; gap:4px 14px`); `.hero-figure img{aspect-ratio:16/10; max-height:210px; object-fit:cover}`, `figcaption{font-size:.75rem}`. Neden: referans ilk ekranda H1 + kanıt + eylem; A'da CTA, inceleme şeridiyle birlikte ilk ekranın altında. Foto kalır, yalnız yükseklik düşer.
4. **`#ulkeler` iki kolon.** Hedef: `.dest-grid{grid-template-columns:1fr 1fr; column-gap:20px}` (A'nın çizgili liste kimliği kalır: `.dest-grid a{padding:14px 0}` aynı), `.dest-name{font-size:1.125rem}`, `.dest-tags{font-size:.75rem}`; 15 ülke 1281px > ~700px (tahmin). Neden: referans ülkeleri ray/çip yapıyor; JS'siz en yakın karşılık iki kolon. Bayrak 28px.
5. **`#kanit` video yuvaları ve rakamlar.** Hedef: `.story-videos` içindeki 2 `.video-slot` yatay ray (`flex:0 0 84vw`, 16:9, `scroll-snap-align:center`); `.figures` 2x2 kalır ama `.figures > *` `padding:14px; min-height:0` (şu an 153px karo), rakam 1.75rem. Neden: R2 `.vidrow` 84vw; video yuvaları şu an dikey yığılıp ekranı dolduruyor.
6. **Menü çekmecesi: CTA yukarı, alt çubuk çakışmasını kaldır.** Hedef: `.main-nav` mobil çekmece; çekmece açıkken `#mobile-bar` gizlensin (`body.menu-open #mobile-bar{transform:translateY(115%)}`, JS zaten menü durumunu işaretliyorsa; değilse tek satır sınıf); çekmece içine birincil CTA ("Ücretsiz danışmanlık") üstte `52px`, `radius`'u A'nın düğme yarıçapı, altında Ara/WhatsApp 64px karolar (R1 çekmece sırası). Gerekirse minimal markup: çekmeceye 1 `<a class="btn btn-primary">` ve 2 karo bağlantısı (alt çubuktaki aynı `tel:` ve WhatsApp). Neden: bugün çekmece 15 satırlık düz liste, altına alt çubuk biniyor (ekran görüntüsünde görüldü); referansta çekmece kendi CTA'sını taşıyor ve alt çubuk menü açıkken gizleniyor.
7. **Footer sıkılaştırma (1497px).** Hedef: `.site-footer{padding:40px 0 24px}`; `.footer-grid{gap:22px 16px}`; `.footer-col ul` 2 kolon (`columns:2`), `.footer-col a{display:block; min-height:44px; padding:10px 0}`; ofis listesi tek kolon kalır. İsteğe bağlı (asgari markup): R1'deki gibi `details` akordeon (`min-height:52px` başlık, üst çizgi). Neden: R1/R2 footer'ı akordeon yapıyor; CSS-only ile ~350px kazanılır.
8. **Dokunma hedefleri.** Hedef: `.link-quiet, .footer-col a, .contact-list a, .alt-contact a, .lane-link{min-height:44px; display:inline-flex; align-items:center}`; "Notu kapat" gibi inceleme şeridi öğeleri üretim değil, atla. Neden: ölçülen 26-27px bağlantılar; referansın da zayıf yeri, biz düzeltelim.

### 3.B Yön B, Küp (parçalar yerine oturur, bevel köşeler)

0. **Açık tema kilidi** (Bölüm 0).
1. **`#programlar` aile bazlı yatay raylar (2653 > ~900px).** Hedef: her `.family__list` ray (`flex:0 0 min(78vw,300px)`); `.family__head` (ikon + ad + "3 program") başlık olarak üstte kalır; `.families{gap:22px}` (şu an 34); `.lane__link, .lane__cta{min-height:44px; display:inline-flex; align-items:center}` (ölçülen 34px). `.families.is-filtered .lane.is-match{order:-1}` mantığı ray içinde de çalışır (flex `order`). Bevel köşe (`--bx:56px; --by:30px`) ve `.lane__dot` aynı kalır. Neden: B'nin en büyük bloğu (3 aile 650/650/852px); referansın program rayıyla birebir aynı desen.
2. **Hero ilk ekran (1046px).** Hedef: `.hero{padding-block:24px 56px}` (şu an 36/92); `.hero__title{font-size:clamp(2rem,8.6vw,2.25rem); line-height:1.05}` (şu an 41.6px, `max-width:7.6em` kalır); `.hero__lede{font-size:1rem; line-height:1.55; margin-top:12px}`; `.hero__actions{margin-top:20px; gap:8px}`, birincil `.btn{min-height:52px}`, ikincil "Hangi program bana uygun?" mobilde çerçevesiz altı çizili metin bağlantısı (R1/R2: hero'da tek büyük CTA); `.hero__visual{width:min(70%,260px)}` küp animasyonu (`.hm-piece`, `.hm-dot`) aynı, yalnız boyut. Trust satırı (ICEF + yıldız + yer tutucu) tek 12.5px satır. Neden: küp hero'nun kimliği, ama bugün küp ilk ekranın dışında ve CTA'dan sonra geliyor; referans ilk ekranda kanıt görselini (balonlar) gösteriyor.
3. **Bölüm ritmi 64 > 44px.** Hedef: `.section{padding-block:44px}`; `.section-head p{font-size:.96875rem; line-height:1.6}`; `.section-head + *{margin-top:22px}`; `.families{margin-top:22px}`. Kenar zigzagı (`.edge-top/.edge-bottom` 13px diş) Bölüm 4'te yumuşatılıyor, orada `--edge-h` düşer. Neden: referans 40-44; 64px x 7 bölüm.
4. **`#nasil-calisiyoruz` `.steps` ray (1415 > ~480px).** Hedef: `.steps{display:flex; overflow-x:auto; scroll-snap-type:x mandatory; gap:14px; margin-inline:-16px; padding-inline:16px}`, `.step{flex:0 0 min(78vw,300px); scroll-snap-align:start}`; her adımın logo parçası (`.stage` svg, 64px) ve `.step__out` çıktı çipi kartın içinde kalır; kaydırdıkça parçaların birer birer tamamlanması B'nin imzası ve ray bunu görünür kılar. Logo montaj animasyonu (`.is-new` geçişi) `IntersectionObserver` ile `.steps.is-in`'e bağlı: ray yatay olduğunda gözlemci tetiklenmeli (`.steps` konteyneri görüşe girdiğinde `.is-in` verilir, değişmez); doğrula. `.assure` ("Baştan yazılı, sonradan sürpriz yok.") raydan sonra tam genişlik kalır. Bölüm 4'teki açık zemin kararıyla birlikte uygula. Neden: 5 adım x 140-164px yığılıyor; referans süreci R2'de segment/akordeonla tek aktif adıma indiriyor.
5. **`#ulkeler` kart ölçüsü (1491px).** Hedef: `.dest{padding:14px 12px 12px}`, `.dest__name{margin-top:10px; font-size:1.0625rem}`, `.flagcube{--s:24px}`; 2 kolon kalır (12 karo, şu an 172px). Neden: 6 satır x 172px; referans ülkeleri çip + tek kart yapıyor, JS'siz karşılık sıkı 2 kolon (~120px x 6 = 720, tahmin). İsteğe bağlı: `.dests-head .seg` zaten süzgeç, kalsın.
6. **`#hikayeler` rakam ve hikâye düzeni.** Hedef: `.stats` 3 karo tek satır 3 sütun (R1 rakam karosu: `gap:8; karo min-height:62; padding:9px 6px 10px; rakam 1.1875rem/800; etiket .6875rem`); bugünkü mobil düzenini ölçmedim, ekran görüntüsünde bakmadım; `.stories` (`.story` oynat düğmeleri) ray (`flex:0 0 min(78vw,300px)`). `.quote` kartları da ray. Neden: R1 "3 eşit kutu, rakam önce" deseni; B'nin 3 `.stat`'ı tam bunun için var.
7. **Footer ve form.** Hedef: `.site-footer{padding:40px 0 24px}`; `.footer-grid{gap:20px 16px}`; footer bağlantıları `min-height:44px`; `.form-card{padding:20px 16px 18px}`, `.form-card__title{font-size:1.375rem}`, alanlar `min-height:48px`, etiket 13px/600 (R1: select 47-48px). Bölüm 4 ile birlikte footer açık yüzeye geçer. Neden: footer 1228px, form 1703px; referans footer'ı akordeon yapıyor.
8. **Alt çubuk ince ayar.** `#actionBar` yapı doğru (3 öğe, 52px). Yalnız: `.action-bar__btn{font-size:.75rem}` 12px etiket kalsın, `padding-bottom` safe-area var; ek olarak `[data-loud]`/gizleme mantığı (hero CTA, form ve footer görüşteyken gizli) referans R2 ile aynı; değişiklik gerekmez, doğrulama maddesi: çekmece açıkken gizlendiğini kontrol et (A'daki sorunun aynısı, ekran görüntüsünde B'nin çekmecesinde çubuk görünüyor ve CTA tekrarlı).

### 3.C Yön C, Hikâye (açık, yumuşak, sohbet, hikâye halkaları)

0. **Açık tema kilidi** (Bölüm 0). C'nin koyulaşma şikâyetinin kaynağı bu; en yüksek öncelik.
1. **Hero ilk ekran: CTA görünür olsun (665px hero + 137px rail).** Hedef: `.soft-panel .h1{font-size:clamp(2rem,8.8vw,2.25rem); line-height:1.12}` (şu an 38px/1.2); hero `.lead{font-size:.96875rem; line-height:1.55}` (şu an 17px); CTA `btn` `min-height:52px` (zaten 48+); `.trust` tek satır 12.5px (R1 puan satırı: `Google ...` ve `ICEF ...` yan yana). `.rail-block` (hikâye halkaları) kalır: C zaten R1'in ana fikrini taşıyor; yalnız halka etiketi 11px/700 tek satır (R1). Neden: referans ilk ekranda H1 + hikâye balonları + CTA; C'de CTA ilk ekranın altında (alt çubuk bunu kurtarıyor ama hero CTA'sı kayıp).
2. **`#nasil-calisiyoruz` sohbet + mini logo + çıktı çipi** (Bölüm 5'te tam tasarım). Mobil ölçü: `.thread{padding:.5rem .75rem 1rem}`, `.bubble{font-size:.9375rem; line-height:1.45}`, `.msg{max-width:92%}`, `.chat` yarıçap 28 kalır. 2063px blok, en büyük kalem.
3. **Bölüm dikey boşluğu 56 > 44px.** Hedef (Tailwind yardımcıları `py-14` = 56px'i ezmek için öznitelik seçici): `@media (max-width:767px){ section [class~="py-14"]{padding-block:44px} .section{padding-block:44px} .cg-proof{padding-block:44px} }` (`#kanit` 48 > 44). `.soft-panel` iç boşluk aynı. Neden: referans 40-44; C'nin yumuşak panelleri arasındaki beyaz boşluk (`.cg-ticker`, `.cg-mini`) zaten az, ritim sıkılaşır. Başlık: `.h2` 30px kalsın (referans 26-34 aralığı), `.lead{font-size:.96875rem; line-height:1.6}`.
4. **`#yolunu-sec` anket seçenekleri sıkılaşsın (1691px).** Hedef: `.poll{padding:1rem}`; `.poll-list{gap:.5rem}`; `.poll-opt{min-height:60px; padding:.55rem .75rem}` (şu an 88px satır); `.poll-ico{width:38px; height:38px}`; `.poll-hint{font-size:.8125rem; line-height:1.3}`. 6 seçenek x ~16px + başlık boşluğu ≈ 150-200px kazanç (tahmin). Seçenek tek seçimli anket olduğu için raya çevrilmedi (seçilince `.poll-detail` açılıyor, ray içinde konumlanması belirsiz: çıkarım, denenmedi). Neden: referansın bulucu kartı kompakt (select 47px).
5. **`#ulkeler` süzgeç çipleri tek satır ray.** Hedef: süzgeç `div[role="group"]` (`.fchip` ebeveyni) `flex-wrap:nowrap; overflow-x:auto; margin-inline:-1.25rem; padding-inline:1.25rem; scrollbar-width:none`, `.fchip{flex:none; min-height:44px}` (şu an 42); `.dest-grid` 2 kolon kalır, `.dest{padding:.6rem .7rem}`. Neden: R1 ülke çipleri ray; C'de çipler 2 satıra sarıyor (ekran görüntüsünde gözlemlenmedi, DOM'dan: `mt-6 flex flex-wrap gap-2`).
6. **Dokunma hedefleri.** Hedef: `.cg-ticker` "Akışı durdur" 32x32 ve "Önceki/Sonraki" 36x36 düğmelerini `min-width/min-height:44px` yap (ya da `::after` ile 44px vuruş alanı); "Veliler için" (üst şerit, 84x20), "WhatsApp'tan yaz" (23px) `display:inline-flex; min-height:44px; align-items:center`; kayan ticker dairesi (carousel noktaları 22x22) görsel kalsın, vuruş alanı `padding:11px`. Neden: ölçülen 17-36px hedefler.
7. **Footer ve form kartı.** Hedef: `.site-footer` iç `grid gap-10` > `gap:1.5rem 1rem`, bağlantı satırları `min-height:44px`, `.site-footer{margin-top:1.25rem}` (yarıçap 32px üst köşe kalır); `.lead-card, .qbox` padding `1rem 1rem 1.1rem`, alan `min-height:48px` (şu an 52). Neden: footer 1498, form bölümü 1531px.
8. **Hikâye kartı rayı ince ayar (`#gidenler`, `.proof-grid`).** Hedef: `.proof-grid{grid-auto-columns:min(78vw,300px)}` (şu an %78 = 304px, zaten yakın; tutarlılık için `max` 320'yi aşma), `scroll-padding-inline` yan boşlukla eşit; `.cg-car-track` aynı. Sayaç şeridi (R2: "1 / 4" + 3px çizgi) JS gerektirir: `cg-extra.js`'te zaten karuseller var (`cg-car-ctl`), aynı olay dinleyicisine eklenebilir (isteğe bağlı). Neden: referansın sayaç şeridi "kaç tane var, neredeyim" bilgisini veriyor; C'de oklar ve durdur düğmesi var, sayaç yok.

### 3.D Yön D, Rehber (açık/teal, altıgen vurgular, uzun rehber sayfası)

0. **Açık tema kilidi** (Bölüm 0).
1. **`#ulkeler` `.tiles` yatay ray (3362 > ~700px).** Hedef: `.tiles` ray (`flex:0 0 min(78vw,300px)`); `.tile-img{aspect-ratio:16/9}` zaten; bayrak küpü taşması (`.tile .tile-flag.flagcube{bottom:-26px}`) ray `overflow-x:auto` kenarında kırpılmasın diye `.tiles{padding-bottom:36px}` ve `overflow-y:visible` yerine ray konteynerinin alt padding'i. Altıgen/bevel köşe (`.tile-img` clip-path ve `.tile-top::after` nokta) aynı. Neden: sayfanın en uzun bloğu (6 x 456-498px); referansın program rayı aynı desen. Tek değişiklik 17606px sayfanın ~%15'ini kısaltır (tahmin).
2. **`.more` ve `.tools` raya (1049 ve 1599px).** Hedef: `.more` (3 fırsat kartı, 251px x 3) ve `.tools` (6 araç kartı, 216px x 6) ray (`flex:0 0 min(78vw,300px)`); `.more-card{padding:20px}`, `.tool{padding:18px}`. `.svc` (2 kolon) ve `.stats` (2 kolon) zaten sıkı, dokunma. Neden: referans araç ve rehber kartlarını ray yapıyor (`#araclar .tl-grid`, `#rehberler .g-grid`).
3. **Hero ilk ekran (1007px).** Hedef: `.hero{padding:20px 0 44px}` (şu an 32/76); `.hero .lede{font-size:.96875rem; line-height:1.55; margin:12px 0 18px}` (şu an 18px); `.hero .btn-ghost` ("Programı bul") mobilde çerçevesiz metin bağlantısı (`border:0; text-decoration:underline; min-height:46px`); `.hero-media{width:min(100%,300px); margin-inline:auto}` (şu an 358px genişlik = 339px yükseklik); `.hero .float-card` ve `.facet` süsleri aynı kalır (kimlik). Neden: R1/R2 hero'sunda tek büyük CTA + metin bağlantısı; D'de iki dolu/çerçeveli buton yan yana.
4. **Bölüm ritmi 56 > 44px ve başlık boşlukları.** Hedef: `.sec{padding:44px 0}`; `.sec-h{margin-bottom:22px}` (şu an 24); `.sec-h .lede{font-size:.96875rem; line-height:1.6}`; `.sec-h h2{font-size:1.75rem}` (şu an 26.4px, R2 clamp(29,8vw,34); R1 26px: ikisi arası 28px). 13 bölüm x 24px ≈ 310px. Neden: referans 40-44.
5. **Gizlenen içeriği geri getir: hikâyeler.** Bugün `@media (max-width:639px){ .stories .story:nth-child(n+2){display:none} }` hikâyelerin 2/3'ünü saklıyor (ayrıca `.stat p`, `.svc-card p`, `.guide p` gizli). "İçerik silinmesin" kuralı gereği: `.stories` ray yap (`flex:0 0 min(84vw,320px)`; R2 `m-car` 84vw), `display:none` satırını kaldır. `.guide p` ve `.svc-card p` için aynı yaklaşım: gizleme yerine `.guide p{font-size:.8125rem; line-height:1.4; display:block}` (ya da `.guides` raya, 4 x 168px; kart açıklamasıyla ~190px). Neden: R2'nin ilkesi "içerik kaybolmaz, ilk görünümde özetlenir"; D'de içerik gizleniyor. Bu madde mevcut davranışı değiştirir (gizlenen metin geri gelir): onay gerektirir.
6. **Sabit çubuk ölçüsü.** Hedef: `.sticky-bar{padding:10px 12px}` aynı; düğmeler `min-height:48px` (şu an 46), `font-size:.875rem` (şu an 13px); Ara ve WhatsApp 76px, birincil `flex:1`. Neden: R1 15px/48px; D'nin 13px etiketi çubuktaki en küçük yazı.
7. **`#yolculuk` aşama listesi (1259px).** Hedef: `.stage-btn{min-height:64px}` (şu an 76), altıgen numara `36x39` > `32x35`; `.stage-panel` mobilde `padding:22px 18px; min-height:0`; açık zemin kararı Bölüm 4'te. Aşama değiştirince panele kaydırma: referansın aşama akordeonu açılınca `scroll-margin-top` ile görünür; D'de `html{scroll-padding-top:calc(var(--hdr)+64px)}` var, panelin `scroll-margin-top` doğrula. Neden: 6 x 76 = 456px yalnız düğmeler.
8. **Footer, şubeler ve dokunma hedefleri.** Hedef: `.footer{padding:40px 0 24px}`; `.callback{padding:36px 0}` (şu an 48); `.office-card` (3 şube, 843px) ray; `.chip` ve `.link-arrow{min-height:44px}` (çip 34-36 > 40, bağlantı 26 > 44). Neden: ölçülen hedefler ve referans footer sıkılığı.

---

## 4. B ve D: açık zemin ve yumuşak geometri (tüm genişlikler, yalnız mobil değil)

Kullanıcı: "dark olması iç açıcı değil; altıgen ve üçgen yapısını kullanmak güzel ama çok mekanik görünüyor."
Bu bölüm masaüstünü de değiştirir (kullanıcı geri bildirimi tüm genişliklere uygulanıyor); logo montaj animasyonu ve her yönün kimliği (B: küp ve parçalar, D: rehber ve teal) korunur.

### 4.1 Koyu zeminleri açık yüzeylerle değiştir (AA kontrastı korunarak)

Palet (B ve D'de zaten tanımlı, yeni renk yok): `teal-50 #ECFAF7`, `teal-100 #D7F4ED`, `teal-200 #A6EBDD`, `ink-50 #F3F8FA`, `amber-50 #FDF6E9`, `red-50 #FFF4F2`, beyaz. Sıcak ek (teklif): `peach #FFE9DC` (ink-950 üstünde 15.2:1). Ölçülmüş oranlar (benim hesabım, WCAG formülü): `ink-950 #041A24` / `teal-50` 16.6:1; `ink-800 #2F4C59` / `teal-50` 8.5:1; `ink-700 #416372` / `teal-50` 6.0:1; `teal-700 #006D65` / `teal-50` 5.8:1 ve / `teal-100` 5.35:1; `teal-800 #00534E` / `teal-100` 7.7:1; beyaz / `teal-700` 6.2:1; beyaz / `red-600 #D71900` 5.2:1. Dikkat: `teal-400/500` yalnız dolgu (beyaz yazı `teal-500` üstünde 3.2:1, geçmez); `teal-400` üstünde `ink-950` yazı 9.6:1 geçer. `ink-500 #6C94A4` metin olarak beyaz üstünde 3.3:1, geçmez (yalnız ikon/çizgi).

Eşleme (renk ve yazı rengi birlikte değişir; her satırda `color` ve `.ph` yer tutucu rengi de açık temaya uyar):

**D (`mockups/site/d-rehber/assets/site.css`, kaynak `.working/gen-d/site.css`)**

| Seçici (satır) | Bugün | Yeni |
|---|---|---|
| `.sec.dark` (142) | `ink-950`, beyaz yazı | `teal-50`, `ink-950` yazı |
| `.stage-panel` (288) | `ink-950`, beyaz | `teal-100`, `ink-950`; `.k` etiketi `teal-800`; `p` `ink-800`; `::after` altıgen `opacity:.22` > `.35` ve `teal-200` |
| `.lead` / `#form` `.sec.lead.blk` (374) | `ink-950`, beyaz; zigzag mask | `teal-50` > `peach` degrade (`linear-gradient(180deg,#ECFAF7,#FFF4F2)`), `ink-950` yazı; mask kaldırılıp Bölüm 4.2'deki yumuşak kenar; `.lead .eyebrow{color:teal-700}` (şu an `teal-400`, açık zeminde okunmaz); `.lead .ph` açık varyant |
| `.callback` (401) | `ink-900`, beyaz | `amber-50` ya da `teal-100`, `ink-950`; birincil düğme `btn-red` aynı |
| `.footer` (409) | `ink-950`, `ink-200` yazı | `ink-50` (`#F3F8FA`), `ink-800` yazı, bağlantı `teal-700`, başlıklar `ink-950`; üst kenar 1px `ink-100`; mobil akordeon çizgileri `ink-100` |
| `.ribbon` (64) | `ink-900` | `teal-100`, `ink-900` yazı (inceleme şeridi üretimde kalkacaksa atla) |
| `.util` (73) | `ink-950` | `ink-50`, `ink-800` |
| `.place` (520) | `ink-950`, beyaz; `::before` altıgen | `teal-100`, `ink-950`; `.tag` `teal-400` aynı; `::before` `opacity:.3` > `.5` |
| `.tbl th` (506) | `ink-950`, beyaz | `teal-100`, `ink-950` |
| `.subnav a.on` (464), `.btn-ink` (54), `.step .n` (500), `.dd-stages .num` (110) | `ink-950` dolgu | `teal-700` dolgu, beyaz yazı (6.2:1) |

**B (`mockups/site/b-kup/` inline CSS + `assets/site.css`; kaynak `.working/gen-b/index.orig.html` + `inner.css` + `build.py`)**

| Seçici | Bugün | Yeni |
|---|---|---|
| `.hero` (`.on-dark`) | `radial-gradient(...) + ink-950`, beyaz | `linear-gradient(180deg,#ECFAF7 0%,#FFFFFF 100%)` (D hero'sunun aynısı; D hero zaten bu zeminle çalışıyor, B'yi D ile yakınlaştırma: ayrışma küpün büyük/animasyonlu olması ve bevel köşelerle kalır) + `radial-gradient(60% 70% at 78% 46%, rgba(3,214,186,.18), transparent 70%)`; `.hero__title` `ink-950`; `.hero__lede` `ink-800`; `.hero .btn` birincil kırmızı aynı, ikincil `ink-950` çerçeve |
| `.hero-mark` svg | koyu zeminde `#03D6BA` kafes `stroke-opacity:.14`; dilimler beyaz kontur | kafes: `stroke="#00A29B" stroke-opacity:.12` (D'deki değer .2, daha da hafif); `hmGlow` aynı; küpün 4 yüzü aynı renkte kalır (teal-400, teal-500, kırmızı iki ton) |
| `.section--dark` (`#nasil-calisiyoruz`, `#ulkeler`) | `ink-900`, beyaz | `#nasil-calisiyoruz` > `teal-50`; `#ulkeler` > `peach #FFE9DC` ya da `amber-50` (sıcak vurgu; iki koyu bandın yerine iki farklı açık ton: bölüm ritmi korunur) |
| `.on-dark` kapsamı (`.on-dark .seg__btn`, `.section-head p` renkleri, `.assure`) | beyaz/açık yazı | `.on-dark` sınıfını bu iki bölümden kaldır; yerine koyu yazı (`ink-950` / `ink-700`); `.seg__btn[aria-pressed=true]` `teal-400` dolgu + `ink-950` yazı aynı |
| `.step__num` (`teal-300`), `.step__title` (beyaz), `.step__text` (`ink-300`), `.step__out` (`teal-200` yazı, `rgba(3,214,186,.10)` zemin), `.stage .slots *` (`rgba(255,255,255,.26)` kesik çizgi), `.stage .pd` (beyaz nokta) | koyu zemin için | `.step__num` `teal-700`; `.step__title` `ink-950`; `.step__text` `ink-800`; `.step__out` `teal-100` zemin, `teal-800` yazı (7.7:1); `slots` stroke `#ABCEDC` (ink-300); `.pd` `#434041` (charcoal, logo noktası; D `brand.css` bunu zaten kullanıyor: `.stage-mark .pd`) |
| `.dest` (koyu kart: `rgba(255,255,255,.04)`, beyaz yazı) | | beyaz kart, `1px solid ink-100`, `ink-950` yazı; `.dest__tags` `ink-700`; hover kenar `teal-500` |
| `.quote` (`ink-950`, beyaz) | | `teal-100`, `ink-950`; `.quote__icon` `teal-700`; `.quote figcaption` `ink-700`; `.quote__link` `teal-700` |
| `.site-footer` (`ink-950`) | | `ink-50`, `ink-800` yazı (D ile aynı) |
| `.action-bar` (`rgba(4,26,36,.97)`), `.action-bar__btn` (beyaz yazı, `rgba(255,255,255,.16)` çerçeve), `.ico` `teal-400` | | `rgba(255,255,255,.97)`, `ink-950` yazı, çerçeve `ink-100`, ikon `teal-700`; birincil kırmızı aynı (R1/C ile aynı alt çubuk dili) |
| `.hero .ph`, `.dark .ph` yer tutucuları | koyu varyant | açık `ph` stili (kesikli amber çerçeve, `amber-50`) |

### 4.2 Geometriyi yumuşat: motif kalsın, mekanik his gitsin

Motif (altıgen, üçgen, nokta, küp parçaları) kalıyor; "çok mekanik" hissini üreten üç şey azaltılıyor: keskin tekrarlayan zigzag, sıkı iso-kafes ve katı sıra/sütun, sert bevel köşe.

1. **Keskin zigzak dişleri yerine yumuşak kenar.**
   - B `.edge-top::before`, `.edge-bottom::after`, `.edge-lg` (13px/26px keskin SVG üçgen dişleri, 48/96px tekrar). D `.lead` mask (`-webkit-mask ... M0 0L24 13L48 0`, 48/96px tekrarlı diş).
   - Yeni: bantlar artık koyu olmadığı için diş gereksiz. Kenarı tek, geniş, yumuşak eğriye çevir: `border-radius: 0 0 48px 48px` (mobil 28px) alt kenar ve `0 / 48px 48px 0 0` üst kenar; ya da tek büyük yuvarlatılmış üçgen/altıgen "çentik" yerine uzun `clip-path` dalga: `ellipse(75% 100% at 50% 0)`. Dişli kenarı tamamen kaldır (B: `.edge-top`, `.edge-bottom`, `.edge-lg` sınıflarını CSS'ten boşalt; D: `.lead{mask:none; margin-top:0}` ve `.lead > .wrap{padding-top:0}`).
   - Neden: tekrar eden eşit boy diş "bilgisayar deseni" gibi okunuyor; kullanıcı bunu mekanik buldu.
2. **Keskin köşe yerine yuvarlatılmış yüz (rounded facet).**
   - B: `.btn, .bevel, .seg__btn { border-radius:0 var(--bx,16px) 0 0/0 var(--by,9px) 0 0; corner-shape:bevel }` ve `.lane`, `.quote`, `.dest`, `.form-card` (`--bx:56/72px`, `--by:30/39px`, 4px yarıçap). D: `@supports (corner-shape: bevel)` bloğu (`.card, .fact, .tool, .more-card, .guide, .svc-card, .story, .ocard, .form-card, .cb, .res`: `corner-shape: round bevel round round`).
   - Yeni: `corner-shape: squircle`/`round` (destekleyen tarayıcıda), yedek: sağ üst köşeyi iki kat daha küçük bevel + diğer köşeler `border-radius:16px` (kart) / `999px` (düğme). Yani köşe hâlâ "açık köşe" (logodaki noktanın yeri) ama sivri değil yumuşak. Değerler: kart `--rr:20px`, sağ üst `--bx:28px; --by:16px` (şu an 44/24 ve 56/30), düğme `border-radius:12px 20px 12px 12px` (yumuşak asimetri, sivri değil); logodaki charcoal nokta (`.tile-top::after`, `.lane__dot`, `--dot`) aynen kalsın, ona "köşe boşluğu" anlamını veren budur.
   - Altıgen/üçgen görsel maskeleri (`.hero .hero-photo img{clip-path:polygon(0 50%,100% 0,100% 100%)}`, `.tile-img{clip-path:polygon(... )}`): köşeleri `clip-path: path()`/SVG mask ile 6-8px yuvarlat (ör. `.tile-img` sağ üst eğimi 30px düz çizgi yerine 40px kavis); üçgen foto kılıfı (hero) köşelerini `border-radius` yedeğiyle yuvarlat.
3. **Tekrarlayan kafes (lattice) azalt.**
   - B/D `.hero-mark` içindeki iso-kafes `<path mask=url(#hmGridMask)>` (B ve D hero svg'sinde 46+ eşit aralıklı çizgi, `stroke-opacity .14/.2`): `stroke-opacity:.08`, `stroke-dasharray:2 7` (noktalı), ya da kafesi yalnız küpün 1/2'sinde bırakan yarıçaplı daha dar maske (`hmFade` `offset .25` > `.0`, yani merkezden hızla solsun). Kafesi tamamen kaldırma; "çok az, çok yumuşak" olsun. Mobilde (`max-width:639px`) kafes `display:none` (R1/R2 hero'sunda süs yok; D `.facet` zaten mobil küçülüyor).
   - D `.eyebrow::before` altıgen bullet ve `.stage-btn .n`, `.step .n`, `.card .num` altıgen rozetleri: her yerde birer altıgen = tekrar. Yalnız aşama ve adım numaralarında altıgen kalsın (anlamlı: logo parçası), `.card .num`, `.dd-stages .num` ve eyebrow bullet'ı yuvarlak (`border-radius:50%`) olsun. Böylece altıgen "sinyal" olur, "duvar kâğıdı" olmaz.
4. **Rijit ızgara yerine organik yerleşim.**
   - D `.facet.f1/f2/f3` (74/46/30px altıgenler, hero çevresinde sabit konum) ve `.stage-panel::after`, `.place::before` (büyük köşe altıgenleri): konumları hafif eğik (`rotate(-8deg)`, `rotate(14deg)`), boyutları 3 farklı (ör. 74/38/22px), biri üçgen biri daire (logo noktası) olsun; hepsini aynı `float 7s/8s/6s` yerine farklı faz ve daha düşük genlik (`translateY(-6px) rotate(2deg)`, şu an -10px/4deg) ile oynat.
   - Kartlarda tekrar eden köşe altıgenini (`.place::before`, `.stage-panel::after`) her kartta aynı yere koyma: `nth-child` ile köşeyi dönüşümlü sağ üst / sol alt yap, `opacity` .12-.2 aralığında kalsın.
   - B `.hero__visual`: küp ortada ve simetrik; çevresinde 3-4 küçük üçgen/nokta (ekran görüntüsünde zaten var: üstte sol/sağ üçgen, altta kırmızı/yeşil üçgen) farklı büyüklük ve hafif dönüşle sıralansın.
5. **Daha sıcak vurgu.** `amber-300 #FFB703`, `red-50 #FFF4F2` ve `peach #FFE9DC` yüzeylerini, bölüm zemin tonu olarak 4.1'deki eşlemeyle kullan; teal yalnız ana renk. Hero dışında ikon çipleri `teal-100` yerine dönüşümlü `amber-50` ve `red-50` (B `.hexbadge`, D `.ico`): bir sayfada en fazla 3 ton.
6. **Hareket yumuşak.** Mevcut `hm-piece` (0.95s), `hm-dot` (.8s) ve `.is-new` (0.75s) montaj animasyonları aynen kalır (korunacak). Yeni yumuşatma: `.facet` ve `.phero-frame::before` `float` döngüsü genliği yarıya, süreyi 9-12s'e uzat (daha sakin), `prefers-reduced-motion: reduce` altında kapat (zaten kısmen var). `.lane:hover`, `.place:hover` `translateY(-6px)` > `-3px`.

Kabul ölçütü (görsel): B ve D ana sayfasında ilk ekran ve her bölüm arkasında koyu `ink-900/950` dolgu kalmaz (footer dahil); tüm metin/zemin çiftleri AA (ölçülmüş oranlar yukarıda); zigzak diş yok; hero'da yalnız bir adet büyük kafes/gradyan; logo montajı (D'de `.stage-mark` ve `.hero-mark` parçaları, B'de `.stage .pc.is-new` ve `.hm-piece`) eskisi gibi oynar.

---

## 5. C: "Nasıl çalışıyoruz" birleşimi (B'nin fikri, C'nin açık/sohbet diliyle)

İstek: B'deki beş adımı (her adımda logo bir parça tamamlanır, 5. adımda nokta konar; her adımın yazılı çıktı çipi; "Baştan yazılı, sonradan sürpriz yok." satırı) C'ye uyarla. C'nin sohbet Q&A'sı ve Öğrenciysen/Veliyseniz sekmeleri KALIR; silinmez, bütünleşir. Açık yüzey, yumuşak geometri.

### Mevcut yapı (`#nasil-calisiyoruz`, `c-hikaye/index.html`)
`.soft-panel > .how-grid` = `.how-intro` (H2, lead, `.tabs` > `.tab`) + `.how-chat` (`.chat` > `.chat-head` + iki `ol.thread`: `#panel-student`, `#panel-parent`) + `.how-notes` (`.note-card`). Her `ol.thread > li.step` = `p.sep` (> `span.sep-num` + adım adı) + `.msg.msg-me` + `.msg.msg-cg`. Adım adları ve sayıları B ile birebir aynı (Ön görüşme, Ülke ve okul seçimi, Başvuru ve kabul, Vize, Varış ve sonrası). Animasyon: `cg-extra.js` `IntersectionObserver` ile `.cg-rv-msg` mesajlarını sırayla açıyor (`cg-extra.css` satır 181-186: `.cg-js .cg-rv`, `.cg-rv-msg`, `.is-in`).

### Tasarım

Her `li.step` dört parçalı olur (sohbet akışı bozulmadan):

1. **Adım başlığı satırı (`p.sep` genişler).** Sol: mini logo `svg.step-mark` (40x43px, B/D'deki `viewBox="84 72 332 356"` ve aynı 4 üçgen + nokta geometri; `.slots` kesik çizgi 5 yuva). Orta: mevcut `.sep-num` + adım adı (aynen). Sağ: boşluk. Mini logo adımın sırasına göre dolu: 1. adımda yalnız 1. parça (`p1`) dolu, 2. adımda `p1+p2`, 3.'te `p1..p3`, 4.'te `p1..p4`, 5.'te dört parça + **nokta** (`pd`, `#434041`) üstten düşüp konar. Yuvalar kesik çizgi (`stroke:#ABCEDC`, `stroke-dasharray:11 9`, `stroke-width:4.5`); parça renkleri B/D ile aynı (`p1 #03D6BA`, `p2 #00A29B`, `p3 #F61E00`, `p4 #FF4A33`). Böylece 5 adım boyunca logo kendini tamamlıyor; sohbet kaydıkça kullanıcı "ilerliyorum" hissi alıyor (B'nin fikri).
2. **Sohbet balonları** (mevcut `.msg-me`, `.msg-cg`): değişmez.
3. **Çıktı çipi = "ek dosya baloncuğu".** Her adımın sonunda, Campus Global tarafından gönderilmiş bir ek gibi: `div.msg.msg-cg.msg-out > span.out-bubble` içinde `file-check` ikonu (lucide, 16px) + küçük etiket "Elinize geçen" (11.5px/700, `teal-800`) + çıktı adı (15px/650). Metinler B ile birebir:
   1. "Yazılı ön plan"
   2. "Kısa liste ve maliyet tablosu"
   3. "Başvuru takip dosyası"
   4. "Vize evrak kontrolü"
   5. "Varış rehberi ve destek hattı"
   Stil: `background:#ECFAF7` (teal-50), `box-shadow: inset 0 0 0 1.5px #A6EBDD`, `border-radius:20px 20px 20px 6px` (sohbet baloncuğu dili: CG balonuyla aynı yuvarlak köşe, "bevel" yok), `padding:.55rem .85rem`, `max-width:90%`; ikon `teal-700`. Veli panelinde de aynı 5 çıktı (iki `ol.thread`'e de eklenir).
4. **Kapanış satırı: `.how-notes` üstünde bir "garanti baloncuğu".** "**Baştan yazılı, sonradan sürpriz yok.** Sözleşme, iptal ve erteleme koşullarını önceden yazılı paylaşıyoruz; bütçede her ücret kalemi ayrı satırda durur." Sohbetin en sonunda son bir CG mesajı olarak (5. adımın çıktısından sonra, ayraçsız) ya da `.chat` altında tek şerit: `background:#FFF4F2` (red-50) ya da `teal-100`, `ink-950` yazı (15.3-16.5:1), solda `shield-check` 22px `teal-700`. `.how-notes` içindeki "Ailen de sürece katılsın mı?" kartı ve veli 4 güvencesi aynen kalır (içerik tekrarlamıyor; bu satır iki güvenceden farklı: sözleşme ve ücret şeffaflığı; veli güvence maddeleri "Sözleşme..." ve "Bütçe kalem kalem" ile örtüşüyor: **çakışma var**, çözüm: veli panelinde kapanış satırını gösterme `[data-for="student"]` mantığıyla yalnız öğrenci panelinde göster, veli panelinde zaten dört güvence var).

### Mobil yerleşim (390px)
- Mini logo 36px, adım başlığı satırı `display:flex; align-items:center; gap:.6rem; margin:.9rem 0 .25rem`.
- Çıktı baloncuğu tam genişlikten kısa (`max-width:90%`, soldan hizalı).
- `.thread{padding:.5rem .75rem 1rem}`, `.bubble{font-size:.9375rem}`.
- Mini logo her adımın solunda sabit durmaz (sticky yapma); yalnız adım başında.

### Seçiciler
- Yeni: `.step-mark` (svg), `.step-mark .slots`, `.step-mark .pc`, `.step-mark .p1..p4`, `.step-mark .pd`, `.step-mark .is-new`, `.msg-out`, `.out-bubble`, `.out-label`, `.how-assure`.
- Mevcut, değişmeyen: `.how-grid`, `.how-intro`, `.tabs`, `.tab`, `.chat`, `.chat-head`, `.thread`, `.step`, `.sep`, `.sep-num`, `.msg`, `.msg-me`, `.msg-cg`, `.bubble`, `.how-notes`, `.note-card`.
- Yerleştirme: markup üretici `gen-c/home.orig.html` (ana sayfa kaynağı, `#nasil-calisiyoruz` bölümü) ve gerekirse `gen-c/lib.py`; CSS `gen-c/extra/cg-extra.css` (ekleme dosyası, "ADD-ONLY"); animasyon `cg-extra.js`.

### Animasyon (mevcut sistemle uyumlu)
- Mini logo parçası: B'deki `.is-new` geçişi (`opacity .55s`, `transform .75s cubic-bezier(.16,.84,.24,1)`, gecikme `calc(var(--i)*200ms + 120ms)`) C'nin `cg-extra.js` gözlemcisiyle tetiklensin: `li.step`'e `.cg-rv` verilip `.is-in` geldiğinde yeni parça yerine otursun (`--dx/--dy` başlangıç ofseti B'deki gibi). Önceki adımların parçaları hazır (animasyonsuz) görünür.
- 5. adımda `.pd` nokta: D `brand.css` `@keyframes hm-dot` (`translateY(-90px)` > yerine, `cubic-bezier(.34,1.56,.64,1)`, .8s) aynısı; küçük "pop". Tamamlandığında logoya `filter: drop-shadow(0 0 8px rgb(3 214 186 / 40%))` (B/D `.stage--done`).
- `prefers-reduced-motion: reduce`: parçalar hemen görünür, geçiş yok (B/D'deki gibi).
- Mevcut `.cg-rv-msg` mesaj animasyonu aynen çalışır; çıktı baloncuğu da `cg-rv-msg msg-cg` sınıfıyla aynı akışa girer.

### Açık yüzey ve yumuşak geometri
Yüzeyler `#ECFAF7`, `#D7F4ED`, `#FFF4F2`, beyaz (C'nin mevcut paleti); sivri bevel yok; yalnız yuvarlak köşe ve yuvarlak/üçgen küçük logo parçası. Koyu zemin yok. Kontrast: `ink-950` / `teal-50` 16.6:1, `teal-800` / `teal-100` 7.7:1.

### Sekmeler (öğrenci/veli) ve JS
`[data-tab]` geçişi aynı kalır; her iki panelde (`#panel-student`, `#panel-parent`) 5 adım x (başlık + 2 mesaj + çıktı) var; mini logo parçası her panelde ayrı çizilir (aynı svg, iki kez). Sekme değiştirince parçalar yeniden animasyonlanmasın (`.is-in` bir kez eklenip kalsın; çıkarım: mevcut `cg-extra.js` bunu hâlihazırda mesajlar için yapıyor, doğrulanmalı).

### Mobilde bölümün boyutu
Bugün 2063px (sohbet 1534). Eklenen çıktı baloncukları ~44px x 5 + mini logo satırı ~12px x 5: +~280px. Bunu dengelemek için: 3. madde ritim (56 > 44) ve `.bubble` 15px/ `.msg` sıkılaştırma (-%8). Net etki ≈ +120px; çıktı çipi bilgisi sayfada yeni içerik olduğu için kabul edilebilir.

---

## 6. Uygulama notları

Önerilen sıra (risk düşükten yükseğe):
1. Madde 0 (hepsi, 4 üretici, tek satır x 2), 2. Bölüm ritmi (A/B/C/D madde "bölüm padding"), 3. dokunma hedefleri, 4. hero ilk ekran sığdırma, 5. rayların açılması (A `#rota`, B `#programlar`+`.steps`, D `#ulkeler`+`.more`+`.tools`+`.stories`), 6. footer sıkılaştırma, 7. Bölüm 4 (açık zemin ve yumuşak geometri; B ve D tüm genişlik), 8. Bölüm 5 (C süreç birleşimi).

Doğrulama (uygulayan yapsın, ben koşturmadım): 390 ve 360px'te yatay taşma yok (`documentElement.scrollWidth <= innerWidth`); masaüstü (>=1024px) ekran görüntüsü önce/sonra aynı (yalnız Bölüm 4 farklı olacak: B ve D); alt çubuğun ve çekmecenin çakışmaması; her rayda son kartın sağ kenarında boşluk; `prefers-reduced-motion` içeriği gösterir; tüm `[veri: ...]` yer tutucuları duruyor; em tire (U+2014) kontrolü: hiçbir teslim dosyasında geçmemeli.

Bilinmeyenler / doğrulanmadı:
- R1 hikâye oynatıcı ve R2 menü sheet'inin canlı davranışı (yalnız CSS'ten).
- R1 ve R2'nin tam sayfa yüksekliği ve 360px'te bölüm bölüm düzeni (360'ta yalnız ilk ekran).
- A `#rota` rayı, B `.steps` rayı ve C `#yolunu-sec` için ray çözümünün animasyon/etkileşim yan etkileri (A `route-marker`, B `IntersectionObserver` `.is-in`, C `.poll-detail`): çıkarım, denenmedi.
- Tüm kazanç sayıları (px) ölçülmüş yüksekliklerden yaptığım tahmin; uygulamadan sonra aynı `getComputedStyle` betiğiyle yeniden ölçülmeli.
- "Yön X" inceleme şeridi (`ribbon`/banner) üretim bileşeni değil; ilk ekran yüksekliği hesaplarında sayılmadı.

Dosyalar: bu belge `imports/mobile-spec.md`. Dokunulmayan: `mockups/site/*`, `.working/*`.
