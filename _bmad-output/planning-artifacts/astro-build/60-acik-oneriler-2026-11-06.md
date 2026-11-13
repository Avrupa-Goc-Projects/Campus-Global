# Açık öneriler ve bekleyen seçimler (6 Kasım 2026)

Bu dosya 6 Kasım oturumundaki, kullanıcının henüz onaylamadığı önerileri toplar. Hiçbiri uygulanmadı. Commit ve deploy yapılmadı.

## Bekleyen versiyon seçimleri

Önizlemede sayfadaki versiyon düğmeleriyle değişir; hero çizimi için `?art=` (ör. `?art=photo`), VideoMatch için `?vm=` adres parametresi de çalışır.

- Lise hero: Merdiven / Fotoğraf / Kartpostal / Aile masası
- Detay sayfası "kısaca" bloğu (Facts): Şu anki / Satırlar / Kimlik kartı
- Üniversite hero: Harita / Fotoğraf / Kartpostal
- RelatedCards: V1 / V2 / V3
- ToolGuide (Araçlar sayfası): A (varsayılan, logo renkli kartlar) / B (zigzag)
- VideoMatch: sohbet (varsayılan) / kartlar / yan

## Araçlar için öneriler (1-7)

**Araçlar sayfası**
1. **Hero butonu yanlış işi yapıyor.** Ziyaretçi buraya hesaplamaya geliyor, ama ana buton "Ücretsiz danışmanlık al". Öneri: ana buton "Araçlara bak" olsun ve aşağıdaki kartlara indirsin; WhatsApp ikinci buton kalsın.
2. **"Hangi araç ne işe yarar?" metni kartları tekrar ediyor** (248 kelime). Her aracı kartlarda zaten anlatıyoruz. Öneri: metni kapalı bir "Detaylı açıklama" bölümüne almak. Ekranda kalabalık yapmaz, Google için sayfada kalır.
3. **SSS araçlarla ilgili değil.** Şu anki sorular "Hangi ülke daha uygun?", "Alternatif ülke düşünmeli miyim?" ve "Kabul garantisi var mı?". Ziyaretçinin asıl merak ettiği "Sonuç kesin mi?" ve "Yazdıklarım nereye gidiyor?". Bunların cevabı sayfanın metninde zaten yazıyor. Öneri: soruları bunlarla değiştirmek.

**Araç sayfaları (NC örneği: 6.308px, 1.055 kelime)**
4. **Aynı cümle üç kez.** Başlık "Üç notu gir, Alman notunu gör", boş sonuç kutusu "Üç notu gir, sonuç burada görünsün", üstünde de adım şeridi var. Öneri: boş kutu metin yerine örnek bir sonuç göstersin (10 / 5 / 8 → 2,2).
5. **Formül iki kez anlatılıyor.** "Nasıl hesaplıyoruz?" (165 kelime) ve hemen altındaki "NC hesaplama neyi hesaplar?" (507 kelime) aynı şeyi söylüyor. Öneri: tek bölümde birleştirmek.
6. **Bütçe aracı tek ekranda 12'den fazla alan gösteriyor** (2.772px). Öneri: önce ülke seçilsin, sonra "Öğrenim / Yaşam / Yolculuk" grupları teker teker açılsın ve her grubun ara toplamı görünsün.
7. **Dil okulu fiyatı aracı production'da boş.** Fiyat listesi gelmediği için "Fiyat listesi hazırlanıyor" yazıyor, ama Araçlar sayfası onu kullanılabilir gibi listeliyor. Öneri: liste gelene kadar kartta "yakında" yazsın.

Tahmini süre: hepsi yaklaşık 2 saat; 1, 2, 3 ve 7 yaklaşık 40 dakika.

## Kalabalık denetimi

**Bütün sitede (en çok yorgunluk buradan):**
1. **Aynı sayfada iki form.** Ana sayfa, bölüm sayfaları, ülke sayfaları, sınav sayfaları ve iletişimde hem seçicinin yanında "Seni arayalım" hem sonda "Planını birlikte yazalım" var. Öneri: sondakini tek satırlık bir butona çevirmek.
2. **Aynı eylem 5 farklı isimle:** "Ücretsiz danışmanlık al", "Beni arayın", "Bana teklif hazırlayın", "Ücretsiz görüşme al", "Aile olarak görüşelim". Öneri: tek isim.
3. **SSS soruları başlıkları tekrar ediyor.** Rehber, şehir ve fiyat sayfalarında aynı cümle 2-3 kez geçiyor: makale başlığı, yandaki içindekiler ve SSS sorusu. Örneğin "Almanya'da üniversite başvurusu nasıl yapılır" başvuru sayfasında 3 kez var. Öneri: başlığı tekrar eden soruları SSS'den çıkarmak.
4. **Üst bar 5 öğe:** ICEF, 6 şehir, Veliler için, telefon, saat. Altında menü ve buton da var. Öneri: telefon ve "Veliler için" kalsın.

**Sayfa sayfa:**

| Sayfa | Ne kalabalık | Öneri |
|---|---|---|
| Ana sayfa (8.060px) | "Nasıl çalışıyoruz?" tek başına 1.853px; ülke kutularında "üniversite, yüksek lisans" 4 kez tekrar ediyor | sohbette 2 adım + "devamını gör"; kutularda bayrak ve ülke adı yeterli |
| Üniversite (9.259px) | "Hangi yoldan gireceksin?" seçicisinin hemen ardından aynı konuda "Önce yolunu seç" metni geliyor (229 kelime) | ikisini birleştirmek |
| Ülkeler | aynı ülkeler 3 yerde listeleniyor: seçici, "Ülke rehberleri" kartları ve özet | tek liste |
| Ülke sayfası (Almanya) | "Danışmanlık nerede işe yarar" 336 kelimelik satış metni | 3 maddeye indirmek |
| Başvuru rehberi (11.865px) | rehber metninden önce 1.067px video; "Son güncelleme" 2 kez yazıyor | videoları sona almak |
| Fiyat sayfası | vize harcı, geçim kanıtı gibi kalemler hem tabloda hem metinde, 8 tekrar | metinden tablodaki rakamları çıkarmak |
| Sınav (IELTS, 10.737px) | iki form; özet, 3 kısa bölüm ve 774 kelimelik metin art arda | kısa bölümleri metne katmak |
| Ofisler / İletişim | "Adres bilgisi için arayın" 5 kez; "Bize ulaşmanın dört yolu" iki sayfada da aynı | adresi olmayanları tek notta toplamak; blok tek sayfada kalsın |
| Ofis sayfası | telefon ve saat 3 yerde | tek yerde |

En çok etkiyi 1, 2 ve 3 yapar (sitenin tamamına yayılır, yaklaşık 1 saat).
