from helpers import *
from pages_a import STD_ASSURE

PB = []

# ---------------------------------------------------------------- yaz-okulu/guvenlik
PB.append(dict(
    path='yaz-okulu/guvenlik/', nav='yaz',
    title='Yaz okulu güvenlik ve sigorta notları', meta='Yaz dil kampında seyahat sağlık sigortası kapsamı, acil durum, ilaç politikası, yüzme ve spor için veli onayı, dijital izinler ve okul prosedürleri.',
    crumbs=[('Yaz okulu', None), ('Güvenlik', None)], kicker='Yaz okulu · Veli rehberi',
    h1='Güvenlik, kampüs duvarından ibaret değil.',
    lede='Sigorta, sağlık iletişimi, refakat ve dijital izinler bir paket. Yaz okulu kısa sürdüğü için ilk gün aksayan bir sağlık ya da transfer detayı tüm deneyimi etkileyebilir; biz bunu korkutmadan, hazırlıkla çözüyoruz.',
    cta2=('Notlara geç', '#icerik'), photo=PH['hug'], photo_alt='Campus Global küpünün açık köşesinde, sarılan bir kadın ve çocuk (örnek görsel)',
    program='Yaz okulu', chips=[('umbrella', 'Sigorta kapsamı'), ('heart-pulse', 'Sağlık ve ilaç'), ('smartphone', 'Dijital izinler')],
    form=dict(h2='Sorularınızı danışmana taşıyın', lede='Sigorta, sağlık ya da refakat sorularınızı yazın; danışmanınız kampın yazılı prosedürüyle birlikte dönsün.', n2='Ön görüşmede kampın prosedürlerini ve poliçe örneklerini birlikte okuruz.', n3='Yazılı ön planı alırsınız: kamp seçenekleri, sigorta kalemleri ve veli kontrol listesi.', photo=PH['hug']),
    blocks=[
        dict(kind='facts', id='icerik', items=[('4 başlık', 'sigorta, sağlık, dijital güvenlik, veli kontrol listesi'), ('Yazılı poliçe', '“sigorta dahil” demek yetmez, limitler okunur'), ('Açık hat', 'acil durumda kime ulaşılacağı baştan yazılı')]),
        dict(kind='article', join=True, lead='Net bir poliçe, açık bir iletişim hattı ve yazılı bir okul prosedürü iyi bir programın temel parçalarıdır. Aşağıdaki başlıklar veli ve öğrencinin hazırlığını artırmak için.', sections=[
            sec('sigorta', 'Sigorta kapsamı', ps('Seyahat iptali, bagaj, üçüncü şahıs sorumluluğu, ferdi kaza, ayakta tedavi ve hastane limitleri ayrı kalemlerdir. “Sigorta dahil” ifadesi yeterli değil; poliçe dili, limitler ve istisnalar okunur.',
                                                'Spor, yüzme, kayak, su aktivitesi ya da yüksek riskli etkinlikler varsa poliçe kapsamı ayrıca kontrol edilir. Programdaki her aktivite sigorta kapsamında olmayabilir.') +
                tbl(['Kalem', 'Neye bakılır?', 'Limit'], [('Ayakta ve hastane tedavisi', 'Limitler, özel hastane, diş tedavisi', V('poliçe limiti')), ('Ferdi kaza', 'Spor ve su aktiviteleri dahil mi?', V('poliçe limiti')), ('Bagaj ve iptal', 'İstisnalar ve muafiyetler', V('poliçe limiti')), ('Üçüncü şahıs', 'Sorumluluk kapsamı', V('poliçe limiti'))], 'Sigorta kalemleri')),
            sec('saglik', 'Sağlık ve ilaç', ps('Reçeteli ilaçların okul hemşiresi prosedürüne uyumu gerekir. İlacın orijinal kutusu, reçete kopyası ve İngilizce açıklaması bazı ülkelerde gerekebilir; bu yüzden son hafta değil, başvuru aşamasında hazırlanır.',
                                              'Alerji ve özel beslenme bilgisi hem okulla hem konaklama sağlayıcısıyla paylaşılır. Aile yanı konaklamada yemek hassasiyeti, yurtta yemekhane seçenekleri ayrıca sorulur.')),
            sec('dijital', 'Dijital güvenlik', ps('Wi-Fi kullanımı, cihaz kuralları ve sosyal medya paylaşımı genç gruplarda sınırlanabilir. Öğrencinin telefon kullanımı, konum paylaşımı ve acil durumda kime ulaşacağı netleştirilir.',
                                                 'Fotoğraf ve video izni, grup mesajlarında kişisel bilgi paylaşımı ve okulun veri saklama politikası velinin bilmesi gereken başlıklardır. Küçük yaş gruplarında bu konu güvenlik kadar mahremiyet meselesidir.')),
            sec('kontrol', 'Veli kontrol listesi', ps('Kayıttan önce şu sorulara yazılı yanıt isteriz.') + tk([
                '<strong>Poliçe:</strong> Limitler, istisnalar ve etkinlik kapsamı okundu mu?', '<strong>Sağlık formu:</strong> Alerji, kronik hastalık, düzenli ilaç ve acil temas bilgileri yazılı verildi mi?',
                '<strong>İzinler:</strong> Fotoğraf, video ve yüzme ya da spor için veli onayı alındı mı?', '<strong>İletişim:</strong> Acil durumda kime, hangi kanaldan ulaşılacağı belli mi?', '<strong>Transfer:</strong> Varış günü karşılama ve kampüs teslim planı yazılı mı?'])),
        ]),
        dict(kind='steps', id='surec', title='Veli kontrol sırası', intro='Beş adımda hazırlık; her adımın sonunda elinizde yazılı bir çıktı olur.', steps=[
            ('Poliçeyi oku', 'Okul sigortası ve ek poliçenin limitleri, istisnaları ve etkinlik kapsamı yan yana konur.', 'Poliçe karşılaştırma notu'),
            ('Sağlık formu', 'Alerji, ilaç ve kronik durumlar okul ve konaklama sağlayıcısına yazılı iletilir.', 'Sağlık formu ve ilaç belgeleri'),
            ('İzinler', 'Fotoğraf, video, yüzme ve spor için veli onayları ile dijital kurallar toplanır.', 'İmzalı izin listesi'),
            ('İletişim zinciri', 'Acil durumda arayacak kişiler, saatler ve kanallar kampla netleştirilir.', 'Acil iletişim kartı'),
            ('Transfer ve varış', 'Karşılama, kampüs teslimi ve ilk gün bilgilendirmesi planlanır.', 'Varış planı')], assure=STD_ASSURE),
        dict(kind='faq', id='sss', items=[
            ('Okul sigortası yeterli mi?', 'Okul sigortası faydalı olabilir ama tek başına yeterli sayılmaz. Limitler, muafiyetler, diş tedavisi, özel hastane, spor kazası ve bagaj kapsamı ayrıca okunur.'),
            ('Alerji formu nasıl doldurulur?', 'Alerji, kronik hastalık, düzenli ilaç ve acil temas bilgileri yazılı bildirilir. Özellikle yemek, arı alerjisi ya da astım gibi durumlarda okulun sağlık prosedürü ve ilaç saklama yöntemi önceden netleştirilir.'),
            ('Sosyal medyada fotoğraf paylaşılır mı?', 'Öğrencinin fotoğrafının okul, acente ya da grup hesaplarında kullanılması için veli izin formu gerekir. Fotoğraf izni, kişisel veri ve yayın politikası ayrı ayrı sorulur.')]),
        dict(kind='related', items=[
            ('sun', 'İngiltere’de yaz okulu', 'Şehir seçimi, ders ve gezi dengesi, IELTS tazeleme.', P + 'yaz-okulu/ingiltere/'),
            ('school', 'Yurtdışında lise', 'Daha uzun süreli bir yurtdışı eğitim için aile bilgilendirmesi.', P + 'lise/overview/'),
            ('map-pin', 'Ofislerimiz', 'Yüz yüze görüşme için size en yakın ofis.', P + 'iletisim/')]),
    ]))

# ---------------------------------------------------------------- sertifika/hub
PB.append(dict(
    path='sertifika/hub/', nav='cert',
    title='Yurtdışında sertifika ve diploma programları', meta='Yurtdışında kısa meslek sertifikası, college programları ve pathway: program tipi, dil ve giriş şartı, vize ve mezuniyet sonrası. Campus Global ile yazılı plan.',
    crumbs=[('Sertifika', None)], kicker='Diploma ve sertifika',
    h1='Kısa sürede kariyerine yarayan program.',
    lede='Kariyer arasında, yeni mezunken ya da meslek değiştirirken: certificate, college modülü ya da lisansa köprü pathway. Süreyi, giriş koşulunu ve vize tipini birlikte netleştirir, dil ile teknik modülü aynı takvime koyarız.',
    cta2=('Ülkeleri gör', '#ulkeler'), photo=PH['columns'], photo_alt='Campus Global küpünün açık köşesinde, sütunlu tarihi bir bina ve önündeki çimenlik (örnek görsel)',
    program='Diploma ve sertifika', chips=[('award', 'Certificate, diploma'), ('languages', 'Dil + meslek'), ('route', 'Pathway')],
    form=dict(h2='Sertifika planını birlikte kuralım', lede='Mevcut eğitimini, kariyer hedefini ve bütçeni yaz; danışmanın uygun süre ve program tiplerini yazılı çıkarsın.', photo=PH['columns']),
    blocks=[
        dict(kind='facts', items=[('3 program tipi', 'meslek sertifikası, college modülü, lisansa köprü pathway'), ('Dil + meslek', 'zinciri tek takvimde planlanır'), ('Yazılı süre', 'giriş şartı ve vize tipi baştan net')]),
        dict(kind='cards', join=True, id='tipler', title='Sertifikayı nasıl seçersin?', intro='Aynı isimli iki program tamamen farklı olabilir; ders listesi, haftalık yük ve mezun profili ayrı okunur.', cards=[
            ('award', 'Program tipi', 'Kısa meslek sertifikası, college tabanlı modül ya da lisansa köprü pathway arasındaki farklar ülkeye göre açıklanır.', 'Kimin katılması gerektiği yazılı'),
            ('languages', 'Dil ve akademik giriş', 'Program İngilizce ya da yerel dilde olabilir; IELTS, TOEFL ya da okul içi test. Gerekirse dil okulu ile sertifika zinciri önerilir.', 'Dil seviyesi yeterli olmayanlar'),
            ('plane', 'Vize ve sonrası', 'Ülkeye göre öğrenci, mesleki ya da ziyaretçi çerçeveleri farklıdır. Mezuniyet sonrası seçenekler ülkeye göre özetlenir.', 'Mezuniyet sonrası planı olanlar')]),
        dict(kind='dests', id='ulkeler', title='Hangi ülkede?', intro='Program vitrinleri ve giriş şartı özetini ülke sayfasında bulursun.', tiles=[
            ('au', 'Avustralya', 'Sertifika, VET', P + 'sertifika/avustralya/'), ('us', 'Amerika', 'Sertifika', P + 'sertifika/amerika/'),
            ('gb', 'İngiltere', 'Sertifika, pathway', P + 'sertifika/ingiltere/'), ('ie', 'İrlanda', 'Sertifika', P + 'sertifika/irlanda/'),
            ('it', 'İtalya', 'Sertifika', P + 'sertifika/italya/'), ('ca', 'Kanada', 'College, co-op', P + 'sertifika/kanada/')]),
        dict(kind='cost', id='maliyet', title='Maliyet kalemleri', intro='Ücretler genelde hedef ülkenin para biriminde ve modül süresine göre belirlenir.',
             headers=['Kalem', 'Aralık', 'Not'], rows=[
                 ('Modül ya da program ücreti', V('program ücreti aralığı'), 'Süre ve ülkeye göre'),
                 ('Konaklama', V('aylık konaklama'), 'Şehre göre'),
                 ('Materyal ve sınav ücretleri', V('materyal ve sınav ücreti'), 'Programın içeriğine bağlı'),
                 ('Dil hazırlığı', V('dil kursu ücreti'), 'Gerekiyorsa ayrı kalem'),
                 ('Sigorta ve vize', V('sigorta ve vize masrafı'), 'Ülkeye göre')],
             note='Kampanya ve paket dönemlerinde yazılı karşılaştırma sunarız.'),
        dict(kind='steps', id='surec', title='Sertifika süreci', steps=[
            ('Profil ve süre', 'Kariyer arası, yeni mezun ya da meslek değiştiren profile göre süre ve yoğunluk seçilir.', 'Yazılı profil özeti'),
            ('Okul eşleştirme', 'Akreditasyon, kampüs konumu ve sektör odaklı modüllere göre kısa liste; college ve özel merkez karşılaştırması.', 'Kısa liste'),
            ('Kabul ve ön ödeme', 'Giriş şartı, dil testi ve ön ödeme; depozito ve iptal politikası özeti yazılı.', 'Kabul ve ödeme takvimi'),
            ('Vize', 'Kabul mektubu ve finans kanıtı ile dosya hazırlanır.', 'Vize evrak kontrolü'),
            ('Varış', 'Kayıt, konaklama, sigorta ve varış öncesi kontrol listeleri.', 'Yerleşim rehberi')], assure=STD_ASSURE),
        dict(kind='faq', id='sss', items=[
            ('Sertifika programı diploma yerine geçer mi?', 'Hayır, farklı çıktıları vardır. Certificate daha kısa ve belirli bir alana odaklıdır; diploma daha uzun ve geniş müfredatlıdır. Hedefine hangisinin uyduğunu yazılı karşılaştırırız.'),
            ('Dil okulundan sonra mı başlamalıyım?', 'Dil seviyen programın giriş şartının altındaysa dil okulu ile sertifikayı zincirleme planlamak mantıklı olur.'),
            ('Mezuniyet sonrası çalışma hakkı var mı?', 'Ülkeye ve programa göre değişir; garanti verilmez, resmi kaynaklardan doğrulanır.')]),
        dict(kind='related', items=[
            ('map-pin', 'Kanada’da sertifika', 'College, co-op ve PGWP beklentisi.', P + 'sertifika/kanada/'),
            ('briefcase', 'Work & Study', 'Eğitimle birlikte çalışma modelleri.', P + 'work-study/overview/'),
            ('library', 'Yüksek lisans', 'Daha uzun akademik yol.', P + 'yuksek-lisans/hub/')]),
    ]))

# ---------------------------------------------------------------- sertifika/kanada
PB.append(dict(
    path='sertifika/kanada/', nav='cert',
    title='Kanada’da sertifika ve college programları', meta='Kanada’da college certificate, diploma, co-op ve PGWP beklentileri; dil, bütçe, eyalet seçimi ve kariyer hedefiyle birlikte değerlendirme.',
    crumbs=[('Sertifika', P + 'sertifika/hub/'), ('Kanada', None)], kicker='Ülke rehberi · Sertifika',
    h1='Kanada’da sertifika: program kariyer planına uymalı.',
    lede='College sistemi uygulamalı ve sektör odaklı programlar sunar. Biz programın hedefinle gerçekten örtüşüp örtüşmediğine, PGWP beklentisine ve co-op yapısına tek tek bakıyoruz.',
    cta2=('Rehbere geç', '#icerik'), flag='ca', photo=PH['path'], photo_alt='Campus Global küpünün açık köşesinde, denize inen bir patika (örnek görsel)',
    program='Diploma ve sertifika', country='Kanada', chips=[('award', 'Certificate, diploma'), ('briefcase', 'Co-op'), ('compass', 'PGWP kontrolü')],
    form=dict(h2='Kanada planını birlikte kuralım', lede='Eğitim geçmişini, hedef alanını ve bütçeni yaz; programın PGWP ve co-op yapısını birlikte kontrol edelim.', photo=PH['path']),
    blocks=[
        dict(kind='facts', id='icerik', items=[('4 program adı', 'certificate, diploma, advanced diploma, graduate certificate'), ('Co-op', 'programa entegre staj dönemi; iş garantisi değil'), (V('program ücreti'), 'kuruma ve programa göre değişir')]),
        dict(kind='article', join=True, sections=[
            sec('model', 'Kanada college ve sertifika modeli', ps('College programları certificate, diploma, advanced diploma ya da graduate certificate gibi farklı isimlerle sunulur. Certificate daha kısa ve belirli bir alana odaklıdır; diploma daha uzun ve geniş müfredatlı olabilir. Graduate certificate genellikle önceki bir lisans üzerine kurulur.',
                                            'Seviye, giriş şartı ve mezuniyet çıktısı kurumdan kuruma değişir. Aynı “business certificate” adı altında biri çok temel bir giriş eğitimi, biri yoğun proje ve sektör uygulaması sunabilir; bu yüzden ders listesi, haftalık yük ve mezun profili dikkatle okunur.')),
            sec('pgwp', 'PGWP, co-op ve çalışma beklentisi', ps('PGWP uygunluğu her program için otomatik değildir. Kurumun statüsü, program süresi, eğitim seviyesi, tam zamanlı öğrenci statüsü ve güncel IRCC kriterleriyle birlikte değerlendirilir; okul broşürü yetmez, resmi uygunluk kaynağı kontrol edilir.',
                                               'Co-op, programa entegre staj ya da iş deneyimi dönemidir ve sektörü tanımana yardımcı olabilir; iş garantisi değildir. Bazı kurumlar yerleştirme desteği verir, bazıları öğrenciden aktif başvuru bekler. Bu detay sözleşmede ve kariyer merkezi bilgisinde netleşmeli.') +
                 note('<strong>Doğrulama gerekir:</strong> PGWP ve çalışma konularında kesin hak dili kullanmayız. Güncel kurallar resmi kaynaktan teyit edilir.', 'scale', True)),
            sec('eyalet', 'Eyalet, şehir ve program seçimi', ps('Ontario, British Columbia, Alberta, Manitoba ya da Atlantic Canada sektör yapısı, yaşam gideri, iklim ve okul çeşitliliğiyle farklılaşır. Büyük şehirler daha geniş network sunabilir ama konaklama pahalıdır; küçük şehirlerde maliyet yönetimi kolaylaşabilir ama sektör çeşitliliği azalabilir.',
                                               'Teknoloji, healthcare support, hospitality ya da supply chain gibi alanların her şehirde aynı karşılığı yoktur; eğitim planı mezuniyet sonrası hedefle birlikte bölgesel düşünülmelidir.')),
            sec('butce', 'Dil, kabul ve bütçe planı', ps('Dil şartı program seviyesine göre değişir; IELTS, TOEFL, PTE ya da okul içi sınav kabul edilebilir. Seviye yeterli değilse Kanada’da dil okulu ya da pathway seçenekleri değerlendirilir.') + tbl(
                ['Kalem', 'Tutar', 'Not'], [('Eğitim ücreti', V('program ücreti'), 'Tüm süreye göre planlanır'), ('Konaklama', V('aylık konaklama'), 'Şehir ve tipe göre'), ('Sağlık sigortası', V('sigorta bedeli'), 'Eyalete göre'), ('Kitap, ulaşım, kışlık giysi', V('ek masraflar'), 'Ayrı satırda'), ('Vize masrafları ve iş arama dönemi', V('vize ve iş arama bütçesi'), 'Tampon bırakılır')], 'Kanada bütçe kalemleri') +
                ps('Mali hazırlık yalnızca ilk dönem ödemesine göre değil, tüm eğitim süresine göre yapılır.')),
            sec('plan', 'Campus Global ile Kanada planı', ps('Hedefini, eğitim geçmişini, bütçeni, dil seviyeni ve uzun vadeli ülke planını birlikte analiz ederiz. Programın PGWP beklentisi, co-op yapısı ve kurum statüsü ayrı ayrı kontrol edilir.')),
        ]),
        dict(kind='steps', id='surec', title='Kanada sertifika yolu', steps=[
            ('Hedef ve alan', 'Business, IT, hospitality, healthcare support gibi alan ve kariyer hedefi netleşir.', 'Yazılı hedef özeti'),
            ('Program ve eyalet', 'Program seviyesi, eyalet ve şehir birlikte seçilir; co-op ve PGWP beklentisi işaretlenir.', 'Kısa liste'),
            ('Dil ve kabul', 'Dil testi ya da pathway kararı; kabul evrakı ve ön ödeme.', 'Kabul takvimi'),
            ('Vize dosyası', 'Kabul mektubu, finans kanıtı ve resmi kaynaklarla doğrulanmış evrak seti.', 'Vize evrak kontrolü'),
            ('Varış ve kariyer', 'Konaklama, sigorta ve ilk dönem; kariyer merkezi ve co-op başvuru takvimi.', 'Varış ve kariyer rehberi')], assure=STD_ASSURE),
        dict(kind='faq', id='sss', items=[
            ('PGWP her programda var mı?', 'Hayır. Uygunluk; kurumun statüsü, program süresi, eğitim seviyesi ve güncel IRCC kriterlerine bağlıdır. Seçimden önce resmi kaynaktan doğrulanır.'),
            ('Co-op iş garantisi mi?', 'Hayır. Co-op staj ya da iş deneyimi dönemidir; bazı kurumlar yerleştirme desteği verir, bazıları aktif başvuru bekler.'),
            ('Dil seviyem yetmezse ne olur?', 'Kanada’da dil okulu ya da pathway seçenekleriyle ilerlenebilir; sertifika ile zincirleme planlanır.')]),
        dict(kind='related', items=[
            ('award', 'Sertifika: tüm ülkeler', 'Program tipleri, giriş şartı ve maliyet kalemleri.', P + 'sertifika/hub/'),
            ('languages', 'Dil okulları', 'Kanada’da ya da başka ülkede dil hazırlığı.', P + 'dil-okullari/hub/'),
            ('briefcase', 'Work & Study', 'Çalışma izinli eğitim modelleri.', P + 'work-study/overview/')]),
    ]))

# ---------------------------------------------------------------- work-study/overview
PB.append(dict(
    path='work-study/overview/', nav='ws',
    title='Work & Study nedir?', meta='Work & Study: dil okulu ya da mesleki programla birlikte yarı zamanlı veya yapılandırılmış iş bileşeni. Ülkeye göre farklar, modeller, riskler ve kontrol listesi.',
    crumbs=[('Work & Study', None)], kicker='Work & Study · Genel bakış',
    h1='Work & Study: önce eğitim, sonra ülkenin izin verdiği çerçevede iş.',
    lede='Çalışarak masrafı karşılamaktan fazlası: doğru kurulduğunda dil gelişimi, uluslararası deneyim ve özgüven aynı plana girer. Hangi ülkede hangi modelin gerçekçi olduğunu birlikte yazıyoruz.',
    cta2=('Rehbere geç', '#icerik'), photo=PH['sea'], photo_alt='Campus Global küpünün açık köşesinde, deniz ve dağ manzarasına karşı oturan bir grup genç (örnek görsel)',
    program='Work & Study', chips=[('briefcase', 'Eğitim + iş'), ('shield-check', 'Güvenli bütçe'), ('compass', 'Ülkeye göre model')],
    form=dict(h2='Work & Study planını birlikte kuralım', lede='Hedefini, bütçeni ve süreni yaz; çalışma beklentini gerçekçi bir takvime yerleştirelim.', photo=PH['sea']),
    blocks=[
        dict(kind='facts', id='icerik', items=[('Önce eğitim', 'çalışma, kayıt ve vize sınıfına bağlıdır'), ('5 ülke', 'Avustralya, İrlanda, Kanada, Malta, Dubai'), ('Güvenli bütçe', 'gelirsiz de sürdürülebilir olmalı')]),
        dict(kind='article', join=True, sections=[
            sec('tanim', 'Tanım', ps('Work & Study, yurtdışında kayıtlı bir eğitim programına devam ederken ülkenin izin verdiği çerçevede yarı zamanlı çalışma, staj, co-op ya da iş deneyimi bileşenini planlamaktır. Ana unsur eğitimdir: dil okulu, mesleki sertifika, VET / college programı ya da pathway bu çatı altına girebilir.',
                                       'Çalışma tarafı; eğitim kaydı, vize sınıfı, program süresi ve kurum onayıyla bağlantılıdır. Bu yüzden bir broşürdeki “iş imkânı” ifadesi tek başına bir hak anlamına gelmez. Önce eğitim hedefi netleşir: İngilizce seviyesini yükseltmek, mesleki deneyim kazanmak ya da lisansa geçiş altyapısı kurmak.')),
            sec('modeller', 'Yaygın modeller', ps('En yaygın model, dil ya da akademik programa devam ederken ülke kurallarına uygun yarı zamanlı çalışmadır. Tatil dönemleri, dönem içi ders zamanı ve staj dönemi farklı kurallarla yönetilebilir.',
                                                 'Bir diğer model, co-op, internship ya da placement içeren yapılandırılmış programlardır; özellikle Kanada gibi ülkelerde co-op ayrı izin ya da program şartı gerektirebilir. Mesleki İngilizce ile iş deneyimini birleştiren kurum programlarında sözleşme ve beklenti yönetimi ayrıca okunur.')),
            sec('kimler', 'Kimler için mantıklı?', ps('Dilini pratik ortamda geliştirmek isteyenler, mezuniyet öncesi uluslararası deneyim eklemek isteyen öğrenciler, kariyer geçişi düşünen genç profesyoneller ve ileride lisans ya da yüksek lisans planlayan adaylar için anlamlı olabilir.') + bl([
                '<strong>Risk artar:</strong> Yalnızca yüksek gelir beklentisiyle hareket edenlerde.', '<strong>Risk artar:</strong> İlk aydan tam zamanlı çalışacağını varsayanlarda.', '<strong>Risk artar:</strong> Konaklama bütçesini çalışma gelirine bağlayanlarda.'])),
            sec('risk', 'Planlama ve riskler', ps('Biz önce “güvenli bütçe”yi, sonra “eğitim ve iş dengesi”ni konuşuruz. Güvenli bütçe, çalışma geliri hiç gelmese de planı ayakta tutacak tutardır.') + note('İş bulma garanti değildir; adayın İngilizce seviyesi, CV hazırlığı, vardiya esnekliği ve sezon uyumu sonucu belirler.', 'info')),
            sec('kontrol', 'Kontrol listesi', ps('Karar vermeden önce şu başlıklara yazılı yanıt arayın.') + tk([
                'Eğitim kaydı ve vize sınıfı çalışmaya izin veriyor mu?', 'Haftalık ders saati ve devam zorunluluğu çalışma saatleriyle çakışıyor mu?', 'Gelir hiç gelmese de ilk aylık bütçe karşılanıyor mu?', 'Konaklama ve sözleşme koşulları (depozito, iptal) net mi?', 'Resmi kaynaklar ve okulun öğrenci işleriyle teyit edildi mi?'])),
        ]),
        dict(kind='dests', id='ulkeler', title='Hangi ülkede?', intro='Her ülke farklı eğitim modeli, vize statüsü ve iş piyasası sunar.', tiles=[
            ('au', 'Avustralya', 'Work & Study', P + 'work-study/avustralya/'), ('ie', 'İrlanda', 'Work & Study', P + 'work-study/irlanda/'),
            ('ca', 'Kanada', 'Work & Study, co-op', P + 'work-study/kanada/'), ('mt', 'Malta', 'Dil okulu, sezonluk iş', P + 'work-study/malta/'),
            ('ae', 'Dubai', 'Work & Study', P + 'work-study/dubai/')]),
        dict(kind='cost', id='sartlar', title='Çalışma beklentisi neye bağlı?', intro='Bu tablo bir hak listesi değil; her ülke için güncel resmi kaynakla doldurulacak kontrol başlıklarıdır.',
             headers=['Başlık', 'Durum', 'Kaynak'], rows=[
                 ('Vize sınıfı', V('ülkeye özel kural'), 'Resmi göç kurumu'),
                 ('Haftalık çalışma sınırı', V('ülkeye özel kural'), 'Resmi göç kurumu'),
                 ('Program türü ve süresi', V('kurum bilgisi'), 'Okul öğrenci işleri'),
                 ('Devam zorunluluğu', V('kurum bilgisi'), 'Okul sözleşmesi')]),
        dict(kind='steps', id='surec', title='Work & Study planı', steps=[
            ('Eğitim hedefi', 'Dil, mesleki deneyim ya da lisansa geçiş: önce eğitim hedefi yazılır.', 'Yazılı hedef'),
            ('Ülke ve program', 'Ülkenin çalışma çerçevesi, program tipi ve süresi birlikte seçilir.', 'Ülke ve program karşılaştırması'),
            ('Güvenli bütçe', 'Çalışma geliri olmadan da sürdürülebilir bütçe tablosu.', 'Kalem kalem bütçe'),
            ('Kayıt ve vize', 'Kayıt, konaklama ve vize dosyası; sözleşme ve iptal koşulları yazılı.', 'Kayıt ve vize kontrolü'),
            ('Varış ve iş arama', 'CV, vardiya esnekliği ve sezon uyumu ile iş arama hazırlığı.', 'Varış ve iş arama notu')], assure=STD_ASSURE),
        dict(kind='faq', id='sss', items=[
            ('Work & Study ile para kazanıp masrafları karşılayabilir miyim?', 'Buna güvenerek plan yapmayız. Çalışma iznine, iş bulma şansına ve sezona bağlıdır; bütçeyi gelirsiz de ayakta tutacak şekilde kurarız.'),
            ('Her ülkede çalışma hakkı aynı mı?', 'Hayır. Vize sınıfı, program süresi ve kurum onayı ülkeden ülkeye değişir; resmi kaynaklarla doğrulanır.'),
            ('Hangi program tipi uygun?', 'Dil okulu, mesleki sertifika, VET / college ya da pathway olabilir; hedefine ve ülkeye göre karar veririz.')]),
        dict(kind='related', items=[
            ('map-pin', 'Malta’da Work & Study', 'Dil programları, sezonluk iş piyasası ve takvim.', P + 'work-study/malta/'),
            ('plane', 'Work & Travel', 'Sezonluk iş + kültürel değişim: ABD J-1 hattı.', P + 'work-travel/overview/'),
            ('award', 'Diploma ve sertifika', 'Eğitim bileşeni için meslek programları.', P + 'sertifika/hub/')]),
    ]))

# ---------------------------------------------------------------- work-study/malta
PB.append(dict(
    path='work-study/malta/', nav='ws',
    title='Malta Work & Study', meta='Malta’da Work & Study senaryoları: akredite dil okulları, çalışma çerçevesi, konaklama ve Avrupa bağlantısı. Süre ve takvim planlama notları.',
    crumbs=[('Work & Study', P + 'work-study/overview/'), ('Malta', None)], kicker='Ülke rehberi · Work & Study',
    h1='Malta Work & Study: küçük ada, sınırlı ve sezonluk piyasa.',
    lede='Kompakt yaşam düzeni ve Avrupa’ya yakınlık kısa ve orta süreli dil planlarında öne çıkar. Ada ölçeği günlük hayatı kolaylaştırırken iş piyasasını da daha sınırlı ve sezonluk yapar; ikisini birlikte tartıyoruz.',
    cta2=('Rehbere geç', '#icerik'), flag='mt', photo=PH['flags'], photo_alt='Campus Global küpünün açık köşesinde, renkli bayraklarla süslü kafeleri olan tarihi bir sokak (örnek görsel)',
    program='Work & Study', country='Malta', chips=[('languages', 'Akredite dil okulları'), ('calendar-days', '12 hafta ve üzeri planlar'), ('home', 'Sezon baskısı')],
    form=dict(h2='Malta planını birlikte kuralım', lede='Süreni, bütçeni ve İngilizce seviyeni yaz; Malta’nın sana gerçekten uyup uymadığını birlikte değerlendirelim.', photo=PH['flags']),
    blocks=[
        dict(kind='facts', id='icerik', items=[('Akredite okullar', 'genel, yoğun, sınav ve iş İngilizcesi'), ('12 ve 24+ hafta', 'iki farklı hedefe hizmet eden süre planı'), ('Sezonluk piyasa', 'turizm ağırlıklı, ilan hacmi sınırlı')]),
        dict(kind='article', join=True, sections=[
            sec('dil', 'Dil programları', ps('Malta, İngilizce dil okullarıyla güçlü bilinen bir destinasyon. Genel, yoğun, sınav hazırlığı ya da iş İngilizcesi gibi farklı hedeflere göre seçilebilir.',
                                             'Work & Study planında haftalık ders saati, kurs yoğunluğu ve boş zaman dengesi önemlidir. Kısa programlarda öğrenme hedefi daha net olmalı; uzun programlarda çalışma, konaklama ve sosyal uyum birlikte planlanır.')),
            sec('yasam', 'Yaşam ve iş piyasası', ps('Yaşam kompakt görünse de konaklama, özellikle yaz ve turizm dönemlerinde bütçeyi zorlayabilir. Öğrenci yurdu, paylaşımlı ev ya da homestay seçenekleri konum ve sözleşme şartları açısından karşılaştırılır.',
                                                    'İş piyasasında turizm, hospitality, perakende ve müşteri ilişkileri öne çıkabilir. Ama iş bulma garanti değildir; İngilizce seviyen, CV hazırlığın, vardiya esnekliğin ve sezon uyumun sonucu belirler.') + note('<strong>Büyük resim:</strong> “Küçük ülkede kolay uyum” avantajı ile “sınırlı ilan hacmi ve yaz dönemi konaklama baskısı” birlikte düşünülür.', 'info')),
            sec('avrupa', 'Avrupa bağlantısı', ps('Malta’nın Avrupa’ya yakınlığı kısa seyahat planları için cazip olabilir; ancak seyahat hakkı, vize statüsü ve pasaport durumuna göre değişir. Öğrenci statüsüyle başka ülkelere giriş kuralları ayrıca kontrol edilir.',
                                                   'Bu bağlantı, dil eğitimi sonrası Avrupa’da lisans, yüksek lisans ya da sertifika düşünen adaylar için stratejik olabilir. Geçiş otomatik değildir; her ülkenin başvuru, dil ve vize şartı ayrı değerlendirilir.')),
            sec('takvim', 'Takvim ve süre', ps('12 haftalık yoğun bir dil planı ile 24 hafta ve üzeri planlar farklı hedeflere hizmet eder. Kısa programlarda odak dil pratiği ve kültürel deneyimdir; uzun programlarda çalışma dengesi ve konaklama sürdürülebilirliği daha önemli hale gelir.',
                                           'Başlangıç tarihini yaz sezonuna, sınav dönemine ve konaklama stoğuna göre seçmek avantaj sağlar.') + tbl(
                ['Süre planı', 'Odak', 'Dikkat'], [('12 hafta', 'Yoğun dil pratiği, kültürel deneyim', 'Kısa vadeli hedef net olmalı'), ('24 hafta ve üzeri', 'Dil, çalışma dengesi, uzun konaklama', 'Konaklama sürdürülebilirliği ve bütçe'), ('Yaz sezonu', 'Turizm ağırlıklı iş piyasası', 'Konaklama baskısı ve erken rezervasyon')], 'Malta süre planları')),
        ]),
        dict(kind='steps', id='surec', title='Malta Work & Study planı', steps=[
            ('Hedef ve süre', '12 hafta ya da daha uzun: dil hedefi ve bütçe süreyi belirler.', 'Yazılı hedef ve süre'),
            ('Okul ve program', 'Akredite okullar arasında genel, yoğun ya da sınav odaklı program seçimi.', 'Okul kısa listesi'),
            ('Konaklama ve bütçe', 'Yurt, paylaşımlı ev ya da homestay; sezon baskısına karşı erken rezervasyon.', 'Güvenli bütçe tablosu'),
            ('Kayıt ve evrak', 'Kayıt, vize statüsü kontrolü ve resmi kaynaklarla doğrulanan evrak.', 'Kayıt ve evrak kontrolü'),
            ('Varış ve iş arama', 'CV, vardiya esnekliği ve sezon uyumuyla iş arama; Avrupa sonrası planlar.', 'Varış rehberi')], assure=STD_ASSURE),
        dict(kind='faq', id='sss', items=[
            ('Malta’da çalışarak masraflarımı karşılayabilir miyim?', 'Buna güvenmeyiz. İş piyasası sınırlı ve sezonluk; çalışma hakkı statüne ve kurs tipine bağlı. Bütçeyi gelirsiz de ayakta kalacak şekilde kurarız.'),
            ('Hangi süreyi seçmeliyim?', '12 hafta daha çok dil pratiği ve deneyim odaklıdır; 24 hafta ve üzeri planlarda çalışma ve konaklama dengesi öne çıkar.'),
            ('Malta’dan sonra Avrupa’da okuyabilir miyim?', 'Mümkün olabilir ama otomatik değil; her ülkenin başvuru, dil ve vize şartı ayrı değerlendirilir.')]),
        dict(kind='related', items=[
            ('briefcase', 'Work & Study: genel bakış', 'Modeller, riskler ve kontrol listesi.', P + 'work-study/overview/'),
            ('languages', 'Malta’da dil okulu', 'Bölge seçimi, program türleri ve IELTS hazırlığı.', P + 'dil-okullari/malta/'),
            ('sun', 'Yaz okulu', 'Genç öğrenciler için kısa dil kampları.', P + 'yaz-okulu/ingiltere/')]),
    ]))

# ---------------------------------------------------------------- work-travel/overview
PB.append(dict(
    path='work-travel/overview/', nav='wt',
    title='Work & Travel nedir?', meta='Work & Travel: kültürel değişim amaçlı sezonluk iş deneyimi, ABD J-1 Summer Work Travel hattı, Work & Study ve turistik vizeden farkı, planlama ilkeleri.',
    crumbs=[('Work & Travel', None)], kicker='Work & Travel · Genel bakış',
    h1='Work & Travel: yaz tatili değil, planlı bir kültürel değişim.',
    lede='Sezonluk iş deneyimi, kültürel değişim ve sponsor süreci. En bilinen rota ABD J-1 Summer Work Travel; biz uygunluğu, bütçeyi ve takvimi önce yazıyor, sonra şehir seçiyoruz.',
    cta2=('Rehbere geç', '#icerik'), flag='us', photo=PH['nyc'], photo_alt='Campus Global küpünün açık köşesinde, arkasında New York silüeti olan iskelede duran gençler (örnek görsel)',
    program='Work & Travel', country='Amerika (ABD)', chips=[('plane', 'ABD J-1 hattı'), ('calendar-days', 'Sponsor takvimi'), ('wallet', 'Bütçe tamponu')],
    form=dict(h2='Work & Travel planını birlikte kuralım', lede='Okulunu, sınıfını ve İngilizce seviyeni yaz; uygunluk ve takvim için danışmanın seni arasın.', photo=PH['nyc']),
    blocks=[
        dict(kind='facts', id='icerik', items=[('J-1 Summer Work Travel', 'Türkiye’den en sık gidilen hat'), ('DS-2019 ve SEVIS', 'sponsor süreci ve kayıt adımları'), (V('paket ücreti'), 'dahil kalemler sözleşmede ayrı okunur')]),
        dict(kind='article', join=True, sections=[
            sec('kapsam', 'Programın kapsamı', ps('Tipik bir Work & Travel sürecinde sponsor onayı, iş ya da iş bankası modeli, SEVIS kaydı, DS-2019 formu, konsolosluk ve vize adımları, varış öncesi oryantasyon, konaklama ve sigorta birlikte yönetilir. Hangi kalemlerin paket ücretine dahil olduğu her zaman aynı değildir; sözleşmede ayrıca okunmalı.',
                                          'Kültürel değişim yönü de önemli: sezonluk iş yalnızca gelir değil; müşteri iletişimi, vardiya disiplini ve günlük İngilizce pratiği açısından deneyim sunar. İş koşulları, haftalık saat, bahşiş, konaklama ve vardiya düzeni lokasyona göre değişir.')),
            sec('abd', 'ABD Summer Work Travel hattı', ps('ABD’de Work & Travel denince çoğu aday J-1 Summer Work Travel programıyla karşılaşır. Program süresi, DS-2019 üzerindeki tarihler, sponsor kuralları ve işveren bildirimleri çalışma ve seyahat esnekliğini belirler.',
                                                       'İş seçimi genellikle hospitality, eğlence parkları, perakende ve yiyecek-içecek alanlarında yoğunlaşır; ama her iş uygun değildir. Sponsorun onaylamadığı ya da güvenlik ve mevzuat açısından riskli görülen roller program dışı kalabilir.') + bl([
                '<strong>Otel ve konaklama:</strong> Müşteri iletişimi yüksek, vardiyalı roller.', '<strong>Eğlence parkları:</strong> Ayakta ve açık havada, yoğun sezon.', '<strong>Perakende ve yiyecek-içecek:</strong> Hızlı tempolu, müşteri odaklı işler.'])),
            sec('fark', 'Work & Study ve turistik vizeden farkı', ps('Work & Study eğitim statüsü, ders devamı ve program süresi üzerinden ilerler. Work & Travel çoğu zaman sezonluk iş ve kültürel değişim çizgisine dayanır. Turistik ya da ziyaretçi statüsünde çalışmak ise genellikle yasaktır ve ciddi statü riski taşır.') + note('Work & Travel bir “tatil” hissi taşıyabilir; ama sponsor raporlaması, adres bildirimi, iş yeri kuralları, sigorta ve dönüş yükümlülükleri vardır. Statüyü korumak deneyimin kendisi kadar önemli.', 'info')),
            sec('ilke', 'Planlama ilkeleri', ps('Başlangıçta program şartları, takvim, bütçe ve iş alanları birlikte okunur. Önce iş lokasyonuna karar verip bütçe ve vize takvimini sonra düşünmek; geç randevu, pahalı uçuş ya da konaklama baskısı gibi sorunlar yaratır.',
                                           'Biz önce uygunluk ve hedefi netleştiririz; ardından sponsor ve iş modeli, belge seti, bütçe ve zaman çizelgesini puanlarız.') + tbl(
                ['Kalem', 'Tutar', 'Not'], [('Program ücreti', V('paket ücreti'), 'Hangi kalemlerin dahil olduğu sözleşmede'), ('Vize ve SEVIS', V('vize ve SEVIS masrafı'), 'Resmi kaynaktan doğrulanır'), ('Uçuş', V('uçuş bedeli'), 'Erken planla'), ('İlk ay ve tampon bütçe', V('tampon bütçe'), 'İş başlamadan önceki dönem')], 'Work & Travel bütçe kalemleri')),
        ]),
        dict(kind='steps', id='surec', title='Work & Travel yol haritası', steps=[
            ('Uygunluk', 'Öğrencilik durumu, takvim ve İngilizce seviyesi sponsor şartlarına göre kontrol edilir.', 'Uygunluk özeti'),
            ('Sponsor ve iş', 'Sponsor, iş ya da iş bankası modeli ve iş alanı seçilir.', 'Sponsor ve iş seçimi'),
            ('Belgeler', 'DS-2019, SEVIS ve belge seti; isim, tarih ve pasaport bilgileri tutarlı hazırlanır.', 'Belge kontrol listesi'),
            ('Vize', 'Konsolosluk randevusu, mülakat hazırlığı ve mali durum dosyası.', 'Randevu ve mülakat notu'),
            ('Varış ve program', 'Oryantasyon, konaklama, sigorta; program boyunca ulaşabileceğin hat.', 'Varış rehberi')], assure=STD_ASSURE),
        dict(kind='faq', id='sss', items=[
            ('Work & Travel her ülkede aynı mı?', 'Hayır. İfade her ülkede aynı vize, iş modeli ya da süreyi anlatmaz. Türkiye’den en sık gidilen hat ABD J-1 Summer Work Travel’dır.'),
            ('Turist vizesiyle çalışabilir miyim?', 'Genellikle hayır; ziyaretçi statüsünde çalışmak yasak olabilir ve ciddi statü riski taşır.'),
            ('İş garantisi var mı?', 'Hayır. İş koşulları, saatler ve vardiya lokasyona göre değişir; sponsor onayı gerekir.')]),
        dict(kind='related', items=[
            ('clipboard-list', 'Work & Travel şartları', 'Yaş, öğrencilik, İngilizce seviyesi ve evrak beklentisi.', P + 'work-travel/sartlar/'),
            ('briefcase', 'Work & Study', 'Eğitim statüsüyle çalışma modelleri.', P + 'work-study/overview/'),
            ('library', 'ABD’de yüksek lisans', 'Akademik bir ABD rotası için.', P + 'yuksek-lisans/abd/')]),
    ]))

# ---------------------------------------------------------------- work-travel/sartlar
PB.append(dict(
    path='work-travel/sartlar/', nav='wt',
    title='Work & Travel şartları', meta='Work & Travel şartları: yaş, öğrencilik durumu, İngilizce seviyesi, sponsor uygunluğu ve temel evrak beklentileri. ABD J-1 SWT çizgisi için güvenli kontrol listesi.',
    crumbs=[('Work & Travel', P + 'work-travel/overview/'), ('Şartlar', None)], kicker='Work & Travel · Şartlar',
    h1='Work & Travel şartları: sponsorun listesi esas.',
    lede='Uygunluk yalnızca yaş ya da öğrencilik sorusuyla bitmez. Sponsorun kabul kriteri, okul statüsü, dönem takvimi ve İngilizce seviyesi birlikte okunur; biz bunu sade bir kontrol listesine çeviriyoruz.',
    cta2=('Şartlara geç', '#icerik'), flag='us', photo=PH['airport'], photo_alt='Campus Global küpünün açık köşesinde, havalimanında yan yana yürüyen iki kişi (örnek görsel)',
    program='Work & Travel', country='Amerika (ABD)', chips=[('user-check', 'Öğrencilik'), ('languages', 'İngilizce'), ('file-text', 'Evrak')],
    form=dict(h2='Uygunluğunu birlikte kontrol edelim', lede='Okulunu, sınıfını ve takvimini yaz; sponsor şartlarına göre uygunluğunu danışmanın kontrol etsin.', photo=PH['airport']),
    blocks=[
        dict(kind='facts', id='icerik', items=[('Sponsora göre değişir', 'yaş ve aktif öğrencilik tanımı sponsorun güncel şartnamesinde'), ('Evrak tutarlılığı', 'isim, doğum tarihi ve pasaport bilgisi birebir uyumlu'), ('Resmi kararlar', 'nihai kabul sponsor ve resmi makamlardadır')]),
        dict(kind='article', join=True, lead='Bu sayfa hukuki ya da resmi vize tavsiyesi değildir. Rolümüz; mevcut profilini, belge setini ve başvuru zamanlamanı şeffaf biçimde değerlendirmene yardımcı olmak.', sections=[
            sec('kimlik', 'Kimlik ve öğrencilik', ps('ABD SWT tarafında tipik beklenti, adayın üniversite ya da dengi bir yükseköğretim programında aktif öğrenci olması ya da sponsorun kabul ettiği sınırlı mezuniyet penceresine girmesidir. “Öğrenciyim” demek tek başına yeterli olmayabilir; kayıt türü, ders devamı, transkript ve akademik takvim de istenebilir.',
                                          'Yaş üst sınırı ve aktif öğrencilik tanımı sponsora göre farklılaşabilir. Bu yüzden genel broşüre değil, başvurulacak sponsorun güncel şartnamesine bakılır. Hazırlık, açık öğretim, yatay geçiş, dondurulmuş kayıt ya da yeni mezuniyet ayrı değerlendirilir.')),
            sec('dil', 'Dil ve mülakat', ps('Resmi dil sınavı her sponsor için zorunlu olmayabilir; ama işveren ve sponsor görüşmelerinde kendini temel düzeyde ifade etmen beklenir. İş güvenliği talimatlarını, vardiya değişikliklerini, müşteri sorularını ve acil durum cümlelerini anlamak program başarısı için kritik.',
                                       'İngilizcen düşükse hedef iş alanı da dikkatle seçilir: yoğun müşteri iletişimi isteyen roller ile arka plan operasyon rolleri aynı iletişim yükünü taşımaz.')),
            sec('evrak', 'Evrak ve mali ispat', ps('Temel set şunlardan oluşur. Konsolosluk aşamasında mali durum, Türkiye ile bağlar ve program sonrası dönüş planı da sorgulanabilir; bu yüzden bütçe özeti sadece para hesabı değil, dosya tutarlılığıdır.') + tk([
                'Öğrenci belgesi ve transkript', 'Pasaport ve biyometrik fotoğraf', 'Sponsor formları', 'Varsa iş teklifi evrakı', 'Mali durum özeti']) +
                  note('<strong>Tutarlılık kuralı:</strong> İsim-soyisim yazımı, doğum tarihi, okul adı ve pasaport numarası belgelerde birebir aynı olmalı. Küçük bir yazım hatası DS-2019, SEVIS ve randevu adımlarında zaman kaybettirir. Evrakı tek PDF klasöründe ve fiziksel kopya olarak düzenlemek süreci hızlandırır.', 'file-check')),
            sec('saglik', 'Sağlık ve davranış kuralları', ps('Seyahat sigortası, sağlık beyanı, aşı ve sağlık formları ile iş güvenliği eğitimleri programa göre değişebilir. Bazı işlerde ayakta çalışma, sıcak ortam, ağır kaldırma ya da uzun vardiya gibi fiziksel beklentiler olabilir; sağlık durumunu dürüstçe değerlendirmek gerekir.',
                                                   'Önceki vize retleri, disiplin kayıtları ya da adli süreçler varsa bunların gizlenmesi değil, doğru ele alınması önemlidir. Biz hangi bilgilerin sponsora ya da resmi formlara nasıl hazırlanacağını süreç disipliniyle takip ederiz; karar merciinin yerine geçmeyiz.')),
        ]),
        dict(kind='steps', id='surec', title='Başvuru öncesi sıra', intro='Şartları kontrol ederken izlediğimiz sıra.', steps=[
            ('Sponsor şartnamesi', 'Başvurulacak sponsorun güncel yaş, öğrencilik ve takvim şartı okunur.', 'Uygunluk notu'),
            ('Öğrencilik belgeleri', 'Kayıt türü, ders devamı, transkript ve akademik takvim doğrulanır.', 'Öğrenci belge seti'),
            ('Dil hazırlığı', 'Sponsor ve işveren görüşmesi için temel İngilizce ve hedef iş alanı eşleştirilir.', 'Dil hazırlık planı'),
            ('Evrak tutarlılığı', 'İsim, doğum tarihi ve pasaport bilgileri belgeler arasında karşılaştırılır.', 'Tutarlılık kontrolü'),
            ('Sağlık ve beyan', 'Sigorta, sağlık beyanı ve geçmişe dair bilgiler doğru biçimde hazırlanır.', 'Beyan hazırlık notu')], assure=STD_ASSURE),
        dict(kind='faq', id='sss', items=[
            ('Yaş sınırı var mı?', 'Sponsora göre değişir. Önce başvurulacak sponsorun güncel şartnamesine bakılır; genel broşür yeterli bir kaynak değildir.'),
            ('Mezun olursam başvurabilir miyim?', 'Bazı sponsorlar sınırlı bir mezuniyet penceresini kabul eder. Durumun sponsora göre ayrı değerlendirilir.'),
            ('İngilizce sınavı gerekli mi?', 'Resmi sınav her sponsorda zorunlu olmayabilir; ama sponsor ve işveren görüşmesinde temel düzeyde kendini ifade etmen beklenir.')]),
        dict(kind='related', items=[
            ('plane', 'Work & Travel: genel bakış', 'Programın kapsamı ve J-1 Summer Work Travel hattı.', P + 'work-travel/overview/'),
            ('briefcase', 'Work & Study', 'Eğitim statüsüyle çalışmak istiyorsan.', P + 'work-study/overview/'),
            ('map-pin', 'Ofislerimiz', 'Yüz yüze görüşme için en yakın ofis.', P + 'iletisim/')]),
    ]))

# ---------------------------------------------------------------- iletisim
PB.append(dict(
    path='iletisim/', nav=None,
    title='İletişim', meta='Campus Global iletişim: İstanbul, Ankara, İzmir, Bursa, Antalya ve Adana ofisleri, telefon 0212 909 20 34, e-posta ve ücretsiz danışmanlık formu.',
    crumbs=[('İletişim', None)], kicker='İletişim',
    h1='Bize ulaşmanın en kısa yolu.',
    lede='Aramak, yazmak ya da ofise gelmek: hangisi sana yakınsa. Hafta içi gelen formlara aynı gün dönüyoruz; çevrimiçi görüşme de olur.',
    cta2=('Ofisleri gör', '#ofisler'), photo=PH['dil'], photo_alt='Campus Global küpünün açık köşesinde, bir masa etrafında sohbet eden gençler (örnek görsel)',
    program=None, chips=[('phone', '0212 909 20 34'), ('clock', 'Hafta içi 09:00-18:30'), ('map-pin', '6 ofis')],
    form=dict(h2='Formu doldur, seni arayalım', lede='Dört kısa alan ve bir onay. Hafta içi gelen formlara aynı gün dönüyoruz.', photo=PH['dil']),
    blocks=[
        dict(kind='cards', id='kanallar', title='En hızlı yol hangisi?', intro='Üç kanaldan istediğini seç.', cards=[
            ('phone', 'Telefon', '<a href="tel:+902129092034"><strong>0212 909 20 34</strong></a><br>Hafta içi 09:00-18:30', ''),
            ('mail', 'E-posta', '<a href="mailto:info@campusglobal.com.tr"><strong>info@campusglobal.com.tr</strong></a><br>Sorunuzu ve ilgilendiğiniz programı yazın', ''),
            ('message-circle', 'WhatsApp', V('WhatsApp hattı') + '<br>Dil okulu, yaz okulu, üniversite ve yüksek lisans için ayrı hatlar', '')]),
        dict(kind='offices', id='ofisler', title='Ofislerimiz', intro='Yüz yüze görüşmek istersen en yakın ofiste buluşalım; randevu için önce ara ya da formu doldur.', items=[
            ('İstanbul', 'Merkez', V('adres'), 'Hafta içi 09:00-18:30'),
            ('Ankara', 'Çankaya', 'Barbaros, Tunalı Hilmi Cad. No:81, Yavuz İş Merkezi 5. Kat D:9, 06660 Çankaya/Ankara', 'Hafta içi 09:00-18:30'),
            ('İzmir', 'Alsancak', V('adres'), 'Hafta içi 09:00-18:30'),
            ('Bursa', 'Nilüfer', V('adres'), 'Hafta içi 09:00-18:30'),
            ('Antalya', 'Konyaaltı', V('adres'), 'Hafta içi 09:00-18:30'),
            ('Adana', 'Seyhan', V('adres'), 'Hafta içi 09:00-18:30')]),
        dict(kind='related', id='baglantilar', title='Önce programa göz at', intro='Hangi program sana uygun, henüz karar vermediysen buradan başla.', items=[
            ('languages', 'Dil okulları', 'Ülke, okul, süre ve konaklama.', P + 'dil-okullari/hub/'),
            ('graduation-cap', 'Üniversite', 'Liseden sonra yurtdışında lisans.', P + 'universite/hub/'),
            ('library', 'Yüksek lisans', 'Master, MBA ve doktora.', P + 'yuksek-lisans/hub/')]),
    ]))

NOT_FOUND = dict(
    title='Bu sayfa önizlemede yok', meta='Bu sayfa henüz önizlemeye eklenmedi. Hazır sayfalara ana sayfadan ve aşağıdaki listeden ulaşabilirsin.',
    h1='Bu sayfa önizlemeye henüz eklenmedi.', lede='Canlı sitede olan bu adres, bu tasarım önizlemesinde yok. Aşağıdan hazır olan 17 sayfaya ya da ana sayfaya geçebilirsin.',
    photo=PH['sea'], photo_alt='Campus Global küpünün açık köşesinde, deniz ve dağ manzarasına karşı oturan bir grup genç (örnek görsel)',
    routes=dict(kind='routes', id='sayfalar', title='Hazır sayfalar', intro='Önizlemede bulunan tüm sayfalar.', groups=[
        ('Dil okulları', [('Dil okulları', P + 'dil-okullari/hub/'), ('Malta', P + 'dil-okullari/malta/')]),
        ('Üniversite', [('Üniversite', P + 'universite/hub/'), ('Almanya', P + 'universite/almanya/')]),
        ('Yüksek lisans', [('Yüksek lisans', P + 'yuksek-lisans/hub/'), ('ABD', P + 'yuksek-lisans/abd/')]),
        ('Lise', [('Genel bakış', P + 'lise/overview/'), ('ABD', P + 'lise/abd/')]),
        ('Yaz okulu', [('İngiltere', P + 'yaz-okulu/ingiltere/'), ('Güvenlik ve sigorta', P + 'yaz-okulu/guvenlik/')]),
        ('Sertifika', [('Sertifika', P + 'sertifika/hub/'), ('Kanada', P + 'sertifika/kanada/')]),
        ('Work & Study', [('Genel bakış', P + 'work-study/overview/'), ('Malta', P + 'work-study/malta/')]),
        ('Work & Travel', [('Genel bakış', P + 'work-travel/overview/'), ('Şartlar', P + 'work-travel/sartlar/')]),
        ('Ana sayfa ve iletişim', [('Ana sayfa', P), ('İletişim', P + 'iletisim/')])]))
