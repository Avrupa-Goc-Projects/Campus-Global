## Campus Global: uluslararası rakip SEO/UX blueprint araştırması (2 Kasım 2026)

### 1) İlk 6 (organik güç + yapı kalitesi + CG'ye uygunluk)

| # | Site | SEO kanıtı | Not |
|---|---|---|---|
| 1 | IDP (idp.com) | Ahrefs DR 78, ~1,8M organik/ay (Eki 2026), 13K ref. domain; Tranco #19.727; Similarweb masaüstü %47,7 organik | Türkçe /turkey/ alt klasörü, İstanbul/Ankara ofis sayfaları |
| 2 | EF (ef.com, ef.com.tr) | DR 79, ~1,3M organik/ay, 19,7K ref. domain; Tranco #18.633; ef.com.tr TR sırası #12.032, %51,4 organik | Sağlayıcı, ajans değil; dil okulu/yaz okulu/kamp matrisi Türkçe |
| 3 | Leverage Edu | DR 71, ~550K organik/ay, 7,3K ref. domain; Tranco #86.885 | En çok trafik getiren kelimeler konu dışı ("gk questions in hindi") |
| 4 | upGrad Abroad | upgrad.com DR 73, ~686K/ay (alan geneli; en çok trafik getiren kelimeler marka ve kodlama); Tranco #50.335 | En iyi programatik + şehir sayfası şeması |
| 5 | AECC Global | Similarweb masaüstü %67,1 organik (incelenenler içinde en yüksek pay) ama ~157K ziyaret; Tranco #460.477 | En temiz ajans IA'sı, en iyi form |
| 6 | Yocket | DR 54, ~73,5K organik/ay; Tranco #222.167; %48,7 organik | FAQ ağırlıklı hub'lar, hesaplayıcılar |

Kaynaklar: `ahrefstop.com/websites/{domain}`, `similarweb.com/website/{domain}`, `tranco-list.eu/api/ranks/domain/{domain}` (Tranco: 1 Kasım 2026).

Elenenler: Crimson (%72 direct, ABD admissions odaklı; HTML bot korumasına takıldı), Kaplan (2026'da Positively Languages'e rebrand, kaplaninternational.com artık positivelylanguages.com'a yönleniyor), SI-UK (StudyIn'e rebrand, gostudyin.com, %65 organik, Tranco #167.913), Study Group/ApplyBoard (B2B; Study Group anasayfasında JSON-LD yok), Edvoy ve Global Study UK (zayıf sinyal).

### 2) Önerilen blueprint: IDP (idp.com/turkey + global veritabanı katmanı)

- İncelenen danışmanlık siteleri içinde en güçlü organik profil.
- Türkçe içerikli Türkiye bölümü var: pazar alt klasörü + hreflang (anasayfada 54 hreflang).
- Danışmanlık hunisinin tamamı var: destinasyon pillar > seviye/konu spoke > bulucular > ofis/etkinlik > danışman.
- Şablon bazlı şema: kurs arama sayfasında SearchResultsPage + ItemList + Course + CourseInstance + CollegeOrUniversity + Offer, ofis sayfasında LocalBusiness.

Kopyalanmayacak zayıflıklar (doğrulandı): editoryal sayfalarda JSON-LD yok (UK hub, master, maliyet, "how to apply"); karışık dil (hub H1 Türkçe, title İngilizce); tutarsız URL (/study-abroad/study-in-uk/, /study-in-uk/, /study-in-the-uk/); İngilizce sürüm ?lang=en parametresiyle (TR sitemap'indeki 484 URL'nin 210'u); bayat içerik (master sayfasında "2021 CUG" listesi). Editoryal şemayı AECC gibi kur (BreadcrumbList + BlogPosting/Person yazar + FAQPage). IDP'de dil okulu/yaz okulu/kamp için ürün hub'ı yok (TR sitemap'inde summer/camp URL'si yok, bulucuda sadece english-language/ESOL konu filtresi var): bu hatlar için EF TR'nin /pg/{ürün}/{ülke}/{şehir}/ matrisini modül olarak ekle.

### 3) IDP mimarisi (sitemap ve linklerden gözlenen)

```
idp.com/
├─ /{pazar}/                      (29+ pazar: turkey, india, vietnam...)
│  ├─ /study-abroad/study-in-uk/                 destinasyon pillar
│  ├─ /study-in-uk/{bachelor|masters|mba|phd}/   seviye spoke
│  ├─ /study-in-uk/{cost-of-study|scholarships|uk-student-visa-requirements|employment-while-you-study}/
│  ├─ /study-in-usa/{upcoming-intakes|boston|universities-in-new-york}/
│  ├─ /stage-details/{why-study-abroad|where-and-what-to-study|how-do-i-apply|after-receiving-an-offer|preparing-to-depart|arrive-and-thrive}/
│  ├─ /ielts/{what-is-ielts|prepare-for-ielts|book-a-test}/
│  ├─ /blog/{kategori}/{yazi}/
│  ├─ /office/{sehir}/{ofis}/{id}/ + /education-counsellor-office-finder/
│  ├─ /events/  /online-counselling/  /idp-live-fastlane/  /cost-of-living-calculator/
│  └─ /about-idp/  /faq/
└─ global (veritabanı)
   ├─ /find-a-course/{konu}/{seviye}/{ulke}/        ~31.700 URL
   ├─ /find-a-scholarship/{konu}/{seviye}/{ulke}/   ~1.900
   ├─ /universities-and-colleges/{slug}/{id}/       ~1.600
   ├─ /scholarship/{okul}/{burs}/{id}/              ~5.000
   └─ /student-essentials/{accommodations|oshc|banking|education-loan}/
```

CG uyarlaması (önerim): /{ürün}/{ülke}/{şehir-veya-seviye}/ (dil-okullari, universite, yuksek-lisans, lise, yaz-okulu, work-and-travel) + /sinavlar/{ielts|toefl|sat|gre}/ + /okullar/{okul}/ + /ofis/{sehir}/. Mevcut sitede /dil-okullari/hub, /lise/overview gibi sluglar var; 301 ile temiz sluglara taşınmalı.

### 4) Alınacak 8 UX/dönüşüm kalıbı

1. Hub içinde kalifiye eden kısa form: ülke kodu otomatik telefon (bizde +90 geldi), destinasyon > başlangıç yılı > dönem bağımlı seçimler, "Start My FREE Consultation" (AECC).
2. Uygunluk kontrolü: "Kabul edilebilir miyim kontrol et", birkaç soru, dakikalar içinde sonuç, ardından danışman (IDP FastLane).
3. Hizmete göre ayrı WhatsApp hatları: "Study overseas" ve "IELTS" ayrı numara (IDP TR). CG için dil okulu / üniversite / sınav.
4. Yaş segmenti sekmeleri: 7-16, 16-18, 18-25, 25+, 50+ (EF TR); yaz okulu ve lise için kritik.
5. "Ücretsiz katalog" CTA'sı (İngiltere dil okulu sayfasında 9 kez, fiyat kataloğu olarak da) + ayrı fiyat sayfası /pg/dil-okullari-fiyat-listesi/ (EF TR).
6. Araçlar: yaşam maliyeti hesaplayıcı (IDP, Leverage), kredi/masraf hesaplayıcı (upGrad), skor hesaplayıcı ve ücretsiz deneme sınavı (Yocket, EF).
7. Şehir/ofis sayfaları: LocalBusiness + AggregateRating + OpeningHoursSpecification şeması ve sayfa içi form (upGrad); ofis bulucu (IDP).
8. Güven bloğu: "4.85 of 5, 19.027 Google yorumu", UK AQF uyum bölümü, "54k+ öğrenci bu alanı seçti" sosyal kanıtı (AECC); ülke/şehir bazlı yorum sayfaları /degerlendirmeler/destinasyonlar/{ulke}/{sehir}/ (EF TR).

### 5) Doğrulanan / tahmin

- **Doğrulandı** (HTML, sitemap, API çıktısını bu oturumda gördüm): Tranco sıraları, IDP sitemap URL sayıları, tüm JSON-LD/hreflang/form/CTA bulguları, Kaplan ve SI-UK yönlendirmeleri (rebrand haberleriyle), CG'nin mevcut URL'leri.
- **Üçüncü taraf tahmini** (araç modeli, gerçek analytics değil): Ahrefs DR/organik trafik, Similarweb ziyaret ve kanal payları. Similarweb rakamının aylık mı 3 aylık toplam mı olduğu özet sayfadan net değil.
- **Doğrulanamadı:** Google'da top-3 pozisyonları. DuckDuckGo captcha verdi, Google'ı otomatik sorgulamadım. WebSearch vekil sonuçları (ABD, Google değil): "IELTS preparation"da EF 4, IDP 2 URL; "study in UK"da Yocket ve IDP'ye ait Hotcourses Abroad; "study abroad consultants"ta Yocket; "study in Germany..." sorgusunda adaylardan hiçbiri yok. Sticky CTA'lar render edilmiş sayfada kontrol edilmedi (tarayıcı açmadım).
- **Çıkarımım:** IDP seçimi ve CG uyarlaması. 31K sayfalık matris veritabanı olmadan kopyalanmamalı; küçük, küratörlü ürün x ülke x şehir matrisi yeterli.

Kanıt URL'leri: idp.com/robots.txt (tüm sitemap'ler), idp.com/turkey/sitemap/content-sitemap.xml, aeccglobal.com/study-in-uk, ef.com.tr/sitemap-index-tr.xml, upgrad.com/study-abroad/consultant/delhi/, thepienews.com/kaplan-international-languages-to-rebrand-as-positively-languages/.
