# Plan 0 raporu: anahtar kelime düzeni ve Almanya hikâye sayfası

Tarih: 10 Kasım 2026. Durum: her şey yerelde hazır, önizlemeye yayın için senin onayını bekliyor.

- **Senden 15 karar bekleniyor.** Hepsi 2. bölümde, numaralı ve kısa.
- **Önce bunlara bak:** 1) önizlemeye yayın, 2) mavi diploma sayfası, 3) video izinleri, 4) İtalya sayfası.
- **Kalan 11 karar** bunlardan sonra gelebilir. Birkaçı yalnızca bilgi, tek cümleyle cevap yeter.

## 1. Özet

- **Ne yapıldı:** Sitenin 299 sayfasının her birine bir arama kelimesi verildi (Semrush verisinden). Kelimeyi taşımayan başlıklar ve açıklamalar düzeltildi. 200 sayfada bir şey değişti, 89'unda başlık değişti.
- **Kontrol sayıları:** Otomatik bir kontrol sayfaları tarıyor. İlk taramada 241 ciddi, 263 küçük eksik çıktı. Şimdi 0 ciddi, 7 küçük. İlk taramada 299 sayfa vardı; yeni Almanya sayfasıyla 300 oldu. Derleme 317 sayfa üretiyor. Fark şundan: kontrol yalnızca hedef kelimesi olan içerik sayfalarına bakıyor.
- **Yeni sayfa:** `/rehber/almanya-ogrenci-deneyimi/`. Öğrencilerin kendi videoları yazının içine yerleştirildi (6 video metinde, 2 video sayfanın başında). Her alıntı, isim ve rakam videonun konuşmasından ya da açıklamasından alındı; bağımsız inceleme bunları tek tek karşılaştırdı. Sayfa canlı siteye çıkmıyor: öğrenci izni kaydedilene kadar yalnızca önizlemede görünür (2. bölüm, madde 5).
- **Yeni içerik:** 42 sık sorulan soru (SSS) ve 30 resmî kaynak kaydı eklendi. Almanya öğrenci vizesi tutarı gibi bir yanlış bilgi resmî nottan düzeltildi.
- **Otomatik koruma:** Kontrol artık her kontrol turunda (`npm run verify`) ve önizlemeye yayın komutunun içinde çalışıyor. Bir sayfa kelimesini kaybederse yayın durur.
- **Son tur düzeltmeleri:** Yıl kuralı genişletildi: başlıkta "2026/27" yazıyorsa 2027 de yazılmış sayılıyor. Almanya hikâye sayfası canlıdan tutuldu. Projenin paket listesindeki eksik iki kayıt eklendi. Bozuk bir başlık düzeltildi (lise mezunu sayfası). İki resmî not yeniden açılıp Almanya dil kursu tutarı netleştirildi. Birkaç küçük metin işi bitti.
- **Her şey yerelde:** Hiçbir şey commit edilmedi, önizlemeye ya da canlıya yayın yapılmadı. Canlı siteye dokunulmadı.
- **Son kontrol:** Tüm kontrol turu hatasız bitti (ayrıntı 4. bölümde).
- **Sıradaki adım:** Senin "önizlemeye yayınla" demen. Ondan önce aşağıdaki kararlara bak.

## 2. Senin kararını bekleyenler

En önemlisi başta. İlk dördü sırayla, kalanı acelesiz.

1. **Önizlemeye yayın.** Bu işi önizleme adresine (campusglobal.kadiray.com) göndereyim mi?
   - Dikkat: yayın, çalışma klasörünün tamamını önizlemeye gönderir. Yani bu işin değişiklikleri yanında senin daha önce commit edilmemiş işlerin de gider.
   - Evet: yayın komutu önce tüm kontrolleri yeniden çalıştırır, biri düşerse durur, sonra gönderir. Önizleme arama motorlarına kapalı (noindex); yalnızca göz kontrolü içindir.
   - Önce bazı sayfalara yerelde bakmak istersen söyle, hangilerini göstereyim.
   - Commit ayrı bir karar: senin kuralınla onayın olmadan commit yapmadım.
2. **"Mavi diploma" sayfası.** Sayfa "mavi diploma" demenin IB diploması anlamına geldiğini varsayıyor. Bu varsayım şüpheli: inceleme, Türkiye'de bu terimin Diploma Eki için kullanıldığını söyledi. Bunu resmî kaynakla doğrulamadım, o yüzden sayfayı yeniden yazmadım, eski başlığına geri döndürdüm.
   - Seçenek A: kaynaklı yeni bir sayfa yazayım. Anahtar kelime `mavi diploma veren üniversiteler`, ayda 4.400 arama. Park edilen üç kelime var: bu, `mavi diploma nedir` ve `mavi diplomalı üniversiteler`.
   - Seçenek B: bırak, bu arama karşılanmasın.
3. **Videolar: marka, müzik, izin.**
   - Kardeş markayı (Avrupa Göç) anan videolar: döküm dizininde 33 video işaretli. Hiçbiri hikâye sayfasında kullanılmadı. Sitede önceden duran 5 eski Avrupa Göç videosu yerinde duruyor. Kalsın mı, kalksın mı?
   - Bunlardan başka, sitedeki iki İtalya videosunun (DS3JCDiAi0-, DSdJO2Ggt5V) açıklaması ve bir videonun (DM-tuthCUb4) sesi kardeş markaya ait görünüyor. Bunlar da kalsın mı?
   - İki videoda arka plan müziği olabilir (`DNdsuz3M-X1`, `DU3kmfqDH3M`). "Orijinal ses" bilgisi müziği dışlamıyor. Kulakla bakman lazım.
   - Öğrenci izinleri: 10 Kasım 2026'da "izin konusu halledildi, yazılı izne gerek yok" dedin. Bu yüzden Almanya sayfasındaki canlı engelini kaldırdım. Öğrenci hikâye halkasının kendi izin işareti ayrı duruyor, ona dokunmadım.
4. **İtalya öğrenci deneyimi sayfası yazılmadı.** Sitede yalnızca bir İtalya öğrenci videosu var, sayfa için en az üç lazım. Uydurma içerik yazmak yerine durdum.
   - Seçenek A: çekim listesindeki İtalya videolarını çektir (7. bölüm).
   - Seçenek B: arşivdeki üç kısa İtalya öğrenci videosunu siteye alalım (`DRho3tuAgnA`, `Da0Q3GGtCif`, `DSQFnPcAn4r`). İkisinin dökümü şüpheli, sayfa yine ince kalır. `Da0Q3GGtCif` daha önce lisanslı müzik yüzünden elenmişti.
5. **Almanya öğrenci deneyimi sayfası artık canlıya da çıkabilir.** Sayfa öğrencileri adı, yaşı ve memleketiyle anıyor. Önce izin kaydedilene kadar canlıda gizli tutmuştum; 10 Kasım 2026'da izin konusunun halledildiğini söylediğin için engeli kaldırdım.
   - İzin kayıtları tamamlanınca sayfayı açmak tek satırlık bir iş.
   - Ana rehber sayfasındaki seçici kutuda bu sayfaya giden bağlantı, sitenin öteki bağlantıları gibi yazıldı: sayfa derlenmediğinde bağlantı da kendiliğinden çıkıyor. Önizlemede bağlantı duruyor. Canlı derlemeyle göremedim (aşağıda "Kontrol edilmeyenler").
6. **SSS'lerin hepsi "incelenmedi" işaretli.** Aslında sitedeki 1.623 SSS'nin tamamı "incelenmedi" işaretli; canlı yayında hepsi gizli kalır. 42 bunun yalnız yeni kısmı. Önizlemede hepsi görünüyor.
   - Soru: 1.623 SSS'yi kim, ne zaman, hangi sırayla inceleyecek? Bu, canlıya geçiş için bekleyen büyük bir iş.
7. **300 anahtar kelime sayfasının 75'i eksik veri yüzünden canlıya çıkmıyor.** Bunlardan 12'si yıllı sayfa. Canlı derlemede bu sayfaların hedefleri atlanıyor, yani kontrol onlara bakmıyor.
   - Sebepler (bir sayfada birden fazla olabilir): onay bekleyen ülke hatları 65 sayfa, fiyat tablosu bekleyenler 14, ortak okul listesi 6, şehir okul listesi 3, maliyet verisi 1, öğrenci izni 1. Sayılar sayfa dosyalarından sayıldı.
   - Soru: bu verileri ne zaman getirebilirsin? Gelene kadar bu sayfalar canlıda yok.
8. **1 Ocak 2027'den itibaren anahtar kelime kontrolü hem önizlemeye yayını hem canlıya çıkışı durdurur.** Başlığında takvim yılı "2026" yazan sayfaların başlığı yenilenene kadar. 2027 denemesinde 13 sayfa çıktı (liste 4. bölümde). Bu bilerek böyle: yıllık yenilemeyi zorluyor. "2026/27" gibi akademik yıl etiketleri 2027 boyunca geçerli sayılıyor, onlara dokunman gerekmiyor (İtalya'nın üç sayfası). Macaristan burs sayfası bunun dışında: kendi maddesi var (madde 13).
   - Sana düşen: Aralık'ta bu 13 sayfanın yılını ve rakamlarını yenilemek için zaman ayır.
   - Acil durumda kontrol geçici olarak başka bir yıla ayarlanabilir; bana söylemen yeter.
9. **Rakamı olmayan fiyat sayfaları yılsız.** Üç sayfada henüz tek bir rakam yok, o yüzden başlıkta yıl yazmadım: `/dil-okullari/fiyatlar/`, `/dil-okullari/irlanda/fiyatlar/`, `/work-and-travel/fiyatlar/`. Fiyat tablosu (fiyat matrisi) gelince yıl eklenir.
   - Maliyeti: bu üç sayfa o zamana kadar "2026 fiyatları" gibi aramalarda eksik kalır.
   - Seçenek: yılı yine de ekle (sayfada karşılığı olmayan bir yıl vaadi olur, önermiyorum).
10. **Almanya'daki öğrencilerle haftalık online toplantılar hâlâ sürüyor mu?** Hikâye sayfası bunu geçmiş zamanla yazıyor: "O dönemde çarşamba online toplantılarını Almanya’daki öğrencilerimiz için biz düzenliyorduk." Kaynak: 13 Mayıs 2026 tarihli bir video. Sayfa ayrıca bir öğrencinin haftalık buluşmalar hakkındaki sözünü de alıntılıyor.
    - Sürüyorsa: şimdiki zamana çevirelim.
    - Bitmişse: olduğu gibi kalır.
11. **Varşova Üniversitesi hazırlık yılı (Foundation Year).** Varşova sayfasında yok. Resmî sayfalarda hazırlık dersi bulunamadı, ama inceleme Varşova Üniversitesi'nin bir Foundation Year yürüttüğünü söyledi; ikisi çelişiyor. Yanlış yönlendiren bir SSS silindi. İstersen resmî kaynakla bir bölüm yazılır.
12. **`bocconi üniversitesi bölümleri` (ayda 140 arama) için sayfa yok.** Hiçbir sayfa Bocconi'nin bölümlerini listelemiyor. İleride yazılacak üniversite sayfalarına ait. Şimdilik sahipsiz.
13. **Yıl etiketi tercihleri.** Dört yıl seçimini sen değiştirebilirsin:
    - `/rehber/yurtdisi-universite-burslari/` başlığında "2027" var (2027/28 çağrısı olan programları kapsıyor, sayfada açıklandı). İstersen 2026 yapılır.
    - `/universite/almanya/ozel-universiteler/` başlığında "Kasım 2026" yazıyor.
    - `/work-and-travel/basvuru-takvimi/` başlığında "2027" yazıyor.
    - `/universite/macaristan/stipendium-hungaricum/` başlığında 2026/27 dönemi var; o dönemin son başvuru tarihi (15 Ocak 2026) geçti. 2027/28 tarihleri yayımlanınca etiket yenilenmeli.
14. **Hakkımızda sayfasında ICEF cümlesi.** Sayfanın açıklamasında (Google sonucunda görünen kısa metin) "ICEF akrediteli acente" yazıyor. Sitenin öteki yerlerinde ICEF tekrar edilmiyor, üst çubukta zaten var. Bunu bilerek yerinde bıraktım. Kalsın mı?
15. **Yazım ve hitap tutarlılığı.** İki küçük soru:
   - Araç sayfalarında "sen" ve "siz" karışık. Uygunluk kontrolü ve dil okulu fiyat aracı "siz" diye, bütçe, NC ve YKS aracı "sen" diye konuşuyor. Birini seç, hepsini ona çevireyim.
   - Krakow'un yazımı. Şehir sayfası artık baştan sona "Krakow" yazıyor (girişte tek bir "(Krakov)" açıklamasıyla). Öteki beş Polonya sayfası hâlâ "Krakov" yazıyor. Sitenin her yerinde hangi yazım kullanılsın?

### Canlıya geçmeden önce olması gerekenler

Önizleme için bunların hiçbiri gerekmiyor. Canlı site için hepsi lazım:

- **SSS incelemesi:** 1.623 SSS'nin hepsi (madde 6).
- **Öğrenci izni:** Senin kararınla kapandı (10 Kasım 2026): Almanya hikâye sayfası ve video duvarı için ek yazılı izin beklenmiyor.
- **Eksik veriyle tutulan 75 sayfa:** ya veri gelir ya da sayfalar canlıda olmaz (madde 7).
- **KVKK ve çerez metinleri:** metinler gelmeden canlı derleme durur. Bugün denedim: çerez politikası sayfası olmadığı için hata veriyor. Bu işle ilgisiz, ama canlıyı engelliyor.
- **Hikâye sayfasının bağlantısı:** `/rehber/` sayfasındaki seçici kutuda hikâye sayfasına giden bağlantı artık sitenin kendi kuralıyla yazıldı: sayfa canlıda derlenmediğinde bağlantı da çıkıyor. Bunu canlı derlemeyle göremedim (çerez sayfası yüzünden); önizlemede bağlantının durduğunu gördüm.
- **Yıllık yenileme:** 13 sayfanın yıl etiketi 1 Ocak'tan önce yenilenmeli (madde 8); 1 Ocak'tan sonra önizlemeye yayın için de gerekli.

## 3. Ne değişti

### Anahtar kelime kapısı

Her sayfa için tek bir "sahip olduğu" arama kelimesi yazdım (örnek: Malta sayfası için `malta dil okulu`). Kapı sitenin derlenmiş hâlini okuyor ve şuna bakıyor:

- **Kritik eksik:** Bu kelime sayfanın başlığında (tarayıcı sekmesinde ve Google sonucunda görünen başlık), ana başlığında (H1) ya da açıklamasında (Google sonucunun altındaki kısa metin) yok. Fiyat ve takvim sayfalarında başlıkta ya da H1'de yıl yok.
- **Ufak eksik:** Sayfanın ikinci derece kelimeleri hiçbir alt başlıkta, SSS sorusunda ya da yakın paragrafta yanıtlanmıyor.

Türkçe ekleri tanıyor ("Almanya’da", "Almanya’daki" ve "almanya" aynı sayılıyor). Yıl kuralında "2026/27" gibi akademik yıl etiketi, ikinci yılını (2027) da karşılıyor. Kapı bu çalışmada yazıldı ve 36 testi var. Kritik eksik varsa yayın durur, ufak eksik yalnızca uyarı verir.

Hedef kelimelerin 232'sinin Semrush'ta ölçülmüş aylık arama sayısı var. 68 sayfanın kelimesi Semrush havuzunda yok (hacim 0). Hedef kelimelerin ölçülmüş hacimlerinin toplamı 194.610. Bu bir trafik tahmini değil, yalnızca aramaların toplamı.

Kapının düzelttiği son kusur: SSS sorularındaki numara rozeti (örnek "07") sorunun ilk kelimesine yapışıyordu (`07Yurtdışında`) ve kapı o soruyu okuyamıyordu. Düzelttim. Ufak eksik sayısı 7'den 6'ya indi: `/universite/` sayfasında `yurt dışında üniversite kazanmak` kelimesi artık bulunuyor. Son turda bir başlık sadeleştirilince ufak eksik yeniden 7 oldu (4. bölüm).

### Bölüm bölüm sayılar

İşin başındaki hâl ile şimdiki sayfa dosyaları karşılaştırılarak çıkarıldı. H1, sayfanın en üstteki büyük başlığıdır. "Kaynak" bir sayfaya eklenen yeni resmî kaynak kaydı demek (aynı adres iki sayfada geçiyorsa iki sayılır). SSS sayıları ilk hâle göre net eklenen.

| Bölüm | Kontrol edilen sayfa | Başlığı ya da H1'i değişen | Eklenen SSS | Eklenen resmî kaynak |
|---|---|---|---|---|
| Ana sayfa | 1 | 0 | 0 | 0 |
| Araçlar | 6 | 4 | 0 | 0 |
| Dil okulları | 48 | 11 | 0 | 4 |
| Lise | 10 | 3 | 4 | 1 |
| Ofisler | 6 | 6 | 0 | 0 |
| Rehber | 23 (22 mevcut, 1 yeni) | 9 | 1 | 6 |
| Sertifika | 8 | 1 | 4 | 0 |
| Sınavlar | 10 | 3 | 0 | 3 |
| Ülkeler | 35 | 13 | 0 | 3 |
| Üniversite | 94 | 26 | 9 | 6 |
| Work and Study | 7 | 0 | 4 | 0 |
| Work and Travel | 6 | 3 | 11 | 2 |
| Yaz okulu | 10 | 3 | 5 | 0 |
| Yüksek lisans | 36 | 7 | 0 | 5 |
| **Toplam** | **300** | **89** | **38** | **30** |

Ek sayılar (aynı karşılaştırmadan): 299 mevcut sayfanın 101'inin açıklaması, 180'inin gövde metni değişti; bunlardan biri ya da başlık ya da H1 değişen sayfa sayısı 200. Ayrıca 154 sayfanın görünmeyen hedef kelimesi (sayfanın kaynağındaki gizli etiket) güncellendi. Yeni Almanya hikâye sayfasının 4 SSS'si tablodaki 38'e dahil değil; toplam eklenen SSS dosyası 42.

Not: "Rehber" satırında 23 sayfa var ama yeni hikâye sayfasının başlığı "değişen" sayılmıyor, çünkü eski hâli yok.

22 sayfanın başlığında ya da ana başlığında yıl olmak zorunda (fiyat, takvim ve burs sayfaları); hepsinde var. Üç fiyat sayfası bunun dışında bırakıldı (2. bölüm, madde 9).

Metin kalitesi: dokunulan sayfalarda mevcut metin esas alındı, tekrar eden ve şablon gibi duran cümleler temizlendi, başlıklar "bu bölüm hangi soruyu cevaplıyor" diye soru ya da net ifade yapıldı. Yeni, kaynaksız bilgi eklenmedi. Gövdesi hiç olmayan 21 sayfaya yalnızca sayfanın kendi verisinden kısa bir ilk metin eklendi: 14 dil okulu sayfası, 3 yüksek lisans ülke sayfası, sınavlar ana sayfası, GMAT, GRE ve Kanada ülke sayfası.

### Resmî kaynaklarla düzeltilen ve netleştirilen bilgiler

Bu bilgilerin tümü 10 Kasım 2026'da ilgili resmî sayfa açılarak kontrol edildi. "Önce" sütununda bazen sitedeki eski bilgi (Almanya tutarı), bazen bu çalışmada yazılan taslağın hatası var; hepsi yayından önce düzeltildi.

| Sayfa | Önce | Sonra | Kaynak |
|---|---|---|---|
| Almanya yaşam maliyeti | Kabulü olmayan öğrenci adayı için aylık 1.091 euro yazıyordu | 992 euro. 1.091 euro yalnızca dil kursu vizesi için | Türkiye'deki Alman temsilciliklerinin yükseköğrenim bilgi notu (Ağustos 2025) ve dil kursu vizesi bilgi notu (44F) |
| İngiltere vize | Yeni yazılan başlık IHS'yi sağlık sigortası gibi anlatıyordu | IHS bir "sağlık ücreti"; vize başlayınca NHS ücretsiz kullanılabiliyor, reçete, diş ve göz muayenesi gibi hizmetler yine ücretli | GOV.UK, Immigration Health Surcharge sayfası |
| Polonya vize | Yeni paragraf, sayfadaki 30 gün ve 15 gün bilgisiyle çelişiyordu | Konsolosluk: tek D tipi başvuru, lisans, yüksek lisans ve doktora için 30 güne kadar. Study in Poland: 15 güne kadar. İkisi birlikte okunmalı | Polonya konsolosluk sayfası, Study in Poland |
| Dil okulu Kanada | "Tatil haftalarını da say" diye kaynaksız bir sayma kuralı vardı | Kaldırıldı. Kural: 6 ay ya da daha kısa programlarda öğrenim izni gerekmiyor; ziyaretçi vizesi gibi başka belgeler gerekebilir | IRCC (Kanada göçmenlik), izinsiz eğitim sayfası |
| Öğretmen eğitimi | TESOL ve CELTA tanımları kaynaksızdı | TESOL açılımı dernek sayfasından; CELTA için tam zamanlı genelde 4-5 hafta, en az 120 saat | TESOL International Association, Cambridge English |
| Chevening bursu | Taslakta kaynaksız bir süreç ayrıntısı vardı (seçilince gelen yazılı bildirim ve kalemleri) | Kaldırıldı. Resmî sayfalar aylık tutar yazmıyor; tutar yazılmadı, resmî sayfaya yönlendirildi | Chevening resmî sayfaları |
| Yüksek lisans bursları | Bu konuda sayfada doğrulanmış bir bilgi yoktu | 10 Kasım 2026'da açık programlar arasında yurt dışı yüksek lisans bursu yok; tek "Yurt Dışı" program 2213-A doktora | TÜBİTAK burs duyuru sayfası |
| Hollanda yüksek lisans | Taslakta başvurunun nereden yapıldığı kaynaksız yazılmıştı | NL Scholarship: yalnızca AEA dışı öğrenciler, ilk yıl 5.000 euro, tam harç bursu değil; şartlar kuruma göre okunmalı | Study in NL |
| Yurtdışı bursları | YLSY ve Jean Monnet sayfada yoktu | YLSY 2025 çağrısı (811 kontenjan, 45 ülke, mecburi hizmet karşılığı) ve Jean Monnet 2027-2028 çağrısı eklendi | MEB duyurusu ve YLSY kılavuzu, AB Başkanlığı |
| Sınav sayfaları | Puan ölçekleri sayfada yoktu ya da kaynaksızdı | GMAT 205-805 ve 5 yıl geçerli; SAT toplam en çok 1600; GRE Verbal ve Quant 130-170, Yazma 0-6 | GMAC, College Board, ETS |
| Diğer | Almanya şartlı kabul, mühendislik süresi, tıp süresi, Polonya ücretleri, THE sıralaması | İlgili resmî sayfadan örneklerle ve "örnek" diye belirtilerek eklendi | Duisburg-Essen, DAAD, Heidelberg Üniversitesi, Study in Poland, THE |

### Yeni hikâye sayfası: Almanya'da öğrenci olmak

Adres: `/rehber/almanya-ogrenci-deneyimi/`

- **Uzunluk:** Metin yaklaşık 600 kelime (sayım yöntemine göre 608 ile 634 arası çıkıyor), 6 bölüm. Plan 900-1.400 kelime istiyordu. Daha uzun yazmadım, çünkü videoların hepsinde toplam yaklaşık 450 kelimelik konuşma var. Fazlası uydurma olurdu.
- **Videolar:** 6'sı yazının içinde, 2'si sayfanın başındaki duvarda. Hepsi yarım dakikadan kısa. Campus Global hesaplarındaki on Almanya öğrenci videosunun hepsi kaynak olarak okundu; sekizi sayfaya gömüldü. Kardeş markanın eski videoları ve ekip videoları kullanılmadı.
- **Kaynak yöntemi:** Videoların konuşmaları bilgisayarda yazıya döküldü. Konuşma yazıya dökülürken özel isimler bozuluyor. Bu yüzden isim, şehir ve üniversite adları hep videonun açıklamasından alındı. Alıntılar yalnızca dökümü "iyi" işaretli videolardan ve tam cümle olarak alındı. Dökümü şüpheli olan videolar yalnızca özetlendi. Videolarda hiçbir kira, bloke hesap ya da aylık harcama rakamı geçmiyor; sayfa da rakam vermiyor ve bunu açıkça söylüyor.
- **Zaman kipi:** Videolar Nisan-Temmuz 2026 arasında paylaşıldı. Sayfa bunları "videosunda şunu anlatıyor" diye tarihli yazıyor, şu anki durummuş gibi yazmıyor.
- **SSS:** 4 soru (zorluk, Almanya nasıl bir yer, bütçe, Almanca ilerleme). "İncelenmedi" işaretli.
- **Canlıda:** Sayfa canlı siteye çıkabilir; izin engeli senin kararınla kaldırıldı (2. bölüm, madde 5).
- **Bağlantı:** Rehber ana sayfasındaki seçici kutuya bir bağlantı eklendi (aksi hâlde bu sayfaya hiçbir sayfadan link gitmiyordu ve kontrol takılıyordu). Rehber bölümü şimdi 23 sayfa: 22 sayfa = 21 rehber + rehber ana sayfası; yenisiyle 23.
- **Kaynaklı mı:** Bağımsız bir inceleme 63 cümleyi, 8 alıntıyı, 26 ismi ve 11 rakamı döküm ve açıklamalarla karşılaştırdı; kaynaklar tuttu. İnceleme iki önemli bulgu ve birkaç ufak not bıraktı (sayfanın hedef terimi hedef listesinden farklıydı; Nisan-Temmuz videolarındaki bilgiler şimdiki zamanla yazılmıştı); ikisi ve ufak notlar düzeltme turunda işlendi. Düzeltmeden sonraki ikinci inceleme de bitti: bulguların hepsi giderilmiş, yalnız birkaç küçük söz ayarı kaldı (5. bölüm).

### Metnin içinde video ve Google için video işaretlemesi

Rehber yazılarında artık bir satıra `[[video:KİMLİK|Başlık]]` yazmak videoyu metnin içine kart olarak koyuyor. Video bir kez dokununca sesli oynuyor ve başka video oynarken öncekini durduruyor (tarayıcıda denendi). Rehber şablonunu kullanan sayfalarda görünen her video için sayfaya Google'ın okuyacağı bir video işareti (videonun adı, küçük resmi, dosya adresi, yüklenme tarihi ve süresi) ekleniyor. Satır yanlış yazılırsa derleme sessizce atlamıyor, hata verip duruyor. Metin içi video satırı şimdilik yalnızca yeni hikâye sayfasında kullanılıyor. Yüklenme tarihi bilinmeyen eski videolar için işaret üretilmiyor. İşaretin Google'ın kendi aracında geçerli sayılıp sayılmadığı denenmedi (4. bölüm).

### Aynı kelimeyi hedefleyen sayfalar (kanibalizasyon)

Aynı kelimeyi iki sayfanın hedeflemesi (kanibalizasyon) 12 çiftte incelendi. 6 çiftte düzeltme gerekti (bağlantı yazıları ve iki yardımcı terim), 6 çiftte kanıtla "değişiklik gerekmiyor" dendi. Hedef kelimelerin sahipleri hiç değişmedi.

### Hedeften çıkarılan ve park edilen kelimeler

Başlangıçtaki hedef listesinden şu kelimeler çıkarıldı. Sayfalar bunları karşılamıyordu ya da kelimeler liste niyetliydi; sahte bir karşılık yazmak yerine hedeften çıkarıldı:

- Ana sayfa: `yurtdışı danışmanlık`
- Ofis sayfaları, beş liste türü kelime: `adana yurtdışı eğitim danışmanlık firmaları`, `ankara yurtdışı danışmanlık şirketleri`, `istanbul eğitim danışmanlık firmaları`, `yurtdışı danışmanlık şirketleri istanbul`, `izmir yurtdışı danışmanlık şirketleri`. Ayrıca `eğitim danışmanı ankara`.
- Dil okulu: `fransızca dil okulu`, `avustralya dil okulu ve çalışma`, `dil okulu ile kanada ya gitmek`, `dil okulu çalışma izni veren ülkeler`.
- Yüksek lisans: `yök yurtdışı yüksek lisans bursu`, `hollanda mba`, `almanya mba`, `italya klinik psikoloji yüksek lisans`.
- Üniversite: `varşova üniversitesi ingilizce hazırlık`.

Bunlar 16 kelime. Bunlara ek olarak son turda `lise mezunu almanya'da üniversite okuyabilir mi` kelimesi, başlık eski hâline dönünce `lise mezunu almanya'da okuyabilir mi` ile değişti (hacim 0).

Park edilen: mavi diploma sayfasının üç kelimesi (`mavi diploma veren üniversiteler` 4.400, `mavi diploma nedir`, `mavi diplomalı üniversiteler`). Sayfa eski hâline döndü, bu üç kelime kaynaklı yeni bir sayfa yazılana kadar bekliyor (2. bölüm, madde 2).

### En yüksek aramalı 30 sayfa: eski ve yeni başlık

Hacim: Semrush'taki ayda arama sayısı (hedef kelimenin hacmi). 1.300 aramada birden fazla sayfa eşit; tabloda ilk 30'a sığanlar yol sırasıyla yer alıyor. Eski başlık: işin başındaki hâl. Yeni başlıklar sayfa dosyalarından alındı. "Değişmedi" yazan 22 sayfada başlık da ana başlık da aynı kaldı (başlık zaten kelimeyi taşıyordu); gerekiyorsa yalnızca açıklama ya da gövde düzeltildi.

| # | Sayfa | Hedef kelime | Aylık arama | Eski başlık | Yeni başlık |
|---|---|---|---|---|---|
| 1 | /sinavlar/ielts/ | ielts | 22.200 | IELTS nedir? Modül, band ve sınav yapısı | değişmedi |
| 2 | /sinavlar/sat/ | sat | 22.200 | SAT sınavı: dijital format, puan, ACT farkı | değişmedi |
| 3 | /sinavlar/toefl/ | toefl | 18.100 | TOEFL hazırlık: iBT, IELTS farkı ve plan | değişmedi |
| 4 | /work-and-travel/ | work and travel | 12.100 | Work & Travel nedir: ABD J-1 ve diğer hatlar | değişmedi |
| 5 | /universite/italya/bologna/ | bologna üniversitesi | 6.600 | Bologna üniversitesi bölümleri ve şehir | değişmedi |
| 6 | /universite/ingiltere/ucas/ | ucas | 4.400 | UCAS başvurusu: adımlar, tarihler, statement | değişmedi |
| 7 | /dil-okullari/ | dil okulu | 3.600 | Yurtdışında dil okulu: ülke ve kurs seçimi | değişmedi |
| 8 | /dil-okullari/malta/ | malta dil okulu | 2.900 | Malta’da dil okulu: bölge, kurs ve konaklama | değişmedi |
| 9 | /rehber/yok-denkligi/ | yök denkliği | 2.900 | YÖK denkliği ve yurtdışı diploma tanıma | YÖK denkliği: denklik belgesi nasıl alınır |
| 10 | /work-and-travel/sartlar/ | work and travel şartları | 2.900 | Work & Travel şartları | değişmedi |
| 11 | /sinavlar/imat/ | imat sınavı | 2.400 | IMAT sınavı: format, tarih ve hazırlık | değişmedi |
| 12 | /sinavlar/testdaf-dsh/ | testdaf | 2.400 | TestDaF: format, TDN seviyeleri ve DSH | değişmedi |
| 13 | /universite/almanya/ | almanya üniversiteleri | 2.400 | Almanya’da üniversite okumak: yol haritası | değişmedi |
| 14 | /universite/italya/ | italya üniversite | 2.400 | İtalya’da üniversite okumak: yol haritası | değişmedi |
| 15 | /dil-okullari/ingiltere/ | ingiltere dil okulu | 1.900 | İngiltere’de dil okulu: şehir, süre ve bütçe | değişmedi |
| 16 | /dil-okullari/malta/fiyatlar/ | malta dil okulu fiyatları | 1.900 | Malta dil okulu fiyatları: süre, sezon, vize | Malta dil okulu fiyatları 2026: süre, sezon |
| 17 | /universite/almanya/bremen/ | bremen üniversitesi | 1.900 | Bremen üniversitesi: bölümler ve başvuru | değişmedi |
| 18 | /universite/polonya/universiteler/ | polonya üniversiteleri | 1.900 | Polonya üniversiteleri: liste ve sıralama | değişmedi |
| 19 | /work-and-study/ | work and study | 1.900 | Work & Study nedir: modeller ve ülkeler | değişmedi |
| 20 | /work-and-travel/fiyatlar/ | work and travel fiyatları | 1.900 | Work & Travel fiyatları: bütçe kalemleri | Work and Travel fiyatları: bütçe kalemleri |
| 21 | / (ana sayfa) | yurtdışı eğitim danışmanlığı | 1.600 | Yurtdışı eğitim danışmanlığı | değişmedi |
| 22 | /lise/ingiltere/ | ingiltere lise eğitimi | 1.600 | İngiltere’de lise: A-Level, IB ve boarding | İngiltere lise eğitimi: A-Level, IB |
| 23 | /universite/ | yurtdışı üniversite | 1.600 | Yurtdışında üniversite: ülke ve bölüm | değişmedi |
| 24 | /universite/ingiltere/ | ingilterede üniversite okumak | 1.600 | İngiltere’de üniversite okumak: yol ve bütçe | değişmedi |
| 25 | /universite/italya/padova/ | padova üniversitesi | 1.600 | Padova üniversitesi bölümleri ve şehir | değişmedi |
| 26 | /yuksek-lisans/italya/fiyatlar/ | italya yüksek lisans ücretleri | 1.600 | İtalya’da yüksek lisans ücretleri: harçlar | İtalya yüksek lisans ücretleri 2026/27: harç |
| 27 | /dil-okullari/fiyatlar/ | yurtdışı dil okulu fiyatları | 1.300 | Dil okulu fiyatları: ülkeye göre kalem kalem | Yurtdışı dil okulu fiyatları: kalem kalem |
| 28 | /dil-okullari/ingiltere/fiyatlar/ | ingiltere dil okulu fiyatları | 1.300 | İngiltere dil okulu fiyatları: kalem kalem | İngiltere dil okulu fiyatları 2026: kalemler |
| 29 | /dil-okullari/ogretmen-egitimi/ | tesol | 1.300 | Yurtdışında öğretmen eğitimi: TESOL/CELTA | TESOL ve CELTA: yurtdışında öğretmen eğitimi |
| 30 | /sertifika/kanada/ | kanada sertifika programları | 1.300 | Kanada’da sertifika programları ve college | değişmedi |

Not: 20. ve 27. sıradaki sayfalar henüz rakamı olmayan fiyat sayfaları, bu yüzden yeni başlıklarında yıl yok (2. bölüm, madde 9).

## 4. Kontrol edilenler ve edilmeyenler

### Son kontrol turu

Son düzeltme turundan sonra tüm kontrol turunu (`npm run verify`) baştan çalıştırdım. Sonuç hatasız bitti. Her adımın son satırı:

| Adım | Sonuç |
|---|---|
| Tür ve yapı denetimi (`npm run check`) | 0 hata, 0 uyarı, 1 ipucu (önceden var olan, kullanılmayan bir içe aktarma) |
| Birim testleri (`npm run test`) | 25 dosya geçti; 414 test geçti, 7 atlandı |
| Betik testleri (`npm run test:scripts`) | 172 test, 172 geçti, 0 başarısız |
| Derleme (`npm run build`) | 317 sayfa derlendi, yönlendirme denetimi OK |
| SEO denetimi | `OK check-seo: 317 page(s) checked (preview)` |
| Yapılandırılmış veri | `OK check-jsonld: 317 page(s) checked (preview)` |
| Bağlantılar | `OK check-links: 317 page(s) checked (preview)` |
| Yer tutucular | `OK check-placeholders: 317 page(s) checked (preview)`; 671 veri boşluğu anahtarı, 962 örnek işareti |
| Anahtar kelime kapısı | `OK check-keywords: 300 page(s) checked, 0 hard gap(s), 7 soft gap(s), 0 skipped` |

Kapıdaki iki düzeltmenin testi önce başarısız oldu, düzeltmeden sonra geçti: SSS numara rozeti (son turdan önce) ve akademik yıl etiketi (son turda; "2026/27" artık 2027'yi karşılıyor). Kapının 36 testinin 36'sı geçiyor.

Uyarılar (hata değil): SEO denetimi ve diğer denetimler toplam 90 uyarı satırı yazıyor. 30'u ana başlık parçası uzunluğu, 50'si kelime sayısı hedefi, 7'si aşağıdaki ufak kelime eksikleri, 3'ü diğer. Derleme ayrıca 24 bağlantının henüz yazılmamış planlı sayfalara gittiğini ve düz metne çevrildiğini bildiriyor. Bu uyarıları işten önceki hâlle karşılaştırmadım; hangisinin yeni olduğunu bilmiyorum.

### Kalan 7 ufak kelime eksiği

Bağımsız inceleme ilk altısını derlenmiş sayfada tek tek kontrol etti: cevap sayfada var, ama kapının sayabileceği kelimelerle değil. Yedincisi son turda çıktı: bir başlığı sadeleştirdim ve sayfadaki tek "dil eğitimi" geçişi gitti. Bunu bilerek kabul ettim; sayfa "dil kursu vizesi" diyor.

| Sayfa | Kelime | Neden kapı bulamıyor |
|---|---|---|
| /dil-okullari/amerika/fiyatlar/ | amerika dil kursu fiyatları | Sayfa "dil okulu" ve "İngilizce kursu" diyor |
| /dil-okullari/amerika/fiyatlar/ | amerika ingilizce dil okulu fiyatları | Aynı iki eş anlamlı ifade, tek cümlede değil |
| /dil-okullari/dubai/ | dubai ingilizce dil kursu | "dil okulu" yazıyor, "dil kursu" yok |
| /ulkeler/almanya/ogrenciyken-calismak/ | almanya öğrenci vizesi çalışma izni | "öğrenci izni", "çalışma hakkı" diyor |
| /ulkeler/almanya/dil-kursu-vizesi/ | almanya dil eğitimi vizesi | Sayfa "dil kursu vizesi" diyor; "dil eğitimi" ifadesi son turda bir başlıktan çıkarıldı |
| /ulkeler/ingiltere/vize/ | ingiltere öğrenci vizesi sağlık sigortası | Başlık cevabı veriyor ama "İngiltere" kelimesi başlıkta yok |
| /yuksek-lisans/amerika/ | amerikada master kaç yıl | Süreyi söylüyor, "kaç" kelimesi yok |

### Bağımsız incelemeler neyi doğruladı

- Üniversite (Almanya ve İtalya) sayfaları: dört resmî kaynak, üç yıl etiketi ve dört kurum adı resmî sayfalara karşı doğrulandı; 36 dosyada hiçbir rakam silinmedi.
- Diğer üniversite sayfaları: yeni eklenen iki kaynak ve kısaltılan sayfalar doğrulandı.
- Ülke sayfaları: Almanya 992 ve 1.091 euro tutarları resmî notun PDF'inden ve 44F notundan bağımsız olarak doğrulandı.
- Dil okulları ve lise, yaz okulu, sertifika, Work and Study, Work and Travel, ofisler: yeniden yazılan gövdelerde hiçbir olgu değişmedi (cümle cümle karşılaştırıldı).
- Yüksek lisans: beş kaynak ve dört yıl etiketi doğrulandı.
- Rehber, sınavlar, araçlar: eklenen tüm yeni rakamlar resmî sayfalarla doğrulandı.
- Hedef kelime listesi: 65 yüksek hacimli satır sayfa kaynaklarıyla karşılaştırıldı, 6 önemli düzeltme uygulandı.
- Video eklentisi: 20.000 rastgele belgeyle ve Astro'nun gerçek işleyicisiyle denendi.
- Video dökümleri: 145 video yazıya döküldü (86 iyi, 50 şüpheli, 9 boş işaretli). Dizindeki satırların sayıları ve 24 konuşan rolü döküm ve açıklamalarla karşılaştırıldı.
- Kapının kendisi: gerçek sayfa başlıklarıyla yoklandı. Üçüncü düzeltme turundaki son ölçümde kabul edilen başlık ve H1 çiftlerinde 2.967'de 11 yanlış eşleşme vardı (yüzde 0,4). Sonradan yapılan düzeltmeler iki yanlış eşleşme ailesini (`malta` ile `mal`, `kur` ile `kurs`) kapattı ve bu oranı artırmadı.
- Anahtar kelime sahipliği (12 çift): hepsi doğrulandı.
- Hikâye sayfası: yukarıda anlatıldı. İkinci inceleme de bitti, bulguların hepsi giderildi.
- Almanya dil kursu vizesi tutarı (son turda ben açtım): bkz. aşağıda "İki resmî not ne diyor".

### İki resmî not ne diyor (Almanya dil kursu vizesi)

İki sayfa farklı söylüyor gibiydi: dil okulu şartları sayfası "notta euro tutarı yok" diyordu, dil kursu vizesi sayfası "aylık en az 1.091 euro" diyordu. İki notu da 10 Kasım 2026'da açtım.

- **Türkçe not (Bilgi Notu 44F: Dil Kursu):** euro tutarı yazmıyor. Şunu yazıyor: "Öğrencinin aylık kullanımı için en az Federal Eğitim Teşvik Kanunu (BAföG) ile belirlenmiş miktarın %10 fazlası bir maddi kaynağın hazır bulunması gerekmektedir."
- **Almanca not (Merkblatt 44F: Sprachkurs):** tutarı yazıyor: "Nachweis über die Finanzierung: es müssen monatlich mindestens 1091 EUR zur Verfügung stehen."
- **Sonuç:** Notun iki sürümü de aynı kuralı koyuyor: BAföG oranının yüzde 10 fazlası. Yalnızca Almanca sürüm tutarı, yani aylık en az 1.091 euroyu yazıyor. Sayfalar artık rakamın hangi sürümden geldiğini söylüyor: dil kursu vizesi, dil okulu şartları, bloke hesap ve yaşam maliyeti sayfaları ile ilgili sık sorulan sorular güncellendi. Dil okulu şartları sayfasına Almanca notun adresi de eklendi.

### Gelecek yıl denemesi (1 Ocak 2027)

Kapıyı, gelecek yıl çalışacağı hâliyle (yıl 2027 sayılarak) bir kez çalıştırdım; rapor dosyası yazmadım. Sonuç: 13 ciddi eksik, hepsi başlığında ya da ana başlığında yalnız "2026" yazan sayfalar. "2026/27" etiketli dört sayfa (`/yuksek-lisans/italya/fiyatlar/`, `/universite/italya/dsu-bursu/`, `/universite/italya/ucretsiz-universite/`, `/universite/macaristan/stipendium-hungaricum/`) listede yok; 2027 boyunca geçerli.

13 sayfa: `/dil-okullari/almanya/fiyatlar/`, `/dil-okullari/amerika/fiyatlar/`, `/dil-okullari/ingiltere/fiyatlar/`, `/dil-okullari/italya/fiyatlar/`, `/dil-okullari/kanada/fiyatlar/`, `/dil-okullari/malta/fiyatlar/`, `/universite/almanya/ozel-universiteler/`, `/universite/almanya/ucretsiz-universite/`, `/universite/cekya/fiyatlar/`, `/universite/macaristan/fiyatlar/`, `/universite/polonya/fiyatlar/`, `/yuksek-lisans/almanya/fiyatlar/`, `/yuksek-lisans/maliyetler/`.

### Tarayıcıda bakılanlar

Chrome'da yerel geliştirme sunucusunda:

- Hikâye sayfası, masaüstü genişliği (1280): 6 video metnin içinde, 2 kart başta, ekranda `[[video:` yazısı görünmüyor, başlık listesi sayfa dosyasıyla aynı.
- İlk video dokununca baştan sesli oynadı, ikinciye dokununca ilki durdu (bir anda tek video çalıyor).
- Telefon genişliği (390): yatay kaydırma yok, kartlar ortada, duvarda 2 kart.
- Yedi sayfanın başlığı ve ana başlığı sayfa dosyasındakiyle aynı çıktı: ana sayfa, Malta fiyatları, Almanya özel üniversiteler, burslar rehberi, Work and Travel fiyatları, Ankara ofisi, öğretmen eğitimi.

### Kontrol edilmeyenler

- **Gerçek telefon:** yalnızca 390 piksellik pencere denendi.
- **Tam bir canlı (production) derleme hiç tamamlanmadı.** Bugün denedim, düşüyor. Sebep bu işle ilgisiz: çerez politikası sayfası canlı modda yok. Bu yüzden "canlıdan tutuldu" dediğim her şey (Almanya hikâye sayfası, eksik veriyle tutulan 76 sayfa, "incelenmedi" SSS'ler) derlemeyle değil, tutma kuralına ve kuralın testlerine dayanıyor. Canlıda gerçekten çıkmadıklarını derlemeyle görmedim.
- **Önizleme adresi:** bu işi oraya yayınlamadım; orada nasıl göründüğüne bakılmadı.
- **Arama sıralaması:** hiçbir şey ölçülmedi. Google bu sayfaları henüz görmedi. Sıralama etkisi yayından sonra Semrush'ta ölçülür. Tasarım belgesindeki hedefler (3 ayda 1.500 kelime, 6 ayda 5.000 kelime) hedef; garanti değil.
- **Google'ın video işaretlemesini kabul edip etmediği:** Google'ın kendi test aracıyla denenmedi.
- **Video duvarından metin içi karta duraklatma yönü:** yalnızca metin kartından diğer karta geçiş denendi.
- **Sayfa hızı:** ölçülmedi.
- **Dokunulmayan sayfaların bilgileri:** yeniden doğrulanmadı. Yalnızca bu işte eklenen ya da değişen bilgiler kaynağa karşı bakıldı.
- **SSS'ler:** sitedeki 1.623 SSS'nin hiçbiri bir insan tarafından incelenmedi (42'si bu çalışmada eklendi).
- **Son turdaki metin değişiklikleri:** tarayıcıda görülmedi; yalnızca derleme ve kontroller çalıştı. Ben yaptım, ayrıca bağımsız inceleme yok.
- **Mavi diploma sayfasının Diploma Eki iddiası:** resmî kaynak açılmadı.
- **Anahtar kelimelerin sıra etkisi:** başlık, açıklama ve H1 düzeltmelerinin tek tek etkisi ölçülemez, çünkü henüz yayında değil.

## 5. Açık kalan küçük işler

İncelemeler bunları küçük diye sınıflandırdı. Son turda bir kısmını düzelttim; aşağıda yalnızca kalanlar var. Her satırı yeniden kontrol etmedim; "en sık istenen", "Short-term study visa" atfı ve banka teminatı notu için baktım, üçü de hâlâ yerinde.

### Sayfa metinleri

| Sayfa | Ne var |
|---|---|
| İngiltere vize | "Short-term study visa bölümüne bak" diyor, ama bölümün başlığı "İngiltere kısa dönem öğrenci vizesi" |
| Polonya Krakow | Şehir sayfası artık her yerde "Krakow" yazıyor; yalnızca girişte tek bir "(Krakov)" açıklaması var. Öteki beş Polonya sayfası hâlâ "Krakov" yazıyor. Hangi yazımın kullanılacağı senin kararın (2. bölüm, madde 15) |
| Üniversite ana sayfası | SSS kendi sorusuna evet ya da hayır demiyor |
| Üniversite İngiltere | "gerekenlerin başında ... gelir" cümlesi kaynaksız bir sıralama |
| Mavi diploma SSS | Başlık bir tanım vaat ediyor, gövde vermiyor |
| İtalya vize hesapta para | "Banka teminatı yok" bilgisi aynı paragrafta iki kez geçiyor |
| Sınavlar ana sayfa | Seçici metin hâlâ "en sık istenen" diyor |
| Lise İsviçre | Maliyet başlığı "ücretleri" diyor, satırlarda rakam yok |
| Work and Travel J-1 | "J1" ve "J-1" yazımı karışık |
| Dil okulları İrlanda, Dublin, Hollanda, Güney Kore | İrlanda ve Dublin girişleri kartlardaki cümleleri tekrar ediyor; Kore başlığı Korece ders gibi okunuyor; Hollanda başlığı günlük yaşam anlatımı vaat ediyor; dört sayfada aynı "dil eğitimi için ..." başlık kalıbı |
| İngiltere dil okulu | H2 "İngiltere dil okulu vizesi: süreye göre üç yol" başka sayfanın kelimesini taşıyor ("Süreye göre üç vize yolu" daha temiz). İngiltere fiyatlar sayfasında da bir başlık Londra fiyat kelimesini taşıyor |
| Almanya hikâye sayfası | Damla'nın tavsiyesinde sayfa "yeni gelenlere" diyor, videoda "gelecek olan öğrencilere" deniyor. "Videosunu paylaştığımızda" ifadesi artık beş cümleyi açıyor (yaşları tarihlemek için iki kez eklendi); tekrar gözü yoruyor. Son turda üç not düzeltildi: çekim listesindeki bütçe başlığı ("Bütçe: bir öğrencinin hesabı"), Hasan'ın (28) ve Aydın'dan öğrencinin (20) yaşlarının tarihlenmesi, "Süreci nasıl yaşadığını soranlara" girişi |
| Almanya YKS şartı | Başlık "... YKS gerekli mi" diye soru işaretsiz bitiyor. İşareti eklemek başlığı 61 karaktere çıkarıyor (sınır 60). Ana başlık soru işaretiyle bitiyor |
| Bağlantı yazıları | Çakışma düzeltmesinde değişen iki bağlantı yazısı (Londra fiyat ve Varşova) cümleye biraz zorlama oturuyor |

### Hedef kelime listesi

| Konu | Ne var |
|---|---|
| `daad bursu` | Burslar rehberinde ikincil kelime, Almanya burslar sayfasının ise birincil kelimesi. Çakışma küçük |
| Zayıf cevaplı kelimeler | `gmat sınavı örneği`, `önlisans work and travel`, `work and travel 2 yıllık üniversite`, `yurtdışı lise değişim programları`, `kanada lise değişim programı`: sayfalar dürüstçe "yok ya da duruma göre değişir" diyor. Ayrı sayfa ister |
| Eş sayfa notları | Dört ofis sayfasında ikincil kelime yalnızca H1'den geçiyor; üç kelimede ikincil terim yalnızca hedef listesinde, sayfanın kendi yardımcı terim listesinde değil |
| `pécs üniversitesi` | Anahtar havuzunda `pecs üniversitesi` olarak geçiyor, düz metin aramasında eşleşmez |
| Aynı satırdaki eşdeğer ikincil kelimeler | Yaklaşık 10 çift |
| İngiltere 2 haftalık fiyat | `ingiltere 2 haftalık dil kursu fiyatları` kelimesi sayfada "kaynakta 2 haftalık fiyat yok" diye dürüstçe yanıtlanıyor |

### Kelime kapısının bilinen sınırları

Kapı aşağıdaki durumları yakalayamıyor. Hepsi küçük ve bilerek kabul edildi:

- Kök harfi düşen kelimeler (şehir, şehri).
- İngilizce çoğul ve iyelik (`st julians` ile "St Julian’s", `masters` ile "Master’s"). 6. bölümde karar 31'e bak.
- Bazı hâl ekleri: `devlet` ile `devletle`, `seviye` ile `seviyene`, `nakliye` ile `nakli` (48 örnekte 1 yanlış), `berline` ile "Berlin’e", `acenta` ile `acente`.
- Aksanlı Latin harfler (Pécs), BÜYÜK HARFLİ ekler (ABD’YE), rakamla biten kelimeler (2026’da, B2’ye).
- Derleme klasörü yoksa ve rapor dosyası istenmişse rapor dosyası yazılmıyor (kapı hata veriyor).
- Komut satırı seçenekleri için test yok; İngilizce çoğul (`visa`, `visas`) eşleşmiyor.
- Yıl kuralı: yalnız "2026" gibi takvim yılı etiketi her Ocak'ta kapıyı kırmızıya çevirir. Bu bilerek böyle (2. bölüm, madde 8).

### Araçlar ve paketler

| Konu | Ne var |
|---|---|
| Paket listesi | Video eklentisinin Markdown aracı ve onun test aracı artık projenin paket listesinde, kurulu sürümleriyle sabitlenmiş. Kilit dosyasında yalnızca iki satır değişti |
| Markdown aracının sürümü | Henüz 0.x sürümünde; sürümü yükselince video eklentisi uyumsuz kalabilir |
| Video satırı hata durumları | Girintili kod çiti içeren liste maddesi ve tek satırlık HTML yorumu içinde `[[video:` örneği derlemeyi bilerek durduruyor |
| Video tarih doldurma betiği | İçinde mutlak bir klasör yolu var |
| Döküm betiği | Ses bilgisini okuyan araç hata verirse boş dosyayı "ses yok" diye yazıyor |
| Döküm dizini | Bazı satırlarda yalnızca açıklamada geçen bilgi "(açıklamadan)" diye işaretlenmemiş; birkaç döküm "iyi" işaretli ama bozuk ya da tekrarlı. Dizin yalnızca rehber: kullanılan her cümle döküm dosyasının kendisinde, isimler açıklama dosyasında kontrol edilmeli |

### Planlı ama yazılmamış sayfalara giden bağlantılar

`/universite/almanya/hochschulstart/` gibi sayfalara bağlantılar var; sayfalar henüz yazılmadı. Derleme bunları şimdilik düz metin yapıyor (toplam 24 bağlantı). Önizlemede bağlantı denetimi bunları uyarı olarak gösterebilir.

## 6. Benim verdiğim kararlar

Senin adına verdiğim kararlar. Her birinde: ne karar verildi, neden, yanlışsa ne olur. İki grup var: önce sana bir şeye mal olabilecekler, sonra teknik olanlar.

### Sana bir şeye mal olabilecek kararlar

1. **Git geçmişi.** Ayrı çalışma dalı açmadım, commit atmadım; ana daldaki commitlenmemiş işin üzerinde çalıştım. Neden: senin "commit yalnız onayla" kuralın. Yanlışsa: işler git geçmişinde görev görev ayrılmaz, yalnızca çalışma sırasında aldığım anlık görüntülerden ayrıştırılır.
2. **Sayfa metinleri de düzeltildi (senin kararın).** "Canlıdaki birçoğu iyi değil, onları da düzenlersin" dedin. Başlık işinde dokunduğum her sayfanın metin kalitesini de düzelttim; mevcut metin esas, kaynaksız yeni bilgi yok, tasarım dili aynı. Yanlışsa: istediğinden fazla metin değişmiş olabilir. Bu raporda sayfa sayfa değişiklik listesi yok, yalnızca sayılar ve en çok aranan 30 sayfa var. 89 değişen başlığın ve 180 değişen gövde metninin sayfa sayfa listesi istersen çıkarılır.
3. **Hikâye sayfasında isimler ve rakamlar nereden geldi.** Kural: kişi, şehir, üniversite ve sınav adları videonun açıklama metninden alındı, konuşma dökümünden değil. Dökümden hiçbir tutar alınmadı. Dökümü şüpheli olan videolar, açıklamayla karşılaştırıldıktan sonra yalnızca özetlendi, alıntı yapılmadı. Neden: konuşmayı yazıya döken program özel isimleri bozuyor. Yanlışsa: sayfada daha az doğrudan alıntı var, daha çok özet.
4. **Hedef kelime düzeltmeleri.** Hedef listesindeki incelemenin önerdiği değişiklikleri (örnek: `celta` yerine `tesol`) olduğu gibi uyguladım; her biri kontrolle denendi. Yanlışsa: bir sayfa biraz daha zayıf kelimeyi hedefler.
5. **992 ve 1.091 euro.** Çelişki ancak resmî not açılıp 992'yi doğrularsa düzeltilecekti. Neden: olgular yalnızca resmî kaynaktan değişir. Yanlışsa: hiçbir şey değişmezdi. Sonuç: not açıldı, 992 doğrulandı, sayfa düzeltildi. Son turda dil kursu tutarını da iki resmî notta ayrı ayrı doğruladım (4. bölüm).
6. **Rakamı olmayan fiyat sayfasında yıl yok.** Önce `/work-and-travel/fiyatlar/` başlığında 2027 kalsın, giriş yazısı "rakam değil bütçe kalemleri" desin demiştim; sonra bu kararı geri aldım. Son durum: tarihli rakamı olmayan hiçbir fiyat sayfasının başlığında yıl yok (üç sayfa, 2. bölüm madde 9). Neden: plan, yılı yalnızca sayfanın kendi içeriği o yıla aitse izin veriyor; rakamı olmayan sayfada yıl vaadi boş çıkar. Yanlışsa: bu üç başlık yıllı aramaları kaçırır, fiyat tablosu gelene kadar. Aynı kararla birbirinin aynısı dört ofis SSS'sini ve Bursa tekrarını sildim, liste niyetli ikincil kelimelerini hedeflerden çıkardım.
7. **Burs başlığı değişti.** "Yurtdışı bursları 2027: YLSY ve DAAD" başlığı vaadi aşıyordu (YLSY bölümü 2025 çağrısı, DAAD tek satır). "Yurtdışı bursları 2027: kurumlar ve takvim" yaptım ve sayfada 2027'nin neyi kapsadığını yazdım. Yanlışsa: yılı 2026 yap.
8. **Mavi diploma sayfası eski hâline döndü.** Başlık, ana başlık, açıklama ve hedef kelime eski değerlerine geri alındı; üç kelime (`mavi diploma veren üniversiteler` 4.400, `mavi diploma nedir`, `mavi diplomalı üniversiteler`) kaynaklı yeni bir sayfa yazılana kadar park edildi. Neden: Diploma Eki iddiası için resmî kaynak açılmadı. Yanlışsa: 4.400 arama karşılanmıyor.
9. **Hochschulstart bağlantıları değişmedi.** Sayfa yolu kayıtlı, derleme planlı ama yazılmamış sayfalara bağlantıları bilerek düz metne çeviriyor. Yanlışsa: önizlemede bağlantı denetimi uyarı verir.
10. **İtalya psikoloji.** Alt başlık "Padova’da adında “Clinical” geçen programlar" oldu; `italya klinik psikoloji yüksek lisans` kelimesini hedeften çıkardım. Neden: sayfanın konusu genel psikoloji. Yanlışsa: sıfır kapsamlı tek bir kelime olur.
11. **Bocconi sahipsiz kaldı.** `bocconi üniversitesi bölümleri` (140) hiçbir sayfaya atanmadı. Neden: Bocconi bölümlerini listeleyen sayfa yok, atamak yalnızca yeni bir küçük eksik yaratırdı; gelecekteki üniversite sayfasına ait. Yanlışsa: ayda 140 arama karşılanmıyor.
12. **İtalya hikâye sayfası şimdilik yok.** Eşik: en az üç öğrenci videosu; sitede bir tane. Neden: uydurma içerik yazmamak. Çekim listesine ve sana soruya (2. bölüm, madde 4) girdi. Yanlışsa: yok.
13. **Haftalık toplantı cümlesi geçmiş zamana çevrildi.** Videonun tarihine bağlandı. Neden: toplantıların sürüp sürmediğini yalnız sen biliyorsun. Yanlışsa: sen şimdiki zamana çevirtirsin.
14. **Yıl kuralı akademik etiketi de kabul ediyor.** Başlıkta "2026/27" yazıyorsa kontrol 2027'yi de yazılmış sayıyor. Yalnız "2026" gibi takvim yılı etiketleri her Ocak'ta kontrolü kırmızıya çevirir; bunu bilerek bıraktım, yıllık yenilemeyi zorluyor. Neden: "2026/27" 2027 boyunca doğru, ama yalnız "2026" artık eski. Yanlışsa: 2027'nin ilk derlemesi ve önizlemeye yayın 13 başlık yenilenene kadar durur (2. bölüm, madde 8).
15. **Almanya hikâye sayfası canlıdan tutuldu.** Sayfaya "öğrenci izni bekleniyor" işareti koydum; canlı derlemede bu sayfa yok, önizlemede var. Neden: sayfa öğrencileri adı, yaşı ve memleketiyle anıyor; sitenin öteki öğrenci hikâyeleri de yazılı izne kadar gizli. Yanlışsa: izin gelince tek satır silinir.

### Teknik kararlar (atlayabilirsin)

16. **Kapının ilk eşleştirme kuralı.** Planın yazdığı kural kendi örnek testinde başarısız oldu (`okulu` ile `okulları` eşleşmedi). Ortak kök kuralıyla değiştirdim. Plan hatasıydı. Yanlışsa: kapı fazla gevşek ya da fazla sıkı çıkar; ilk ölçümde görülürdü.
17. **Yıl etiketleri işi ayrı yapılmadı.** Planda ayrı bir görevdi, başlık düzeltmeyle birleştirdim. Neden: kapı yıllı sayfalarda zaten başlıkta yıl arıyor, o iş bitmeden bu iş bitmezdi. Yanlışsa: yok, aynı düzenlemeler.
18. **Video dökümü, kapının yazılmasıyla paralel yürüdü.** Video dökümü (depo dışı, tek betik dosyası) kapıyla aynı anda yapıldı; diğer işler sırayla. Neden: derleme klasörü ve önbellek ortak; işlerin birbirini beklememesini istemiştin. Yanlışsa: derleme çakışır, kapı yeniden çalıştırılırdı.
19. **Konuşma-yazı modeli.** Bilgisayarda hazır duran modeli kullandım, indirme yapmadım. Neden: hazırdı. Yanlışsa: kayıtlarda ayrı bir maliyet yazmıyor; model özel isimleri bozduğu için isim kuralı (madde 3) doğdu.
20. **`&` işareti `and` sayıldı.** "Work & Travel" başlığı `work and travel` kelimesini karşılasın diye. Neden: sitede `&` çok yaygın. Yanlışsa: kapı `&` konusunda fazla hoşgörülü olur.
21. **Kapının eşleştirme algoritması yeniden yazıldı.** İnceleme, planın kendi algoritmasında dört önemli sorun buldu (önek yüzünden yanlış geçişler, J-1 gibi kodlarda tire, boş derleme klasöründe yeşil çıkış, sayfanın tüm metnini okuma). Ek ve kök kuralı, boşluk varyantı, tire kuralı, ana metinle sınırlama ve daha sıkı hedef doğrulaması getirdim. Plan hatasıydı. Yanlışsa: kapı fazla sıkı ya da gevşek olur; ilk ölçümde görülürdü.
22. **Hâl ekleri.** -a, -e, -ya gibi hâl ekleri yalnızca sayfadaki kelimede kabul ediliyor; boşluk varyantı tam sayfa kelimelerine hizalanıyor. Önceki kararım eksikti. Yanlışsa: `burs` kelimesi sayfadaki `Bursa` ile yanlışlıkla eşleşir (bu kabul edildi).
23. **Video eklentisi Astro 7'nin kendi Markdown işleyicisine yazıldı.** Planın yolu Astro 7'de çalışmıyordu. Neden: Astro 7'nin varsayılan Markdown işleyicisi bu; planın kullandığı öteki sistem sitede kurulu değil. Yanlışsa: yok, derlemeyle doğrulandı.
24. **Hatalı video satırı derlemeyi durduruyor.** Ayrıca Google'a verilen video bilgisi, sayfada gerçekten görünen videolardan üretiliyor; kayıtsız eklentiyi sildim; bir video oynarken diğerleri duruyor. Neden: sessizce kaybolan video ya da sayfada olmayan videoyu işaretlemek kötü. Yanlışsa: yok.
25. **Boşluk varyantında her sözcük ek alabilir.** `yurt dışı eğitim` ile "Yurtdışında eğitim" eşleşsin diye. Neden: kendi örnek tablomda böyle bir durum vardı. Yanlışsa: boşluk varyantı eşleştirmesi biraz gevşer.
26. **Video satırı kuralı her durumda aynı.** Video satırı yanlış yazılırsa derleme her durumda duruyor (düz metinde de, ham HTML içinde de). Neden: sessizce kaybolan video kötü; önceki karar yalnızca düz metni kapsıyordu. Yanlışsa: yok.
27. **Türkçe ekler doğru sırada gelmeli.** Türkçe ekler doğru sırada gelmeli; yoksa "alman" kelimesi "Almanya" ile karışıyordu. Aynı sebeple "çek" ile "Çekya", "türk" ile "Türkiye" de karışmıyor. Önceki kararım fazla gevşekti. Yanlışsa: doğru bir başlık kapıdan kalır; ilk ölçümde görülürdü.
28. **Eşleştirme kuralları.** Kontrolün yanlış eşleştirmesini azalttım (örnek: "mal" kelimesi "Malta" sayılmasın; "kur" kelimesi "kursu" sayılmasın). Ayrıca anahtar kelime "kanadaya" diye apostrofsuz yazılsa da sayfadaki "Kanada’ya" ile eşleşir. Neden: önceki kural bazı doğru başlıkları kaçırıyor, bazı yanlış eşleşmelere izin veriyordu. Yanlışsa: gerçek sayfa taramasında görülürdü.
29. **Kesme işaretinden sonraki ek, harf büyüklüğüne bakılarak atılıyor.** Küçük harfle başlayan 1-6 harflik kuyruk ek sayılıyor. Önceki mekanizma fazla zekiydi. Yanlışsa: `dell'aquila` gibi küçük harfli bir kelimenin ikinci kısmı kaybolur (kabul edildi).
30. **Hedef kelime işi erken başladı.** Kelime listesinin hazırlanması, kapının son incelemesi dönmeden başladı. Neden: son tur gerçek sayfaların sonucunu değiştirmedi. Yanlışsa: başlangıç ölçümü yeniden alınırdı.
31. **İngilizce iyelik ve çoğul yönü ertelendi.** `st julians` ile "St Julian’s", `masters` ile "Master’s" eşleşmiyor. Neden: kabul etmek `kur` ile `kurs` yanlışını yeniden açardı; sitede hiçbir birincil kelime buna bağlı değil. Yanlışsa: ileride `st julians malta dil okulu` gibi bir birincil kelime hedef dosyasında `st julian` diye yazılmalı.
32. **Başlık işi yedi gruba bölündü.** Gruplar yalnızca içerik düzenledi (derleme yok); bir birleştirme adımı sonra derleyip kapıları çalıştırdı. Neden: işlerin birbirini engellememesini istemiştin. Yanlışsa: birleştirme adımı çakışmaları (aynı hedef kelime vb.) düzeltecekti; ilk derleme tüm kapılardan temiz geçti.
33. **Başlık işi, kelime listesinin ikinci incelemesi dönmeden başladı.** Neden: düzeltme turu tek satırlık doğrulanmış veri değişiklikleriydi. Yanlışsa: etkilenen satırlar yeniden yapılırdı.
34. **`daki`, `deki`, `taki`, `teki` kelimeleri parçacık sayıldı.** Semrush'ın `almanya daki üniversiteler` yazımı doğru Türkçe "Almanya’daki üniversiteler" ile hiç eşleşemezdi (8 uyarı). Neden: bu sözcükler konu taşımıyor. Yanlışsa: yok.
35. **Kapı kusuru düzeltildi.** SSS numara rozeti soruya yapışıyordu. Düzeltme bu çalışmaya planlandı ve yapıldı. Yanlışsa: yok; yalnızca küçük uyarıyı etkiliyordu.
36. **Eksik iki paket projenin paket listesine yazıldı.** Video eklentisinin Markdown aracı ve onun test aracı kodda kullanılıyordu ama listede yoktu. İkisi de kurulu sürümleriyle, sabit sürüm olarak eklendi. Neden: temiz bir kurulumda ya da Astro güncellenince çıkabilecek sorunu önler. Kilit dosyasında yalnızca iki satır değişti; başka paket etkilenmedi. Yanlışsa: iki satır silinir. Not: bu iki paketin sürümü Astro'nun kendi kullandığı sürümle birlikte güncellenmeli.
37. **Kalan küçük işler üç gruba ayrıldı.** Son incelemenin küçük bulgularından bir kısmını şimdi düzelttim, bir kısmı sana bildirilip 5. bölümde bırakıldı, bir kısmından vazgeçildi. Neden: her küçük işi düzeltmek yeni risk getirir. Yanlışsa: bırakılan bir iş sonradan önemli çıkabilir.

Not: Fiyat sayfalarıyla ilgili iki karar tek maddede birleştirildi (madde 6). Biri senin kendi kararın (madde 2).

## 7. Çekilecek videolar

### Mevcut sayfalar için

Önizlemede bu sayfaların video duvarının sonunda kesik çizgili "Çekilecek video" kartı çıkıyor; canlıda görünmüyor.

| Sayfa | Video ne göstermeli | Süre | Tek satır senaryo |
|---|---|---|---|
| /dil-okullari/, /topluluk/referanslar-dil/ | Dil okulundaki bir öğrencimiz: okul, sınıf, konaklama, bir günü | 30-45 sn | "Ben ..., ... şehrinde dil okulundayım; sabah dersler, öğleden sonra ..." |
| /dil-okullari/ingiltere/, /ulkeler/ingiltere/ | Londra'da dil okulu öğrencisi: okul binası, sınıf, şehirde bir gün | 30-45 sn | "Londra'da ikinci haftam; seviye sınavından sonra ... sınıfına geçtim." |
| /lise/ | Yurtdışında lise okuyan öğrenci ve velisi birlikte | 45-60 sn | Veli: "İlk kaygımız ... idi"; öğrenci: "Okulda ilk ayım ..." |
| /yaz-okulu/ | Yaz okulundan dönmüş öğrenci, program ve kamp anları | 30-45 sn | "Üç hafta ... şehrindeydim; sabah İngilizce, öğleden sonra geziler." |
| /universite/macaristan/, /ulkeler/macaristan/ | Macaristan'da tıp okuyan öğrencimiz: kampüs, giriş sınavı deneyimi | 30-45 sn | "Debrecen'de tıp ... sınıftayım; giriş sınavına şöyle hazırlandım." |
| /universite/polonya/, /ulkeler/polonya/ | Polonya'da okuyan öğrencimiz (şu an yalnız danışman videoları var) | 30 sn | "Varşova'da ... okuyorum; hazırlık yılında İngilizcemi B2'ye çıkardım." |
| /universite/cekya/, /ulkeler/cekya/ | Prag'da okuyan öğrencimiz | 30 sn | "Prag'da ... bölümündeyim; başvuruda en çok ... işime yaradı." |
| /yuksek-lisans/italya/ | İtalya'da yüksek lisans yapan öğrencimiz | 30-45 sn | "ALES'siz başvurdum; şimdi ... Üniversitesi'nde ... master yapıyorum." |
| /ulkeler/italya/vize/, /rehber/italya-ogrenci-vizesi-randevusu/ | İtalya öğrenci vizesi: ön kayıt, randevu, evrak, pasaportu alma | 45-60 sn | "Universitaly ön kaydından sonra randevu şöyle alınıyor; dosyada şunlar olmalı." |
| /ulkeler/almanya/vize/ | Almanya öğrenci vizesi: randevu, bloke hesap, vize çıkışı (öğrenci ya da danışman) | 45-60 sn | "Randevudan vizeye kadar ... hafta sürdü; bloke hesabı şöyle açtık." |
| /ulkeler/amerika/ | Amerika'daki öğrencimiz (dil okulu ya da üniversite) | 30-45 sn | "New York'ta ... okuyorum; F-1 vize görüşmesinde bana ... soruldu." |

### Öğrenci deneyimi sayfaları için

Almanya sayfasında hiçbir videonun anlatmadığı bölümler ve yazılmayan İtalya sayfası için.

| Sayfa ve bölüm | Video ne göstermeli | Süre | Öğrenciye tek satır soru |
|---|---|---|---|
| Almanya, Dil hazırlığı | Studienkolleg'e giden bir öğrencimiz: hangi kurs, giriş sınavı, bir günü (videolardaki öğrencilerin hiçbiri Studienkolleg'de değil) | 30-60 sn | "Studienkolleg’e nasıl girdin, sınava nasıl hazırlandın, şu an günün nasıl geçiyor?" |
| Almanya, Almanya nasıl bir yer? | Öğrencimizin şehri ve günü: yurt odası, kampüs, market, ulaşım (şu an yalnız konuşan kafalar var) | 30-60 sn | "Şehrini ve bir gününü göster: sabah nereye gidiyorsun, akşam ne yapıyorsun?" |
| Almanya, Bütçe | Öğrenci aylık bütçesini kalem kalem anlatıyor: kira ya da yurt, bloke hesaptan çekilen tutar, market, sigorta (hiçbir video rakam vermiyor) | 45-60 sn | "Bir ayda nereye ne harcıyorsun, bloke hesap ayına yetiyor mu?" |
| Almanya, YKS'den Almanya'ya | Kabulden vizeye kadar takvim: hangi ay başvurdu, kabul ne zaman geldi, vize ne kadar sürdü (videolar yalnız sonucu söylüyor) | 30-60 sn | "Başvurudan Almanya’ya inene kadar hangi adımı hangi ay attın?" |
| İtalya (yazılmadı), Başvuru ve IMAT süreci | Başvuru takvimi ve IMAT'a hazırlık: hangi ay başvurdu, nasıl çalıştı, sonuç ne zaman geldi | 30-60 sn | "Başvurudan IMAT sonucuna kadar hangi adımı hangi ay attın, nasıl çalıştın?" |
| İtalya (yazılmadı), Varış ve ilk haftalar | İtalya'daki ilk haftalar: varış, ilk resmî işlemler, yurt ya da ev bulma | 30-60 sn | "İtalya’ya indiğin ilk hafta neler yaptın, seni en çok ne şaşırttı?" |
| İtalya (yazılmadı), Şehir ve günlük yaşam | Şehir ve bir gün: kampüs, ders, ulaşım, akşam | 30-60 sn | "Şehrini ve bir gününü göster: sabah nereye gidiyorsun, akşam ne yapıyorsun?" |
| İtalya (yazılmadı), Burs ve masraflar | Burs ve aylık masraf: burs başvurusu, kira ya da yurt, market | 45-60 sn | "Burs için ne yaptın, bir ayda nereye ne harcıyorsun?" |

Ek öneri (video kartı yok): Kurucu Av. Bülent Kayan'ın İtalya tıp videosu tarih içerdiği için siteye alınmadı. Tarihsiz yeni bir kurgu `/universite/italya/tip/` için iyi olur. İtalya için arşivde siteye alınmamış üç kısa öğrenci videosu da var (2. bölüm, madde 4).

## 8. Sırada ne var

Tasarım belgesi SEO programını beş parçaya bölüyor. Bu rapor 0. parça. Diğer dört parça için ayrı plan yazılmadı; her biri önizlemede biter, canlıya geçiş ayrı onay ister.

| Sıra | Parça | Ne yapar |
|---|---|---|
| 0 | Mevcut sayfaların kelime düzeni ve hikâye sayfaları | Bu rapor. Almanya sayfası yapıldı, İtalya sayfası yapılmadı |
| 1 | Okul veritabanı ve sayfalar | Dil okullarının fiyatlı sayfaları. Önce 10-15 okulla önizlemede gösterim, onayından sonra toplu veri. Tahmini 200-250 marka; ICEF Berlin listesinde yaklaşık 383 dil okulu |
| 2 | Güncel bilgi sayfaları | İlk 8-10 konu: pasaport ücretleri, ülke bazında vize ücretleri, IELTS/TOEFL/SAT ücret ve takvimleri, asgari ücret ve yaşam maliyeti, burs takvimleri, Work and Travel ücret ve tarihleri. Her konu tek kalıcı adreste, yıl başlıkta |
| 3 | İçerik motoru | Kelime havuzundan konu seçip araştıran, yazan, ikinci geçişle rakamları kaynakla karşılaştıran ve kapılardan geçerse yayınlayan betikler. Önce elle tetiklenir, sonra zamanlanır |
| 4 | Panel | `/yonetim/` altında yetkili girişle; yayın modu (otomatik ya da onay), günlük yazı sınırı, acil durdurma, kuyruk |

**Yeni sayfa fırsatları.** Denetim, mevcut hiçbir sayfanın karşılamadığı 346 yeni sayfa kümesi buldu: 967 kelime, ham toplam ayda 664.050 arama (yazım ve yıl varyantları teke indirilince 504.070). Beklenen değeri (hacim ve zorluk birlikte) en yüksek ilk beşi: İngilizce seviye testi (etkin hacim 50.800), Oxford Üniversitesi, Erasmus, Harvard Üniversitesi, IELTS sınav ücreti. Bu kümeler 1'den 3'e kadar olan parçalara girdi olacak; bu çalışmada yazılmadı. Bu sayılar Semrush verisi ve denetimdeki yorumlardır; trafik vaadi değil.

**Başlamak için senden gerekenler** (tasarım belgesinin açık konular bölümünden):

1. Claude API anahtarı ve aylık bütçe (içerik motoru için). Maliyet, günlük yazı sayısına göre hesaplanacak.
2. GitHub deposu ve Actions kullanımı uygun mu? Depo şu an yerelde; uzak depo bilgisi doğrulanmadı.
3. Panele kimler girebilecek (yetkili kişiler).
4. Canlıya geçiş için KVKK ve çerez metinleri hâlâ bekleniyor. Bu sistem de önizlemede kalır.

Ayrıca bu rapordaki 2. bölümde bekleyen kararlar (özellikle önizlemeye yayın ve SSS'lerin incelenmesi) sıradaki işlerin önünde duruyor.
