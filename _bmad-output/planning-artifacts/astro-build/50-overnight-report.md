# Gece raporu (5 Kasım 2026 sabahı)

Kısaca: içerik kümeleri yazıldı, doğrulandı, commit edildi ve önizlemeye yüklendi. Tüm kontroller yeşil.

- Son commit: `fe7f1cf` (main)
- Önizleme: https://campusglobal.kadiray.com (noindex, nofollow)
- Worker sürümü: `0cc51df3-6ba4-420a-a964-490cecd1dfbf`

## Ne yapıldı

Register'daki 167 içerik satırının 167'si build'de var (hub ve araçlar hariç).

**Ülkeye göre**

- Almanya: 43
- İtalya: 36
- Ülkeler arası (rehber, karşılaştırma): 23
- İngiltere: 16
- Macaristan: 15
- Polonya: 13
- Amerika: 12
- Çekya: 9

**Türe göre**

- Rehber: 56
- Alt sayfa (spoke): 44
- Şehir: 19
- Ülke / hat ana sayfası: 15
- Fiyat: 13
- Sınav: 7
- Karşılaştırma: 7
- Liste: 6

**Durum:** 98 yeni, 35 mevcut sayfa güncellendi, 31 koşullu yeni sayfa, 3 eski (legacy) sayfa.

**Hub'lar:** ana sayfa, /universite/, /yuksek-lisans/, /ulkeler/, /rehber/, /sinavlar/, /dil-okullari/ güncellendi; /universite/italya/bolumler/ ve /universite/almanya/bolumler/ yeni.

**Araçlar (/araclar/)**

- Almanya NC hesaplama (yeni)
- Yurt dışı bütçe hesaplama (yeni, koşullu)
- Uygunluk kontrolü (mevcut)
- Dil okulu fiyat hesaplama (mevcut)
- Başvuru kontrol listesi bileşeni: İtalya ve Almanya başvuru sayfalarına ve belge rehberine eklendi

Önizleme build'i toplam 265 sayfa.

## Canlıda kontrol ettiklerim (curl)

- Ana sayfa 200, /c-hikaye/ 200, /mocks/ 200
- Register'dan 15 yeni URL: hepsi 200 ve `<title>` build ile aynı
- Eski URL 301: /dil-okullari/dsh-testdaf/ → /sinavlar/testdaf-dsh/
- Bilinmeyen URL 404
- Her sayfada `X-Robots-Tag: noindex, nofollow`

Örnek linkler:

1. https://campusglobal.kadiray.com/sinavlar/imat/
2. https://campusglobal.kadiray.com/ulkeler/polonya/
3. https://campusglobal.kadiray.com/universite/ingiltere/ucas/
4. https://campusglobal.kadiray.com/rehber/almanya-veli-rehberi/
5. https://campusglobal.kadiray.com/araclar/nc-hesaplama/

## Hâlâ resmî teyit bekleyen bilgiler

Bu bilgiler sayfada rakamsız ya da "teyit et" notuyla yazıldı, uydurma rakam yok:

- Szeged: resmî ücret tablosunun bağlantısı bulunamadı, sayfada boşluk (gap) olarak duruyor.
- Almanya dil kursu vizesi ve bloke hesap: mali kanıt tutarı Berlin Yabancılar Dairesi 2026 değeriyle yazıldı; konsolosluğun güncel tutarı tekrar kontrol edilmeli.
- Amerika dil okulu fiyatları: F-1 sağlık sigortası tutarı okulda yayımlanmamış; ülkeye göre vize düzenleme (reciprocity) ücreti rakamsız.
- Wismar, Architectural Lighting Design: portal 1 Mart-30 Nisan, sayfanın kutusunda 1 Mayıs yazıyor; iki tarih de sayfada not edildi.
- Goethe sınavı: goethe.de WebFetch'e 403 verdi, resmî link (officialUrl) boş.
- Amerika F-1 sabit kalış süresi kuralı (Federal Register, 17 Temmuz 2026, yürürlük 15 Eylül 2026) ve OPT ücret taslağı (8 Ekim 2026): resmî kaynaklı ama çok yeni; yayından önce bir kez daha bakılmalı.
- Dil okulu fiyat sayfaları (İtalya, Almanya, Amerika ve diğerleri): okul fiyatları için CG fiyat matrisi yok, hücreler boş.

Not: diğer ajanların tek tek "teyit edilemedi" listeleri bana dosya olarak gelmedi; bu liste build'in `_gaps.json` dosyasından ve sayfalardaki işaretlerden derlendi. Eksik kalmış olabilir.

## Atlanan sayfa

- **/araclar/yks-ile-almanya-tercih-robotu/ (R123):** yapılmadı. Lisans ve veri sahipliği belli değil (register'daki kapı). Müşteri cevabı gerekiyor.

Register'daki diğer tüm satırlar build'de var.

## Yayına (production) çıkınca dikkat

- Koşullu (31) ve legacy (3) sayfalar production build'de otomatik düşer; müşteri o ülke/hattı onaylayınca açılır. **Çekya'nın 9 sayfasının hepsi koşullu**, yani onay gelmezse Çekya canlıda görünmez. Bu gece production build'i ben ayrıca çalıştırmadım; kural entegrasyon aşamasında test edildi.
- 6 rehber sayfası hedef kelime sayısının altında (790-990 kelime, hedef 1.100+). Uyarı, hata değil.
- Canlı robots.txt'nin başına Cloudflare kendi yönetilen bloğunu ekliyor (`Allow: /`). Önizleme yine de her sayfadaki noindex başlığıyla indeks dışı. Production'da Cloudflare'in "managed robots.txt" ayarına bakmak gerekebilir.

## Müşteriye sorulacaklar (öncelik sırasıyla)

1. **Q5:** Hangi ülke ve hatta gerçekten hizmet veriyorsunuz? (34 koşullu sayfa ve tüm Çekya bu cevaba bağlı.)
2. **Q4:** Dil okulu fiyat matrisi ve CG hizmet ücreti.
3. **Q7:** KVKK, çerez metni, ticari unvan, VERBIS. Production build bu olmadan durur.
4. **Q9:** Süreç sözleri ("aynı gün dönüş", "sürpriz fatura yok" vb.) doğru mu? "Aynı gün dönüş" metinden çıkarıldı; diğer güvenceler yalnız önizlemede görünüyor, production'da gizli.
5. **Q18:** Rehberleri imzalayacak 2-3 danışman (tıp, vize, para sayfaları için yazar ve kontrol eden).
6. **Q6:** Gerçek kanıtlar: öğrenci sayısı, Google puanı, izinli öğrenci hikâyeleri.
7. **Q23:** "almanya dil okulu" gibi ana kelimeler Avrupa Göç'ün mü, Campus Global'in mi?
8. **R123:** YKS tercih robotu için veri ve lisans kimde?
