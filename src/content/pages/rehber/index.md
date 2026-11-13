---
# R061 /rehber/ (T02 hub, P0, W1). Wire stage 2026-11-05: head term retargeted from "yurtdışı eğitim rehberi"
# to the register's "yurtdışında okumak rehberi"; guides grouped by journey stage (karar, seçim, başvuru, vize,
# varış), the three cross-country P0 guides and the medicine guide pinned first (plan 4.3).
path: /rehber/
template: T02
register: R061
title: "Yurtdışında okumak için gerekenler: 5 aşama | Campus Global"
description: "Yurtdışında okumak için gerekenler: karar, ülke ve bölüm seçimi, başvuru belgeleri, vize ve varış. Her adım için kaynaklı, tarihli rehberler."
h1: "Yurtdışında okumak için gerekenler: Karardan varışa her adım."
lead: "Neye bakacağını, neyi soracağını ve sıradaki adımı tek sayfada gör. Her rehberde resmî kaynaklar ve güncelleme tarihi açıkça yazılı."
pill: "Rehber"
line: rehber
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Rehber", "/rehber/"]
priority: P0
phase: "1"
updatedDate: 2026-11-12
publishedDate: 2026-11-04
headTerm: "yurtdışında okumak için gerekenler"
supportingTerms: ["yurtdışında okumak rehberi", "yurtdışı eğitim rehberi", "yurtdışında okumak için ne gerekir", "yurtdışında üniversite okumak rehberi"]
sections:
  heads:
    facts: { title: "Rehberler kısaca" }
    chooser: { title: "Hangi konuda yardım arıyorsun?", lead: "Bir konu seç, ilgili rehberleri göster. Hangisinin sana uyduğundan emin değilsen danışmanımıza sor." }
    related: { title: "Öne çıkan rehberler", lead: "En çok sorulan dört karar: YKS, yüksek lisans, çocuğunu göndermek ve tıp." }
    lead: { title: "Okuduğun rehberi planına çevirelim", lead: "Hedefini, takvimini ve bütçeni yaz. Rehberdeki adımları senin profiline göre somutlaştıralım." }
  facts:
    - { value: "86", label: "rehber, her biri tek bir karara odaklı" }
    - { value: "5", label: "aşama: karar, seçim, başvuru, vize ve varış" }
    - { value: "0", label: "garanti vaadi: kabul, burs ya da vize sonucu öngörmeyiz" }
    - { value: "Resmî", label: "kaynak önceliği: kuralların son sözü kurumun kendi sitesinde" }
  chooser:
    qid: rehberch
    question: "Şu an hangi konuda karar veriyorsun?"
    options:
      - icon: compass
        name: "Karar"
        hint: "Gitmeli miyim, hangi yoldan?"
        detail: |
          <p>Önce yolun kendisine karar ver: sınav şartı, aile planı ve ülke seçimi aynı masada konuşulur.</p>
          <p class="mt-2"><a class="link" href="/rehber/yurtdisinda-okumak-icin-yks-sart-mi/">Yurtdışında okumak için YKS şart mı?</a></p>
          <p class="mt-1.5"><a class="link" href="/rehber/cocugumu-yurtdisinda-okutmak/">Çocuğumu yurt dışında okutmak</a></p>
          <p class="mt-1.5"><a class="link" href="/rehber/almanya-veli-rehberi/">Almanya veli rehberi</a></p>
        link: { label: "Almanya’da öğrenci olmak: öğrencilerimiz anlatıyor", path: /rehber/almanya-ogrenci-deneyimi/ }
      - icon: stethoscope
        name: "Tıp ve sağlık"
        hint: "Tıp, diş hekimliği ve eczacılık"
        detail: |
          <p>Sağlık bölümlerinde sınav, dil ve kontenjan ülkeden ülkeye farklı işler.</p>
          <p class="mt-2"><a class="link" href="/rehber/yurtdisinda-tip-okumak/">Yurtdışında tıp okumak</a></p>
          <p class="mt-1.5"><a class="link" href="/rehber/yurtdisinda-dis-hekimligi-okumak/">Yurtdışında diş hekimliği okumak</a></p>
          <p class="mt-1.5"><a class="link" href="/rehber/yurtdisinda-eczacilik-okumak/">Yurtdışında eczacılık okumak</a></p>
      - icon: graduation-cap
        name: "Üniversite başvurusu"
        hint: "Yol haritası, belgeler ve burs"
        detail: |
          <p>Lisans başvurusu hedef bölümle başlar; belge, burs ve takvim aynı yol haritasında ilerler.</p>
          <p class="mt-2"><a class="link" href="/rehber/yurtdisi-universite-basvurusu/">Yurtdışı üniversite başvurusu</a></p>
          <p class="mt-1.5"><a class="link" href="/rehber/universite-basvuru-belgeleri/">Başvuru belgeleri</a></p>
          <p class="mt-1.5"><a class="link" href="/rehber/yurtdisi-universite-burslari/">Yurtdışı üniversite bursları</a></p>
      - icon: book-open
        name: "Yüksek lisans"
        hint: "Adımlar, kabul şartları ve sonrası"
        detail: |
          <p>Master başvurusu tek bir puana değil, dosyanın bütününe bakar. Mezuniyet sonrası planı da baştan yaz.</p>
          <p class="mt-2"><a class="link" href="/rehber/yurtdisinda-yuksek-lisans-nasil-yapilir/">Yurtdışında yüksek lisans nasıl yapılır?</a></p>
          <p class="mt-1.5"><a class="link" href="/rehber/yuksek-lisans-kabul-sartlari/">Yüksek lisans kabul şartları</a></p>
          <p class="mt-1.5"><a class="link" href="/rehber/mezuniyet-sonrasi-calisma-izni/">Mezuniyet sonrası çalışma izni</a></p>
      - icon: languages
        name: "Dil okulu"
        hint: "Okul, konaklama ve süre"
        detail: |
          <p>Dil okulu kararı üç parçadan oluşur: okul, konaklama ve süre. Üçünü aynı anda okumak toplam bütçeyi gösterir.</p>
          <p class="mt-2"><a class="link" href="/rehber/dil-okulu-secimi/">Dil okulu seçimi</a></p>
          <p class="mt-1.5"><a class="link" href="/rehber/dil-okulu-konaklama/">Dil okulunda konaklama</a></p>
          <p class="mt-1.5"><a class="link" href="/rehber/dil-okulu-suresi/">Dil okulu süresi</a></p>
      - icon: school
        name: "Lise ve diploma"
        hint: "Lise seçimi ve diplomanın karşılığı"
        detail: |
          <p>Lise kararında program türü ve üniversite hedefi birlikte tartılır; Türkiye’ye dönüş planı varsa diploma tanımayı baştan sor.</p>
          <p class="mt-2"><a class="link" href="/rehber/yurtdisi-lise-secimi/">Yurtdışında lise seçimi</a></p>
          <p class="mt-1.5"><a class="link" href="/rehber/ib-a-level-ap-karsilastirma/">IB, A-Level ve AP karşılaştırması</a></p>
          <p class="mt-1.5"><a class="link" href="/rehber/yok-denkligi/">YÖK denkliği ve diploma tanıma</a></p>
  related:
    - /rehber/yurtdisinda-okumak-icin-yks-sart-mi/
    - /rehber/yurtdisinda-yuksek-lisans-nasil-yapilir/
    - /rehber/cocugumu-yurtdisinda-okutmak/
    - /rehber/yurtdisinda-tip-okumak/
---
## Yurtdışında okumak için ne yapılmalı?

Önce yolu seçersin, sonra ülkeyi ve bölümü, ardından başvuruyu, vizeyi ve varışı planlarsın. Aşağıdaki beş başlık bu sırayı izler; her birinde ilgili rehberlere bağlantı var. Hangi yoldan gideceğini ve pasaporttan vizeye sırayı [yurt dışına nasıl gidilir](/rehber/yurt-disina-nasil-gidilir/) sayfasında topladık.

## Karar: gitmeli miyim, hangi yoldan?

Yolun başındaysan önce [yurtdışında okumak için YKS şart mı](/rehber/yurtdisinda-okumak-icin-yks-sart-mi/) sorusunu netleştir. Veliysen [çocuğumu yurt dışında okutmak](/rehber/cocugumu-yurtdisinda-okutmak/) rehberi aile tarafındaki soruları toplar; Almanya için ayrıca [Almanya veli rehberi](/rehber/almanya-veli-rehberi/) var. Sağlık bölümleri düşünüyorsan [yurtdışında tıp okumak](/rehber/yurtdisinda-tip-okumak/), [yurtdışında diş hekimliği okumak](/rehber/yurtdisinda-dis-hekimligi-okumak/) ve [yurtdışında eczacılık okumak](/rehber/yurtdisinda-eczacilik-okumak/) rehberleri ülkeleri yan yana koyar.

## Seçim: ülke, bölüm ve okul

Ülkeleri aynı ölçütlerle karşılaştırmak için [okumak için en iyi ülkeler](/ulkeler/okumak-icin-en-iyi-ulkeler/), [Almanya mı İtalya mı](/ulkeler/almanya-mi-italya-mi/) ve [Polonya mı Macaristan mı Çekya mı](/ulkeler/polonya-macaristan-cekya-karsilastirma/) sayfalarına bak. Bütçe öncelikliyse [ücretsiz üniversite olan ülkeler](/ulkeler/ucretsiz-universite-olan-ulkeler/) karşılaştırması var. Dil okulu seçiyorsan [dil okulu seçimi](/rehber/dil-okulu-secimi/), [dil okulu süresi](/rehber/dil-okulu-suresi/) ve [dil okulunda konaklama](/rehber/dil-okulu-konaklama/) rehberlerini art arda oku. Lise için [yurtdışında lise seçimi](/rehber/yurtdisi-lise-secimi/) ve [IB, A-Level ve AP karşılaştırması](/rehber/ib-a-level-ap-karsilastirma/) işine yarar. Şehir seçiyorsan sekiz ülkedeki 26 şehir rehberini [şehir rehberleri](/rehber/sehirler/) sayfasında ülke ülke topladık; en büyükleri [Londra](/rehber/sehirler/londra/), [Los Angeles](/rehber/sehirler/los-angeles/), [Toronto](/rehber/sehirler/toronto/) ve [Houston](/rehber/sehirler/houston/). Ülkenin kendisini tanımak istiyorsan [İngiltere](/rehber/ulkeler/ingiltere/), [İngiltere şehirleri](/rehber/ulkeler/ingiltere/sehirler/), [Galler](/rehber/ulkeler/galler/), [İrlanda](/rehber/ulkeler/irlanda/), [Malta](/rehber/ulkeler/malta/), [İskoçya](/rehber/ulkeler/iskocya/) ve [İspanya](/rehber/ulkeler/ispanya/) ülke rehberlerine; şehirleri ülke ülke görmek için [İtalya şehirleri](/rehber/ulkeler/italya/sehirler/) ve [Kanada şehirleri](/rehber/ulkeler/kanada/sehirler/) sayfalarına bak. AB ve Schengen farkı için [AB üyesi olmayan ülkeler](/rehber/ab-uyesi-olmayan-ulkeler/), Polonya’da konuşulan dil ve Lehçe şartı için [Polonya dili](/rehber/ulkeler/polonya/dil/) sayfası var. Amerika’ya bakıyorsan [Amerika eyaletleri](/rehber/ulkeler/amerika/eyaletler/), [Kaliforniya](/rehber/ulkeler/amerika/eyaletler/kaliforniya/) ve [Amerika şehirleri](/rehber/ulkeler/amerika/sehirler/) rehberleri eyalet ve şehir seçimini kolaylaştırır. Derece adlarında takılırsan [BA hangi bölüm](/rehber/bachelor-ne-demek/) ve [M.Sc. ve master ne demek](/rehber/master-ne-demek/) rehberleri kısaltmaları ve süreleri açıklar. Almanya’nın 16 eyaletini ve şehirlerini [Almanya eyaletleri](/rehber/ulkeler/almanya/eyaletler/), Almancanın hangi ülkelerde resmî dil olduğunu [Almanca konuşulan ülkeler](/rehber/almanca-konusulan-ulkeler/), Sicilya’yı [Sicilya rehberi](/rehber/ulkeler/italya/sicilya/) ve İngiliz ile Amerikan İngilizcesi farkını [İngiltere ve Amerikan İngilizcesi](/rehber/ingiltere-ingilizcesi-amerikan-ingilizcesi/) rehberinde bulursun. Üniversiteleri karşılaştırırken sıralamaların nasıl hesaplandığını [dünya üniversite sıralaması](/universite/dunya-universite-siralamasi/), Amerika’daki sekiz okulluk ligi [Ivy League](/universite/amerika/ivy-league/) sayfasında anlattık. Birleşik Krallık’ın yönetimini [İngiltere’nin yönetim şekli](/rehber/ulkeler/ingiltere/yonetim-sekli/), Almanya’da din, tatiller ve görgü kurallarını [Almanya kültürü](/rehber/ulkeler/almanya/kultur/), Londra’ya varışı [Londra havalimanları](/rehber/londra-havalimanlari/) sayfasında anlattık; derece adlarının İngilizcesi [yüksek lisans İngilizcesi](/rehber/yuksek-lisans-ingilizcesi/) rehberinde.

## Başvuru: belgeler, burs ve takvim

Lisans için [yurtdışı üniversite başvurusu](/rehber/yurtdisi-universite-basvurusu/) yol haritasıyla başla, sonra [üniversite başvuru belgeleri](/rehber/universite-basvuru-belgeleri/) listesine geç. Burs seçenekleri [yurtdışı üniversite bursları](/rehber/yurtdisi-universite-burslari/) rehberinde. Üniversitenin Erasmus programıyla yurtdışına gitmeyi düşünüyorsan [Erasmus başvuru 2026: şartlar ve hibe tutarı](/rehber/erasmus/) rehberine bak. Yüksek lisans için [yurtdışında yüksek lisans nasıl yapılır](/rehber/yurtdisinda-yuksek-lisans-nasil-yapilir/) ve [yüksek lisans kabul şartları](/rehber/yuksek-lisans-kabul-sartlari/) rehberleri var. Transkriptini ve not ortalamanı hazırlarken [transkript nedir](/rehber/transkript-nedir/) ve [GPA nedir](/rehber/gpa-nedir/) rehberlerine bak. Başvuru metnin için [niyet mektubu nedir](/rehber/niyet-mektubu-nedir/), Türkiye’de çift anadal yapıyorsan [ÇAP ne demek](/rehber/cap-nedir/) rehberine bak. Başvuruda istenen metinler için [essay nedir](/rehber/essay-nedir/) ve [CV ne demek](/rehber/cv-ne-demek/) rehberlerine, yüksek lisansta tezli ve tezsiz ayrımı için [tezsiz yüksek lisans kaç yıl](/rehber/tezsiz-yuksek-lisans/) sayfasına bak. Diplomanın ve mezuniyet belgesinin İngilizcesi için [diploma İngilizcesi](/rehber/diploma-ingilizce/), ÖSYM sınavları ile IELTS ve TOEFL farkı için [yabancı dil sınavı](/sinavlar/yabanci-dil-sinavlari/) sayfasına bak.

## Vize: dosya, para ve randevu

Öğrenci vizesi kuralları ülkeye göre değişir; ülke sayfalarında ayrı ayrı anlatıyoruz. İtalya için vize dosyasını üç parçada açtık: [İtalya öğrenci vizesi evrakları](/rehber/italya-ogrenci-vizesi-evraklari/), [İtalya öğrenci vizesi için hesapta para](/rehber/italya-ogrenci-vizesi-hesapta-para/) ve [İtalya öğrenci vizesi randevusu](/rehber/italya-ogrenci-vizesi-randevusu/). Ülke ülke resmî vize ücretlerini [öğrenci vize ücretleri](/rehber/ogrenci-vizesi-ucretleri/) sayfasında topladık. Diğer ülkeler için [ülke rehberleri](/ulkeler/) sayfasından ilgili vize sayfasına geç. Pasaportun ücretini, öğrenci harç muafiyetini ve yurt dışına çıkış harcını [pasaport ücretleri 2026](/rehber/pasaport-ucretleri/) rehberinde topladık. Türk pasaportuyla hangi ülkelerin vizesiz, e-vizeli ya da sınırda vizeli olduğunu Dışişleri listesine göre [en kolay vize veren ülkeler](/rehber/en-kolay-vize-veren-ulkeler/) sayfasında özetledik; Kanada için [Kanada vizesi](/ulkeler/kanada/vize/) sayfasına bak.

## Varış ve sonrası

Türkiye’ye dönüş planın varsa diplomanın nasıl değerlendirileceğini [YÖK denkliği](/rehber/yok-denkligi/) rehberinde, okulun tanınıp tanınmadığını sorgulamanın adımlarını [yurtdışı üniversite denklik sorgulama](/rehber/yurtdisi-universite-denklik-sorgulama/) sayfasında anlattık. Mezuniyetten sonra bulunduğun ülkede kalma ve çalışma seçeneklerini bilgi olarak [mezuniyet sonrası çalışma izni](/rehber/mezuniyet-sonrasi-calisma-izni/) rehberinde özetledik; kuralların son sözü ülkenin resmî kurumundadır.
