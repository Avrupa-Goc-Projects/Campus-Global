# Sally eleştirisi: dört yön, "neler yanlış"

Hazırlayan: Sally (UX), 2026-11-03. Salt okunur inceleme; hiçbir mockup dosyası değiştirilmedi.
Persona gözüyle bakıldı: Ece 17 (ailesiyle birlikte karar veriyor), Mert 24 (yüksek lisans, bütçe ve IELTS kaygısı), Ayşe Hanım (15 yaşındaki çocuğu için yaz okulu, güvenlik kaygısı), Burak 28 (çalışarak dil okulu).

## Yöntem ve sınırlar (önce bunu oku)

- Her ana sayfa 390 ve 1440 genişlikte baştan sona görüldü. 390'da 0.7 ölçekli "contact sheet" (4 sütun yan yana, aynı sayfa farklı kaydırma ofsetleri) ile, 1440'ta 0.43 ölçekle. Küçük ölçekte metin okunur ama ince kenar/gölge ayrıntısı değil. Sayfa iframe'i 12000px yüksek verildiği için kaydırmayla tetiklenen açılışlar (scroll reveal) ve sabit çubuklar bu görüntülerde yoktur; sabit çubukları ayrıca 390x844 gerçek görünümde DOM'dan ölçtüm.
- Ölçümler (390x844, getComputedStyle/getBoundingClientRect): H1 konumu, ilk ekranda CTA, sabit öğeler, 40px altı dokunma hedefleri, 12px altı metin, `[veri:` ve "örnek" sayıları. Sayılar benim ölçümüm; yorumlar benim çıkarımım.
- İç sayfalar: A (yaz-okulu/guvenlik, universite/almanya), C (yaz-okulu/guvenlik, universite/almanya), D (yaz-okulu/guvenlik, universite/almanya) için ilk ~5600px. B için yalnız universite/almanya (tamamı). B için ikinci iç sayfa İNCELENMEDİ.
- Etkileşim: yalnız C "Nasıl çalışıyoruz" sekme geçişini (Veliyseniz) tıklayıp ölçtüm. Dokunmatik kaydırma hissi, animasyon zamanlaması, gerçek telefonda performans denenmedi.
- B İNCELEME SIRASINDA DEĞİŞTİ: açık/yumuşak geçiş geri alındı (koyu zemin, zigzag, eski geometri), sonra başka bir tasarımcı mobil düzeni yeniden ekledi. İlk baktığımda B mobil sayfası ~10.400px ve düzdü (raylar yok); son ölçümde 7910px ve raylı. B bulguları son hâle göre yazıldı; mobil bulguları hâlâ değişiyor olabilir. Açık/yumuşak geçişin karşılaştırma bölümü, koordinatörün güncellemesi üzerine yazılmadı.

## Ortak ölçüm tablosu (390x844, ana sayfa)

| | A | B | C | D |
|---|---|---|---|---|
| Sayfa yüksekliği | 8617 | 7910 (son hâl) | 11524 | 12137 |
| H1 üst kenarı (y) | 186 | 214 | 362 | 177 |
| İlk ekranda "Ücretsiz danışmanlık" (y) | 445 | 451 | 590 | 420 ve 786 (sabit çubuk) |
| 40px altı dokunma hedefi | 8/62 | 6/97 | 25/109 | 11/174 |
| 12px altı metin düğümü | 0 | 3 | 41/289 | 3 |
| `[veri:` yer tutucu sayısı | 20 | 17 | 20 | 16 |
| "örnek" etiketi sayısı | 0 | 0 | 19 | 5 |
| Yatay taşma | yok | yok | yok | yok |

## Yönler arası ortak sorunlar

**K1 (P0) Formlarda ÖNCEDEN DOLDURULMUŞ, KIRMIZI HATA durumu (A, B, C).**
- Nerede: A `#danismanlik` formu (`value="0532 418 27"`, "Numara eksik görünüyor"), B `#form` (`value="0532 41"`), C alt form (`value="0532 12"`, üç yerde hata metni, `aria-invalid="true"`). Doğruladım: HTML'de statik. D'de yok, D'nin formu temiz.
- Neden kötü: sayfaya ilk gelen kişi, henüz hiçbir şey yazmadan kırmızı hata görüyor. Mockup'ı başkalarına gönderiyoruz; "form bozuk" izlenimi veriyor. Ece'nin ailesi ve Ayşe Hanım için "bu firma kendi formunu çalıştıramıyor" sinyali.
- Çözüm: varsayılan durum boş ve nötr olsun; hata durumu yalnız `blur` sonrası ya da ayrı bir "durumlar" sayfasında gösterilsin. `value` ve `aria-invalid` kaldırılsın. Tek satırlık düzeltme, dört yönün üretici dosyalarında.

**K2 (P1) İlk ekranda H1'e kadar "krom" fazla (şerit + üst bilgi + inceleme bandı).**
- Neden: 390x844'te H1 üst kenarı A 186, B 214, C 362. B'de inceleme bandı ~4 satır (~88px, ekran görüntüsünden tahmin) + güven şeridi 37px + header 65px, yani ~190px (ekranın %22'si) H1'den önce. B'de marka fikrinin kendisi (küp) ilk ekranda ancak ~160px görünüyor (y~680'den başlıyor).
- Çözüm: inceleme bandı mobilde tek satır ya da küçük "Yön B" hapı (dokununca açılsın), kapatınca hatırlansın (`sessionStorage` yeterli). Güven şeridi (ICEF + telefon) header'ın içine ya da kaydırınca gizlenir hâle gelsin.

**K3 (P1) Yer tutucu yoğunluğu ve tutarsız veri dili.**
- Nerede: `[veri:` sayıları A 20, B 17, C 20, D 16. Kanıt bölümleri hep aynı görünümde: kesikli amber çipler. C'de aynı olgu iki farklı biçimde: kanıt panosunda örnek rakamlar (12.497+, %96, 4,9), üç bölüm sonra "Gidenler anlatıyor" altında aynı olgular `[veri: öğrenci sayısı]` çipi.
- Neden kötü: başka insanlar tasarımı değerlendirecek; yer tutucu duvarı "bitmemiş" okunuyor, güveni ölçemiyorlar. Tutarsız dil, hangisinin sahte hangisinin eksik olduğunu bulanıklaştırıyor.
- Çözüm: sayfa başına TEK olgu seti ve tek anlatı: ya hepsi doldurulmuş örnek (tek sitewide açıklama satırıyla), ya hepsi yer tutucu. Önerim: dolu örnek, çünkü kullanıcı daha önce "dummy içerik olabilir" dedi.

**K4 (P1) Müşteriye dönük metne "süreç" dili sızmış.**
- Nerede: D "Sayılar canlı sitedeki gerçek listelerden gelir. Henüz elimizde olmayan veriler sarı kesikli alanlarla işaretlidir." (Neden Campus Global bölümü altı), "Gerçek öğrenci hikâyeleri ve izinleri alındıktan sonra burada yer alacak" (topluluk bölümü), "Bu bir tasarım önizlemesidir; form bilgi göndermez" (form). Her yönde 2-4 satırlık "Yön X: ..." inceleme bandı da buna girer.
- Çözüm: bu cümleler tek bir "Önizleme notu" bileşenine (katlanabilir) taşınsın; bölüm içi metin yalnız müşteriye konuşsun.

**K5 (P1) Dokunma hedefi ve küçük yazı.**
- Ölçüm: C 25/109 hedef 40px altı, 41/289 metin 12px altı ("örnek" etiketi 10.56px x8, "Elinize geçen" 11.5px x10, halka etiketleri 11.5px). A 8/62, D 11/174, B 6/97.
- Çözüm: `.link-quiet`, çip, akordeon ve footer bağlantıları `min-height:44px`; etiketler en az 12px (üstü kullanılırsa yalnız büyük harfli kısa etiket).

**K6 (P2) Persona yolları: Burak'ın ve Mert'in yolu gömülü; hiçbir yönde fiyat sinyali yok.**
- Burak (çalışarak dil okulu): A ve D'de Work & Study menüde/kartta var; C'de yalnız "Başka bir yol mu arıyorsun? Work & Study, Diploma..." satır içi küçük bağlantılar. B'de "Kariyer ve deneyim" ailesi 4. kartta (kaydırmadan görünmüyor).
- Mert: hiçbir ana sayfada IELTS ya da bütçe aralığı yok; maliyet tabloları iç sayfalarda `[veri]` çipleri. A'nın "Ne ödersiniz" satırı tek istisna ve bu, A'nın en güçlü farkı.

## Yön A, Net Rota

İlk ekran dört yönün en netidir: H1 186'da, CTA 445'te, ikinci eylem metin bağlantısı, güven satırı tek. İç sayfalar (güvenlik, Almanya) editoryal ve sakin, Ayşe Hanım için "Sigorta kalemleri / Net poliçe, açık iletişim hattı" özetiyle en ikna edici olanlardan.

**A1 (P1) `#kanit` ("Öğrencilerimiz anlatıyor") yarım ekranlık kesikli kutu yığını.**
- Nerede: 390'da hikâye bölümü; fotoğraf kutusu, "öğrenci yorumu" kutusu, 230px'lik "öğrenci videosu" kutusu, altında ad/program çipleri, altında 4 rakam kutusu (üçü yer tutucu).
- Neden: A'nın en bitmemiş görünen bölümü; C ve D'nin doldurulmuş kanıtının yanında A zayıf kalıyor.
- Çözüm: iki dolu örnek alıntı (tek açıklama satırıyla), video kutusu 16:9 posterli, rakamlar tek satır.

**A2 (P1) `#rota` rayı, A'nın tek farkını (ne ödersiniz) kaydırmanın arkasına koyuyor.**
- Nerede: 390'da 5 adımlı yatay ray; ilk kart tam, ikincisi yalnız kenar. "Ne ödersiniz" satırı her kartın alt hücresi; hangi adımda ne ödeyeceğini görmek için 5 kart kaydırmak gerek, sayaç ve ilerleme yok.
- Çözüm: ray üstüne "1 / 5" sayacı ya da raydan ÖNCE 5 küçük çipten oluşan tek satır özet (Ücretsiz > ... > ...). Ödeme sütununu bölüm başlığının hemen altına özet olarak al, ray ayrıntı kalsın.

**A3 (P2) Hero fotoğrafı (cam cepheli kampüs, "Temsili kampüs fotoğrafı") Almanya/İngiltere vaadiyle uyuşmuyor.**
- Ece ve Mert için ilk görsel Amerikan görünümlü bir bina. Çözüm: Almanya/İngiltere/Malta kolajı ya da kişi odaklı bir foto.

**A4 (P2) Desktop 1440 temiz ama marka kimliği zayıf.** Logo dışında A'yı A yapan şey tipografi ve çizgi; yan yana bakan biri B/C/D'ye göre "daha az hatırlanır" bulabilir. Çözüm: rota çizgisini hero'ya (başlık altında) taşı.

## Yön B, Küp (geri yüklenen koyu hâl)

Güçlü yanı: marka motifi ve montaj fikri en kimlikli olan bu; Almanya iç sayfası içerik ve "Bu sayfada" içindekiler ile çok iyi. Açık/yumuşak geçiş karşılaştırması isteğiniz üzerine yazılmadı; geri alındığı için ona ait bulgular geçersiz.

**B1 (P1) İlk ekranda marka fikri görünmüyor.** 390x844'te inceleme bandı + şerit + header ~190px yer kaplıyor, H1 214'te, küp animasyonu y~680'den başlıyor (ilk ekranda yalnız ~160px). Çözüm: K2'deki krom azaltma; hero'da `padding-top` 24px; küpü H1'in sağına değil üstüne küçük (ör. 160px) al ya da başlığı küçült.

**B2 (P1) Mobil "Nasıl çalışıyoruz" rayında kart çerçevesi yok; sağ kenarda bir sonraki adımın logo parçası yetim bir grafik gibi görünüyor.** Şu an 587px, adımlar koyu zeminde boş akıyor. Ayrıca `.is-new` montaj animasyonunun yatay ray içinde tetiklendiğini DOĞRULAMADIM (IntersectionObserver `.steps` konteynerine bağlı; ray kaydırılınca parçaların sırayla gelip gelmediğini kimse sınamadı). Çözüm: her adıma hafif çerçeve (`1px rgba(255,255,255,.14)`, 16px yarıçap), 84vw kart, "1 / 5" sayacı; montajı adım kartı görüşe girince tetikle.

**B3 (P1) "Gidenler anlatıyor": 5 düz siyah altıgen oynat düğmesi, posterli değil.** Ölü/yüklenmemiş video gibi görünüyor, yanında siyah alıntı kartı ve `[veri: öğrenci adı]` çipleri. En çok güven vermesi gereken öğe en boş. Çözüm: altıgenin içine kişi fotoğrafı (posterli), oynat düğmesi küçük köşe rozeti.

**B4 (P2) Mobilde sayfanın ~%40'ı koyu bant, 6 zigzag kenar aynı 13px diş.** Kullanıcı "restyle etme" dedi; bu yüzden yalnız ölçek önerisi: 390'da diş yüksekliği 8px'e insin, böylece mekanik ritim azalır. Renk ve geometri değişmesin.

**B5 (P2) ICEF satırı ilk görünümde iki kez** (güven şeridi ve hero güven satırı). Birini kaldır.

**B6 (P2) Almanya iç sayfasında maliyet bölümü 6 `[veri]` çipi.** Ece'nin ailesi ve Mert'in en çok okuduğu yer boş çiplerden ibaret. Çözüm: örnek aralıklarla doldur (örneğin "Harç: dönem başına örnek aralık"), tek açıklama satırı.

**B7 (P2) Desktop program ızgarası 3/3/4 eşit olmayan sütun; sol altta boşluk.** Küçük, ama ilk izlenimde "yarım kalmış" hissi.

## Yön C, Hikâye (yenilenen "Nasıl çalışıyoruz" dahil)

C'nin en güçlü yanları: hikâye halkaları, "Sen hangi yoldasın?" anketi, Ayşe için iç sayfada "Aklınıza en çok ne takılıyor?" anketi ve masaüstü hero'su. Sorunlar dengesiz: çok kanıt, az netlik.

**C1 (P0) İlk ekran: H1 aşağıda ve ne iş yaptığınızı söylemiyor.**
- Nerede: 390x844'te 3 satırlık inceleme bandı + şerit + header + "Bizimle gidenlerin hikâyeleri" rayı (4 halka, her birinde "örnek" rozeti) H1'den ÖNCE geliyor; H1 y=362'de, CTA y=590'da. H1 "Gidenlerden dinle, sonra kendi planını yap." içinde "yurtdışı" ya da "eğitim" kelimesi yok; kategori yalnız alt metinde.
- Neden: Ayşe Hanım ve Ece'nin ailesi arama sonucundan geliyor; ilk gördükleri "örnek" etiketli yabancı yüzler. İç sayfalarda da aynı (güvenlik sayfasında hikâye rayı H1'den önce).
- Çözüm: raydan önce H1 + CTA gelsin (ray hero'nun altına ya da CTA'dan sonraya); H1'e kategori ekle: "Yurtdışı eğitimde gidenlerden dinle, sonra kendi planını yap." ya da alt başlık üst satırda "Yurtdışı eğitim danışmanlığı" eyebrow'u.

**C2 (P1) "Nasıl çalışıyoruz": mini logo parçalarının "tamamlanma" fikri okunmuyor.**
- Ölçüm/gözlem: `svg.step-mark` 36x38px, her adımda parça sayısı 1,2,3,4,5 (doğruladım, panel başına iki kez, DOM'da doğru). Ama kesikli yuva çizgileri `#ABCEDC` ile `#ECFAF7` üstünde neredeyse görünmüyor, marka parçası pill'in sol kenarına yapışık. Sonuç: beş küçük rastgele ikon; "logo kendini tamamlıyor" hissi bir bakışta gelmiyor. B'de 64px ve düzenli hizalı olduğu için okunuyordu.
- Çözüm: mini logoyu 44-48px yap, pill sol iç boşluğu 12px; yuva çizgisi `#7FB5C4`, 2px; adım pill'inin altına ince 5 parçalı ilerleme çizgisi (dolu/boş segment) ekle. Montaj animasyonu zaten var, görsel olarak fark edilir olması yeter.

**C3 (P1) Bölüm çok uzun ve C sayfayı uzatan tek yön.**
- Ölçüm: öğrenci panelinde bölüm yüksekliği ~2567px (sayfanın %22'si), veli panelinde sohbet 1650px. Mobil geçiş sonrası C 11349 > 11524px, A/B/D kısaldı. Masaüstü 1440'ta sohbet sağ sütunda, solda sekmeler ile "Ailen de sürece katılsın mı?" kartı arasında ~300px boşluk.
- Çözüm mobil: R2 deseni, tek aktif adım ve altında 5 adımlık segment (içerik silinmez, gizlenir; `[hidden]` değil `max-height` geçişiyle); çıktı çipleri tek satır yatay şeritte. Çözüm masaüstü: sol sütun `position:sticky; top:96px`, not kartı sekmelerin altına.

**C4 (P1) Kanıt dört yüzeyde tekrarlıyor, rakamlar çelişiyor.** Hero halkaları, kayan sonuç şeridi, "Kanıt panosu" (12.497+ / %96 / 4,9 / 6) ve "Gidenler anlatıyor" (4 video kartı + aynı olguların `[veri]` çipli hâli). Destinasyonlardan önce 4 ayrı kanıt yüzeyi; "Nereye gitmek istersin?" bölümüne sayfanın ~%61'inde (y~7000) ulaşılıyor. Çözüm: "Gidenler anlatıyor" ile "Kanıt panosu"nu tek bölümde birleştir, ticker'ı hero altına bırak, halkaları yalnız hero'da kullan.

**C5 (P1) Küçük yazı ve "örnek" gürültüsü.** 19 "örnek" geçişi (8 tanesi 10.56px rozet), 41 metin düğümü 12px altı. Kullanıcının daha önceki kuralı: tek sitewide açıklama satırı, her öğede rozet değil. Çözüm: rozetleri kaldır, hero rayının altına tek satır "Hikâyeler ve rakamlar örnektir" bırak.

**C6 (P2) Veli sekmesinde "Baştan yazılı, sonradan sürpriz yok" baloncuğu gizli (yükseklik 0, doğruladım).** Tasarım kararı (veli notu kartı zaten güvence veriyor) ama "gizli maliyet" kaygısı en çok Ayşe Hanım'da; tam o kitle satırı görmüyor. Çözüm: velide kısa varyant: "Ücret ve sözleşme baştan yazılı, ailenle paylaşılır."

**C7 (P2) İç sayfalardaki sohbet adımlarında mini logo YOK** (ana sayfada var). Tutarsızlık: Almanya iç sayfasında "Almanya için adım adım" sohbetinde düz numara pill'leri.

**C8 (P2) Çıktı baloncukları ("Elinize geçen") dosya eki gibi görünüyor ama dokunulamıyor.** Kenarlık ve ikon "düğme" ipucu veriyor. Çözüm: ya örnek dosyayı açan küçük bir önizleme (modal) ya da kenarlığı sakinleştir (kenarlık yerine yalnız dolgu).

**C9 (P2) H1 satırlarının beyaz "işaretleyici" arka planı** mint panelde mobilde pürüzlü (satır sonları farklı uzunlukta). Çözüm: `box-decoration-break: clone`, yatay boşluk 6px, ya da vurguyu yalnız ikinci satıra ver.

## Yön D, Rehber

İç sayfalar (güvenlik, Almanya) güçlü: "Hızlı bakış" alt menüsü, 5 adımlı başvuru planı (logo parçalarıyla), dürüst "Neyi vaat etmiyoruz? Garanti yok" bloğu (güven için doğru hamle). Form temiz (K1'den muaf).

**D1 (P0) Uzunluk ve tekrar: 12.137px, form sayfanın ~%73-80'inde (y~8800-9700).**
- Nerede: ana sayfada 13 bölüm; "Aynı masada, net karar" rakamları, "Üç fırsat", "Öğrenci hizmetleri", "Araçlar", "Rehberler", "Popüler bölümler", "Eğitim yolculuğu" hep 3-6 küçük kartlık "ne sunuyoruz" kümeleri. Mobil geçişten sonra bile en uzun yön (A'dan %40, B'den %53 uzun).
- Neden: Burak ve Mert gibi hedefe giden kullanıcı ilk iki ekrandan sonra aynı türden kartlar arasında kayboluyor; son "form" çok derinde (sabit çubuk kurtarıyor ama sayfa "gezinme" değil "arama" sitesi gibi).
- Çözüm: "Üç fırsat" + "Öğrenci hizmetleri" + "Araçlar" tek "Yardımcı araçlar" rayına; "Popüler bölümler" arama kutusunun altındaki çiplerle birleşsin; "Rehberler" ve "Eğitim yolculuğu" tek bölüm. Hedef <9.000px.

**D2 (P1) Bulucu, persona uyumsuz.** Hero'daki "Program bul" kartının ilk alanı "Bölüm veya konu (Örneğin: Psikoloji)": Ece (17) ve Burak (dil okulu) için erken bir soru; segment (lise/üniversite/yüksek lisans/dil okulu/çalışarak) seçimi yok. Çözüm: ilk satır 5 çipli segment, ikinci alan yalnız Üniversite/Yüksek lisans seçilirse açılsın.

**D3 (P1) İlk ekranda aynı CTA iki kez.** Hero "Ücretsiz danışmanlık al" (y=420) ve sabit alt çubuk "Ücretsiz danışmanlık" (y=786) aynı anda görünüyor. R1/R2 deseni: hero geçilmeden sabit çubuk yok. Çözüm: sabit çubuk hero CTA'sı görüşteyken gizli.

**D4 (P1) Müşteriye dönük metinde süreç dili** (K4'e bak): bu yönde en yoğun.

**D5 (P2) Hero: fotoğraf logo penceresinde çok küçüldü; çevresinde altıgen, üçgen, nokta, yüzen "Ücretsiz ön görüşme" kartı ve "Örnek görsel" çipi.** Bir kişi fotoğrafı (güven unsuru) yerine dekor öne çıkıyor. Çözüm: pencereyi büyüt (ekran genişliğinin %75'i), yüzen kartı ve çipi kaldır (CTA zaten üstte).

**D6 (P2) Dokunma hedefi** 11/174 (özellikle "Sık aranan" çipleri 34-36px).

## Çapraz yön, özet öneri: "ilk ekran sözleşmesi"

Her yönde şu dördü aynı olsun (kimlik değişmeden):
1. H1'den önce en fazla ~120px krom (inceleme bandı tek satır/katlanabilir).
2. H1 kategori kelimesini ("yurtdışı eğitim") ilk 6 kelimede söylesin (C eksik).
3. İlk ekranda TEK birincil CTA (D'de ikilenmiş), ikincil eylem metin bağlantısı.
4. Formlar boş ve nötr açılsın (K1).

## Öncelik özeti

- P0: K1 (öntanımlı hata durumu, A/B/C), C1 (C ilk ekranı), D1 (D uzunluğu).
- P1: K2, K3, K4, K5, A1, A2, B1, B2, B3, C2, C3, C4, C5, D2, D3, D4.
- P2: K6, A3, A4, B4-B7, C6-C9, D5, D6.

Dosya: `imports/sally-critique.md`. Dokunulmayan: `mockups/site/*`.
