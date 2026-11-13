"""Content, part 3: Work & Study, Work & Travel, İletişim."""
from lib import P, render_callout, render_checklist, render_table, photo_fig
from content1 import HOME, step, C, sec, FEE, SIGN, ASSURE

PAGES = []

# ======================================================================================
# work-study/overview
# ======================================================================================
PAGES.append(dict(
    path="work-study/overview",
    section="work-study",
    title="Work & Study",
    desc="Work & Study: eğitimle birlikte yasal çalışma modelleri, hangi ülkelerde uygun olduğu ve planlama riskleri. Yön A: Net Rota iç sayfa tasarımı.",
    ribbon="Work & Study bölüm sayfası",
    note="Work & Study sayfasının amacı beklentiyi doğru kurmak: eğitim ana unsur, çalışma onun çerçevesinde. Bu yüzden rota tablosu ödeme sütununda çalışma gelirini hiçbir kalemin karşılığı olarak göstermez; ilk ay bütçesi ayrı ve çalışma gelirinden bağımsız yazılıdır.",
    crumbs=[HOME, ("Work & Study", "work-study/overview")],
    hero=dict(
        eyebrow="Work & Study · Genel bakış",
        h1=["Work & Study:", "eğitim ana unsur,", "çalışma onun çerçevesinde."],
        dek="Dil okulu, mesleki program ya da pathway ile birlikte, ülkenin izin verdiği ölçüde yarı zamanlı iş, staj veya co-op. İş garantisi ya da sınırsız çalışma sözü vermeyiz; önce eğitim hedefi, sonra gerçekçi bir çalışma beklentisi.",
        secondary=("Adımları ve ödemeleri görün", "#rota"),
        trust2=("scale", "Çalışma hakkı ülkeye ve vizeye göre değişir"),
        photo="airport_couple", pos="50% 50%", caption="Temsili fotoğraf: havalimanı, Unsplash",
    ),
    blocks=[
        dict(type="keyfacts", items=[
            ("Ülkeler", "Avustralya, İrlanda, Kanada, Malta, Dubai"),
            ("Eğitim tarafı", "Dil okulu, mesleki sertifika, VET ya da college, pathway"),
            ("Çalışma tarafı", "Yarı zamanlı iş, staj, co-op, placement"),
            ("Çalışma hakkı", "Ülkeye, vize türüne, süreye ve ders devamına göre"),
        ]),
        dict(type="split", id="tanim", mist=True, eyebrow="Tanım", title="Work & Study nedir, ne değildir?",
             lead="Yalnızca “çalışarak masrafları karşılama” fikri değil: doğru kurgulandığında dil gelişimini, akademik hedefi ve kariyer deneyimini aynı rotada birleştirir.",
             html=P("Work & Study; yurtdışında kayıtlı bir eğitim programına devam ederken, ülkenin izin verdiği çerçevede yarı zamanlı çalışma, staj, co-op ya da iş deneyimi planlamayı ifade eder. Ana unsur eğitimdir. Çalışma tarafı; eğitim kaydına, vize sınıfına, program süresine ve kurum onayına bağlıdır.")
             + render_callout("scale", "“İş imkânı” bir çalışma hakkı değildir", "Bir program broşüründeki “iş imkânı” ifadesi tek başına çalışma hakkı ya da iş garantisi anlamına gelmez. Aynı ülkede dil okulu, sertifika, lisans ya da yüksek lisans farklı sonuçlar doğurabilir.")),
        dict(type="checklist", id="kimler", eyebrow="Kime uygun", title="Kimler için mantıklı, kimler için riskli?",
             lead="Modelin işlemesi için çalışma temposu ile ders yükünü aynı anda sürdürebilmeniz gerekir.",
             cols=[
                 dict(h="Mantıklı olabilir", items=[
                     "Dilini pratik ortamda geliştirmek isteyenler",
                     "Mezuniyet öncesi uluslararası deneyim eklemek isteyenler",
                     "Kariyer geçişi düşünen genç profesyoneller",
                     "İleride lisans ya da yüksek lisans planlayan adaylar",
                 ]),
                 dict(h="Risk artar", items=[
                     "Yalnızca yüksek gelir beklentisiyle hareket edenler",
                     "İlk aydan itibaren tam zamanlı çalışacağını varsayanlar",
                     "Konaklama bütçesini çalışma gelirine bağlayanlar",
                 ]),
             ]),
        dict(type="countries", id="ulkeler", mist=True, eyebrow="Ülke rehberleri", title="Hangi ülkede, hangi model?",
             lead="Her ülke farklı bir eğitim modeli, vize statüsü, iş piyasası ve konaklama gerçekliği sunar; karar kişisel bütçe ve hedefe göre kurulur.",
             items=[
                 C("au", "Avustralya", "Ülke rehberi", "work-study/avustralya"),
                 C("ie", "İrlanda", "Ülke rehberi", "work-study/irlanda"),
                 C("ca", "Kanada", "Ülke rehberi", "work-study/kanada"),
                 C("mt", "Malta", "Detay sayfası hazır", "work-study/malta", ready=True),
                 C("ae", "Dubai", "Ülke rehberi", "work-study/dubai"),
             ],
             more="Ayrıca: {Avustralya ve İrlanda karşılaştırması|work-study/avustralya-irlanda-karsilastirma}, {başvuru şartları|work-study/basvuru-sartlari}, {mesleki programlar|work-study/mesleki} ve {mezuniyet sonrası|work-study/post-study}."),
        dict(type="ledger", title="Work & Study’de beş adım",
             lead="Önce eğitim hedefi, sonra çalışma beklentisi; her adımın belgesi ve ödemesi ayrı yazılır.",
             steps=[
                 step("Hedef ve uygunluk", "Eğitim hedefinizi (dil, meslek, pathway) netleştirir, çalışma beklentinizi bu hedefe göre gerçekçi bir takvime yerleştiririz.", "Yazılı ön plan: eğitim hedefi ve çalışma beklentisi", "Ücretsiz", "Bu adımda ödeme yok."),
                 step("Ülke ve program", "Ülkeleri, programları ve kurum kayıt durumunu çalışma hakkıyla uyumlu olup olmadığına göre karşılaştırırız.", "Karşılaştırma tablosu: kayıtlı kurum, ders saati, çalışma çerçevesi", FEE, SIGN),
                 step("Kayıt", "Kurum kaydı, konaklama ve ders saatinin çalışma planına izin verip vermediği kontrol edilir.", "Kabul belgesi ve okulun faturası", "Program ücreti ve depozito", "Okula ödenir. [[okul bazında tutar]]"),
                 step("Vize ve çalışma çerçevesi", "Vize sınıfını, mali yeterlilik belgelerini ve sağlık sigortasını resmî kaynaklarla kontrol ederiz.", "Vize evrak listesi ve takvim", "Vize ücretleri ve sigorta", "Resmî kuruma ve sigorta şirketine ödenir. [[ülkeye göre tutar]]"),
                 step("Varış ve iş arama", "İlk ay konaklama, ulaşım ve temel giderler için bütçe verilir; CV ve vardiya uyumu için ilk adımlar planlanır.", "Varış planı, ilk ay bütçesi, iş arama notları", "Uçuş ve ilk ay giderleri", "Çalışma geliri bu bütçenin yerine geçmez; baştan ayrı hesaplanır."),
             ], assurance=("İş garantisi yok.", "Çalışma hakkını ve gelirini vaat etmeyiz; ilk ay konaklama depozitosu, ulaşım kartı, sağlık sigortası, telefon hattı ve acil durum fonu çalışma gelirinden bağımsız hesaplanır.")),
        dict(type="checklist", id="kontrol", mist=False, eyebrow="Karar öncesi", title="Karar vermeden önce altı soru",
             lead="Bu soruların tamamı “evet” olmadan uçuş, iş arama ve konaklama adımlarına geçmek risklidir.",
             items=[
                 "Seçilen kurum kayıtlı mı?",
                 "Program çalışma hakkıyla uyumlu mu?",
                 "Ders saatleri çalışma planına izin veriyor mu?",
                 "Konaklama ilk ay için güvenli mi?",
                 "Mali yeterlilik belgeleri hazırlanabiliyor mu?",
                 "Sağlık sigortası ve vize takvimi çakışıyor mu?",
             ]),
        dict(type="faq", mist=True, items=[
            ("Work & Study ile Work & Travel aynı mı?", "Hayır. Work & Travel genellikle sezonluk kültürel değişim programlarıyla ilişkilidir; Work & Study ise öğrencinin kayıtlı olduğu eğitim programı, vize statüsü ve ülke kuralları üzerinden değerlendirilir."),
            ("Her ülkede sınırsız çalışma var mı?", "Hayır. Çalışma hakkı ülkeye, vize türüne, program süresine, ders devamına ve bazen dönem ya da tatil ayrımına göre değişir. Planlama yaparken en güncel resmî kaynaklar esas alınır."),
            ("Önce dil mi, doğrudan kolej mi?", "Mevcut İngilizce seviyesine, akademik geçmişe ve hedef ülkeye göre karar verilir. Seviye yeterli değilse önce dil programı; hedef daha akademik ya da mesleki ise kolej ya da pathway modeli daha doğru olabilir."),
        ]),
        dict(type="related", cards=["work-study/malta", "work-travel/overview", "dil-okullari/malta"],
             more="Ayrıca: {Kanada|work-study/kanada}, {Avustralya|work-study/avustralya}, {İrlanda|work-study/irlanda} ve {başvuru şartları|work-study/basvuru-sartlari}.",
             meta={"work-study/malta": "Ülke detayı, önizlemede hazır", "work-travel/overview": "Sezonluk kültürel değişim", "dil-okullari/malta": "Eğitim tarafı: Malta’da dil okulu"}),
        dict(type="form", program="Work & Study", country="Henüz karar vermedim",
             lead="Eğitim hedefinizi, süre tercihinizi ve çalışma beklentinizi bırakın; danışmanınız aynı gün sizi arasın."),
    ],
))

# ======================================================================================
# work-study/malta
# ======================================================================================
PAGES.append(dict(
    path="work-study/malta",
    section="work-study",
    title="Malta’da Work & Study",
    desc="Malta Work & Study: akredite dil okulları, çalışma çerçevesi, konaklama ve Avrupa bağlantısı. Yön A: Net Rota iç sayfa tasarımı.",
    ribbon="Malta Work & Study ülke sayfası",
    note="Malta’nın hem avantajı hem sınırı aynı: ada küçük. Sayfa bu yüzden “kolay uyum” ile “sınırlı ve sezonluk iş piyasası”nı yan yana yazıyor, ödeme sütunu konaklama baskısını yaz sezonu notuyla açıklıyor. Dil okulu sayfasıyla çapraz bağlantılı.",
    crumbs=[HOME, ("Work & Study", "work-study/overview"), ("Malta", "work-study/malta")],
    hero=dict(
        eyebrow="Work & Study · Ülke rehberi",
        h1=["Malta’da Work & Study:", "dil eğitimi, kompakt yaşam,", "sezonluk iş piyasası."],
        dek="İngilizce eğitim ekosistemi, kompakt yaşam düzeni ve Avrupa’ya yakınlık. Ada ölçeği günlük hayatı pratikleştirir; iş piyasasını da daha sınırlı ve sezonluk yapar. İkisini birlikte okuruz.",
        secondary=("Adımları ve ödemeleri görün", "#rota"),
        trust2=("map-pin", "Dil okulu sayfasıyla birlikte okunur"),
        photo="malta_sea", pos="50% 45%", caption="Temsili fotoğraf: Valletta, Unsplash",
    ),
    blocks=[
        dict(type="keyfacts", items=[
            ("Eğitim tarafı", "Genel, yoğun, sınav hazırlığı ve iş İngilizcesi programları"),
            ("İş piyasası", "Turizm, hospitality, perakende, müşteri ilişkileri; sınırlı ve sezonluk"),
            ("Konaklama", "Yaz ve turizm döneminde baskı artar"),
            ("Süre", "12 hafta yoğun plan ile 24 hafta ve üzeri planlar farklı hedeflere hizmet eder"),
        ]),
        dict(type="article", id="icerik", label="Malta Work & Study rehberi",
             lead="Malta Work & Study, özellikle kısa ve orta süreli dil odaklı planlarda öne çıkar. “Küçük ülkede kolay uyum” avantajı ile “sınırlı ilan hacmi ve yaz dönemi konaklama baskısı” birlikte düşünülür.",
             sections=[
                 sec("dil", "Dil programları", "Dil programları",
                     P("Malta, İngilizce dil okullarıyla güçlü bilinen bir destinasyon. Genel İngilizce, yoğun İngilizce, sınav hazırlığı ya da iş İngilizcesi gibi farklı hedeflere göre program seçilebilir; ayrıntı için {Malta’da dil okulu|dil-okullari/malta} sayfasına bakın."),
                     P("Work & Study planında haftalık ders saati, kurs yoğunluğu ve boş zaman dengesi önemlidir. Kısa programlarda öğrenme hedefi daha net olmalı; uzun programlarda çalışma, konaklama ve sosyal uyum birlikte planlanır.")),
                 sec("yasam", "Yaşam ve iş piyasası", "Yaşam ve iş piyasası",
                     P("Yaşam kompakt görünse de konaklama, özellikle yaz ve turizm dönemlerinde bütçeyi zorlayabilir. Öğrenci yurdu, paylaşımlı ev ve homestay seçenekleri lokasyon ve sözleşme şartlarına göre karşılaştırılır."),
                     P("İş piyasasında turizm, hospitality, perakende ve müşteri ilişkileri gibi alanlar öne çıkabilir. İş bulmak garanti değildir; İngilizce seviyeniz, CV hazırlığınız, vardiya esnekliğiniz ve sezon uyumunuz sonucu belirler."),
                     photo_fig("malta_terrace", "Temsili fotoğraf: Malta, Unsplash", "50% 40%")),
                 sec("avrupa", "Avrupa bağlantısı", "Avrupa bağlantısı",
                     P("Malta’nın Avrupa’ya yakınlığı kısa seyahat planları için cazip olabilir. Seyahat hakkı ise vize statünüze ve pasaportunuza göre değişir."),
                     render_callout("scale", "Başka ülkelere giriş kuralları ayrıdır", "Öğrenci statüsüyle başka ülkelere giriş kuralları ayrıca kontrol edilir. Dil eğitiminden sonra Avrupa’da lisans, yüksek lisans ya da sertifika düşünüyorsanız geçiş otomatik değildir; her ülkenin başvuru, dil ve vize şartı ayrı değerlendirilir.")),
                 sec("takvim", "Takvim ve süre", "Takvim ve süre",
                     P("12 haftalık yoğun bir dil planı, 24 hafta ve üzeri planlardan farklı bir amaca hizmet eder. Kısa programlarda odak dil pratiği ve kültürel deneyimdir; uzun programlarda çalışma dengesi ve konaklamanın sürdürülebilirliği öne çıkar."),
                     P("Başlangıç tarihini yaz sezonuna, sınav dönemine ve konaklama stokuna göre belirlemek avantaj sağlar. Süreyi hedef, bütçe ve kurs yoğunluğuyla birlikte {süre planlama|dil-okullari/sure-planlama} rehberinde de görebilirsiniz.")),
                 sec("sonraki", "Sonraki adımlar", "Sonraki adımlar",
                     P("{Work & Study nedir|work-study/overview}, {Malta’da dil okulu|dil-okullari/malta} ve {Malta’da yaz okulu|yaz-okulu/malta} sayfalarından devam edebilirsiniz.")),
             ]),
        dict(type="ledger", title="Malta Work & Study’de beş adım",
             lead="Süre, konaklama ve iş beklentisi aynı dosyada; yaz sezonu konaklama baskısı ödeme sütununda baştan yazılı.",
             steps=[
                 step("Ön görüşme", "Süreyi, İngilizce seviyenizi, bütçenizi ve çalışma beklentinizi konuşur, Malta’nın gerçekten uygun olup olmadığını söyleriz.", "Yazılı ön plan: süre, kurs yoğunluğu, başlangıç tarihi", "Ücretsiz", "Bu adımda ödeme yok."),
                 step("Okul ve konaklama", "Akredite okulları ve konaklama seçeneklerini ders saati, bölge ve sezon baskısıyla karşılaştırırız.", "Karşılaştırma ve kalem kalem bütçe tablosu", FEE, SIGN),
                 step("Kayıt", "Okul kaydı ve konaklama rezervasyonu; yaz için esnek tarih ve alternatif bölge seçeneği çıkarılır.", "Kabul belgesi, okul faturası, konaklama sözleşmesi", "Kurs ücreti ve konaklama depozitosu", "Okula ve sağlayıcıya ödenir. [[tutar]]"),
                 step("Vize ve sigorta", "Pasaportunuza ve süreye göre vize gerekliliğini resmî kaynaktan teyit eder, sağlık sigortasını planlarız.", "Vize notu ve evrak listesi", "Vize (gerekiyorsa) ve sigorta", "[[Malta için tutar]]"),
                 step("Varış ve iş arama", "Konaklama teslimi, ilk hafta ve CV hazırlığı; sezon ve vardiya uyumuna dair gerçekçi bir çerçeve.", "Varış planı, ilk ay bütçesi, iş arama notları", "Uçuş ve ilk ay giderleri", "Çalışma geliri bu bütçenin yerine geçmez."),
             ], assurance=("İş garantisi yok.", "Malta’da iş piyasası büyük ülkelere göre daha sınırlı olabilir; çalışma beklentisi sektör yoğunluğu, sezon ve İngilizce seviyesiyle birlikte gerçekçi biçimde planlanır.")),
        dict(type="faq", items=[
            ("Malta küçük bir piyasa olduğu için iş bulmak zor mu?", "İş piyasası büyük ülkelere göre daha sınırlı olabilir. Bu yüzden çalışma beklentisini, sektör yoğunluğunu, sezonu ve İngilizce seviyesini birlikte düşünerek gerçekçi biçimde planlarız."),
            ("İngilizce yeterli mi?", "Eğitim tarafında İngilizce güçlüdür; ancak iş ortamında müşteri iletişimi, vardiya düzeni ve sektör terimleri için pratik seviye gerekir. Kurumun seviye testi ve placement beklentisi kontrol edilir."),
            ("Sonrasında üniversiteye geçebilir miyim?", "Mümkün olabilir; ancak hedef programa, dil yeterliliğine ve akademik geçmişe göre ayrı bir başvuru gerekir. Üniversite hedefi varsa pathway ihtimali baştan konuşulur."),
            ("Yaz aylarında konaklama sorun olur mu?", "Yaz döneminde turizm yoğunluğu nedeniyle konaklama maliyeti ve oda bulma rekabeti artabilir. Erken rezervasyon, alternatif bölge ve esnek başlangıç tarihi avantaj sağlayabilir."),
        ]),
        dict(type="related", cards=["work-study/overview", "dil-okullari/malta", "work-travel/overview"],
             more="Ayrıca: {Malta’da yaz okulu|yaz-okulu/malta} ve {süre planlama|dil-okullari/sure-planlama}.",
             meta={"work-study/overview": "Tüm ülkeler ve model", "dil-okullari/malta": "Eğitim tarafının ayrıntısı", "work-travel/overview": "Sezonluk kültürel değişim"}),
        dict(type="form", program="Work & Study", country="Malta",
             lead="Süre ve başlangıç tarihi tercihinizi bırakın; danışmanınız Malta planınızı birlikte çıkarmak için aynı gün sizi arasın."),
    ],
))

# ======================================================================================
# work-travel/overview
# ======================================================================================
PAGES.append(dict(
    path="work-travel/overview",
    section="work-travel",
    title="Work & Travel",
    desc="Work & Travel: kültürel değişim, sezonluk iş ve ABD J-1 Summer Work Travel rotası. Yön A: Net Rota iç sayfa tasarımı.",
    ribbon="Work & Travel bölüm sayfası",
    note="Work & Travel “tatilde para kazanma” gibi okunuyor; sayfa bunu düzeltiyor ama azarlamıyor. Üç statünün (Work & Travel, Work & Study, turistik) farkı bir karşılaştırma tablosunda, ödeme sütunu ise sponsor paketinin neleri kapsadığının sözleşmeden okunması gerektiğini söylüyor.",
    crumbs=[HOME, ("Work & Travel", "work-travel/overview")],
    hero=dict(
        eyebrow="Work & Travel · Genel bakış",
        h1=["Work & Travel:", "sezonluk iş, kültürel değişim", "ve J-1 rotası, abartısız."],
        dek="Türkiye’den en sık anlatılan hat ABD J-1 Summer Work Travel; ama Work & Travel her ülkede aynı vize ya da aynı iş modeli demek değil. Uygunluk, sponsor, belge, bütçe tamponu ve dönüş takvimini birlikte okuruz.",
        secondary=("Adımları ve ödemeleri görün", "#rota"),
        trust2=("scale", "Garanti değil, sponsor kurallarıyla doğrulanmış plan"),
        photo="skyline_group", pos="50% 55%", caption="Temsili fotoğraf: New York, Unsplash",
    ),
    blocks=[
        dict(type="keyfacts", items=[
            ("Tipik rota", "ABD J-1 Summer Work Travel"),
            ("Süreç", "Sponsor onayı, iş ya da iş bankası, SEVIS kaydı, DS-2019, konsolosluk"),
            ("İş alanları", "Hospitality, eğlence parkları, perakende, yiyecek ve içecek"),
            ("Paket ücreti", "[[sponsor ücreti ve neleri kapsadığı]]"),
        ]),
        dict(type="split", id="fark", mist=True, eyebrow="Fark", title="Üç statü, üç farklı beklenti",
             lead="Work & Travel bir “tatil” gibi hissettirebilir; ama statünüzü korumak, iş deneyiminin kendisi kadar kritiktir.",
             html=render_table(["Statü", "Neye dayanır", "Dikkat"], [
                 ("Work & Travel", "Sezonluk iş ve kültürel değişim; sponsor ve program süresi", "Sponsor raporlaması, adres bildirimi, sigorta ve dönüş yükümlülükleri"),
                 ("Work & Study", "Eğitim statüsü, ders devamı ve program süresi", "Çalışma hakkı eğitim kaydına bağlı"),
                 ("Turistik ya da ziyaretçi statü", "Kısa seyahat", "Bu statüde çalışmak genellikle yasaktır ve ciddi statü riski oluşturur"),
             ], "Work & Travel, Work & Study ve turistik statü farkı", pay_col=False)),
        dict(type="points", id="kapsam", eyebrow="Kapsam", title="Tipik bir Work & Travel dosyasında neler var?",
             lead="Hangi kalemlerin paket ücretine dahil olduğu her zaman aynı değildir; bu yüzden sözleşmedeki “dahil”, “opsiyonel”, “iade edilebilir” ve “aday sorumluluğu” alanları ayrı ayrı okunur.",
             items=[
                 ("Sponsor ve iş", "Sponsor onayı, iş ya da iş bankası modeli. İş ilanı yalnızca maaş ya da şehir adına göre değil; konaklama, ulaşım, vardiya ve sponsor onayı açısından da değerlendirilir."),
                 ("Belgeler ve statü", "SEVIS kaydı, DS-2019 formu, konsolosluk ve vize adımları. Program süresi, DS-2019 üzerindeki tarihler ve sponsor kuralları çalışma ve seyahat esnekliğini belirler."),
                 ("Varış ve yaşam", "Varış öncesi oryantasyon, konaklama ve sigorta. İş koşulları, haftalık saat, bahşiş, konaklama ve vardiya düzeni lokasyona göre ciddi biçimde değişebilir."),
             ]),
        dict(type="ledger", title="Work & Travel’da beş adım",
             lead="Önce uygunluk ve hedef; sonra sponsor, belge ve takvim. Her adımda neyin pakete dahil olduğu yazılı.",
             steps=[
                 step("Uygunluk ve hedef", "Öğrencilik durumunuzu, İngilizce seviyenizi ve hedefinizi (gelir, deneyim, kültür) netleştirir, sponsor uygunluğunu kontrol ederiz.", "Yazılı uygunluk notu ve takvim taslağı", "Ücretsiz", "Bu adımda ödeme yok."),
                 step("Sponsor ve iş modeli", "Sponsor seçeneklerini, iş ya da iş bankası modelini ve konaklama koşullarını karşılaştırır, sponsor şartnamesini sizinle okuruz.", "Sponsor karşılaştırması ve paket kapsam tablosu: dahil, opsiyonel, iade", FEE, SIGN),
                 step("Belgeler ve DS-2019", "Öğrenci belgesi, transkript, pasaport ve sponsor formlarını tek klasörde toplar, isim ve tarih tutarlılığını kontrol ederiz.", "Tamamlanmış evrak seti ve DS-2019 takibi", "Sponsor paket ücreti", "Sponsora ya da kuruma ödenir. [[sponsor ücreti]]"),
                 step("Vize ve randevu", "SEVIS adımı, konsolosluk randevusu ve mülakat hazırlığı; randevu takvimini erken kurarız.", "Randevu takvimi ve mülakat hazırlık notları", "Vize ve SEVIS ücretleri", "Resmî kurumlara ödenir. [[güncel resmî ücretler]]"),
                 step("Varış ve dönem içi", "Uçuş, konaklama ve sigorta; sponsor raporlaması ve dönüş takvimi baştan netleştirilir.", "Varış planı, sigorta özeti, kapanış ve dönüş takvimi", "Uçuş, ilk haftalar, bütçe tamponu", "Gelirden bağımsız bir tampon bütçede baştan ayrı yazılır."),
             ], assurance=("İş garantisi yok.", "Resmî süreç tek başına iş garantisi anlamına gelmez; iş seçimi sponsorun modeline, İngilizce seviyenize, mülakata, sezon ihtiyacına ve işveren onayına göre ilerler.")),
        dict(type="cost", id="maliyet", title="Work & Travel maliyet kalemleri",
             lead="Paket ücretinin neyi kapsadığı sponsora göre değişir; bu tablo hangi kalemin nerede çıkabileceğini gösterir.",
             cols=["Kalem", "Neyi kapsar", "Kime ödenir", "Tutar"],
             rows=[
                 ("Sponsor paket ücreti", "Program yönetimi; kapsamı sözleşmeden okunur", "Sponsora ya da kuruma", "[[sponsor ve kapsam]]"),
                 ("Vize ve SEVIS", "Konsolosluk ve kayıt ücretleri", "Resmî kurumlara", "[[güncel tutar]]"),
                 ("Uçuş", "Gidiş ve dönüş bileti", "Havayoluna", "[[tahmini tutar]]"),
                 ("Konaklama ve sigorta", "İşverene ya da sağlayıcıya göre; sigorta ayrı", "Sağlayıcılara", "[[tutar]]"),
                 ("Bütçe tamponu", "İlk haftalar ve beklenmedik giderler", "Kendi harcamanız", "[[önerilen tampon]]"),
             ]),
        dict(type="faq", mist=True, items=[
            ("Work & Travel her ülkede aynı mı?", "Hayır. Ülkeye, sponsor yapısına, vize sınıfına, işveren modeline ve sezon takvimine göre farklı kurallar uygulanır. Türkiye’de en sık anlatılan rota ABD J-1 Summer Work Travel; güney yarı küre seçenekleri farklı izin ve başvuru mantığıyla değerlendirilir."),
            ("İş garantisi var mı?", "Hayır. İş seçimi sponsorun modeline, İngilizce seviyenize, mülakat performansınıza, sezon ihtiyacına ve işveren onayına göre ilerler. Sözleşmede hangi desteklerin dahil olduğu yazılı okunmalıdır."),
            ("Programdan sonra ABD’de kalabilir miyim?", "Program bitişi ve seyahat penceresi sponsor belgeleri ve vize statüsüyle sınırlıdır. Statü dışı çalışma ya da izinsiz kalış ciddi risk doğurur; dönüş ve kapanış takvimi baştan planlanır."),
        ]),
        dict(type="related", cards=["work-travel/sartlar", "work-study/overview", "universite/hub"],
             more="Ayrıca: {tipik tarih çizelgesi|work-travel/takvim}, {J-1 vizesi özeti|work-travel/j1-vize}, {bütçe|work-travel/butce-genel}, {iş alanları|work-travel/is-alanlari} ve {güney yarı küre seçenekleri|work-travel/guney}.",
             meta={"work-travel/sartlar": "Konu detayı, önizlemede hazır", "work-study/overview": "Eğitim merkezli model", "universite/hub": "Uzun vadeli yurtdışı eğitim"}),
        dict(type="form", program="Work & Travel", country="ABD",
             lead="Okulunuzu, sınıfınızı ve İngilizce seviyenizi bırakın; danışmanınız uygunluk ve takvimi birlikte görmek için aynı gün sizi arasın."),
    ],
))

# ======================================================================================
# work-travel/sartlar
# ======================================================================================
PAGES.append(dict(
    path="work-travel/sartlar",
    section="work-travel",
    title="Work & Travel şartları",
    desc="Work & Travel şartları: yaş, öğrencilik durumu, İngilizce seviyesi ve tipik evrak beklentisi. Yön A: Net Rota iç sayfa tasarımı.",
    ribbon="Work & Travel şartları konu sayfası",
    note="Şartlar sayfasında en önemli cümle sayfanın başında: şartlar sponsora göre değişir ve bu sayfa hukuki ya da resmî vize tavsiyesi değildir. Evrak listesi ayrı bir kontrol listesi, rota tablosu ise başvuru öncesi hazırlığı adım adım gösteriyor.",
    crumbs=[HOME, ("Work & Travel", "work-travel/overview"), ("Şartlar", "work-travel/sartlar")],
    hero=dict(
        eyebrow="Work & Travel · Şartlar",
        h1=["Work & Travel şartları:", "yaş, öğrencilik durumu", "ve evrak, sponsora göre."],
        dek="Uygunluk yalnızca yaş ya da öğrencilik sorusu değildir: sponsorun kabul ölçütü, okul statüsü, dönem takvimi, İngilizce seviyesi ve vize dosyasındaki tutarlılık birlikte okunur.",
        secondary=("Hazırlık adımlarını görün", "#rota"),
        trust2=("file-check", "Şartlar sponsora göre değişir"),
        photo="friends_sunset", pos="50% 50%", caption="Temsili fotoğraf, Unsplash",
    ),
    blocks=[
        dict(type="keyfacts", items=[
            ("Öğrencilik", "Aktif yükseköğretim öğrencisi ya da sponsorun kabul ettiği sınırlı mezuniyet penceresi"),
            ("Dil", "Resmî sınav her sponsorda şart değil; temel iletişim düzeyi beklenir"),
            ("Evrak", "Öğrenci belgesi, transkript, pasaport, biyometrik fotoğraf, sponsor formları"),
            ("Yaş üst sınırı", "[[sponsor şartnamesine göre]]"),
        ]),
        dict(type="article", id="icerik", label="Work & Travel şartları rehberi",
             lead="Türkiye’den çıkan adayların en sık karşılaştığı hat ABD J-1 Summer Work Travel çizgisi. Bu sayfa hukuki ya da resmî vize tavsiyesi değildir; Campus Global’in rolü profilinizi, belge setinizi ve başvuru zamanlamanızı şeffaf biçimde değerlendirmenize yardımcı olmaktır. Nihai kabul sponsor ve resmî makamlara aittir.",
             sections=[
                 sec("kimlik", "Kimlik ve öğrencilik", "Kimlik ve öğrencilik",
                     P("ABD tarafında tipik beklenti, adayın üniversite ya da dengi bir yükseköğretim programında aktif öğrenci olması ya da sponsorun kabul ettiği sınırlı mezuniyet penceresine girmesidir. “Öğrenciyim” demek tek başına yetmeyebilir; kayıt türü, ders devamı, transkript ve akademik takvim de istenebilir."),
                     P("Yaş üst sınırı ve aktif öğrencilik tanımı sponsora göre farklılaşabilir; bu yüzden genel broşüre değil, başvurulacak sponsorun güncel şartnamesine bakılır. Hazırlık, açık öğretim, yatay geçiş, dondurulmuş kayıt ve yeni mezuniyet gibi durumlar ayrıca değerlendirilir."),
                     photo_fig("airport_couple", "Temsili fotoğraf, Unsplash", "50% 50%")),
                 sec("dil", "Dil ve mülakat", "Dil ve mülakat",
                     P("Resmî bir dil sınavı her sponsor için zorunlu olmayabilir; yine de işveren ve sponsor görüşmelerinde kendinizi temel düzeyde ifade etmeniz beklenir. İş güvenliği talimatlarını, vardiya değişikliklerini, müşteri sorularını ve acil durum cümlelerini anlamak program başarısı için kritiktir."),
                     P("İngilizcesi düşük adaylarda hedef iş alanı da dikkatli seçilir: yoğun müşteri iletişimi isteyen roller ile arka plan operasyon rolleri aynı iletişim yükünü taşımaz.")),
                 sec("evrak", "Evrak ve mali ispat", "Evrak ve mali ispat",
                     P("Temel setin parçaları şunlardır:"),
                     render_checklist(["Öğrenci belgesi", "Transkript", "Pasaport", "Biyometrik fotoğraf", "Sponsor formları", "Varsa iş teklifi evrakı"]),
                     P("Konsolosluk aşamasında mali durum, Türkiye ile bağlar ve program sonrası dönüş planı da sorgulanabilir; bu yüzden bütçe özeti yalnızca para hesabı değil, dosya tutarlılığı için de önemlidir."),
                     P("İsim-soyisim yazımı, doğum tarihi, okul adı ve pasaport numarası belgeler arasında birebir uyumlu olmalıdır. Küçük bir yazım hatası DS-2019, SEVIS ve randevu adımlarında zaman kaybettirir. Evrakı tek bir PDF klasöründe ve fiziksel kopya olarak düzenlemek süreci hızlandırır.")),
                 sec("saglik", "Sağlık ve davranış kuralları", "Sağlık ve davranış kuralları",
                     P("Seyahat sigortası, sağlık beyanı, aşı ya da sağlık formları ve iş güvenliği eğitimleri programa göre değişebilir. Bazı işlerde ayakta çalışma, sıcak ortam, ağır kaldırma ya da uzun vardiya gibi fiziksel beklentiler olabilir; sağlık durumunuzu dürüstçe değerlendirmeniz gerekir."),
                     render_callout("scale", "Önceki vize retleri gizlenmez", "Önceki vize retleri, disiplin kayıtları ya da adli süreçler varsa bunların gizlenmesi değil doğru biçimde ele alınması önemlidir. Biz hangi bilgileri sponsora ya da resmî formlara nasıl hazırlamanız gerektiğini süreç disipliniyle takip ederiz; karar merciinin yerine geçmeyiz.")),
                 sec("sonraki", "İlgili sayfalar", "İlgili sayfalar",
                     P("{Work & Travel nedir|work-travel/overview}, {tipik tarih çizelgesi|work-travel/takvim}, {J-1 vizesi özeti|work-travel/j1-vize} ve {İngilizce gelişimi|work-travel/sss-ingilizce} sayfalarından devam edebilirsiniz.")),
             ]),
        dict(type="ledger", title="Başvurudan önce beş hazırlık adımı",
             lead="Şartları sponsora göre kontrol etmekten randevuya kadar; belge hatası en pahalı gecikmedir, bu yüzden ödeme sütunu hangi adımda ne ödeneceğini ayrı yazar.",
             steps=[
                 step("Uygunluk kontrolü", "Öğrencilik durumunuzu, dönem takviminizi ve yaş durumunuzu sponsorun güncel şartnamesiyle karşılaştırırız.", "Yazılı uygunluk notu: uygun, koşullu ya da uygun değil", "Ücretsiz", "Bu adımda ödeme yok."),
                 step("Evrak seti", "Öğrenci belgesi, transkript, pasaport ve fotoğrafı toplar; isim, tarih ve okul adı tutarlılığını kontrol ederiz.", "Tek klasörde evrak seti ve eksik evrak uyarıları", "Belge ve çeviri masrafları", "Kurumlara ödenir. [[tahmini tutar]]"),
                 step("İngilizce ve mülakat", "Temel iletişim düzeyinizi test eder, iş görüşmesi ve acil durum cümleleri için hazırlık yaparız.", "Mülakat hazırlık notları ve kısa sınav sonucu", "Ücretsiz", "Bu adımda ödeme yok."),
                 step("Sponsor ve mali ispat", "Sponsor formlarını doldurur, bütçe özetini ve dönüş planını dosya tutarlılığı için hazırlarız.", "Sponsor başvurusu ve mali ispat özeti", "Sponsor paket ücreti", "Sponsora ödenir. [[sponsor ücreti]]"),
                 step("Randevu", "Konsolosluk randevusu için takvim kurar, sigorta ve sağlık formlarını tamamlarız.", "Randevu takvimi, sigorta ve sağlık formu özeti", "Vize ücretleri", "Resmî kurumlara ödenir. [[güncel resmî ücretler]]"),
             ], assurance=("Karar bizde değil.", "Nihai kabul, sponsor onayı, vize kararı ve resmî değerlendirmeler yetkili kurumlara aittir; biz belge ve zamanlamayı disiplinle takip ederiz.")),
        dict(type="faq", mist=True, items=[
            ("Her sponsor aynı şartları mı ister?", "Hayır. Yaş üst sınırı, öğrencilik tanımı, mezuniyet sonrası pencere, kabul edilen okul türleri ve İngilizce beklentisi sponsor politikasına göre değişebilir. Başvurudan önce güncel sponsor şartnamesinden kontrol yapılır."),
            ("Mezun olduktan sonra başvurabilir miyim?", "Bazı programlar sınırlı bir mezuniyet sonrası başvuru penceresi sunabilir, bazıları yalnızca aktif öğrencileri kabul eder. Mezuniyet tarihi, transkript durumu ve sponsorun sezon kuralı birlikte değerlendirilir."),
            ("İngilizce belgesi şart mı?", "Her zaman IELTS ya da TOEFL gibi resmî bir sınav istenmeyebilir; ancak sponsor ve işveren mülakatında temel iletişim seviyesi beklenir."),
            ("Evrak eksikse süreç başlar mı?", "Ön değerlendirme yapılabilir; fakat sponsor, DS-2019 ya da vize aşaması için kritik belgeler eksikse takvim sıkışır. Pasaport, öğrenci belgesi, transkript ve mali hazırlık erken tamamlanmalıdır."),
        ]),
        dict(type="related", cards=["work-travel/overview", "work-study/overview", "universite/hub"],
             more="Ayrıca: {tipik tarih çizelgesi|work-travel/takvim}, {J-1 vizesi özeti|work-travel/j1-vize}, {bütçe|work-travel/butce-genel} ve {İngilizce gelişimi|work-travel/sss-ingilizce}.",
             meta={"work-travel/overview": "Programın kapsamı ve rotası", "work-study/overview": "Eğitim merkezli model", "universite/hub": "Uzun vadeli yurtdışı eğitim"}),
        dict(type="form", program="Work & Travel", country="ABD",
             lead="Okulunuzu, sınıfınızı ve takvim tercihinizi bırakın; danışmanınız uygunluğunuzu birlikte kontrol etmek için aynı gün sizi arasın."),
    ],
))

# ======================================================================================
# iletisim
# ======================================================================================
OFFICES = [
    ("İstanbul", "Merkez", None),
    ("Ankara", "Çankaya", "Barbaros, Tunalı Hilmi Cad. No:81, Yavuz İş Merkezi 5. Kat D:9, 06660 Çankaya/Ankara"),
    ("İzmir", "Alsancak", None),
    ("Bursa", "Nilüfer", None),
    ("Antalya", "Konyaaltı", None),
    ("Adana", "Seyhan", None),
]


def office_cards() -> str:
    out = []
    for city, district, addr in OFFICES:
        a = addr if addr else "[[şube adresi]]"
        out.append(
            f'<li class="office-card"><h3>{city}</h3><p class="district">{district}</p>'
            f'<address><i data-lucide="map-pin"></i><span>{__import__("lib").fmt(a)}</span></address></li>'
        )
    return "\n".join(out)


PAGES.append(dict(
    path="iletisim",
    section=None,
    compact=True,
    title="İletişim",
    desc="Campus Global iletişim: altı şehirde ofis, telefon, e-posta, çalışma saatleri ve ücretsiz danışmanlık formu. Yön A: Net Rota iç sayfa tasarımı.",
    ribbon="İletişim sayfası",
    note="İletişim sayfası da rota mantığıyla çalışıyor: önce nasıl ulaşacağınız, sonra ofisler, sonra ilk görüşmede neler olacağı. Bilinen tek adres Ankara; diğer beş ofisin adresi ve telefonu işaretli yer tutucu. Genel telefon, e-posta ve çalışma saatleri canlı siteden.",
    crumbs=[HOME, ("İletişim", "iletisim")],
    hero=dict(
        eyebrow="İletişim",
        h1=["Bize ulaşın:", "altı şehirde yüz yüze,", "her yerden çevrimiçi."],
        dek="İlk görüşme ücretsizdir. Ofiste ya da çevrimiçi yapılır; formu doldurursanız danışmanınız aynı gün sizi arar (hafta içi 09:00-18:30).",
        secondary=("Ofisleri görün", "#ofisler"),
        trust2=("clock", "Hafta içi 09:00-18:30"),
        photo="cafe_students", pos="50% 40%", caption="Temsili fotoğraf, Unsplash",
    ),
    blocks=[
        dict(type="raw", html=f"""  <section class="section section--tight section--after-hero" id="kanallar" aria-labelledby="kanallar-t">
    <div class="shell contact-panel">
      <div>
        <p class="eyebrow">Kanallar</p>
        <h2 class="h2" id="kanallar-t">Nasıl ulaşırsınız?</h2>
        <p class="lead">En hızlı yol telefon ya da form. Ankara ofisi için adres aşağıda; diğer ofislerin adresleri yakında.</p>
      </div>
      <ul class="channels">
        <li><i data-lucide="phone"></i><span><span class="ch-label">Telefon</span><a class="ch-value" href="tel:+902129092034">0212 909 20 34</a></span></li>
        <li><i data-lucide="mail"></i><span><span class="ch-label">E-posta</span><a class="ch-value" href="mailto:info@campusglobal.com.tr">info@campusglobal.com.tr</a></span></li>
        <li><i data-lucide="message-circle"></i><span><span class="ch-label">WhatsApp</span><span class="ch-value"><span class="ph">[veri: WhatsApp hattı]</span></span></span></li>
        <li><i data-lucide="clock"></i><span><span class="ch-label">Çalışma saatleri</span><span class="ch-value">Hafta içi 09:00-18:30</span></span></li>
      </ul>
    </div>
  </section>"""),
        dict(type="raw", html=f"""  <section class="section surface-mist" id="ofisler" aria-labelledby="ofisler-t">
    <div class="shell">
      <div class="section-head">
        <p class="eyebrow">Ofisler</p>
        <h2 class="h2" id="ofisler-t">Altı şehirde ofis</h2>
        <p class="lead">İstanbul, Ankara, İzmir, Bursa, Antalya ve Adana. Hangi ofiste görüşeceğinizi randevu sırasında seçersiniz; çevrimiçi görüşme her şehirden mümkündür.</p>
      </div>
      <ul class="office-grid">
{office_cards()}
      </ul>
      <div class="ph-box map-slot"><i data-lucide="map"></i><span>[veri: ofis haritası ve yol tarifi]</span></div>
    </div>
  </section>"""),
        dict(type="ledger", mist=False, title="İlk görüşme nasıl ilerler?",
             lead="Danışmanlık da bu sitedeki rotayla başlar: randevu, görüşme ve görüşme sonrası yazılı plan. Her adımda neyin ücretsiz olduğu açık.",
             steps=[
                 step("Randevu", "Formu doldurur, telefonla ya da ofiste randevu alırsınız; danışmanınız aynı gün sizi arar.", "Randevu bilgisi: gün, saat, ofis ya da çevrimiçi bağlantı", "Ücretsiz", "Bu adımda ödeme yok."),
                 step("Ön görüşme", "Hedefinizi, bütçenizi, sınav durumunuzu ve takviminizi konuşuruz.", "Yazılı ön plan: bütçe aralığı, sınav ve takvim notları", "Ücretsiz", "İlk görüşme ücretsizdir."),
                 step("Yazılı plan ve teklif", "Ülke ve okul seçeneklerini karşılaştırır, ne yapacağımızı ve ne ödeyeceğinizi yazılı veririz.", "Okul karşılaştırması, kalem kalem bütçe, sözleşme ve iptal koşulları", "[[hizmet bedeli var mı, tutarı, ne zaman]]", "Ne ödeyeceğiniz sözleşmede yazılıdır; imzadan önce görürsünüz."),
             ], assurance=ASSURE),
        dict(type="form", program="Henüz karar vermedim", country="Henüz karar vermedim",
             title="İlk görüşmeyi ayarlayalım",
             lead="Bilgilerinizi bırakın, danışmanınız aynı gün sizi arasın. Ofiste ya da çevrimiçi; hangisi size uygunsa."),
    ],
))
