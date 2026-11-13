from lib import *

P = PFX


def page_lise_overview():
    keys = ['lise_us', 'lise_gb', 'veli']
    main = crumbs([('Yurtdışında lise', None)])
    main += hero(
        'Lise yılları, üniversite yolunu erkenden çizer.',
        'Bu karar aile masasında alınır. IB, A-Level, AP ve yatılı okul seçeneklerini, ülkeyi ve öğrencinin hazırlığını birlikte konuşalım; veliler için ayrı bir yol da var.',
        keys, 'Lise için gidenlerin hikâyeleri',
        [trust_item('users', 'Karar aileyle birlikte: veli sorularına ayrı sekme'), TRUST_ICEF],
        pill='Yurtdışında lise · Genel bakış',
        micro='İlk görüşmeye birlikte gelebilirsiniz, ofiste ya da online.')
    main += section(
        head_with_id('facts-title', 'Yurtdışında lise kısaca', 'Detayı ülke ve okul sayfalarında, özeti burada.') +
        '\n      <div class="mt-8">' + facts([
            ('4', 'ana model: IB Diploma, A-Level, AP ağırlıklı Kuzey Amerika lisesi, yatılı lise'),
            ('5', 'başlık birlikte düşünülür: ülke, okul, müfredat, konaklama, üniversite hedefi'),
            ('1', 'amaç: üniversite başvurusuna erken ve sistemli hazırlık'),
            (ph('yıllık okul ücreti'), 'okul ve ülkeye göre, teklifte yazılı'),
        ]) + '</div>', labelledby='facts-title')
    main += chooser_section(
        'lisech', 'Hangi model sana ya da çocuğunuza yakın?',
        'Aynı hedefe hizmet etmeyen dört ana yol var. Birine dokun, ne demek olduğunu kısaca anlatalım.',
        'Lise için hangi yolu düşünüyorsunuz?',
        [
            ('globe', 'IB Diploma', 'Disiplinler arası, farklı ülkelere açık bir yol',
             detail('Akademik disiplinler arasında bağ kurmak isteyen ve farklı ülkelerdeki üniversitelere açık bir başvuru stratejisi hedefleyenler için güçlü bir model.')),
            ('book-marked', 'A-Level', 'Seçtiğin derslerde derinleşmek',
             detail('Özellikle İngiltere ve UCAS odaklı başvurularda belirli derslerde derinleşme imkânı sağlar. Ders kombinasyonu erken planlanır.',
                    'İngiltere', (P + 'lise/ingiltere/', 'İngiltere lise sayfasına bak'))),
            ('trophy', 'AP ağırlıklı Kuzey Amerika lisesi', 'GPA, kulüpler ve sınav stratejisi birlikte',
             detail('ABD ve Kanada başvurularında GPA, ders zorluğu, kulüp faaliyetleri ve sınav stratejisi birlikte ele alınır.',
                    'Amerika, Kanada', (P + 'lise/abd/', 'Amerika lise sayfasına bak'))),
            ('home', 'Yatılı lise', 'Kampüs yaşamı ve bağımsızlık',
             detail('Akademik programın yanında kampüs yaşamı, refah sistemi ve bağımsızlık becerisiyle öne çıkar. Öğrencinin hazırlığı bu yüzden ayrıca konuşulur.')),
        ])
    main += section(
        head_with_id('dest-title', 'Ülke sayfaları', 'Canlı sitede lise için dört ülke sayfası var. Ülkeye dokun, müfredat ve okul türlerini orada anlatıyoruz.') +
        country_tiles([
            ('us', 'Amerika', 'AP, GPA ve extracurricular kültürü', P + 'lise/abd/'),
            ('gb', 'İngiltere', 'A-Level ve IB seçenekleri', P + 'lise/ingiltere/'),
            ('ch', 'İsviçre', 'IB boarding, çok dilli kampüs', P + 'lise/isvicre/'),
            ('ca', 'Kanada', 'Kredi sistemi ve ESL desteği', P + 'lise/kanada/'),
        ]) + '<p class="micro mt-5 max-w-[46rem]">Almanya’da dil yeterliliği ve yerel akademik hatlar, İrlanda’da Transition Year gibi başka seçenekler de ilk görüşmede konuşulur.</p>',
        id_='ulkeler', soft=True, labelledby='dest-title')
    main += chat_section(
        'Yurtdışında lise nasıl ilerliyor?',
        'Dört adım var ve her birinde ne olacağını baştan bilirsiniz. Öğrencinin ve ailenin sorularını sohbet gibi dizdik.',
        [
            ('Profil ve hedef', 'Yurtdışında lise bana uygun mu?',
             'Akademik geçmişine, hedef ülkene, bütçene ve üniversite hedefine birlikte bakarız. “Hangi okul iyi?” sorusundan önce “hangi akademik yol sana uygun?” diye sorarız.',
             'Çocuğumuz buna hazır mı, nasıl anlayacağız?',
             'Yaş, not dökümü, dil seviyesi, aileden ayrı kalma deneyimi ve öğrencinin kendi motivasyonuna birlikte bakarız. Akademik uygunluk kadar duygusal hazırlık da önemli.'),
            ('Ülke ve müfredat', 'IB mi A-Level mı AP mı?',
             'Hedef üniversite ülkene, güçlü olduğun derslere ve öğrenme stiline göre seçeriz. Ülke ve müfredat tek başına değil, birlikte değerlendirilir.',
             'Ülkeyi ve müfredatı nasıl seçeceğiz?',
             'Ülke, okul ve müfredatı çocuğunuzun hedefi ve ailenin bütçesiyle yazılı karşılaştırırız. Yalnızca “en popüler ülke” üzerinden karar vermeyiz.'),
            ('Başvuru ve belgeler', 'Başvuruda neler isteniyor?',
             'Okula göre transkript, referans, dil seviyesi ve bazen mülakat ya da değerlendirme. Evrak setini profiline göre hazırlar, okulla yazışmayı takip ederiz.',
             'Okulun koşullarını nasıl anlayacağız?',
             'Son başvuru tarihlerini, depozito ve iade politikasını, uluslararası öğrenci kontenjanını ve konaklama sorumluluklarını baştan netleştiririz.'),
            ('Konaklama, vize ve uyum', 'Orada kimle kalacağım?',
             'Yatılı okul ile aile yanı konaklama arasındaki farkı konuşuruz. Vize kontrol listesi, uçuş ve ilk dönem uyum desteği bu adımda planlanır.',
             'Orada nasıl haber alacağız, acil durumda ne olacak?',
             'İletişim beklentisini, ziyaret planını, acil durum prosedürünü, sağlık sigortasını ve okulun veli bilgilendirme sistemini baştan netleştiririz.'),
        ])
    main += section(
        head_with_id('cost-title', 'Bütçe nasıl kurulur?', 'Okul ve ülkeye göre değişir. Rakamları teklifle birlikte, kalem kalem ve yazılı veriyoruz.') +
        '\n      <div class="mt-8 max-w-[52rem]">' + costs('Lise planındaki kalemler', [
            ('Okul ücreti', 'Okul türüne göre: day school, yatılı', ph('yıllık ücret aralığı')),
            ('Konaklama', 'Yatılı, aile yanı ya da başka model', ph('yıllık konaklama aralığı')),
            ('Başvuru ve depozito', 'Okulun iade politikasıyla birlikte', ph('tutar ve iade koşulları')),
            ('Sigorta, vize, uçuş', 'Ülkeye göre', ph('tutarlar')),
        ], foot='Sözleşme, iptal ve erteleme koşulları imzadan önce yazılı olarak elinizde.') + '</div>',
        labelledby='cost-title')
    main += faq_section('Aklınıza takılanlar', 'Ailelerin en çok sorduğu beş soru.', [
        ('Yurtdışında liseye hangi yaşta başlanır?', 'Ülkeye, okul türüne ve öğrencinin akademik geçmişine göre değişir. Birçok aile lise başlangıcını ya da lise ortasını değerlendirir. Yatılı okulda sosyal olgunluk, dil seviyesi ve ayrı yaşama hazırlığı birlikte ele alınır.'),
        ('Yurtdışı lise diploması Türkiye’de tanınır mı?', 'Program, okul akreditasyonu, ders içerikleri ve sonraki hedef ülkeye göre ayrı değerlendirilir. Türkiye’ye dönüş ya da YKS düşünülüyorsa denklik ve akademik eşleşme baştan planlanmalı.'),
        ('IB, A-Level ve AP arasında nasıl seçilir?', 'Hedef üniversite ülkesine, akademik güçlü yönlere ve öğrenme stiline göre. IB geniş ve disiplinler arası, A-Level daha odaklı, AP ise Kuzey Amerika başvurularında akademik derinliği göstermek için güçlü bir araç olabilir.'),
        ('Yatılı lise mi, aile yanı mı?', 'Öğrencinin yaşına, bağımsız yaşama alışkanlığına, okulun refah sistemine ve ailenin iletişim beklentisine göre. Yatılı okul yapılandırılmış kampüs hayatı sunar, aile yanı yerel kültüre daha hızlı uyum sağlayabilir.'),
        ('Campus Global bu süreçte neye destek olur?', 'Öğrenci profili, aile beklentisi, ülke seçimi, okul kısa listesi, başvuru takvimi, evrak ve konaklama seçeneklerinin birlikte değerlendirilmesine. Amaç yalnızca okul bulmak değil, uzun vadeli eğitim yolunu bilinçli kurmak.'),
    ])
    main += related('Buradan nereye?', 'Ülke sayfası ve komşu programlar.', [
        ('flag', 'Amerika’da lise', 'Private school, boarding, AP ve üniversite hazırlığı.', P + 'lise/abd/'),
        ('graduation-cap', 'Üniversite', 'Lise sonrası: ülke ülke giriş rehberi.', P + 'universite/hub/'),
        ('sun', 'Yaz okulu', 'Denemek isteyenler için kısa bir başlangıç.', P + 'yaz-okulu/ingiltere/'),
        ('compass', 'Kurum seçimi rehberi', 'Okulu seçerken nelere bakılır.', P + 'lise/kurum-secimi/'),
    ])
    main += lead_section('Lise planını birlikte yazalım', 'Öğrenci profili ve ailenin beklentisiyle başlıyoruz. Gönderdiğinde danışmanın hafta içi aynı gün sizi arar.')
    return dict(path='lise/overview/', title='Yurtdışında lise', nav='lise', stories=keys,
                desc='Yurtdışında lise: IB, A-Level, AP ve yatılı okul seçenekleri; ülke, okul ve üniversite hedefini birlikte planlayalım. Campus Global, Hikâye yönü.',
                cfg={'program': 'lise', 'who': 'parent'}, main=main)


def page_lise_abd():
    keys = ['lise_us', 'veli']
    main = crumbs([('Yurtdışında lise', P + 'lise/overview/'), ('ABD', None)])
    main += hero(
        'Amerika’da lise: not kadar hikâye de sayılır.',
        'GPA, AP, kulüpler ve üniversite hazırlığı aynı yılların içinde. Okul türünü, konaklamayı ve F-1 sürecini aileyle birlikte netleştirelim.',
        keys, 'Amerika’da lise okuyanların hikâyeleri',
        [trust_item('users', 'Aileyle birlikte karar, veli sorularına ayrı sekme'), TRUST_ICEF],
        pill='Yurtdışında lise · Ülke rehberi',
        micro='İlk görüşmeye birlikte gelebilirsiniz, ofiste ya da online.')
    main += section(
        head_with_id('facts-title', 'Amerika’da lise, kısaca') +
        '\n      <div class="mt-8">' + facts([
            ('3', 'yaygın model: private day school, boarding, koşula bağlı public'),
            ('F-1', 'tam zamanlı lise için öğrenci vizesi süreci gündeme gelebilir'),
            ('I-20', 'okulun uluslararası öğrenci kabul yetkisiyle birlikte kontrol edilir'),
            ('1', 'hedef: GPA, AP ve kulüplerle güçlü bir üniversite dosyası'),
        ]) + '</div>', labelledby='facts-title')
    main += chooser_section(
        'abdlise', 'Hangi okul modeli?',
        'Okul türü ücretten ve lokasyondan önce, öğrencinin hedefiyle ve ailenin beklentisiyle seçilir.',
        'Nasıl bir okul düzeni düşünüyorsunuz?',
        [
            ('home', 'Private day school', 'Okul dışında aile yanı ya da akraba yanı',
             detail('Öğrenci okul dışında aile yanı ya da akraba yanında konaklayarak ilerleyebilir.')),
            ('building-2', 'Boarding school', 'Kampüste yaşam, yapılandırılmış hayat',
             detail('Öğrencinin kampüs içinde yaşadığı, akademik ve sosyal hayatın daha yapılandırılmış olduğu bir model.')),
            ('school', 'Public lise', 'Değişim ya da sınırlı programlar',
             detail('Bazı değişim programları ya da sınırlı süreli modellerle mümkün olabilir. Uzun vadeli üniversite hazırlığı için her zaman en esnek yol olmayabilir.')),
        ])
    main += section(
        head_with_id('spec-title', 'Amerika lise sisteminde bakılanlar', 'Canlı sitedeki ülke rehberinden derlediğimiz, aileyle birlikte konuştuğumuz başlıklar.', hl=True) +
        topics([
            ('chart-line', 'GPA, AP ve ders seçimi', 'Başarı tek sınava değil; GPA, ders zorluğu, AP ya da Honors seçimi ve referanslara bağlı. Çok zor ders seçmek not düşürürse dosyayı zayıflatabilir.',
             ['AP dersleri hedef bölümle ilişkili seçilir']),
            ('trophy', 'Kulüpler ve extracurricular', 'Spor, debate, robotics, sanat, müzik, gönüllülük ve liderlik projeleri öğrencinin ilgi alanını görünür kılar.',
             ['Çok aktiviteye yüzeysel katılmak yerine süreklilik ve derinlik']),
            ('plane', 'F-1, I-20 ve SEVIS', 'Okulun uluslararası öğrenci kabul yetkisi, I-20, SEVIS kaydı, mali evrak ve konsolosluk adımları güncel resmi kaynaklarla kontrol edilir.',
             ['Vize garanti edilebilen bir alan değil']),
            ('heart-handshake', 'Uyum süreci', 'Akademik İngilizceye, sınıf içi katılım kültürüne ve kampüs yaşamına alışmak zaman alır. ESL desteği, mentor öğretmen ve buddy programı sorulur.',
             ['Aileyle düzenli iletişim planı uyumu güçlendirir']),
            ('file-text', 'Başvuru dosyası', 'Transcript, öğretmen referansları, İngilizce seviyesi ve okulun kendi değerlendirmesi. Bazı okullar online mülakat, yazılı cevap ya da değerlendirme ister.'),
            ('graduation-cap', 'Aile için kontrol noktası', 'Okulun üniversite danışmanlığı (college counseling) hangi sınıftan itibaren takip ediyor, AP ve sınav planını nasıl yönetiyor, mezunlar nereye yerleşiyor?'),
        ]), soft=True, labelledby='spec-title')
    main += chat_section(
        'Amerika lise planı adım adım',
        'Dört adımda ne olacağını, hem öğrencinin hem ailenin sorularıyla anlatalım.',
        [
            ('Okul türü', 'Boarding mi day school mu?',
             'Yaşına, bağımsız yaşama alışkanlığına ve hedefine bakarız. Private day school, boarding ve konaklama seçeneklerini yan yana koyarız.',
             'Çocuğumuz için hangisi güvenli?',
             'Konaklama güvenliğini, okulun refah sistemini ve ailenin iletişim beklentisini birlikte okuruz; yazılı karşılaştırma veririz.'),
            ('Ders ve hedef', 'AP derslerini nasıl seçeceğim?',
             'Hedef bölümle ilişkili AP dersleri seçeriz: mühendislik hedefinde Calculus, Physics ya da Computer Science gibi. GPA ile ders zorluğu dengesini korumak önemli.',
             'AP kabulü garanti eder mi?',
             'Hayır. Kabul GPA, ders zorluğu, aktiviteler, essay, referanslar ve okulun değerlendirmesiyle birlikte oluşur. Bunu baştan açıkça konuşuruz.'),
            ('Başvuru', 'Başvuruda ne isteniyor?',
             'Transcript, öğretmen referansları, İngilizce seviyesi ve okula göre mülakat ya da değerlendirme. Evrak takvimini birlikte çıkarırız.',
             'Depozito ve iade koşullarını nasıl öğreneceğiz?',
             'Son başvuru tarihlerini, depozito politikasını, iade koşullarını ve uluslararası öğrenci kontenjanını baştan yazılı netleştiririz.'),
            ('F-1 ve uyum', 'Vize ve ilk günler nasıl olacak?',
             'I-20, SEVIS kaydı, mali evrak ve randevu takvimini kontrol ederiz. İlk dönem için ESL desteği ya da mentor gibi uyum desteklerini sorarız.',
             'Vizeden sonra neler bekliyor?',
             'Kayıt, uçuş ve varış planı birlikte yapılır. Dönem boyunca aileyle iletişim planı ve acil durum prosedürü sizde olur.'),
        ])
    main += section(
        head_with_id('cost-title', 'Amerika lise bütçesi', 'Okul türüne ve eyalete göre geniş bir aralık olabilir. Rakamları teklifle birlikte yazılı veriyoruz.') +
        '\n      <div class="mt-8 max-w-[52rem]">' + costs('Amerika lise planındaki kalemler', [
            ('Okul ücreti', 'Private day ya da boarding', ph('yıllık ücret aralığı')),
            ('Konaklama', 'Yatılı, homestay ya da aile yanı', ph('yıllık konaklama aralığı')),
            ('Başvuru, depozito, iade', 'Okulun politikasıyla birlikte', ph('tutar ve koşullar')),
            ('F-1, SEVIS ve sigorta', 'Resmi ücretler', ph('tutarlar')),
            ('SAT / ACT ve AP sınavları', 'Hedefe göre', ph('sınav ücretleri')),
        ], foot='Sözleşme, iptal ve erteleme koşulları imzadan önce yazılı elinizde.') + '</div>',
        labelledby='cost-title')
    main += faq_section('Amerika lise hakkında sorulanlar', 'Canlı sitedeki sık sorulanlardan, kendi cümlelerimizle.', [
        ('Public liseler uluslararası öğrenci kabul eder mi?', 'Bazı seçenekler değişim ya da sınırlı programlarla mümkün olabilir. Uzun vadeli, üniversite odaklı planlarda private day school ya da boarding school daha sık değerlendirilir.'),
        ('SAT ya da ACT hazırlığı lisede ne zaman başlamalı?', 'Genellikle 10. sınıf sonu ve 11. sınıf döneminde planlama başlar. Hedef üniversite seviyesi, ders yükü ve tekrar ihtiyacı takvimi belirler.'),
        ('Amerika’da yatılı okul zorunlu mu?', 'Hayır. Boarding, private day school, homestay ya da aile yanı gibi modeller var. Öğrencinin yaşı, okul türü, şehir ve aile beklentisine göre belirlenir.'),
        ('AP dersleri üniversite kabulünü garanti eder mi?', 'Hayır. Dosyayı güçlendirebilir; kabul GPA, ders zorluğu, aktiviteler, essay, referanslar ve okulun değerlendirmesiyle birlikte oluşur.'),
        ('F-1 sürecinde nelere dikkat edilmeli?', 'Okulun uluslararası öğrenci kabul politikasına, I-20’ye, SEVIS kaydına, mali belgelere ve konsolosluk randevu takvimine. Hepsini güncel resmi yönlendirmelerle kontrol ederiz.'),
    ])
    main += related('Amerika’yı başka açılardan da bak', 'Lise sayfalarının geri kalanı ve sonraki aşama.', [
        ('school', 'Yurtdışında lise', 'IB, A-Level, AP ve yatılı okul modelleri.', P + 'lise/overview/'),
        ('book-open', 'ABD’de yüksek lisans', 'Daha ileri bir adım: MS, MEng ve funding.', P + 'yuksek-lisans/abd/'),
        ('graduation-cap', 'Amerika’da üniversite', 'Liseden sonra lisans başvurusu.', P + 'universite/amerika/'),
        ('sun', 'Amerika yaz okulu', 'Kısa bir deneme için yaz programı.', P + 'yaz-okulu/abd/'),
    ])
    main += lead_section('Amerika lise planını birlikte yazalım', 'Not geçmişi, İngilizce seviyesi, hedef alan ve ailenin beklentisini birlikte değerlendirelim.')
    return dict(path='lise/abd/', title='Amerika’da lise', nav='lise', stories=keys,
                desc='Amerika’da lise: private day school, boarding, AP, GPA, F-1 ve üniversite hazırlığı. Campus Global, Hikâye yönü.',
                cfg={'program': 'lise', 'country': 'Amerika', 'who': 'parent'}, main=main)
