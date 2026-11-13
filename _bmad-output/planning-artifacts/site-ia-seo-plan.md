# Campus Global: site bilgi mimarisi ve SEO planı

John (PM) · 2026-11-02 · Etiketler: **[D]** bu oturumda curl/python ile doğrulandı · **[R]** araştırma raporu (Google.com.tr tek anlık görüntü) · **[Ç]** çıkarım. Arama hacmi ölçülmedi.

**Özet:** 162 canlı sayfanın hepsi eşlendi [D]. Faz 1: 123 sayfa (91 göç + 32 yeni) + teyide bağlı 32 koşullu sayfa. Yapı: IDP pillar > spoke > rehber > araç > ofis, EF ürün x ülke x şehir, elt dönüşüm kalıpları.

## 1. Yapılacak işler (JTBD)

Personalar brief'in doğrulanmamış varsayımları; korku ataması benim [Ç].

| Persona | Ana iş | En büyük korku [Ç] | İşin bittiği sayfa |
|---|---|---|---|
| Ece, 17, İzmir; lisans Almanya/Hollanda, aile öder | Kabul yolunu (doğrudan, Studienkolleg, foundation) ve ailenin ödeyeceği toplamı netleştirmek | Yanlış yolla bir yıl kaybetmek; gizli maliyet | `/universite/almanya/` + `/araclar/uygunluk-kontrolu/`; aileyle `/ofisler/izmir/` |
| Mert, 24, Ankara; İngiltere MSc | IELTS hedefi ve bütçeyi bilerek doğru okullara zamanında başvurmak | Bütçe aşımı; IELTS eşiği yüzünden dönemi kaçırmak | `/yuksek-lisans/ingiltere/` + `/sinavlar/ielts/` + `/yuksek-lisans/maliyetler/` |
| Ayşe Hanım, 44, Bursa; 15 yaşındaki çocuğu | Gözetimi net, güvenli bir yaz okulu seçmek, ücreti baştan bilmek | Çocuğun güvenliği; ödemeden sonra muhatap bulamamak | `/yaz-okulu/ingiltere/` + `/yaz-okulu/veli-rehberi/` + `/ofisler/bursa/` |
| Burak, 28, Antalya; çalışıyor | Malta/İrlanda'da çalışma hakkı veren dil programını bütçeye göre seçmek | Vize reddi; çalışma izni vermeyen programa ödeme | `/work-and-study/malta/`, `/work-and-study/irlanda/` + `/dil-okullari/malta/fiyatlar/` |

Ortak korkuların cevabı: gizli maliyet → hesaplayıcı; yanlış okul → uygunluk kontrolü; yalnız kalma → `/nasil-calisiyoruz/` ve ofisler; vize → spoke'larda vize bölümü.

## 2. Site haritası ve URL şeması

```
/                                    ana sayfa
├── ucretsiz-danismanlik/            landing
├── tesekkurler/                     noindex
├── nasil-calisiyoruz/               kapsam, ücret, sözleşme
├── hakkimizda/                      ekip, ICEF IAS #7081
├── iletisim/  kvkk/  cerez-politikasi/
├── ofisler/
│   └── istanbul/ ankara/ izmir/ bursa/ antalya/ adana/
├── ulkeler/                         destinasyon pillar (IDP)
│   └── {ulke}/                      F1: ingiltere amerika kanada irlanda almanya
│       └── vize/ yasam-maliyeti/    F2
├── dil-okullari/
│   ├── fiyatlar/                    tablo + hesaplayıcı
│   ├── kurslar/
│   │   └── genel-ingilizce/ is-ingilizcesi/ birebir/
│   └── {ulke}/                      ürün x ülke (EF), 12 ülke
│       ├── fiyatlar/                F1: ingiltere malta irlanda kanada
│       └── {sehir}/                 F1: londra dublin toronto
├── yaz-okulu/
│   ├── veli-rehberi/
│   └── {ulke}/                      F2: {ulke}/{sehir}/
├── lise/
│   ├── yatili-okullar/
│   └── {ulke}/                      şehir yerine okul (F3)
├── universite/
│   └── {ulke}/                      seviye spoke (lisans)
│       └── {konu}/                  studienkolleg nc-puani foundation dsu-bursu
├── yuksek-lisans/
│   ├── maliyetler/ dil-hazirlik/    F2: mba/ doktora/
│   └── {ulke}/
│       └── basvuru/
├── sertifika/{ulke}/
├── work-and-study/
│   ├── sartlar/
│   └── {ulke}/
├── work-and-travel/
│   └── sartlar/ fiyatlar/ j1-vizesi/ basvuru-takvimi/ is-alanlari/
├── sinavlar/
│   └── ielts/ toefl/ sat/ gre/ gmat/ testdaf-dsh/
├── araclar/
│   └── dil-okulu-fiyat-hesaplama/ uygunluk-kontrolu/
├── rehber/{yazi}/                   düz URL; aşama: karar, secim, basvuru, vize, varis
├── ogrenci-hikayeleri/{slug}/       F2
└── okullar/{okul}/                  F3
```

Pillar ile spoke URL iç içeliğiyle değil linkle bağlanır (IDP'de de pillar `/study-abroad/study-in-uk/`, spoke `/study-in-uk/masters/` [R]). Rehber aşamaları "Nasıl çalışıyoruz"un 5 adımıdır; yaş sekmeleri (EF) URL üretmez [Ç].

**Slug kuralları:**
1. Küçük harf ASCII (ç→c, ğ→g, ı→i, ö→o, ş→s, ü→u), tire, sonda `/`, tek host `https://campusglobal.com.tr`.
2. Ülke/şehir Türkçe yalın ad: `ingiltere`, `amerika` (asla `abd`), `londra`. `hub`, `overview`, `-uni`, `-ozet` ekleri yok (bugün var [D]).
3. `/{hat}/{ulke}/{sehir-veya-konu}/`, en fazla 3 seviye; her klasör gerçek sayfa (bugün 8 hat kökü 403 [D]).
4. Hat slug'ları canlıdaki gibi kalır; yalnız `work-travel`/`work-study` aranan adla `work-and-travel`/`work-and-study` olur; özel adlar Türkçeleştirilmez.
5. Ayrılmış konu slug'ları (`fiyatlar`, `kurslar`, `vize`, `basvuru`, `sartlar`) şehir adıyla çakışmaz; yıl URL'ye girmez; `ref`, `utm_*`, `gclid` canonical'da atılır.

## 3. Sayfa şablonları

- **Formlar:** F-kısa = 4 alan + KVKK (bölüm 8); F-hesap / F-uygunluk = sonuç ekli, ad + telefon + KVKK; F-ofis = F-kısa + ofis + gün.
- **Sticky bar (mobil):** Ara | WhatsApp | Ücretsiz danışmanlık; satır içi form ekrandayken gizlenir (Avrupa Göç V7 dersi).
- **WhatsApp hatları (IDP TR kalıbı [R]):** WA-dil (dil/yaz okulu, W&S, W&T), WA-uni (üniversite, YL, lise, sertifika), WA-sınav, WA-genel; tek numarada hazır mesajlı sayfa kodu [Ç].

| Şablon | Örnek | Ana iş | Ana CTA | Dönüşüm bileşenleri | Şema |
|---|---|---|---|---|---|
| Ana sayfa | `/` | Doğru hattı bulmak | Ücretsiz danışmanlık al | Hat seçici, F-kısa, sticky bar, WA-genel | Organization, WebSite |
| Hat hub'ı | `/dil-okullari/` | Ülke ve kursu daraltmak | Ücretsiz danışmanlık al | Ülke ızgarası, fiyat özeti, F-kısa | BreadcrumbList, ItemList, FAQPage, Service |
| Destinasyon pillar | `/ulkeler/ingiltere/` | Ülkedeki seçenekleri kıyaslamak | Ücretsiz danışmanlık al | Hat kartları, maliyet/vize özeti, en yakın ofis | BreadcrumbList, ItemList, FAQPage |
| Ürün x ülke | `/dil-okullari/malta/` | Ülke bütçeme uyar mı | Malta için fiyat al | Fiyat bandı, gömülü hesaplayıcı, okul listesi, F-kısa, WA-dil | BreadcrumbList, ItemList, FAQPage |
| Ürün x ülke x şehir | `/dil-okullari/ingiltere/londra/` | Şehirde okul seçmek | Teklif al | Okul kartları, haftalık fiyat, F-hesap | BreadcrumbList, ItemList (EducationalOrganization); Course + Offer yalnız gerçek fiyatla |
| Fiyat sayfası | `/dil-okullari/ingiltere/fiyatlar/` | Gerçekçi toplamı görmek | Bu hesapla teklif iste | HTML tablo + son güncelleme, hesaplayıcı, F-hesap | BreadcrumbList, FAQPage; AggregateOffer yalnız müşteri fiyatı + `priceValidUntil` |
| Seviye / konu spoke | `/universite/almanya/`, `.../studienkolleg/` | Hangi yol ve takvim | Uygunluğunu kontrol et | Gömülü uygunluk, takvim, belge listesi, F-uygunluk, WA-uni | BreadcrumbList, FAQPage |
| Sınav | `/sinavlar/ielts/` | Gereken puan ve plan | Hedef puan planı al | Eşik tablosu, resmî linkler, WA-sınav | BreadcrumbList, FAQPage; Course yalnız CG kendi fiyatlı kursunu satıyorsa |
| Rehber | `/rehber/yok-denkligi/` | Soruyu cevaplamak | İlgili hattın CTA'sı | Yazar kutusu, son güncelleme, satır içi CTA | BlogPosting (author: Person), BreadcrumbList |
| Araç | `/araclar/dil-okulu-fiyat-hesaplama/` | Toplamı/şansı görmek | Sonucu danışmana gönder | React adası; sonuç kişisel veri istemeden görünür, sonra F-hesap | BreadcrumbList, WebApplication |
| Ofis | `/ofisler/izmir/` | Yakınımda kime gideceğim | Ofiste randevu al | F-ofis, ofis telefonu, yol tarifi, saatler, ekip, Google puanı (metin + GBP linki) | LocalBusiness (address, geo, openingHoursSpecification, parentOrganization) |
| Güven | `/nasil-calisiyoruz/` | Ortak korkuları gidermek | Ücretsiz danışmanlık al | Kapsam tablosu, ücret/sözleşme/iptal, ICEF doğrulama | Organization, FAQPage |
| Yardımcı | `/ucretsiz-danismanlik/`, `/tesekkurler/`, `/iletisim/`, `/kvkk/` | Formu bitirmek | Gönder | Tek form, sticky bar yok; teşekkür noindex | WebPage, ContactPage |

Şema kuralları: Organization layout'ta tek `@id`. FAQPage yalnız görünen SSS'de (Google 2023'ten beri FAQ zengin sonucunu çoğu siteye göstermiyor). AggregateRating yok: sitenin kendi Organization/LocalBusiness yorumları "self-serving" sayılıyor (Google 2019; ikisini de yeniden doğrulamadım). BlogPosting yalnız rehberde; bugün 155 iç sayfada aynı Article paketi var [D].

## 4. Lansman kapsamı

**Faz 1 (lansman): 123 sayfa + 32 koşullu**

| Grup | Adet | Sayfalar | Müşteriden gereken içerik |
|---|---|---|---|
| Çekirdek, güven | 8 | `/`, `ucretsiz-danismanlik`, `tesekkurler`, `iletisim`, `hakkimizda`, `nasil-calisiyoruz`, `kvkk`, `cerez-politikasi` | Puan, öğrenci sayısı, 3+ izinli hikâye, ekip, ücret politikası, sözleşme/iptal/iade, varış sonrası destek, avukat onaylı KVKK/çerez metni |
| Ofisler | 7 | `/ofisler/` + 6 şehir | Adres, telefon, saat, konum, foto, danışman, GBP linki; bugün yalnız Ankara adresi var [D], adressiz ofise LocalBusiness basılmaz |
| Pillar | 6 | `/ulkeler/` + ingiltere, amerika, kanada, irlanda, almanya | Ülke başına hat teyidi |
| Dil okulları | 25 | hub, 12 ülke, `fiyatlar` + 4 ülke fiyatı, 3 şehir, `kurslar` + 3 | Fiyat matrisi (okul x şehir x hafta x konaklama, ek ücretler, kur, geçerlilik), partner okullar, foto |
| Üniversite | 12 | hub, 7 ülke, 4 konu spoke | Pathway/partner listesi, uygunluk kurallarının danışman onayı |
| Yüksek lisans | 10 | hub, 6 ülke, `amerika/basvuru`, `maliyetler`, `dil-hazirlik` | Paket kapsamı, gerçek bütçe kalemleri |
| Lise, yaz okulu | 13 | 2 hub, `yatili-okullar`, `veli-rehberi`, 9 ülke | 2027 programları, yaş, gözetmen oranı, transfer, sigorta, fiyat |
| Sertifika, W&S, W&T | 20 | 3 hub, 11 ülke, 6 spoke | Ülke teyidi; W&T sponsoru, ücret, 2027 takvimi |
| Sınavlar | 7 | hub + 6 sınav | Türkiye'de ders/deneme veriliyor mu, fiyat |
| Araçlar | 3 | hub, hesaplayıcı, uygunluk (canlı araçtan [D]) | Fiyat matrisi, uygunluk kuralları |
| Rehber | 12 | hub + 11 göç yazısı | 2-3 imzalı danışman (isim, unvan, foto, bio) |
| Koşullu | 32 | 9 dil okulu, 11 üniversite, 12 YL ülke sayfası | "Bu ülkede hizmet veriyoruz" teyidi; yoksa hub'a 301 |

İş yükü [Ç]: 46 sayfa yeni veya ağır yeniden yazım, 77 sayfa hafif düzenlemeli göç (göç sayfaları tek tek okunmadı).

**Öncelik (SERP fırsatı):**
- **P0:** `/work-and-travel/` kümesi, `/universite/almanya/` kümesi, `/dil-okullari/malta/` + fiyatları, tüm fiyat sayfaları + hesaplayıcı, `/` + `/ofisler/*`.
- **P1:** `/universite/`, `/yuksek-lisans/`, `/dil-okullari/kanada/`, `/yaz-okulu/` + `veli-rehberi/`, `/lise/`.
- **P2:** `/dil-okullari/` hub (güçlü SERP) ve kalan göç.
- Gerekçe: ilk 5'inde ekşi, forum veya instagram olan sorgular (5a) [R]; hafta + şehir + konaklama ile toplam veren hesaplayıcı hiçbir rakipte yok [R]; rakip sitemap'lerinde "veli" geçen URL yok [D]. Ocak-Nisan lansmanında yaz okulu P0 olur [Ç].

**Faz 2 (lansman + 1-3 ay), ~71 sayfa:** 18 dil okulu şehri (oxford, brighton, st-julians, vancouver...); 5 fiyat sayfası; 7 pillar + `vize/`, `yasam-maliyeti/` (17); öğrenci hikâyeleri ve danışman (Person) sayfaları (8); `ucas/`, NC puan hesaplayıcı, `mba/`, `doktora/`, 5 yaz okulu şehri, 3 kurs, `/teach-in-usa/` (teyitle), 10 rehber (23).

**Faz 3 (3-6+ ay), ~86 sayfa:** 50 partner okul sayfası (academix 803, gyde 826 okul/şehir sayfası tutuyor [R]); ~8 bölüm, ~6 burs, ~10 lise okulu; "1/3/6 aylık fiyat" sayfaları (~12, GSC talep gösterirse); `/etkinlikler/`.

## 5. Anahtar kelime → sayfa haritası

**5a. Araştırılan 12 sorgu [R]**

| Sorgu | İlk 5'teki zayıflık | Hedef sayfa |
|---|---|---|
| yurtdışı eğitim danışmanlığı | ekşi 4. | `/` + `/ofisler/{sehir}/` |
| yurtdışı dil okulu | yok, güçlü SERP | `/dil-okullari/` |
| yurtdışında üniversite | ekşi 3. | `/universite/` |
| ingilterede dil okulu fiyatları | atlas PDF 1.; hesaplayıcı yok | `/dil-okullari/ingiltere/fiyatlar/` |
| malta dil okulu | ekşi 3., instagram 5. | `/dil-okullari/malta/` |
| almanyada üniversite okumak | ekşi 1. | `/universite/almanya/` |
| yurtdışı yüksek lisans | ekşi 3., tev.org.tr 5. | `/yuksek-lisans/` |
| work and travel | forum, ekşi, hukuk bürosu | `/work-and-travel/` |
| yaz okulu yurtdışı | karya.net, endlessabroad | `/yaz-okulu/` |
| yurtdışında lise eğitimi | alternatifecs, onedu | `/lise/` |
| dil okulu fiyatları | realegitim 4.; hesaplayıcı yok | `/dil-okullari/fiyatlar/` + `/araclar/dil-okulu-fiyat-hesaplama/` |
| kanada dil okulu | kanadaegitim.net 4. | `/dil-okullari/kanada/` |

**5b. Rakip URL kalıplarından türetilen 22 sorgu** (kalıplar JSON'da doğrulandı [D], sorgu ifadesi benim; aksi yazmıyorsa Faz 1)

| Sorgu | Durum | Kanıt | Hedef sayfa |
|---|---|---|---|
| malta dil okulu fiyatları | türetilmiş, hacim ölçülmedi | academix `malta-dil-okulu-fiyatlari` | `/dil-okullari/malta/fiyatlar/` |
| irlanda dil okulu fiyatları | türetilmiş, hacim ölçülmedi | academix `irlanda-dil-okulu-fiyatlari` | `/dil-okullari/irlanda/fiyatlar/` |
| londra dil okulları | türetilmiş, hacim ölçülmedi | EF `/pg/dil-okullari/ingiltere/londra/` | `/dil-okullari/ingiltere/londra/` |
| dublin dil okulları | türetilmiş, hacim ölçülmedi | academix `dublin-dil-okullari` | `/dil-okullari/irlanda/dublin/` |
| {şehir} yurtdışı eğitim danışmanlığı (x6) | türetilmiş, hacim ölçülmedi | academix `/iletisim/izmir-yurtdisi-egitim-danismanlik` | `/ofisler/{sehir}/` |
| yurtdışı eğitim danışmanlığı ücretleri | türetilmiş, hacim ölçülmedi | elt `yurtdisi-egitim-danismanligi-fiyatlari` | `/nasil-calisiyoruz/` |
| work and travel şartları | türetilmiş, hacim ölçülmedi | elt `work-and-travel-sartlari` | `/work-and-travel/sartlar/` |
| work and travel fiyatları | türetilmiş, hacim ölçülmedi | elt `work-and-travel-fiyatlari` | `/work-and-travel/fiyatlar/` |
| j1 vizesi | türetilmiş, hacim ölçülmedi | elt `j1-vizesi-nedir` | `/work-and-travel/j1-vizesi/` |
| work and study şartları | türetilmiş, hacim ölçülmedi | elt `work-and-study-basvuru-sartlari` | `/work-and-study/sartlar/` |
| maltada dil eğitimi ve çalışma izni | türetilmiş, hacim ölçülmedi | academix `2026da-maltada-dil-egitimi-ve-calisma-izni...` | `/work-and-study/malta/` |
| studienkolleg | türetilmiş, hacim ölçülmedi | elt `/almanyada-universite-egitimi/studienkolleg` | `/universite/almanya/studienkolleg/` |
| almanya nc puanı | türetilmiş, hacim ölçülmedi | elt `nc-puan-hesaplama` | `/universite/almanya/nc-puani/` |
| dsu bursu | türetilmiş, hacim ölçülmedi | ices `/dsu-bursu` | `/universite/italya/dsu-bursu/` |
| yök denkliği | türetilmiş, hacim ölçülmedi | ices `/yok-denkligi-nedir` | `/rehber/yok-denkligi/` |
| ingilterede yüksek lisans | türetilmiş, hacim ölçülmedi | academix `/ingilterede-master/*` (155 URL) | `/yuksek-lisans/ingiltere/` |
| yurtdışında yüksek lisans maliyetleri | türetilmiş, hacim ölçülmedi | ices `/yurt-disinda-yuksek-lisans-maliyeti-ne-kadar` | `/yuksek-lisans/maliyetler/` |
| ielts nedir | türetilmiş, hacim ölçülmedi | ices `/ielts-nedir` | `/sinavlar/ielts/` |
| ingiltere yaz okulu | türetilmiş, hacim ölçülmedi | ices `/ingiltere-yaz-okulu-programlari` | `/yaz-okulu/ingiltere/` |
| amerikada lise eğitimi | türetilmiş, hacim ölçülmedi | ices `/amerikada-lise-egitimi` | `/lise/amerika/` |
| yurtdışı yaz okulu fiyatları | türetilmiş, hacim ölçülmedi | atlas `yazokullari-malta.pdf` | `/yaz-okulu/fiyatlar/` (F2) |
| ucas başvurusu | türetilmiş, hacim ölçülmedi | elt `/ingilterede-universite/ucas-nedir` | `/universite/ingiltere/ucas/` (F2) |

## 6. 301 yönlendirme haritası

Tarama: kökten iç linkler, aynı host, sıralı, 0,4 sn arayla [D]: 162 sayfa (200) + 161 eğik çizgisiz varyant (hepsi 301). `site:` ~150 sayfa gösteriyordu [R]; linksiz sayfalar için lansmandan önce GSC listesiyle karşılaştırılmalı.

| Tür | Adet | Kural |
|---|---|---|
| `ayni` | 40 | URL aynı, yeni şablon |
| `tasi` | 51 | 1:1 yeni slug |
| `birlestir` | 38 | İçerik hedefe bölüm/SSS olur |
| `kosullu` | 33 | Teyitle kalır (slug düzeltilir), yoksa hub'a |

- Gerçek HTTP 301, host/CDN seviyesinde: Astro `redirects` adapter'sız statik çıktıda meta refresh üretir, durum kodu kullanılmaz (docs.astro.build, 2026-11-02 okundu [D]).
- Tek adım, zincir yok (bugün her iç link eğik çizgisiz yazılı ve 301'e takılıyor [D]).
- `www` → apex 301 (bugün www 200 ile kopya sunuyor [D]); `http` → `https` zaten 301 [D].
- Birleştirme hedefi konu olarak eşdeğer sayfadır (hub'a toplu yönlendirme soft 404 riski [Ç]).

```text
# eski (canli, 2026-11-02 taramasi)            -> yeni                                       tur (not)
# Her satir tek adimda 301; eski URL'nin egik cizgisiz hali de ayni hedefe gider.
# Host: http://* ve https://www.campusglobal.com.tr/* -> https://campusglobal.com.tr/* (yol korunur)
# kosullu: teyit gelirse soldaki hedef, gelmezse parantezdeki hub.
/                                             -> /                                          ayni
/iletisim/                                    -> /iletisim/                                 ayni
/dil-okullari/almanya/                        -> /dil-okullari/almanya/                     ayni
/dil-okullari/amerika/                        -> /dil-okullari/amerika/                     ayni
/dil-okullari/avustralya/                     -> /dil-okullari/avustralya/                  ayni
/dil-okullari/avusturya/                      -> /dil-okullari/avusturya/                   kosullu (onay yoksa -> /dil-okullari/)
/dil-okullari/belcika/                        -> /dil-okullari/belcika/                     kosullu (onay yoksa -> /dil-okullari/)
/dil-okullari/bire-bir/                       -> /dil-okullari/kurslar/birebir/             tasi
/dil-okullari/cekya/                          -> /dil-okullari/cekya/                       kosullu (onay yoksa -> /dil-okullari/)
/dil-okullari/dsh-testdaf/                    -> /sinavlar/testdaf-dsh/                     tasi
/dil-okullari/dubai/                          -> /dil-okullari/dubai/                       ayni
/dil-okullari/fransa/                         -> /dil-okullari/fransa/                      ayni
/dil-okullari/genel-ingilizce/                -> /dil-okullari/kurslar/genel-ingilizce/     tasi
/dil-okullari/guney-afrika/                   -> /dil-okullari/guney-afrika/                ayni
/dil-okullari/guney-kore/                     -> /dil-okullari/guney-kore/                  kosullu (onay yoksa -> /dil-okullari/)
/dil-okullari/hollanda/                       -> /dil-okullari/hollanda/                    kosullu (onay yoksa -> /dil-okullari/)
/dil-okullari/hub/                            -> /dil-okullari/                             tasi
/dil-okullari/ielts-kurs/                     -> /sinavlar/ielts/                           tasi
/dil-okullari/ingiltere-sehir/                -> /dil-okullari/ingiltere/                   birlestir
/dil-okullari/ingiltere/                      -> /dil-okullari/ingiltere/                   ayni
/dil-okullari/irlanda/                        -> /dil-okullari/irlanda/                     ayni
/dil-okullari/is-ingilizcesi/                 -> /dil-okullari/kurslar/is-ingilizcesi/      tasi
/dil-okullari/iskocya/                        -> /dil-okullari/ingiltere/                   birlestir (F2: /dil-okullari/ingiltere/edinburgh/)
/dil-okullari/ispanya/                        -> /dil-okullari/ispanya/                     ayni
/dil-okullari/isvicre/                        -> /dil-okullari/isvicre/                     kosullu (onay yoksa -> /dil-okullari/)
/dil-okullari/italya/                         -> /dil-okullari/italya/                      ayni
/dil-okullari/kanada/                         -> /dil-okullari/kanada/                      ayni
/dil-okullari/konaklama-rehberi/              -> /rehber/dil-okulu-konaklama/               tasi
/dil-okullari/macaristan/                     -> /dil-okullari/macaristan/                  kosullu (onay yoksa -> /dil-okullari/)
/dil-okullari/malta/                          -> /dil-okullari/malta/                       ayni
/dil-okullari/okul-secimi/                    -> /rehber/dil-okulu-secimi/                  tasi
/dil-okullari/polonya/                        -> /dil-okullari/polonya/                     kosullu (onay yoksa -> /dil-okullari/)
/dil-okullari/sure-planlama/                  -> /rehber/dil-okulu-suresi/                  tasi
/dil-okullari/toefl-kurs/                     -> /sinavlar/toefl/                           tasi
/dil-okullari/yeni-zelanda/                   -> /dil-okullari/yeni-zelanda/                kosullu (onay yoksa -> /dil-okullari/)
/dil-okullari/yogun-genel/                    -> /dil-okullari/kurslar/genel-ingilizce/     birlestir
/universite/act-ozet/                         -> /sinavlar/sat/                             birlestir
/universite/almanya-nc-puan/                  -> /universite/almanya/nc-puani/              tasi
/universite/almanya/                          -> /universite/almanya/                       ayni
/universite/amerika/                          -> /universite/amerika/                       ayni
/universite/ap-ozet/                          -> /rehber/ib-a-level-ap-karsilastirma/       birlestir
/universite/avustralya-uni/                   -> /universite/avustralya/                    kosullu (onay yoksa -> /universite/)
/universite/basvuru/                          -> /rehber/yurtdisi-universite-basvurusu/     tasi
/universite/belgeler/                         -> /rehber/universite-basvuru-belgeleri/      tasi
/universite/burs/                             -> /rehber/yurtdisi-universite-burslari/      tasi
/universite/cekya-uni/                        -> /universite/cekya/                         kosullu (onay yoksa -> /universite/)
/universite/foundation-ingiltere/             -> /universite/ingiltere/foundation/          tasi
/universite/fransa-uni/                       -> /universite/fransa/                        kosullu (onay yoksa -> /universite/)
/universite/guney-kore-uni/                   -> /universite/guney-kore/                    kosullu (onay yoksa -> /universite/)
/universite/hangi-universite/                 -> /araclar/uygunluk-kontrolu/                tasi
/universite/hollanda-uni-turleri/             -> /universite/hollanda/                      birlestir
/universite/hollanda/                         -> /universite/hollanda/                      ayni
/universite/hub/                              -> /universite/                               tasi
/universite/ingiltere/                        -> /universite/ingiltere/                     ayni
/universite/irlanda-uni/                      -> /universite/irlanda/                       kosullu (onay yoksa -> /universite/)
/universite/ispanya-uni/                      -> /universite/ispanya/                       kosullu (onay yoksa -> /universite/)
/universite/italya-dsu-ozet/                  -> /universite/italya/dsu-bursu/              tasi
/universite/italya-sinavlar-genel/            -> /universite/italya/                        birlestir
/universite/italya/                           -> /universite/italya/                        ayni
/universite/kanada-uni/                       -> /universite/kanada/                        kosullu (onay yoksa -> /universite/)
/universite/letonya-uni/                      -> /universite/letonya/                       kosullu (onay yoksa -> /universite/)
/universite/litvanya-uni/                     -> /universite/litvanya/                      kosullu (onay yoksa -> /universite/)
/universite/macaristan-ingilizce-hazirlik/    -> /universite/macaristan/                    birlestir
/universite/macaristan/                       -> /universite/macaristan/                    ayni
/universite/polonya-konaklama/                -> /universite/polonya/                       birlestir
/universite/polonya/                          -> /universite/polonya/                       ayni
/universite/prag-baslangic/                   -> /universite/cekya/                         kosullu (birlestir; onay yoksa -> /universite/)
/universite/rusya-uni/                        -> /universite/rusya/                         kosullu (onay yoksa -> /universite/)
/universite/sat-ozet/                         -> /sinavlar/sat/                             tasi
/universite/tr-lise-alman-uni/                -> /universite/almanya/studienkolleg/         tasi
/universite/ukrayna-uni/                      -> /universite/ukrayna/                       kosullu (onay yoksa -> /universite/)
/universite/yok-denklik/                      -> /rehber/yok-denkligi/                      tasi
/yuksek-lisans/abd-basvuru-adimlari/          -> /yuksek-lisans/amerika/basvuru/            tasi
/yuksek-lisans/abd/                           -> /yuksek-lisans/amerika/                    tasi
/yuksek-lisans/almanya/                       -> /yuksek-lisans/almanya/                    kosullu (onay yoksa -> /yuksek-lisans/)
/yuksek-lisans/avustralya/                    -> /yuksek-lisans/avustralya/                 ayni
/yuksek-lisans/butce-kalemleri/               -> /yuksek-lisans/maliyetler/                 tasi
/yuksek-lisans/cekya/                         -> /yuksek-lisans/cekya/                      kosullu (onay yoksa -> /yuksek-lisans/)
/yuksek-lisans/danismanlik-avantaji/          -> /yuksek-lisans/                            birlestir
/yuksek-lisans/destek-ne-iceriyor/            -> /yuksek-lisans/                            birlestir
/yuksek-lisans/dil-hazirlik/                  -> /yuksek-lisans/dil-hazirlik/               ayni
/yuksek-lisans/fransa/                        -> /yuksek-lisans/fransa/                     kosullu (onay yoksa -> /yuksek-lisans/)
/yuksek-lisans/gmat-rehber/                   -> /sinavlar/gmat/                            tasi
/yuksek-lisans/gre-rehber/                    -> /sinavlar/gre/                             tasi
/yuksek-lisans/guney-kore/                    -> /yuksek-lisans/guney-kore/                 kosullu (onay yoksa -> /yuksek-lisans/)
/yuksek-lisans/hazirlik-okulu-almanya/        -> /yuksek-lisans/dil-hazirlik/               birlestir
/yuksek-lisans/hollanda/                      -> /yuksek-lisans/hollanda/                   ayni
/yuksek-lisans/hub/                           -> /yuksek-lisans/                            tasi
/yuksek-lisans/ingiltere/                     -> /yuksek-lisans/ingiltere/                  ayni
/yuksek-lisans/irlanda/                       -> /yuksek-lisans/irlanda/                    ayni
/yuksek-lisans/ispanya/                       -> /yuksek-lisans/ispanya/                    kosullu (onay yoksa -> /yuksek-lisans/)
/yuksek-lisans/italya/                        -> /yuksek-lisans/italya/                     kosullu (onay yoksa -> /yuksek-lisans/)
/yuksek-lisans/kabul-genel/                   -> /rehber/yuksek-lisans-kabul-sartlari/      tasi
/yuksek-lisans/kanada/                        -> /yuksek-lisans/kanada/                     ayni
/yuksek-lisans/letonya/                       -> /yuksek-lisans/letonya/                    kosullu (onay yoksa -> /yuksek-lisans/)
/yuksek-lisans/litvanya/                      -> /yuksek-lisans/litvanya/                   kosullu (onay yoksa -> /yuksek-lisans/)
/yuksek-lisans/macaristan/                    -> /yuksek-lisans/macaristan/                 kosullu (onay yoksa -> /yuksek-lisans/)
/yuksek-lisans/msc/                           -> /yuksek-lisans/                            birlestir
/yuksek-lisans/polonya/                       -> /yuksek-lisans/polonya/                    kosullu (onay yoksa -> /yuksek-lisans/)
/yuksek-lisans/post-study-calisma/            -> /rehber/mezuniyet-sonrasi-calisma-izni/    tasi
/yuksek-lisans/rusya/                         -> /yuksek-lisans/rusya/                      kosullu (onay yoksa -> /yuksek-lisans/)
/yuksek-lisans/ukrayna/                       -> /yuksek-lisans/ukrayna/                    kosullu (onay yoksa -> /yuksek-lisans/)
/lise/abd/                                    -> /lise/amerika/                             tasi
/lise/ap/                                     -> /rehber/ib-a-level-ap-karsilastirma/       birlestir
/lise/ib-a-level/                             -> /rehber/ib-a-level-ap-karsilastirma/       tasi
/lise/ingiltere/                              -> /lise/ingiltere/                           ayni
/lise/isvicre/                                -> /lise/isvicre/                             ayni
/lise/kanada/                                 -> /lise/kanada/                              ayni
/lise/kurum-secimi/                           -> /rehber/yurtdisi-lise-secimi/              tasi
/lise/overview/                               -> /lise/                                     tasi
/lise/yatili/                                 -> /lise/yatili-okullar/                      tasi
/yaz-okulu/abd/                               -> /yaz-okulu/amerika/                        tasi
/yaz-okulu/dil-genel/                         -> /yaz-okulu/                                tasi
/yaz-okulu/etkinlikler/                       -> /yaz-okulu/                                birlestir
/yaz-okulu/grup-akisi/                        -> /yaz-okulu/veli-rehberi/                   birlestir
/yaz-okulu/guvenlik/                          -> /yaz-okulu/veli-rehberi/                   tasi
/yaz-okulu/ingiltere/                         -> /yaz-okulu/ingiltere/                      ayni
/yaz-okulu/irlanda/                           -> /yaz-okulu/irlanda/                        ayni
/yaz-okulu/kalite-standarti/                  -> /yaz-okulu/veli-rehberi/                   birlestir
/yaz-okulu/kampus/                            -> /yaz-okulu/                                birlestir
/yaz-okulu/kanada/                            -> /yaz-okulu/kanada/                         ayni
/yaz-okulu/konaklama/                         -> /yaz-okulu/veli-rehberi/                   birlestir
/yaz-okulu/malta/                             -> /yaz-okulu/malta/                          ayni
/yaz-okulu/sinav/                             -> /yaz-okulu/                                birlestir
/yaz-okulu/transfer/                          -> /yaz-okulu/veli-rehberi/                   birlestir
/sertifika/amerika/                           -> /sertifika/amerika/                        ayni
/sertifika/avustralya/                        -> /sertifika/avustralya/                     ayni
/sertifika/dil-meslek/                        -> /sertifika/                                birlestir
/sertifika/hub/                               -> /sertifika/                                tasi
/sertifika/ingiltere/                         -> /sertifika/ingiltere/                      ayni
/sertifika/irlanda/                           -> /sertifika/irlanda/                        ayni
/sertifika/italya/                            -> /sertifika/italya/                         ayni
/sertifika/kanada/                            -> /sertifika/kanada/                         ayni
/sertifika/katilim-profili/                   -> /sertifika/                                birlestir
/sertifika/kisa-program/                      -> /sertifika/                                birlestir
/sertifika/nedir/                             -> /sertifika/                                birlestir
/work-study/avustralya-irlanda-karsilastirma/ -> /work-and-study/                           birlestir
/work-study/avustralya/                       -> /work-and-study/avustralya/                tasi
/work-study/basvuru-sartlari/                 -> /work-and-study/sartlar/                   tasi
/work-study/dubai/                            -> /work-and-study/dubai/                     tasi
/work-study/irlanda/                          -> /work-and-study/irlanda/                   tasi
/work-study/kanada/                           -> /work-and-study/kanada/                    tasi
/work-study/kurum/                            -> /work-and-study/                           birlestir
/work-study/malta/                            -> /work-and-study/malta/                     tasi
/work-study/mesleki/                          -> /work-and-study/                           birlestir
/work-study/neden-avustralya-panel/           -> /work-and-study/avustralya/                birlestir
/work-study/overview/                         -> /work-and-study/                           tasi
/work-study/post-study/                       -> /rehber/mezuniyet-sonrasi-calisma-izni/    birlestir
/work-travel/abd/                             -> /work-and-travel/                          birlestir
/work-travel/butce-genel/                     -> /work-and-travel/fiyatlar/                 tasi
/work-travel/erken-basvuru/                   -> /work-and-travel/basvuru-takvimi/          birlestir
/work-travel/guney/                           -> /work-and-travel/                          birlestir
/work-travel/is-alanlari/                     -> /work-and-travel/is-alanlari/              tasi
/work-travel/j1-vize/                         -> /work-and-travel/j1-vizesi/                tasi
/work-travel/overview/                        -> /work-and-travel/                          tasi
/work-travel/pasaport-sevis/                  -> /work-and-travel/j1-vizesi/                birlestir
/work-travel/sartlar/                         -> /work-and-travel/sartlar/                  tasi
/work-travel/sss-gelir/                       -> /work-and-travel/is-alanlari/              birlestir
/work-travel/sss-ikinci-is/                   -> /work-and-travel/is-alanlari/              birlestir
/work-travel/sss-ingilizce/                   -> /work-and-travel/sartlar/                  birlestir
/work-travel/sss-self-placement/              -> /work-and-travel/is-alanlari/              birlestir
/work-travel/takvim/                          -> /work-and-travel/basvuru-takvimi/          tasi
```

## 7. Teknik SEO lansman kontrol listesi

**Bugün [D]:** robots.txt ve sitemap 404; 157/162 canonical 301 veren URL'yi gösteriyor, 5 sayfada yok; 24 benzersiz görselin 14'ü hiç alt almıyor; tek form ve tek WhatsApp linki `/universite/hangi-universite/`'de, gizlilik linki ana sayfaya gidiyor; Meta Pixel onaysız yükleniyor, GA4 yok; portal `/login` 200, noindex yok.

- [ ] `robots.txt`: `Allow: /` + `Sitemap: https://campusglobal.com.tr/sitemap-index.xml`; `/tesekkurler/` engellenmez, noindex çözer.
- [ ] Sitemap: `@astrojs/sitemap`, yalnız 200 + indekslenebilir canonical URL, `lastmod` = `updatedDate`; GSC ve Bing'e gönderim.
- [ ] Canonical: mutlak, apex, eğik çizgili, parametresiz; Astro `site`, `trailingSlash: 'always'`, `build.format: 'directory'`, iç linkler tek link bileşeninden.
- [ ] noindex: `/tesekkurler/`. 404 sayfası gerçek 404 kodu, hat linkleri ve form.
- [ ] portal.campusglobal.com.tr: tüm yanıtlara `X-Robots-Tag: noindex, nofollow`. Sahibi biziz (kullanıcı kararı 2026-11-02), ama değişiklik Astro'da değil portalın Next.js/nginx ayarında; robots.txt ile engellenmez (Google noindex'i görmeli), sonra GSC Kaldırma aracı.
- [ ] Şema bölüm 3'e göre, build'de JSON-LD testi. Başlık ≤ 60, açıklama ≤ 155 karakter, şablon başına OG görseli, `<html lang="tr">`, fiyat/rehberde "Son güncelleme".
- [ ] Lansman günü: staging'i aynı betikle tara (0 kırık link, 0 zincir), 301 listesini üretimde test et.

**Core Web Vitals bütçesi (mobil p75, öneri):** LCP ≤ 2,5 sn · INP ≤ 200 ms · CLS ≤ 0,1 · JS ≤ 80 KB gzip (araç ≤ 150 KB) · LCP görseli ≤ 120 KB AVIF/WebP · ≤ 2 font ailesi, latin-ext · Pixel, GA4, ICEF rozeti onaydan sonra · SVG tekrarı yerine sprite (bugün ana sayfada 161 SVG [D]); her PR'da Lighthouse CI.

**Alt politikası:** bilgi taşıyan görselde ne ve nerede, Türkçe, ≤ 125 karakter ("Londra'da dil okulu sınıfında ders yapan öğrenciler"), anahtar kelime yığını yok; dekoratif görsel ve etiketli bayrak `alt=""`; öğrenci fotoğrafı yazılı izinle; alt'sız `<img>` build hatası.

**İç link kuralları:**
- Pillar → ülkedeki teyitli spoke'lar, fiyat sayfası, ofisler; spoke → breadcrumb (Ana sayfa > Hat > Ülke > Şehir) + pillar.
- Spoke ↔ spoke: aynı ülkenin diğer hatları, aynı hattın en fazla 4 komşu ülkesi; sınav ↔ seviye (`/sinavlar/ielts/` ↔ `/yuksek-lisans/ingiltere/`).
- Rehber → 1 pillar + 1-3 spoke; spoke → en fazla 3 rehber. Hesaplayıcı tüm dil/yaz okulu sayfalarından, uygunluk tüm üniversite/YL sayfalarından; ofis → 5 popüler program; her formda "Size en yakın ofis".
- Her sayfaya en az 3 iç link, ana sayfadan en fazla 3 tık; anlatımlı çapa ("Malta dil okulu fiyatları"), "Sayfaya git" yok (bugün ana sayfada 6 kez [D]).

## 8. Dönüşüm ölçümü

| Olay | Tetik | Parametreler | Hedef |
|---|---|---|---|
| `generate_lead` | Sunucu 2xx döndüğünde | `form_variant`, `form_placement` (hero, hub, spoke, rehber, hesaplayici, ofis, landing), `program`, `ulke`, `influencer_ref` | GA4 anahtar etkinlik; Meta `Lead` |
| `whatsapp_click` | wa.me tıklaması | `wa_line` (dil, uni, sinav, genel), `placement` (sticky, header, satir_ici, sonuc, tesekkur) | GA4 anahtar etkinlik; Meta `Contact` |
| `phone_click` | tel: tıklaması | `phone_line` (merkez, ofis_{sehir}), `placement` | GA4 anahtar etkinlik; Meta `Contact` |
| `calculator_start`, `calculator_complete` | İlk seçim; toplam göründü | `ulke`, `sehir`, `hafta`, `konaklama`, `toplam_bandi` | GA4 |
| `eligibility_start`, `eligibility_complete` | İlk cevap; sonuç | `program`, `sonuc_tipi` | GA4 |
| `form_start`, `form_error` | İlk alan; hata | `form_variant`, `field` | Huni |

- Analitik ve Pixel çerez onayından sonra çalışır; KVKK kapsamı hukuk teyidi ister [Ç].
- `cg-ref-persist.js` korunur: `ref`/`influencer`/`utm_ref` lead'e `influencer_ref` olarak eklenir; yorumuna göre lead'ler bugün Make.com webhook'una gidiyor [D: yorum okundu, uç nokta test edilmedi].
- Gizli alanlar: `page_path`, `template`, `form_placement`, `utm_*`, `gclid`, `fbclid`, `influencer_ref`, hesap/uygunluk JSON'u; WhatsApp hazır mesajında sayfa kodu (ör. `[DO-MALTA]`) [Ç].

**Lead formu (F-kısa):**

| Alan | Tür | Zorunlu | Not |
|---|---|---|---|
| Ad soyad | metin | evet | `autocomplete="name"` |
| Telefon (WhatsApp) | tel | evet | +90 5XX maskesi, anlık doğrulama, açık hata metni |
| İlgilendiği program | select | evet | Sayfadan dolu |
| Hedef ülke | select | evet | Sayfadan dolu; "Henüz karar vermedim" |
| KVKK | checkbox | evet | "KVKK Aydınlatma Metni'ni okudum." (`/kvkk/`) |
| Ticari ileti izni | checkbox | hayır, boş | Ayrı açık rıza (İYS); hukuk teyidi [Ç] |

E-posta ve şehir ilk görüşmede alınır [Ç]; canlıdaki tek form 5 alan istiyor [D].

## 9. Sıradaki ana ekranlar (UX için)

1. **`/dil-okullari/malta/` (ürün x ülke):** en zayıf SERP'lerden biri, 12 ülke sayfasının şablonu; fiyat bandı, okul listesi, form ve sticky bar'ı birlikte sınar.
2. **`/dil-okullari/ingiltere/fiyatlar/` (fiyat + hesaplayıcı):** rakipte olmayan farklılaştırıcı, en karmaşık etkileşim (hafta x şehir x konaklama → toplam → F-hesap).
3. **`/universite/almanya/` (seviye spoke + uygunluk):** SERP'te ekşi 1.; öğrenci ve veli birlikte karar verir, yol seçimi forma bağlanmalı.
4. **`/ofisler/izmir/` (ofis):** 6 şehirde yerel arama ve "yalnız kalma" korkusuna gerçek adres ve kişiyle cevap.

## 10. Açık sorular ve müşteriden gereken veri

- [ ] Google puanı, yorum sayısı, ofis bazında Google Business Profile; öğrenci sayısı, kuruluş yılı.
- [ ] En az 6 izinli öğrenci hikâyesi (foto, ülke, program).
- [ ] Gerçek fiyatlar: İngiltere, Malta, İrlanda, Kanada matrisi, ek ücretler, kur politikası, geçerlilik; CG hizmet bedeli var mı?
- [ ] Partner okullar (ülke/şehir), logo izni.
- [ ] 32 koşullu ülke sayfası için hizmet teyidi (bölüm 6).
- [ ] WhatsApp: hizmet başına mı tek numara mı, mesai dışı yanıt.
- [ ] 6 ofis: adres, telefon, konum, foto, danışman; "Hafta içi 09:00-18:30" [D] hepsi için mi; hangisi merkez?
- [ ] ICEF IAS #7081 profil linki, sertifika görseli; başka gerçek akreditasyon.
- [ ] Hukuk: KVKK aydınlatma, çerez politikası, açık rıza metinleri, ticari unvan, VERBİS.
- [ ] Lead akışı: Make.com mu CRM mi, ofis dağıtım kuralı; "danışmanınız aynı gün döner" sözü [D] tutulabilir mi?
- [ ] Türkiye'de sınav hazırlık dersi var mı?
- [ ] W&T sponsoru, 2027 takvimi, ücret; Teach in USA var mı? (Sayfası yok, kartı `/work-travel/overview`'a gidiyor [D].)
- [ ] Yaz okulu 2027: programlar, yaş, gözetmen oranı, grup liderli çıkış, sigorta.
- [ ] İmzalı danışmanlar; GA4, GSC, Meta erişimi; sosyal profiller.
- [ ] Yeni hosting (gerçek 301 desteği şart; bugün Hostinger [D]).
