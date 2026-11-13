from lib import *

P = PFX


def page_dil_hub():
    keys = ['mt_dil', 'ie_dil', 'gb_dil', 'veli']
    main = crumbs([('Dil okulları', None)])
    main += hero(
        'Dili konuşulduğu yerde öğren.',
        'Genel, akademik ya da iş İngilizcesi fark etmez: kursu, konaklamayı ve vize adımlarını tek dosyada birleştiriyoruz. Önce dil okuluna gidenlerin hikâyelerini izle, sonra ülkeni seç.',
        keys, 'Dil okuluna gidenlerin hikâyeleri',
        [trust_item('globe', '22 ülkede dil okulu rehberi'), TRUST_ICEF],
        pill='Dil okulları')
    main += section(
        head_with_id('facts-title', 'Dil okulu dört kısa cümlede', 'Detayı ülke sayfalarında, özeti burada.') +
        '\n      <div class="mt-8">' + facts([
            ('22', 'ülke için dil okulu rehberi'),
            ('4', 'kurs hattı: genel, akademik ve sınav, iş İngilizcesi, özel programlar'),
            ('3', 'başlık birlikte planlanır: kurs, konaklama, vize'),
            ('1', 'iletişim hattı: okul yazışması, kayıt ve evrak'),
        ]) + '</div>', labelledby='facts-title')
    main += chooser_section(
        'dilch', 'Sen hangi dil yolundasın?',
        'Birini seç; ne anlama geldiğini kısaca anlatalım. Hangisinin sana uyduğunu ilk görüşmede birlikte netleştiririz.',
        'Dil okuluna ne için gitmek istiyorsun?',
        [
            ('message-circle', 'Genel İngilizce', 'Konuşmayı rahatlatmak, günlük dili oturtmak istiyorum',
             detail('Temel seviyedeysen yoğun kursla haftalık ders sayısını artırabilirsin. Seviyen iyi ama pratiğin eksikse genel kurs, ders dışı zamanı sokakta ve okulda konuşarak geçirmene yer açar. Hangisinin uygun olduğu hedefine ve süreye bağlı.',
                    'Malta, İngiltere, İrlanda, Kanada, Amerika, Avustralya ve diğerleri', (P + 'dil-okullari/malta/', 'Malta rehberine bak'))),
            ('clipboard-check', 'Akademik İngilizce ve sınav hazırlığı', 'IELTS ya da TOEFL için hazırlanacağım',
             detail('Sınav odaklı kurslarda sınav tarihini kurs bitişine kilitlemeden önce merkez kontenjanını ve vize süresini kontrol ederiz.',
                    None, (P + 'dil-okullari/ielts-kurs/', 'IELTS rehberine bak'))),
            ('briefcase', 'İş İngilizcesi', 'Kariyerim için mesleki dil lazım',
             detail('İş İngilizcesi ve 30 yaş üstü programlar için okul ve süreyi hedef sektörünle birlikte seçeriz.')),
            ('sparkles', 'Özel programlar', 'Havacılık, hukuk ya da öğretmen eğitimi',
             detail('Havacılık İngilizcesi, hukuk İngilizcesi ve öğretmen eğitimi (teacher training) gibi özel hatlar için okul listesini birlikte çıkarırız.')),
        ],
        more='Bir ülkeyi çoktan seçtiysen <a class="link" href="#ulkeler">ülke rehberlerine</a> geç.')
    main += section(
        head_with_id('dest-title', 'Nereye gitmek istersin?', 'Bir ülkeye dokun; okulları, bütçe kalemlerini ve takvimi o ülkenin sayfasında anlatıyoruz. Aşağıda canlı sitedeki 22 ülkeden ilk 12’si var.') +
        country_tiles([
            ('gb', 'İngiltere', 'Dil okulu', P + 'dil-okullari/ingiltere/'),
            ('gb-sct', 'İskoçya', 'Dil okulu', P + 'dil-okullari/iskocya/'),
            ('ie', 'İrlanda', 'Dil okulu', P + 'dil-okullari/irlanda/'),
            ('mt', 'Malta', 'Dil okulu', P + 'dil-okullari/malta/'),
            ('ca', 'Kanada', 'Dil okulu', P + 'dil-okullari/kanada/'),
            ('us', 'Amerika', 'Dil okulu', P + 'dil-okullari/amerika/'),
            ('au', 'Avustralya', 'Dil okulu', P + 'dil-okullari/avustralya/'),
            ('nz', 'Yeni Zelanda', 'Dil okulu', P + 'dil-okullari/yeni-zelanda/'),
            ('de', 'Almanya', 'Dil okulu', P + 'dil-okullari/almanya/'),
            ('nl', 'Hollanda', 'Dil okulu', P + 'dil-okullari/hollanda/'),
            ('fr', 'Fransa', 'Dil okulu', P + 'dil-okullari/fransa/'),
            ('es', 'İspanya', 'Dil okulu', P + 'dil-okullari/ispanya/'),
        ]), id_='ulkeler', soft=True, labelledby='dest-title')
    main += chat_section(
        'Dil okulu nasıl ilerliyor?',
        'Dört adım var ve her birinde ne olacağını baştan bilirsin. Bu soruları çok duyduk, cevapları burada.',
        [
            ('Görüşme', 'Hangi kursu seçeceğimi bilmiyorum.',
             'Seviyeni, süreni, bütçeni ve hedefini (sınav, iş, akademik geçiş) konuşuruz. Ülke ve kurs tipini birlikte seçeriz.',
             'Çocuğumuz için hangi kurs ve süre mantıklı?',
             'İlk görüşmeye birlikte gelin. Seviyeyi, hedefi ve bütçeyi aynı masada konuşur, karar notlarını paylaşırız.'),
            ('Teklif', 'Toplam ne kadar tutacak?',
             'Okul ve tarih alternatifleriyle kurs ve konaklama kalemlerini, ülkenin parasıyla yazılı bir özet olarak veririz. İptal ve depozito koşulları da yazılıdır.',
             'Para birimi ve ek kalemler nasıl işleyecek?',
             'Ücretler çoğunlukla ülkenin parasıyla hesaplanır. Kur ve kampanya dönemlerini yazılı karşılaştırmayla gösteririz; sonradan çıkan kalem olmaz.'),
            ('Başvuru', 'Okul kaydı ile vize aynı anda mı yürüyor?',
             'Evet, paralel ilerler. Pasaport, finans ve sağlık formları için profiline göre bir checklist alırsın; konsolosluk randevusuna hazırlanırız.',
             'Vize ve evrak tarafında bize ne düşer?',
             'Sizden istenecek mali belgeleri baştan söyleriz. Hangi evrakın ne zaman gerektiğini takvimle veririz.'),
            ('Gidiş', 'Oraya varınca ne yapacağım?',
             'Kabul ve vize sonrası konaklamayı kesinleştirir, uçuş ve varış koordinasyonunu kurarız. Transfer ve oryantasyon notları ile yerel acil hatlar sende olur.',
             'Gittikten sonra nasıl haber alacağız?',
             'Varış koordinasyonu planlıdır; okul yazışması ve evrak tek koordinatörde kalır. Dönem boyunca ulaşabileceğiniz bir hat açık.'),
        ])
    main += section(
        head_with_id('cost-title', 'Fiyatlar nasıl okunur?', 'Okul ücretleri çoğunlukla gidilen ülkenin parasıyla hesaplanır. Rakamları ilk görüşmede, kalem kalem ve yazılı veriyoruz.') +
        '\n      <div class="mt-8 max-w-[52rem]">' + costs('Bir dil okulu teklifi neleri içerir?', [
            ('Kurs ücreti', 'Hafta sayısı ve ders yoğunluğuna göre', ph('haftalık ücret aralığı')),
            ('Konaklama', 'Aile yanı, rezidans, öğrenci evi ya da paylaşımlı daire', ph('haftalık konaklama aralığı')),
            ('Kayıt ve materyal', 'Okula göre değişir', ph('kayıt ve materyal ücreti')),
            ('Sigorta, vize, uçuş', 'Ülkeye ve sezona göre', ph('tutar aralıkları')),
            ('Para birimi', 'Ücretler hangi parayla yazılır?', 'Euro, sterlin, Amerikan doları, Kanada ya da Avustralya doları: okulun ülkesine göre.'),
        ], foot='Kampanya ve paket dönemlerinde yazılı karşılaştırma yaparız; iptal ve depozito koşulları teklifle birlikte gelir.') + '</div>',
        labelledby='cost-title')
    main += faq_section('Aklına takılanlar', 'En sık sorulanları cevapladık. Burada olmayanı danışmanına sorabilirsin.', [
        ('Yoğun kurs mu genel kurs mu seçmeliyim?', 'Temel seviyedeysen yoğun kurs ders sayısını artırır. Seviyen iyiyse genel kursla ders dışı zamanı pratiğe ayırabilirsin. Kararı hedefin ve sürenle birlikte veririz.'),
        ('İki ülkeyi karşılaştırabilir miyim?', 'Elbette. Aynı hafta sayısı ve ders yoğunluğu için iki ülkeden paralel teklif alıp yazılı olarak yan yana koyuyoruz.'),
        ('Vize garanti mi?', 'Hayır. Kararı konsolosluk verir. Bizim işimiz dosyanın eksiksiz ve zamanında gitmesi, randevu ve evrak adımlarında yanında olmak.'),
        ('Çalışma izinli dil programları var mı?', 'Bazı ülkelerde çalışma izinli programlar bulunur. Hakkın pasaporta, kurs süresine ve güncel düzenlemelere göre değişir; ülke bazında bilgilendiririz, garanti vermeyiz.'),
    ])
    main += related('Buradan nereye?', 'Aynı yolun diğer sayfaları ve komşu programlar.', [
        ('map-pin', 'Malta dil okulu', 'Bölge, program türleri, konaklama ve çalışma notları.', P + 'dil-okullari/malta/'),
        ('briefcase', 'Work & Study', 'Eğitimle birlikte, ülkenin izin verdiği çerçevede çalışma modelleri.', P + 'work-study/overview/'),
        ('graduation-cap', 'Üniversite', 'Dilden sonra Avrupa’da lisans: ülke ülke giriş rehberi.', P + 'universite/hub/'),
        ('sun', 'Yaz okulu', 'Yazı dil öğrenerek geçirmek isteyen gençler için.', P + 'yaz-okulu/ingiltere/'),
    ])
    main += lead_section()
    return dict(path='dil-okullari/hub/', title='Yurtdışında dil okulu', nav='dil', stories=keys,
                desc='Yurtdışında dil okulu: ülke seç, kurs ve konaklamayı karşılaştır, vize adımlarını birlikte planlayalım. Campus Global, Hikâye yönü.',
                cfg={'program': 'dil'}, main=main)


def page_dil_malta():
    keys = ['mt_dil', 'ws_mt', 'yaz_mt', 'veli']
    main = crumbs([('Dil okulları', P + 'dil-okullari/hub/'), ('Malta', None)])
    main += hero(
        'Malta’da İngilizce, deniz kenarında.',
        'Küçük bir ada, yoğun bir dil okulu ağı ve her yerde İngilizce. Hangi bölgede kalacağını, hangi kursu seçeceğini ve nerede kalacağını birlikte netleştirelim.',
        keys, 'Malta’ya gidenlerin hikâyeleri',
        [trust_item('languages', 'İngilizce ülkede resmi dil'), TRUST_ICEF],
        pill='Dil okulları · Ülke rehberi')
    main += section(
        head_with_id('facts-title', 'Malta’da dil okulu, kısaca') +
        '\n      <div class="mt-8">' + facts([
            ('3', 'bölge seçeneği: St Julian’s ve Sliema, Valletta, Gozo'),
            ('3', 'yaygın konaklama: aile yanı, paylaşımlı daire, rezidans'),
            ('4', 'program türü: genel, yoğun, iş İngilizcesi, sınav hazırlığı'),
            (ph('haftalık ücret aralığı'), 'kurs ücreti, teklifte kalem kalem'),
        ]) + '</div>', labelledby='facts-title')
    main += chooser_section(
        'bolge', 'Adanın hangi tarafında kalmak istersin?',
        'Ada küçük ama bölgeler farklı bir tempo sunuyor. Birine dokun, ne anlama geldiğini görelim.',
        'Nasıl bir ritim istiyorsun?',
        [
            ('sun', 'St Julian’s ve Sliema', 'Hareketli, okul ve sosyal hayat yoğun',
             detail('Okul ve sosyal imkân bu çevrede yoğunlaşıyor. Hareketli bir tempo ve çok seçenek istiyorsan buradan başla.')),
            ('landmark', 'Valletta ve çevresi', 'Daha sakin bir ritim',
             detail('Başkent çevresi daha sakin bir günlük akış sunabilir. Okul ve konaklamayı birlikte değerlendirmek gerekir.')),
            ('compass', 'Gozo', 'Az kalabalık, doğa ağırlıklı',
             detail('Daha az kalabalık bir deneyim arayanlar için. Okul dağılımı daha sınırlı olabileceğinden önce okul seçeneklerini netleştiririz.')),
        ])
    main += section(
        head_with_id('spec-title', 'Malta’ya özel notlar', 'Canlı sitedeki ülke rehberinden derlediğimiz, karar vermene yarayacak başlıklar.', hl=True) +
        topics([
            ('languages', 'Dil ortamı', 'Okul dışında da İngilizce kullanma fırsatı var. Yoğun bir okul ağı olduğundan akredite kurumlar arasında seçenek çok.'),
            ('route', 'Kısa mesafeler', 'Ada küçük: okul, konaklama ve sosyal hayat arasındaki mesafeler kısa.'),
            ('book-open', 'Program türleri', 'Genel ve yoğun İngilizce, iş İngilizcesine giriş, IELTS / TOEFL hazırlığı ve yaş grubuna özel yaz kampları.',
             ['Haftalık ders sayısını self-study ve atölye saatleriyle birlikte karşılaştır']),
            ('bed-double', 'Konaklama', 'Aile yanı, paylaşımlı öğrenci dairesi ve okul anlaşmalı rezidans yaygın.',
             ['Sözleşmede depozito, iptal ve temizlik kurallarına bak', 'Yaz stoğu erken dolabilir, erken rezerve et']),
            ('clipboard-check', 'Sınav hazırlığı', 'Sınav odaklı bloklar ve sınav merkezi erişimi yaygın.',
             ['Tarihi kurs bitişine kilitlemeden önce merkez kontenjanını ve vize süresini kontrol et']),
            ('shield-check', 'Vize ve çalışma', 'Kurs süresine ve statüne göre çalışma ya da staj imkânından söz edilebilir; kişiden kişiye değişir. Resmi kaynaklar ve okulun öğrenci işleri belirleyici.',
             ['Biz hukuki danışmanlık vermeyiz, evrak ve okul koordinasyonunda yanındayız']),
        ]), soft=True, labelledby='spec-title')
    main += chat_section(
        'Malta için adım adım',
        'Dört adımda ne olacağını, sorularınla birlikte anlatalım.',
        [
            ('Bölge ve okul', 'St Julian’s mı Valletta mı, karar veremiyorum.',
             'Önce hedefini ve temponu soruyoruz: hareketli sosyal hayat mı, sakin bir ritim mi? Okul listesini buna göre daraltıyoruz.',
             'Çocuğumuz için hangi bölge daha uygun?',
             'Yaşına, ilk yurtdışı deneyimi olup olmadığına ve okul ile konaklama arasındaki mesafeye bakarız. Bölgeleri yazılı karşılaştırmayla gösteririz.'),
            ('Kurs ve konaklama', 'Aile yanı mı rezidans mı?',
             'Üçünü yan yana koyarız: aile yanı, paylaşımlı daire, okul rezidansı. Depozito, iptal ve temizlik kuralları sözleşmeden önce yazılı gelir.',
             'Konaklamada nelere dikkat etmeliyiz?',
             'Güvenliği, okula uzaklığı ve sözleşme şartlarını birlikte okuruz. Yazın stok erken dolabildiği için tarihi erken netleştirmenizi öneririz.'),
            ('Vize ve çalışma', 'Malta’da çalışabilir miyim?',
             'Herkes için aynı değil: pasaportuna, kurs süresine ve güncel düzenlemelere göre değişiyor. Resmi kaynaklardan teyit ederiz, garanti vermeyiz.',
             'Vize sürecinde bize ne düşüyor?',
             'Mali belgeleri baştan söyleriz, randevu ve eksik evrak hatırlatmalarını takip ederiz. Kararı yetkili kurumlar verir.'),
            ('Varış', 'Adaya inince ne olacak?',
             'Transfer, ilk gün ve oryantasyon notları hazır olur. Dönem boyunca ulaşabileceğin bir hat açık kalır.',
             'Orada nasıl haber alacağız?',
             'Varış koordinasyonu planlıdır; okul yazışması ve evrak tek koordinatörde kalır, size de düzenli bilgi gelir.'),
        ])
    main += section(
        head_with_id('cost-title', 'Malta bütçesi, kalem kalem', 'Avrupa’daki okullarda fiyatlar çoğunlukla euro üzerinden verilir. Rakamları teklifle birlikte yazılı sunuyoruz.') +
        '\n      <div class="mt-8 max-w-[52rem]">' + costs('Malta teklifinde göreceğin kalemler', [
            ('Kurs ücreti', 'Standart, yoğun ya da sınav hazırlığı', ph('haftalık ücret aralığı')),
            ('Konaklama', 'Aile yanı, paylaşımlı daire, rezidans', ph('haftalık konaklama aralığı')),
            ('Kayıt ve materyal', 'Okula göre', ph('kayıt ve materyal ücreti')),
            ('Sigorta ve vize', 'Kurs süresine göre', ph('tutar')),
            ('Uçuş', 'Sezona göre değişir', ph('uçuş aralığı')),
        ], foot='Yaz sezonunda konaklama hem pahalılaşır hem hızlı dolar; fiyatı bir de bu yüzden başlangıç tarihine göre yan yana gösteririz.') + '</div>',
        labelledby='cost-title')
    main += faq_section('Malta hakkında sorulanlar', 'Üç klasik soru ve bir ek: kısa cevaplarıyla.', [
        ('Malta İngiltere’den daha mı ucuz?', 'Okul ücretleri ve konaklama bandı büyük İngiltere şehirlerine göre erişilebilir olabilir. Uçuş sıklığı, sezon ve yaşam tarzı toplamı değiştirir. En sağlıklısı aynı hafta sayısı ve ders yoğunluğuyla iki ülkeden paralel teklif almak.'),
        ('IELTS ya da Cambridge’e Malta’da hazırlanmak mantıklı mı?', 'Akredite okullarda sınav odaklı bloklar ve sınav merkezine erişim yaygın. Sınav tarihini kurs bitişine kilitlemeden önce merkez kontenjanını ve vize süresini kontrol et.'),
        ('Öğrenci vizesiyle çalışma hakkı herkes için aynı mı?', 'Hayır. Pasaport, kurs süresi, okul tipi ve güncel düzenlemelere göre değişir. Resmi kaynaklardan teyit edilir; danışmanlık hukuki danışmanlık değildir, evrak ve okul koordinasyonunda yardımcı olur.'),
        ('Yazın konaklama bulmak zor mu?', 'Turizm yoğunluğu yüzünden yaz döneminde fiyatlar ve oda rekabeti artabilir. Erken rezervasyon, farklı bölge ve esnek başlangıç tarihi işine yarar.'),
    ])
    main += related('Malta’yı başka yollarla da düşün', 'Aynı ülke, farklı programlar; ya da dil okullarının geri kalanı.', [
        ('languages', 'Dil okulları', 'Tüm ülkeler ve kurs türleri tek sayfada.', P + 'dil-okullari/hub/'),
        ('briefcase', 'Malta Work & Study', 'Dil eğitimiyle birlikte çalışma çerçevesi ve yaşam maliyeti.', P + 'work-study/malta/'),
        ('sun', 'Malta yaz okulu', 'Yaş grubuna göre yaz programları.', P + 'yaz-okulu/malta/'),
        ('graduation-cap', 'Üniversite', 'Dil okulundan sonra Avrupa’da lisans.', P + 'universite/hub/'),
    ])
    main += lead_section('Malta için planını yazalım', 'Dört kısa soru. Gönderdiğinde danışmanın hafta içi aynı gün seni arar.')
    return dict(path='dil-okullari/malta/', title='Malta’da dil okulu', nav='dil', stories=keys,
                desc='Malta’da dil okulu: bölge seçimi, program türleri, konaklama ve çalışma notları. Campus Global, Hikâye yönü.',
                cfg={'program': 'dil', 'country': 'Malta'}, main=main)
