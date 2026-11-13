# Campus Global önizleme: UX turu özeti

Tarih: 2026-11-04. Sally (görsel), UX denetimi, rota ve rakip kıyası, metin ve placeholder incelemesi birleştirildi. Ayrıntılar: `lead-decisions.md` ve dört inceleme dosyası. Bu turda proje dosyasına dokunulmadı.

## Ne oluyor?

- **Başlıktaki beyaz kutular:** CSS mock C ile aynı. Sorun metin: SEO turunda H1'ler uzadı (ana sayfa 74 karakter, 4 satır beyaz kutu; mock'ta 2 satırdı). Uzun olunca kutular basamak gibi diziliyor ve açık zeminde leke gibi duruyor.
- **Renk gürültüsü:** önizlemedeki sarı `[veri: ...]` çipleri (265 sayfada 1.847 tane), her halkada siyah "örnek" rozeti, "koşullu" çipi, büyük yüzeylerde neon teal.
- **Bozuk görünen yerler:** 169 sayfada hero'nun sağ yarısı boş; sadece ICEF yazan beyaz şerit; Facts'te gri boş hücre; tek kalan kartlar; İtalya sayfalarında sadece "Veli gözüyle" hikâyesi ve Münih/Hollanda sonuçları.
- **Rotalar:** menüde "Ülkeler" yok, Hakkımızda/İletişim/ofis sayfalarına link neredeyse yok. Rakiplerin hepsi (IDP, EF, Avrupa Göç, ELT, Atlas) ülkeleri ve kurumsal sayfaları menüde gösteriyor.

## Hemen uygulanacaklar (önce / sonra)

| Konu | Önce | Sonra |
|---|---|---|
| H1 | 4 satır beyaz kutu, üstte aynı kelimeler tekrar | Küçük teal satır "Yurtdışı eğitim danışmanlığı" + 2 satır kutu "Gidenlerden dinle, sonra kendi planını yap." Anahtar kelime H1'de kalır |
| Kutunun hizası | Metin 13px sağa kayık, H2'lerde de kutu | Hizalı; kutu sadece H1'de ve "nasıl çalışıyoruz" başlığında |
| Sarı çipler | Hep görünür | Gizli; `?gaps=1` ile açılır. Canlı site aynı kalır |
| "örnek" rozetleri | Her halkada | Blok başına bir tane |
| Hikâyeler | İtalya'da veli + yanlış ülke sonuçları | İtalya, Polonya, Macaristan, Çekya için örnek hikâyeler; şerit sayfanın ülkesine göre süzülür; ana sayfa halkaları öncelik sırasında |
| Boş alanlar | Boş sağ sütun, boş hücre, tek kalan kart | "Bu rehberde" kartı, 3 sütunlu Facts, dengeli kart ızgaraları, 4x4 ülke ızgarası |
| Renk | Form ve maliyet başlıkları neon teal | Açık teal-100, koyu teal yazı. Koyu blok yok |
| Küçük metinler | "Sorunu okuyup dönüyoruz" (soru alanı yok) vb. | Düzeltildi |

## Onayını bekleyenler

1. Menüye "Ülkeler" ve footer'a "Kurumsal" sütunu, ofis sayfalarına link; mobil menüye Sınav hazırlık ve İletişim. ("Blog" adını sen seçtin, sadece soruyorum.)
2. Telefonda sayfaları kısaltmak ("Devamını oku", süreç sadece 1. adım açık). Hedef en fazla 10 ekran.
3. İtalya sayfalarında aynı konuyu 3-4 kez anlatan metin bölümlerini silmek; ülke sayfasını üniversite sayfasından ayırmak.
4. Ana sayfada ülke ızgarasını yukarı almak, tekrar eden mini kanıt barını kaldırmak.
5. Farklı kabul oranlarını (%96, %93, %91) gerçek veri gelene kadar kaldırmak.
6. `/ulkeler/` ve 6 ülke sayfasının canlıda kapalı kalması, dil okulu fiyat tablosu, dev sayfalarının önizlemeden kaldırılması.
7. Kısa H1 sonrası beyaz kutu hâlâ hoşuna gitmezse: kutuyu sadece ana sayfada bırakmak.
