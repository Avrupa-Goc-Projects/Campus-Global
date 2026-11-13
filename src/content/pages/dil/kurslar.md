---
# WP-09: language course types index (T02). New page, no live source: it indexes the three migrated course pages
# (general English, business English, one-to-one) and reuses their live FAQ answers. No destinations: the course
# tiles are the related cards. No prices: every amount is a `gap`.
path: /dil-okullari/kurslar/
template: T02
title: "Yurtdışı İngilizce kursu: hangisi sana uyar? | Campus Global"
description: "Yurtdışı İngilizce kursu seçerken genel İngilizce, iş İngilizcesi ve birebir ders farkını gör; hedefine, seviyene ve bütçene uygun kursu seç."
cardText: "Genel, iş İngilizcesi ve birebir ders farkı."
h1: "Yurtdışı İngilizce kursu: kursu hedefine göre seç."
lead: "Genel İngilizce, iş İngilizcesi ve birebir ders farklı hedeflere hizmet ediyor. Hedefini ve seviyeni söyle, hangisinin sana uyduğunu netleştirelim."
pill: "Dil okulları · Kurs türleri"
line: dil
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Dil okulları", "/dil-okullari/"]
  - ["Kurslar", "/dil-okullari/kurslar/"]
priority: P2
phase: "1"
updatedDate: 2026-11-10
headTerm: "yurtdışı ingilizce kursu"
supportingTerms: ["dil okulu kursları"]
sections:
  heads:
    facts: { title: "Kurs seçimi, kısaca", lead: "Bu sayfada sırayla anlattıklarımız. Birine dokun, o bölüme gidelim." }
    chooser: { title: "Hangi kurs sana uyar?", lead: "Hedefini seç; ne anlama geldiğini kısaca anlatalım. Kesin seçimi seviyen ve süren netleşince yaparız." }
    topics: { title: "Kursu seçerken neye bakılır?", lead: "Hangi kursu seçersen seç, sorman gereken üç şey var." }
    process: { title: "Kurs seçimi nasıl ilerliyor?", lead: "Süreci dört durakta anlatalım: başvurudan derse başlamaya kadar. Her durağın en sık sorulan sorusu da burada." }
    costs: { title: "Kurs ücreti neye göre değişir?", lead: "Fiyat tek başına yeterli değil; kapsamı da yazılı görmek gerekir. Rakamları teklifle yazılı veriyoruz." }
    faq: { title: "Kurslar hakkında sorulanlar", lead: "Süre, yoğunluk ve bütçe için kısa cevaplar." }
    related: { title: "Kurs rehberlerine geç", lead: "Her kurs türünün kendi sayfasında seviye, süre ve okul seçimi ayrıntılı." }
    lead: { title: "Kursunu seçelim", lead: "Hedefini, seviyeni ve tarihlerini paylaş; kurs ve okul kısa listeni hemen çıkaralım." }
  hero:
    railTitle: "Dil okuluna gidenlerin hikâyeleri"
  stories: [mt_dil, ie_dil, gb_dil, veli]
  facts:
    - { value: "4", label: "kurs hedefi", href: "#yolunu-sec", title: "Kurs hedefleri" }
    - { value: "3", label: "seçerken bakılacak konu", href: "#spec-title", title: "Seçerken bak" }
    - { value: "4", label: "kayıt adımı", href: "#nasil-calisiyoruz", title: "Kayıt adımları" }
    - { value: "4", label: "bütçe kalemi", href: "#cost-title", title: "Bütçe kalemleri" }
  chooser:
    qid: kursch
    question: "Kursla neyi hedefliyorsun?"
    options:
      - icon: message-circle
        name: "Günlük dili oturtmak"
        hint: "Konuşmayı, dinlemeyi, yazmayı dengeli geliştirmek istiyorum"
        detail: "Genel İngilizce dört beceriyi dengeli geliştirir. Seviyene göre standart, yoğun ya da süper yoğun tempoyu sana göre seçeriz."
        link: { label: "Genel İngilizce rehberine bak", path: /dil-okullari/kurslar/genel-ingilizce/ }
      - icon: briefcase
        name: "Kariyer için iş dili"
        hint: "Toplantı, sunum ve e-posta dili lazım"
        detail: "İş İngilizcesi toplantı, e-posta, sunum ve müzakere diline odaklanır. Çoğu okul bunu modüler sunar; seviyen ve hedef sektörün okul seçimini belirler."
        link: { label: "İş İngilizcesi rehberine bak", path: /dil-okullari/kurslar/is-ingilizcesi/ }
      - icon: user-check
        name: "Net bir zayıf alanı kapatmak"
        hint: "Telaffuz, sunum ya da sınav writing ve speaking"
        detail: "Birebir ve mini grup dersler kısa sürede belirli bir becerinin üzerine gitmek isteyenler için. Hedef ne kadar net olursa ders o kadar verimli olur."
        link: { label: "Birebir ders rehberine bak", path: /dil-okullari/kurslar/birebir/ }
      - icon: clipboard-check
        name: "Sınava hazırlanmak"
        hint: "IELTS ya da TOEFL için hazırlanacağım"
        detail: "Sınav odaklı bloklarda sınav tarihini kurs bitişine kilitlemeden önce merkez kontenjanını ve vize süresini kontrol ederiz."
        link: { label: "IELTS rehberine bak", path: /sinavlar/ielts/ }
  topics:
    title: "Kursu seçerken neye bakılır?"
    items:
      - { icon: layers, title: "Gerçek ders saati", body: "Okullar ders birimini 45 ya da 50 dakika olarak sayabiliyor. Broşürdeki rakamı gerçek takvim saatine çevirmeden karşılaştırma yapma.", checks: ["Haftalık ders saatini self-study ve atölyelerden ayrı sor"] }
      - { icon: shield-check, title: "Akreditasyon ve sınıf mevcudu", body: "Okulun bağımsız bir denetimden geçtiğini ve sınıf mevcudunu sözleşmede açıkça gör.", checks: ["Maksimum öğrenci sayısını ve seviye dengesini yazılı iste"] }
      - { icon: calendar-days, title: "Süre ve tempo", body: "Kısa programlar tazeleme ve konuşma özgüveni için uygundur. Kalıcı ilerleme daha uzun süre ve ders dışı pratik ister.", checks: ["Hedef seviyeni danışmanınla paylaş, süre buna göre planlansın"] }
  process:
    variant: basic
    steps:
      - label: "Görüşme"
        studentQ: "Hangi kursu seçeceğimi bilmiyorum."
        studentA: "Seviyeni, süreni, bütçeni ve hedefini (sınav, iş, akademik geçiş) konuşuruz. Kurs tipini ve ülkeyi sana göre belirleriz."
        parentQ: "Çocuğumuz için hangi kurs mantıklı?"
        parentA: "İlk görüşmeye ailece gelin. Seviyeyi, hedefi ve bütçeyi aynı masada konuşur, karar notlarını paylaşırız."
      - label: "Seviye"
        studentQ: "Seviyemi nasıl belirleyeceğiz?"
        studentA: "Online ön test bir tahmindir. İlk gün okulda yapılan yerleştirme sınıf atamasını kesinleştirir. Hedef seviyeni baştan paylaşırsan süre daha gerçekçi planlanır."
        parentQ: "Seviye testi sonucu ne işe yarıyor?"
        parentA: "Kurs yoğunluğunu ve süreyi seçmek için başlangıç noktası verir. Kesin sınıf, okulun yerleştirme sınavından sonra belli olur."
      - label: "Teklif"
        studentQ: "Toplam ne kadar tutacak?"
        studentA: "Kurs ve konaklama kalemlerini, ülkenin parasıyla yazılı bir özet olarak veririz. İptal ve depozito koşulları da yazılıdır."
        parentQ: "Ek kalemler nasıl işleyecek?"
        parentA: "Kayıt, materyal, sınav ve aktivite kalemlerini ayrı ayrı sorarız; sonradan çıkan kalem olmaz."
      - label: "Başvuru ve gidiş"
        studentQ: "Okul kaydı ile vize aynı anda mı yürüyor?"
        studentA: "Paralel ilerler. Profiline göre bir checklist alırsın; kayıt, vize ve varış koordinasyonu tek hatta kalır."
        parentQ: "Gittikten sonra nasıl haber alacağız?"
        parentA: "Okul yazışması ve evrak tek koordinatörde kalır; size de düzenli bilgi gelir."
  costs:
    title: "Kurs teklifinde göreceğin kalemler"
    rows:
      - { label: "Kurs ücreti", note: "Hafta sayısı ve ders yoğunluğuna göre", value: null, gap: "haftalık ücret aralığı" }
      - { label: "Birebir ya da mini grup ek saati", note: "Saat paketine ve öğretmen profiline göre", value: null, gap: "saat başı ücret" }
      - { label: "Kayıt, materyal ve sınav denemesi", note: "Okula göre değişir", value: null, gap: "ücret kalemleri" }
      - { label: "Atölye ve aktiviteler", note: "Bazı okullarda dahil, bazılarında ayrı", value: null, gap: "aktivite ücreti" }
    footnote: "Okulun fiyat listesindeki kalemlerin hangilerinin dahil olduğunu teklifte ayrı ayrı yazılı görürsün."
  faqs:
    - dil/minimum-kac-hafta-dil-okulunda-kalmak-mantikli
    - dil/okul-fiyati-disinda-hangi-kalemleri-butceye-eklemeliyim
    - dil/grup-dersi-mi-ozel-ders-mi-secmeliyim
    - dil/genel-ingilizce-ile-sinav-hazirlik-ielts-ayni-sey-mi
    - dil/online-seviye-testi-ile-okuldaki-yerlestirme-ayni-midir
  related:
    - /dil-okullari/kurslar/genel-ingilizce/
    - /dil-okullari/kurslar/is-ingilizcesi/
    - /dil-okullari/kurslar/birebir/
    - /araclar/dil-okulu-fiyat-hesaplama/
---
Yurtdışı İngilizce kursu, [dil okullarında](/dil-okullari/) genel İngilizce, iş İngilizcesi ve birebir ders gibi farklı biçimlerde verilir. Hangisinin sana uyduğunu hedefin ve seviyen belirler.

## Yurtdışı İngilizce eğitiminde hangi kurs türleri var?

[Genel İngilizce](/dil-okullari/kurslar/genel-ingilizce/) dört beceriyi dengeli geliştirir. [İş İngilizcesi](/dil-okullari/kurslar/is-ingilizcesi/) toplantı, e-posta, sunum ve müzakere diline odaklanır. [Birebir ve mini grup dersler](/dil-okullari/kurslar/birebir/), belirli bir zayıf alanı kısa sürede kapatmak isteyenlere uygundur. Sınav hedefin varsa [IELTS](/sinavlar/ielts/) ya da TOEFL odaklı bloklar da seçeneklerin arasındadır.

## Yurtdışı dil kursu seçerken neye bakılır?

Yurtdışı dil kurslarını karşılaştırırken ders saati sayımına dikkat et. Okullar ders birimini 45 ya da 50 dakika olarak sayabilir; broşürdeki rakamı gerçek takvim saatine çevirmeden kıyaslama yapma. Haftalık ders saatini self-study ve atölyelerden ayrı sor, maksimum sınıf mevcudunu yazılı iste.
