# YouTube kanalından yeni videolar ve gerçek hikâyeler (2026-11-12)

Dal `seo-growth`, yerel commit; push ve deploy yok. Kaynaklar: Campus Global'in YouTube kanalı (`https://www.youtube.com/@campusglobaltürkiye`, 3 uzun video + 70 short) ve `campusglobal-instagram/` arşivindeki 53 düşük çözünürlüklü reel (360x640, 720x900). Seçim ve teknik kurallar doc 70 ile aynı; tek fark: "yalnız 720x1280" kuralı yerine "YouTube kopyası 720x1280 ve üstüyse o kullanılır, daha iyi kopyası olmayan 360x640 reel yalnız küçük duvar kartında ve kaynak boyutunda (büyütmeden)".

## Özet

- Listelenen: YouTube'da 73 video (yalnız metadata, `yt-dlp -j`). 57'si Instagram'daki bir reelin kopyası (açıklama, süre ve döküm eşleşmesi), 16'sı yalnız YouTube'da. 23'ü sitede zaten 540x960 duruyor.
- Kısa liste: 28 (YouTube'dan indirilen 23 + daha iyi kopyası olmayan 5 düşük çözünürlüklü Instagram reeli). Hepsine 4 karelik kontak sayfası ve 1 sn aralıklı kare ızgarası ile bakıldı; YouTube kopyaları yerelde whisper large-v3-turbo (whisper.cpp, Türkçe) ile yeniden yazıya döküldü.
- Eklenen: 13 video (`public/videos/stories/`, her biri `.mp4` + `.webp` poster + `-t.webp` küçük resim). 10'u YouTube'un 1080x1920 kopyasından 540x960; 3'ü (İtalya) yalnız 360x640 olduğu için 360x640 kaldı.
- Eklenen boyut: 19,6 MiB (20,5 MB). `public/videos/stories` 62 MB'tan 81 MB'a çıktı (60 MB büyüme sınırının altında).
- Hikâyeler: 2 yeni gerçek hikâye (`at_lisans` Avusturya lisans, `de_yl` Almanya yüksek lisans). `de_lisans` ile birlikte 3 gerçek hikâye var; ana sayfada ilk üç sırada.
- İzin: sahibin 2026-11-12 tarihli onayıyla (öğrencilerden izin Campus Global tarafından alınmış) üç gerçek hikâyede `consent.written: true`, `date: 2026-11-12`, `ref: "owner confirmation 2026-11-12: consent obtained by Campus Global"`. Bu yüzden bu üç hikâye artık üretimde de görünür. Örnek hikâyelere ve `src/lib/gates.ts`'e dokunulmadı.
- `videoGaps`: kapanan yok (aşağıda neden).
- Instagram (adım 7): instaloader anonim çalıştı (giriş yok, bot kontrolü yok). İki hesapta da 2026-11-10'dan yeni video yok.

## Seçim yöntemi

1. Kanal `yt-dlp -j --flat-playlist` ile listelendi, her video için `yt-dlp -j` ile çözünürlük, yükleme tarihi, süre ve açıklama alındı. Instagram eşleşmesi: açıklamanın ilk 150 karakteri (difflib) ve süre farkı. Eşleşmeyen 16 video yalnız YouTube'da (`XKv0enjEJFA` açıklaması farklı olsa da konuşması `DXPnjHhDPqo` ile aynı).
2. Konuşan kuralı doc 70 ile aynı. Ek not: aynı kişinin iki videosu varsa ve birinin açıklaması "öğrencimiz/danışanımız" diyorsa, diğer video da öğrencimiz sayıldı (yüz, kıyafet ve mekân aynı): Ege (`6sLfcNwXYkw` açıklaması "bir öğrencimiz", `OUCVBwqht_8` aynı kişi), Batuhan (`TVKTVBVVK1s` açıklaması "danışanımız", `yZwMNmSygvQ` aynı kişi), Esra (`XKv0enjEJFA` açıklaması "Esra'nın azmi"; sitede öğrencimiz olarak duran `DXpiO2ujCUU` ile aynı kişi ve aynı mont). Atilla ve Kerem hiçbir açıklamada öğrencimiz denmediği ve Campus Global'i anmadıkları için `info`. `6quyFjWpJVc` konuşanı, sitedeki `DaOIDAZDr8O` videosundaki Psk. Caner Durdu (yüz karşılaştırması) olduğu için `team`; İrem İtegin (sitedeki `DM-tuthCUb4`) `team`.
3. Başlıklar konuşanın kendi sözünden ya da açıklamadan; ad soyadı yazılmadı.

## Teknik

- Video: doc 70 ile aynı. H.264 Main, 540x960 (360x640 kaynaklar 360x640), CRF 28, preset slow, 30 fps, `+faststart`, mono AAC 96 kbps, metadata silindi.
- `PLjzkV7JFog` CRF 28'de 3,51 MiB çıktı (test sınırı 3,5 MiB); iki geçişli 640k ile yeniden kodlandı: 2,97 MiB.
- `6quyFjWpJVc` 26,2. saniyede kesildi: son cümle Instagram'a özel çağrıydı ("yorumlara rehber yazın biz size ulaşalım"), sitede anlamsız. Başka kesme yok.
- Poster: webp q72, yüzün altyazıyla kapanmadığı bir kare (altyazılar hep göğüs hizasında). Küçük resim: 168x168 webp q75, yüze göre elle kırpıldı. ffmpeg'de libwebp olmadığı için kareler PNG çıkarılıp `cwebp` ile kodlandı.
- En büyük dosya `PLjzkV7JFog` 2,97 MiB; diğerleri 0,36 ile 2,07 MiB arası.

## Eklenen videolar (13)

| id | kaynak | başlık | hat, ülke | konuşan | göründüğü yerler (önizleme build) | mp4 boyutu, süre |
|---|---|---|---|---|---|---|
| `6sLfcNwXYkw` | YouTube 1080x1920 (Instagram `DUTeCV4jDCj` 360x640) | Bir yıl Türkiye’de okudu, şimdi Avusturya’da yapay zekâ | uni, avusturya | öğrencimiz (Ege) | `/universite/turkiye-uni-yurtdisi/`, `/rehber/yurtdisinda-okumak-icin-yks-sart-mi/`, `/topluluk/referanslar-uni/`, `/universite/` (duvar ve hikâye), `/iletisim/` ve ana sayfa (hikâye) | 1,61 MiB, 13 sn |
| `yZwMNmSygvQ` | YouTube (Instagram `DUYp2LwDIRq`) | Yıldız Teknik’i bıraktı, Avusturya’da yapay zekâ okuyor | uni, avusturya | öğrencimiz (Batuhan) | `/universite/turkiye-uni-yurtdisi/`, `/topluluk/referanslar-uni/` | 1,55 MiB, 11 sn |
| `OUCVBwqht_8` | YouTube (Instagram `DUqzDj5DDN7`) | Yeşil pasaportla geldi, vizeye Avusturya’da başvurdu | uni, avusturya | öğrencimiz (Ege) | `at_lisans` hikâyesi: ana sayfa, `/universite/`, `/iletisim/` | 1,24 MiB, 11 sn |
| `TVKTVBVVK1s` | YouTube (Instagram `DVMThgbDDgb`) | Avusturya’da en çok güvenliğe şaşırdı | uni, avusturya | öğrencimiz (Batuhan) | `at_lisans` hikâyesi: ana sayfa, `/universite/`, `/iletisim/` | 1,65 MiB, 11 sn |
| `l0pTt9I8WEk` | YouTube (Instagram `DUd66zuDOy2`) | Yeditepe’de bir yıl okudu, Avusturya’ya başvurdu | uni, avusturya | rozetsiz (Kerem) | `/universite/turkiye-uni-yurtdisi/` | 1,22 MiB, 11 sn |
| `hZvnWYmAEtw` | YouTube (Instagram `DUMKViOjNJM`) | Açık öğretimden Avusturya’ya, yapay zekâ okuyor | uni, avusturya | rozetsiz (Atilla) | `/universite/turkiye-uni-yurtdisi/` | 1,93 MiB, 21 sn |
| `OZ8dB3c865I` | YouTube (Instagram `DUi-RuMDHzE`) | Avusturya’da önce yurtta kaldı, şimdi evde | uni, avusturya | rozetsiz (Atilla) | şu an hiçbir sayfada (Avusturya üniversite sayfası yok; doc 70'teki `DVbnqcKjlmN` ve `DV1ehX_juVQ` gibi) | 1,42 MiB, 15 sn |
| `PLjzkV7JFog` | YouTube (Instagram `DW6_9b-jDOf`) | Aydın’dan Dortmund’a: iki kabul, şimdi dil kursunda | uni, almanya | öğrencimiz (soran "öğrencilerimizden", konuşan Campus Global'i anıyor) | 8 sayfa: `/universite/almanya/sartli-kabul/`, `/universite/almanya/dortmund/`, `/topluluk/referanslar-uni/`, `/universite/almanya/basvuru/` ... | 2,97 MiB, 34 sn |
| `XKv0enjEJFA` | YouTube (Instagram `DXPnjHhDPqo`) | Almancayı sertifika için değil, zevk alarak öğren | uni, almanya | öğrencimiz (Esra) | `/sinavlar/telc/`, `/sinavlar/testdaf-dsh/`, `/universite/almanya/basvuru/`, `/universite/almanya/basvuru-takvimi/`, `/universite/almanya/ucretsiz-universite/` | 2,07 MiB, 23 sn |
| `6quyFjWpJVc` | YouTube (Instagram `DXHxVypDFJf`) | İngilizce ve uygun bütçe: İtalya, Çekya, Polonya | uni, (ülkesiz) | ekip (Caner Durdu) | `/ulkeler/yurtdisinda-en-ucuz-universite/`, `/ulkeler/polonya-macaristan-cekya-karsilastirma/` | 1,85 MiB, 26 sn |
| `DSQFnPcAn4r` | Instagram 360x640 (YouTube'da yok) | LUISS’te işletme: grup projeleri ve firma araştırmaları | uni, italya | rozetsiz (Cem) | 22 sayfa: `/universite/italya/ozel-universiteler/` (iğneli), `/universite/italya/` ve İtalya üniversite sayfaları | 0,60 MiB, 14 sn |
| `DPjsUcfAsRp` | Instagram 360x640 (YouTube'da yok) | İtalya’da İngilizce mühendislik okunabilir mi? | uni, italya | ekip (İrem İtegin) | 24 sayfa: `/universite/italya/muhendislik/`, `/sinavlar/tolc-cent-s/` (iğneli), `/ulkeler/italya/`, İtalya üniversite sayfaları | 0,36 MiB, 8 sn |
| `DOi_Koogn8K` | Instagram 360x640 (YouTube'da yok) | İtalya’da mezun olduktan sonra iş aramak | uni, italya (yalnız iğneli) | ekip (İrem İtegin) | `/ulkeler/italya/ogrenciyken-calismak/`, `/rehber/mezuniyet-sonrasi-calisma-izni/` | 0,48 MiB, 13 sn |

Hiçbirinde ses kısılmadı: Instagram ikizlerinin hepsi `audio_type: original_sounds`; YouTube kopyalarının dökümünde ve kare ızgarasında müzik yok.

## Elenenler

Toplam 75: YouTube'dan 40 (sitede zaten olan 23 kopya sayılmadı), 53 düşük çözünürlüklü Instagram reelinden 35 (kalan 18'in 10'u YouTube kopyasıyla eklendi, 3'ü doğrudan eklendi, 5'i YouTube satırlarında elendi).

| kaynak | başlık | neden |
|---|---|---|
| YouTube `z4SrMDFTack` | Her Şeyden Uzakta Dil Okulunda | meme: dizi sahnesi ("kuru fasulye"), konuşan oyuncu, öğrencimiz yok |
| YouTube `IKqNQcrnUT0` | Yazın Dil Okulunda Biz | meme: film sahneleri, konuşma yok |
| YouTube `TbvYQmkLhrk` | Telefon Elimizden Düşmez Mesela | meme: TV programı kesiti |
| YouTube `qXiOv3iTHkQ` | Sen Ben İngiltere | meme: film sahneleri, ticari şarkı |
| YouTube `16ejOcHxPd8` | Orta Doğu Karışırsa İrlanda'ya Gidiyoruz | meme: başka hesabın uçak videosu, güncel olay şakası |
| YouTube `NvZ4yo_2sTw` | Bakalım Kalbinde Kim Varmış? | meme: çizgi film + ticari şarkı + stok görüntü |
| YouTube `j1p9_u6H_nA` | Yurt Dışında Dil Şartı Olmadan Okumak Nasıl Hissettiriyor? | meme: dizi sahneleri, ticari şarkı |
| YouTube `THYbur6--GM` | Yurt Dışında Üniversite Okumaya Gittiğimiz İlk Gün | meme: film sahnesi, müzik |
| YouTube `4BzoRHXfQLc` | Heyecandan Uyuyamadığımız Gece | meme: başka bir programın kesiti |
| YouTube `H2GPpA4bF8U` | 'İstersen Yurt Dışında Oku' Dedikten Sonraki Hayat | meme: çizgi film, müzik |
| YouTube `6_h7OwdmQhs` | YKS'de Kazandığın Bölümü Avusturya'da Ücretsiz Oku! | meme: TV kesiti + "What a Wonderful World" (ticari şarkı) |
| YouTube `oLpjDn-hDRQ` | Avusturya'da Üniversite Okumak Ücretsiz... | meme: futbol basın toplantısı kesiti |
| YouTube `3mzi9NgkqxA` | İbrahim Baharı Göremedi! | meme: televizyon dizisi sahnesi |
| YouTube `MmsPbSidfWE` (IG `DUJbLd-CNq9`) | Dubai'de Dil Okuluna Ne Diyorsun? | meme (alakasız şaka) |
| YouTube `BexH27gW3BE` (IG `DUOiBYpjEhz`) | Hayallerini Şu Şekil Minimize Edeceksin | meme |
| YouTube `onvzlM8eW34` (IG `DUWGNcNDN8P`) | Yövmiyeci Adam ve Malta Dil Okulu | meme, yalnız müzik |
| YouTube `ErztsD6o1SA` (IG `DUbP42ajDne`) | Yurt Dışında Yaşayanlar | meme, şaka rakamlar |
| YouTube `F0eJVYJ56fs` (IG `DVo0Kv1DCXL`) | İspanya'da Dil Okuluna Gitmek! | konuşmanın altında lisanslı müzik (`licensed_music`) |
| YouTube `HDKMqGSob_Q` (IG `DT2-77SAt24`) | Dil Okuluna Gidersek Bizim Hayat | doc 70'te meme olarak elenmişti (dans yarışması şakası) |
| YouTube `2M8T9AJKAnM` (IG `DZp096ZDY4D`) | My Dorm Experience in Germany | doc 70: fiyat (yurt 600 €) |
| YouTube `rj8Tsae1O7s`, `N5Q-xQ8PvDg`, `l_4gCevzOCA`, `B_GbQoVwKRM`, `SzWLXnPXsLg`, `VfTB2WWb8BA`, `ukvYMFKxfKY` | çeşitli | doc 70'teki ikizleriyle aynı neden: fiyat/bütçe rakamı, burs tutarı ya da tarihli duyuru |
| YouTube `Mk0G7QxI6Go`, `WDSxKSV12rI`, `xiT7GvvndSc`, `9hVgUsJbErQ`, `RRPwlXsSz6Y`, `Lyw9K0xIJ0Q`, `8my-MqNOzcc`, `0XPbfOSbVdo`, `1PUZ-LOVbeM`, `GCX3E_0aU68` | liste ve tahmin videoları | doc 70: yarışma/liste/meme |
| YouTube `xgSKw_mNz9Q`, `rStE6btKF0A`, `vFDzovy0OBw` | Avusturya şartları (4 dk), Viyana Üniversitesi tanıtımı (3 dk), Polonya şartları (6,6 dk) | yatay ve uzun: dikey kart duvarına ve 3 MB sınırına uymuyor. Avusturya ve Polonya sayfalarında YouTube gömmesi olarak iyi aday (bu işin kapsamı dışında) |
| geri kalan 23 YouTube short | sitede zaten var | aynı reel sitede 540x960 olarak duruyor (ör. `hcu05BbbV9U` = `DYDMggjxo5j`, `-s12IoR2Xb4` = `DYnRblvD0Mj`, `P2nsHxTUP8M` = `DXKjuVtEVNC`); yeniden kodlamak kazanç getirmez |
| IG `DNs6ckIRAr6` | Sapienza mimarlık öğrencisi | dosyada ses yok, Instagram'da lisanslı müzikle yayınlanmış; konuşmanın ne olduğu duyulamıyor, şüphede elendi |
| IG `DRho3tuAgnA` | Roma'da yapay zekâ master öğrencisi | lisanslı müzik + konuşma |
| IG `DNqVvahC-vw` | 55 yaşındaki danışan ve çocuğu | lisanslı müzik + konuşma |
| IG `DVtvILPDL_c` | Çekya'da tıp soru-cevap | lisanslı müzik + bütçe rakamı |
| IG `DOqtnLrgt8R` | İtalya'da İngilizce tıp | tarihli ("bu sene 17 Eylül'de") |
| IG `DNnVIx8N9Uc` | Almanya'da staj | konuşan belirsiz, 360x640, Almanya duvarları zaten dolu ve staj sayfası yok |
| IG `DSF3K9EAstB`, `DR4-3c9guZM`, `DSAqv2ugo2J`, `DTqbY1xAtRQ`, `DO1JpG5Atrj`, `DMnArpYs6xP`, `DI_2Wb5iQAg`, `DJMXZrACBsr`, `DNnw8ubCizG`, `DOTi6I1Agi8`, `DPEde_rAqx_`, `DObVFjDgjf-`, `DRFV4McglHi`, `DTI2agBApgg`, `DUEEriAjJK0` | çeşitli | Avrupa Göç markası (açıklamada ya da konuşmada) |
| IG `DNGPsXeC1Oq`, `DRVCy1hgr5n`, `DRZ-R5TAu4R`, `DSLAAEeAqgO`, `DVHL7bigr3w` | maliyet, burs, maaş | fiyat/tutar |
| IG `DN0o5bGRPk0`, `DcjKqsFO_vx` | başvuru duyuruları | tarihli duyuru |
| IG `DV_qHR_DB7H`, `DQcdYG6Ak4M`, `DQ4cNWEgkLF` | liste, tercih oyunu, film önerisi | yarışma/liste |
| IG `DN8XO7Sgt7Q`, `DPT6R7GghLw`, `DPcJloMip8W`, `DPujoewAuZb` | İtalya tanıtımları | lisanslı müzik + konuşma |

## Hikâyeler

- `at_lisans` (yeni, gerçek): Ege `6sLfcNwXYkw` (Başlarken), Ege `OUCVBwqht_8` (Süreçte), Batuhan `TVKTVBVVK1s` (Şimdi). Kart alıntısı Ege'nin cümlesi: "Orada okurken de buraya başvurdum ve ertesi sene buraya geldim." (iki ayrı whisper dökümünde ve videodaki altyazıda aynı). Künye: "Ege" (ad yalnız açıklamada; yaş ve şehir videoda söylenmiyor). `flag: ""`: sitede `at` bayrak kodu (`flag-codes.ts`, `flags.css`) yok ve bu dosyalar bu işin dokunmadığı bileşen/stil alanında; `public/flags/at.svg` var. Tasarım tarafı `at`'yi eklerse `flag` "at" yapılabilir. Hikâye: ana sayfa, `/universite/`, `/iletisim/`.
- `de_yl` (yeni, gerçek): Fırat `DY-f-3xCsso`, Fırat `DZ8EJBlgEHS`, Atacan `DYSmWe0Ab6E` (üçü de doc 70'te öğrencimiz olarak eklenmişti). Kart alıntısı Fırat'ın cümlesi: "Aslında hiç yorulmadım." (iki whisper dökümünde aynı). Künye: "Fırat, 25" (yaşını videoda söylüyor). Hikâye: ana sayfa, `/yuksek-lisans/`, `/yuksek-lisans/almanya/`, `/ulkeler/almanya/`, `/iletisim/`.
- `de_lisans`: yalnız `consent` güncellendi.
- Ana sayfa sırası (`homeOrder`): de_lisans 0, at_lisans 1, de_yl 2, yaz 3, nl_lisans 4, ie_dil 5, us_wt 6, veli 7. `mt_dil` ve `gb_yl` ana sayfa halkasından çıktı (`homeOrder: null`; iç sayfalarda duruyorlar). Ana sayfada 4 hikâye kartı kaldı: üç gerçek hikâye ve veli örneği (önizleme build'inde doğrulandı). Üretimde örnekler gizli olduğu için üretim ana sayfasında halka ve kartlarda üç gerçek hikâye görünür.
- Örnek kalanlar: gb, ie, mt, nl, us, lise, yaz, sertifika, wt, ws, veli. Dil okulu öğrencisi, lise, yaz okulu, İngiltere, İrlanda, Malta, Hollanda ve Amerika için gerçek video bulunamadı (dil okulu videolarının hepsi meme).
- Italya tıp: yalnız bir öğrenci videosu var (Sude); 2-3 olmadığı için hikâye yapılmadı.

## Diğer veri değişiklikleri

- `/topluluk/referanslar-uni/` video listesi (şemada en fazla 8): Ege, Batuhan ve Nursena eklendi; `DYKw5r5gUQ6`, `DXKjuVtEVNC`, `DXcYXk1jDaK` bu listeden çıktı (Almanya sayfalarında duruyorlar).
- Hikâye listeleri: `/universite/` (+at_lisans), `/yuksek-lisans/` ve `/yuksek-lisans/almanya/` (+de_yl), `/ulkeler/almanya/` (+de_yl), `/iletisim/` (gerçek hikâyeler öne).

## videoGaps

- Kapanan: yok. Yeni videoların hiçbiri listedeki boşlukları (dil okulundaki öğrencimiz, Londra dil okulu, lise, yaz okulu, Macaristan tıp, Polonya ve Prag'da öğrencimiz, İtalya'da yüksek lisans öğrencimiz, İtalya ve Almanya vizesi, Amerika) karşılamıyor. Nursena Dortmund'da dil kursunda ama üniversite şartlı kabulüyle; "dil okulu öğrencisi" boşluğunu kapatmaz. Cem (LUISS) lisans öğrencisi ve öğrencimiz olduğu doğrulanmıyor.
- Kalan: 11 boşluğun hepsi.

## Instagram (adım 7)

instaloader (uvx, giriş yapılmadan) ile denendi. `--reels` sekmesi anonim çalışmıyor ("Profile ... does not exist"); zaman akışı anonim çalıştı. `@campusgloball`: en yeni gönderiden başlayarak tarandı, 2026-11-10'dan yeni video yok (hiçbir dosya inmedi). `@campus.italya`: aynı şekilde tarandı (en eski taranan `DL8DVSrCXiU`), 2026-11-10'dan yeni video yok. Arşive bir şey eklenmedi.

## Doğrulama

- `fnm exec --using=v24.17.0 npm run verify`: çıkış 0 (astro check 0 hata; 33 test dosyası, 553 test geçti, 7 atlandı; build; check:seo).
- Önizleme build'inde yeni videoların göründüğü sayfalar yukarıdaki tabloda (dist taramasından).
- Tarayıcıda açılmadı; oynatma ve görünüm gerçek tarayıcıda denenmedi.

## Açık sorular

- `OZ8dB3c865I` (ve doc 70'teki iki Avusturya videosu) bir `/universite/avusturya/` sayfası açılana kadar hiçbir sayfada görünmüyor.
- `at` bayrak kodu tasarım tarafında eklenirse `at_lisans.json` içinde `flag: "at"` yapılmalı.
- Üç uzun yatay video (Avusturya şartları, Viyana Üniversitesi, Polonya şartları) için YouTube gömme bileşeni düşünülebilir.
