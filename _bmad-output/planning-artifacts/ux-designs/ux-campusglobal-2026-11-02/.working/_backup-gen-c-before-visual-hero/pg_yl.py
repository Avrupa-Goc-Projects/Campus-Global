from lib import *

P = PFX


def page_yl_hub():
    keys = ['gb_yl', 'us_yl', 'nl_yl', 'veli']
    main = crumbs([('Yüksek lisans', None)])
    main += hero(
        'Masterına bir hikâye yazarak başla.',
        'SOP’tan referansa, GRE / GMAT’ten vizeye kadar her şeyi programa özel yazıyoruz. Önce master için gidenleri dinle; sonra kendi başvuru takvimini kuralım.',
        keys, 'Master için gidenlerin hikâyeleri',
        [trust_item('book-open', 'Taught, research ve MBA için dosya'), TRUST_ICEF],
        pill='Yüksek lisans · Master, MBA, graduate')
    main += section(
        head_with_id('facts-title', 'Yüksek lisans yolu kısaca', 'Detayı ülke sayfalarında, özeti burada.') +
        '\n      <div class="mt-8">' + facts([
            ('12', 'ülke için yüksek lisans rehberi'),
            ('4', 'adım: hedef, kısa liste, dosya, kabul ve vize'),
            ('3', 'dosya parçası: SOP, CV, referanslar'),
            ('1', 'takvim: portal yüklemeleri ve son tarihler'),
        ]) + '</div>', labelledby='facts-title')
    main += chooser_section(
        'ylch', 'Hangi tür master sana yakın?',
        'Birine dokun; ne demek olduğunu kısaca anlatalım. Seçimi akademik geçmişine bakarak birlikte netleştiririz.',
        'Yüksek lisansta ne arıyorsun?',
        [
            ('book-open', 'Taught master', 'Ders ağırlıklı bir program istiyorum',
             detail('Taught ve research ağırlıklı programlar; süre, müfredat ve mezuniyet sonrası çıktılar açısından karşılaştırılır. GRE / GMAT ve dil testleri üniversite bazında çizelgeye alınır.',
                    'İngiltere, Hollanda, İrlanda, Kanada, Avustralya ve diğerleri', (P + 'yuksek-lisans/abd/', 'ABD sayfasına bak'))),
            ('microscope', 'Research ve akademik derinleşme', 'Araştırma ağırlıklı ilerlemek istiyorum',
             detail('Research programlarında danışman ve süpervizyon uyumu da değerlendirilir. Akademik hikâyen ve proje geçmişin ön plana çıkar.')),
            ('briefcase', 'MBA ve uzmanlık', 'Kariyerimi bir uzmanlık programıyla ilerletmek istiyorum',
             detail('GMAT ve dil testi gereklilikleri programa göre değişir. Okulun beklentisine göre ton ve içerik ayrı ayrı yazılır.')),
        ],
        more='Burs ve asistantship seçeneklerini ülke bazında <a class="link" href="#ulkeler">ülke rehberlerinde</a> özetliyoruz.')
    main += section(
        head_with_id('dest-title', 'Nereye başvurmak istersin?', 'Ülkeye dokun; maliyet, süre ve başvuru takvimini o ülkenin sayfasında anlatıyoruz.') +
        country_tiles([
            ('de', 'Almanya', 'Yüksek lisans', P + 'yuksek-lisans/almanya/'),
            ('us', 'ABD', 'Yüksek lisans', P + 'yuksek-lisans/abd/'),
            ('gb', 'İngiltere', 'Yüksek lisans', P + 'yuksek-lisans/ingiltere/'),
            ('ca', 'Kanada', 'Yüksek lisans', P + 'yuksek-lisans/kanada/'),
            ('nl', 'Hollanda', 'Yüksek lisans', P + 'yuksek-lisans/hollanda/'),
            ('ie', 'İrlanda', 'Yüksek lisans', P + 'yuksek-lisans/irlanda/'),
            ('au', 'Avustralya', 'Yüksek lisans', P + 'yuksek-lisans/avustralya/'),
            ('fr', 'Fransa', 'Yüksek lisans', P + 'yuksek-lisans/fransa/'),
            ('it', 'İtalya', 'Yüksek lisans', P + 'yuksek-lisans/italya/'),
            ('es', 'İspanya', 'Yüksek lisans', P + 'yuksek-lisans/ispanya/'),
            ('pl', 'Polonya', 'Yüksek lisans', P + 'yuksek-lisans/polonya/'),
            ('cz', 'Çekya', 'Yüksek lisans', P + 'yuksek-lisans/cekya/'),
        ]), id_='ulkeler', soft=True, labelledby='dest-title')
    main += chat_section(
        'Master başvurusu nasıl ilerliyor?',
        'Dört adım var ve her birinde ne olacağını baştan bilirsin.',
        [
            ('Hedef', 'Master mı yapmalıyım, hangi alanda?',
             'Disiplini, süreyi, kariyer hedefini ve mümkünse ülke önceliğini netleştiririz. Master ile uzun vadeli akademik planı yan yana konuşuruz.',
             'Master bir yatırım olarak mantıklı mı, nasıl karar vereceğiz?',
             'Hedefi, süreyi ve maliyeti birlikte yazar, burs ve asistanlık seçeneklerini özetleriz. Garanti vermeyiz, gerçekçi bir çerçeve çizeriz.'),
            ('Kısa liste', 'GRE ya da GMAT şart mı?',
             'Programların giriş notu, sınav ve dil şartlarını karşılaştırırız. GRE / GMAT ve waiver senaryolarını okul bazında çizelgeye alırız.',
             'Hangi okullara başvuracağımıza nasıl karar vereceğiz?',
             'Popüler bölüm ve ülke eşleştirmesiyle kısa liste çıkar; seçim kriterlerini yazılı veririz.'),
            ('Dosya', 'SOP’u nasıl yazacağım?',
             'SOP ve CV’ni tek bir akademik hikâyede birleştiririz. Her okulun beklentisi farklı olduğu için kopyala-yapıştır değil, programa özel paragraflar yazarız; referans için kimlere gideceğini planlarız.',
             'Dosyada bizim yapacağımız bir şey var mı?',
             'Dosyayı öğrenci yürütür. Sizden gerekecek mali belgeleri ve zamanlamayı baştan söyleriz.'),
            ('Kabul ve vize', 'Kabul geldi, şimdi ne olacak?',
             'Kayıt onayı, ön ödeme ve konsolosluk evrakları tamamlanır. I-20 ya da CAS süreçleri, konaklama ve banka hesabı adımları bu aşamada ilerler.',
             'Ön ödeme ve vize masraflarını nasıl göreceğiz?',
             'Ön ödeme ve vize adımlarını yazılı takvimle veririz. Karar resmi kurumlara aittir, biz dosyanın eksiksiz gitmesine bakarız.'),
        ])
    main += section(
        head_with_id('cost-title', 'Master bütçesi', 'Maliyet ve süre profilleri ülkeye göre değişir. Rakamları kalem kalem, teklifle birlikte yazılı veriyoruz.') +
        '\n      <div class="mt-8 max-w-[52rem]">' + costs('Yüksek lisans bütçesinde göreceğin kalemler', [
            ('Öğrenim ücreti', 'Program ve ülkeye göre', ph('yıllık ücret aralığı')),
            ('Yaşam gideri', 'Şehre ve konaklama tipine göre', ph('aylık gider aralığı')),
            ('Sınav ve başvuru ücretleri', 'GRE / GMAT, IELTS / TOEFL, portal', ph('tutarlar')),
            ('Burs ve asistantship', 'Garanti değil, program ve rekabete bağlı', ph('burs özeti, ülke bazında')),
            ('Sigorta ve vize', 'Kabul sonrası', ph('tutarlar')),
        ], foot='Burs ve asistantship özetlerini ülke bazında paylaşıyoruz, kesin vaat etmiyoruz.') + '</div>',
        labelledby='cost-title')
    main += faq_section('Aklına takılanlar', 'Master için en çok sorulanlar.', [
        ('GRE ya da GMAT her yerde şart mı?', 'Hayır; üniversiteye ve programa göre değişir. Bazı programlar waiver ya da test optional sunar. Bunu okul bazında çizelgeye alıp takvime yazıyoruz.'),
        ('Master için hangi dil sınavı gerekir?', 'Genellikle IELTS ya da TOEFL, bazı okullarda alternatifler. Programın eşiğini kısa listeyle birlikte çıkarıyoruz.'),
        ('Burs ya da asistantship alabilir miyim?', 'Olabilir, ama garanti değil. Okula, bölüme ve başvuru rekabetine bağlı. Fırsatları ve son tarihleri takip ederiz, karar okulundur.'),
        ('SOP ne kadar belirleyici?', 'Not ortalaması ve sınav skorlarıyla birlikte, akademik yönünü ve programla uyumunu anlatan ana metindir. Bu yüzden programa özel yazılır.'),
    ])
    main += related('Buradan nereye?', 'Ülke sayfası, sınav hazırlığı ve komşu programlar.', [
        ('flag', 'ABD’de yüksek lisans', 'MS, MEng, SOP, funding ve STEM OPT düşüncesi.', P + 'yuksek-lisans/abd/'),
        ('graduation-cap', 'Üniversite', 'Önce lisans: ülke ülke giriş rehberi.', P + 'universite/hub/'),
        ('clipboard-check', 'GRE rehberi', 'Sınav planını başvuru takvimine bağla.', P + 'yuksek-lisans/gre-rehber/'),
        ('languages', 'IELTS hazırlığı', 'Dil sınavı için kurs ve plan.', P + 'dil-okullari/ielts-kurs/'),
    ])
    main += lead_section()
    return dict(path='yuksek-lisans/hub/', title='Yurtdışında yüksek lisans', nav='yukseklisans', stories=keys,
                desc='Yurtdışında yüksek lisans: master, MBA ve graduate programları için ülke, dosya ve takvim planı. Campus Global, Hikâye yönü.',
                cfg={'program': 'yukseklisans'}, main=main)


def page_yl_abd():
    keys = ['us_yl', 'gb_yl', 'veli']
    main = crumbs([('Yüksek lisans', P + 'yuksek-lisans/hub/'), ('ABD', None)])
    main += hero(
        'ABD’de master, hayalden çok bir proje olsun.',
        'MS mi MEng mi, SOP ve referanslar nasıl olacak, funding ve vize ne zaman? Hepsi tek zaman çizelgesinde. Önce gidenleri dinle, sonra dosyanı kuralım.',
        keys, 'Amerika’ya master için gidenlerin hikâyeleri',
        [trust_item('shield-check', 'STEM OPT ve funding için kesin vaat yok, doğrulama var'), TRUST_ICEF],
        pill='Yüksek lisans · Ülke rehberi')
    main += section(
        head_with_id('facts-title', 'ABD’de master, kısaca') +
        '\n      <div class="mt-8">' + facts([
            ('4', 'derece türü: MS, MEng, MPS, MBA'),
            ('6', 'dosya parçası: SOP, CV, referans, transkript, sınav skoru, portföy'),
            ('3', 'destek türü: asistanlık, burs, ücret indirimi'),
            ('STEM OPT', 'program koduna ve resmi kurallara göre doğrulanır'),
        ]) + '</div>', labelledby='facts-title')
    main += chooser_section(
        'abdch', 'Hangi derece türü sana yakın?',
        'Aynı ülkede farklı dereceler farklı akademik ve kariyer çıktıları doğurur. Birine dokun.',
        'Nasıl bir program arıyorsun?',
        [
            ('microscope', 'MS', 'Araştırma, teknik uzmanlık ya da doktoraya geçiş',
             detail('MS programları çoğu zaman araştırma, teknik uzmanlık ve doktora geçişi için güçlü bir zemin sunar.')),
            ('wrench', 'MEng', 'Daha uygulamalı, proje ya da endüstri odaklı',
             detail('Bazı okullarda MEng daha uygulamalı, proje ya da endüstri odaklı ilerleyebilir.')),
            ('briefcase', 'MPS ve profesyonel master', 'Sektör bağlantısı öne çıksın',
             detail('Bu programlarda sektör bağlantısı öne çıkarken akademik araştırma beklentisi farklı olabilir.')),
        ])
    main += section(
        head_with_id('spec-title', 'ABD master dosyasında bakılanlar', 'Canlı sitedeki ülke rehberinden derlediğimiz başlıklar.', hl=True) +
        topics([
            ('target', 'Program seçimi', 'Marka yetmez: ders planı, kredi yükü, capstone ya da thesis, mezunların çalıştığı sektörler ve önkoşul dersler de bakılır.',
             ['Reach, match ve safety dengesi buna göre kurulur']),
            ('file-text', 'Başvuru bileşenleri', 'SOP, CV, akademik referans, transkript, sınav skoru ve portföy ya da proje örnekleri birlikte değerlendirilir. GRE ve GMAT hazırlığı aynı takvimde yürür.'),
            ('pen-line', 'SOP', '“ABD’de okumak istiyorum” gibi genel cümleler yerine hedef programdaki dersler, araştırma grupları, önceki projeler ve kariyer hedefi arasında net bağ kurulur.'),
            ('wallet', 'Funding', 'Asistanlık, burs ve ücret indirimi çok rekabetli. Bazıları başvuruda otomatik değerlendirilir, bazıları ayrı form, hoca iletişimi ya da erken başvuru ister.',
             ['Funding takvimini kabul takviminden ayrı izle']),
            ('receipt', 'Bütçe', 'Bütçe yalnızca yıllık tuition değil: application fee, skor gönderimi, transkript değerlendirmesi, sağlık sigortası, yaşam maliyeti ve vize öncesi finansal belge de var.'),
            ('shield-check', 'STEM OPT ve WES', 'STEM OPT program koduna, güncel resmi kurallara ve kişisel statüne bağlı. Her okul WES ya da benzeri değerlendirme istemez; istediğinde haftalar sürebilir.',
             ['Kesin hak dili yerine doğrulama dili kullanırız']),
        ]), soft=True, labelledby='spec-title')
    main += chat_section(
        'ABD başvurusu adım adım',
        'Dört adımda ne olacağını, sorularınla birlikte anlatalım.',
        [
            ('Program seçimi', 'MS mi MEng mi, nasıl karar vereceğim?',
             'Ders planına, kredi yüküne, thesis ya da capstone seçeneğine ve mezunların gittiği sektörlere bakarız. Reach, match ve safety listesini buna göre kurarız.',
             'Hangi program çocuğumuzun hedefine uygun?',
             'Akademik hedef ile kariyer hedefi arasındaki bağı birlikte yazarız; program içeriğini ve mezun profilini yazılı karşılaştırırız.'),
            ('SOP, referans, sınav', 'SOP’um nasıl olmalı?',
             'Hedef programdaki derslere, araştırma gruplarına ve önceki projelerine somut bağ kurarız. Referansların aynı hikâyeyi desteklemesi için takvim çıkarırız; GRE ya da GMAT aynı takvimde yürür.',
             'Dosya ne kadar sürede hazırlanıyor?',
             'Zamanlama programa göre değişir; portal ve round akışını başlangıçtan takvime yazarız, kritik tarihlerde hatırlatırız.'),
            ('Funding ve bütçe', 'Funding alabilir miyim?',
             'Seçenekleri (TA, RA, burs, ücret indirimi) kısa listeyle birlikte tarar, funding takvimini kabul takviminden ayrı izleriz. Garanti vermeyiz; karar okulun.',
             'ABD pahalı bir rota, bütçeyi nasıl kuracağız?',
             'Tuition’ın yanında başvuru, sigorta, yaşam ve vize öncesi mali belge kalemlerini çıkarırız; sürdürülebilir bir plan kurarız.'),
            ('Kabul ve vize', 'Kabul sonrası ne var?',
             'I-20, mali evraklar ve konsolosluk adımları güncel resmi kaynaklarla kontrol edilir. STEM OPT gibi konularda kesin hak değil, doğrulama dili kullanırız.',
             'Vizeyi garanti edebilir misiniz?',
             'Hayır, kimse edemez. Evrakın eksiksiz ve zamanında gitmesine bakarız; karar resmi kurumlarındır.'),
        ])
    main += section(
        head_with_id('cost-title', 'ABD master bütçesi', 'ABD pahalı bir rota olabilir; güçlü akademik hedefle sürdürülebilir finansal planı birlikte kuruyoruz.') +
        '\n      <div class="mt-8 max-w-[52rem]">' + costs('ABD planındaki kalemler', [
            ('Tuition', 'Yıllık, program ve okula göre', ph('yıllık tuition aralığı')),
            ('Başvuru ücretleri', 'Application fee, skor gönderimi, transkript değerlendirmesi', ph('tutarlar')),
            ('Yaşam gideri', 'Eyalete ve şehre göre', ph('aylık gider aralığı')),
            ('Sağlık sigortası', 'Okul kapsamına göre', ph('yıllık tutar')),
            ('Vize öncesi mali belge', 'İstenen biçime göre', ph('tutar ve belge listesi')),
        ], foot='Asistanlık ve burs gelirini bütçenin dayanağı yapmıyoruz.') + '</div>',
        labelledby='cost-title')
    main += faq_section('ABD hakkında sorulanlar', 'Canlı sitedeki sık sorulanlardan, kendi cümlelerimizle.', [
        ('STEM OPT her programa çıkar mı?', 'Hayır. Uygunluk program adından değil; okulun bildirdiği program kodundan, güncel resmi kurallardan ve statü şartlarından anlaşılır. Başvurudan önce bölümden ve resmi kaynaklardan doğrulanır.'),
        ('GRE kalktı mı?', 'Bazı programlar test optional ya da waiver sunar. Bu, sınavın tamamen önemsiz olduğu anlamına gelmez; rekabetli mühendislik, veri, ekonomi ve finans programlarında güçlü skor dosyayı destekleyebilir.'),
        ('WES zorunlu mu?', 'Her okul istemez. İstenirse süreç birkaç hafta sürebildiği için okul listesi netleşir netleşmez koşulları kontrol ediyoruz.'),
        ('SOP ne kadar belirleyici?', 'Not ortalaması ve sınav skorlarının yanında, adayın akademik yönünü ve programla uyumunu anlatan ana metin. Genel motivasyon cümleleri yerine bölüm, laboratuvar, ders ve kariyer hedefine bağlı somut örnek gerekir.'),
        ('Funding kesin alınabilir mi?', 'Hayır. TA, RA, merit bursu ya da tuition discount okula, bölüm bütçesine, son tarihe ve rekabete göre değişir. Biz planlamaya yardım ederiz; nihai karar okulundur.'),
    ])
    main += related('ABD’yi başka açılardan da bak', 'Yüksek lisans sayfalarının geri kalanı ve komşu programlar.', [
        ('book-open', 'Yüksek lisans', 'Tüm ülkeler ve program türleri.', P + 'yuksek-lisans/hub/'),
        ('school', 'Amerika’da lise', 'Daha erken başlayanlar için AP, GPA ve boarding.', P + 'lise/abd/'),
        ('clipboard-check', 'GRE rehberi', 'Sınav planını takvime bağla.', P + 'yuksek-lisans/gre-rehber/'),
        ('flag', 'İngiltere’de yüksek lisans', 'Bir başka rota: taught master ve takvim.', P + 'yuksek-lisans/ingiltere/'),
    ])
    main += lead_section('ABD için dosyanı birlikte kuralım', 'Okul listesi, SOP ve CV stratejisi, referans takvimi, sınavlar ve mali evrak tek zaman çizelgesinde.')
    return dict(path='yuksek-lisans/abd/', title='ABD’de yüksek lisans', nav='yukseklisans', stories=keys,
                desc='ABD’de yüksek lisans: MS, MEng, SOP, funding ve STEM OPT düşüncesi. Campus Global, Hikâye yönü.',
                cfg={'program': 'yukseklisans', 'country': 'Amerika'}, main=main)
