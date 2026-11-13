from lib import *

P = PFX


def page_ws_overview():
    keys = ['ws_mt', 'ws_ie', 'veli']
    main = crumbs([('Work & Study', None)])
    main += hero(
        'Eğitimin yanında, kurallar izin verdiği kadar çalışmak.',
        'Work & Study’de ana unsur eğitim. Çalışma tarafı kaydına, vize sınıfına ve program süresine bağlı. Beklentiyi gerçeğe göre birlikte kuralım; önce bu yolu seçenlerin hikâyelerine bak.',
        keys, 'Work & Study için gidenlerin hikâyeleri',
        [trust_item('briefcase', 'İş garantisi vermeyiz, planı gerçekçi kurarız'), TRUST_ICEF],
        pill='Work & Study · Genel bakış')
    main += section(
        head_with_id('facts-title', 'Work & Study kısaca', 'Yalnızca “çalışarak masrafı karşılama” fikri değil; eğitim, dil ve deneyimi aynı rotada birleştirme planı.') +
        '\n      <div class="mt-8">' + facts([
            ('5', 'ülke sayfası: Avustralya, İrlanda, Kanada, Malta, Dubai'),
            ('3', 'yaygın model: yarı zamanlı çalışma, co-op ya da staj, mesleki program'),
            ('6', 'karar öncesi kontrol sorusu: kurum, çalışma uyumu, ders saati, konaklama, mali yeterlilik, sigorta ve vize takvimi'),
            ('1', 'ana unsur: kayıtlı bir eğitim programı'),
        ]) + '</div>', labelledby='facts-title')
    main += chooser_section(
        'wsch', 'Sen hangi modeli düşünüyorsun?',
        'Birine dokun; ne anlama geldiğini kısaca anlatalım. Her ülkede ve her program türünde kurallar farklı.',
        'Eğitimle birlikte nasıl bir deneyim istiyorsun?',
        [
            ('clock', 'Yarı zamanlı çalışma', 'Dil ya da akademik programa devam ederken çalışmak',
             detail('En yaygın model. Ülke kurallarına uygun şekilde çalışırsın; haftalık ders saati, devam zorunluluğu ve sınav takvimi çalışma planıyla birlikte okunur.',
                    'Avustralya, İrlanda, Kanada, Malta, Dubai')),
            ('briefcase', 'Co-op, staj, placement', 'Programa entegre iş deneyimi',
             detail('Kanada gibi ülkelerde co-op bileşeni ayrı izin ya da program şartı gerektirebilir. Placement ve sözleşme ayrıntıları ayrıca incelenir.',
                    None, (P + 'sertifika/kanada/', 'Kanada sertifika sayfasına bak'))),
            ('message-circle', 'Mesleki İngilizce ve iş deneyimi', 'Dil ile sektör deneyimini birleştirmek',
             detail('Kurum bazlı programlar sözleşme, placement ve beklenti yönetimi açısından ayrıca incelenir.')),
        ],
        more='“İş imkânı” yazan bir broşür, tek başına çalışma hakkı ya da iş garantisi anlamına gelmez.')
    main += section(
        head_with_id('dest-title', 'Nereye gitmek istersin?', 'Ülke sayfasında eğitim modelini, çalışma çerçevesini ve konaklama gerçeğini anlatıyoruz.') +
        country_tiles([
            ('au', 'Avustralya', 'Work & Study', P + 'work-study/avustralya/'),
            ('ie', 'İrlanda', 'Work & Study', P + 'work-study/irlanda/'),
            ('ca', 'Kanada', 'Work & Study', P + 'work-study/kanada/'),
            ('mt', 'Malta', 'Work & Study', P + 'work-study/malta/'),
            ('ae', 'Dubai', 'Work & Study', P + 'work-study/dubai/'),
        ]), id_='ulkeler', soft=True, labelledby='dest-title')
    main += chat_section(
        'Work & Study nasıl ilerliyor?',
        'Dört adım var ve her birinde ne olacağını baştan bilirsin.',
        [
            ('Hedef', 'Önce hangi hedefi netleştirmeliyim?',
             'İngilizceni yükseltmek mi, mesleki deneyim mi, lisans ya da yüksek lisansa altyapı mı? Çalışma beklentisini bu hedefe göre gerçekçi bir takvime koyarız.',
             'Çocuğumuz çalışarak masraflarını karşılayabilir mi?',
             'Çalışma geliri planı destekleyebilir ama başvuru ve ilk yerleşim bütçesinin yerine geçmez. Önce “güvenli bütçe”yi, sonra eğitim ve iş dengesini konuşuruz.'),
            ('Program ve statü', 'Çalışma hakkım garanti mi?',
             'Hayır. Aynı ülkede dil okulu, sertifika, lisans ya da yüksek lisans farklı sonuçlar doğurabilir. Program kodu, kurum kaydı, süre ve geçmişine bakarız; resmi kaynaklardan teyit ederiz.',
             'Vize ve çalışma konusunda ne bilmeliyiz?',
             'Çalışma hakkı ülkeye, vize türüne, program süresine ve ders devamına göre değişir. Ülke adı üzerinden genelleme yapmayız.'),
            ('Bütçe ve ilk ay', 'İlk ay ne kadar para lazım?',
             'Konaklama depozitosu, ulaşım kartı, sağlık sigortası, telefon hattı, temel alışveriş ve acil durum fonunu ayrı hesaplarız.',
             'Yaşam giderini nasıl planlayacağız?',
             'Kalemleri tek tek çıkarır, çalışma gelirine dayanan bir bütçe kurmayız.'),
            ('Çalışma planı', 'Ders ile iş nasıl sığacak?',
             'Haftalık ders saatini, devam zorunluluğunu ve sınav takvimini çalışma planıyla birlikte okuruz. Kısa ve uzun programlarda dengeyi ayrı kurarız.',
             'İş bulunacağının garantisi var mı?',
             'Yok. İş bulma; İngilizce seviyesine, CV hazırlığına, vardiya esnekliğine ve sezona bağlı. Bunu baştan açıkça söyleriz.'),
        ])
    main += section(
        head_with_id('cost-title', 'Bütçe, çalışmaya güvenmeden', 'İlk ay ve başvuru bütçesini çalışma gelirine bağlamıyoruz. Kalemleri baştan yazıyoruz.') +
        '\n      <div class="mt-8 max-w-[52rem]">' + costs('Work & Study planındaki kalemler', [
            ('Program ücreti', 'Dil okulu, sertifika ya da pathway', ph('program ücreti aralığı')),
            ('Konaklama ve depozito', 'İlk ay için ayrı', ph('depozito ve aylık tutar')),
            ('İlk ay giderleri', 'Ulaşım kartı, sigorta, telefon hattı, alışveriş', ph('tutarlar')),
            ('Acil durum fonu', 'Plan dışı giderler için', ph('önerilen tutar')),
            ('Çalışma geliri', 'Planı destekler, bütçenin yerine geçmez', ph('örnek gelir aralığı, ülke ve sektöre göre')),
        ], foot='Garanti gelir gibi yazmayız: temkinli bir plan kurarız.') + '</div>',
        labelledby='cost-title')
    main += faq_section('Aklına takılanlar', 'Work & Study için en çok sorulanlar.', [
        ('Work & Study ile Work & Travel aynı mı?', 'Hayır. Work & Travel genellikle sezonluk kültürel değişim programlarıyla ilgili. Work & Study ise kayıtlı olduğun eğitim programı, vize statüsü ve ülke kuralları üzerinden değerlendirilir.'),
        ('Her ülkede sınırsız çalışma var mı?', 'Hayır. Çalışma hakkı ülkeye, vize türüne, program süresine, ders devamına ve bazen dönem ile tatil ayrımına göre değişir. En güncel resmi kaynaklara bakılır.'),
        ('Danışmanlık neyi kapsar?', 'Ülke ve program seçimi, kurum karşılaştırması, belge listesi, başvuru takvimi ve süreç takibi. Nihai kabul, vize ya da çalışma izni kararı okul ve resmi kurumlarındır.'),
        ('Önce dil mi, doğrudan college mı?', 'Mevcut İngilizce seviyene, akademik geçmişine ve hedef ülkene göre. Seviye yetmiyorsa önce dil programı; hedef daha akademik ya da mesleki ise college ya da pathway daha doğru olabilir.'),
    ])
    main += related('Buradan nereye?', 'Ülke sayfası ve komşu programlar.', [
        ('map-pin', 'Malta Work & Study', 'Dil eğitimi, yaşam maliyeti ve AB içi hareketlilik notları.', P + 'work-study/malta/'),
        ('plane', 'Work & Travel', 'Sezonluk kültürel değişim programı: farkı gör.', P + 'work-travel/overview/'),
        ('languages', 'Dil okulları', 'Önce dil seviyeni yükselt.', P + 'dil-okullari/hub/'),
        ('award', 'Diploma ve sertifika', 'Mesleki program ve co-op seçenekleri.', P + 'sertifika/hub/'),
    ])
    main += lead_section()
    return dict(path='work-study/overview/', title='Work & Study nedir?', nav='diger', stories=keys,
                desc='Work & Study: eğitimle birlikte, ülkenin izin verdiği çerçevede çalışma modelleri. Campus Global, Hikâye yönü.',
                cfg={'program': 'workandstudy'}, main=main)


def page_ws_malta():
    keys = ['ws_mt', 'mt_dil', 'veli']
    main = crumbs([('Work & Study', P + 'work-study/overview/'), ('Malta', None)])
    main += hero(
        'Malta’da hem öğren hem çalış: küçük adanın gerçekleriyle.',
        'Kompakt yaşam, İngilizce ortam ve Avrupa’ya yakınlık. Ama iş piyasası sınırlı ve sezonluk olabilir; planı buna göre kuralım.',
        keys, 'Malta’ya gidenlerin hikâyeleri',
        [trust_item('anchor', 'Küçük ada: kısa mesafe, sınırlı ilan hacmi'), TRUST_ICEF],
        pill='Work & Study · Ülke rehberi')
    main += section(
        head_with_id('facts-title', 'Malta Work & Study, kısaca') +
        '\n      <div class="mt-8">' + facts([
            ('3', 'konaklama seçeneği: öğrenci yurdu, paylaşımlı ev, homestay'),
            ('4', 'öne çıkan iş alanı: turizm, hospitality, perakende, müşteri ilişkileri'),
            ('12', 'haftalık yoğun dil planı, 24 hafta ve üzerinden farklı hedefe hizmet eder'),
            (ph('haftalık ücret'), 'program ve konaklama için teklifte kalem kalem'),
        ]) + '</div>', labelledby='facts-title')
    main += chooser_section(
        'wsmt', 'Kaç haftalık bir plan düşünüyorsun?',
        'Süre, çalışma dengesini de konaklamanın sürdürülebilirliğini de değiştirir. Birine dokun.',
        'Planın süresi ne?',
        [
            ('calendar-days', 'Kısa program', 'Dil pratiği ve kültürel deneyim odağında',
             detail('Kısa programlarda öğrenme hedefi daha net olmalı. Odak çoğunlukla dil pratiği ve kültürel deneyimdir.')),
            ('flame', '12 haftalık yoğun plan', 'Dil seviyesini hızlı yükseltmek',
             detail('12 haftalık yoğun dil planı, 24 hafta ve üzeri planlardan farklı bir hedefe hizmet eder.')),
            ('calendar-range', '24 hafta ve üzeri', 'Çalışma, konaklama ve sosyal uyumu birlikte düşünmek',
             detail('Uzun programlarda çalışma dengesi ve konaklama sürdürülebilirliği daha önemli hale gelir.')),
        ])
    main += section(
        head_with_id('spec-title', 'Malta’ya özel notlar', 'Canlı sitedeki ülke rehberinden derlediğimiz başlıklar.', hl=True) +
        topics([
            ('languages', 'Dil programları', 'Genel, yoğun, sınav hazırlığı ya da iş İngilizcesi: hedefe göre seçilir. Haftalık ders saati, kurs yoğunluğu ve boş zaman dengesi önemli.'),
            ('store', 'Yaşam ve iş piyasası', 'Turizm, hospitality, perakende ve müşteri ilişkileri öne çıkabilir. İş bulma garanti değil; İngilizce seviyesi, CV hazırlığı, vardiya esnekliği ve sezon uyumu belirler.'),
            ('bed-double', 'Konaklama', 'Yaz ve turizm dönemlerinde konaklama bütçeyi zorlayabilir. Yurt, paylaşımlı ev ya da homestay lokasyon ve sözleşme şartlarıyla karşılaştırılır.',
             ['Erken rezervasyon, alternatif bölge ve esnek tarih işe yarar']),
            ('globe', 'Avrupa bağlantısı', 'Avrupa’ya yakınlık kısa seyahat planları için cazip olabilir. Seyahat hakkı vize statüsüne ve pasaporta göre değişir.',
             ['Öğrenci statüsüyle başka ülkelere giriş kuralları ayrıca kontrol edilir']),
            ('graduation-cap', 'Sonrası', 'Dil eğitimi sonrası Avrupa’da lisans, yüksek lisans ya da sertifika düşünenler için stratejik olabilir. Geçiş otomatik değil, her ülkenin şartı ayrı değerlendirilir.'),
            ('calendar-days', 'Takvim', 'Başlangıç tarihini yaz sezonuna, sınav dönemine ve konaklama stoğuna göre belirlemek avantaj sağlar.'),
        ]), soft=True, labelledby='spec-title')
    main += chat_section(
        'Malta Work & Study adım adım',
        'Dört adımda ne olacağını, sorularınla birlikte anlatalım.',
        [
            ('Uygunluk', 'Malta bana uygun mu?',
             'Süreni, bütçeni ve İngilizce seviyeni birlikte tartarız. Küçük ülkede kolay adaptasyon ile sınırlı ilan hacmini birlikte düşünürüz.',
             'Çocuğumuz için Malta güvenli ve mantıklı mı?',
             'Ada ölçeği günlük yaşamı pratikleştirir. Yine de konaklama, program ve çalışma beklentisini ailenin önceliğine göre yazılı karşılaştırırız.'),
            ('Dil programı', 'Hangi kursu seçmeliyim?',
             'Genel, yoğun, sınav hazırlığı ya da iş İngilizcesi arasında hedefine göre seçeriz. Haftalık ders saati ve boş zaman dengesine bakarız.',
             'Ders yükü çocuğumuzu yorar mı?',
             'Kurs yoğunluğunu ve boş zamanı birlikte okuruz; bunu çalışma planıyla birlikte değerlendiririz.'),
            ('Konaklama ve iş', 'Yazın konaklama bulabilir miyim?',
             'Yaz döneminde fiyat ve rekabet artar; erken rezervasyon, farklı bölge ve esnek başlangıç tarihi önerilir. İş tarafında turizm ve hizmet sektörü öne çıkar, garanti yok.',
             'İş ve konaklama konusunda risk ne?',
             'Sınırlı ve sezonluk piyasa ile yaz konaklama baskısını baştan konuşuruz; bütçeyi çalışma gelirine dayandırmayız.'),
            ('Sonrası', 'Üniversiteye geçebilir miyim?',
             'Mümkün olabilir ama hedef programa, dil yeterliliğine ve akademik geçmişe göre ayrı başvuru gerekir. Pathway ihtimalini baştan konuşuruz.',
             'Malta sonrası planı nasıl yapacağız?',
             'Hedef üniversite ülkesinin şartlarını önceden okuruz ve geçişi takvime yazarız.'),
        ])
    main += section(
        head_with_id('cost-title', 'Malta planı, kalem kalem', 'Konaklama, özellikle yaz ve turizm döneminde bütçeyi zorlayabilir. Kalemleri baştan yazıyoruz.') +
        '\n      <div class="mt-8 max-w-[52rem]">' + costs('Malta Work & Study kalemleri', [
            ('Program ücreti', 'Genel, yoğun, sınav ya da iş İngilizcesi', ph('haftalık ücret aralığı')),
            ('Konaklama', 'Yurt, paylaşımlı ev, homestay', ph('aylık tutar, sezona göre')),
            ('Depozito ve ilk ay', 'Ulaşım kartı, sigorta, telefon hattı', ph('tutarlar')),
            ('Uçuş', 'Sezona göre', ph('uçuş aralığı')),
        ], foot='Çalışma gelirini bütçenin dayanağı yapmıyoruz.') + '</div>',
        labelledby='cost-title')
    main += faq_section('Malta hakkında sorulanlar', 'Canlı sitedeki sık sorulanlardan, kendi cümlelerimizle.', [
        ('Malta’nın piyasası küçük, bu bir sorun mu?', 'İş piyasası büyük ülkelere göre daha sınırlı olabilir. Bu yüzden çalışma beklentisini sektör yoğunluğu, sezon ve İngilizce seviyesiyle birlikte gerçekçi planlarız.'),
        ('İngilizcem yeterli mi?', 'Eğitim tarafında İngilizce güçlü. İş ortamında müşteri iletişimi, vardiya düzeni ve sektör terimleri için pratik seviye gerekir; kurumun seviye testini ve placement beklentisini kontrol ederiz.'),
        ('Üniversiteye geçiş mümkün mü?', 'Mümkün olabilir; hedef programa, dil yeterliliğine ve akademik geçmişe göre ayrı başvuru gerekir. Malta planı üniversite hedefiyle kuruluyorsa pathway ihtimali baştan konuşulmalı.'),
        ('Yaz aylarında konaklama nasıl?', 'Turizm yoğunluğu nedeniyle konaklama maliyeti ve oda bulma rekabeti artabilir. Erken rezervasyon, alternatif bölge ve esnek başlangıç tarihi avantaj sağlayabilir.'),
    ])
    main += related('Malta’yı başka yollarla da düşün', 'Work & Study sayfalarının geri kalanı ve Malta’nın diğer programları.', [
        ('briefcase', 'Work & Study', 'Modeller, riskler ve kontrol listesi.', P + 'work-study/overview/'),
        ('languages', 'Malta dil okulu', 'Bölge, program ve konaklama rehberi.', P + 'dil-okullari/malta/'),
        ('sun', 'Malta yaz okulu', 'Yaş grubuna göre yaz programı.', P + 'yaz-okulu/malta/'),
        ('plane', 'Work & Travel', 'Farkı anlamak için sezonluk program.', P + 'work-travel/overview/'),
    ])
    main += lead_section('Malta için planını yazalım', 'Süreni, bütçeni ve İngilizce seviyeni birlikte değerlendirelim.')
    return dict(path='work-study/malta/', title='Malta Work & Study', nav='diger', stories=keys,
                desc='Malta’da Work & Study: dil eğitimi, yaşam maliyeti ve AB içi hareketlilik notları. Campus Global, Hikâye yönü.',
                cfg={'program': 'workandstudy', 'country': 'Malta'}, main=main)
