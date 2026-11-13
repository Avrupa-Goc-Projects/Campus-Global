from lib import *

P = PFX

OFFICES = [
    ('İstanbul', 'Merkez', None),
    ('Ankara', 'Çankaya', 'Barbaros, Tunalı Hilmi Cad. No:81, Yavuz İş Merkezi 5. Kat D:9, 06660 Çankaya/Ankara'),
    ('İzmir', 'Alsancak', None),
    ('Bursa', 'Nilüfer', None),
    ('Antalya', 'Konyaaltı', None),
    ('Adana', 'Seyhan', None),
]


def office_card(city, district, addr):
    addr_html = addr if addr else ph('%s ofisi adresi' % city)
    return ('<li class="office"><h3 class="h3">%s</h3><p class="text-sm font-semibold text-teal-800">%s</p>'
            '<dl><div><dt>Adres</dt><dd>%s<span>%s</span></dd></div>'
            '<div><dt>Telefon</dt><dd>%s<a href="tel:+902129092034">0212 909 20 34</a></dd></div>'
            '<div><dt>Saat</dt><dd>%s<span>Hafta içi 09:00-18:30</span></dd></div></dl></li>'
            % (city, district, ic('map-pin'), addr_html, ic('phone'), ic('clock')))


def page_iletisim():
    keys = ['mt_dil', 'de_lisans', 'gb_yl', 'veli']
    main = crumbs([('İletişim', None)])
    main += hero(
        'Gel, ara ya da yaz: hangisi sana yakınsa.',
        '6 şehirde ofisimiz var, istersen online görüşürüz. İlk görüşme ücretsiz. Seni kimin arayacağını ve ilk konuşmada neleri yazacağımızı baştan söylüyoruz.',
        keys, 'Önce bizimle gidenleri dinle',
        [trust_item('phone', '0212 909 20 34, hafta içi 09:00-18:30'), TRUST_ICEF],
        pill='İletişim',
        micro='Hafta içi aynı gün dönüyoruz.')
    main += section(
        head_with_id('facts-title', 'Bize ulaşmanın dört yolu') +
        '\n      <div class="mt-8">' + facts([
            ('6', 'şehirde ofis: İstanbul, Ankara, İzmir, Bursa, Antalya, Adana'),
            ('0212 909 20 34', 'telefon, hafta içi 09:00-18:30'),
            ('E-posta', 'info@campusglobal.com.tr'),
            ('Online', 'istersen ofise gelmeden görüşme'),
        ]) + '</div>', labelledby='facts-title')
    main += chooser_section(
        'iletch', 'Seni nasıl arayalım?',
        'Birine dokun; ne olacağını kısaca anlatalım. Formu sağdan da doldurabilirsin.',
        'Hangisi sana yakın?',
        [
            ('phone', 'Beni arayın', 'Telefon numaramı bırakayım',
             detail('Formu doldurursan danışmanın hafta içi aynı gün seni arar. Hedefini ve takvimini kısaca konuşursunuz.')),
            ('message-circle', 'WhatsApp’tan yazayım', 'Konuya göre doğru danışmana',
             detail('Dil ve yaz okulu, üniversite ve yüksek lisans ve veli soruları için ayrı hatlar planlıyoruz: ' + ph('WhatsApp hatları') + '.')),
            ('map-pin', 'Ofise geleyim', '6 şehirden birinde yüz yüze',
             detail('Aşağıdaki listeden şehrini seç. İlk görüşmeye ailenle birlikte gelebilirsin.',
                    None, ('#ofisler', 'Ofislere git'))),
            ('video', 'Online görüşelim', 'Ofise gelmeden',
             detail('İlk görüşmeyi online de yapabiliriz. Randevu gününü arama sırasında seçersin.')),
        ])
    main += section(
        head_with_id('ofis-title', 'Ofislerimiz', 'Şu an doğrulanmış adres yalnızca Ankara için var; diğer ofislerin adresi eklenecek.', hl=True) +
        '\n      <ul class="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">' + ''.join(office_card(*o) for o in OFFICES) + '</ul>',
        id_='ofisler', soft=True, labelledby='ofis-title')
    main += faq_section('Aklına takılanlar', 'İlk görüşmeden önce sık sorulanlar.', [
        ('İlk görüşmede neler konuşuyoruz?', 'Bütçeni, dil seviyeni, hedef ülkeni ve takvimini birlikte yazıyoruz. Ofiste ya da online, ücretsiz.'),
        ('Ofise ailemle birlikte gelebilir miyim?', 'Elbette. Hatta öneriyoruz: veli soruları ayrıca cevaplanıyor ve karar notları paylaşılıyor.'),
        ('Hangi ofise gitmeliyim?', 'Sana en yakın olana. İstanbul, Ankara, İzmir, Bursa, Antalya ve Adana’da ekibimiz var; hepsi aynı notları görür, aynı cevabı verir.'),
        ('Ne kadar sürede dönüyorsunuz?', 'Hafta içi aynı gün. Hafta içi 09:00-18:30 arası ulaşabilirsin.'),
    ])
    main += related('Görüşmeden önce göz at', 'Program sayfalarında bir ön fikir edin.', [
        ('languages', 'Dil okulları', 'Ülke ve kurs türlerine genel bakış.', P + 'dil-okullari/hub/'),
        ('graduation-cap', 'Üniversite', 'Ülke ülke giriş rehberi.', P + 'universite/hub/'),
        ('book-open', 'Yüksek lisans', 'Master, MBA ve graduate programları.', P + 'yuksek-lisans/hub/'),
        ('sun', 'Yaz okulu', 'Yaş grubuna göre yaz programları.', P + 'yaz-okulu/ingiltere/'),
    ])
    main += lead_section('Planını birlikte yazalım', 'Dört kısa soru. Gönderdiğinde danışmanın hafta içi aynı gün seni arar.')
    return dict(path='iletisim/', title='İletişim ve ofisler', nav=None, stories=keys,
                desc='Campus Global iletişim: 6 şehirde ofis, telefon, e-posta ve ücretsiz ön görüşme. Yön C: Hikâye.',
                cfg={}, main=main)
