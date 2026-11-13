# Semrush sentezi (TR veritabanı, 2026-11-09 verisi)

Kaynak: Semrush Organic Positions CSV dışa aktarımları, `data/` klasörü (9 alan adı). Dışa aktarım alan adı başına 10.000 satırla sınırlı; academix, elt, ef, ices ve global-yurtdisiegitim bu sınıra takıldı (ef 22,4K, gyde 18K kelimenin ilk 10K'sı). Birleşik havuz: 25.763 benzersiz kelime (`data/universe.json`, `kw.py` ile üretildi).

## Alan adı özeti (Semrush arayüzü)

| Alan adı | Organik kelime | Aylık organik trafik |
|---|---|---|
| global-yurtdisiegitim.com | 18,0K | 134,9K |
| ef.com.tr | 22,4K | 68,1K |
| academix.com.tr | 12,1K | 54,7K |
| elt.com.tr | 11,9K | 48,9K |
| icesturkey.com | 11,9K | 31,3K |
| endlessabroad.com.tr | 6,6K | 22,2K |
| onedu.com.tr | 5,8K | 17,3K |
| atlasedu.com | 3,6K | 11,6K |
| campusglobal.com.tr | 213 | ~92 |

## Konu kümeleri (birleşik havuz, kaba regex sınıflaması)

| Küme | Kelime | Toplam hacim | Medyan KD | Not |
|---|---|---|---|---|
| Şehir/ülke/genel bilgi | 12.035 | 7,17M | 21 | Çoğu satışla ilgisiz ("freiburg", "sevgililer günü"); trafik getirir, müşteri getirmez |
| Pasaport/harç | 985 | 1,30M | 46 | gyde, onedu, endless'in asıl trafik kaynağı; yıllık güncellenen sayfa |
| Gramer/kelime | 3.840 | 1,21M | 21 | EF'in alanı; bizim için düşük öncelik |
| Üniversite | 3.206 | 776K | 19 | Üniversite adı sorguları |
| Sınav (IELTS, TOEFL, SAT, seviye) | 1.165 | 424K | 16 | Düşük zorluk, yüksek hacim |
| Vize | 593 | 379K | 16 | |
| Maliyet/asgari ücret | 904 | 375K | 20 | Yıl etiketli, yıllık yenilenen sorgular |
| Burs | 470 | 229K | 21 | |
| Yüksek lisans | 771 | 156K | 13 | |
| Dil okulu (genel) | 587 | 97K | 21 | Para getiren çekirdek |
| Okul markası sorguları | ~385 | ~55K | - | "kaplan dil okulu", "ec english", "st giles"; KD 15-35 |
| Work and travel | 260 | 49K | 10 | Çok düşük zorluk |
| Lise | 370 | 47K | 13 | |
| Dil okulu fiyat | 215 | 37K | 19 | "{ülke} dil okulu fiyatları {yıl}" kalıbı; en yüksek satın alma niyeti |
| Yaz okulu | 95 | 7,7K | 11 | |

## Çıkarımlar (benim yorumum)

1. Rakiplerin trafiğinin büyük kısmı satışla ilgisiz bilgi sorgularından geliyor (şehir rehberi, pasaport ücreti, asgari ücret, gramer). Bu sayfalar otorite ve marka bilinirliği kazandırır; dönüşüm para sayfalarından gelir.
2. Para sayfaları küçük hacimli ama düşük zorluklu: dil okulu fiyat, work and travel, yaz okulu, lise, yüksek lisans kümelerinde medyan KD 10-20.
3. Yıl etiketli sorgular ("2026", "2027") sürekli yenileniyor ve rakipler geç kalıyor (2021-2024 etiketli sayfalar hâlâ sıralanıyor). Otomatik güncellenen içerik motorunun en net kazanacağı alan bu.
4. Okul markası sorguları tek tek küçük (300-700), toplamda anlamlı; rakip okul sayfaları ince ve fiyatsız (bkz. teardown raporları).
5. Campus Global'in mevcut 213 kelimesinin neredeyse hiçbiri ilk 10'da değil; "polonya ingilizce" #10 en iyisi.

## Eksikler

- Keyword Magic Tool ile tohum genişletmesi henüz yapılmadı (rakiplerin hiç sıralanmadığı sorgular havuzda yok).
- Keyword Gap raporu ayrıca alınmadı; birleşik havuz aynı işi görüyor.
- 10K sınırı nedeniyle ef ve gyde'nin uzun kuyruğu eksik.
