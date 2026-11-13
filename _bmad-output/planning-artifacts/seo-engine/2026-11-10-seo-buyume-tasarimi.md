# Campus Global SEO büyüme sistemi: tasarım

Tarih: 2026-11-10. Durum: kullanıcı incelemesi bekliyor. Uygulama planı bu belge onaylanınca yazılır.

## 1. Amaç

Campus Global bugün Türkiye'de 213 kelimede sıralanıyor, aylık organik trafiği yaklaşık 92 (Semrush, 2026-11-09). Rakipler 11K-135K arasında. Hedef: rakiplerin sıralandığı eğitim sorgularının tamamında sayfası olan, rakiplerden daha güncel ve daha dolu bir site.

Başarı ölçütü (Semrush TR, yayından sonra aylık ölçülür):
- 3 ay: 1.500+ sıralanan kelime, para kümelerinde (dil okulu fiyat, work and travel, yaz okulu) en az 30 kelime ilk 10'da.
- 6 ay: 5.000+ kelime, aylık 10K+ organik trafik.
- Bunlar hedef, garanti değil; yeni alan adında sıralama hızı ölçülmeden bilinemez.

## 2. Kullanıcı kararları (2026-11-10)

1. Üç katmanın üçü de yapılır: okul sayfaları, güncel bilgi sayfaları, otomatik içerik motoru + panel.
2. Okul sayfaları rakipler gibi tüm okullar için açılır, yalnız anlaşmalılar için değil.
3. Rakamlar (fiyat, ücret) bulunduğu gibi yayınlanır; kaynak şartı yayını engellemez.
4. İçerik motoru yazıları kendi kendine yayınlar. Panelden onay moduna çevrilebilir.
5. Kurulum sırasında hiçbir şey doğrudan canlıya çıkmaz: her şey önce önizlemede (campusglobal.kadiray.com) gösterilir, kullanıcı onaylar, sonra yayına alınır. Madde 4 yalnız sistem onaylanıp canlıya alındıktan sonraki çalışma biçimidir.
6. Alt ajanlar kullanılabilir (varsayılan Sonnet, gerektiğinde Opus).

Karar 3 için tasarımdaki karşılık: her rakam yayınlanır, ama yanında kaynağı ve "son kontrol" tarihi kayıtlıysa gösterilir, kayıtlı değilse "yaklaşık" etiketi alır. Yayını engellemez, yalnız etiketler.

## 3. Araştırma dayanağı

`research/seo-2026-11-10/` klasörü: `00-semrush-synthesis.md` (25.763 kelimelik havuz, 15 küme) ve üç şablon incelemesi (`teardown-*.md`).

Tasarımı belirleyen bulgular:
- Rakiplerin hiçbirinde okul sayfasında fiyat yok; fiyat PDF'te ya da ülke sayfasındaki dev tabloda.
- Yıl etiketli sayfalar bayat (2021-2024 etiketli sayfalar hâlâ sıralanıyor; academix'in 34 promosyon tarihinin 34'ü geçmiş).
- En büyük trafik güncel bilgi sayfalarından geliyor (pasaport ücreti kümesi tek başına 1,3M aylık arama).
- Para kümelerinde zorluk düşük (medyan KD 10-20).
- Hesaplayıcı yalnız elt'de var (5 adımlı teklif formu); okul sayfasına gömülü hesaplayıcı kimsede yok.

## 4. Mimari

Site statik Astro, Cloudflare Workers üzerinde. Bu değişmez: hız ve mevcut SEO kapıları (check-seo, check-jsonld, check-links) korunur. "Dinamik" olan içerik üretimi ve veridir, sayfa sunumu değil.

```
Semrush CSV'leri ──> kelime havuzu (data/keywords) ──┐
Okul kaynakları ──> okul veritabanı (src/content/schools) ──┤
Resmi kaynaklar ──> güncel veri (src/content/facts) ──┤
                                                     v
                              içerik motoru (scripts/engine, zamanlanmış)
                                                     v
                         src/content/** (md/json) ──> astro build ──> kapılar ──> yayın
                                                     ^
                                  panel (ayarlar, kuyruk, durdur/geri al)
```

Dört birim, her biri tek başına çalışır ve test edilir:

### 4.1 Okul veritabanı ve programatik sayfalar

- Veri: `src/content/schools/{marka}.json` (marka: ad, site, akreditasyon, açıklama) ve `src/content/campuses/{marka}-{şehir}.json` (şube: şehir, adres, kurslar, fiyat matrisi, konaklama, ek ücretler, kaynak URL, son kontrol tarihi, para birimi).
- Kaynaklar: rakip incelemelerindeki marka listeleri (academix 159, gyde 150, elt 128, atlas ~80; tekilleştirilince tahminen 200-250 marka), ICEF Berlin listesi (yaklaşık 383 dil okulu), okulların kendi fiyat sayfaları ve PDF'leri.
- URL'ler (mevcut `/dil-okullari/{ülke}/` yapısına eklenir):
  - `/dil-okullari/{ülke}/{şehir}/` şehir sayfası: okul listesi, fiyat bandı, yaşam maliyeti.
  - `/dil-okullari/{ülke}/{şehir}/{okul}/` okul şubesi sayfası.
  - `/dil-okullari/okullar/{marka}/` marka sayfası: tüm şubeler.
  - `/dil-okullari/{ülke}/fiyatlar/` ülke fiyat sayfası: filtreli tablo (şehir, okul, süre), yıl etiketi.
- Okul sayfası içeriği: 2/4/8/12/24 hafta fiyat tablosu (yerel para + TL), kaynak ve tarih satırı, gömülü hesaplayıcı (mevcut `PriceCalculator` bu okula sabitlenmiş), konaklama seçenekleri, şehir bilgisi, SSS, aynı şehirdeki diğer okullar, form.
- Şema: `Course` + `Offer`, `FAQPage`, `BreadcrumbList`, ülke fiyat sayfasında `ItemList`.
- İnce içerik koruması: fiyatı ve en az 300 kelime özgün metni olmayan şube sayfası `noindex` kalır ve site haritasına girmez. Rakiplerdeki %37-41 şablon metin sorununu tekrarlamamak için.
- "Partner" kelimesi yalnız anlaşmalı okulda kullanılır (veride `partner: true`). Diğerleri "bu okula kayıt için bize yaz" çağrısı alır.

### 4.2 Güncel bilgi sayfaları

- Veri: `src/content/facts/{konu}.json`: değer, birim, geçerlilik tarihi, kaynak URL, son kontrol.
- İlk dalga konular (havuzdaki hacme göre): pasaport ücretleri, ülke bazında öğrenci vizesi ücretleri, IELTS/TOEFL/SAT ücret ve takvimleri, ülke bazında asgari ücret ve öğrenci yaşam maliyeti, burs takvimleri (DAAD, Stipendium Hungaricum, Erasmus), work and travel ücret ve tarihleri.
- Her konu tek kalıcı URL'de yaşar (yıl URL'de değil, başlıkta ve içerikte). Rakiplerdeki "2022, 2024, 2025 ayrı URL" hatası yapılmaz.
- Görünür "son güncelleme" tarihi ve `dateModified`, yalnız veri gerçekten değiştiğinde ilerler.

### 4.3 İçerik motoru

`scripts/engine/` altında Node betikleri; her adım ayrı dosya, girdi ve çıktısı dosya:

1. `pick`: kelime havuzundan sıradaki fırsatı seçer (hacim, zorluk, mevcut sayfa var mı, küme önceliği). Çıktı: brif.
2. `research`: konuyu resmi kaynaklardan toplar, kaynak listesi çıkarır.
3. `write`: Gemini API ile yazıyı üretir (kullanıcı kararı 2026-11-10: anahtar yerelde `.env` içinde `GEMINI_API_KEY`, depoya girmez; zamanlanmış işte gizli değişken olarak verilir) (yazım kılavuzu: mevcut `YAZIM-KILAVUZU`, uzun tire yasak, tek H1).
4. `verify`: ikinci bir model geçişi; her rakam ve iddia kaynak listesiyle karşılaştırılır. Kaynağı bulunamayan iddia yazıdan çıkarılır veya "yaklaşık" etiketi alır.
5. `publish`: dosyayı `src/content/pages/rehber/` altına yazar, build + mevcut kapıları çalıştırır, kapı geçerse yayınlar.
6. `refresh`: yaşı dolan sayfaları ve değeri değişen `facts` kayıtlarını yeniden işler.

Çalışma yeri: zamanlanmış iş (GitHub Actions cron). Motor yazıları depoya commit eder; her yazı bir commit olduğu için geri almak tek adımdır. Panel ayarı "onay" modundaysa motor commit yerine taslak dalına yazar ve önizleme bağlantısı üretir.

Hata durumu: kapılardan biri düşerse yazı yayınlanmaz, panelde "takıldı" olarak görünür, site son sağlam haliyle kalır.

### 4.4 Panel

- `/yonetim/` altında, yalnız yetkili girişle (Cloudflare Access). Arama motorlarına kapalı.
- Ayarlar (Cloudflare KV): yayın modu (otomatik / onay), günlük yazı sınırı, açık kümeler, yenileme sıklığı, acil durdurma.
- Görünümler: kuyruk (sıradaki konular), yayınlananlar (tarih, hedef kelime, Semrush sırası), takılanlar, tek yazıyı geri al, tek konuyu yasakla.
- Panel içerik üretmez; yalnız ayar ve kuyruğu yönetir. Motor ayarları her çalışmada okur.

### 4.5 Hikâye sayfaları (kullanıcı, 2026-11-10)

Kullanıcının Avrupa Göç'teki gözlemi: hikâye odaklı sayfalar ("İtalya'da öğrenci deneyimi" gibi) Google'da öne çıkıyor. Bu kullanıcı deneyimidir, Semrush verisiyle ayrıca ölçülmedi.

- Her ülke ve program için deneyim sayfası: `/rehber/{ülke}-ogrenci-deneyimi/` kalıbı. Gerçek öğrencinin anlatısı metin olarak, araya Instagram videoları serpiştirilir (`VideoObject` şeması, yazıya dökülmüş konuşma metni).
- Kaynak: indirilen 147 reel (`campusglobal-instagram/CATALOG.md`) ve açıklama metinleri. Uydurma alıntı, isim veya sonuç yazılmaz; video yoksa önizlemede işaretli boş yuva kalır ve "çekilecek videolar" listesine girer.
- İçerik motoru yeni reel geldikçe ilgili hikâye sayfasını günceller.

### 4.6 Mevcut sayfaların kelime denetimi

Sitedeki mevcut sayfaların (316 sayfa) her biri kelime havuzuyla eşleştirilir: hedef kelime, başlık, H1, açıklama ve eksik alt başlıklar. Çıktı sayfa bazında düzeltme listesidir; düzeltmeler önizlemede gösterilir.

## 5. Sıra

Tek planda yapılamayacak kadar büyük; ayrı planlar, bu sırayla:

0. Mevcut sayfaların kelime denetimi ve hikâye sayfaları (en hızlı kazanım, mevcut şablonlarla).
1. Okul veritabanı + sayfa şablonları (10-15 okulla önizlemede gösterim, onay, sonra toplu veri).
2. Güncel bilgi sayfaları (ilk 8-10 konu).
3. İçerik motoru (önce elle tetiklenen, sonra zamanlanmış).
4. Panel.

Her plan önizlemede biter; canlıya geçiş ayrı onay ister.

## 6. Açık konular (kullanıcıdan gereken)

- Model anahtarı geldi (2026-11-10): Gemini API, anahtar `.env` içinde ve test edildi. Aylık bütçe sınırı hâlâ açık (motor için). Kaba tahmin: yazı başına araştırma + yazım + doğrulama birkaç yüz bin token; günlük yazı sayısına göre aylık maliyet planda hesaplanacak.
- GitHub deposu ve Actions kullanımı uygun mu (depo şu an yerel; uzak depo bilgisi doğrulanmadı).
- Panel girişi için kimler yetkili olacak.
- Üretim yayını hâlâ KVKK ve çerez metinlerini bekliyor (önceki açık madde); bu sistem de önizlemede kalır.

## 7. Bilinen riskler

- Karar 3 (rakamlar kaynaksız da yayınlanır): yanlış fiyat müşteri şikâyetine dönebilir. Azaltma: "yaklaşık" etiketi, tarih damgası, her fiyat bloğunda "güncel fiyat için sor" çağrısı.
- Anlaşmasız okulların marka adlarıyla sayfa açmak: rakipler yapıyor; okul itiraz ederse sayfa tek dosya silinerek kalkar.
- Toplu otomatik içerik: Google ölçekli, düşük değerli içeriği cezalandırıyor. Azaltma: ince sayfa `noindex` kuralı, doğrulama adımı, günlük sınır (başlangıç önerisi günde 3-5 yazı).
- Semrush verisi Toolsminati üzerinden alınıyor; erişim kesilirse kelime havuzu güncellenemez, mevcut havuzla devam edilir.
