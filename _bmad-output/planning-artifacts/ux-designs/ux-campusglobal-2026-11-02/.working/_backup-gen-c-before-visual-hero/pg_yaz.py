from lib import *

P = PFX


def page_yaz_ingiltere():
    keys = ['yaz_gb', 'yaz_mt', 'veli']
    main = crumbs([('Yaz okulu', P + 'yaz-okulu/ingiltere/'), ('İngiltere', None)])
    main += hero(
        'İngiltere’de bir yaz: dil de kültür de bir arada.',
        'Londra mı, üniversite şehri mi, deniz kenti mi? Yaş grubunu, bütçeyi, gezi dengesini ve konaklama güvenliğini birlikte tartalım. Önce yazı geçirenlerin hikâyelerine bak.',
        keys, 'Yaz okuluna gidenlerin hikâyeleri',
        [trust_item('users', 'Yaş grubuna göre ayrı program, veliler için ayrı yol'), TRUST_ICEF],
        pill='Yaz okulu · İngiltere')
    main += section(
        head_with_id('facts-title', 'İngiltere yaz okulu kısaca', 'Aynı adı taşıyan programlar çok farklı olabilir; o yüzden yan yana koyuyoruz.') +
        '\n      <div class="mt-8">' + facts([
            ('4', 'program yapısı: şehir merkezi okulu, üniversite kampüsü, deniz kenti kampı, sınav odaklı kurs'),
            ('3', 'yaş grubu: çocuk, genç ve yetişkin programları ayrı kurgulanır'),
            ('IELTS', 'tazeleme modülü seçilebilir'),
            (ph('haftalık program ücreti'), 'gezi ve konaklama kalemleriyle birlikte yazılı'),
        ]) + '</div>', labelledby='facts-title')
    main += chooser_section(
        'yazch', 'Nasıl bir yaz istiyorsun?',
        'Şehir seçimi günlük akışı da fiyatı da değiştirir. Birine dokun, ne anlama geldiğini görelim.',
        'Yazını nerede geçirmek istersin?',
        [
            ('landmark', 'Londra', 'Müze, tiyatro, şehir yürüyüşleri',
             detail('Bağlantıları güçlüdür ve program zengindir. Yoğunluk, ulaşım süresi ve maliyet daha yüksek olabilir.')),
            ('waves', 'Deniz kenti ve küçük şehirler', 'Daha sakin tempo, kampüs hissi',
             detail('Brighton, Bournemouth ya da küçük üniversite şehirleri daha sakin bir tempo ve daha dengeli bir bütçe sunabilir.')),
            ('graduation-cap', 'Üniversite şehri', 'Tarihî kampüs atmosferi',
             detail('Oxford çevresi gibi üniversite şehirleri kampüs atmosferini ve dil programını birleştirir.')),
            ('clipboard-check', 'Sınav odaklı yaz', 'IELTS için speaking ve writing pratiği',
             detail('Lise sonu ya da üniversite hazırlığındaki öğrenciler için yaz, speaking ve writing pratiğini artırmak için iyi bir pencere olabilir. Deneme sınavı, writing correction ve sınav kayıt sorumluluğunu baştan sorarız.')),
        ])
    main += section(
        head_with_id('dest-title', 'Başka ülkelerde de yaz okulu var', 'Canlı sitede yaz okulu için beş ülke sayfası var. Ülkeye dokun.') +
        country_tiles([
            ('gb', 'İngiltere', 'Yaz dil kampı', P + 'yaz-okulu/ingiltere/'),
            ('ie', 'İrlanda', 'Yaz dil kampı', P + 'yaz-okulu/irlanda/'),
            ('ca', 'Kanada', 'Yaz dil kampı', P + 'yaz-okulu/kanada/'),
            ('mt', 'Malta', 'Yaz dil kampı', P + 'yaz-okulu/malta/'),
            ('us', 'Amerika', 'Yaz dil kampı', P + 'yaz-okulu/abd/'),
        ]), id_='ulkeler', soft=True, labelledby='dest-title')
    main += chat_section(
        'Yaz okulu nasıl ilerliyor?',
        'Dört adımda yaz planı, sorularınla birlikte.',
        [
            ('Yaş ve program', 'Hangi programa yazılmalıyım?',
             'Yaş grubunu, hedefini (dil, sınav, kültür) ve yazın kaç haftasını ayırabileceğini konuşuruz. Yaş sınırı yalnızca sınıf için değil, konaklama ve aktivite güvenliği için de önemli.',
             'Çocuğumuza uygun program hangisi?',
             'Yaşa göre ayrı kurgulanan programları, refakat ve konaklama kurallarıyla birlikte yan yana koyarız.'),
            ('Şehir ve konaklama', 'Londra mı Brighton mı?',
             'Havalimanını, transfer süresini, konaklama tipini ve ilk yurtdışı deneyimi olup olmadığını düşünürüz. Kısa programda uzun transfer yorucu olabilir.',
             'Konaklamada neye bakacağız?',
             'Homestay ya da rezidans seçeneklerini güvenlik, kurallar ve okul denetimiyle birlikte okuruz.'),
            ('Ders ve gezi dengesi', 'Gezi fiyata dahil mi?',
             'Gezilerin ücrete dahil olup olmadığını ve isteğe bağlı ücretleri sorarız. Haftalık ders saati, sınıf mevcudu ve gezi yoğunluğu aynı tabloda görünür.',
             'Sosyal program çok yoğun olursa dil hedefi zayıflar mı?',
             'Evet, bazen. Bu yüzden ders saatleri ile sosyal programın dengesini baştan birlikte karşılaştırırız.'),
            ('Hazırlık ve varış', 'Giderken neyi hazırlamalıyım?',
             'Sigorta, sağlık formları ve ilaç belgeleri başvuru aşamasında hazırlanır; son haftaya kalmaz. Varış ve transfer planı yazılı gelir.',
             'Orada nasıl haber alacağız?',
             'Okulun acil iletişim hattını ve veli bilgilendirme ritmini baştan netleştiririz.'),
        ])
    main += section(
        head_with_id('cost-title', 'Yaz okulu bütçesi', 'Program adı benzer olsa da fiyat kalemleri farklı olabilir; kalem kalem yan yana koyuyoruz.') +
        '\n      <div class="mt-8 max-w-[52rem]">' + costs('İngiltere yaz okulu teklifinde göreceğin kalemler', [
            ('Program ücreti', 'Haftalık ders saati ve süreye göre', ph('haftalık ücret aralığı')),
            ('Gezi paketi', 'Dahil mi, isteğe bağlı mı?', ph('gezi kalemleri')),
            ('Konaklama', 'Homestay ya da rezidans', ph('haftalık konaklama aralığı')),
            ('Transfer ve sigorta', 'Havalimanı transferi, seyahat sağlık sigortası', ph('tutarlar')),
        ], foot='Londra genellikle konaklama, ulaşım ve gezi kalemlerinde üst banda yaklaşır; alternatif şehirleri yan yana göstereceğiz.') + '</div>',
        labelledby='cost-title')
    main += faq_section('Aklına takılanlar', 'İngiltere yaz okulu için üç soru ve bir ek.', [
        ('Londra her zaman pahalı mı?', 'Genellikle konaklama, ulaşım ve gezi kalemlerinde üst banda yaklaşır. Kampüs lokasyonu, yurt tipi ve paket içeriği toplamı değiştirir. Oxford çevresi, Brighton ya da daha küçük şehirler daha dengeli bütçe sunabilir.'),
        ('Yaş sınırı var mı?', 'Evet; çocuk, genç ve yetişkin programları ayrı kurgulanır. Yaş sınırı yalnızca sınıf için değil, konaklama, saat sınırı, refakat ve aktivite güvenliği için de önemli.'),
        ('Veli refakat edebilir mi?', 'Bazı programlar aile paketi ya da veliyle konaklama sunabilir; çoğu genç programı grup refakati ya da okul denetimiyle ilerler. Refakat isteniyorsa kampüs kurallarına uyum ve konaklama uygunluğu ayrıca sorulur.'),
        ('IELTS modülü seçmeli miyim?', 'Hedefin sınavsa evet; ama genel İngilizce ile sınav hazırlığı karıştırılmamalı. Deneme sınavı, writing correction, bireysel geri bildirim ve sınav kaydını baştan sorarız.'),
    ])
    main += related('Buradan nereye?', 'Veliler için güvenlik rehberi ve komşu programlar.', [
        ('shield-check', 'Güvenlik ve sigorta', 'Sigorta kapsamı, sağlık, ilaç ve dijital izinler.', P + 'yaz-okulu/guvenlik/'),
        ('languages', 'Dil okulları', 'Yazdan uzun dil programlarına geçiş.', P + 'dil-okullari/hub/'),
        ('school', 'Yurtdışında lise', 'Daha uzun bir yol için.', P + 'lise/overview/'),
        ('sun', 'Malta yaz okulu', 'Başka bir ülke, başka bir tempo.', P + 'yaz-okulu/malta/'),
    ])
    main += lead_section('Yaz planını birlikte yazalım', 'Yaş, ülke ve tarih bilgisiyle başlıyoruz. Gönderdiğinde danışmanın hafta içi aynı gün seni arar.')
    return dict(path='yaz-okulu/ingiltere/', title='İngiltere’de yaz okulu', nav='yazokulu', stories=keys,
                desc='İngiltere’de yaz okulu: şehir seçimi, ders ve gezi dengesi, IELTS tazeleme. Campus Global, Hikâye yönü.',
                cfg={'program': 'yazokulu', 'country': 'İngiltere'}, main=main)


def page_yaz_guvenlik():
    keys = ['veli', 'yaz_gb']
    main = crumbs([('Yaz okulu', P + 'yaz-okulu/ingiltere/'), ('Güvenlik ve sigorta', None)])
    main += hero(
        'Yaz okulunda güvenlik: korkutmadan, tek tek.',
        'Sigorta, sağlık, ilaç, refakat ve dijital izinler tek listede. Veli olarak sormanız gereken soruları baştan yazdık; yaz kısa sürdüğü için ilk gün her şey yerinde olsun.',
        keys, 'Aileler anlatıyor',
        [trust_item('shield-check', 'Poliçe dili, limitler ve istisnalar tek tek okunur'), TRUST_ICEF],
        pill='Yaz okulu · Veliler için',
        micro='Kendi sorularınızı ayrı bir sekmede de bulabilirsiniz.')
    main += section(
        head_with_id('facts-title', 'Güvenlik, bir duvardan fazlası', 'Sadece kampüs güvenliği değil: sigorta, sağlık iletişimi, refakat ve dijital izinler bir paket.') +
        '\n      <div class="mt-8">' + facts([
            ('6', 'poliçe kalemi ayrı okunur: iptal, bagaj, üçüncü şahıs, ferdi kaza, ayakta tedavi, hastane limiti'),
            ('4', 'başlık: sigorta, sağlık ve ilaç, refakat, dijital izinler'),
            ('1', 'yazılı okul prosedürü ve açık bir iletişim hattı'),
            (ph('okul acil hattı'), 'program bazında yazılı verilir'),
        ]) + '</div>', labelledby='facts-title')
    main += chooser_section(
        'guvch', 'Önce hangisini netleştirelim?',
        'Birine dokun; ne sormanız gerektiğini kısaca yazalım.',
        'Aklınıza en çok ne takılıyor?',
        [
            ('umbrella', 'Sigorta kapsamı', '“Sigorta dahil” yazıyor, ne demek?',
             detail('“Sigorta dahil” ifadesi yeterli değil. Poliçe dili, limitler ve istisnalar okunmalı. Spor, yüzme, kayak ya da su aktivitesi varsa poliçenin bunları kapsayıp kapsamadığı ayrıca kontrol edilir.')),
            ('heart-pulse', 'Sağlık ve ilaç', 'Reçeteli ilaç, alerji, özel beslenme',
             detail('Reçeteli ilaçlar okul hemşiresi prosedürüne uymalı. Orijinal kutu, reçete kopyası ve İngilizce açıklama gerekebilir; bu yüzden son hafta değil, başvuru aşamasında hazırlanır.')),
            ('smartphone', 'Dijital güvenlik', 'Telefon, konum, fotoğraf izni',
             detail('Wi-Fi, cihaz kuralları ve sosyal medya paylaşımı genç gruplarda sınırlanabilir. Fotoğraf ve video izni, veri saklama politikası velinin bilmesi gereken başlıklardır.')),
        ])
    main += section(
        head_with_id('spec-title', 'Velinin bilmesi gerekenler', 'Canlı sitedeki güvenlik notlarından derlediğimiz kontrol başlıkları.', hl=True) +
        topics([
            ('umbrella', 'Sigorta kapsamı', 'Seyahat iptali, bagaj, üçüncü şahıs sorumluluğu, ferdi kaza, ayakta tedavi ve hastane limitleri ayrı kalemlerdir.',
             ['Etkinlik programındaki her aktivite poliçede olmayabilir']),
            ('heart-pulse', 'Sağlık ve ilaç', 'Reçeteli ilaçlar okul hemşiresi prosedürüne uymalı; belgeler önceden hazır olmalı.',
             ['Orijinal kutu, reçete kopyası, İngilizce açıklama']),
            ('utensils', 'Alerji ve beslenme', 'Alerji ve özel beslenme bilgisi hem okulla hem konaklama sağlayıcıyla paylaşılır.',
             ['Aile yanında yemek hassasiyeti, yurtta yemekhane seçenekleri ayrıca sorulur']),
            ('smartphone', 'Dijital izinler', 'Wi-Fi, cihaz, konum paylaşımı ve acil durumda kime ulaşılacağı netleşmeli.',
             ['Küçük yaş gruplarında mahremiyet de güvenlik kadar önemli']),
            ('camera', 'Fotoğraf ve video izni', 'Öğrencinin fotoğrafının okul, acente ya da grup hesaplarında kullanılması için veli izin formu gerekir.'),
            ('users', 'Refakat', 'Çoğu genç programı grup refakati ya da okul denetimiyle ilerler. Veli refakati isteniyorsa kampüs kurallarına uyum ayrıca sorulur.'),
        ]), soft=True, labelledby='spec-title')
    main += chat_section(
        'Güvenlik için dört kontrol',
        'Yaz kısa sürdüğü için ilk gün aksayan bir ayrıntı tüm deneyimi etkileyebilir. Soruları sohbet gibi dizdik.',
        [
            ('Poliçeyi okumak', 'Okulun sigortası yetiyor mu?',
             'Faydalı olabilir ama tek başına yeterli sayılmamalı. Limitleri, muafiyetleri, diş tedavisini, özel hastaneyi, spor kazasını ve bagajı ayrıca okuruz.',
             'Sigortada neye bakmalıyız?',
             'İptal, bagaj, üçüncü şahıs, ferdi kaza, ayakta tedavi ve hastane limitlerini ayrı ayrı. “Dahil” yazması yetmiyor.'),
            ('Sağlık formları', 'İlaç kullanıyorum, ne yapmalıyım?',
             'Reçeteyi, orijinal kutuyu ve İngilizce açıklamayı başvuru aşamasında hazırlarız. Alerji ve acil temas bilgisi yazılı iletilir.',
             'Alerji ve kronik hastalığı nasıl bildireceğiz?',
             'Alerji, kronik hastalık, düzenli ilaç ve acil temas bilgisini yazılı bildiririz; okulun ilaç saklama yöntemini önceden sorarız.'),
            ('Refakat ve iletişim', 'Orada kime ulaşacağım?',
             'Acil durumda kime ulaşacağını başlangıçta netleştiririz. Telefon ve konum paylaşımı kuralları okulun prosedürüne göre.',
             'Çocuğumuza nasıl ulaşacağız?',
             'Okulun iletişim hattını, veli bilgilendirme ritmini ve telefon kurallarını baştan yazılı alırız.'),
            ('İzinler', 'Fotoğraflarım paylaşılacak mı?',
             'Okul, acente ya da grup hesaplarında kullanım için veli izin formu gerekir; izin vermeden paylaşılmaz.',
             'Fotoğraf izni zorunlu mu, veri nasıl saklanıyor?',
             'Fotoğraf izni, kişisel veri ve yayın politikasını ayrı ayrı soruyoruz. İsterseniz izin vermeyebilirsiniz.'),
        ])
    main += section(
        head_with_id('cost-title', 'Güvenlik kalemleri neyi kapsar?', 'Limitleri ve kapsamı teklifle birlikte, okunabilir bir tabloyla veriyoruz.') +
        '\n      <div class="mt-8 max-w-[52rem]">' + costs('Poliçe ve prosedür özeti', [
            ('Seyahat sağlık sigortası', 'Ayakta tedavi ve hastane limitleri ayrı', ph('limitler ve istisnalar')),
            ('Ferdi kaza', 'Spor ve su aktiviteleri dahil mi?', ph('kapsam')),
            ('İptal ve bagaj', 'Poliçe dilindeki koşullar', ph('limitler')),
            ('Okul acil iletişim hattı', 'Program bazında yazılı', ph('telefon ve prosedür')),
        ], foot='Poliçenin istisnalarını satın almadan önce okuyabilmeniz için yazılı paylaşırız.', head_icon='umbrella') + '</div>',
        labelledby='cost-title')
    main += faq_section('Aileler sordu', 'Canlı sitedeki üç sık soruya iki ek.', [
        ('Okul sigortası yeterli mi?', 'Faydalı olabilir ama tek başına yeterli sayılmamalı. Poliçe limitleri, muafiyetler, diş tedavisi, özel hastane, spor kazası ve bagaj kapsamı ayrıca okunmalı.'),
        ('Alerji formları nasıl doldurulur?', 'Alerji, kronik hastalık, düzenli ilaç ve acil temas bilgileri yazılı bildirilir. Yemek, arı alerjisi ya da astım gibi durumlarda okulun sağlık prosedürü ve ilaç saklama yöntemi önceden netleştirilir.'),
        ('Sosyal medyada fotoğraf paylaşılır mı?', 'Fotoğrafın okul, acente ya da grup hesaplarında kullanılması için veli izin formu gerekir. Fotoğraf izni, kişisel veri ve yayın politikası ayrı ayrı sorulur.'),
        ('Veli refakat edebilir mi?', 'Bazı programlar aile paketi ya da veliyle konaklama sunabilir; çoğu genç programı grup refakati ya da okul denetimiyle ilerler. Önce programa sorulur.'),
    ])
    main += related('Buradan nereye?', 'Yaz okulunun geri kalanı ve komşu sayfalar.', [
        ('sun', 'İngiltere yaz okulu', 'Şehir, ders ve gezi dengesi.', P + 'yaz-okulu/ingiltere/'),
        ('bed-double', 'Yaz okulu konaklama', 'Homestay, rezidans ve kurallar.', P + 'yaz-okulu/konaklama/'),
        ('school', 'Yurtdışında lise', 'Daha uzun bir yol için aile rehberi.', P + 'lise/overview/'),
        ('map-pin', 'Ofislerimiz', 'Yüz yüze konuşmak için 6 şehir.', P + 'iletisim/'),
    ])
    main += lead_section('Sorularınızı birlikte netleştirelim', 'Poliçe, sağlık ve izin sorularınızı danışmanınıza yazılı iletebilirsiniz. Gönderdiğinde hafta içi aynı gün sizi arar.')
    return dict(path='yaz-okulu/guvenlik/', title='Yaz okulunda güvenlik ve sigorta', nav='yazokulu', stories=keys,
                desc='Yaz okulunda güvenlik: seyahat sağlık sigortası, ilaç, refakat ve dijital izinler. Campus Global, Hikâye yönü.',
                cfg={'program': 'yazokulu', 'who': 'parent'}, main=main)
