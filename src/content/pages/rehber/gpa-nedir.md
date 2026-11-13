---
# R628 /rehber/gpa-nedir/ (T09 guide, P1, guides wave 2, agent H4). YÖK conversion values live in src/content/facts/yok-not-donusum.json (tokens in the body); the Michigan example reads michigan-universitesi.json. Worked examples are our own arithmetic. Template cloned: /rehber/master-ne-demek/.
path: /rehber/gpa-nedir/
template: T09
register: R628
title: "GPA nedir? Hesaplama ve 100’lük karşılığı | Campus Global"
description: "GPA nedir, nasıl hesaplanır, cumulative GPA ve CGPA ne demek? YÖK’ün 4’lük-100’lük tablosu ve yurtdışındaki üniversitelerin notu nasıl çevirdiği."
cardTitle: "GPA nedir?"
cardText: "Hesaplama, CGPA, YÖK tablosu ve yurtdışı dönüşüm."
h1: "GPA nedir? GPA hesaplama, CGPA ve 4’lük notun 100’lük karşılığı"
lead: "GPA, derslerden aldığın notların kredilerle ağırlıklandırılmış ortalaması. Nasıl hesaplandığını, CGPA farkını, YÖK’ün dönüşüm tablosunu ve yurtdışında notun nasıl çevrildiğini anlattık."
pill: "Rehber · Belgeler"
line: rehber
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Rehber", "/rehber/"]
  - ["GPA nedir?", "/rehber/gpa-nedir/"]
priority: P1
phase: "2"
headTerm: "gpa nedir"
supportingTerms: ["gpa", "gpa hesaplama", "cumulative gpa nedir", "cgpa nedir"]
ymyl: true
reviewBy: 2027-02-01
updatedDate: 2026-11-11
publishedDate: 2026-11-11
sources:
  - { name: "NCES (ABD Eğitim Bakanlığı), NAEP High School Transcript Study: How is Grade Point Average Calculated?", url: "https://nces.ed.gov/nationsreportcard/hsts/howgpa.aspx", accessed: 2026-11-11 }
  - { name: "Resmî Gazete, 20 Eylül 2026, Tekirdağ Namık Kemal Üniversitesi Hukuk Fakültesi Eğitim-Öğretim ve Sınav Yönetmeliği", url: "https://www.resmigazete.gov.tr/eskiler/2026/09/20260920-6.htm", accessed: 2026-11-11 }
  - { name: "Resmî Gazete, 30 Eylül 2026, Koç Üniversitesi Lisans ve Ön Lisans Eğitim ve Öğretim Yönetmeliğinde Değişiklik", url: "https://www.resmigazete.gov.tr/eskiler/2026/09/20260930-2.htm", accessed: 2026-11-11 }
  - { name: "YÖK, 4’lük Sistemdeki Notların 100’lük Sistemdeki Karşılıkları", url: "https://personel.yok.gov.tr/documentFiles/17532690942.4luk%20sistemin%20100%20luk%20sistemde%20ki%20karsiligi.pdf", accessed: 2026-11-11 }
  - { name: "KMK, Vereinbarung über die Festsetzung der Gesamtnote bei ausländischen Hochschulzugangszeugnissen (15.03.1991, 12.09.2013 tarihli metin)", url: "https://www.kmk.org/fileadmin/Dateien/pdf/ZAB/Hochschulzugang_Beschluesse_der_KMK/GesNot05.pdf", accessed: 2026-11-11 }
  - { name: "TUM, Notenumrechnung mit der Bayerischen Formel", url: "https://www.tum.de/studium/bewerbung/infoportal-bewerbung/bayerische-formel", accessed: 2026-11-11 }
  - { name: "uni-assist, Türkiye için belge bilgileri (not dönüşümü notu)", url: "https://www.uni-assist.de/tools/laenderhinweise/laenderdetails/country/tr/", accessed: 2026-11-11 }
  - { name: "NCES College Navigator, University of Michigan-Ann Arbor (kabulde not ortalaması notu)", url: "https://nces.ed.gov/collegenavigator/?id=170976", accessed: 2026-11-11 }
sections:
  heads:
    related: { title: "Başvuru dosyana devam et", lead: "Transkript, yüksek lisans şartları, not çevirme aracı ve belgeler." }
    lead: { title: "Not ortalamanı birlikte okuyalım", lead: "Transkriptini ve hedef ülkeni yaz; ortalamanın o ülkede nasıl okunacağına ve hangi programlara uyduğuna birlikte bakalım." }
  related:
    - /rehber/transkript-nedir/
    - /rehber/yuksek-lisans-kabul-sartlari/
    - /araclar/nc-hesaplama/
    - /rehber/universite-basvuru-belgeleri/
---
GPA, İngilizce “grade point average” kısaltması ve Türkçede not ortalaması demek. ABD Eğitim Bakanlığı’na bağlı NCES’in tanımıyla en yaygın ölçek 4’lük: A 4, B 3, C 2, D 1, F 0 puan sayılıyor ve GPA, kazanılan toplam not puanının alınan toplam krediye bölünmesiyle bulunuyor. Türkiye’deki üniversitelerde aynı hesap genel not ortalaması (GNO) adıyla yapılıyor, ama harf notlarının karşılığı üniversiteden üniversiteye değişiyor. Bu sayfa GPA’nın nasıl hesaplandığını, cumulative GPA ve CGPA farkını, YÖK’ün 4’lük-100’lük tablosunu ve yurtdışındaki kurumların notunu nasıl çevirdiğini anlatıyor.

> Son kontrol: 11 Kasım 2026. Not ölçekleri ve dönüşüm kuralları her kurumun kendi yönetmeliğinde yazar. 4’lük notu 100’lüğe çeviren ve her yerde geçerli tek bir resmî tablo yoktur; başvurduğun kurum notunu kendi kuralıyla çevirir.

## GPA nedir, GPA ne demek?

GPA, bir dönemde ya da tüm öğrenimin boyunca aldığın derslerin notlarının, derslerin kredisiyle ağırlıklandırılmış ortalamasıdır. NCES’in açıklamasına göre her dersin harf notu bir puana çevriliyor (A 4, B 3, C 2, D 1, F 0), bu puan dersin kredisiyle çarpılıyor ve toplam, alınan kredilerin toplamına bölünüyor. Not almadığın dersler, örneğin geçti/kaldı (pass/fail) ya da dinleyici olarak alınan dersler, ortalamaya girmiyor.

Türkiye’de yönetmelikler aynı mantığı kullanıyor. Tekirdağ Namık Kemal Üniversitesi Hukuk Fakültesi’nin 2026 yönetmeliğine göre not ortalaması; harf notunun katsayısı ile dersin kredisinin çarpımlarının toplamının, bu derslerin toplam kredisine bölünmesiyle bulunuyor ve sonuç iki ondalık basamağa yuvarlanıyor. Yani “GPA nedir” sorusunun Türkiye’deki karşılığı, transkriptinde gördüğün genel not ortalaması (GNO) satırı. Transkriptin ne olduğu için [transkript nedir](/rehber/transkript-nedir/) sayfasına bakabilirsin.

## GPA hesaplama: adım adım örnek

Aşağıdaki örnek bizim hesabımız ve Tekirdağ Namık Kemal Üniversitesi Hukuk Fakültesi yönetmeliğindeki katsayıları kullanıyor (AA 4,00, BB 3,00, CC 2,00):

| Ders | Kredi | Harf notu | Katsayı | Kredi × katsayı |
|---|---|---|---|---|
| Matematik | 6 | AA | 4,00 | 24,00 |
| Fizik | 5 | BB | 3,00 | 15,00 |
| Tarih | 3 | CC | 2,00 | 6,00 |
| **Toplam** | **14** | | | **45,00** |

GPA = 45,00 / 14 = 3,214. Yönetmelikteki kurala göre ondalıktan sonraki üçüncü basamak beşten küçük olduğu için ikinci basamak değişmiyor ve sonuç 3,21 oluyor. GPA hesaplama her yerde bu üç adımdan oluşuyor: harf notunu katsayıya çevir, krediyle çarp, toplamı toplam krediye böl. Farklılık katsayılarda ve hangi derslerin ortalamaya girdiğinde çıkıyor.

## Türkiye’de harf notları üniversiteye göre değişir

Aynı harf her üniversitede aynı katsayıya karşılık gelmiyor. İki yönetmelik bu farkı gösteriyor:

| Harf notu | Tekirdağ Namık Kemal Üniv. Hukuk Fakültesi | Koç Üniversitesi |
|---|---|---|
| En yüksek not | AA = 4,00 (90-100 puan) | A+ ve A = 4,00 |
| İkinci basamak | BA = 3,50 (80-89 puan) | A- = 3,70 |
| Orta | BB = 3,00, CB = 2,50, CC = 2,00 | B+ = 3,30, B = 3,00, B- = 2,70, C+ = 2,30, C = 2,00, C- = 1,70, D+ = 1,30 |
| En düşük harf (başarısız notlar hariç) | DD = 1,50 (koşullu başarılı) | D = 1,00 (Zayıf) |
| Başarısız | FF = 0,00 | F ve FF = 0,00 |

Bu yüzden bir yurtdışı kurum transkriptine bakarken not ölçeğinin açıklamasını da görmek ister. Ölçek transkriptte ya da diploma ekinde yazmıyorsa üniversitenden bir açıklama yazısı istemen gerekebilir. Not ortalamasının çift anadal başvurusunda nasıl kullanıldığını [ÇAP ne demek](/rehber/cap-nedir/) sayfasında anlattık.

## Cumulative GPA nedir? CGPA nedir?

Cumulative GPA (kümülatif GPA, kısaca CGPA), tüm dönemlerde aldığın derslerin birlikte hesaplanan ortalaması. Dönem GPA’sı yalnızca o dönemin derslerini sayar. Türkiye’deki karşılıkları: genel not ortalaması (GNO), cumulative GPA’ya; dönem ya da yıl not ortalaması (Tekirdağ Namık Kemal Üniversitesi Hukuk Fakültesi yönetmeliğinde YSNO) dönem GPA’sına denk düşüyor. Aynı yönetmeliğe göre genel not ortalaması, öğrencinin üniversiteye girişinden itibaren aldığı derslerin tümüyle hesaplanıyor ve tekrar edilen derslerde en son not sayılıyor. Bu eşleştirme bizim açıklamamız; yönetmelikler İngilizce terimleri kullanmıyor. Yurtdışı başvuru formunda “cumulative GPA” ya da “CGPA” sorulduğunda transkriptindeki genel ortalamayı yazarsın.

## 4’lük not 100’lük sisteme nasıl çevrilir? YÖK tablosu

YÖK, “4’lük Sistemdeki Notların 100’lük Sistemdeki Karşılıkları” adıyla bir tablo yayımlıyor. Tablodan seçilmiş satırlar:

| 4’lük not = 100’lük karşılığı (YÖK tablosu) |
|---|
| {{fact:yok-not-donusum.gpa-4-00}} |
| {{fact:yok-not-donusum.gpa-3-50}} |
| {{fact:yok-not-donusum.gpa-3-00}} |
| {{fact:yok-not-donusum.gpa-2-50}} |
| {{fact:yok-not-donusum.gpa-2-00}} |
| {{fact:yok-not-donusum.gpa-1-00}} (tablonun en alt satırı) |

Tablodaki değerler {{fact:yok-not-donusum.gpa-1-00}} ile {{fact:yok-not-donusum.gpa-4-00}} arasında eşit adımlarla ilerliyor; yani 100’lük karşılık = 30 + (4’lük not - 1) × 70 / 3 formülü tablonun değerlerini veriyor; tablo sonucu iki basamakta kesiyor (bu bizim hesabımız, YÖK tabloda formül yazmıyor). Ara bir değer için tablonun kendisine bak.

Önemli uyarı: Bu tablo YÖK’ün yayımladığı bir dönüşüm. Yurtdışındaki bir üniversite ya da başvuru kurumu bu tabloyu kullanmak zorunda değil ve çoğu zaman kendi yöntemini uyguluyor. “4,00 üzerinden 3,00 kaç eder?” sorusunun tek bir evrensel cevabı yok; cevap notunu kimin değerlendirdiğine bağlı.

## Yurtdışında not ortalaması nasıl çevrilir?

**Almanya:** Kültür Bakanları Konferansı’nın (KMK) yabancı okul bitirme belgelerinin notu için verdiği kararda “modifiye Bavyera formülü” yer alıyor ve TUM gibi üniversiteler yurtdışında alınan notlar için de bu formülü kullanıyor: X = 1 + 3 × (Nmax - Nd) / (Nmax - Nmin). Burada Nmax en iyi not, Nmin en düşük geçer not, Nd senin ortalaman; sonuç bir ondalık basamağa kadar hesaplanıyor ve yuvarlanmıyor. uni-assist, Türkiye’de üniversite okumuş adaylarda tek bir dersi ya da dönemi geçmek için gereken notu değil, mezuniyet için gereken en düşük notu dikkate aldığını ve bu notun genellikle diploma ekinin 4.2 maddesinde yazdığını belirtiyor. Örnek (bizim hesabımız): Nmax 4,00, diploma ekinde mezuniyet için en düşük not 2,00 ve ortalaman 3,21 ise X = 1 + 3 × 0,79 / 2,00 = 2,185; KMK kuralıyla 2,1. Yüksek lisans başvurusunda üniversitenin kendi kuralı farklı olabilir. TUM, kendi hesaplayıcısının yalnızca ilk fikir verdiğini ve bağlayıcı olmadığını yazıyor. Kendi notunu denemek için [NC hesaplama aracımızı](/araclar/nc-hesaplama/) kullanabilirsin.

**ABD:** NCES’in lise transkript çalışmasında 100’lük notlar, okul başka bir karşılık belirtmedikçe 90-100 = A (4,0), 80-89 = B (3,0), 70-79 = C (2,0), 60-69 = D (1,0), 60 altı = F (0,0) olarak standartlaştırılıyor. Bu bir araştırmanın standartlaştırma kuralı, her üniversitenin kuralı değil. Örneğin Michigan Üniversitesi, NCES kaydındaki notunda birinci sınıf adaylarının lise ortalamasını 9, 10 ve 11. sınıf dersleri için ağırlıksız 4,0 ölçeğine çevirdiğini ve yalnızca harf notunun kendisini kullandığını yazıyor; ayrıntılar [Michigan Üniversitesi](/universite/amerika/michigan-universitesi/) sayfasında. Yüksek lisans başvurusunda programların ortalamayı nasıl okuduğunu [yurtdışında yüksek lisans şartları](/rehber/yuksek-lisans-kabul-sartlari/) rehberinde anlattık.

## GPA kaç olmalı?

Tek bir eşik yok. Michigan Üniversitesi’nin NCES kaydı da kabulü tek bir not ortalamasına ya da test puanına göre vermediğini söylüyor. Hedef programın sayfasında yazan şartı esas al ve ortalamanın o kurumda hangi yöntemle çevrileceğini öğren.

## Campus Global not ortalaması konusunda ne yapar?

Campus Global, transkriptini ve hedef ülkelerini seninle birlikte okur: ortalamanın hedef kurumda hangi yöntemle değerlendirileceğini, not ölçeğini gösteren hangi belgeye ihtiyacın olduğunu ve profiline uyan programları konuşuruz. Notunu resmî olarak çeviren ya da kabul kararı veren biz değiliz; bunu başvurduğun kurum yapar ve biz kabul vaat etmeyiz.
