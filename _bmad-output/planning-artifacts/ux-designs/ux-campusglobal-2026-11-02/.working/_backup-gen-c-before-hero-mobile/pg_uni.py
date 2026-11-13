from lib import *

P = PFX


def page_uni_hub():
    keys = ['de_lisans', 'nl_lisans', 'gb_lisans', 'veli']
    main = crumbs([('Üniversite', None)])
    main += hero(
        'Lisansı dünyanın başka bir yerinde yaz.',
        'Her ülkenin başvuru yolu, dil şartı ve bütçesi farklı. Önce gidenlerin hikâyelerine bak; sonra bölümünü, ülkeni ve takvimini birlikte netleştirelim.',
        keys, 'Üniversiteye gidenlerin hikâyeleri',
        [trust_item('graduation-cap', 'Tıptan tasarıma geniş bölüm yelpazesi'), TRUST_ICEF],
        pill='Üniversite · Lisans')
    main += section(
        head_with_id('facts-title', 'Üniversite yolu kısaca', 'Detayı ülke sayfalarında, özeti burada.') +
        '\n      <div class="mt-8">' + facts([
            ('12', 'ülke için üniversite rehberi'),
            ('4', 'adım: profil, kısa liste, başvuru, vize'),
            ('3', 'giriş modeli: doğrudan lisans, foundation ya da pathway, community college'),
            ('1', 'dosya: başvuru, belge ve vize aynı takvimde'),
        ]) + '</div>', labelledby='facts-title')
    main += chooser_section(
        'unich', 'Hangi yoldan gireceksin?',
        'Birini seç; ne demek olduğunu kısaca anlatalım. Hangisinin sana uyduğuna transkriptine bakarak birlikte karar veririz.',
        'Lisansa nasıl başlamayı düşünüyorsun?',
        [
            ('graduation-cap', 'Doğrudan lisans', 'Liseden birinci sınıfa başvurmak istiyorum',
             detail('Başvuru portalı (İngiltere’de UCAS gibi), ek sorular ve motivasyon metniyle ilerler. Dil yeterliliği ve belgeler ülkeye göre değişir.',
                    'Almanya, İngiltere, Hollanda, İtalya, Polonya, Macaristan', (P + 'universite/almanya/', 'Almanya rehberine bak'))),
            ('route', 'Foundation ya da pathway', 'Doğrudan girişe bir hazırlık adımıyla köprü kurmak istiyorum',
             detail('Foundation, pathway ya da Almanya’daki Studienkolleg gibi hazırlık hatları, bazı profiller için gündeme gelir. Kimin için gerektiği diploman, dersin ve hedef bölümüne göre değişir.')),
            ('school', 'Community college', 'ABD’de farklı bir giriş modeli arıyorum',
             detail('ABD’de community college ya da doğrudan lisans gibi giriş modelleri var. Seçim bölümüne, bütçene ve takvimine göre yapılır.',
                    None, (P + 'yuksek-lisans/abd/', 'ABD sayfasına bak'))),
        ])
    main += section(
        head_with_id('dest-title', 'Nereye gitmek istersin?', 'Ülkeye dokun; başvuru takvimini, dil şartını ve bütçe kalemlerini o ülkenin sayfasında anlatıyoruz.') +
        country_tiles([
            ('de', 'Almanya', 'Üniversite', P + 'universite/almanya/'),
            ('gb', 'İngiltere', 'Üniversite', P + 'universite/ingiltere/'),
            ('it', 'İtalya', 'Üniversite', P + 'universite/italya/'),
            ('pl', 'Polonya', 'Üniversite', P + 'universite/polonya/'),
            ('nl', 'Hollanda', 'Üniversite', P + 'universite/hollanda/'),
            ('hu', 'Macaristan', 'Üniversite', P + 'universite/macaristan/'),
            ('us', 'Amerika', 'Üniversite', P + 'universite/amerika/'),
            ('au', 'Avustralya', 'Üniversite', P + 'universite/avustralya-uni/'),
            ('ca', 'Kanada', 'Üniversite', P + 'universite/kanada-uni/'),
            ('cz', 'Çekya', 'Üniversite', P + 'universite/cekya-uni/'),
            ('fr', 'Fransa', 'Üniversite', P + 'universite/fransa-uni/'),
            ('kr', 'Güney Kore', 'Üniversite', P + 'universite/guney-kore-uni/'),
        ]), id_='ulkeler', soft=True, labelledby='dest-title')
    main += chat_section(
        'Üniversite başvurusu nasıl ilerliyor?',
        'Beş adım var ve her birinde ne olacağını baştan bilirsin. Sık gelen soruları sohbet gibi dizdik.',
        [
            ('Profil', 'Notlarım ortalama, şansım var mı?',
             'Transkriptine, dil seviyene ve hedef bölümüne bakıp hangi ülke ve bölümün gerçekçi olduğunu konuşuruz. Belgelerini ön kontrolden geçiririz; kabul sözü vermeyiz.',
             'Hangi ülke ve bölüm gerçekçi, nasıl anlayacağız?',
             'Eğitim geçmişini, sınavları, dil yeterliliğini ve kariyer hedefini birlikte yazarız. Gerçekçi seçenekleri gerekçeleriyle gösteririz.'),
            ('Kısa liste', 'Doğrudan lisans mı foundation mı?',
             'Giriş şartlarını, burs fırsatlarını, maliyeti ve süreyi yan yana koyarız. Foundation ya da doğrudan lisans karşılaştırması bu adımda yapılır.',
             'Toplam maliyeti nasıl öğreneceğiz?',
             'Harç, konaklama ve şehre göre yaşam gideri önce şeffaf bir tabloda olur. Ücret ve depozito okul bazında değiştiği için yazılı özet veririz.'),
            ('Başvuru', 'Motivasyon mektubu ve ek sorular gözümü korkutuyor.',
             'Taslak ve revizyon turlarıyla yanındayız. Portal yüklemeleri, referanslar ve son tarihler tek takvimde durur.',
             'Belge ve tarihleri kim takip edecek?',
             'Belge ve referans düzenini biz kurarız, kritik tarihlerde hatırlatma gider. Sizden gereken belgeleri baştan söyleriz.'),
            ('Vize', 'Kabul gelince ne yapacağım?',
             'Kabulden sonra konsolosluk evrakları ve finans kanıtı hazırlanır. CAS ya da I-20 gibi ülkeye özel belgeler, randevu ve mülakat hazırlığı bu adımda.',
             'Mali belge ne zaman gerekiyor?',
             'Finans kanıtı için gereken belgeleri kabulden önce söyleriz. Tutar ve biçim ülkeye göre değişir, resmi kaynaktan teyit ederiz.'),
            ('Yerleşim', 'Gidince yalnız kalır mıyım?',
             'Konaklama, banka ve oryantasyon için kontrol listeleri veririz; ilk dönemin pratik adımlarını birlikte çıkarırız.',
             'Güvenle yerleştiğinden nasıl emin olacağız?',
             'Yerleşim kontrol listesini ve ilk dönem adımlarını sizinle de paylaşırız.'),
        ])
    main += section(
        head_with_id('cost-title', 'Bütçeyi baştan görmek', 'Ücretler ve depozito okul bazında değişir. Rakamları teklifle birlikte, kalem kalem ve yazılı veriyoruz.') +
        '\n      <div class="mt-8 max-w-[52rem]">' + costs('Üniversite bütçesinde göreceğin kalemler', [
            ('Harç', 'Ülkeye ve okula göre', ph('yıllık harç aralığı')),
            ('Konaklama ve yaşam', 'Şehre ve konaklama tipine göre', ph('aylık yaşam gideri aralığı')),
            ('Başvuru ve sınav ücretleri', 'Portal, skor gönderimi, dil sınavı', ph('tutarlar')),
            ('Finans kanıtı', 'Ülkenin vize kuralına göre', ph('ülke bazlı tutar')),
            ('Sigorta, vize ve uçuş', 'Kabul sonrası', ph('tutarlar')),
        ], foot='Gizli kalem yok: iptal ve depozito koşulları imzadan önce yazılı elinde.') + '</div>',
        labelledby='cost-title')
    main += faq_section('Aklına takılanlar', 'Üniversite için en çok sorulanlar.', [
        ('Hangi ülkeyi seçmeliyim?', 'Takvim, dil şartı ve finansal ispat ülkeden ülkeye değişiyor. Bölümünü, bütçeni ve dil seviyeni birlikte tartıp ülke sayfalarına göre eşleştiriyoruz.'),
        ('Foundation yılı şart mı?', 'Her zaman değil. Lise geçmişine, hedef bölüme ve ülkeye göre doğrudan lisans ya da hazırlık yılı gündeme gelir.'),
        ('Burs garantisi var mı?', 'Hayır. Burs fırsatlarını ve son tarihleri takip ederiz, ama nihai karar kurumun.'),
        ('Türkiye’ye dönersem denklik nasıl olacak?', 'Mezuniyet sonrası denklik ve geçiş konularında yönlendirme yapıyoruz. Kesin sonuç resmi kurumlara bağlı olduğu için baştan planlamak gerekiyor.'),
    ])
    main += related('Buradan nereye?', 'Ülke sayfası, komşu programlar ve dil hazırlığı.', [
        ('landmark', 'Almanya’da üniversite', 'Kamu üniversitesi, Studienkolleg, NC ve blokaj planı.', P + 'universite/almanya/'),
        ('book-open', 'Yüksek lisans', 'Lisanstan sonra master, MBA ve graduate programları.', P + 'yuksek-lisans/hub/'),
        ('languages', 'Dil okulları', 'Dil seviyeni başvurudan önce yükselt.', P + 'dil-okullari/hub/'),
        ('school', 'Yurtdışında lise', 'Üniversite yoluna lise yıllarında başlamak.', P + 'lise/overview/'),
    ])
    main += lead_section()
    return dict(path='universite/hub/', title='Yurtdışında üniversite', nav='universite', stories=keys,
                desc='Yurtdışında üniversite: ülke ve bölüm seç, başvuru yolunu ve bütçeyi birlikte planlayalım. Campus Global, Hikâye yönü.',
                cfg={'program': 'universite'}, main=main)


def page_uni_almanya():
    keys = ['de_lisans', 'nl_lisans', 'veli']
    main = crumbs([('Üniversite', P + 'universite/hub/'), ('Almanya', None)])
    main += hero(
        'Almanya’da kamu üniversitesi, planlı bir yol ister.',
        'Harç düşük görünebilir; ama toplam bütçe, Studienkolleg ihtimali, blokaj hesabı ve vize takvimi birlikte okunmalı. Önce gidenleri dinle, sonra kendi planını yazalım.',
        keys, 'Almanya’ya gidenlerin hikâyeleri',
        [trust_item('calendar-days', 'Belge hatasına az yer var, erken başlıyoruz'), TRUST_ICEF],
        pill='Üniversite · Ülke rehberi')
    main += section(
        head_with_id('facts-title', 'Almanya’da lisans, kısaca') +
        '\n      <div class="mt-8">' + facts([
            ('2', 'üniversite türü: Universität ve uygulamalı bilimler (UAS)'),
            ('2', 'giriş yolu: doğrudan lisans ya da Studienkolleg'),
            ('NC', 'kontenjanlı bölümlerde not ve ek kriterle sıralama'),
            (ph('blokaj tutarı'), 'dönemsel güncellenir, resmi kaynaktan teyit edilir'),
        ]) + '</div>', labelledby='facts-title')
    main += chooser_section(
        'deyol', 'Hangi giriş yoluna yakınsın?',
        'Almanya’da en kritik soru, diploman ve derslerinin giriş koşullarıyla ne kadar uyduğu. Birine dokun, ne anlama geldiğini görelim.',
        'Başvurunu nasıl düşünüyorsun?',
        [
            ('graduation-cap', 'Doğrudan lisans', 'Diploman ve derslerin birinci sınıfa uyabilir',
             detail('Bazı profiller doğrudan birinci sınıfa başvurabilir. Bu; lise diploman, dersin, hedef bölümün ve not profiline göre değişir. Transkriptini birlikte inceleriz.')),
            ('route', 'Studienkolleg', 'Hazırlık yılı gündeme gelebilir',
             detail('Bazı profiller için Studienkolleg hazırlık yılı gerekir. Yılın sonundaki Feststellungsprüfung ana programa geçişte belirleyici olabilir. Herkese şart değil.')),
            ('stethoscope', 'NC’li bölüm', 'Tıp, diş hekimliği, eczacılık gibi kontenjanlı alan',
             detail('NC tek sabit bir puan değildir; başvuru yılı, kontenjan, aday profili ve üniversite politikasıyla şekillenir. Strateji bu yüzden erken kurulur.')),
        ])
    main += section(
        head_with_id('spec-title', 'Almanya’ya özel olanlar', 'Canlı sitedeki rehberden derlediğimiz, planı belirleyen başlıklar.', hl=True) +
        topics([
            ('landmark', 'İki üniversite türü', 'Universität daha akademik ve araştırma temelli; UAS (Fachhochschule) uygulama, staj ve sektör bağlantısı açısından daha pratik bir çizgide.',
             ['Hedef alanına göre ayrım önem kazanır']),
            ('languages', 'Dil planı', 'Lisansın önemli kısmı Almanca. TestDaF, DSH, telc ya da eşdeğeri istenebilir. İngilizce lisans programları var ama sayıları sınırlı olabilir.',
             ['“İngilizce bir program bulurum” demeden hedef bölüm listesini erken doğrula']),
            ('wallet', 'Harç ve yaşam gideri', 'Kamu üniversitelerinde harç birçok programda erişilebilir. Ama dönem katkı payı, kira, sağlık sigortası, ulaşım ve yemek de hesabın parçası.',
             ['Büyük şehirlerde kira ve yaşam gideri daha yüksek olabilir', 'Daha küçük üniversite şehirleri bütçe avantajı sağlayabilir']),
            ('lock', 'Blokaj hesabı', 'Mali ispatın önemli parçalarından biri. Tutar dönemsel güncellenebileceğinden başvuru öncesi resmi kaynaktan doğrulanır.',
             ['Blokaj kesin kabul anlamına gelmez']),
            ('file-text', 'Belge seti', 'Lise diploması, ders geçmişi, not dönüşümü, dil kanıtı ve vize dosyası aynı takvimde ilerler.',
             ['Belgelerde bilgiler birbiriyle tutarlı olmalı']),
            ('scale', 'Burs ve çalışma beklentisi', 'Burs ya da çalışma gelirini garanti gelir gibi yazmayız; daha temkinli bir finansal plan kurarız.'),
        ]), soft=True, labelledby='spec-title')
    main += chat_section(
        'Almanya için adım adım',
        'Dört adımda ne olacağını, sorularınla birlikte anlatalım.',
        [
            ('Profil ve diploma', 'Benim lisem Almanya’da doğrudan geçerli mi?',
             'Transkriptine, ders içeriğine ve hedef bölümüne bakarız. Doğrudan lisans mı, Studienkolleg mi gündemde, bunu başvurudan önce netleştiririz.',
             'Çocuğumuz için hangi giriş yolu uygun?',
             'Lise türü, dersler ve not profiline göre iki senaryoyu yazılı karşılaştırırız. Kabul garantisi vermeyiz, gerçekçi bir çerçeve çizeriz.'),
            ('Dil ve sınav', 'Almanca bilmiyorum, olur mu?',
             'İngilizce programlar var ama sınırlı. Almanca programlar için TestDaF, DSH ya da eşdeğeri takvimde yer alır; gerekirse dil okulu ya da hazırlık süreci paralel eklenir.',
             'Dil planı başvuruyu geciktirir mi?',
             'Dil sınavı, başvuru son tarihi ve vize dosyasını aynı takvime koyarız; tekrar ihtimalini de hesaba katarız.'),
            ('Bütçe ve blokaj', 'Toplam bütçem ne olacak?',
             'Harç, dönem katkı payı, konaklama, sağlık sigortası, uçuş, depozito, vize masrafı ve ilk ay giderlerini ayrı kalemlerde çıkarırız. Blokaj tutarını resmi kaynaktan teyit ederiz.',
             'Blokaj hesabı nasıl işliyor, bize ne düşüyor?',
             'Mali ispat için gereken belgeleri baştan söyleriz. Blokaj kabul demek değildir; bunu açıkça anlatırız.'),
            ('Başvuru ve vize', 'Başvurudan sonra ne yapıyoruz?',
             'Belge kontrol listesi, üniversite ve şehir kısa listesi ve vize takvimi bir arada ilerler. Nihai kararı üniversite ve resmi kurumlar verir.',
             'Süreç boyunca bilgilendirilecek miyiz?',
             'Kritik tarihlerde hatırlatma gider, eksik evrak için uyarı alırsınız. Dosya bir koordinatörde toplanır.'),
        ])
    main += section(
        head_with_id('cost-title', 'Almanya bütçesi, kalem kalem', 'Toplam maliyet yalnızca harçtan oluşmaz. Tabloyu şu başlıklarla kuruyoruz.') +
        '\n      <div class="mt-8 max-w-[52rem]">' + costs('Almanya planındaki kalemler', [
            ('Harç ve dönem katkı payı', 'Eyalete ve programa göre', ph('dönemlik tutar')),
            ('Konaklama', 'Şehre göre, büyük şehirlerde yüksek', ph('aylık kira aralığı')),
            ('Sağlık sigortası', 'Öğrenci kapsamına göre', ph('aylık tutar')),
            ('Blokaj hesabı', 'Dönemsel güncellenir, resmi kaynaktan teyit edilir', ph('güncel blokaj tutarı')),
            ('Vize, uçuş, depozito, ilk ay', 'Yerleşim giderleri', ph('tutarlar')),
        ], foot='Burs ya da çalışma gelirini bütçenin dayanağı yapmıyoruz; temkinli plan kuruyoruz.') + '</div>',
        labelledby='cost-title')
    main += faq_section('Almanya hakkında sorulanlar', 'Canlı sitedeki sık sorulanlardan, kendi cümlelerimizle.', [
        ('Kamu üniversiteleri ücretsiz mi?', 'Birçoğunda harç düşük olabilir. Yine de dönem katkı payı, eyalet farkı, özel program ücreti, yaşam gideri ve blokaj birlikte hesaplanmalı. Güncel ücreti hedef üniversite ve eyalet duyurusundan kontrol ediyoruz.'),
        ('Studienkolleg herkese şart mı?', 'Hayır. Lise diplomana, derslerine, hedef bölümüne ve üniversitenin koşullarına göre değişir. Bazıları doğrudan lisansa, bazıları hazırlık yılına ve Feststellungsprüfung’a yönelir.'),
        ('NC puanı ne demek?', 'Kontenjan sınırlı bölümlerde başvuruların not ve ek kriterlerle sıralanması. Tıp, diş hekimliği, eczacılık ve bazı mühendislik alanlarında strateji bu yüzden erken kurulur.'),
        ('Almanca bilmeden Almanya’da üniversite okunur mu?', 'İngilizce lisans programları var ama sayıları ve kontenjanları sınırlı. Almanca programlar için TestDaF, DSH ya da eşdeğeri sınavlar istenebilir; günlük yaşam ve staj için Almanca büyük avantaj.'),
        ('Blokaj hesabı kesin kabul demek mi?', 'Hayır. Mali ispatın bir parçası; kabul, vize ve kayıt kararları ayrı değerlendirilir. Bu yüzden akademik uygunluk, belge seti, dil kanıtı ve vize takvimi birlikte planlanır.'),
    ])
    main += related('Almanya’yı başka açılardan da bak', 'Üniversite sayfalarının geri kalanı ve dil hazırlığı.', [
        ('graduation-cap', 'Üniversite', 'Tüm ülkeler ve giriş modelleri tek sayfada.', P + 'universite/hub/'),
        ('bike', 'Hollanda’da üniversite', 'Başka bir Avrupa rotası: Studielink ve program türleri.', P + 'universite/hollanda/'),
        ('languages', 'Almanya dil okulu', 'Dil açığını başvuruya paralel kapat.', P + 'dil-okullari/almanya/'),
        ('book-open', 'Yüksek lisans', 'Lisanstan sonra master seçenekleri.', P + 'yuksek-lisans/hub/'),
    ])
    main += lead_section('Almanya için planını yazalım', 'Hedef bölümünü, not profilini, dil seviyeni ve bütçeni birlikte değerlendirip yol haritası çıkaralım.')
    return dict(path='universite/almanya/', title='Almanya’da üniversite', nav='universite', stories=keys,
                desc='Almanya’da üniversite: kamu üniversiteleri, Studienkolleg, NC ve blokaj planı. Campus Global, Hikâye yönü.',
                cfg={'program': 'universite', 'country': 'Almanya'}, main=main)
