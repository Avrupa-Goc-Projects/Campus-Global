---
# WP-09: language schools hub (T02). Ported from mock dil-okullari/hub (gen-c/pg_dil.py page_dil_hub),
# rewritten from the live /dil-okullari/hub/ page. No prices: every amount is a `gap`.
# `heads`, `hero` and the chooser `qid` / `places` / `link` / `more` keys need the WP-04 schema extension
# (requested by WP-08); until it lands the zod parse drops them and the template defaults apply.
path: /dil-okullari/
template: T02
title: "Yurtdışında dil okulu: ülke ve kurs seçimi | Campus Global"
description: "Yurtdışında dil okulu için ülkeni seç, kurs ve konaklamayı karşılaştır, vize adımlarını tek dosyada planla. İlk görüşme ücretsiz, ofiste ya da online."
cardTitle: "Dil okulları"
cardText: "Tüm ülkeler ve kurs türleri tek sayfada."
h1: "Yurtdışı dil okulu: Dili konuşulduğu yerde öğren."
lead: "Genel, akademik ya da iş İngilizcesi fark etmez: kursu, konaklamayı ve vize adımlarını tek dosyada birleştiriyoruz. Önce dil okuluna gidenlerin hikâyelerini izle, sonra ülkeni seç."
pill: "Dil okulları"
line: dil
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Dil okulları", "/dil-okullari/"]
priority: P2
phase: "1"
legacyPaths:
  - /dil-okullari/hub/
updatedDate: 2026-11-10
headTerm: "dil okulu"
supportingTerms: ["yurtdışı dil okulu"]
sections:
  heads:
    facts: { title: "Dil okulu yolu kısaca", lead: "Bu sayfada sırayla anlattıklarımız. Birine dokun, o bölüme gidelim." }
    chooser: { title: "Sen hangi dil yolundasın?", lead: "Birini seç; ne anlama geldiğini kısaca anlatalım. Hangisinin sana uyduğunu ilk görüşmede netleştiririz." }
    destinations: { title: "Nereye gitmek istersin?", lead: "Bir ülkeye dokun; okulları, bütçe kalemlerini ve takvimi o ülkenin sayfasında anlatıyoruz." }
    process: { title: "Dil okulu nasıl ilerliyor?", lead: "Dört adım var ve her birinde ne olacağını baştan bilirsin. Bu soruları çok duyduk, cevapları burada." }
    costs: { title: "Fiyatlar nasıl okunur?", lead: "Okul ücretleri çoğunlukla gidilen ülkenin parasıyla hesaplanır. Rakamları ilk görüşmede, kalem kalem ve yazılı veriyoruz." }
    faq: { title: "Aklına takılanlar", lead: "En sık sorulanları cevapladık. Burada olmayanı danışmanına sorabilirsin." }
    related: { title: "Buradan nereye?", lead: "Aynı yolun diğer sayfaları ve komşu programlar." }
  hero:
    railTitle: "Dil okuluna gidenlerin hikâyeleri"
  stories: [mt_dil, ie_dil, gb_dil, veli]
  facts:
    - { value: "4", label: "kurs türü", href: "#yolunu-sec", title: "Kurs türleri" }
    - { value: "{tiles}", label: "ülke rehberi", gap: "ülke sayısı", href: "#ulkeler", title: "Ülkeler" }
    - { value: "4", label: "kayıt adımı", href: "#nasil-calisiyoruz", title: "Kayıt adımları" }
    - { value: "5", label: "bütçe kalemi", href: "#cost-title", title: "Bütçe kalemleri" }
  chooser:
    qid: dilch
    question: "Dil okuluna ne için gitmek istiyorsun?"
    more: "Bir ülkeyi çoktan seçtiysen <a class=\"link\" href=\"#ulkeler\">ülke rehberlerine</a> geç."
    options:
      - icon: message-circle
        name: "Genel İngilizce"
        hint: "Konuşmayı rahatlatmak, günlük dili oturtmak istiyorum"
        detail: "Temel seviyedeysen yoğun kursla haftalık ders sayısını artırabilirsin. Seviyen iyi ama pratiğin eksikse genel kurs, ders dışı zamanı sokakta ve okulda konuşarak geçirmene yer açar. Hangisinin uygun olduğu hedefine ve süreye bağlı."
        places: "Malta, İngiltere, İrlanda, Kanada, Amerika, Avustralya ve diğerleri"
        link: { label: "Genel İngilizce rehberine bak", path: /dil-okullari/kurslar/genel-ingilizce/ }
      - icon: clipboard-check
        name: "Akademik İngilizce ve sınav hazırlığı"
        hint: "IELTS ya da TOEFL için hazırlanacağım"
        detail: "Sınav odaklı kurslarda sınav tarihini kurs bitişine kilitlemeden önce merkez kontenjanını ve vize süresini kontrol ederiz."
        link: { label: "IELTS rehberine bak", path: /sinavlar/ielts/ }
      - icon: briefcase
        name: "İş İngilizcesi"
        hint: "Kariyerim için mesleki dil lazım"
        detail: "İş İngilizcesi ve 30 yaş üstü programlar için okul ve süreyi hedef sektörüne göre seçeriz."
      - icon: sparkles
        name: "Özel programlar"
        hint: "Havacılık, hukuk ya da öğretmen eğitimi"
        detail: "Havacılık İngilizcesi, hukuk İngilizcesi ve öğretmen eğitimi (teacher training) gibi özel hatlar için okul listesini senin için çıkarırız."
  destinations:
    - { country: ingiltere, line: dil }
    - { country: irlanda, line: dil }
    - { country: malta, line: dil }
    - { country: kanada, line: dil }
    - { country: amerika, line: dil }
    - { country: avustralya, line: dil }
    - { country: yeni-zelanda, line: dil }
    - { country: almanya, line: dil }
    - { country: hollanda, line: dil }
    - { country: fransa, line: dil }
    - { country: ispanya, line: dil }
    - { country: italya, line: dil }
  process:
    variant: basic
    steps:
      - label: "Görüşme"
        studentQ: "Hangi kursu seçeceğimi bilmiyorum."
        studentA: "Seviyeni, süreni, bütçeni ve hedefini (sınav, iş, akademik geçiş) konuşuruz. Ülke ve kurs tipini bu görüşmede seçeriz."
        parentQ: "Çocuğumuz için hangi kurs ve süre mantıklı?"
        parentA: "İlk görüşmeye ikiniz de katılın. Seviyeyi, hedefi ve bütçeyi aynı masada konuşur, karar notlarını paylaşırız."
      - label: "Teklif"
        studentQ: "Toplam ne kadar tutacak?"
        studentA: "Okul ve tarih alternatifleriyle kurs ve konaklama kalemlerini, ülkenin parasıyla yazılı bir özet olarak veririz. İptal ve depozito koşulları da yazılıdır."
        parentQ: "Para birimi ve ek kalemler nasıl işleyecek?"
        parentA: "Ücretler çoğunlukla ülkenin parasıyla hesaplanır. Kur ve kampanya dönemlerini yazılı karşılaştırmayla gösteririz; sonradan çıkan kalem olmaz."
      - label: "Başvuru"
        studentQ: "Okul kaydı ile vize aynı anda mı yürüyor?"
        studentA: "Evet, paralel ilerler. Pasaport, finans ve sağlık formları için profiline göre bir checklist alırsın; konsolosluk randevusuna hazırlanırız."
        parentQ: "Vize ve evrak tarafında bize ne düşer?"
        parentA: "Sizden istenecek mali belgeleri baştan söyleriz. Hangi evrakın ne zaman gerektiğini takvimle veririz."
      - label: "Gidiş"
        studentQ: "Oraya varınca ne yapacağım?"
        studentA: "Kabul ve vize sonrası konaklamayı kesinleştirir, uçuş ve varış koordinasyonunu kurarız. Transfer ve oryantasyon notları ile yerel acil hatlar sende olur."
        parentQ: "Gittikten sonra nasıl haber alacağız?"
        parentA: "Varış koordinasyonu planlıdır; okul yazışması ve evrak tek koordinatörde kalır. Dönem boyunca ulaşabileceğiniz bir hat açık."
  costs:
    title: "Bir dil okulu teklifi neleri içerir?"
    rows:
      - { label: "Kurs ücreti", note: "Hafta sayısı ve ders yoğunluğuna göre", value: null, gap: "haftalık ücret aralığı" }
      - { label: "Konaklama", note: "Aile yanı, rezidans, öğrenci evi ya da paylaşımlı daire", value: null, gap: "haftalık konaklama aralığı" }
      - { label: "Kayıt ve materyal", note: "Okula göre değişir", value: null, gap: "kayıt ve materyal ücreti" }
      - { label: "Sigorta, vize, uçuş", note: "Ülkeye ve sezona göre", value: null, gap: "tutar aralıkları" }
      - { label: "Para birimi", note: "Ücretler hangi parayla yazılır?", value: "Euro, sterlin, Amerikan doları, Kanada ya da Avustralya doları: okulun ülkesine göre.", kind: text }
    footnote: "Kampanya ve paket dönemlerinde yazılı karşılaştırma yaparız; iptal ve depozito koşulları teklifte yazılı gelir."
  faqs:
    - dil/hub-yogun-mu-genel-mi
    - dil/hub-iki-ulkeyi-karsilastirabilir-miyim
    - dil/hub-vize-garanti-mi
    - dil/hub-calisma-izinli-dil-programi
  related:
    - /araclar/dil-okulu-fiyat-hesaplama/
    - /work-and-study/
    - { path: /universite/, text: "Dilden sonra Avrupa’da lisans: ülke ülke giriş rehberi." }
    - /yaz-okulu/
---
Yurtdışında dil okulu seçerken ülke, kurs türü ve süre birlikte belirleyici olur. İngilizce dil okulu için ilk durak genellikle İngilizce konuşulan ülkelerdir: İngiltere, İrlanda, Malta, Kanada, Amerika ve Avustralya. Aşağıdaki listeden bir ülke seçip o ülkenin sayfasından devam edebilirsin.

## Yurtdışı dil okulları: ülkeye göre seç

- **İtalya:** [İtalya dil okulu](/dil-okullari/italya/) ve [İtalya dil okulu fiyatları](/dil-okullari/italya/fiyatlar/).
- **Almanya:** [Almanya dil okulu](/dil-okullari/almanya/), [Almanya dil okulu şartları](/dil-okullari/almanya/sartlar/), [Almanya dil okulu fiyatları](/dil-okullari/almanya/fiyatlar/), [Berlin](/dil-okullari/almanya/berlin/) ve [Münih](/dil-okullari/almanya/munih/).
- **İngiltere:** [İngiltere dil okulu](/dil-okullari/ingiltere/), [İngiltere dil okulu fiyatları](/dil-okullari/ingiltere/fiyatlar/), [Londra](/dil-okullari/ingiltere/londra/) ve [Manchester](/dil-okullari/ingiltere/manchester/).
- **Amerika:** [Amerika dil okulu](/dil-okullari/amerika/), [Amerika dil okulu fiyatları](/dil-okullari/amerika/fiyatlar/) ve [New York](/dil-okullari/amerika/new-york/).
- **Diğer ülkeler:** [İrlanda](/dil-okullari/irlanda/), [Malta](/dil-okullari/malta/), [Kanada](/dil-okullari/kanada/), [Avustralya](/dil-okullari/avustralya/), [Dubai](/dil-okullari/dubai/), [Fransa](/dil-okullari/fransa/), [İspanya](/dil-okullari/ispanya/) ve [Güney Afrika](/dil-okullari/guney-afrika/).

## Yurtdışı dil eğitimi: fiyat, süre ve kurs türü

Ülkelere göre bütçe kalemlerini [dil okulu fiyatları](/dil-okullari/fiyatlar/) sayfasında, kendi seçimine göre tahmini [dil okulu fiyat hesaplama](/araclar/dil-okulu-fiyat-hesaplama/) aracında görebilirsin. Kurs türleri için [dil kursu türleri](/dil-okullari/kurslar/) sayfasına bak. Karar verirken [dil okulu seçimi](/rehber/dil-okulu-secimi/), [dil okulu süresi](/rehber/dil-okulu-suresi/) ve [dil okulunda konaklama](/rehber/dil-okulu-konaklama/) rehberleri işine yarar.
