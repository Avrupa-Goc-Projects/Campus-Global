from lib import *

P = PFX


def page_sertifika_hub():
    keys = ['ser_ca', 'ser_gb', 'veli']
    main = crumbs([('Diploma ve sertifika', None)])
    main += hero(
        'Kısa program, net süre, kariyerine hızlı dönüş.',
        'Meslek sertifikası, college modülü ya da lisansa köprü: süreyi, giriş koşulunu ve vize tipini birlikte netleştiriyoruz. Önce bu yolu seçenlerin hikâyelerine bak.',
        keys, 'Sertifika için gidenlerin hikâyeleri',
        [trust_item('award', 'Dil ile birlikte ya da saf teknik modül'), TRUST_ICEF],
        pill='Diploma ve sertifika')
    main += section(
        head_with_id('facts-title', 'Sertifika yolu kısaca', 'Detayı ülke sayfalarında, özeti burada.') +
        '\n      <div class="mt-8">' + facts([
            ('6', 'ülke: Avustralya, Amerika, İngiltere, İrlanda, İtalya, Kanada'),
            ('3', 'program tipi: kısa meslek sertifikası, college modülü, lisansa köprü pathway'),
            ('4', 'adım: görüşme, teklif, başvuru, gidiş'),
            ('1', 'kanal: kurumla yazışma ve evrak tek hatta'),
        ]) + '</div>', labelledby='facts-title')
    main += chooser_section(
        'serch', 'Hangi profildesin?',
        'Birine dokun; hangi süre ve yoğunluğun uygun olabileceğini kısaca anlatalım.',
        'Sertifika programını neden düşünüyorsun?',
        [
            ('refresh-cw', 'Kariyerime ara verdim', 'Hızlıca iş piyasasına dönmek istiyorum',
             detail('Kariyer arası verenler için süre ve yoğunluk seçimi önemlidir. Haftalık ders yükünü karşılaştırır, dil seviyen yetersizse dil okulu ile sertifikayı zincirleriz.')),
            ('graduation-cap', 'Yeni mezunum', 'Diplomama uygulamalı bir modül eklemek istiyorum',
             detail('Önceki diploman ve iş deneyimin hangi modüllere uygun olduğunu belirler. Kısa program mı, lisansa köprü pathway mi, birlikte tartarız.')),
            ('shuffle', 'Alan değiştiriyorum', 'Yeni bir mesleğe geçmek istiyorum',
             detail('Meslek değiştiren profiller için sektör odaklı modüller ve staj ya da proje bileşenleri incelenir.')),
        ])
    main += section(
        head_with_id('dest-title', 'Nereye gitmek istersin?', 'Ülke sayfasında program tipini, giriş koşulunu ve vize çerçevesini anlatıyoruz.') +
        country_tiles([
            ('au', 'Avustralya', 'Sertifika', P + 'sertifika/avustralya/'),
            ('us', 'Amerika', 'Sertifika', P + 'sertifika/amerika/'),
            ('gb', 'İngiltere', 'Sertifika', P + 'sertifika/ingiltere/'),
            ('ie', 'İrlanda', 'Sertifika', P + 'sertifika/irlanda/'),
            ('it', 'İtalya', 'Sertifika', P + 'sertifika/italya/'),
            ('ca', 'Kanada', 'Sertifika, college, co-op', P + 'sertifika/kanada/'),
        ]), id_='ulkeler', soft=True, labelledby='dest-title')
    main += chat_section(
        'Sertifika nasıl ilerliyor?',
        'Dört adım var ve her birinde ne olacağını baştan bilirsin.',
        [
            ('Görüşme', 'Hangi programa uygun olduğumu nasıl bileceğim?',
             'Hedef sektörünü, süreni, bütçeni ve mevcut dil seviyeni konuşuruz. Önceki diploman ya da iş deneyimin özetlenir; ülke ve program tipini ön seçeriz.',
             'Çocuğumuz için kısa program mantıklı mı?',
             'Hedefi, süreyi ve maliyeti birlikte yazarız. Lisansa köprü bir pathway mi yoksa kısa meslek sertifikası mı, nedenleriyle gösteririz.'),
            ('Teklif', 'Toplam ne kadar tutacak?',
             'Okul ve tarih alternatiflerini, modül ücretini, konaklamayı ve yan kalemleri yazılı özetleriz. Gerekirse dil okulu ön okuma seçeneğini de ekleriz.',
             'İptal koşulları nedir?',
             'İptal ve depozito koşulları teklifle birlikte yazılı gelir.'),
            ('Başvuru', 'Evrak ve vize nasıl yürüyor?',
             'Kabul için evrak seti ve gerekiyorsa vize dosyası paralel hazırlanır. Pasaport ve finans kanıtı için checklist alırsın; kurumla yazışma tek kanalda.',
             'Mali belgeler ne zaman gerekiyor?',
             'Kabul mektubu ile birlikte finans kanıtı hazırlanır; gerekenleri baştan söyleriz.'),
            ('Gidiş', 'Varınca ne olacak?',
             'Kabul sonrası konaklama, uçuş ve yerel kayıt adımlarını tamamlarız. Varış ve okul kaydı hatırlatmaları ile acil iletişim bilgileri sende olur.',
             'Orada nasıl haber alacağız?',
             'Acil iletişim bilgileri ve okul kaydı hatırlatmaları sizinle de paylaşılır.'),
        ])
    main += section(
        head_with_id('cost-title', 'Sertifika bütçesi', 'Program tipine ve ülkeye göre değişir. Rakamları teklifle birlikte, kalem kalem ve yazılı veriyoruz.') +
        '\n      <div class="mt-8 max-w-[52rem]">' + costs('Sertifika teklifinde göreceğin kalemler', [
            ('Modül ya da program ücreti', 'Program tipi ve süreye göre', ph('program ücreti aralığı')),
            ('Konaklama', 'Okula ya da şehre göre', ph('aylık konaklama aralığı')),
            ('Dil okulu ön okuma', 'Gerekirse, opsiyonel', ph('haftalık ücret aralığı')),
            ('Sigorta, vize, uçuş', 'Ülkeye göre', ph('tutarlar')),
        ], foot='İptal ve depozito koşulları teklifle birlikte yazılı gelir.') + '</div>',
        labelledby='cost-title')
    main += faq_section('Aklına takılanlar', 'Sertifika için ortak sorular.', [
        ('Sertifika ile diploma programı arasındaki fark ne?', 'Sertifikalar genellikle daha kısa ve belirli bir beceriye odaklanır. Diplomalar daha uzun ve kapsamlıdır. Programın seviyesi ve çıktısı birlikte incelenir.'),
        ('Dil seviyem yetmezse ne olur?', 'Gerekirse dil okulu ile sertifikayı zincirleriz. Önce dil, sonra teknik modül, aynı takvimde planlanır.'),
        ('Mezuniyet sonrası çalışma imkânı var mı?', 'Ülkeye göre öğrenci, mesleki ya da ziyaretçi çerçeveleri farklıdır. İmkânları ülke bazında özetleriz; garanti vermeyiz, resmi kaynaklardan teyit ederiz.'),
        ('Kimler katılabilir?', 'Kariyer arası verenler, yeni mezunlar ve meslek değiştirenler için uygun profiller var. Bazı modüller önceki iş deneyimi ya da lisans parçası gerektirir; bunları baştan kontrol ederiz.'),
    ])
    main += related('Buradan nereye?', 'Ülke sayfası ve komşu programlar.', [
        ('map-pin', 'Kanada sertifika', 'College, co-op, PGWP ve kariyer planı.', P + 'sertifika/kanada/'),
        ('languages', 'Dil okulları', 'Sertifika öncesi dil seviyeni yükselt.', P + 'dil-okullari/hub/'),
        ('briefcase', 'Work & Study', 'Eğitimle birlikte çalışma modelleri.', P + 'work-study/overview/'),
        ('graduation-cap', 'Üniversite', 'Lisansa köprü düşünüyorsan ülke rehberleri.', P + 'universite/hub/'),
    ])
    main += lead_section()
    return dict(path='sertifika/hub/', title='Yurtdışında sertifika programları', nav='diger', stories=keys,
                desc='Yurtdışında mesleki sertifika ve kısa programlar: süre, giriş koşulu ve vize tipi birlikte. Campus Global, Hikâye yönü.',
                cfg={'program': 'diploma'}, main=main)


def page_sertifika_kanada():
    keys = ['ser_ca', 'veli']
    main = crumbs([('Diploma ve sertifika', P + 'sertifika/hub/'), ('Kanada', None)])
    main += hero(
        'Kanada’da kısa program, uzun vadeli bir plan.',
        'College sertifikası, co-op ve PGWP beklentisi programa göre değişir. Önce hedefini, sonra programı seçelim; gidenlerin hikâyeleri yol gösterir.',
        keys, 'Kanada için gidenlerin hikâyeleri',
        [trust_item('briefcase', 'Co-op, uygulamalı eğitim, sektör odaklı müfredat'), TRUST_ICEF],
        pill='Sertifika · Ülke rehberi')
    main += section(
        head_with_id('facts-title', 'Kanada sertifikası, kısaca') +
        '\n      <div class="mt-8">' + facts([
            ('4', 'program adı: certificate, diploma, advanced diploma, graduate certificate'),
            ('PGWP', 'her program için otomatik değil, resmi kriterlerle kontrol edilir'),
            ('co-op', 'staj ya da iş dönemi; iş garantisi anlamına gelmez'),
            (ph('program ücreti'), 'kuruma ve eyalete göre'),
        ]) + '</div>', labelledby='facts-title')
    main += chooser_section(
        'kach', 'Hangi program türü?',
        'Aynı adı taşıyan programlar çok farklı olabilir; ders listesine ve mezun profiline bakmak gerekir. Birine dokun.',
        'Hangi seviye sana yakın?',
        [
            ('file-badge', 'Certificate', 'Kısa, belirli bir alana odaklı',
             detail('Daha kısa ve belirli bir beceriye odaklanabilir. Aynı ada sahip programlar kurumdan kuruma çok farklı yoğunlukta olabilir.')),
            ('book-marked', 'Diploma ve advanced diploma', 'Daha uzun, daha geniş müfredat',
             detail('Daha geniş müfredat sunar; bazı durumlarda mezuniyet sonrası çalışma planı açısından daha güçlü olabilir. Seviyeyi ve çıktıyı birlikte inceleriz.')),
            ('graduation-cap', 'Graduate certificate', 'Lisans mezunları için profesyonel uzmanlaşma',
             detail('Genellikle lisans mezunlarına yönelik, profesyonel uzmanlaşma sağlayan programlardır.')),
        ])
    main += section(
        head_with_id('spec-title', 'Kanada’ya özel notlar', 'Canlı sitedeki ülke rehberinden derlediğimiz, karar vermene yarayacak başlıklar.', hl=True) +
        topics([
            ('layers', 'College sistemi', 'Uygulamalı eğitim, sektör odaklı müfredat ve bazı programlarda co-op. Business, IT, hospitality, healthcare support, early childhood, project management, supply chain ve digital marketing alanlarında seçenek var.'),
            ('badge-check', 'PGWP beklentisi', 'PGWP her program için otomatik değil. Kurumun statüsü, program süresi ve seviyesi, tam zamanlı statü ve güncel IRCC kriterleriyle birlikte değerlendirilir.',
             ['Sadece okul broşürüne değil, resmi uygunluk kriterlerine bak']),
            ('briefcase', 'Co-op', 'Programa entegre staj ya da iş deneyimi dönemi. Bazı kurumlar yerleştirme desteği sunar, bazıları öğrenciden aktif başvuru bekler.',
             ['Detay program sözleşmesinde ve kariyer merkezi bilgilerinde netleşir']),
            ('map', 'Eyalet ve şehir', 'Ontario, British Columbia, Alberta, Manitoba ya da Atlantic Canada sektör yapısı, yaşam gideri ve iklim açısından farklı. Büyük şehirler network sunar ama pahalı olabilir.'),
            ('languages', 'Dil ve kabul', 'IELTS, TOEFL, PTE, Duolingo ya da okul içi test kabul edilebilir. Dil seviyesi yetmezse Kanada dil okulu ya da pathway düşünülebilir.'),
            ('wallet', 'Bütçe', 'Eğitim ücretinin yanında konaklama, sağlık sigortası, ulaşım, materyal, kışlık kıyafet, vize masrafları ve iş arama dönemi hesaba katılır; ilk döneme değil tüm eğitim süresine göre.'),
        ]), soft=True, labelledby='spec-title')
    main += chat_section(
        'Kanada için adım adım',
        'Dört adımda ne olacağını, sorularınla birlikte anlatalım.',
        [
            ('Hedef', 'Kanada’da hangi programı seçmeliyim?',
             'Kısa ve uzun vadeli hedefini soruyoruz: mezuniyet sonrası çalışma planı, PGWP beklentisi ya da kalıcı göçmenlik düşüncesi varsa seçim yüzeysel yapılmaz.',
             'Çocuğumuz için hangi yol mantıklı?',
             'Hedefi, bütçeyi ve süreyi birlikte yazarız. Programın hedefle gerçekten uyumlu olup olmadığına bakarız.'),
            ('Program ve kurum', 'PGWP çıkar mı?',
             'Programın PGWP beklentisini, co-op yapısını ve kurum statüsünü ayrı ayrı kontrol ederiz. Uygunluk resmi kriterlere göre doğrulanır, garanti vermeyiz.',
             'Kurumun güvenilir olduğunu nasıl anlayacağız?',
             'Kurum statüsünü, ders listesini, haftalık yükü ve mezun profilini yazılı karşılaştırırız.'),
            ('Dil ve kabul', 'İngilizcem yetmezse?',
             'Programın dil şartına bakarız. Yeterli değilse Kanada dil okulu ya da pathway seçeneklerini değerlendiririz.',
             'Dil sınavı için hangi takvim?',
             'Dil skorunun yalnızca kabul için değil, program başarısı ve iş arama için de önemli olduğunu baştan konuşuruz.'),
            ('Vize ve varış', 'Vize ve ilk günler nasıl olacak?',
             'Kabul mektubu ve finans kanıtı ile dosya hazırlanır. Konaklama, uçuş ve yerel kayıt adımlarını tamamlarız.',
             'Bütçeyi nasıl planlayacağız?',
             'Yalnızca ilk dönem ödemesine değil, tüm eğitim süresine göre mali hazırlık yaparız.'),
        ])
    main += section(
        head_with_id('cost-title', 'Kanada bütçesi, kalem kalem', 'Mali hazırlığı yalnızca ilk dönem ödemesine göre değil, tüm eğitim süresine göre kuruyoruz.') +
        '\n      <div class="mt-8 max-w-[52rem]">' + costs('Kanada planındaki kalemler', [
            ('Program ücreti', 'Kuruma ve eyalete göre', ph('program ücreti aralığı')),
            ('Konaklama', 'Büyük şehirlerde yüksek olabilir', ph('aylık konaklama aralığı')),
            ('Sağlık sigortası ve ulaşım', 'Eyalete göre', ph('tutarlar')),
            ('Kitap, materyal, kışlık giyim', 'İlk döneme dahil edilir', ph('tutarlar')),
            ('Vize masrafları ve iş arama dönemi', 'Mezuniyet sonrası plana göre', ph('tutarlar')),
        ], foot='Co-op ve PGWP beklentisini bütçenin dayanağı yapmıyoruz.') + '</div>',
        labelledby='cost-title')
    main += faq_section('Kanada hakkında sorulanlar', 'Canlı sitedeki sık sorulanlardan, kendi cümlelerimizle.', [
        ('Kısa sertifika programı PGWP verir mi?', 'Her kısa program PGWP uygunluğu sağlamaz. Uygunluk kurumun statüsüne, program süresine ve seviyesine, eğitim formatına ve güncel kurallara bağlı. Resmi IRCC kriterlerini ayrıca kontrol ederiz.'),
        ('Co-op nedir?', 'Programın parçası olarak yapılandırılmış iş ya da staj dönemi. Her programda yok; olduğunda bile süresi, ücretli olup olmadığı ve iş bulma sorumluluğu kuruma göre değişebilir.'),
        ('Certificate ile diploma arasındaki fark ne?', 'Certificate genellikle daha kısa ve belirli bir beceriye odaklı. Diploma daha uzun, daha kapsamlı ve bazı durumlarda mezuniyet sonrası çalışma planı açısından daha güçlü olabilir.'),
        ('Hangi eyalet daha avantajlı?', 'Tek bir doğru eyalet yok. Eğitim maliyeti, yaşam gideri, sektör yoğunluğu, iklim, ulaşım, co-op imkânı ve uzun vadeli hedefler seçimi etkiler.'),
        ('Dil şartı nedir?', 'Kuruma ve programa göre IELTS, TOEFL, PTE, Duolingo ya da okul içi değerlendirme istenebilir. Skor yalnızca kabul için değil, program başarısı ve iş arama için de önemli.'),
    ])
    main += related('Kanada’yı başka açılardan da bak', 'Sertifika sayfalarının geri kalanı ve komşu programlar.', [
        ('award', 'Diploma ve sertifika', 'Tüm ülkeler ve program tipleri.', P + 'sertifika/hub/'),
        ('languages', 'Kanada dil okulu', 'Dil seviyesi yetmiyorsa önce dil.', P + 'dil-okullari/kanada/'),
        ('briefcase', 'Kanada Work & Study', 'Eğitimle birlikte çalışma çerçevesi.', P + 'work-study/kanada/'),
        ('graduation-cap', 'Kanada’da üniversite', 'Lisans ve graduate seçenekleri.', P + 'universite/kanada-uni/'),
    ])
    main += lead_section('Kanada için planını yazalım', 'Hedefini, eğitim geçmişini, bütçeni ve dil seviyeni birlikte değerlendirelim.')
    return dict(path='sertifika/kanada/', title='Kanada’da sertifika ve college', nav='diger', stories=keys,
                desc='Kanada’da sertifika ve college programları: co-op, PGWP ve kariyer planı. Campus Global, Hikâye yönü.',
                cfg={'program': 'diploma', 'country': 'Kanada'}, main=main)
