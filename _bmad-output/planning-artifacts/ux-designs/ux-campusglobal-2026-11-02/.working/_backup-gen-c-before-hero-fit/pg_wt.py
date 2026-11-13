from lib import *

P = PFX


def page_wt_overview():
    keys = ['us_wt', 'us_wt2', 'veli']
    main = crumbs([('Work & Travel', None)])
    main += hero(
        'Work & Travel tatile benzer, ama bir programdır.',
        'Sponsor, iş, vize ve bütçe birlikte planlanınca yaz gerçekten yaz olur. Önce yazı yaşayanların hikâyelerine bak, sonra hattını seçelim.',
        keys, 'Work & Travel’a gidenlerin hikâyeleri',
        [trust_item('plane', 'ABD J-1 hattı ve diğer seçenekler, farkıyla anlatılır'), TRUST_ICEF],
        pill='Work & Travel · Genel bakış')
    main += section(
        head_with_id('facts-title', 'Work & Travel kısaca', 'Kültürel değişim amacıyla, çoğu zaman sezonluk iş deneyimi planlayan bir ürün grubu.') +
        '\n      <div class="mt-8">' + facts([
            ('J-1', 'Türkiye’den en sık anlatılan hat: ABD Summer Work Travel'),
            ('4', 'yaygın iş alanı: hospitality, eğlence parkları, perakende, yiyecek-içecek'),
            ('7', 'başlık birlikte planlanır: uygunluk, sponsor, işveren, konaklama, bütçe tamponu, vize randevusu, dönüş'),
            (ph('program ücreti'), 'pakete nelerin dahil olduğu sözleşmede yazılı'),
        ]) + '</div>', labelledby='facts-title')
    main += chooser_section(
        'wtch', 'Hangi hattı düşünüyorsun?',
        'Aynı adı taşıyan programlar her ülkede aynı vize, aynı iş modeli ya da aynı süre anlamına gelmez. Birine dokun.',
        'Neyi planlıyorsun?',
        [
            ('flag', 'ABD J-1 Summer Work Travel', 'Sponsorlu, sezonluk iş ve kültürel değişim',
             detail('Program süresi, DS-2019 üzerindeki tarihler, sponsor kuralları ve işveren bildirimleri çalışma ve seyahat esnekliğini belirler.',
                    None, (P + 'work-travel/sartlar/', 'Şartlara bak'))),
            ('globe', 'Güney yarı küre seçenekleri', 'Farklı izin ve başvuru mantığı',
             detail('Güney yarı küre seçenekleri farklı izin ve başvuru mantığıyla değerlendirilir; ABD hattıyla aynı kabul edilmez.')),
            ('graduation-cap', 'Aslında Work & Study ya da turistik vize', 'Farkı anlamak istiyorum',
             detail('Work & Study eğitim statüsü ve ders devamı üzerinden ilerler. Turistik ya da ziyaretçi statüde çalışmak ise genellikle yasaktır ve ciddi statü riski oluşturur.',
                    None, (P + 'work-study/overview/', 'Work & Study sayfasına bak'))),
        ])
    main += section(
        head_with_id('spec-title', 'Programın kapsamı', 'Canlı sitedeki genel çerçeveden derlediğimiz, sözleşmeyi okurken bakacağın başlıklar.', hl=True) +
        topics([
            ('clipboard-check', 'Süreç adımları', 'Sponsor onayı, iş ya da iş bankası modeli, SEVIS kaydı, DS-2019 formu, konsolosluk ve vize adımları, oryantasyon, konaklama ve sigorta birlikte yönetilir.'),
            ('file-text', 'Pakete ne dahil?', 'Hangi kalemlerin paket ücretine dahil olduğu her zaman aynı değil. Sözleşmedeki “dahil”, “opsiyonel”, “iade edilebilir” ve “aday sorumluluğu” alanlarını ayrı ayrı okuruz.'),
            ('users', 'Kültürel değişim yönü', 'Sezonluk iş yalnızca gelir değil: müşteri iletişimi, vardiya disiplini ve günlük İngilizce pratiği. Haftalık saat, bahşiş ve konaklama lokasyona göre çok değişebilir.'),
            ('store', 'İş seçimi', 'Sponsorun onaylamadığı ya da riskli görülen roller program dışı kalabilir. İlanı yalnızca maaşa ya da şehre göre değil; konaklama, ulaşım, vardiya ve sponsor onayına göre değerlendiririz.'),
            ('scale', 'Statüyü korumak', 'Sponsor raporlaması, adres bildirimi, iş yeri kuralları, sigorta ve dönüş yükümlülükleri vardır. Program süresince statüyü korumak iş deneyimi kadar kritik.'),
            ('calendar-days', 'Dönüş ve seyahat penceresi', 'Program bitişi ve seyahat penceresi sponsor belgeleri ve vize statüsüyle sınırlı. Dönüş ve kapanış takvimi baştan planlanır.'),
        ]), soft=True, labelledby='spec-title')
    main += chat_section(
        'Work & Travel nasıl ilerliyor?',
        'Beş adım var ve her birinde ne olacağını baştan bilirsin.',
        [
            ('Uygunluk', 'Bana uygun bir program mu?',
             'Önce uygunluk ve hedefi netleştiririz: öğrencilik durumun, takvimin ve beklentin. Sonra sponsor ve iş modeline geçeriz.',
             'Çocuğumuz için bu program güvenli mi?',
             'Sponsorun kuralları, işveren beklentisi, konaklama, sigorta ve dönüş yükümlülüklerini yazılı gösteririz. Tatil değil, bir program olduğunu baştan söyleriz.'),
            ('Sponsor ve iş', 'İş garantisi var mı?',
             'Hayır. İş seçimi sponsorun sunduğu modele, İngilizce seviyene, mülakat performansına, sezon ihtiyacına ve işveren onayına göre ilerler.',
             'İşyerini nasıl seçeceğiz?',
             'Konaklama, ulaşım, vardiya ve sponsor onayını birlikte okuruz; yalnızca maaş ya da şehre göre karar vermeyiz.'),
            ('Belgeler', 'Hangi belgeler lazım?',
             'Öğrenci belgesi, transkript, pasaport, biyometrik fotoğraf, sponsor formları ve varsa iş teklifi. DS-2019 ve SEVIS aşamasında bilgilerin tutarlı olması gerekir.',
             'Evrakta bizim yapacağımız bir şey var mı?',
             'Mali durum ve Türkiye ile bağlar konsoloslukta sorgulanabilir. Gerekli mali belgeleri baştan söyleriz.'),
            ('Vize', 'Vize randevusunu ne zaman almalıyım?',
             'Takvimi başlangıçta birlikte çıkarırız; geç randevu ve pahalı uçuş baskısı yaşamamak için bütçeyi ve randevuyu birlikte planlarız. Karar resmi kurumlarındır.',
             'Vize garanti mi?',
             'Hayır. Nihai vize kararı, sponsor onayı ve resmi değerlendirmeler yetkili kurumlara aittir.'),
            ('Varış ve dönüş', 'Orada ne olacak, sonra ne yapacağım?',
             'Varış öncesi oryantasyon, konaklama ve sigorta hazır olur. Program bitişi ve seyahat penceresi sponsor belgeleriyle sınırlıdır; dönüş takvimini baştan yazarız.',
             'Programdan sonra ABD’de kalabilir mi?',
             'Hayır, program bitişi ve seyahat penceresi statüyle sınırlı. İzinsiz kalış ciddi risk doğurur, bu yüzden dönüş baştan planlanır.'),
        ])
    main += section(
        head_with_id('cost-title', 'Paketi okumak', 'Hangi kalemin pakete dahil olduğu her zaman aynı değil. Rakamları teklifle birlikte yazılı veriyoruz.') +
        '\n      <div class="mt-8 max-w-[52rem]">' + costs('Work & Travel kalemleri', [
            ('Program ücreti', 'Sponsor ve pakete göre', ph('program ücreti')),
            ('Sponsor, SEVIS, vize', 'Resmi ve sponsor ücretleri', ph('tutarlar')),
            ('Uçuş ve ilk dönem giderleri', 'Randevu ve sezona göre', ph('uçuş aralığı')),
            ('Konaklama ve ulaşım', 'İş lokasyonuna göre', ph('aylık tutar')),
            ('Bütçe tamponu', 'İlk maaşa kadar', ph('önerilen tutar')),
        ], foot='“Dahil”, “opsiyonel”, “iade edilebilir” ve “aday sorumluluğu” alanlarını ayrı ayrı okuyoruz.') + '</div>',
        labelledby='cost-title')
    main += faq_section('Aklına takılanlar', 'Canlı sitedeki sık sorulanlardan, kendi cümlelerimizle.', [
        ('Work & Travel her ülkede aynı mı?', 'Hayır. Ülkeye, sponsor yapısına, vize sınıfına, işveren modeline ve sezon takvimine göre farklı kurallar uygulanır. Türkiye’de en sık anlatılan rota ABD J-1 Summer Work Travel; güney yarı küre seçenekleri farklı mantıkla değerlendirilir.'),
        ('İş garantisi var mı?', 'Hayır; resmi süreç tek başına iş garantisi anlamına gelmez. İş seçimi sponsorun modeline, İngilizce seviyene, mülakat performansına ve işveren onayına göre ilerler. Sözleşmede neyin dahil olduğunu yazılı okuruz.'),
        ('Danışmanlıkta neler ele alınır?', 'Belge listesi, başvuru takvimi, bütçe kalemleri, sponsor ya da kurum seçimi ve işveren beklentileri. Nihai vize kararı, sponsor onayı ve resmi değerlendirmeler yetkili kurumlara aittir.'),
        ('Work & Travel ile Work & Study aynı mı?', 'Hayır. Work & Study eğitim statüsü ve ders devamı üzerinden ilerler; Work & Travel çoğu zaman sezonluk iş ve kültürel değişim mantığıyla planlanır. Vize, süre, iş türü ve bütçe beklentisi ayrı değerlendirilir.'),
        ('Programdan sonra ABD’de kalabilir miyim?', 'Program bitişi ve seyahat penceresi sponsor belgeleri ve vize statüsüyle sınırlı. Statü dışı çalışma ya da izinsiz kalış ciddi risk doğurabilir; dönüş ve kapanış takvimi baştan planlanır.'),
    ])
    main += related('Buradan nereye?', 'Şartlar ve komşu programlar.', [
        ('list-checks', 'Work & Travel şartları', 'Yaş, öğrencilik durumu, dil ve tipik evrak beklentisi.', P + 'work-travel/sartlar/'),
        ('briefcase', 'Work & Study', 'Eğitimle birlikte çalışma modelleri.', P + 'work-study/overview/'),
        ('sun', 'Yaz okulu', 'Yazı dil öğrenerek geçirmek için.', P + 'yaz-okulu/ingiltere/'),
        ('calendar-days', 'Başvuru takvimi', 'Tipik tarih çizelgesi.', P + 'work-travel/takvim/'),
    ])
    main += lead_section()
    return dict(path='work-travel/overview/', title='Work & Travel nedir?', nav='workandtravel', stories=keys,
                desc='Work & Travel: kültürel değişim, sezonluk iş ve tipik ABD rotası özeti. Campus Global, Hikâye yönü.',
                cfg={'program': 'workandtravel'}, main=main)


def page_wt_sartlar():
    keys = ['us_wt', 'veli']
    main = crumbs([('Work & Travel', P + 'work-travel/overview/'), ('Şartlar', None)])
    main += hero(
        'Work & Travel’a uygun muyum? Şartları tek tek okuyalım.',
        'Yaş, öğrencilik durumu, İngilizce ve evrak sponsora göre değişir. Önce kendi durumunu gör, sonra eksikleri takvime yazalım.',
        keys, 'Work & Travel’a gidenlerin hikâyeleri',
        [trust_item('list-checks', 'Sponsorun güncel şartnamesi esas alınır'), TRUST_ICEF],
        pill='Work & Travel · Şartlar')
    main += section(
        head_with_id('facts-title', 'Şartlar, kısaca', 'Bu sayfa hukuki ya da resmi vize tavsiyesi değildir; kontrol listesi niteliğindedir.') +
        '\n      <div class="mt-8">' + facts([
            ('5', 'kontrol başlığı: kimlik ve öğrencilik, dil ve mülakat, evrak ve mali ispat, sağlık, davranış'),
            ('1', 'asıl kaynak: başvurulacak sponsorun güncel şartnamesi'),
            ('DS-2019', 'isim, doğum tarihi, okul adı ve pasaport numarası belgelerde tutarlı olmalı'),
            (ph('yaş üst sınırı'), 'sponsora göre değişir'),
        ]) + '</div>', labelledby='facts-title')
    main += chooser_section(
        'sartch', 'Durumun hangisine yakın?',
        'Aynı “öğrenciyim” cümlesi her sponsor için yeterli olmayabilir. Birine dokun.',
        'Öğrencilik durumun ne?',
        [
            ('graduation-cap', 'Aktif öğrenciyim', 'Üniversite ya da dengi bir programdayım',
             detail('Tipik beklenti, aktif öğrencilik. Yine de kayıt türü, ders devamı, transkript ve akademik takvim de istenebilir.')),
            ('award', 'Yeni mezunum', 'Mezuniyetim yakın zamanda',
             detail('Bazı programlar sınırlı mezuniyet sonrası başvuru penceresi sunar, bazıları yalnızca aktif öğrenci kabul eder. Mezuniyet tarihi, transkript ve sponsorun sezon kuralı birlikte değerlendirilir.')),
            ('refresh-cw', 'Durumum farklı', 'Hazırlık, açık öğretim, yatay geçiş ya da dondurulmuş kayıt',
             detail('Bu durumlar ayrı değerlendirilir. Önce genel broşüre değil, başvurulacak sponsorun güncel şartnamesine bakmak gerekir.')),
        ])
    main += section(
        head_with_id('spec-title', 'Neler kontrol edilir?', 'Canlı sitedeki şartlar sayfasından derlediğimiz başlıklar.', hl=True) +
        topics([
            ('user-check', 'Kimlik ve öğrencilik', 'Yaş üst sınırı ve aktif öğrencilik tanımı sponsora göre farklılaşabilir. “Öğrenciyim” demek tek başına yeterli olmayabilir.'),
            ('message-circle', 'Dil ve mülakat', 'Her sponsor resmi sınav istemeyebilir, ama işveren ve sponsor görüşmesinde temel düzeyde kendini ifade etmen beklenir.',
             ['İş güvenliği talimatlarını ve vardiya değişikliklerini anlamak kritik', 'Düşük seviyede arka plan operasyon rolleri daha uygun olabilir']),
            ('file-text', 'Evrak ve mali ispat', 'Öğrenci belgesi, transkript, pasaport, biyometrik fotoğraf, sponsor formları ve varsa iş teklifi temel set. Konsoloslukta mali durum ve Türkiye ile bağlar da sorgulanabilir.'),
            ('folder-check', 'Evrak düzeni', 'İsim yazımı, doğum tarihi, okul adı ve pasaport numarası birbiriyle uyumlu olmalı. Evrakı tek PDF klasöründe ve fiziksel kopya olarak düzenlemek süreci hızlandırır.'),
            ('heart-pulse', 'Sağlık ve davranış', 'Seyahat sigortası, sağlık beyanı ve iş güvenliği eğitimleri programa göre değişebilir. Ayakta çalışma ya da uzun vardiya gibi fiziksel beklentiler olabilir.'),
            ('scale', 'Önceki vize retleri', 'Önceki ret, disiplin kaydı ya da adli süreç varsa gizlenmez, doğru şekilde ele alınır. Biz karar merciinin yerine geçmeyiz.'),
        ]), soft=True, labelledby='spec-title')
    main += chat_section(
        'Şartlar adım adım',
        'Dört adımda uygunluğunu birlikte kontrol edelim.',
        [
            ('Uygunluk', 'Ben Work & Travel’a başvurabilir miyim?',
             'Yaş, aktif öğrencilik ve mezuniyet durumunu sponsorun güncel şartnamesine göre kontrol ederiz. Ön değerlendirme yapabiliriz, kabul sözü veremeyiz.',
             'Çocuğumuz uygun mu, nasıl öğreneceğiz?',
             'Öğrencilik, transkript ve takvim durumunu sponsorun kriterleriyle yan yana okuruz; sonucu yazılı paylaşırız.'),
            ('Evrak', 'Hangi belgeleri hazırlamalıyım?',
             'Pasaport, öğrenci belgesi, transkript ve mali hazırlığı erken tamamlarsın. Belgelerde isim ve tarihlerin tutarlı olmasına bakarız.',
             'Evrakta bizden neler istenecek?',
             'Mali hazırlık ve öğrenci belgelerini baştan söyleriz; tek klasörde toplanması süreci hızlandırır.'),
            ('Dil ve mülakat', 'İngilizcem düşük, olur mu?',
             'Resmi sınav her sponsorda şart değil ama temel iletişim beklenir. Hedef işi buna göre seçeriz; arka plan roller daha az iletişim yükü taşıyabilir.',
             'Mülakata nasıl hazırlanacak?',
             'İş güvenliği, vardiya ve müşteri cümleleri için pratik önerileri paylaşırız.'),
            ('Takvim', 'Eksik evrakla süreç başlar mı?',
             'Ön değerlendirme yapılabilir; ama sponsor, DS-2019 ya da vize aşaması için kritik belgeler eksikse takvim sıkışır. Eksikleri erken tamamlatırız.',
             'Süreçte bilgilendirilecek miyiz?',
             'Kritik tarihlerde hatırlatma gider; eksik evrak için uyarı alırsınız.'),
        ])
    main += section(
        head_with_id('cost-title', 'Temel evrak seti', 'Rakam değil, sıra: hangi belge hangi aşamada gerekiyor?') +
        '\n      <div class="mt-8 max-w-[52rem]">' + costs('Dosyada olması gerekenler', [
            ('Pasaport ve biyometrik fotoğraf', 'Başvuru öncesi hazır', 'Başvuru öncesinde'),
            ('Öğrenci belgesi ve transkript', 'Aktif öğrencilik ve ders devamı', 'Sponsor aşamasında'),
            ('Sponsor formları ve iş teklifi', 'Varsa iş teklifi evrakı', 'Sponsor ve DS-2019 aşamasında'),
            ('Mali durum ve dönüş planı', 'Konsolosluk aşamasında sorgulanabilir', 'Konsolosluk aşamasında'),
            ('Sigorta ve sağlık formları', 'Programa göre', 'Varış öncesinde'),
            ('Başvuru ücretleri', 'Sponsor ve resmi ücretler', ph('tutarlar')),
        ], foot='Belgelerde küçük yazım hataları DS-2019, SEVIS ve randevu adımlarında zaman kaybettirebilir.', head_icon='list-checks') + '</div>',
        labelledby='cost-title')
    main += faq_section('Şartlar hakkında sorulanlar', 'Canlı sitedeki sık sorulanlardan, kendi cümlelerimizle.', [
        ('Her sponsor aynı şartları mı ister?', 'Hayır. Yaş üst sınırı, öğrencilik tanımı, mezuniyet sonrası pencere, kabul edilen okul türleri ve İngilizce beklentisi sponsor politikasına göre değişebilir. Başvuru öncesi güncel şartnameye bakılır.'),
        ('Mezun olduktan sonra başvurabilir miyim?', 'Bazı programlar sınırlı bir mezuniyet sonrası pencere sunabilir, bazıları yalnızca aktif öğrenciyi kabul eder. Mezuniyet tarihi, transkript durumu ve sponsorun sezon kuralı birlikte değerlendirilir.'),
        ('İngilizce belgesi şart mı?', 'Her zaman IELTS ya da TOEFL istenmeyebilir; ama sponsor ve işveren mülakatında temel iletişim seviyesi beklenir.'),
        ('Not ortalaması önemli mi?', 'Tek başına belirleyici olmayabilir; ama aktif öğrencilik, akademik devam ve Türkiye’ye dönüş bağları dosya bütünlüğü için önemli. Zayıf bir geçmiş varsa gerekçe ve güncel durum açık anlatılmalı.'),
        ('Evrak eksikse süreç başlar mı?', 'Ön değerlendirme yapılabilir. Ama sponsor, DS-2019 ya da vize için kritik belgeler eksikse takvim sıkışır; pasaport, öğrenci belgesi, transkript ve mali hazırlık erken tamamlanmalı.'),
    ])
    main += related('Buradan nereye?', 'Genel bakış ve komşu programlar.', [
        ('plane', 'Work & Travel nedir?', 'Program çerçevesi, ABD J-1 hattı ve planlama ilkeleri.', P + 'work-travel/overview/'),
        ('briefcase', 'Work & Study', 'Eğitim statüsüyle çalışma modelleri.', P + 'work-study/overview/'),
        ('id-card', 'J-1 vizesi özeti', 'DS-2019, SEVIS ve vize adımları.', P + 'work-travel/j1-vize/'),
        ('map-pin', 'Ofislerimiz', 'Yüz yüze konuşmak için 6 şehir.', P + 'iletisim/'),
    ])
    main += lead_section('Uygunluğunu birlikte kontrol edelim', 'Öğrencilik durumun, takvimin ve evrakınla başlıyoruz. Gönderdiğinde danışmanın hafta içi aynı gün seni arar.')
    return dict(path='work-travel/sartlar/', title='Work & Travel şartları', nav='workandtravel', stories=keys,
                desc='Work & Travel şartları: yaş, öğrencilik durumu, İngilizce ve tipik evrak beklentisi. Campus Global, Hikâye yönü.',
                cfg={'program': 'workandtravel', 'country': 'Amerika'}, main=main)
