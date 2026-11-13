from helpers import *

STD_ASSURE = ('<strong>Baştan yazılı, sonradan sürpriz yok.</strong> Sözleşme, iptal ve erteleme koşullarını önceden yazılı paylaşıyoruz; '
              'bütçede her ücret kalemi ayrı satırda durur.')

PA = []

# ---------------------------------------------------------------- dil-okullari/hub
PA.append(dict(
    path='dil-okullari/hub/', nav='dil',
    title='Yurtdışında dil okulu', meta='Genel, akademik ve iş İngilizcesi, IELTS ve TOEFL hazırlığı, aile yanı ya da yurt konaklaması: Campus Global ile ülke, okul, süre ve vizeyi tek planda netleştir.',
    crumbs=[('Dil okulları', None)], kicker='Dil okulları',
    h1='Dili konuşulduğu yerde öğren.',
    lede='Genel, akademik ya da iş İngilizcesi; IELTS ve TOEFL hazırlığı; Almanca, İspanyolca, Fransızca ve İtalyanca. Ülkeyi, okulu, süreyi ve konaklamayı bir arada kurar, vizeye kadar yanında kalırız.',
    cta2=('Ülkeleri gör', '#ulkeler'), photo=PH['dil'], photo_alt='Campus Global küpünün açık köşesinde, bir masa etrafında çalışan gençler (örnek görsel)',
    program='Dil okulu', chips=[('languages', 'Genel, akademik, iş'), ('book-open-check', 'IELTS ve TOEFL'), ('home', 'Aile yanı, yurt, stüdyo')],
    form=dict(h2='Dil okulu planını birlikte kuralım', lede='Seviyeni, süreni ve bütçeni yaz; danışmanın ülke ve okul seçeneklerini yazılı karşılaştırsın.', photo=PH['dil']),
    blocks=[
        dict(kind='facts', items=[('Tek dosya', 'kurs, konaklama, vize ve varış aynı yerde'), ('Yazılı teklif', 'iptal ve depozito koşullarıyla birlikte'), (V('ortak okul sayısı'), 'ülkelere dağılmış ortak okul')]),
        dict(kind='cards', join=True, id='hatlar', title='Hangi kurs hattı sana uygun?', intro='Hedefin kursun tipini belirler; yoğunluğu da süre ve bütçeyle birlikte seçeriz.', cards=[
            ('languages', 'Genel dil kursları', 'Günlük konuşma ve temel beceriler. Pratik eksikse genel kursla ders dışı zamanı sosyalleşmeye ayırırsın.', 'İlk kez yurtdışına çıkanlar'),
            ('book-open-check', 'Akademik ve sınav hazırlığı', 'IELTS ve benzeri sınavlara hazırlık. Sınav tarihini kurs bitişine kilitlemeden önce merkez kontenjanına bakarız.', 'Başvurusu sınav sonucu isteyenler'),
            ('briefcase', 'İş İngilizcesi ve özel hatlar', 'İş İngilizcesi, 30 yaş üstü programlar; havacılık, hukuk ve öğretmenlik gibi özel hatlar.', 'Kariyer odaklı yetişkinler')]),
        dict(kind='dests', id='ulkeler', title='Nereye gitmek istersin?', intro='Bir ülke seç; okul tipini, konaklamayı ve vize adımlarını ülke sayfasında göster.', tiles=[
            ('gb', 'İngiltere', 'Genel ve akademik İngilizce', P + 'dil-okullari/ingiltere/'), ('ie', 'İrlanda', 'Genel İngilizce, sınav', P + 'dil-okullari/irlanda/'),
            ('mt', 'Malta', 'Yoğun kurs, IELTS', P + 'dil-okullari/malta/'), ('ca', 'Kanada', 'Genel ve akademik', P + 'dil-okullari/kanada/'),
            ('us', 'Amerika', 'Genel ve akademik', P + 'dil-okullari/amerika/'), ('au', 'Avustralya', 'Genel İngilizce', P + 'dil-okullari/avustralya/'),
            ('nz', 'Yeni Zelanda', 'Genel İngilizce', P + 'dil-okullari/yeni-zelanda/'), ('de', 'Almanya', 'Almanca, DSH / TestDaF', P + 'dil-okullari/almanya/'),
            ('fr', 'Fransa', 'Fransızca', P + 'dil-okullari/fransa/'), ('es', 'İspanya', 'İspanyolca', P + 'dil-okullari/ispanya/'),
            ('it', 'İtalya', 'İtalyanca', P + 'dil-okullari/italya/'), ('za', 'Güney Afrika', 'Genel İngilizce', P + 'dil-okullari/guney-afrika/')],
            more='Hollanda, İsviçre, Polonya, Çekya, Dubai ve daha fazlası için de okul seçeneklerimiz var. <a href="%siletisim/">Bize sor</a>' % P),
        dict(kind='cost', id='maliyet', title='Fiyat neye göre değişir?', intro='Ücretler çoğunlukla hedef ülkenin para biriminde hesaplanır. Teklifte her kalemi ayrı satırda ve aynı para biriminde görürsün.',
             headers=['Kalem', 'Aralık', 'Neye bağlı?'], rows=[
                 ('Kurs ücreti', V('haftalık ücret aralığı'), 'Hafta sayısı, ders yoğunluğu ve okul'),
                 ('Konaklama', V('haftalık konaklama aralığı'), 'Aile yanı, rezidans, öğrenci evi ya da paylaşımlı daire'),
                 ('Kayıt ve materyal', V('kayıt ve materyal ücreti'), 'Okulun politikası'),
                 ('Sigorta ve vize', V('sigorta ve vize masrafı'), 'Ülke ve kurs süresi'),
                 ('Hizmet bedeli', V('Campus Global hizmet bedeli'), 'İlk görüşme ücretsiz')],
             note='Rakamları resmi ve okul kaynaklarıyla doğrulamadan yazmıyoruz; teklifte güncel tablo yazılı gelir.'),
        dict(kind='steps', id='surec', title='Dil okulu süreci', intro='Beş adımda, her adımın sonunda elinde yazılı bir çıktı olur. Parçalar yerine oturdukça planın tamamlanır; son parça sensin.', steps=[
            ('Görüşme', 'Seviyeni, süreni, bütçeni ve hedefini (sınav, iş, akademik geçiş) dinleriz. Ofiste ya da çevrimiçi.', 'Yazılı ön plan'),
            ('Okul ve teklif', 'Okul ve tarih alternatifleri; kurs ve konaklama kalemleri ülke parası üzerinden net maliyet özetinde.', 'Kalem kalem maliyet özeti'),
            ('Kayıt', 'Okul kaydı, depozito ve iptal koşulları önceden yazılı; farklı destinasyonları aynı tabloda kıyaslarsın.', 'Kayıt ve ödeme takvimi'),
            ('Vize', 'Okul kaydıyla paralel yürüyen öğrenci vizesi dosyası; pasaport, finans ve sağlık formları için checklist.', 'Vize evrak kontrolü'),
            ('Varış', 'Transfer, konaklama teslimi ve oryantasyon notları; ilk hafta ulaşabileceğin tek hat.', 'Varış rehberi ve destek hattı')], assure=STD_ASSURE),
        dict(kind='faq', id='sss', items=[
            ('Okulu siz mi seçiyorsunuz?', 'Hayır. Önceliklerine göre puanlanmış bir kısa liste hazırlarız; tek taraflı yönlendirme yapmayız. Son karar senin ve ailenindir.'),
            ('Kaç hafta seçmeliyim?', 'Hedefe ve bütçeye bağlı. Sınav hedefin varsa tarihi kurs bitişine kilitlemeden önce merkez kontenjanını ve vize süresini kontrol ederiz; genel dil gelişimi için süre bütçeyle birlikte belirlenir.'),
            ('Fiyatlar neden farklı para birimlerinde?', 'Okullar ücretlerini kendi ülkelerinin para biriminde belirler: Avrupa’da çoğunlukla Euro, Birleşik Krallık’ta sterlin, ABD’de dolar. Teklifte kalemleri tek tabloda toplayıp kur farkını yazılı belirtiriz.'),
            ('Vize garantisi veriyor musunuz?', 'Hayır. Kabul ve vize kararlarını okullar ve resmi kurumlar verir. Biz dosyanın eksiksiz ve zamanında hazırlanmasını sağlarız.')]),
        dict(kind='related', items=[
            ('map-pin', 'Malta’da dil okulu', 'St Julian’s, Sliema ve Gozo farkı, konaklama ve bütçe kalemleri.', P + 'dil-okullari/malta/'),
            ('sun', 'İngiltere’de yaz okulu', 'Londra, Oxford çevresi ve deniz kenti kampları.', P + 'yaz-okulu/ingiltere/'),
            ('briefcase', 'Work & Study', 'Okurken yasal çalışma izni olan ülkelerde dil programı.', P + 'work-study/overview/')]),
    ]))

# ---------------------------------------------------------------- dil-okullari/malta
PA.append(dict(
    path='dil-okullari/malta/', nav='dil',
    title='Malta’da dil okulu', meta='Malta’da dil okulu: bölge seçimi, program türleri, konaklama, IELTS hazırlığı ve bütçe kalemleri. Vize ve çalışma için genel çerçeve.',
    crumbs=[('Dil okulları', P + 'dil-okullari/hub/'), ('Malta', None)], kicker='Ülke rehberi · Dil okulu',
    h1='Malta’da dil okulu: küçük ada, yoğun İngilizce.',
    lede='St Julian’s ve Sliema’dan Gozo’ya bölgeyi, genel ve yoğun İngilizceyi, IELTS hazırlığını, konaklama türünü ve bütçeyi tek planda netleştiriyoruz.',
    cta2=('Rehbere geç', '#icerik'), flag='mt', photo=PH['malta'], photo_alt='Campus Global küpünün açık köşesinde, Malta’da limana bakan bir teras (örnek görsel)',
    program='Dil okulu', country='Malta', chips=[('languages', 'Genel ve yoğun İngilizce'), ('book-open-check', 'IELTS ve TOEFL'), ('home', 'Aile yanı, rezidans')],
    form=dict(h2='Malta planını birlikte kuralım', lede='Şehir ve tarih netleşince okul kısa listesi için dosyanı açalım; danışmanın seni aynı iş günü arasın.', photo=PH['malta']),
    blocks=[
        dict(kind='facts', id='icerik', items=[('İngilizce', 'Resmi dillerden biri; kampüs dışında da pratik fırsatı'), ('3 bölge', 'St Julian’s ve Sliema, Valletta çevresi, Gozo'), (V('haftalık ücret aralığı'), 'okula, kursa ve sezona göre değişir')]),
        dict(kind='article', join=True, sections=[
            sec('neden', 'Neden Malta?', ps('Malta, İngilizcenin resmi dil olması, Akdeniz iklimi ve yoğun dil okulu ağıyla özellikle Avrupa’dan kısa uçuş isteyen öğrenciler için sık seçilen bir destinasyon.') + bl([
                '<strong>Dil ortamı:</strong> Kampüs dışında da İngilizce kullanma fırsatı.', '<strong>Okul ağı:</strong> Akreditasyonlu kurumlar arasında seçenek çeşitliliği.',
                '<strong>Mesafeler:</strong> Ada küçük olduğu için okul, konaklama ve sosyal hayat birbirine yakın.']) + ps('Genel İngilizceyle başlayıp sınav hedefin varsa IELTS hazırlık bloğunu aynı yerde sürdürebilirsin.')),
            sec('bolge', 'Bölge ve kampüs seçimi', ps('St Julian’s ve Sliema çevresinde okul ve sosyal imkân yoğun. Valletta ve çevresi daha sakin bir ritim sunabilir. Gozo ise daha az kalabalık, doğa ağırlıklı bir deneyim arayanlar için düşünülebilir; okul dağılımı daha sınırlı olabilir.')),
            sec('program', 'Program türleri', ps('Standart ve yoğun genel İngilizce, iş İngilizcesine giriş, IELTS ve TOEFL hazırlığı ve yaş grubuna özel yaz kampları var. Broşürde haftalık ders sayısını, self-study ve atölye saatlerinden ayrı okumak karşılaştırmayı doğru kılar.')),
            sec('konaklama', 'Konaklama', ps('Aile yanı, paylaşımlı öğrenci dairesi ve okul anlaşmalı rezidans yaygın seçenekler. Sözleşmede depozito, iptal ve temizlik kurallarını netleştiririz. Yaz sezonunda stok erken dolabildiği için erken rezervasyon önerilir.')),
            sec('butce', 'Bütçe kalemleri', ps('Malta’da toplam maliyeti kurs ücreti, konaklama, uçuş ve sezon birlikte belirler. Teklifte her kalem ayrı satırdadır.') + tbl(
                ['Kalem', 'Aralık', 'Not'], [('Kurs ücreti', V('haftalık ücret aralığı'), 'Hafta sayısı ve ders yoğunluğuna bağlı'), ('Konaklama', V('haftalık konaklama aralığı'), 'Sezona göre değişir'), ('Uçuş ve yerel ulaşım', V('uçuş ve ulaşım'), 'Yaz sezonu daha pahalı olabilir'), ('Sigorta', V('sigorta bedeli'), 'Kurs süresine bağlı')], 'Malta bütçe kalemleri')),
            sec('vize', 'Vize ve çalışma (genel)', ps('Kurs süresi ve statüne bağlı olarak bazı düzenlemelerde çalışma ya da staj imkânından söz edilebilir; bu herkes için aynı değildir. Başvuru öncesinde resmi kaynakları ve okulun öğrenci işleri yönlendirmesini esas al.') + note('<strong>Önemli:</strong> Campus Global hukuki danışmanlık vermez; evrak ve okul koordinasyonunda yardımcı olur. Çalışma hakları için güncel resmi metinleri doğrulayın.', 'scale', True)),
        ]),
        dict(kind='steps', id='surec', title='Malta planı beş adımda', steps=[
            ('Hedef ve takvim', 'Süreni, hedefini ve bütçeni yazarız; sezonu ve kurs bitişini sınav tarihine göre ayarlarız.', 'Yazılı ön plan'),
            ('Okul kısa listesi', 'Aynı hafta sayısı ve ders yoğunluğuyla paralel teklif alır, yan yana koyarız.', 'Karşılaştırma tablosu'),
            ('Kayıt ve konaklama', 'Okul kaydı, depozito ve konaklama; sözleşmede iptal ve temizlik kuralları netleşir.', 'Kayıt ve konaklama onayı'),
            ('Giriş evrakı', 'Statüne göre gerekli evrak listesi; resmi kaynaklarla birlikte doğrulanır.', 'Evrak kontrol listesi'),
            ('Varış', 'Havalimanı transferi, okul oryantasyonu ve ilk hafta için tek iletişim hattı.', 'Varış rehberi')], assure=STD_ASSURE),
        dict(kind='faq', id='sss', items=[
            ('Malta dil okulları İngiltere’ye göre daha mı ucuz?', 'Okul ücreti ve konaklama bandı çoğu zaman İngiltere’nin büyük şehirlerinden daha erişilebilir olabilir; ancak uçuş sıklığı, sezon ve yaşam tarzı toplam maliyeti değiştirir. İki ülke için aynı hafta sayısı ve ders yoğunluğuyla paralel teklif istemek en sağlıklı kıyastır.'),
            ('IELTS ya da Cambridge sınavına Malta’da hazırlanmak mantıklı mı?', 'Akredite okullarda sınav odaklı bloklar ve sınav merkezi erişimi yaygındır. Sınav tarihini kurs bitişine kilitlemeden önce merkez kontenjanını ve vize süresini kontrol ederiz.'),
            ('Öğrenci statüsüyle çalışma hakkı herkes için aynı mı?', 'Hayır. Pasaport, kurs süresi, okul tipi ve güncel düzenlemelere göre değişir. Resmi kaynaklardan teyit edilmelidir; biz evrak ve okul koordinasyonunda yardımcı oluruz.')]),
        dict(kind='related', items=[
            ('globe', 'Dil okulları: tüm ülkeler', 'Diğer ülkeleri aynı hafta sayısıyla karşılaştır.', P + 'dil-okullari/hub/'),
            ('briefcase', 'Malta’da Work & Study', 'Dil eğitimiyle birlikte çalışma çerçevesi ve yaşam maliyeti.', P + 'work-study/malta/'),
            ('graduation-cap', 'Almanya’da üniversite', 'Dil okulundan sonra lisans yolu için bir başka rota.', P + 'universite/almanya/')]),
    ]))

# ---------------------------------------------------------------- universite/hub
PA.append(dict(
    path='universite/hub/', nav='uni',
    title='Yurtdışında üniversite', meta='Liseden sonra yurtdışında lisans: ülke, bölüm, doğrudan lisans, foundation ve pathway yolları, başvuru takvimi, belgeler ve bütçe. Campus Global ile yazılı plan.',
    crumbs=[('Üniversite', None)], kicker='Üniversite (lisans)',
    h1='Liseden sonra, doğru ülkede doğru bölüm.',
    lede='Bölümünü, ülkeni, giriş yolunu (doğrudan lisans, foundation ya da pathway) ve bütçeni aynı masada netleştiririz; başvuru takvimini ve belgeleri sana yazılı veririz.',
    cta2=('Ülkeleri gör', '#ulkeler'), photo=PH['lecture'], photo_alt='Campus Global küpünün açık köşesinde, amfi düzenli bir üniversite dersliği (örnek görsel)',
    program='Üniversite (lisans)', chips=[('graduation-cap', 'Lisans'), ('route', 'Foundation, pathway'), ('calendar-days', 'Yazılı takvim')],
    form=dict(h2='Üniversite planını birlikte kuralım', lede='Bölüm hedefini, not profilini ve bütçeni yaz; danışmanın gerçekçi bir ülke ve bölüm listesi çıkarsın.', photo=PH['lecture']),
    blocks=[
        dict(kind='facts', items=[('3 giriş yolu', 'doğrudan lisans, foundation, pathway'), ('18 ülke', 'rehber sayfası olan ülke'), ('Yazılı takvim', 'son başvuru ve burs tarihleri tek tabloda')]),
        dict(kind='cards', join=True, id='yollar', title='Üniversiteye hangi yoldan girersin?', intro='Aynı bölüme farklı kapılardan girilir. Profiline göre hangisinin gerçekçi olduğunu birlikte yazarız.', cards=[
            ('graduation-cap', 'Doğrudan lisans', 'Lise diploman ve not profilin hedef programın giriş koşuluna uyuyorsa birinci sınıfa doğrudan başvurulur.', 'Koşulu doğrudan karşılayanlar'),
            ('route', 'Foundation ve pathway', 'Hazırlık yılı ya da college tabanlı geçiş; dil ve akademik açığı kapatıp lisansa köprü kurar.', 'Ek hazırlık gerekenler'),
            ('file-text', 'Başvuru portalları', 'UCAS ya da yerel portallar, ek sorular ve motivasyon metni; her ülkenin takvimi ayrı izlenir.', 'Tüm adaylar')]),
        dict(kind='dests', id='ulkeler', title='Ülkeye göre giriş', intro='Her ülkenin başvuru takvimi, dil şartı ve mali ispat kuralı farklıdır. Ülke sayfasında özetini görürsün.', tiles=[
            ('de', 'Almanya', 'Kamu üniversiteleri, Studienkolleg', P + 'universite/almanya/'), ('gb', 'İngiltere', 'UCAS, foundation', P + 'universite/ingiltere/'),
            ('it', 'İtalya', 'Başvuru ve burs', P + 'universite/italya/'), ('pl', 'Polonya', 'Üniversite', P + 'universite/polonya/'),
            ('nl', 'Hollanda', 'Research ve UAS', P + 'universite/hollanda/'), ('hu', 'Macaristan', 'Üniversite', P + 'universite/macaristan/'),
            ('us', 'Amerika', 'Community college, lisans', P + 'universite/amerika/'), ('au', 'Avustralya', 'Üniversite', P + 'universite/avustralya-uni/'),
            ('ca', 'Kanada', 'Üniversite', P + 'universite/kanada-uni/'), ('cz', 'Çekya', 'Üniversite', P + 'universite/cekya-uni/'),
            ('fr', 'Fransa', 'Üniversite', P + 'universite/fransa-uni/'), ('ie', 'İrlanda', 'Üniversite', P + 'universite/irlanda-uni/')],
            more='İspanya, Letonya, Litvanya, Güney Kore ve daha fazlası için <a href="%siletisim/">bize sor</a>.' % P),
        dict(kind='cost', id='maliyet', title='Bütçe nelerden oluşur?', intro='Eğitim ücreti tek kalem değil. Kalemleri baştan ayrı ayrı yazıyoruz.',
             headers=['Kalem', 'Aralık', 'Not'], rows=[
                 ('Harç ya da eğitim ücreti', V('yıllık ücret aralığı'), 'Ülke, üniversite ve programa göre değişir'),
                 ('Yaşam gideri', V('aylık yaşam gideri'), 'Şehir ve konaklama tipine bağlı'),
                 ('Sağlık sigortası', V('sigorta bedeli'), 'Ülkeye göre zorunlu olabilir'),
                 ('Mali ispat', V('ülkeye özel tutar'), 'Resmi kaynaktan doğrulanır, dönemsel güncellenebilir'),
                 ('Başvuru ve vize masrafları', V('başvuru ve vize masrafı'), 'Üniversite ve konsolosluğa göre')],
             note='Burs ya da çalışma gelirini garanti gibi yazmayız; bütçe kalemleri temkinli kurulur.'),
        dict(kind='steps', id='surec', title='Lisans yolculuğu', intro='Beş adımda, her adımın sonunda elinde yazılı bir çıktı olur.', steps=[
            ('Profil', 'Eğitim geçmişi, sınavlar, dil yeterliliği ve kariyer hedefin; hangi ülke ve bölümün gerçekçi olduğu konuşulur.', 'Yazılı profil özeti'),
            ('Kısa liste', 'Üniversite ve programlar önceliklendirilir; giriş koşulu, foundation ya da doğrudan lisans karşılaştırılır.', 'Kısa liste ve maliyet özeti'),
            ('Başvuru', 'Portal yüklemeleri, referanslar, motivasyon metni ve ek sorular; son tarihler takip edilir.', 'Başvuru takip dosyası'),
            ('Kabul ve vize', 'Kabul sonrası konsolosluk evrakı, finans kanıtı ve randevu hazırlığı.', 'Vize evrak kontrolü'),
            ('Yerleşim', 'Konaklama, banka ve oryantasyon için kontrol listeleri; ilk dönem pratik adımları.', 'Yerleşim rehberi')], assure=STD_ASSURE),
        dict(kind='faq', id='sss', items=[
            ('Hangi ülke bana uygun?', 'Bölüm hedefin, not profilin, dil seviyen ve bütçen birlikte okunur. Tek bir “en iyi ülke” yok; sana uygun olanı kısa listede gerekçesiyle yazarız.'),
            ('Foundation yılı şart mı?', 'Hayır. İhtiyaç; diploman, ders içeriğin, hedef bölümün ve üniversitenin giriş koşuluna göre değişir. Bazı öğrenciler doğrudan başvurur, bazıları hazırlık yılıyla ilerler.'),
            ('Burs garantisi var mı?', 'Hayır. Burs ve son tarih takvimini birlikte izleriz; kararı üniversite ve ilgili kurum verir.')]),
        dict(kind='related', items=[
            ('map-pin', 'Almanya’da üniversite', 'Kamu üniversiteleri, Studienkolleg, NC ve blokaj planı.', P + 'universite/almanya/'),
            ('library', 'Yüksek lisans', 'Lisansın üstüne master, MBA ve doktora yolu.', P + 'yuksek-lisans/hub/'),
            ('languages', 'Dil okulları', 'Dil açığın varsa üniversiteden önce dil okulu.', P + 'dil-okullari/hub/')]),
    ]))

# ---------------------------------------------------------------- universite/almanya
PA.append(dict(
    path='universite/almanya/', nav='uni',
    title='Almanya’da üniversite', meta='Almanya’da üniversite: kamu üniversiteleri, Studienkolleg, NC puanı, TestDaF ve DSH, blokaj hesabı ve Campus Global ile başvuru planı.',
    crumbs=[('Üniversite', P + 'universite/hub/'), ('Almanya', None)], kicker='Ülke rehberi · Üniversite',
    h1='Almanya’da üniversite: erken başlayan plana yazılır.',
    lede='Kamu üniversitesi mi UAS mi, doğrudan lisans mı Studienkolleg mi, hangi dil sınavı, blokaj ne zaman: hepsini aynı takvimde okuyup sana yazılı bir yol haritası çıkarıyoruz.',
    cta2=('Rehbere geç', '#icerik'), flag='de', photo=PH['berlin'], photo_alt='Campus Global küpünün açık köşesinde, Berlin’de Brandenburg Kapısı’na doğru yürüyen genç bir kadın (örnek görsel)',
    program='Üniversite (lisans)', country='Almanya', chips=[('building-2', 'Kamu üniversiteleri'), ('languages', 'TestDaF, DSH, telc'), ('wallet', 'Blokaj hesabı')],
    form=dict(h2='Almanya planını birlikte kuralım', lede='Hedef bölümünü, not profilini, dil seviyeni ve bütçe aralığını yaz; sağlam bir yol haritasını beraber çıkaralım.', photo=PH['berlin']),
    blocks=[
        dict(kind='facts', id='icerik', items=[('2 tür kurum', 'araştırma odaklı üniversite ve uygulamalı bilimler üniversitesi'), ('Studienkolleg', 'bazı profiller için hazırlık yılı gündeme gelir'), (V('blokaj tutarı'), 'dönemsel güncellenir, resmi kaynaktan doğrulanır')]),
        dict(kind='article', join=True, sections=[
            sec('sistem', 'Almanya’da üniversite sistemi', ps('Sistem araştırma odaklı üniversiteler (Universität) ve uygulamalı bilimler üniversiteleri (UAS / Fachhochschule) üzerinden ilerler. Universität daha akademik ve araştırma temelli; UAS ise staj ve sektör bağlantısı açısından daha uygulamalı bir çizgide olabilir.',
                                          'Kamu üniversitelerinde harç bandı birçok ülkeye göre erişilebilir görünür, ama toplam bütçe yalnızca eğitim ücretinden oluşmaz. Dönem katkı payı, kira, sağlık sigortası, ulaşım ve blokaj hesabı birlikte hesaplanmalı. Okul seçerken sıralamanın yanında program dilini, ders planını ve Türkiye’ye dönüşte denklik beklentini de tartarız.')),
            sec('giris', 'Türkiye’den giriş senaryoları', ps('En kritik soru, lise diploman ve ders geçmişinin Almanya’daki giriş koşullarıyla ne kadar uyumlu olduğu. Bazı öğrenciler doğrudan lisans birinci sınıfa başvurabilir; bazı profiller için Studienkolleg hazırlık yılı gündeme gelir ve yıl sonundaki Feststellungsprüfung ana programa geçişte belirleyici olabilir.',
                                         'Tıp, diş hekimliği, eczacılık ve bazı kontenjanlı bölümlerde NC puanı stratejiyi doğrudan etkiler. NC tek bir sabit puan gibi okunmamalı; başvuru yılı, kontenjan ve aday profiliyle şekillenir.') + note('Başvurudan önce şunu netleştiririz: hangi bölüm, hangi lise türü, hangi dersler, hangi not profili?', 'help-circle')),
            sec('dil', 'Dil yeterliliği ve sınav planı', ps('Lisans programlarının önemli bölümü Almanca yürütülür; TestDaF, DSH, telc ya da eşdeğer dil kanıtı istenebilir. İngilizce lisans programları da var ama sayıları yüksek lisansa göre sınırlı olabilir. “İngilizce program bulurum” varsayımıyla ilerlemek yerine hedef bölüm listesini erken doğrularız.',
                                      'Dil planı sınav tarihinden ibaret değil: mevcut seviyen, hedef bandın, tekrar ihtimali, başvuru son tarihi ve vize dosyası aynı takvimde yer alır. Dil açığın varsa Almanya’da dil okulu ya da DSH / TestDaF hazırlığı başvuru planına paralel eklenebilir.')),
            sec('butce', 'Harç, yaşam maliyeti ve blokaj hesabı', ps('Büyük şehirlerde (Berlin, Münih, Hamburg, Köln) kira ve yaşam gideri yüksek olabilir; küçük üniversite şehirleri bütçe açısından avantaj sunabilir, ama program dili ve staj ağı da birlikte değerlendirilir. Blokaj hesabı mali ispatın önemli bir parçasıdır; tutar güncellenebildiği için başvuru öncesi resmi kaynaktan doğrulanır.') + tbl(
                ['Kalem', 'Tutar', 'Not'], [('Harç / dönem katkı payı', V('dönemlik tutar'), 'Eyalet ve üniversiteye göre'), ('Kira ve yaşam', V('aylık yaşam gideri'), 'Şehre göre'), ('Sağlık sigortası', V('sigorta bedeli'), 'Statüne göre'), ('Blokaj hesabı', V('güncel blokaj tutarı'), 'Resmi kaynaktan doğrulanır'), ('Uçuş, depozito, vize, ilk ay', V('tek seferlik masraflar'), 'Ayrı satırda planlanır')], 'Almanya bütçe kalemleri') +
                ps('Burs ya da çalışma beklentisi garanti gelir gibi yazılmaz; temkinli bir mali plan kurulur.')),
            sec('plan', 'Campus Global ile Almanya başvuru planı', ps('Transkript ve diploma durumunu inceler, doğrudan başvuru ile Studienkolleg ihtimalini değerlendirir, üniversite ve şehir kısa listesini hazırlar, dil sınavı takvimini kurar ve belge kontrol listesini çıkarırız.') +
                  note('<strong>Bu destek kabul, vize ya da burs garantisi anlamına gelmez.</strong> Nihai kararları üniversite, resmi kurumlar ve ilgili vize birimleri verir. Rolümüz; yanlış program, eksik belge ya da gerçekçi olmayan bütçe yüzünden zaman kaybetmeni azaltmak.', 'shield-check')),
        ]),
        dict(kind='steps', id='surec', title='Almanya başvuru yolu', steps=[
            ('Diploma incelemesi', 'Transkript, lise türü ve ders içeriği hedef bölümün koşuluyla karşılaştırılır.', 'Giriş yolu değerlendirmesi'),
            ('Yol: doğrudan ya da Studienkolleg', 'Doğrudan lisans ya da hazırlık yılı ihtimali, NC durumuna göre netleşir.', 'Yazılı yol seçimi'),
            ('Kısa liste ve dil takvimi', 'Üniversite ve şehir listesi; TestDaF, DSH ya da telc sınav tarihleri.', 'Kısa liste ve sınav takvimi'),
            ('Belgeler ve başvuru', 'Belge kontrol listesi, çeviriler ve portal başvuruları; son tarihler izlenir.', 'Başvuru takip dosyası'),
            ('Blokaj, vize ve varış', 'Blokaj hesabı, sağlık sigortası, vize randevusu ve ilk ay yerleşimi.', 'Vize evrakı ve varış rehberi')], assure=STD_ASSURE),
        dict(kind='faq', id='sss', items=[
            ('Almanya’da kamu üniversiteleri ücretsiz mi?', 'Birçok kamu üniversitesinde harç düşük olabilir; ama dönem katkı payı, eyalet farkı, özel program ücreti, yaşam gideri ve blokaj hesabı birlikte hesaplanmalı. Güncel tutar her zaman hedef üniversite ve eyalet duyurusundan kontrol edilir.'),
            ('Studienkolleg herkese şart mı?', 'Hayır. İhtiyaç; lise diploman, ders içeriğin, hedef bölümün ve üniversitenin giriş koşuluna göre değişir.'),
            ('Almanca bilmeden okunur mu?', 'İngilizce lisans programları var, ama sayıları ve kontenjanları sınırlı olabilir. Almanca programlar için TestDaF, DSH ya da eşdeğeri istenebilir; günlük yaşam ve staj için de Almanca büyük avantaj.'),
            ('Blokaj hesabı kesin kabul demek mi?', 'Hayır. Blokaj mali ispatın bir parçası; kabul, vize ve kayıt kararları ayrı değerlendirilir.')]),
        dict(kind='related', items=[
            ('graduation-cap', 'Üniversite: tüm ülkeler', 'Giriş yolları, bütçe kalemleri ve ülke rehberleri.', P + 'universite/hub/'),
            ('languages', 'Dil okulları', 'Almanca ya da İngilizce dil hazırlığı için okul seçenekleri.', P + 'dil-okullari/hub/'),
            ('library', 'Yüksek lisans', 'Almanya’da yüksek lisans için bir sonraki adım.', P + 'yuksek-lisans/hub/')]),
    ]))

# ---------------------------------------------------------------- yuksek-lisans/hub
PA.append(dict(
    path='yuksek-lisans/hub/', nav='yl',
    title='Yurtdışında yüksek lisans', meta='Yurtdışında master, MBA ve doktora: program seçimi, SOP ve CV, referanslar, GRE ve GMAT, burs ve assistantship, kabul ve vize. Campus Global ile yazılı plan.',
    crumbs=[('Yüksek lisans', None)], kicker='Yüksek lisans',
    h1='Master, MBA ya da doktora: dosyanı programa göre kur.',
    lede='Taught ya da research, hangi ülke, hangi program: önce seçenekleri yan yana koyar, sonra SOP, CV ve referansları programın diline göre hazırlarız. Kabul, I-20 ya da CAS ve vize adımları aynı takvimde.',
    cta2=('Ülkeleri gör', '#ulkeler'), photo=PH['library'], photo_alt='Campus Global küpünün açık köşesinde, kalabalık bir kütüphane okuma salonu (örnek görsel)',
    program='Yüksek lisans, MBA, doktora', chips=[('library', 'Master, MBA'), ('file-text', 'SOP, CV, referans'), ('banknote', 'Burs, assistantship')],
    form=dict(h2='Yüksek lisans planını birlikte kuralım', lede='Bölümünü, not ortalamanı ve hedef ülkeni yaz; danışmanın başvuru takvimini ve dosya planını çıkarsın.', photo=PH['library']),
    blocks=[
        dict(kind='facts', items=[('Taught ve research', 'iki program tipi, iki farklı dosya'), ('SOP, CV, referans', 'tek profesyonel hikâyede birleşir'), ('Yazılı takvim', 'son tarihler ve sınav planı tek tabloda')]),
        dict(kind='cards', join=True, id='tipler', title='Hangi program tipi sana uygun?', intro='Program tipi dosyanı da belirler: taught için kariyer çıktısı, research için hoca ve konu uyumu öne çıkar.', cards=[
            ('book-open-check', 'Taught master', 'Ders ağırlıklı, süresi belli programlar. Müfredat, süre ve mezuniyet sonrası çıktıları karşılaştırırız.', 'Kariyer ve uzmanlık hedefleyenler'),
            ('library', 'Research ve doktora', 'Araştırma ağırlıklı; danışman ve süpervizyon uyumu ile akademik derinleşme önemli.', 'Akademik yola devam edenler'),
            ('briefcase', 'MBA ve uzmanlık', 'İş deneyimi ve yöneticilik hedefiyle; GMAT ve mülakat turları dosyanın parçası olabilir.', 'Deneyimli adaylar')]),
        dict(kind='dests', id='ulkeler', title='Ülkeye göre yüksek lisans', intro='Maliyet, süre ve kabul koşulları ülkeden ülkeye değişir; ayrıntıyı ülke sayfasında görürsün.', tiles=[
            ('de', 'Almanya', 'Taught ve research', P + 'yuksek-lisans/almanya/'), ('us', 'Amerika', 'MS, MEng, MBA', P + 'yuksek-lisans/abd/'),
            ('gb', 'İngiltere', 'Taught master', P + 'yuksek-lisans/ingiltere/'), ('ca', 'Kanada', 'Master', P + 'yuksek-lisans/kanada/'),
            ('nl', 'Hollanda', 'Master', P + 'yuksek-lisans/hollanda/'), ('ie', 'İrlanda', 'Master', P + 'yuksek-lisans/irlanda/'),
            ('au', 'Avustralya', 'Master', P + 'yuksek-lisans/avustralya/'), ('fr', 'Fransa', 'Master', P + 'yuksek-lisans/fransa/'),
            ('it', 'İtalya', 'Master', P + 'yuksek-lisans/italya/'), ('es', 'İspanya', 'Master', P + 'yuksek-lisans/ispanya/'),
            ('pl', 'Polonya', 'Master', P + 'yuksek-lisans/polonya/'), ('cz', 'Çekya', 'Master', P + 'yuksek-lisans/cekya/')]),
        dict(kind='cost', id='maliyet', title='Maliyet kalemleri', intro='Program ücretinin dışında başvuru ve sınav masrafları da bütçeye girer.',
             headers=['Kalem', 'Aralık', 'Not'], rows=[
                 ('Program ücreti', V('program ücreti aralığı'), 'Ülke, okul ve program tipine göre'),
                 ('Başvuru ve skor gönderimi', V('başvuru ücretleri'), 'Her başvuru ayrı kalem'),
                 ('Sınav ücretleri', V('GRE / GMAT / dil sınavı'), 'Programın istediği teste bağlı'),
                 ('Yaşam gideri ve sigorta', V('aylık yaşam gideri'), 'Şehre ve konaklamaya göre'),
                 ('Burs ve assistantship', V('burs imkânları'), 'Garanti edilmez, okula bağlı')],
             note='Burs ve assistantship özetini ülke bazında paylaşırız; kesin vaat dili kullanmayız.'),
        dict(kind='steps', id='surec', title='Master süreci', steps=[
            ('Hedef', 'Disiplin, süre, kariyer ve mümkünse ülke önceliğini netleştiririz; master mı uzun vadeli akademik plan mı konuşulur.', 'Yazılı hedef özeti'),
            ('Kısa liste', 'Programlar, giriş notu, sınav ve dil şartları karşılaştırılır; GRE / GMAT ve waiver senaryoları işlenir.', 'Kısa liste ve şart tablosu'),
            ('Dosya', 'SOP, CV ve referanslar programa göre revize edilir; her okulun motivasyon beklentisi ayrı ele alınır.', 'Başvuru dosyası ve takvim'),
            ('Kabul', 'Kayıt onayı, ön ödeme ve I-20 ya da CAS gibi belgeler tamamlanır.', 'Kabul ve ödeme kontrolü'),
            ('Vize ve varış', 'Konsolosluk evrakı, konaklama ve banka hesabı adımları.', 'Vize evrakı ve varış rehberi')], assure=STD_ASSURE),
        dict(kind='faq', id='sss', items=[
            ('GRE ya da GMAT şart mı?', 'Üniversiteye ve programa göre değişir. Bazı programlar test optional ya da waiver sunar; rekabetli programlarda güçlü bir skor yine de dosyayı destekleyebilir.'),
            ('SOP’u siz mi yazıyorsunuz?', 'Hayır. İskelet, revizyon ve programa uygun ton konusunda destek veririz; metin senin hikâyen olarak kalır. Kopyala-yapıştır yerine programa özel paragraflar hedefleriz.'),
            ('Burs garanti mi?', 'Hayır. Burs ve assistantship seçeneklerini ülke bazında özetleriz; kararı okul verir.')]),
        dict(kind='related', items=[
            ('map-pin', 'ABD’de yüksek lisans', 'MS, MEng, SOP, GRE ve funding planı.', P + 'yuksek-lisans/abd/'),
            ('graduation-cap', 'Üniversite (lisans)', 'Lisans aşamasındaysan giriş yolları.', P + 'universite/hub/'),
            ('award', 'Diploma ve sertifika', 'Daha kısa süreli kariyer programları.', P + 'sertifika/hub/')]),
    ]))

# ---------------------------------------------------------------- yuksek-lisans/abd
PA.append(dict(
    path='yuksek-lisans/abd/', nav='yl',
    title='ABD’de yüksek lisans', meta='ABD’de yüksek lisans: MS, MEng, MPS ve MBA arasında seçim, SOP, GRE ve GMAT, WES, funding ve STEM OPT için doğrulama notları.',
    crumbs=[('Yüksek lisans', P + 'yuksek-lisans/hub/'), ('ABD', None)], kicker='Ülke rehberi · Yüksek lisans',
    h1='ABD’de yüksek lisans: okul adından önce program içeriği.',
    lede='MS, MEng, MPS ya da MBA aynı ülkede çok farklı çıktılar verir. Okul listesini, SOP ve CV stratejisini, referans takvimini ve mali evrakları tek zaman çizelgesinde topluyoruz.',
    cta2=('Rehbere geç', '#icerik'), flag='us', photo=PH['nyc'], photo_alt='Campus Global küpünün açık köşesinde, arkasında New York silüeti olan iskelede duran gençler (örnek görsel)',
    program='Yüksek lisans, MBA, doktora', country='Amerika (ABD)', chips=[('file-text', 'SOP, CV, referans'), ('clipboard-list', 'GRE / GMAT'), ('banknote', 'Funding takvimi')],
    form=dict(h2='ABD master planını birlikte kuralım', lede='Hedef programını, not ortalamanı ve sınav durumunu yaz; reach, match ve safety dengesini birlikte kuralım.', photo=PH['nyc']),
    blocks=[
        dict(kind='facts', id='icerik', items=[('4 derece tipi', 'MS, MEng, MPS ve MBA farklı çıktılar verir'), ('Reach, match, safety', 'okul listesi üç dengeyle kurulur'), (V('yıllık tuition'), 'okul ve programa göre değişir')]),
        dict(kind='article', join=True, sections=[
            sec('program', 'Program seçimi', ps('MS programları çoğu zaman araştırma, teknik uzmanlık ve doktoraya geçiş için güçlü bir zemin sunar. MEng bazı okullarda daha uygulamalı, proje ya da endüstri odaklı ilerler. MPS ve profesyonel master programlarında sektör bağlantısı öne çıkar, akademik araştırma beklentisi daha farklıdır.',
                                       'Kısa listede yalnızca marka değil; ders planı, kredi yükü, capstone ya da thesis seçeneği, mezunların çalıştığı sektörler, kampüs konumu ve önkoşul dersler tartılır. Bu yaklaşım reach, match ve safety dengesini gerçekçi kurar.')),
            sec('basvuru', 'Başvuru bileşenleri', ps('SOP, CV, akademik referans, transkript, sınav skoru ve gerekiyorsa portföy ya da proje örnekleri birlikte değerlendirilir. Portal ve round akışı ile GRE / GMAT hazırlığı aynı takvimde yürütülmeli.') + tk([
                '<strong>SOP:</strong> “ABD’de okumak istiyorum” yerine hedef programdaki dersler, araştırma grupları ve önceki projelerinle somut bağ.', '<strong>Referanslar:</strong> Aynı hikâyeyi destekleyen isimler.', '<strong>Sınav:</strong> Test optional ya da waiver olabilir, ama rekabetli programlarda güçlü skor işe yarar.', '<strong>WES:</strong> Her okul istemez; istenirse haftalar sürebileceği için erken kontrol edilir.'])),
            sec('funding', 'Funding ve maliyet', ps('Asistanlık, burs ve ücret indirimi seçenekleri yüksek rekabetlidir. Bazı destekler başvuruda otomatik değerlendirilir; bazıları ayrı form, hoca iletişimi ya da erken başvuru ister. Bu yüzden funding takvimini kabul takviminden ayrı izleriz.') + tbl(
                ['Kalem', 'Tutar', 'Not'], [('Tuition', V('yıllık tuition'), 'Program ve okula göre'), ('Başvuru ücreti', V('başvuru başına ücret'), 'Her okul ayrı'), ('Skor ve transkript gönderimi', V('gönderim ücretleri'), 'WES dahil olabilir'), ('Sağlık sigortası', V('sigorta bedeli'), 'Okul poliçesine göre'), ('Yaşam gideri', V('aylık yaşam gideri'), 'Eyalet ve şehre göre')], 'ABD yüksek lisans maliyet kalemleri')),
            sec('stem', 'STEM OPT, vize ve doğrulama', ps('STEM OPT uygunluğu program kodu, güncel resmi kurallar ve kişisel statüne bağlıdır; program adından çıkarılmaz. Vize ve çalışma konularında kesin hak dili kullanmayız.') +
                  note('<strong>Garanti vermiyoruz:</strong> TA, RA, merit bursu ya da tuition discount okul ve bölüm bütçesine, son tarihe ve rekabete bağlıdır. Nihai karar okulundur; her başlık güncel resmi kaynak ve şartnameyle doğrulanır.', 'scale', True)),
        ]),
        dict(kind='steps', id='surec', title='ABD master takvimi', steps=[
            ('Hedef ve program tipi', 'Veri bilimi, finans, mühendislik gibi hedefini derece tipi ve kariyer çıktısıyla eşleştiririz.', 'Program tipi kararı'),
            ('Reach, match, safety', 'Ders planı, kredi yükü ve mezun profiline göre dengeli okul listesi.', 'Kısa liste'),
            ('Dosya', 'SOP, CV ve referanslar; GRE / GMAT tarihleri ve gerekiyorsa WES değerlendirmesi.', 'Başvuru takvimi'),
            ('Başvuru ve funding', 'Round’lar, ek formlar ve funding son tarihleri kabul takviminden ayrı izlenir.', 'Başvuru ve funding takibi'),
            ('Kabul, I-20 ve vize', 'Kabul sonrası I-20, mali belgeler ve konsolosluk adımları.', 'Vize evrak kontrolü')], assure=STD_ASSURE),
        dict(kind='faq', id='sss', items=[
            ('STEM OPT her programa çıkar mı?', 'Hayır. Uygunluk; okulun bildirdiği program kodu, güncel resmi kurallar ve statü şartlarına bağlıdır. Başvuru öncesi ilgili bölümden ve resmi kaynaklardan doğrulama gerekir.'),
            ('GRE kalktı mı?', 'Bazı programlar test optional ya da waiver sunar; bu sınavın önemsiz olduğu anlamına gelmez. Rekabetli mühendislik, veri, ekonomi ve finans programlarında güçlü skor dosyayı destekleyebilir.'),
            ('WES zorunlu mu?', 'Her okul istemez. İstendiğinde süreç haftalar alabilir; okul listesi netleşir netleşmez koşulları kontrol ederiz.'),
            ('Funding kesin alınır mı?', 'Hayır. TA, RA, merit bursu ve tuition discount okula, bölüm bütçesine, son tarihe ve profile göre değişir.')]),
        dict(kind='related', items=[
            ('library', 'Yüksek lisans: tüm ülkeler', 'Taught, research ve MBA yolları; ülke listesi.', P + 'yuksek-lisans/hub/'),
            ('plane', 'Work & Travel', 'ABD’ye yaz dönemi için farklı bir program.', P + 'work-travel/overview/'),
            ('school', 'ABD’de lise', 'Aile olarak daha erken başlamak isteyenler için.', P + 'lise/abd/')]),
    ]))

# ---------------------------------------------------------------- lise/overview
PA.append(dict(
    path='lise/overview/', nav='lise',
    title='Yurtdışında lise', meta='Yurtdışında lise eğitimi: IB, A-Level, AP ve yatılı okul seçenekleri, doğru zaman, ülke ve müfredat seçimi, üniversite hedefiyle bağlantı. Veliler için yazılı plan.',
    crumbs=[('Lise', None)], kicker='Yurtdışında lise',
    h1='Lise yıllarını, üniversite hedefine hizmet eden bir yola çevir.',
    lede='“Hangi okul daha iyi?” sorusundan önce “bu öğrenci için hangi akademik yol doğru?” diye soruyoruz. Müfredat, ülke, konaklama ve veli bilgilendirmesini tek dosyada topluyoruz.',
    cta2=('Müfredatları gör', '#modeller'), photo=PH['class'], photo_alt='Campus Global küpünün açık köşesinde, sınıfta not alan öğrenciler (örnek görsel)',
    program='Yurtdışında lise', chips=[('school', 'IB, A-Level, AP'), ('home', 'Yatılı ya da aile yanı'), ('users', 'Veli bilgilendirmesi')],
    form=dict(h2='Lise planını birlikte kuralım', lede='Öğrencinin sınıfını, not profilini ve üniversite hedefini yaz; ailece bir görüşme planlayalım.', n2='Ön görüşmeye aile birlikte katılır; sorular, kaygılar ve beklentiler baştan konuşulur.', n3='Yazılı ön planı alırsınız: müfredat, ülke ve okul türü seçenekleri ile başvuru takvimi.', photo=PH['class']),
    blocks=[
        dict(kind='facts', items=[('Müfredat seçimi', 'IB, A-Level ya da AP; hedef üniversite ülkesine göre'), ('Yatılı ya da aile yanı', 'yaşa ve olgunluğa göre birlikte karar'), ('Veli kanalı', 'başvurudan ilk döneme yazılı bilgilendirme')]),
        dict(kind='cards', join=True, id='modeller', title='Hangi müfredat, hangi hedef?', intro='Her model farklı bir üniversite başvuru stratejisine hizmet eder. Seçim öğrencinin güçlü alanlarına ve hedef ülkesine göre yapılır.', cards=[
            ('globe', 'IB Diploma', 'Disiplinler arası bağ kurmak isteyen ve farklı ülkelere açık başvuru stratejisi hedefleyen öğrenciler için güçlü.', 'Geniş akademik yelpaze'),
            ('book-open-check', 'A-Level', 'Belirli derslerde derinleşmeye izin verir; özellikle İngiltere ve UCAS odaklı başvurularda ders kombinasyonu kritik.', 'İngiltere hedefi'),
            ('school', 'AP ve Kuzey Amerika lisesi', 'GPA, AP ve Honors dersleri ile extracurricular dengesi; ABD ve Kanada başvurularında öne çıkar.', 'ABD ve Kanada hedefi')]),
        dict(kind='dests', id='ulkeler', title='Ülkeye göre lise', intro='Ülkeyi tek başına değil, okul ve müfredatla birlikte seçeriz.', tiles=[
            ('us', 'Amerika', 'Private day, boarding, AP', P + 'lise/abd/'), ('gb', 'İngiltere', 'A-Level, IB, yatılı', P + 'lise/ingiltere/'),
            ('ca', 'Kanada', 'Kredi sistemi, ESL desteği', P + 'lise/kanada/'), ('ch', 'İsviçre', 'IB boarding, çok dilli kampüs', P + 'lise/isvicre/')],
            more='Almanya gibi yerel akademik hatlar için de seçenekleri değerlendiriyoruz. <a href="%siletisim/">Bize sor</a>' % P),
        dict(kind='cost', id='maliyet', title='Aileler için bütçe başlıkları', intro='Okul türü ve konaklama modeli toplam maliyeti en çok değiştiren iki kalem.',
             headers=['Kalem', 'Aralık', 'Not'], rows=[
                 ('Okul ücreti', V('yıllık okul ücreti'), 'Ülke, okul türü ve müfredata göre'),
                 ('Konaklama', V('yıllık konaklama'), 'Yatılı okul ya da aile yanı'),
                 ('Sigorta ve ulaşım', V('sigorta ve ulaşım'), 'Ülkeye ve ziyaret planına göre'),
                 ('Ek ücretler', V('kulüp, sınav ve etkinlik ücretleri'), 'Okulun politikası'),
                 ('Vize', V('vize masrafı'), 'Ülkeye göre')],
             note='Depozito ve iptal koşullarını sözleşmeden önce yazılı paylaşırız.'),
        dict(kind='steps', id='surec', title='Lise süreci', steps=[
            ('Profil ve hedef', 'Akademik geçmiş, hedef ülke beklentisi, aile bütçesi ve üniversite hedefi birlikte değerlendirilir.', 'Yazılı profil özeti'),
            ('Ülke, müfredat, okul', 'Akreditasyon, sınıf mevcudu, üniversite yerleştirme geçmişi ve öğrenci desteği karşılaştırılır.', 'Okul kısa listesi'),
            ('Başvuru', 'Transkript, öğretmen referansları, İngilizce seviyesi ve gerekiyorsa mülakat hazırlığı.', 'Başvuru takip dosyası'),
            ('Vize ve konaklama', 'Vize dosyası, sağlık sigortası ve konaklama denetimi; acil durum prosedürleri.', 'Vize ve konaklama kontrolü'),
            ('Varış ve ilk dönem', 'İlk dönem uyum, veli iletişim planı ve ziyaret takvimi.', 'Veli bilgilendirme planı')], assure=STD_ASSURE),
        dict(kind='faq', id='sss', items=[
            ('Hangi yaşta başlanabilir?', 'Başlangıç yaşı ülkeye, okul türüne ve akademik geçmişe göre değişir. Birçok aile lise başlangıcı ya da lise ortasını değerlendirir; yatılı okullarda sosyal olgunluk, dil seviyesi ve aileden ayrı yaşama hazırlığı birlikte ele alınır.'),
            ('Yurtdışı lise diploması Türkiye’de tanınır mı?', 'Tanınma; program, okul akreditasyonu, ders içeriği ve sonraki hedef ülkeye göre ayrı değerlendirilir. Türkiye’ye dönüş ya da doğrudan yurtdışı üniversite düşünülüyorsa denklik süreci en baştan planlanır.'),
            ('Yatılı okul mu aile yanı mı?', 'Öğrencinin yaşı, bağımsız yaşama alışkanlığı, okulun refah sistemi ve ailenin iletişim beklentisine göre karar verilir.')]),
        dict(kind='related', items=[
            ('school', 'ABD’de lise', 'Private day, boarding, AP ve F-1 süreci.', P + 'lise/abd/'),
            ('sun', 'Yaz okulu', 'Karar öncesi kısa bir deneme: yaz dil kampı.', P + 'yaz-okulu/ingiltere/'),
            ('graduation-cap', 'Üniversite', 'Lise sonrası lisans yolu.', P + 'universite/hub/')]),
    ]))

# ---------------------------------------------------------------- lise/abd
PA.append(dict(
    path='lise/abd/', nav='lise',
    title='Amerika’da lise', meta='Amerika’da lise: private day school, boarding, AP, GPA, kulüpler, SAT ve ACT, F-1 vizesi ve üniversite başvurusuna hazırlık rehberi.',
    crumbs=[('Lise', P + 'lise/overview/'), ('ABD', None)], kicker='Ülke rehberi · Lise',
    h1='Amerika’da lise: diploma kadar hikâyen de yazılır.',
    lede='Not ortalaması, ders seçimi, kulüpler, spor ve gönüllülük; ABD lisesi üniversite başvurusunun ham maddesini lise yıllarında toplar. Biz bu yolu aileyle birlikte, okul türünden vizeye kadar planlıyoruz.',
    cta2=('Rehbere geç', '#icerik'), flag='us', photo=PH['hill'], photo_alt='Campus Global küpünün açık köşesinde, gün batımında bir tepede kol kola duran arkadaşlar (örnek görsel)',
    program='Yurtdışında lise', country='Amerika (ABD)', chips=[('school', 'Private day, boarding'), ('book-open-check', 'AP ve GPA'), ('shield-check', 'F-1 ve I-20')],
    form=dict(h2='ABD lise planını birlikte kuralım', lede='Öğrencinin sınıfını, not geçmişini ve üniversite hedefini yaz; okul türü ve takvim için aile görüşmesi planlayalım.', n2='Ön görüşmeye aile birlikte katılır; yaş, konaklama ve iletişim beklentileri konuşulur.', n3='Yazılı ön planı alırsınız: okul türü, başvuru takvimi ve belge listesi.', photo=PH['hill']),
    blocks=[
        dict(kind='facts', id='icerik', items=[('3 okul modeli', 'private day, boarding, sınırlı koşullu public'), ('GPA ve AP', 'ders zorluğu ve not birlikte okunur'), ('F-1 ve I-20', 'vize adımları resmi kaynakla doğrulanır')]),
        dict(kind='article', join=True, sections=[
            sec('modeller', 'ABD lise modelleri', ps('Uluslararası öğrenciler için en yaygın modeller private day school, boarding school ve belirli koşullara bağlı public school programları. Private day modelinde öğrenci okul dışında aile yanı ya da akraba yanında kalabilir; boarding modelinde kampüste yaşar ve akademik ve sosyal hayat daha yapılandırılmıştır.',
                                           'Public lise seçenekleri bazı değişim programları ya da sınırlı süreli modellerle mümkün olabilir, ama uzun vadeli üniversite hazırlığı için her zaman en esnek yol olmayabilir.')),
            sec('gpa', 'GPA, AP ve ders seçimi', ps('GPA akademik performansın temel göstergelerinden biri; ama üniversiteler dersin zorluk seviyesine de bakar. Honors ve AP dersleri kapasiteyi gösterebilir, gereğinden fazla zor ders ise not düşürüp dosyayı zayıflatabilir.',
                                                    'AP seçimi hedef bölümle ilişkili olmalı: mühendislik ya da bilgisayar bilimi için Calculus, Physics, Computer Science; sağlık alanı için Biology, Chemistry gibi.')),
            sec('kulup', 'Kulüpler ve extracurricular kültürü', ps('Spor takımları, debate, robotics, sanat, müzik ve gönüllülük üniversite başvurusunda ilgi alanını ve karakteri görünür kılar. Önemli olan çok sayıda etkinliğe yüzeysel katılmak değil; belirli alanlarda süreklilik ve derinlik göstermek.') + bl([
                'Kulüpte liderlik alabilir, proje başlatabilir ya da yarışmaya katılabilirsin.', 'Okul seçerken kulüp çeşitliliği kadar öğrencinin bu kulüplere erişimi ve öğretmen desteği de bakılır.'])),
            sec('f1', 'F-1, I-20 ve uyum süreci', ps('Tam zamanlı lise planlayan uluslararası öğrenciler için F-1 öğrenci vizesi süreci gündeme gelebilir. Okulun uluslararası öğrenci kabul yetkisi, I-20 belgesi, SEVIS kaydı, mali evrak ve konsolosluk adımları güncel resmi kaynaklarla kontrol edilir. Vize garanti edilebilen bir alan değildir.',
                                        'İlk dönemde akademik İngilizceye, sınıf içi katılım kültürüne ve kampüs yaşamına uyum için akademik danışman, ESL desteği ya da mentor gibi destekleri soruyoruz.') + note('<strong>Aile için kontrol noktası:</strong> Okulun college counseling ekibi hangi sınıftan itibaren öğrenciyi takip ediyor, AP ve sınav planını nasıl yönetiyor, mezunların yerleşimi nasıl raporlanıyor? Bu sorular okulun üniversiteye hazırlık gücünü gösterir.', 'users')),
            sec('plan', 'Campus Global ile ABD lise planı', ps('Not geçmişini, İngilizce seviyeni, hedef üniversite alanını, aktivite profilini ve aile beklentisini birlikte değerlendiririz. Private day, boarding, AP ağırlıklı programlar ve konaklama seçeneklerini karşılaştırır; başvuru takvimini ve gerekli hazırlıkları netleştiririz.')),
        ]),
        dict(kind='steps', id='surec', title='ABD lise yolu', steps=[
            ('Profil', 'Not geçmişi, İngilizce seviyesi, ilgi alanları ve üniversite hedefi birlikte okunur.', 'Yazılı profil özeti'),
            ('Okul türü', 'Private day, boarding ve konaklama seçenekleri; college counseling gücü karşılaştırılır.', 'Okul kısa listesi'),
            ('Başvuru dosyası', 'Transcript, öğretmen referansları, İngilizce değerlendirme ve gerekiyorsa mülakat.', 'Başvuru takip dosyası'),
            ('F-1 ve I-20', 'I-20, SEVIS, mali belgeler ve randevu takvimi.', 'Vize evrak kontrolü'),
            ('Varış ve uyum', 'Konaklama, iletişim planı ve ilk dönem destek noktaları.', 'Aile bilgilendirme planı')], assure=STD_ASSURE),
        dict(kind='faq', id='sss', items=[
            ('ABD public liseleri uluslararası öğrenci kabul eder mi?', 'Bazı public lise seçenekleri değişim ya da sınırlı programlarla mümkün olabilir; uzun vadeli ve üniversite odaklı planlarda private day school ya da boarding daha sık değerlendirilir.'),
            ('SAT ya da ACT hazırlığı ne zaman başlamalı?', 'Genellikle 10. sınıf sonu ve 11. sınıf döneminde planlanır; hedef üniversite seviyesi, ders yükü ve tekrar ihtiyacı takvimi belirler.'),
            ('ABD’de yatılı okul zorunlu mu?', 'Hayır. Boarding, private day, homestay ya da aile yanında yaşama gibi modeller var; seçim yaşa, okula, şehre ve aile beklentisine göre yapılır.'),
            ('AP dersleri üniversite kabulünü garanti eder mi?', 'Hayır. Kabul; GPA, ders zorluğu, aktiviteler, essay, referanslar ve okulun değerlendirmesiyle birlikte oluşur.')]),
        dict(kind='related', items=[
            ('school', 'Yurtdışında lise: genel bakış', 'IB, A-Level, AP ve yatılı okul seçenekleri.', P + 'lise/overview/'),
            ('library', 'ABD’de yüksek lisans', 'Daha ileri bir adım: MS, MEng, SOP ve funding.', P + 'yuksek-lisans/abd/'),
            ('graduation-cap', 'Üniversite (lisans)', 'Lise sonrası yurtdışı üniversite yolları.', P + 'universite/hub/')]),
    ]))

# ---------------------------------------------------------------- yaz-okulu/ingiltere
PA.append(dict(
    path='yaz-okulu/ingiltere/', nav='yaz',
    title='İngiltere’de yaz okulu', meta='İngiltere yaz okulu: Londra, Oxford çevresi ve deniz kenti kampları, ders ve gezi dengesi, homestay ya da rezidans, IELTS tazeleme ve veli bilgilendirmesi.',
    crumbs=[('Yaz okulu', None), ('İngiltere', None)], kicker='Yaz okulu · Ülke',
    h1='İngiltere’de yaz okulu: ders de, şehir de, kamp da.',
    lede='Londra mı, Oxford çevresi mi, deniz kenti mi? Yaşa, bütçeye, gezi dengesine ve konaklama güvenliğine göre yaz kampını seçmenize yardım ediyoruz; veliye yazılı bilgi ritmi baştan belli.',
    cta2=('Rehbere geç', '#icerik'), flag='gb', photo=PH['london'], photo_alt='Campus Global küpünün açık köşesinde, Londra’da kırmızı çift katlı otobüs ve Big Ben (örnek görsel)',
    program='Yaz okulu', country='İngiltere', chips=[('sun', 'Yaz dil kampı'), ('home', 'Homestay, rezidans'), ('shield-check', 'Veli bilgilendirmesi')],
    form=dict(h2='Yaz okulu planını birlikte kuralım', lede='Öğrencinin yaşını, tatil tarihlerini ve bütçeni yaz; danışmanın uygun kamp tiplerini yazılı karşılaştırsın.', n2='Ön görüşmeye veli de katılır; yaş grubu, refakat ve konaklama sorularını konuşuruz.', n3='Yazılı ön planı alırsınız: kamp seçenekleri, tarihler ve bütçe aralığı.', photo=PH['london']),
    blocks=[
        dict(kind='facts', id='icerik', items=[('4 kamp tipi', 'şehir merkezi okulu, üniversite kampüsü, deniz kenti kampı, sınav odaklı yoğun kurs'), ('Yaş grupları', 'çocuk, genç ve yetişkin programları ayrı kurgulanır'), (V('haftalık ücret aralığı'), 'kampın tipine ve şehre göre')]),
        dict(kind='article', join=True, sections=[
            sec('sehir', 'Şehir seçimi', ps('Londra müze, tiyatro ve şehir yürüyüşleriyle zengin bir program sunar; ama yoğunluk, ulaşım süresi ve maliyet daha yüksek olabilir. Brighton, Bournemouth ya da küçük üniversite şehirleri daha sakin bir tempo ve kampüs hissi verebilir.',
                                         'Seçimde uçuş yapılacak havalimanı, transfer süresi, konaklama tipi ve öğrencinin ilk yurtdışı deneyimi olup olmadığı dikkate alınır. Kısa programlarda uzun transfer ve yoğun ulaşım öğrenciyi yorabilir.')),
            sec('denge', 'Ders ve gezi dengesi', ps('Gezilerin ücrete dahil olup olmadığını ve isteğe bağlı ücretleri baştan sorarız. Haftalık ders saati, sınıf mevcudu, öğretmen geri bildirimi ve gezi yoğunluğu aynı tabloda görülmeli.',
                                                   'Sosyal program çok çekici olabilir; ama ders saatleri zayıfsa dil hedefi sınırlı kalır. Çok yoğun akademik programlarda da öğrencinin dinlenme ve sosyalleşme zamanı azalır.')),
            sec('ielts', 'IELTS tazeleme', ps('Lise sonu ya da üniversite hazırlığındaki öğrenciler için yaz dönemi, speaking ve writing pratiğini artırmak için iyi bir pencere olabilir. Sınav modülü varsa deneme sınavı, writing correction, bireysel geri bildirim ve sınav kaydının kimde olduğu baştan sorulur. Genel İngilizce ile sınav hazırlığı karıştırılmaz.')),
            sec('veli', 'Veli için kontrol noktaları', ps('Yaş sınırı yalnızca sınıf için değil; konaklama, curfew, refakat ve aktivite güvenliği için de önemli. Bazı programlar aile paketi ya da veliyle konaklama sunabilir; çoğu genç programı grup refakati ya da okul denetimiyle ilerler.') + tk([
                'Yaş grubuna uygun sınıf ve konaklama', 'Gezilerin ve isteğe bağlı ücretlerin yazılı dökümü', 'Sigorta, sağlık ve acil durum iletişim zinciri', 'Transfer planı ve ilk gün karşılama']) +
                  note('Sigorta, sağlık ve dijital izin başlıkları için <a href="%syaz-okulu/guvenlik/">güvenlik ve sigorta notlarına</a> bakın.' % P, 'shield-check')),
        ]),
        dict(kind='dests', id='ulkeler', title='Diğer yaz okulu ülkeleri', intro='İngiltere’nin yanında karşılaştırabileceğin diğer rotalar.', tiles=[
            ('ie', 'İrlanda', 'Yaz kampı', P + 'yaz-okulu/irlanda/'), ('ca', 'Kanada', 'Yaz kampı', P + 'yaz-okulu/kanada/'),
            ('mt', 'Malta', 'Yaz kampı', P + 'yaz-okulu/malta/'), ('us', 'Amerika', 'Yaz kampı', P + 'yaz-okulu/abd/')]),
        dict(kind='cost', id='maliyet', title='Fiyat karşılaştırırken bu tabloyu doldurun', intro='Program adı benzer olsa da günlük akış ve fiyat kalemleri çok farklı olabilir. Her teklifte şu satırlara bakarız.',
             headers=['Kalem', 'Tutar', 'Sorulacak soru'], rows=[
                 ('Ders', V('haftalık ders ücreti'), 'Haftada kaç ders saati, sınıf mevcudu kaç?'),
                 ('Geziler', V('gezi paketi'), 'Hangi geziler ücrete dahil, hangileri isteğe bağlı?'),
                 ('Konaklama', V('haftalık konaklama'), 'Homestay mi, rezidans mı, öğün dahil mi?'),
                 ('Transfer', V('transfer ücreti'), 'Havalimanı karşılama dahil mi?'),
                 ('Sigorta', V('sigorta bedeli'), 'Limitler ve istisnalar neler?')]),
        dict(kind='steps', id='surec', title='Yaz okulu planı', steps=[
            ('Yaş ve hedef', 'Öğrencinin yaşı, ilgisi, ilk yurtdışı deneyimi olup olmadığı ve dil hedefi.', 'Yazılı ön plan'),
            ('Kamp seçimi', 'Şehir, kampüs ve ders-gezi dengesi aynı tabloda karşılaştırılır.', 'Kamp karşılaştırma tablosu'),
            ('Kayıt', 'Kayıt, konaklama ve sigorta; ücret kalemleri ve iptal koşulları yazılı.', 'Kayıt ve ödeme takvimi'),
            ('Evrak ve transfer', 'Pasaport, vize gerekliyse dosyası, veli izinleri ve transfer planı.', 'Evrak ve transfer kontrolü'),
            ('Kamp ve sonrası', 'Kamp süresince veliye bilgilendirme; dönüşte değerlendirme.', 'Veli bilgilendirme planı')], assure=STD_ASSURE),
        dict(kind='faq', id='sss', items=[
            ('Londra her zaman pahalı mı?', 'Londra genellikle konaklama, ulaşım ve gezi kalemlerinde üst banda yaklaşır; ama kampüs konumu, yurt tipi ve paket içeriği toplam fiyatı değiştirir. Oxford çevresi, Brighton ya da küçük şehirler daha dengeli bütçe sunabilir.'),
            ('Yaş sınırı var mı?', 'Evet. Çocuk, genç ve yetişkin programları ayrı kurgulanır. Yaş sınırı yalnızca sınıf için değil, konaklama, curfew, refakat ve aktivite güvenliği için de önemli.'),
            ('Veli refakati mümkün mü?', 'Bazı programlar aile paketi ya da veliyle konaklama sunabilir; ama çoğu genç programı grup refakati ya da okul denetimiyle ilerler. İstenirse aynı kampüs kurallarına uyum ve konaklama uygunluğu ayrıca sorulur.')]),
        dict(kind='related', items=[
            ('shield-check', 'Güvenlik ve sigorta notları', 'Seyahat sağlığı, ilaç, dijital izinler ve okul prosedürleri.', P + 'yaz-okulu/guvenlik/'),
            ('languages', 'Dil okulları', 'Daha uzun süreli dil eğitimi için ülke seçenekleri.', P + 'dil-okullari/hub/'),
            ('school', 'Yurtdışında lise', 'Yaz kampından sonra bir sonraki adım.', P + 'lise/overview/')]),
    ]))
