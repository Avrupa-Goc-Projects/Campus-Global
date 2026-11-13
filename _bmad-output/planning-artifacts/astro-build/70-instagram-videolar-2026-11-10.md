# Instagram videoları siteye yerleştirildi (2026-11-10)

Yerel çalışma: commit yok, deploy yok. Kaynak: `campusglobal-instagram/` (147 reel; 2'si iki hesapta tekrar, 145 benzersiz; 92'si 720x1280, 52'si 360x640, 1'i 720x900).

## Özet

- 29 yeni reel seçildi, web boyutuna dönüştürüldü ve `public/videos/stories/` altına kondu (her biri için `.mp4`, `.webp` poster, `-t.webp` küçük resim). Eski 5 Avrupa Göç videosu yerinde duruyor (aynı öğrenciler CG reellerinde yok, yerine geçen olmadı).
- Toplam yeni dosya boyutu: 53,1 MiB (yalnız mp4: 51,9 MiB). `public/videos/stories` 8,6 MB'tan 63,2 MB'a çıktı.
- Hiçbir videonun sesi kısılmadı: seçilen 29 videonun hepsi metadata'da `audio_type: original_sounds` (lisanslı müzik değil). Lisanslı müzikli adayların hepsi konuşmalı olduğu için (sessizde anlamsız kalırdı) seçilmedi; liste aşağıda.
- Önizleme build'inde 79 sayfada video duvarı var (2 test fixture sayfası dahil; ana sayfadaki kanıt panosu bu sayıya girmiyor), 17 sayfada "Çekilecek video" yeri var (yalnız önizlemede).
- Almanya lisans hikâyesi (`de_lisans`) stok fotoğraf yerine üç gerçek öğrenci videosuyla oynuyor. Diğer 20 örnek hikâye örnek olarak kaldı (gerçek içerik yok, üretimde zaten gizli).
- ICEF tekrarları kaldırıldı (liste aşağıda). Kalan yerler: üst bar (her sayfa), ana sayfa kanıt panosu (ICEF kartı) ve Hakkımızda sayfasının künye satırı.

## Seçim yöntemi

1. Yalnız 720x1280 reeller. Her aday için 4 kare kontak sayfası çıkarıldı ve göz ile bakıldı; konuşmalar yerelde whisper (large-v3-turbo, Türkçe) ile yazıya döküldü; açıklamalar (`.txt`) okundu.
2. Elenenler: tarihli/bayat duyuru, fiyat veya burs tutarı ya da "garanti" vaadi, videoda veya konuşmada Avrupa Göç markası, lisanslı müzikli konuşmalı videolar, yarışma/meme içerikleri, canlı yayınlar.
3. Başlıklar açıklamadan ya da konuşanın kendi sözünden alındı, yeni bilgi veya rakam eklenmedi.
4. "Konuşan" sütunu: açıklamada "öğrencimiz/danışanımız" diye geçen ya da Campus Global'i kendisi anan kişi = öğrencimiz ("Gerçek öğrenci" rozeti); ekip = Campus Global danışmanı/koordinatörü ("Campus Global ekibi" rozeti); bizim öğrencimiz olduğu doğrulanmayan kişi veya sunucu = rozetsiz.

## Teknik

- Video: H.264 Main, 540x960 (mevcut beş videoyla aynı boyut; 720 üst sınırının altında), CRF 28, preset slow, 30 fps, `+faststart`, mono AAC 96 kbps, metadata silindi.
- Üç video CRF 28'de 4,6 ile 11,9 MiB çıktığı için iki geçişli sabit bit hızıyla yeniden kodlandı: `DNdsuz3M-X1` 380k, `DU3kmfqDH3M` 340k, `DaqL7zvAg41` 720k (sonuç 2,7 ile 3,1 MB).
- Poster: 540x960 webp (q72), belirtilen saniyedeki kare. Küçük resim: 168x168 webp (q75), yüze göre elle kırpıldı (mevcut beşle aynı ölçü). `DeL_pZbx8j5` küçük resmi 22. saniyedeki kareden.
- 2 dosya 3 MiB'ı biraz aşıyor: `DU3kmfqDH3M` 3,08 MiB (60 sn), `DNdsuz3M-X1` 3,01 MiB (54 sn). Diğerleri 0,37 ile 2,93 MiB arası.

## Yerleşim kuralı (`src/data/videoStories.ts`, `videosFor()`)

- Sayfada `sections.videos` listesi varsa o (Giden öğrenciler sayfaları).
- Yoksa: önce o sayfaya iğnelenmiş videolar (`pages`), sonra hat sayfasında hattın o ülkedeki videoları ve ülkenin diğer hatlarından en fazla 2 tane (böylece "Hangisi sana benziyor?" iki aşamayı da bulur); hat hub'ında hattın videoları ülke ülke sırayla; ülke sayfasında (hatsız) o ülkenin videoları. En fazla 5 kart (masaüstünde tek sıra). Aynı hat ve ülkedeki sayfalar sayfa yoluna göre farklı videodan başlar, böylece 15 Almanya videosu tek sayfada toplanmıyor.
- `pinnedOnly` videolar (şehir seçimi, İtalya'ya varış, Constructor turu) yalnız iğnelendikleri sayfada çıkar.
- Rozet ve başlık konuşana göre: hepsi öğrencimizse "Gidenleri kendi ağzından dinle", karışıksa "Kısa videolarla dinle" ve "Öğrencilerimiz, yurtdışında okuyanlar ve ekibimiz anlatıyor" gibi doğru özne.
- "Hangisi sana benziyor?" artık yalnız Almanya'daki öğrencilerimizi eş olarak sayıyor (cevap sayfaları Almanya sayfaları). Sonuç: İtalya, Polonya, Çekya ve `/universite/` hub'ında bu kutu çıkmıyor; Almanya sayfalarında çıkıyor.
- Ana sayfa kanıt panosu: `DeL_pZbx8j5`, `DYDMggjxo5j`, `DaYH7yVDR8U` (üçü de CG öğrencisi; önceki ilk üç Avrupa Göç videosunun yerine).
- Sınav sayfası şablonuna (`ExamPage`) da video duvarı eklendi; şu an yalnız `/sinavlar/imat/` iğneli videolarla dolu.

## Yerleştirilen videolar (29 yeni)

| id | kaynak dosya (campusglobal-instagram/) | başlık | hat | ülke | konuşan | göründüğü yerler (önizleme build, 2026-11-10) | boyut, süre | ses kısıldı mı |
|---|---|---|---|---|---|---|---|---|
| `DeL_pZbx8j5` | `campusgloball/2026-10-07_09-05-20_UTC_DeL_pZbx8j5.mp4` | YKS’den sonra 3 ay IMAT’a çalıştı, Roma’da tıp okuyor | uni | italya | öğrencimiz | 27 sayfa: `/sinavlar/imat/`, `/topluluk/referanslar-uni/`, `/ulkeler/italya/`, `/universite/` ...; ana sayfa kanıt panosu | 2.93 MB, 25 sn | hayır |
| `Ddt2J0rCay2` | `campusgloball/2026-09-25_16-04-32_UTC_Ddt2J0rCay2.mp4` | IMAT sınavı zor mu? | uni | italya | ekip | 25 sayfa: `/sinavlar/imat/`, `/ulkeler/italya/`, `/universite/italya/`, `/universite/italya/basvuru-takvimi/` ... | 1.29 MB, 22 sn | hayır |
| `DM-tuthCUb4` | `campus.italya/2025-08-05_16-31-32_UTC_DM-tuthCUb4.mp4` | İtalya’da okumak için İtalyanca şart mı? | yl | italya | ekip | 24 sayfa: `/ulkeler/italya/`, `/universite/italya/`, `/universite/italya/basvuru-takvimi/`, `/universite/italya/basvuru/` ... | 1.28 MB, 21 sn | hayır |
| `DS3JCDiAi0-` | `campus.italya/2025-12-29_20-59-56_UTC_DS3JCDiAi0-.mp4` | İtalya’da hangi şehirde okumalı? | uni | italya | yurtdışındaki öğrenci/sunucu | `/ulkeler/italya/`, `/universite/italya/bologna/`, `/universite/italya/milano/`, `/universite/italya/padova/`, `/universite/italya/roma/`, `/universite/italya/torino/` | 2.73 MB, 38 sn | hayır |
| `DSdJO2Ggt5V` | `campus.italya/2025-12-19_18-40-07_UTC_DSdJO2Ggt5V.mp4` | İtalya’ya varınca ilk yapılacak 3 iş | rehber | italya | yurtdışındaki öğrenci/sunucu | `/ulkeler/italya/`, `/ulkeler/italya/codice-fiscale/`, `/ulkeler/italya/vize/` | 2.59 MB, 23 sn | hayır |
| `DYDMggjxo5j` | `campusgloball/2026-05-07_19-56-07_UTC_DYDMggjxo5j.mp4` | YKS’de kazandı, 1 yıldır Almanya’da | uni | almanya | öğrencimiz | 8 sayfa: `/topluluk/referanslar-uni/`, `/universite/`, `/universite/almanya/`, `/universite/almanya/basvuru-takvimi/` ...; ana sayfa kanıt panosu; Almanya lisans hikâyesi (halka) | 2.06 MB, 23 sn | hayır |
| `DaYH7yVDR8U` | `campusgloball/2026-07-04_16-02-23_UTC_DaYH7yVDR8U.mp4` | İki kurumdan kabul aldı, Almanya’yı anlatıyor | uni | almanya | öğrencimiz | 7 sayfa: `/topluluk/referanslar-uni/`, `/universite/almanya/basvuru-belgeleri/`, `/universite/almanya/basvuru-takvimi/`, `/universite/almanya/en-iyi-universiteler/` ...; ana sayfa kanıt panosu; Almanya lisans hikâyesi (halka) | 2.22 MB, 22 sn | hayır |
| `DaqL7zvAg41` | `campusgloball/2026-07-11_16-23-46_UTC_DaqL7zvAg41.mp4` | Antalya’dan Almanya’ya, endüstri mühendisliği | uni | almanya | öğrencimiz | 7 sayfa: `/topluluk/referanslar-uni/`, `/ulkeler/almanya/`, `/universite/almanya/basvuru-belgeleri/`, `/universite/almanya/en-iyi-universiteler/` ...; Almanya lisans hikâyesi (halka) | 2.72 MB, 28 sn | hayır |
| `DXpiO2ujCUU` | `campusgloball/2026-04-27_20-45-37_UTC_DXpiO2ujCUU.mp4` | Adana’dan Almanya’ya, hedefi informatik | uni | almanya | öğrencimiz | `/topluluk/referanslar-uni/`, `/universite/almanya/basvuru-belgeleri/`, `/universite/almanya/basvuru/`, `/universite/almanya/ingilizce-programlar/`, `/universite/almanya/ucretsiz-universite/`, `/yuksek-lisans/almanya/sartlar/` | 2.87 MB, 29 sn | hayır |
| `DYKw5r5gUQ6` | `campusgloball/2026-05-10_18-28-39_UTC_DYKw5r5gUQ6.mp4` | Aydın’dan Almanya’ya, iki üniversiteden kabul | uni | almanya | öğrencimiz | 7 sayfa: `/topluluk/referanslar-uni/`, `/universite/almanya/basvuru/`, `/universite/almanya/nc-puani/`, `/universite/almanya/sartli-kabul/` ... | 1.00 MB, 11 sn | hayır |
| `DXKjuVtEVNC` | `campusgloball/2026-04-15_20-02-00_UTC_DXKjuVtEVNC.mp4` | 7 aydır Almanya’da, informatik okuyacak | uni | almanya | öğrencimiz | 7 sayfa: `/topluluk/referanslar-uni/`, `/universite/almanya/basvuru/`, `/universite/almanya/nc-puani/`, `/universite/almanya/psikoloji/` ... | 1.63 MB, 19 sn | hayır |
| `DXcYXk1jDaK` | `campusgloball/2026-04-22_18-09-41_UTC_DXcYXk1jDaK.mp4` | Hep Almanya’da okumak istemişti | uni | almanya | öğrencimiz | `/topluluk/referanslar-uni/`, `/universite/almanya/dortmund/`, `/universite/almanya/nc-puani/`, `/universite/almanya/psikoloji/`, `/universite/almanya/sartli-kabul/` | 1.23 MB, 12 sn | hayır |
| `DNdsuz3M-X1` | `campusgloball/2025-08-17_17-12-37_UTC_DNdsuz3M-X1.mp4` | Almanya’daki öğrencilerimizle buluşma | uni | almanya | ekip | 8 sayfa: `/universite/almanya/`, `/universite/almanya/bolumler/`, `/universite/almanya/bremen/`, `/universite/almanya/devlet-universiteleri/` ... | 3.01 MB, 54 sn | hayır |
| `DYnRblvD0Mj` | `campusgloball/2026-05-21_20-11-19_UTC_DYnRblvD0Mj.mp4` | Türk-Alman Üniversitesi’nden Duisburg-Essen’e | uni | almanya | yurtdışındaki öğrenci/sunucu | 10 sayfa: `/ulkeler/almanya/`, `/universite/almanya/bolumler/`, `/universite/almanya/bremen/`, `/universite/almanya/devlet-universiteleri/` ... | 2.04 MB, 16 sn | hayır |
| `DZkoCzJggiz` | `campusgloball/2026-06-14_16-02-35_UTC_DZkoCzJggiz.mp4` | YKS ile Almanya: bir öğrencinin tavsiyesi | uni | almanya | yurtdışındaki öğrenci/sunucu | 8 sayfa: `/ulkeler/almanya/`, `/universite/almanya/bremen/`, `/universite/almanya/devlet-universiteleri/`, `/universite/almanya/lise-mezunu/` ... | 1.33 MB, 13 sn | hayır |
| `DXkMd5LjHA3` | `campusgloball/2026-04-25_18-59-26_UTC_DXkMd5LjHA3.mp4` | Almanya’ya gelmek isteyenlere tavsiye | uni | almanya | yurtdışındaki öğrenci/sunucu | 7 sayfa: `/ulkeler/almanya/`, `/universite/almanya/basvuru-takvimi/`, `/universite/almanya/lise-mezunu/`, `/universite/almanya/ozel-universiteler/` ... | 1.17 MB, 11 sn | hayır |
| `DU3kmfqDH3M` | `campusgloball/2026-02-17_18-00-28_UTC_DU3kmfqDH3M.mp4` | Constructor Üniversitesi kampüs turu | uni | almanya | yurtdışındaki öğrenci/sunucu | `/universite/almanya/ozel-universiteler/` | 3.08 MB, 60 sn | hayır |
| `DY-f-3xCsso` | `campusgloball/2026-05-30_20-40-58_UTC_DY-f-3xCsso.mp4` | A1 Almanca ile üç üniversiteden master kabulü | yl | almanya | öğrencimiz | 13 sayfa: `/topluluk/referanslar-yl/`, `/ulkeler/almanya/`, `/universite/almanya/bolumler/`, `/universite/almanya/en-iyi-universiteler/` ... | 1.04 MB, 10 sn | hayır |
| `DZ8EJBlgEHS` | `campusgloball/2026-06-23_18-30-32_UTC_DZ8EJBlgEHS.mp4` | Fuarda tanıştık, şimdi Almanya’da | yl | almanya | öğrencimiz | 13 sayfa: `/topluluk/referanslar-yl/`, `/universite/almanya/bolumler/`, `/universite/almanya/bremen/`, `/universite/almanya/devlet-universiteleri/` ... | 1.10 MB, 9 sn | hayır |
| `DYSmWe0Ab6E` | `campusgloball/2026-05-13_19-30-25_UTC_DYSmWe0Ab6E.mp4` | Atacan Almanya’da master’a başladı | yl | almanya | öğrencimiz | 11 sayfa: `/topluluk/referanslar-yl/`, `/universite/almanya/bremen/`, `/universite/almanya/devlet-universiteleri/`, `/universite/almanya/lise-mezunu/` ... | 1.63 MB, 15 sn | hayır |
| `DV4Gf3JjKzU` | `campusgloball/2026-03-14_19-30-02_UTC_DV4Gf3JjKzU.mp4` | Polonya’da üniversite kabul şartları | uni | polonya | ekip | 10 sayfa: `/ulkeler/polonya/`, `/universite/`, `/universite/polonya/`, `/universite/polonya/dis-hekimligi/` ... | 1.70 MB, 25 sn | hayır |
| `DaOIDAZDr8O` | `campusgloball/2026-06-30_18-50-59_UTC_DaOIDAZDr8O.mp4` | Polonya’da okurken çalışma hakkı | uni | polonya | ekip | 9 sayfa: `/ulkeler/polonya/`, `/universite/polonya/`, `/universite/polonya/dis-hekimligi/`, `/universite/polonya/giris-sinavi/` ... | 1.22 MB, 19 sn | hayır |
| `DU_XW38DCcB` | `campusgloball/2026-02-20_18-39-54_UTC_DU_XW38DCcB.mp4` | Çekya: Prag’da üniversite | uni | cekya | ekip | 7 sayfa: `/ulkeler/cekya/`, `/universite/`, `/universite/cekya/`, `/universite/cekya/cekce-hazirlik/` ... | 1.22 MB, 17 sn | hayır |
| `DWzZDuACEuN` | `campusgloball/2026-04-06_20-06-39_UTC_DWzZDuACEuN.mp4` | Avusturya’da üniversite şartları | uni | avusturya | ekip | `/universite/` | 2.10 MB, 21 sn | hayır |
| `DVbnqcKjlmN` | `campusgloball/2026-03-03_18-00-23_UTC_DVbnqcKjlmN.mp4` | Avusturya başvurusunda hangi belgeler? | uni | avusturya | yurtdışındaki öğrenci/sunucu | şu an hiçbir sayfada (Avusturya üniversite sayfası yok) | 0.37 MB, 7 sn | hayır |
| `DV1ehX_juVQ` | `campusgloball/2026-03-13_19-00-12_UTC_DV1ehX_juVQ.mp4` | Avusturya’da en çok neyi sevdi? | uni | avusturya | yurtdışındaki öğrenci/sunucu | şu an hiçbir sayfada (Avusturya üniversite sayfası yok) | 0.64 MB, 6 sn | hayır |
| `DWmXiecjLz-` | `campusgloball/2026-04-01_18-43-16_UTC_DWmXiecjLz-.mp4` | Malta’da hem İngilizce hem iş | ws | malta | ekip | `/work-and-study/`, `/work-and-study/malta/` | 1.67 MB, 13 sn | hayır |
| `DceIP4agShW` | `campusgloball/2026-08-25_17-03-26_UTC_DceIP4agShW.mp4` | İlk üç karar: bölüm, bütçe, dil | uni | genel | ekip | `/ulkeler/` | 1.87 MB, 42 sn | hayır |
| `DX7qX6Ts1Nb` | `campusgloball/2026-05-04_21-42-54_UTC_DX7qX6Ts1Nb.mp4` | Kabulden sonra: konaklama ve resmî işlemler | uni | genel | ekip | `/ulkeler/` | 2.23 MB, 25 sn | hayır |

Not: "N sayfa: ... ..." satırlarında ilk 4 sayfa yazıldı; tam liste build sonrası denetim çıktısından (scratch `audit.json`) alındı. `DVbnqcKjlmN` ve `DV1ehX_juVQ` şu an hiçbir sayfada görünmüyor: sitede Avusturya üniversite sayfası yok ve `/universite/` hub'ı Avusturya'dan yalnız ilkini gösteriyor. Bir `/universite/avusturya/` sayfası açılınca kendiliğinden çıkarlar; istenmezse veriden ve `public/`'ten silinebilir (yaklaşık 1 MB).

### Yerinde kalan 5 Avrupa Göç videosu

| id | kaynak dosya (campusglobal-instagram/) | başlık | hat | ülke | konuşan | göründüğü yerler (önizleme build, 2026-11-10) | boyut, süre | ses kısıldı mı |
|---|---|---|---|---|---|---|---|---|
| `DXkL5Hcgla2` | `avrupagoc.com (önceden vardı)` | YKS’de kazandı, Almanya’da okuyor | uni | almanya | öğrencimiz | `/universite/almanya/dortmund/`, `/universite/almanya/psikoloji/` | 0.98 MB, - | hayır (eski dosya) |
| `DaLPxATGQ8d` | `avrupagoc.com (önceden vardı)` | Almanya’da 3 farklı üniversiteden kabul aldı | uni | almanya | öğrencimiz | `/universite/almanya/dortmund/`, `/universite/almanya/muhendislik/` | 2.05 MB, - | hayır (eski dosya) |
| `DYfRb2fFFLO` | `avrupagoc.com (önceden vardı)` | 18 yaşında Almanya’ya geldi | uni | almanya | öğrencimiz | `/universite/almanya/`, `/universite/almanya/bolumler/`, `/universite/almanya/muhendislik/`, `/universite/almanya/uni-assist/` | 2.47 MB, - | hayır (eski dosya) |
| `DZ0LdR8khr0` | `avrupagoc.com (önceden vardı)` | Almanya’da dil şartsız yüksek lisans | yl | almanya | öğrencimiz | 17 sayfa: `/topluluk/referanslar-yl/`, `/universite/almanya/`, `/universite/almanya/basvuru-belgeleri/`, `/universite/almanya/basvuru-takvimi/` ... | 1.15 MB, - | hayır (eski dosya) |
| `DWwsuhzApnt` | `avrupagoc.com (önceden vardı)` | Antalya’dan Almanya’ya yüksek lisansa | yl | almanya | öğrencimiz | 14 sayfa: `/topluluk/referanslar-yl/`, `/universite/almanya/`, `/universite/almanya/basvuru-belgeleri/`, `/universite/almanya/basvuru-takvimi/` ... | 1.49 MB, - | hayır (eski dosya) |

## Hikâyeler (story halkası)

- `src/content/stories/de_lisans.json`: üç video slaytı (`DYDMggjxo5j`, `DaYH7yVDR8U`, `DaqL7zvAg41`). Metinler konuşmanın ve açıklamanın kendisinden; kart alıntısı Durmuşhan'ın kendi cümlesi ("Vize sürecinden sonra zaten 2-3 ay içinde buradaydım.", whisper dökümünden ve videodaki altyazıdan). `isSample: false`, `consent.written: false`: önizlemede görünür, üretimde gizli kalır (yazılı izin girilene kadar). Bu hikâye ana sayfada, `/iletisim/`, `/yuksek-lisans/almanya/`, `/universite/`, `/universite/almanya/` ve birkaç sayfada daha halkada.
- Şema: slayt artık ya `img` ya `video` (videoStories id) taşıyor (`content.config.ts`); `video` slaytında poster resim yerine geçer.
- Oynatıcı (`src/scripts/story-player.ts`): video slaytında 5,2 sn sayaç yerine video oynar, çubuk oynatmayı izler, video bitince sonraki slayta geçer; duraklatma (hover, görünmeme, sekme gizli, kullanıcı) videoyu da durdurur. Masaüstü hero'da sessiz, tam ekran görüntüleyicide (dokunuşla açıldığı için) sesli. Azaltılmış hareket tercihinde video oynamaz, poster kalır. Tarayıcıda denenmedi; davranış `tests/story-player-video.test.ts` ile DOM'da (medya metotları taklit edilerek) sınandı.
- Diğer 20 hikâye (gb, ie, mt, nl, us, lise, yaz, sertifika, wt, ws, veli) için uygun gerçek video yok; örnek olarak kaldı, üretimde gizli.
- Önizleme build'inde görünür metinde "Örnek görsel" geçen sayfa: 0 (script, style, template ve öznitelikler hariç tutularak 316 sayfa tarandı). Kalan örnek hikâyelerin `alt` ve `aria-label` metinlerinde geçiyor (izin verilen durum).

## ICEF: kaldırılanlar

| yer | ne kaldırıldı | birlikte temizlenen |
|---|---|---|
| `src/components/sections/MiniProofBar.astro` | "IAS #7081 / ICEF akrediteli acente" maddesi | `site` importu; liste boş kalınca bölüm hiç basılmıyor (üretimde artık yok, önizlemede örnek rakamlarla duruyor) |
| `src/components/sections/ProofStrip.astro` | "ICEF IAS #7081" hapı | `Pill` ve `site` importları, `icef` sabiti; sonuç yoksa sonuç satırı hiç basılmıyor |
| `src/components/sections/defaults.ts` | `parentGuarantees` içindeki "ICEF akrediteli acente (IAS #7081)." güvencesi | tipteki `verify` alanı |
| `src/components/sections/process/ProcessNotes.astro` | `verify` + ICEF kayıt bağlantısı / boşluk çipi kolu | `Ph` ve `site` importları |
| `src/pages/nasil-calisiyoruz.astro` | aynı güvence kolu ("Veliler için güvenceler") | `Ph` ve `site` importları; ızgara 4 sütundan 3'e |
| `src/components/chrome/Footer.astro` | "ICEF akrediteli acente, IAS #7081" satırı ve "Kaydı doğrula" satırı | `icefUrl` sabiti, yorumdaki ICEF |
| `src/components/sections/StoryCards.astro` | olgular satırındaki ICEF hücresi (ana sayfada kanıt panosu zaten var) | yorum |
| `src/pages/ofisler/index.astro` | hero güven maddesi "ICEF akrediteli acente, IAS #7081" | |
| `src/components/sections/Hero.astro` | yalnız eskimiş yorum ("Defaults: home = Google gap + ICEF") | |

Kalanlar: üst bar (`TopBar.astro`), kanıt panosu V1 ICEF kartı ve V2 olgular satırı (`ProofPanel.astro`), Hakkımızda sayfası künye satırı ve meta açıklaması (şirket tanıtım sayfası olduğu için bıraktım; istenirse tek satırla kalkar), dev sayfaları (`/dev/...`, yayına çıkmıyor). `Pill.astro` bileşeni dev sayfasında kullanıldığı için duruyor.

Testler: `tests/wp06-sections.test.ts` (ProofStrip ve MiniProofBar beklentileri, üretim modundaki eskimiş Hero ICEF beklentisi) ve `tests/chrome.test.ts` (footer boşluk anahtarlarından `site.icef.profileUrl`) güncellendi.

## Elenen adaylar (özet)

- Tarihli duyuru: `DfKgg8_x1Vo` (27 Kasım sınavı), `DfSV1TSxznE` (2027-2028 YL başvuruları), `DcELIeUNYHB` (IMAT 2026 takvimi), `Dbv6rokRbli` (kurucu Av. Bülent Kayan; "30 Eylül'deki IMAT sınavına kayıtlarımız devam ediyor"), `Db8jJTGDWgj` ("başvurular ağustos ayında kapanıyor").
- Fiyat, burs tutarı veya vaat: `DepeDTXxhTI`, `DePaPbAxQ_y`, `DeKTuoGxmb1` (8.000 € burs), `DZp096ZDY4D` (yurt 600 €), `DN3X-5exFxS` (300-400 € konaklama), `DWepIoKjCJb`, `DWUgYjZEWJo`, `DWCPLIpAkV8`, `DNTRbhdCjt8`, `DYfgaARk7zT` (bütçe rakamları), `DKZ7cQCMjGN` ("garanti"), `DTv3JHhglPL` ("0 Almanca ile").
- Avrupa Göç markası: `DQB2beXCCCE` (konuşmada "Avrupa Göç'ün hesabına ulaşabilirsiniz"), `DQP2HhrgvPD` (Avrupa Göç sitesi görünüyor), `DT05i84Ahru` (Avrupa Göç logosu), `DZppB0BtCqE` (Avrupa Göç referans linkli içerik üreticisi), `DNN_O9pCtBx`, `DOysnSaiAoA`, `DMGEaItiClR`, `DMfxiwmidW0` (Avrupa Göç dönemi).
- Lisanslı müzik + konuşma (sessizde anlamsız): `Dd_htx-oiui`, `DcQ3grSN9O4`, `Da0Q3GGtCif`, `DbDh4w0tnBD`, `DauvUkKtXN-`, `DR99p4CAmcG` (Sude'nin lisanslı müzikli ikinci kurgusu; orijinal sesli `DeL_pZbx8j5` seçildi), `DRpXQujCL9O`, `DQHeh_eguPb`, `DPML5T9AnsW`, `DOLz_56Ampm`, `DRXhDc6jIY0`, `DTa8hKGCiO_`.
- Yarışma, liste, meme: `DctePBhDE_K`, `DcTuOcnAObD`, `DbBkcVsiFVb`, `DZQCbuFEa_d`, `DYHdkcGlU0e`, `DXCqbqUDJXB`, `DWrpDRmiFyn`, `DVy9tUjDtkr`, `DT6GVBxgoV7`, `DTXVaJtAroU`, `DSVZ086goM1`, `DSp8xa-AsYN`, `DXXgCi5ggoU`, `DdKByKlgLmN`, `DTGmPRyCuYy`, `DZGRuXUxqdn`, `DUthcMBjCSX`, `DT-zaZcjO5D`, `DT2-77SAt24`, `DTyYQBiAiC_`, `Ddt8I8PoLty`, `DKXMG3WMHG4`, `DTs3161ghEu`.
- Canlı yayın (49 ve 55 dk): `DL-fkEktdWn`, `DL8DVSrCXiU`.
- 360x640 ve 720x900 olan 53 reel kural gereği değerlendirilmedi (aralarında Avusturya öğrencisi Ege, LUISS'te Cem, Sapienza mimarlık öğrencisi gibi iyi hikâyeler var; yüksek çözünürlüklü kopyaları bulunursa eklenebilir).

## Çekilecek videolar

Önizlemede bu sayfalarda video duvarının sonunda kesik çizgili "Çekilecek video" kartı var; üretimde görünmez, boşluk raporuna `video.<id>` anahtarıyla düşer (`videoGaps`, `src/data/videoStories.ts`).

| id | sayfa(lar) | video ne göstermeli | süre | tek satır senaryo |
|---|---|---|---|---|
| `dil-ogrenci` | `/dil-okullari/`, `/topluluk/referanslar-dil/` | Dil okulundaki bir öğrencimiz: okul, sınıf, konaklama, bir günü | 30-45 sn | "Ben ..., ... şehrinde dil okulundayım; sabah dersler, öğleden sonra ..." |
| `ingiltere-dil` | `/dil-okullari/ingiltere/`, `/ulkeler/ingiltere/` | Londra'da dil okulu öğrencisi: okul binası, sınıf, şehirde bir gün | 30-45 sn | "Londra'da ikinci haftam; seviye sınavından sonra ... sınıfına geçtim." |
| `lise` | `/lise/` | Yurtdışında lise okuyan öğrenci ve velisi birlikte | 45-60 sn | Veli: "İlk kaygımız ... idi"; öğrenci: "Okulda ilk ayım ..." |
| `yaz-okulu` | `/yaz-okulu/` | Yaz okulundan dönmüş öğrenci, program ve kamp anları | 30-45 sn | "Üç hafta ... şehrindeydim; sabah İngilizce, öğleden sonra geziler." |
| `macaristan-tip` | `/universite/macaristan/`, `/ulkeler/macaristan/` | Macaristan'da tıp okuyan öğrencimiz: kampüs, giriş sınavı deneyimi | 30-45 sn | "Debrecen'de tıp ... sınıftayım; giriş sınavına şöyle hazırlandım." |
| `polonya-ogrenci` | `/universite/polonya/`, `/ulkeler/polonya/` | Polonya'da okuyan öğrencimiz (şu an yalnız danışman videoları var) | 30 sn | "Varşova'da ... okuyorum; hazırlık yılında İngilizcemi B2'ye çıkardım." |
| `cekya-ogrenci` | `/universite/cekya/`, `/ulkeler/cekya/` | Prag'da okuyan öğrencimiz | 30 sn | "Prag'da ... bölümündeyim; başvuruda en çok ... işime yaradı." |
| `italya-yl` | `/yuksek-lisans/italya/` | İtalya'da yüksek lisans yapan öğrencimiz | 30-45 sn | "ALES'siz başvurdum; şimdi ... Üniversitesi'nde ... master yapıyorum." |
| `italya-vize` | `/ulkeler/italya/vize/`, `/rehber/italya-ogrenci-vizesi-randevusu/` | İtalya öğrenci vizesi: ön kayıt, randevu, evrak, pasaportu alma | 45-60 sn | "Universitaly ön kaydından sonra randevu şöyle alınıyor; dosyada şunlar olmalı." |
| `almanya-vize` | `/ulkeler/almanya/vize/` | Almanya öğrenci vizesi: randevu, bloke hesap, vize çıkışı (öğrenci veya danışman) | 45-60 sn | "Randevudan vizeye kadar ... hafta sürdü; bloke hesabı şöyle açtık." |
| `amerika` | `/ulkeler/amerika/` | Amerika'daki öğrencimiz (dil okulu ya da üniversite) | 30-45 sn | "New York'ta ... okuyorum; F-1 vize görüşmesinde bana ... soruldu." |

### Öğrenci deneyimi sayfaları (Görev 8, 2026-11-10)

Bu satırların `videoGaps` kartı yok (önizlemede yer tutucu görünmez); öğrenci deneyimi sayfalarında hiçbir reelin anlatmadığı bölümler için çekim listesi.

| sayfa | bölüm başlığı | video ne göstermeli | süre | öğrenciye tek satır soru |
|---|---|---|---|---|
| `/rehber/almanya-ogrenci-deneyimi/` | Dil hazırlığı: A1’den C1’e | Studienkolleg’e giden bir öğrencimiz: hangi kurs, giriş sınavı, bir günü (videolardaki öğrencilerin hiçbiri Studienkolleg’de değil) | 30-60 sn | "Studienkolleg’e nasıl girdin, sınava nasıl hazırlandın, şu an günün nasıl geçiyor?" |
| `/rehber/almanya-ogrenci-deneyimi/` | Almanya nasıl bir yer? Yurt, arkadaşlar ve destek | Bir öğrencimizin şehri ve günü: yurt odası, kampüs, market, ulaşım (şu an yalnız konuşan kafalar var, şehir görünmüyor) | 30-60 sn | "Şehrini ve bir gününü göster: sabah nereye gidiyorsun, akşam ne yapıyorsun?" |
| `/rehber/almanya-ogrenci-deneyimi/` | Bütçe: bir öğrencinin hesabı | Bir öğrencimiz aylık bütçesini kalem kalem anlatıyor: kira ya da yurt, bloke hesaptan çekilen tutar, market, sigorta (hiçbir reel rakam vermiyor) | 45-60 sn | "Bir ayda nereye ne harcıyorsun, bloke hesap ayına yetiyor mu?" |
| `/rehber/almanya-ogrenci-deneyimi/` | YKS’den Almanya’ya: başvuru nasıl ilerledi? | Kabulden vizeye kadar takvim: hangi ay başvurdu, kabul ne zaman geldi, vize ne kadar sürdü (reeller yalnız sonucu söylüyor) | 30-60 sn | "Başvurudan Almanya’ya inene kadar hangi adımı hangi ay attın?" |
| `/rehber/italya-ogrenci-deneyimi/` (yazılmadı) | Başvuru ve IMAT süreci | Bir öğrencimiz başvuru takvimini ve IMAT’a hazırlığını anlatıyor: hangi ay başvurdu, nasıl çalıştı, sonuç ne zaman geldi | 30-60 sn | "Başvurudan IMAT sonucuna kadar hangi adımı hangi ay attın, nasıl çalıştın?" |
| `/rehber/italya-ogrenci-deneyimi/` (yazılmadı) | Varış ve ilk haftalar | Bir öğrencimizin İtalya’daki ilk haftaları: varış, ilk resmî işlemler, yurt ya da ev bulma | 30-60 sn | "İtalya’ya indiğin ilk hafta neler yaptın, seni en çok ne şaşırttı?" |
| `/rehber/italya-ogrenci-deneyimi/` (yazılmadı) | Şehir ve günlük yaşam | Bir öğrencimizin şehri ve bir günü: kampüs, ders, ulaşım, akşam | 30-60 sn | "Şehrini ve bir gününü göster: sabah nereye gidiyorsun, akşam ne yapıyorsun?" |
| `/rehber/italya-ogrenci-deneyimi/` (yazılmadı) | Burs ve masraflar | Bir öğrencimiz bursunu ve aylık masrafını anlatıyor: burs başvurusu, kira ya da yurt, market | 45-60 sn | "Burs için ne yaptın, bir ayda nereye ne harcıyorsun?" |

Not: sitede İtalya’dan yalnız bir öğrenci reeli var (`DeL_pZbx8j5`, Sude); arşivde siteye alınmamış üç kısa İtalya öğrenci reeli daha var: `DRho3tuAgnA`, `Da0Q3GGtCif`, `DSQFnPcAn4r`.

Ek öneri (kart yok): kurucu Av. Bülent Kayan'ın İtalya tıp videosu (`Dbv6rokRbli`) tarih içerdiği için elendi; tarihsiz yeni bir kurgu `/universite/italya/tip/` için iyi olur.

## Doğrulama (2026-11-10, Node 24.17.0, önizleme modu)

- `npm run check`: 0 error, 0 warning, 1 hint (`tests/lead.test.ts` içindeki kullanılmayan `isProd`, bu işten önce de vardı).
- `npm run test`: 25 test dosyası geçti; 411 test geçti, 7 atlandı (418). Yeni: `tests/video-stories.test.ts` (9 test: her videonun üç dosyası, boyut sınırı, `videosFor` kuralları, önizleme/üretim kartı), `tests/story-player-video.test.ts` (3 test).
- `DEPLOY_ENV=production` ile `tests/wp06-sections.test.ts`, `tests/chrome.test.ts`, `tests/video-stories.test.ts`: geçti.
- `npm run build`: 316 sayfa, build-redirects OK.
- `npm run check:seo`: check-seo, check-jsonld, check-links, check-placeholders OK (316 sayfa; yalnız önceden var olan uyarılar).
- Üretim build'i (`DEPLOY_ENV=production astro build`) bu işten bağımsız bir hatayla düşüyor: `/404` sayfasında `href(): "/cerez-politikasi/" is not built in this environment`. Bu yüzden üretim kapısı build ile değil birim testleriyle doğrulandı.
- Tarayıcıda hiçbir şey açılmadı (kural gereği); video oynatma, ses ve görünüm gerçek tarayıcıda denenmedi.

## Açık sorular

- `de_lisans` hikâyesi ve video duvarındaki öğrenciler için yazılı izin kaydı yok; hikâye üretimde izin girilene kadar gizli. Video duvarı ise üretimde de görünür (2026-11-05 kararıyla aynı düzen).
- `DS3JCDiAi0-` ve `DSdJO2Ggt5V` videolarında marka yok, ama Instagram açıklamaları "Avrupa Göç İtalya olarak" diyor; `DM-tuthCUb4` ses kaydı Instagram'da `avrupagoc` hesabına ait görünüyor (video Campus Global hesabında).
- "Orijinal ses" metadata'sı, kurguda eklenmiş arka plan müziğini dışlamaz; özellikle `DNdsuz3M-X1` (ses bilgisi boş) ve `DU3kmfqDH3M` kulakla kontrol edilmeli.
- Hakkımızda sayfasındaki ICEF künyesi kalsın mı?
