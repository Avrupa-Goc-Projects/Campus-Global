"""Content, part 1: Dil okulları, Üniversite, Yüksek lisans.

Facts come from the live pages of the same routes (rewritten in the A voice). Unknown data is a [[...]] chip.
"""
from lib import P, render_callout, render_checklist, render_table, photo_fig

HOME = ("Ana sayfa", "")


def step(title, do, get, pay, sub):
    return dict(title=title, do=do, get=get, pay=pay, sub=sub)


def C(flag, name, tags, path=None, ready=False):
    return dict(flag=flag, name=name, tags=tags, path=path, ready=ready)


def sec(id_, toc, h, *parts):
    return dict(id=id_, toc=toc, h=h, html="\n            ".join(parts))


FEE = "[[hizmet bedeli var mı, tutarı, ne zaman]]"
SIGN = "Ne ödeyeceğiniz sözleşmede yazılıdır; imzadan önce görürsünüz."
ASSURE = (
    "Sürpriz fatura yok.",
    "Sözleşme, iptal ve erteleme koşulları ile okulun sözleşmesi imzadan önce elinizde olur; kur ve kampanya bilgisi teklif gününde yazılı verilir.",
)

PAGES = []

# ======================================================================================
# dil-okullari/hub
# ======================================================================================
PAGES.append(dict(
    path="dil-okullari/hub",
    section="dil-okullari",
    title="Yurtdışı dil okulları",
    desc="Yurtdışında dil okulu: genel, akademik ve iş İngilizcesi, IELTS ve TOEFL hazırlığı; kurs, konaklama ve vize aynı planda. Yön A: Net Rota iç sayfa tasarımı.",
    ribbon="Dil okulları bölüm sayfası",
    note="Dil okulu arayan kişinin ilk üç sorusu (hangi kurs, nerede kalacağım, vize ne olacak) bu sayfanın ana omurgasıdır; ülkeler bunun ardından gelir. Ücretlerin ülkenin para biriminde olduğu bilgisi, maliyet tablosunun hemen üstünde açıkça yazılıdır.",
    crumbs=[HOME, ("Dil okulları", "dil-okullari/hub")],
    hero=dict(
        eyebrow="Dil okulları · Genel bakış",
        h1=["Yurtdışında dil okulu:", "ülke, kurs ve süre", "baştan net."],
        dek="Genel, akademik ya da iş İngilizcesi; IELTS ve TOEFL hazırlığı; İngilizce dışında Almanca, İspanyolca, Fransızca ve İtalyanca. Kurs, konaklama ve vize aynı planda ilerler; ücretin hangi para biriminde ve ne zaman ödeneceği yazılı gelir.",
        secondary=("Adımları ve ödemeleri görün", "#rota"),
        trust2=("coins", "Ücretler çoğunlukla ülkenin para biriminde"),
        photo="london_bridge", pos="50% 40%", caption="Temsili fotoğraf: Londra, Unsplash",
    ),
    blocks=[
        dict(type="keyfacts", items=[
            ("Kurs türleri", "Genel, akademik, iş İngilizcesi"),
            ("Sınav hazırlığı", "IELTS ve TOEFL odaklı kurslar"),
            ("Konaklama", "Aile yanı, rezidans, öğrenci evi, paylaşımlı apart"),
            ("Haftalık ücret bandı", "[[ülke ve kursa göre haftalık ücret]]"),
        ]),
        dict(type="points", id="secim", mist=True, eyebrow="Üç karar", title="Okul seçmeden önce üç karar",
             lead="Dil okulunda iyi sonuç, doğru kurs yoğunluğu, rahat bir konaklama ve sorunsuz bir vize dosyasından çıkar. Üçünü aynı masada konuşuruz.",
             items=[
                 ("Kurs ve yoğunluk", "Temel seviyedeyseniz yoğun kurs haftalık ders saatini artırır. Seviyeniz iyi ama pratiğiniz azsa genel kurs, ders dışı zamanı sosyalleşmeye ayırıp öğrendiğinizi günlük hayatta pekiştirmenizi sağlar. Hedefe ve süreye bakıp birlikte seçeriz."),
                 ("Konaklama", "Aile yanı, rezidans, öğrenci evi ya da paylaşımlı apart: okulun anlaşmalı seçenekleri arasından bütçenize ve kendinizi güvende hissedeceğiniz düzene uyanı ayırırız. İyi bir kurs kadar iyi bir konaklama da önemlidir."),
                 ("Vize ve dosya", "Her ülkenin ölçütü, her öğrencinin profili farklıdır. Güncel büyükelçilik ve konsolosluk bilgisine göre kişiye özel dosya hazırlar, randevu ve başvuru adımlarında yanınızda kalırız."),
             ],
             tags=["Genel dil kursları", "Akademik ve sınav hazırlığı", "İş İngilizcesi", "30+ yaş programları", "Havacılık İngilizcesi", "Hukuk İngilizcesi", "Öğretmenlik eğitimi (teacher training)"]),
        dict(type="countries", id="ulkeler", eyebrow="Ülke rehberleri", title="Nereye gitmek istersiniz?",
             lead="Okul ücretleri çoğunlukla ülkenin para birimiyle hesaplanır. Ülkeyi seçin, kurs ve konaklama seçeneklerini görün.",
             items=[
                 C("gb", "İngiltere", "Sterlin ile fiyatlanır", "dil-okullari/ingiltere"),
                 C("gb-sct", "İskoçya", "Sterlin ile fiyatlanır", "dil-okullari/iskocya"),
                 C("ie", "İrlanda", "Ülke rehberi", "dil-okullari/irlanda"),
                 C("mt", "Malta", "Detay sayfası hazır", "dil-okullari/malta", ready=True),
                 C("ca", "Kanada", "Kanada doları ile fiyatlanır", "dil-okullari/kanada"),
                 C("us", "Amerika", "Dolar ile fiyatlanır", "dil-okullari/amerika"),
                 C("au", "Avustralya", "Avustralya doları ile fiyatlanır", "dil-okullari/avustralya"),
                 C("nz", "Yeni Zelanda", "Ülke rehberi", "dil-okullari/yeni-zelanda"),
                 C("de", "Almanya", "Euro ile fiyatlanır", "dil-okullari/almanya"),
                 C("nl", "Hollanda", "Ülke rehberi", "dil-okullari/hollanda"),
                 C("fr", "Fransa", "Euro ile fiyatlanır", "dil-okullari/fransa"),
                 C("es", "İspanya", "Euro ile fiyatlanır", "dil-okullari/ispanya"),
             ],
             more="Diğer ülkeler: {İtalya|dil-okullari/italya}, {İsviçre|dil-okullari/isvicre}, {Polonya|dil-okullari/polonya}, {Çekya|dil-okullari/cekya}, {Avusturya|dil-okullari/avusturya}, {Belçika|dil-okullari/belcika}, {Macaristan|dil-okullari/macaristan}, {Dubai|dil-okullari/dubai}, {Güney Afrika|dil-okullari/guney-afrika} ve {Güney Kore|dil-okullari/guney-kore}."),
        dict(type="ledger", title="Dil okulunda beş adım, tek dosya",
             lead="Her adımda ne yaptığımızı, elinize ne geçtiğini ve o adımda ne ödediğinizi baştan bilirsiniz.",
             steps=[
                 step("Ön görüşme", "Seviyenizi, hedefinizi (sınav, iş, akademik geçiş), süreyi ve bütçeyi konuşuruz; ülke ve kurs tipi birlikte ön seçilir.", "Yazılı ön plan: seviye, hedef, süre ve bütçe aralığı", "Ücretsiz", "Bu adımda ödeme yok."),
                 step("Okul ve teklif", "Okul ve tarih seçeneklerini karşılaştırır, kurs ve konaklamayı ülkenin para biriminden net maliyete çeviririz.", "Karşılaştırmalı teklif: kurs ve konaklama kalemleri, iptal ve depozito koşulları", FEE, SIGN),
                 step("Kayıt", "Okul kaydı ve öğrenci vizesi dosyası paralel ilerler; evrak seti profilinize göre hazırlanır.", "Kabul belgesi, okulun faturası, evrak kontrol listesi", "Kurs ücreti ve depozito", "Okulun faturasıyla, okulun para biriminde. [[ödeme kanalı]]"),
                 step("Vize", "Pasaport, finans ve sağlık formlarını kontrol eder, konsolosluk randevusuna hazırlarız.", "Ülkeye özel evrak listesi ve randevu takvimi", "Vize harcı ve sigorta", "Konsolosluğa ya da vize merkezine ödenir. [[ülkeye göre vize harcı]]"),
                 step("Gidiş", "Konaklamayı kesinleştirir, uçuş ve varış transferini koordine eder, ilk hafta notlarını veririz.", "Transfer ve oryantasyon notları, yerel acil durum hatları", "Uçuş ve ilk hafta giderleri", "Konaklamayı okul ayarlıyorsa 3. adımda ödenir; hepsi bütçe tablosunda ayrı kalemdir."),
             ], assurance=ASSURE),
        dict(type="cost", id="maliyet", title="Maliyet kalemleri, tek tabloda",
             lead="Ücretler çoğunlukla gidilecek ülkenin parasıyla hesaplanır: Avrupa’da birçok ülkede Euro, Birleşik Krallık’ta sterlin, ABD’de dolar.",
             cols=["Kalem", "Neyi kapsar", "Kime ödenir", "Tutar"],
             rows=[
                 ("Kurs ücreti", "Seçtiğiniz kurs tipi ve haftalık ders yoğunluğu", "Okula", "[[haftalık kurs ücreti]]"),
                 ("Konaklama", "Aile yanı, rezidans, öğrenci evi ya da paylaşımlı apart", "Okula ya da konaklama sağlayıcıya", "[[haftalık konaklama bandı]]"),
                 ("Depozito ve kayıt", "Okul politikasına göre; iptal koşulları yazılı", "Okula", "[[depozito tutarı]]"),
                 ("Vize ve sigorta", "Vize harcı, sağlık sigortası", "Konsolosluğa ve sigorta şirketine", "[[ülkeye göre tutar]]"),
                 ("Uçuş ve ilk hafta", "Bilet, transfer, ilk haftanın giderleri", "Sizin tercih ettiğiniz firmalara", "[[tahmini tutar]]"),
             ],
             note="Kur ve kampanya dönemlerini teklifinizde yazılı veririz; paket ve kampanya karşılaştırması da dosyanıza girer."),
        dict(type="faq", mist=True, items=[
            ("Ücretler hangi para biriminde?", "Okul ücretleri çoğunlukla gidilecek ülkenin parasıyla hesaplanır: Avrupa’da birçok ülkede Euro, Birleşik Krallık’ta sterlin, ABD’de dolar, Kanada ve Avustralya’da kendi dolarları. Kur ve kampanya bilgisini teklif gününde yazılı veririz."),
            ("Yoğun kurs mu genel kurs mu?", "Temel ve gramer ağırlıklı ilerlemek istiyorsanız yoğun kurs, ders saatini artırır. Seviyeniz iyiyse ama pratiğiniz azsa genel kurs, ders dışı zamanı konuşarak geçirmenize yer açar. İlk görüşmede hedefinize ve sürenize bakarak birlikte karar veririz."),
            ("İngilizce dışında dil seçebilir miyim?", "Evet. İngilizce başta olmak üzere Almanca, İspanyolca, Fransızca, İtalyanca ve daha birçok dilde hedefinize uygun okul ve süre seçilebilir."),
            ("Dil okuluyla birlikte çalışmak mümkün mü?", "Bazı ülkelerde çalışma izinli dil programları bulunur; ancak hak programa, süreye ve ülkenin güncel kuralına bağlıdır. Çalışma hakkı vaat etmeyiz, resmî kaynaktan teyit ederek bilgilendiririz."),
        ]),
        dict(type="related", title="Aynı rotadan sıradaki sayfalar", cards=["dil-okullari/malta", "universite/hub", "work-study/overview"],
             more="Ayrıca: {IELTS hazırlığı|dil-okullari/ielts-kurs}, {TOEFL hazırlığı|dil-okullari/toefl-kurs}, {süre planlama|dil-okullari/sure-planlama} ve {genel İngilizce|dil-okullari/genel-ingilizce}.",
             meta={"dil-okullari/malta": "Ülke detayı, önizlemede hazır", "universite/hub": "Lisans için yurtdışı", "work-study/overview": "Eğitimle birlikte çalışma modelleri"}),
        dict(type="form", program="Dil okulu", country="Henüz karar vermedim",
             lead="Seviyenizi, hedefinizi ve takviminizi bırakın; danışmanınız aynı gün sizi arasın. İlk görüşme ücretsizdir, ofiste ya da çevrimiçi yapılır."),
    ],
))

# ======================================================================================
# dil-okullari/malta
# ======================================================================================
PAGES.append(dict(
    path="dil-okullari/malta",
    section="dil-okullari",
    title="Malta’da dil okulu",
    desc="Malta’da dil okulu: bölge seçimi, program türleri, konaklama, IELTS ve çalışma çerçevesi. Yön A: Net Rota iç sayfa tasarımı.",
    ribbon="Malta dil okulu ülke sayfası",
    note="Ülke sayfaları, canlı sitedeki makale yapısını (bölüm başlıkları ve içindekiler) korur ama okunur bir editoryal sütuna oturtur. Vize ve çalışma konusu bilerek bir uyarı kutusunda: kesin hak dili yok, resmî kaynak yönlendirmesi var.",
    crumbs=[HOME, ("Dil okulları", "dil-okullari/hub"), ("Malta", "dil-okullari/malta")],
    hero=dict(
        eyebrow="Dil okulları · Ülke rehberi",
        h1=["Malta’da dil okulu:", "bölgeyi, konaklamayı ve", "bütçeyi önce netleştirin."],
        dek="İngilizce resmî dil, Akdeniz iklimi, kısa mesafeler. Hangi bölgede, hangi kursta, hangi konaklamayla gideceğinizi karşılaştırmalı yazarız; vize ve çalışma hakkı için resmî kaynakları esas alırız.",
        secondary=("Adımları ve ödemeleri görün", "#rota"),
        trust2=("map-pin", "St Julian’s, Sliema, Valletta, Gozo"),
        photo="malta_bay", pos="50% 55%", caption="Temsili fotoğraf: Malta, Unsplash",
    ),
    blocks=[
        dict(type="keyfacts", items=[
            ("Resmî dil", "İngilizce"),
            ("Bölgeler", "St Julian’s, Sliema, Valletta, Gozo"),
            ("Kurslar", "Genel, yoğun, iş İngilizcesi, IELTS ve TOEFL, yaş gruplu yaz kampları"),
            ("Haftalık kurs ücreti", "[[Malta için haftalık ücret bandı]]"),
        ]),
        dict(type="article", id="icerik", label="Malta rehberi",
             lead="Malta; resmî dilin İngilizce olması, Akdeniz iklimi ve yoğun dil okulu ağıyla özellikle Avrupa’dan kısa uçuşla ulaşmak isteyenler için popüler. Bu sayfa bölge, program ve konaklama kararlarını kolaylaştıran bir çerçeve sunar.",
             sections=[
                 sec("neden-malta", "Neden Malta?", "Neden Malta?",
                     render_checklist([
                         "**Dil ortamı:** Kampüsün dışında da İngilizce kullanma fırsatı.",
                         "**Okul ağı:** Akreditasyonlu kurumlar arasında geniş seçenek.",
                         "**Mesafeler:** Ada küçük; okul, konaklama ve sosyal hayat arası yollar kısa.",
                     ]),
                     P("Genel İngilizceyle başlayabilir, bir sınav hedefiniz varsa IELTS hazırlık bloğunu aynı yerde sürdürebilirsiniz."),
                     photo_fig("malta_terrace", "Temsili fotoğraf: Malta, Unsplash", "50% 15%")),
                 sec("bolge", "Bölge seçimi", "Bölge ve kampüs seçimi",
                     P("Aynı adada üç ayrı ritim var. Hangisinin size uyduğu, ne kadar sosyal bir ortam istediğinize bağlı."),
                     render_table(["Bölge", "Nasıl bir ritim", "Dikkat"], [
                         ("St Julian’s ve Sliema", "Okul ve sosyal imkânın yoğun olduğu çevre", "Kalabalık ve hareketli bir tempo"),
                         ("Valletta ve çevresi", "Daha sakin bir ritim", "Okul sayısı çevreye göre değişir"),
                         ("Gozo", "Az kalabalık, doğa ağırlıklı deneyim", "Okul dağılımı daha sınırlı olabilir"),
                     ], "Malta bölgeleri", pay_col=False)),
                 sec("program", "Program türleri", "Program türleri",
                     P("Standart ve yoğun genel İngilizce, iş İngilizcesine giriş, IELTS ve TOEFL hazırlığı ve yaş grubuna özel yaz kampları sık görülen seçeneklerdir."),
                     P("Broşürde haftalık ders sayısını, self-study ve atölye saatlerinden ayrı okuyun. Aynı “yoğun kurs” adı iki okulda çok farklı bir haftaya çıkabilir.")),
                 sec("konaklama", "Konaklama", "Konaklama",
                     P("Aile yanı, paylaşımlı öğrenci dairesi ve okul anlaşmalı rezidans yaygın seçeneklerdir. Sözleşmede depozito, iptal ve temizlik kurallarını netleştirin."),
                     P("Yaz sezonunda stok erken dolabildiği için erken rezervasyon önerilir.")),
                 sec("vize", "Vize ve çalışma", "Vize ve çalışma (genel bilgi)",
                     P("Kurs süresine ve statüye göre bazı düzenlemelerde çalışma ya da staj imkânından söz edilebilir; bu, kişiden kişiye değişir."),
                     render_callout("scale", "Resmî kaynak esastır", "Başvurudan önce güncel resmî kaynakları ve okulun öğrenci işlerinin yönlendirmesini esas alın. Campus Global hukuki danışmanlık vermez; evrak ve okul koordinasyonunda yanınızdadır.")),
                 sec("sonraki", "Sonraki adım", "Sonraki adım",
                     P("Şehir ve tarih netleşince okul kısa listesi için dosya açarız. Diğer ülkelerle kıyaslamak için {dil okulları sayfasına|dil-okullari/hub} bakabilir, çalışma beklentiniz varsa {Malta’da Work & Study|work-study/malta} notlarını okuyabilirsiniz.")),
             ]),
        dict(type="ledger", title="Malta için beş adım",
             lead="Süre, bölge ve konaklama kararlarını sırayla verir; her adımın belgesini ve ödemesini baştan görürsünüz.",
             steps=[
                 step("Ön görüşme", "Süreyi, hedefi (genel, IELTS, iş İngilizcesi) ve yaz mı yıl geneli mi gideceğinizi konuşuruz.", "Malta için yazılı ön plan: bölge, kurs tipi, tarih aralığı", "Ücretsiz", "Bu adımda ödeme yok."),
                 step("Bölge ve okul", "St Julian’s, Sliema, Valletta ya da Gozo’daki akredite okulları ders saati ve konaklamayla karşılaştırırız.", "Okul karşılaştırması ve konaklama seçenekleri", FEE, SIGN),
                 step("Kayıt ve konaklama", "Okul kaydı ve konaklama rezervasyonu; yaz için erken yer ayırtırız.", "Kabul belgesi ve okulun faturası", "Kurs ücreti ve konaklama depozitosu", "Okulun faturasıyla. [[ödeme kanalı]]"),
                 step("Vize ve sigorta", "Pasaportunuza ve kurs sürenize göre vize gerekip gerekmediğini resmî kaynaktan teyit eder, gerekiyorsa dosyayı hazırlarız.", "Vize gerekliliği notu ve evrak listesi", "Vize (gerekiyorsa) ve sağlık sigortası", "[[Malta için vize ve sigorta tutarı]]"),
                 step("Varış", "Havalimanı transferi, konaklama teslimi ve ilk hafta planı; ada küçük olduğu için okul ve ev arası kısa.", "Varış planı, okul ve konaklama iletişim bilgileri", "Uçuş ve ilk hafta giderleri", "Konaklamayı okul ayarlıyorsa 3. adımda ödenir."),
             ], assurance=ASSURE),
        dict(type="cost", id="maliyet", title="Malta’da bütçe kalemleri",
             lead="Okul ücreti ile konaklama ayrı kalemlerdir; sınav ücreti de kurs ücretine dahil olmayabilir.",
             cols=["Kalem", "Neyi kapsar", "Kime ödenir", "Tutar"],
             rows=[
                 ("Kurs", "Genel, yoğun, iş İngilizcesi ya da sınav hazırlığı", "Okula", "[[haftalık ücret]]"),
                 ("Konaklama", "Aile yanı, paylaşımlı öğrenci dairesi veya rezidans", "Okula ya da sağlayıcıya", "[[haftalık konaklama bandı]]"),
                 ("Depozito", "Sözleşmedeki depozito, iptal ve temizlik koşulları", "Sağlayıcıya", "[[depozito tutarı]]"),
                 ("Sınav ücreti", "IELTS ya da TOEFL kaydı; kontenjan ve tarih ayrıca kontrol edilir", "Sınav merkezine", "[[sınav ücreti]]"),
                 ("Uçuş ve transfer", "Bilet ve havalimanı transferi", "Firmalara", "[[tahmini tutar]]"),
             ]),
        dict(type="faq", mist=True, items=[
            ("Malta, İngiltere’ye göre daha ucuz mu?", "Okul ücreti ve konaklama bandı çoğu zaman İngiltere’nin büyük şehirlerine göre daha erişilebilir olabilir; ama uçuş sıklığı, sezon ve yaşam tarzı toplam maliyeti değiştirir. En sağlıklı kıyas, iki ülkeden aynı hafta sayısı ve ders yoğunluğuyla paralel teklif almaktır."),
            ("IELTS ya da Cambridge sınavına Malta’da hazırlanmak mantıklı mı?", "Akredite okullarda sınav odaklı bloklar ve sınav merkezi erişimi yaygındır. Sınav tarihini kurs bitişine kilitlemeden önce merkez kontenjanını ve vize süresini kontrol edin."),
            ("Öğrenci vizesiyle çalışma hakkı herkes için aynı mı?", "Hayır. Pasaporta, kurs süresine, okul tipine ve güncel düzenlemeye göre değişir; resmî kaynaktan teyit edilmelidir. Danışmanlık hukuki danışmanlık değildir, evrak ve okul koordinasyonunda yardımcı olur."),
        ]),
        dict(type="related", cards=["dil-okullari/hub", "work-study/malta", "yaz-okulu/ingiltere"],
             more="Ayrıca: {Malta’da yaz okulu|yaz-okulu/malta} ve {genel İngilizce kursları|dil-okullari/genel-ingilizce}.",
             meta={"dil-okullari/hub": "Tüm ülkeler ve kurslar", "work-study/malta": "Eğitimle birlikte çalışma notları", "yaz-okulu/ingiltere": "Genç öğrenciler için yaz programı"}),
        dict(type="form", program="Dil okulu", country="Malta",
             lead="Malta için süre, bölge ve tarih tercihlerinizi bırakın; danışmanınız aynı gün sizi arasın."),
    ],
))

# ======================================================================================
# universite/hub
# ======================================================================================
PAGES.append(dict(
    path="universite/hub",
    section="universite",
    title="Yurtdışında üniversite (lisans)",
    desc="Yurtdışında üniversite: ülkeye göre giriş yolu, belgeler, burs ve bütçe. Yön A: Net Rota iç sayfa tasarımı.",
    ribbon="Üniversite (lisans) bölüm sayfası",
    note="Lisans adayı ve ailesi için sayfa, ülkeleri bir vitrin gibi değil bir karşılaştırma gibi sunar: her ülkede hangi giriş yolunun (doğrudan, foundation, pathway) geçerli olduğu kart etiketlerinde yazılı. Ödeme sütunu başvuru ücretini, depozitoyu ve vize giderini ayrı kalemlere böler.",
    crumbs=[HOME, ("Üniversite", "universite/hub")],
    hero=dict(
        eyebrow="Üniversite · Genel bakış",
        h1=["Yurtdışında üniversite:", "ülkeye göre giriş yolu", "baştan net."],
        dek="Tıp, mühendislik, mimarlık, işletme, psikoloji, iletişim ve tasarım gibi bölümleri ülke sayfalarıyla eşleştiririz. Foundation, doğrudan lisans ya da pathway: her ülkenin başvuru takvimi, dil şartı ve mali ispat kuralı farklıdır; hepsini tek takvimde görürsünüz.",
        secondary=("Adımları ve ödemeleri görün", "#rota"),
        trust2=("calendar-check", "Son başvuru tarihleri tek takvimde"),
        photo="library", pos="50% 45%", caption="Temsili fotoğraf: üniversite kütüphanesi, Unsplash",
    ),
    blocks=[
        dict(type="keyfacts", items=[
            ("Giriş yolları", "Doğrudan lisans, foundation, pathway; ABD’de community college"),
            ("Sınavlar", "SAT, ACT ve dil testleri; ülkeye göre eşleştirilir"),
            ("Avrupa’da süre", "Birçok programda üç yıllık lisans yapısı"),
            ("Ücret ve depozito", "[[okul bazında tutarlar]]"),
        ]),
        dict(type="points", id="gerekce", mist=True, eyebrow="Üç soru", title="Lisansı yurtdışında düşünenlerin üç sorusu",
             lead="Karar çoğu zaman “hangi ülke” ile başlar; biz “hangi bölüm gerçekçi” sorusuyla başlarız.",
             items=[
                 ("Hangi bölüm, hangi ülke gerçekçi?", "Transkriptiniz, GPA’niz ve varsa uluslararası programlar (AP, IB, A-Level) birlikte okunur; gerçekçi bir üniversite ve bölüm seti çıkarılır."),
                 ("Dil ve gündelik hayat", "Eğitim dili akademik düzeyde ilerlemenizi, yeni bir kültüre ve kendi kararlarınızı almaya alışmanızı da kapsar. Bütçe yönetimi bunun bir parçasıdır."),
                 ("Diploma kariyere nasıl yansır?", "Saygın bir lisans diploması özgeçmişi güçlendirir; işverenler bağımsızlık, kültürlerarası iletişim ve problem çözme gibi yurtdışı deneyimlerine de değer verir."),
             ]),
        dict(type="countries", id="ulkeler", eyebrow="Ülke rehberleri", title="Hangi ülkede, hangi giriş yolu?",
             lead="Başvuru takvimi, dil yeterliliği ve mali ispat kuralları ülkeye göre değişir. Her kartta o ülkenin öne çıkan başlığı yazılı.",
             items=[
                 C("de", "Almanya", "Studienkolleg, blokaj hesabı, NC", "universite/almanya", ready=True),
                 C("gb", "İngiltere", "UCAS, foundation, doğrudan lisans", "universite/ingiltere"),
                 C("it", "İtalya", "IMAT, TOLC, ön kayıt", "universite/italya"),
                 C("pl", "Polonya", "Ülke rehberi", "universite/polonya"),
                 C("nl", "Hollanda", "Ülke rehberi", "universite/hollanda"),
                 C("hu", "Macaristan", "Ülke rehberi", "universite/macaristan"),
                 C("us", "Amerika", "Community college ya da doğrudan lisans", "universite/amerika"),
                 C("au", "Avustralya", "Ülke rehberi", "universite/avustralya-uni"),
                 C("ca", "Kanada", "Ülke rehberi", "universite/kanada-uni"),
                 C("cz", "Çekya", "Ülke rehberi", "universite/cekya-uni"),
                 C("fr", "Fransa", "Ülke rehberi", "universite/fransa-uni"),
                 C("kr", "Güney Kore", "Ülke rehberi", "universite/guney-kore-uni"),
             ],
             more="Diğer ülkeler: {İrlanda|universite/irlanda-uni}, {İspanya|universite/ispanya-uni}, {Letonya|universite/letonya-uni}, {Litvanya|universite/litvanya-uni}, {Rusya|universite/rusya-uni} ve {Ukrayna|universite/ukrayna-uni}."),
        dict(type="ledger", title="Lisans başvurusunda beş adım",
             lead="Başvuru, vize ve yerleşim tek takvimde ilerler; her adımın çıktısı elinizde olur.",
             steps=[
                 step("Profil ve hedef", "Eğitim geçmişinizi, sınavlarınızı, dil seviyenizi ve kariyer hedefinizi konuşur, hangi ülke ve bölümün gerçekçi olduğunu söyleriz.", "Yazılı profil notu ve transkript ön kontrolü", "Ücretsiz", "Bu adımda ödeme yok."),
                 step("Ülke ve kısa liste", "Üniversite ve programları önceliklendirir; foundation ile doğrudan lisansı, maliyet ve süreyi karşılaştırırız.", "Kısa liste, kalem kalem bütçe tablosu, son tarih takvimi", FEE, SIGN),
                 step("Başvuru", "Portal yüklemeleri, referanslar ve motivasyon metni; son tarihleri takip ederiz.", "Tamamlanmış başvuru dosyası, kabul ya da koşullu kabul mektubu", "Başvuru ücreti (varsa) ve depozito", "Üniversiteye ödenir. [[üniversiteye göre tutar]]"),
                 step("Vize", "CAS, I-20 benzeri belgeleri, finans kanıtını, randevuyu ve mülakat hazırlığını yürütürüz.", "Ülkeye özel evrak listesi ve randevu takvimi", "Vize harcı ve sağlık sigortası", "Konsolosluğa ödenir. Almanya için bloke hesap ayrıca planlanır."),
                 step("Yerleşim", "Konaklama, banka, oryantasyon ve ilk dönem için kontrol listesi veririz.", "Yerleşim kontrol listesi, ilk dönem notları", "Uçuş, konaklama depozitosu, ilk ay giderleri", "Hepsi bütçe tablosunda baştan ayrı kalemdir."),
             ], assurance=ASSURE),
        dict(type="cost", id="maliyet", title="Lisans bütçesinin kalemleri",
             lead="Eğitim ücreti toplamın yalnızca bir parçasıdır; ücretler ve depozito okul bazında değişir.",
             cols=["Kalem", "Neyi kapsar", "Kime ödenir", "Tutar"],
             rows=[
                 ("Eğitim ücreti", "Harç ya da dönem katkı payı; ülkeye ve üniversiteye göre", "Üniversiteye", "[[ülke ve okul bazında]]"),
                 ("Başvuru ve sınav", "Portal ücretleri, SAT ya da dil sınavı kayıtları", "Portala ve sınav merkezine", "[[toplam tutar]]"),
                 ("Konaklama ve yaşam", "Kira, yemek, ulaşım; şehre göre", "Sağlayıcılara", "[[aylık yaşam bandı]]"),
                 ("Sağlık sigortası", "Ülkenin gerektirdiği kapsam", "Sigorta şirketine", "[[yıllık tutar]]"),
                 ("Vize ve finans kanıtı", "Vize harcı; ülkeye göre bloke hesap ya da banka belgesi", "Konsolosluğa ve bankaya", "[[ülkeye göre tutar]]"),
             ]),
        dict(type="faq", mist=True, items=[
            ("Foundation mı, doğrudan lisans mı?", "Karar, lise diplomanıza, hedef bölüme ve ülkenin giriş kuralına göre verilir. Ülke sayfalarında iki yolun şartlarını, maliyetini ve süresini yan yana yazarız."),
            ("Avrupa’da lisans kaç yıl sürer?", "Avrupa’da birçok program üç yıllık lisans yapısıyla verilir ve bu, maliyet ile süre arasında verimli bir denge sunabilir. Yine de bölüme ve ülkeye göre değişir; ülke sayfasında doğrulanır."),
            ("Türkiye’ye dönersem diplomam geçerli olur mu?", "Denklik ve geçiş konuları ülkeye, programa ve hedefinize göre değerlendirilir. Bu yüzden Türkiye’ye dönüş ihtimali varsa denklik adımı en baştan plana yazılır."),
        ]),
        dict(type="related", cards=["universite/almanya", "yuksek-lisans/hub", "lise/overview"],
             more="Ayrıca: {başvuru yol haritası|universite/basvuru}, {belgeler ve zaman çizelgesi|universite/belgeler}, {burs rehberi|universite/burs} ve {SAT özeti|universite/sat-ozet}.",
             meta={"universite/almanya": "Ülke detayı, önizlemede hazır", "yuksek-lisans/hub": "Lisanstan sonraki adım", "lise/overview": "Üniversiteye daha erken hazırlık"}),
        dict(type="form", program="Üniversite (lisans)", country="Henüz karar vermedim",
             lead="Bölüm hedefinizi, not profilinizi ve ülke tercihlerinizi bırakın; danışmanınız aynı gün sizi arasın."),
    ],
))

# ======================================================================================
# universite/almanya
# ======================================================================================
PAGES.append(dict(
    path="universite/almanya",
    section="universite",
    title="Almanya’da üniversite",
    desc="Almanya’da üniversite: kamu üniversiteleri, Studienkolleg, NC puanı, dil sınavları ve blokaj hesabı. Yön A: Net Rota iç sayfa tasarımı.",
    ribbon="Almanya üniversite ülke sayfası",
    note="Almanya sayfasının bütün derdi tek bir cümlede: harç düşük görünür, toplam bütçe öyle değildir. Bu yüzden maliyet tablosu ve blokaj notu, uzun editoryal metnin içinde ve yine ayrı bir tabloda ikinci kez yer alır. Garanti dili kullanılmaz.",
    crumbs=[HOME, ("Üniversite", "universite/hub"), ("Almanya", "universite/almanya")],
    hero=dict(
        eyebrow="Üniversite · Ülke rehberi",
        h1=["Almanya’da üniversite:", "kamu üniversitesi,", "Studienkolleg ve blokaj tek planda."],
        dek="Harç düşük görünür ama toplam bütçe yalnızca harçtan oluşmaz. Lise diploması, bölüm, dil sınavı ve vize takvimi aynı anda okunmalı; biz bu dördünü aynı tabloya koyarız.",
        secondary=("Adımları ve ödemeleri görün", "#rota"),
        trust2=("file-check", "Belge hatasına tolerans düşük, takvim erken"),
        photo="berlin_tram", pos="45% 60%", caption="Temsili fotoğraf: Berlin, Unsplash",
    ),
    blocks=[
        dict(type="keyfacts", items=[
            ("Kurum türleri", "Universität ve uygulamalı bilimler üniversitesi (UAS)"),
            ("Giriş", "Doğrudan lisans ya da Studienkolleg hazırlık yılı"),
            ("Dil", "Almanca programlar için TestDaF, DSH, telc ya da eşdeğeri"),
            ("Blokaj hesabı", "[[güncel tutar, resmî kaynaktan]]"),
        ]),
        dict(type="article", id="icerik", label="Almanya rehberi",
             lead="Almanya, erişilebilir kamu üniversiteleri, güçlü araştırma geleneği ve teknik alanlardaki itibarıyla Türkiye’den lisans düşünenlerin sık baktığı rotalardan biri. Başvuru yalnızca okul seçmek değil; birkaç şeyi aynı anda doğru okumak.",
             sections=[
                 sec("sistem", "Üniversite sistemi", "Almanya’da üniversite sistemi",
                     P("Yükseköğretim iki ana hatta ilerler. Universität daha teorik, akademik ve araştırma temelli; uygulamalı bilimler üniversitesi (University of Applied Sciences ya da Fachhochschule) ise uygulama, staj ve sektör bağlantısı açısından daha pratik bir çizgide olabilir."),
                     P("Mühendislik, işletme, sosyal bilimler, sağlık bilimleri ya da tasarım: hedef alanınıza göre bu ayrım önem kazanır. Seçimde yalnızca sıralamaya değil; program diline, ders planına, staj bağlantısına ve Türkiye’ye dönüşte denklik beklentisine de bakılır."),
                     photo_fig("brandenburg_dusk", "Temsili fotoğraf: Berlin, Unsplash", "50% 40%")),
                 sec("giris", "Giriş senaryoları", "Türkiye’den giriş senaryoları",
                     P("En kritik soru, lise diplomanızın ve ders geçmişinizin Almanya’daki giriş koşullarıyla ne kadar örtüştüğü. Bazı öğrenciler doğrudan lisans birinci sınıfa başvurabilir; bazı profiller için Studienkolleg hazırlık yılı gündeme gelir ve yıl sonundaki Feststellungsprüfung ana programa geçişi belirler."),
                     P("Başvurudan önce dört soruyu netleştiririz:"),
                     render_checklist(["Hangi bölüm?", "Hangi lise türü?", "Hangi dersler?", "Hangi not profili?"]),
                     render_callout("info", "NC puanı sabit bir sayı değildir", "Tıp, diş hekimliği, eczacılık ve bazı kontenjanlı bölümlerde NC başvuru stratejisini doğrudan etkiler; ancak başvuru yılına, kontenjana, aday profiline ve üniversite politikasına göre şekillenir. Ayrıntı için {NC puanı rehberine|universite/almanya-nc-puan} ve {Türkiye lisesinden Alman üniversitesine geçiş|universite/tr-lise-alman-uni} yazısına bakın.")),
                 sec("dil", "Dil ve sınav", "Dil yeterliliği ve sınav planı",
                     P("Almanya’da lisans programlarının önemli bölümü Almanca yürütülür; bu programlar için TestDaF, DSH, telc ya da eşdeğer bir kanıt istenebilir. İngilizce lisans programları da var, ama lisans düzeyinde seçenek yüksek lisansa göre sınırlıdır."),
                     P("“Almanca bilmiyorum, İngilizce program bulurum” varsayımıyla ilerlemeyin; hedef bölüm listesini erken doğrulayın. Dil planı yalnızca sınav tarihi değildir: mevcut seviye, hedef bant, tekrar ihtimali, son başvuru tarihi ve vize dosyası aynı takvimde yer alır."),
                     P("Dil açığı varsa {Almanya’da dil okulu|dil-okullari/almanya} ya da {DSH ve TestDaF hazırlığı|dil-okullari/dsh-testdaf} başvuru planına paralel eklenebilir.")),
                 sec("butce", "Harç ve blokaj", "Harç, yaşam gideri ve blokaj hesabı",
                     P("Birçok kamu üniversitesinde harç erişilebilir; fakat toplam maliyet bundan ibaret değildir. Berlin, Münih, Hamburg, Köln gibi büyük şehirlerde kira ve yaşam gideri daha yüksek olabilir; küçük üniversite şehirleri bütçeye avantaj sağlayabilir, ancak program dili, staj ağı ve ulaşım bağlantıları da hesaba girer."),
                     P("Blokaj hesabı mali ispatın önemli bir parçası. Tutar dönemsel olarak güncellenebildiği için başvurudan önce resmî kaynaktan doğrulanmalı."),
                     render_table(["Kalem", "Not", "Tutar"], [
                         ("Harç ve dönem katkı payı", "Üniversiteye ve eyalete göre", "[[güncel tutar]]"),
                         ("Kira ve yaşam", "Şehre göre belirgin fark", "[[aylık yaşam bandı]]"),
                         ("Sağlık sigortası", "Kayıt ve vize için gerekli", "[[tutar]]"),
                         ("Blokaj hesabı", "Resmî kaynaktan güncel teyit", "[[güncel tutar]]"),
                     ], "Almanya bütçe kalemleri"),
                     P("Burs ya da part-time çalışma beklentisi varsa bunu garanti gelir gibi yazmayız; plan daha temkinli kurulur.")),
                 sec("plan", "Campus Global ile plan", "Campus Global ile Almanya başvuru planı",
                     P("Akademik profilinizi, hedef bölümünüzü, dil seviyenizi ve bütçenizi birlikte değerlendirir; transkript ve diploma incelemesinden doğrudan başvuru ya da Studienkolleg ihtimaline, üniversite ve şehir kısa listesinden dil sınavı takvimine ve belge kontrol listesine kadar süreci kurarız."),
                     render_callout("scale", "Garanti dili yok", "Bu destek kabul, vize ya da burs garantisi anlamına gelmez. Nihai kararları üniversite, resmî kurumlar ve vize birimleri verir. Bizim işimiz yanlış ülke, eksik belge ya da gerçekçi olmayan bütçe yüzünden zaman kaybetmenizi azaltmak.")),
             ]),
        dict(type="ledger", title="Almanya için beş adım",
             lead="Diploma kontrolünden yerleşime kadar; her adımın belgesi ve ödemesi baştan yazılı.",
             steps=[
                 step("Profil kontrolü", "Diploma, transkript ve lise türünüzü inceler; doğrudan başvuru mu Studienkolleg mi sorusuna ilk cevabı veririz.", "Yazılı profil notu: doğrudan lisans mı, Studienkolleg mi", "Ücretsiz", "Bu adımda ödeme yok."),
                 step("Bölüm, şehir ve dil planı", "Üniversite ve şehir kısa listesini, dil sınavı takvimini birlikte kurarız.", "Kısa liste, sınav takvimi, kalem kalem bütçe", FEE, SIGN),
                 step("Başvuru", "Belge kontrol listesi, çeviri ve onay adımları, portal yüklemeleri ve son tarih takibi.", "Tamamlanmış dosya, kabul ya da Studienkolleg yeri", "Başvuru ve dönem katkı payı", "Üniversiteye ödenir. [[üniversiteye göre tutar]]"),
                 step("Blokaj ve vize", "Blokaj hesabı, sağlık sigortası ve konsolosluk randevusunu birlikte planlarız.", "Mali ispat listesi ve randevu takvimi", "Bloke hesaba yatırılan tutar, vize harcı", "Blokaj tutarı resmî kaynaktan güncel teyit edilir. [[güncel tutar]]"),
                 step("Yerleşim", "Şehirde konaklama, sağlık sigortası kaydı ve ilk ay için sıralı bir plan veririz.", "Varış ve kayıt planı", "Konaklama depozitosu, ilk ay giderleri", "Hepsi bütçe tablosunda ayrı kalemdir."),
             ], assurance=ASSURE),
        dict(type="faq", items=[
            ("Almanya’da kamu üniversiteleri ücretsiz mi?", "Birçok kamu üniversitesinde harç düşük olabilir; ancak dönem katkı payı, eyalet farkı, özel program ücreti, yaşam gideri ve blokaj hesabı birlikte hesaplanmalı. Güncel ücreti her zaman üniversitenin ve eyaletin duyurusundan teyit ederiz."),
            ("Studienkolleg herkese şart mı?", "Hayır. İhtiyaç; lise diplomanıza, ders içeriğine, hedef bölüme ve üniversitenin giriş koşuluna göre değişir. Bazı öğrenciler doğrudan lisansa başvurur, bazıları hazırlık yılı ve Feststellungsprüfung ile ilerler."),
            ("Almanca bilmeden Almanya’da üniversite okunur mu?", "İngilizce lisans programları vardır ama sayıları ve kontenjanları sınırlı olabilir. Almanca programlar için TestDaF, DSH ya da eşdeğeri istenebilir; günlük hayat ve staj için de Almanca ciddi avantaj sağlar."),
            ("Blokaj hesabı kabul anlamına gelir mi?", "Hayır. Blokaj hesabı mali ispatın bir parçasıdır; kabul, vize ve kayıt kararları ayrı değerlendirmelere bağlıdır. Akademik uygunluk, belge seti, dil kanıtı ve vize takvimi birlikte planlanır."),
        ]),
        dict(type="related", cards=["universite/hub", "yuksek-lisans/hub", "dil-okullari/hub"],
             more="Ayrıca: {Almanya’da dil okulu|dil-okullari/almanya}, {belgeler ve zaman çizelgesi|universite/belgeler} ve {lisans başvuru yol haritası|universite/basvuru}.",
             meta={"universite/hub": "Tüm ülkeler", "yuksek-lisans/hub": "Lisanstan sonra master", "dil-okullari/hub": "Önce dil planı"}),
        dict(type="form", program="Üniversite (lisans)", country="Almanya",
             lead="Bölümünüzü, lise türünüzü ve dil seviyenizi bırakın; danışmanınız Almanya planınızı birlikte çıkarmak için aynı gün sizi arasın."),
    ],
))

# ======================================================================================
# yuksek-lisans/hub
# ======================================================================================
PAGES.append(dict(
    path="yuksek-lisans/hub",
    section="yuksek-lisans",
    title="Yurtdışında yüksek lisans",
    desc="Yurtdışında yüksek lisans: program eşleştirme, SOP, CV ve referans, burs ve vize süreci. Yön A: Net Rota iç sayfa tasarımı.",
    ribbon="Yüksek lisans bölüm sayfası",
    note="Yüksek lisans adayı genelde yalnız ve zaman baskısı altında karar veriyor; bu yüzden sayfa dosya içeriğini (SOP, CV, referans, sınav) ve takvimi öne çıkarıyor. Maliyet tablosu burs ve asistanlığı garanti gibi göstermez, ayrı satır olarak “kesin değil” notuyla verir.",
    crumbs=[HOME, ("Yüksek lisans", "yuksek-lisans/hub")],
    hero=dict(
        eyebrow="Yüksek lisans · Genel bakış",
        h1=["Yurtdışında yüksek lisans:", "program, dosya ve takvim", "tek rotada."],
        dek="Taught ya da research, MSc, MA, MBA: ülkeye göre çalışma izni ve mezuniyet sonrası seçenekleri önceden anlatırız. SOP’tan referansa, GRE ve GMAT’ten I-20 ya da CAS’a kadar her belge tek takvimde.",
        secondary=("Adımları ve ödemeleri görün", "#rota"),
        trust2=("graduation-cap", "Taught, research ve MBA seçenekleri"),
        photo="grad_caps", pos="50% 55%", caption="Temsili fotoğraf: mezuniyet, Unsplash",
    ),
    blocks=[
        dict(type="keyfacts", items=[
            ("Program türleri", "Taught master, research, MBA ve uzmanlık programları"),
            ("Sınavlar", "GRE, GMAT ve dil testleri, üniversite bazında çizelgelenir"),
            ("Dosya", "SOP, CV, referans ve portal yüklemeleri"),
            ("Kabul sonrası", "I-20 ya da CAS benzeri belgeler ve vize"),
        ]),
        dict(type="points", id="hizmet", mist=True, eyebrow="Üç iş", title="Dosyanızda yaptığımız üç iş",
             lead="Kabul almak kadar, kabul sonrası takvimi ve bütçeyi doğru kurmak da dosyanın parçası.",
             items=[
                 ("Akademik eşleştirme", "Disiplin, sıralama, süre ve mezuniyet sonrası hedefe göre program seçimi; research programlarında danışman ve süpervizyon uyumu da değerlendirilir. Taught ile research ayrımı ve müfredat karşılaştırması yazılı gelir."),
                 ("Başvuru seti", "CV, SOP ve referanslar tek profesyonel hikâyede birleşir. Her okulun motivasyon beklentisi farklıdır; kopyala-yapıştır yerine programa özel paragraflar hedeflenir, portal yüklemeleri son tarihlerle izlenir."),
                 ("Finansman ve yerleşim", "Öğrenim ve yaşam bütçesi, burs ve asistantship fırsatları ülke bazında özetlenir. Kabul sonrası kayıt, ön ödeme, vize, konaklama ve banka adımları paralel yürür."),
             ]),
        dict(type="countries", id="ulkeler", eyebrow="Ülke rehberleri", title="Hangi ülkede master?",
             lead="Program maliyetleri ve süreleri ülke sayfalarında derinleşir. Seçim yaparken taught ya da araştırma ağırlıklı seçenekleri netleştiririz.",
             items=[
                 C("de", "Almanya", "Ülke rehberi", "yuksek-lisans/almanya"),
                 C("us", "ABD", "SOP, GRE ve GMAT, STEM OPT", "yuksek-lisans/abd", ready=True),
                 C("gb", "İngiltere", "Ülke rehberi", "yuksek-lisans/ingiltere"),
                 C("ca", "Kanada", "Ülke rehberi", "yuksek-lisans/kanada"),
                 C("nl", "Hollanda", "Ülke rehberi", "yuksek-lisans/hollanda"),
                 C("ie", "İrlanda", "Ülke rehberi", "yuksek-lisans/irlanda"),
                 C("au", "Avustralya", "Ülke rehberi", "yuksek-lisans/avustralya"),
                 C("fr", "Fransa", "Ülke rehberi", "yuksek-lisans/fransa"),
                 C("it", "İtalya", "Ülke rehberi", "yuksek-lisans/italya"),
                 C("es", "İspanya", "Ülke rehberi", "yuksek-lisans/ispanya"),
                 C("pl", "Polonya", "Ülke rehberi", "yuksek-lisans/polonya"),
                 C("cz", "Çekya", "Ülke rehberi", "yuksek-lisans/cekya"),
             ],
             more="Diğer ülkeler: {Macaristan|yuksek-lisans/macaristan}, {Güney Kore|yuksek-lisans/guney-kore}, {Letonya|yuksek-lisans/letonya}, {Litvanya|yuksek-lisans/litvanya}, {Rusya|yuksek-lisans/rusya} ve {Ukrayna|yuksek-lisans/ukrayna}."),
        dict(type="ledger", title="Yüksek lisansta beş adım",
             lead="Hedeften varışa tek dosya; SOP’un hangi turda, hangi referansın ne zaman istendiği baştan takvimde.",
             steps=[
                 step("Hedef", "Disiplin, süre, kariyer hedefi ve varsa ülke önceliğinizi netleştiririz; master ile uzun vadeli akademik planı birlikte görürüz.", "Yazılı hedef notu ve takvim taslağı", "Ücretsiz", "Bu adımda ödeme yok."),
                 step("Kısa liste", "Programları, giriş notunu, sınav ve dil şartlarını karşılaştırırız; GRE ve GMAT’in gerekli ya da waiver olduğu senaryoları ayırırız.", "Kısa liste, sınav ve şart tablosu, kalem kalem bütçe", FEE, SIGN),
                 step("Dosya", "SOP, CV ve referansları programa göre revize eder, portal ve ek soruları son tarihlerle izleriz.", "Hazır başvuru seti ve gönderim takvimi", "Başvuru ücretleri ve sınav kayıtları", "Okullara ve sınav kuruluşlarına ödenir. [[okul başına tutar]]"),
                 step("Kabul ve ön ödeme", "Kabulü, funding sonucunu ve ön ödeme koşullarını okurken yanınızda oluruz; kayıt onayı tamamlanır.", "Kabul mektubu, I-20 ya da CAS belgesi", "Ön ödeme ve depozito", "Üniversiteye ödenir. [[okula göre tutar]]"),
                 step("Vize ve varış", "Konsolosluk evrakları, konaklama ve banka hesabı adımlarını yürütür, varış planını veririz.", "Evrak listesi, randevu ve varış planı", "Vize ücretleri, uçuş, ilk ay", "Hepsi bütçe tablosunda baştan ayrı kalemdir."),
             ], assurance=ASSURE),
        dict(type="cost", id="maliyet", title="Yüksek lisans maliyet kalemleri",
             lead="Burs ve asistanlık seçenekleri ülke bazında özetlenir; kesin değildir, bu yüzden bütçeyi onlara dayandırmayız.",
             cols=["Kalem", "Neyi kapsar", "Kime ödenir", "Tutar"],
             rows=[
                 ("Öğrenim ücreti", "Program ve ülkeye göre yıllık ya da toplam", "Üniversiteye", "[[ülke ve programa göre]]"),
                 ("Başvuru ve sınav", "Başvuru ücretleri, GRE ya da GMAT, dil sınavı", "Okullara ve sınav kuruluşlarına", "[[toplam tutar]]"),
                 ("Yaşam gideri", "Konaklama, yemek, ulaşım; şehre göre", "Sağlayıcılara", "[[aylık yaşam bandı]]"),
                 ("Sağlık sigortası ve vize", "Ülkenin gerektirdiği sigorta, vize ve finansal belgeler", "Sigorta şirketine ve konsolosluğa", "[[ülkeye göre tutar]]"),
                 ("Burs ve asistanlık", "Okula ve bölüme göre değişir, kesin değildir", "Size ödenir ya da ücretten düşer", "[[varsa tutar]]"),
             ]),
        dict(type="faq", mist=True, items=[
            ("Taught master ile research master farkı nedir?", "Taught programlar ders ağırlıklıdır ve genelde daha kısa sürede biter; research programları araştırma ve tez ağırlıklıdır, danışman uyumu belirleyicidir. Süre, müfredat ve mezuniyet sonrası çıktı birlikte karşılaştırılır."),
            ("GRE ya da GMAT şart mı?", "Üniversiteye ve programa göre değişir. Bazı programlar test optional ya da waiver sunar; rekabetli programlarda güçlü bir skor dosyayı destekleyebilir. Hangi okul için hangi senaryo geçerli, kısa listeyle birlikte yazılı gelir."),
            ("Burs ya da asistanlık alabilir miyim?", "Kesin söz veremeyiz. Burs ve assistantship seçenekleri okula, bölüm bütçesine, son tarihe ve rekabete göre değişir; biz seçenekleri ve takvimi çıkarırız, karar okulundur."),
        ]),
        dict(type="related", cards=["yuksek-lisans/abd", "universite/hub", "work-study/overview"],
             more="Ayrıca: {GRE rehberi|yuksek-lisans/gre-rehber}, {GMAT rehberi|yuksek-lisans/gmat-rehber}, {bütçe kalemleri|yuksek-lisans/butce-kalemleri} ve {mezuniyet sonrası çalışma|yuksek-lisans/post-study-calisma}.",
             meta={"yuksek-lisans/abd": "Ülke detayı, önizlemede hazır", "universite/hub": "Önce lisans mı düşünüyorsunuz?", "work-study/overview": "Eğitimle birlikte çalışma"}),
        dict(type="form", program="Yüksek lisans (MSc, MBA, doktora)", country="Henüz karar vermedim",
             lead="Alanınızı, mezun olduğunuz bölümü ve sınav durumunuzu bırakın; danışmanınız aynı gün sizi arasın."),
    ],
))

# ======================================================================================
# yuksek-lisans/abd
# ======================================================================================
PAGES.append(dict(
    path="yuksek-lisans/abd",
    section="yuksek-lisans",
    title="ABD’de yüksek lisans",
    desc="ABD’de yüksek lisans: MS, MEng, SOP, GRE ve GMAT, WES, funding ve STEM OPT için planlama rehberi. Yön A: Net Rota iç sayfa tasarımı.",
    ribbon="ABD yüksek lisans ülke sayfası",
    note="ABD sayfasında en kritik dil kararı, kesin vaat dilinden kaçınmak: STEM OPT, funding ve vize başlıkları bir uyarı kutusunda ve SSS’de “hayır, her programda değil” biçiminde. Sayfa uzun bir editoryal sütun ve ödeme sütunlu bir rota tablosuyla ilerler.",
    crumbs=[HOME, ("Yüksek lisans", "yuksek-lisans/hub"), ("ABD", "yuksek-lisans/abd")],
    hero=dict(
        eyebrow="Yüksek lisans · Ülke rehberi",
        h1=["ABD’de yüksek lisans:", "MS, MEng ve STEM OPT için", "dosyanızı önce planlayın."],
        dek="Okul listesi, SOP ve CV stratejisi, referans takvimi, sınav şartları ve mali evraklar tek zaman çizelgesinde. STEM OPT, funding ve vize gibi başlıklarda kesin vaat yok; her biri resmî kaynak ve üniversite şartnamesiyle doğrulanır.",
        secondary=("Adımları ve ödemeleri görün", "#rota"),
        trust2=("scale", "Garanti değil, doğrulanmış plan"),
        photo="graduation_back", pos="50% 35%", caption="Temsili fotoğraf: mezuniyet, Unsplash",
    ),
    blocks=[
        dict(type="keyfacts", items=[
            ("Dereceler", "MS, MEng, MPS ve MBA gibi farklı çıktılar"),
            ("Dosya", "SOP, CV, akademik referans, transkript, sınav skoru"),
            ("Değerlendirme", "Okula göre WES ya da benzeri transkript değerlendirmesi"),
            ("Funding", "Asistanlık, burs, ücret indirimi: kesin değil"),
        ]),
        dict(type="article", id="icerik", label="ABD yüksek lisans rehberi",
             lead="ABD master başvurusu geniş bir planlama alanı: akademik çeşitlilik, araştırma odaklı programlar ve sektör bağlantıları. Derece türü aynı ülkede çok farklı kariyer çıktıları doğurabildiği için okul sıralamasından önce program içeriği ve mezun profiline bakılır.",
             sections=[
                 sec("program", "Program seçimi", "Program seçimi",
                     P("MS programları çoğu zaman araştırma, teknik uzmanlık ve doktora geçişi için güçlü bir zemin sunar. MEng bazı okullarda daha uygulamalı, proje ya da endüstri odaklıdır. MPS ve profesyonel master programlarında sektör bağlantısı öne çıkar, akademik araştırma beklentisi farklıdır."),
                     P("Kısa listeyi yalnızca marka üzerinden kurmayız; şu başlıklara bakarız:"),
                     render_checklist(["Ders planı ve kredi yükü", "Capstone ya da thesis seçeneği", "Mezunların çalıştığı sektörler", "Kampüs lokasyonu", "Programın kabul ettiği önkoşul dersler"]),
                     P("Bu yaklaşım reach, match ve safety dengesini daha gerçekçi kurar.")),
                 sec("basvuru", "Başvuru bileşenleri", "Başvuru bileşenleri",
                     P("SOP, CV, akademik referans, transkript, sınav skoru ve portföy ya da proje örnekleri birlikte değerlendirilir. Portal ve round akışıyla GRE ve GMAT hazırlığı aynı takvimde yürümeli."),
                     P("SOP’ta “ABD’de okumak istiyorum” gibi genel ifadeler yerine hedef programdaki dersler, araştırma grupları, önceki projeleriniz ve kariyer hedefiniz arasında net bir bağ kurulur. Referansların da aynı hikâyeyi desteklemesi dosyanın bütünlüğünü artırır."),
                     photo_fig("nyc_friends", "Temsili fotoğraf: New York, Unsplash", "50% 35%")),
                 sec("funding", "Funding ve maliyet", "Funding ve maliyet",
                     P("Asistanlık, burs ve ücret indirimi seçenekleri yüksek rekabetlidir. Bazı destekler başvuruyla birlikte otomatik değerlendirilir; bazıları ayrı form, hoca iletişimi ya da erken başvuru ister. Bu yüzden funding takvimini kabul takviminden ayrı izleriz."),
                     render_table(["Kalem", "Not", "Tutar"], [
                         ("Tuition", "Programa ve okula göre yıllık", "[[program bazında]]"),
                         ("Başvuru ücreti, skor gönderimi, transkript değerlendirmesi", "Okul başına tekrar eder", "[[okul başına]]"),
                         ("Sağlık sigortası ve yaşam", "Kampüs şehrine göre", "[[yıllık bant]]"),
                         ("Vize öncesi mali belgeler", "Banka ve sponsor belgeleri", "[[tutar]]"),
                     ], "ABD yüksek lisans bütçe kalemleri"),
                     P("ABD pahalı bir rota olabilir; güçlü bir akademik hedefle sürdürülebilir bir finansal planı birlikte kurarız.")),
                 sec("stem", "STEM OPT", "STEM OPT ve kariyer planı",
                     P("Veri bilimi, yapay zekâ, finans mühendisliği ya da biyoteknoloji gibi alanlarda başvuruyorsanız önceki derslerinizi ve projelerinizi hedef programın diliyle anlatabilmeniz gerekir. Programın kampüs içi iş ya da araştırma imkânı ve mezunların hangi şirketlere geçtiği de ayrıca incelenir."),
                     render_callout("scale", "STEM OPT her programa çıkmaz", "Uygunluk program adından değil; okulun bildirdiği program kodundan, güncel resmî kurallardan ve kişisel statünüzden çıkar. Bu yüzden kesin hak dili kullanmaz, her başlığı resmî kaynak ve üniversite şartnamesiyle doğrularız.")),
                 sec("sonraki", "Sonraki adımlar", "Sonraki adımlar",
                     P("Başvuru adımlarını {ABD başvuru adımları|yuksek-lisans/abd-basvuru-adimlari}, sınav hazırlığını {GRE|yuksek-lisans/gre-rehber} ve {GMAT rehberlerinde|yuksek-lisans/gmat-rehber}, bütçeyi {bütçe kalemleri|yuksek-lisans/butce-kalemleri} sayfasında görebilirsiniz. Genel çerçeve için {yüksek lisans sayfasına|yuksek-lisans/hub} dönün.")),
             ]),
        dict(type="ledger", title="ABD yüksek lisansında beş adım",
             lead="Başvuru turları ve funding takvimi ayrı izlenir; ödeme sütunu bu yüzden okul başına tekrar eden kalemleri ayrı yazar.",
             steps=[
                 step("Hedef ve program tipi", "MS, MEng, MPS ya da MBA arasında kariyer hedefinize uyanı konuşur, sınav yükünü çıkarırız.", "Yazılı hedef notu, sınav ve takvim taslağı", "Ücretsiz", "Bu adımda ödeme yok."),
                 step("Kısa liste", "Reach, match ve safety dengesiyle program listesi; ders planı, mezun profili ve funding olasılığı yan yana.", "Kısa liste ve kalem kalem bütçe tablosu", FEE, SIGN),
                 step("SOP, CV, referans, sınav", "SOP ve CV programa göre yazılır, referanslar planlanır, GRE ya da GMAT takvimi kurulur.", "Hazır başvuru seti ve gönderim takvimi", "Başvuru ücreti, skor gönderimi, transkript değerlendirmesi", "Okul başına tekrar eder. [[okul başına tutar]]"),
                 step("Kabul ve I-20", "Kabulleri, funding sonuçlarını ve ön ödeme koşullarını okur; I-20 sürecini yürütürüz.", "Kabul mektubu ve I-20 belgesi", "Depozito ve vize ücretleri", "Üniversiteye ve resmî kurumlara ödenir. [[tutar]]"),
                 step("Vize ve varış", "F-1 dosyası, randevu ve mülakat hazırlığı; konaklama ve banka hesabı adımları.", "Evrak listesi, randevu takvimi, varış planı", "Uçuş, sigorta, ilk ay", "Hepsi bütçe tablosunda ayrı kalemdir."),
             ], assurance=ASSURE),
        dict(type="faq", mist=True, items=[
            ("STEM OPT her programa çıkar mı?", "Hayır. Uygunluk program adından değil, okulun bildirdiği program kodu, güncel resmî kurallar ve öğrencinin statüsü üzerinden değerlendirilir. Başvurudan önce ilgili bölümden ve resmî kaynaklardan doğrulama yapılmalıdır."),
            ("GRE kalktı mı?", "Bazı ABD programları test optional ya da waiver sunar; bu sınavın tamamen önemsiz olduğu anlamına gelmez. Rekabetli mühendislik, veri, ekonomi ve finans programlarında güçlü bir GRE ya da GMAT skoru dosyayı destekleyebilir."),
            ("WES zorunlu mu?", "Her okul WES ya da benzeri bir transkript değerlendirmesi istemez. İstenen durumlarda süreç birkaç hafta sürebileceğinden, okul listesi netleşir netleşmez koşullar kontrol edilir."),
            ("Funding kesin alınabilir mi?", "Hayır. TA, RA, merit bursu ya da tuition discount; okul, bölüm bütçesi, son tarih, akademik profil ve rekabete göre değişir. Biz seçenekleri planlamaya yardım ederiz; karar okulundur."),
        ]),
        dict(type="related", cards=["yuksek-lisans/hub", "lise/abd", "universite/hub"],
             more="Ayrıca: {GRE rehberi|yuksek-lisans/gre-rehber}, {GMAT rehberi|yuksek-lisans/gmat-rehber} ve {mezuniyet sonrası çalışma|yuksek-lisans/post-study-calisma}.",
             meta={"yuksek-lisans/hub": "Tüm ülkeler ve süreç", "lise/abd": "Aynı ülkede lise yolu", "universite/hub": "Lisans için yurtdışı"}),
        dict(type="form", program="Yüksek lisans (MSc, MBA, doktora)", country="ABD",
             lead="Alanınızı, sınav durumunuzu ve hedef programlarınızı bırakın; danışmanınız ABD dosyanızı birlikte planlamak için aynı gün sizi arasın."),
    ],
))
