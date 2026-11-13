# Inner page content, part 1: Dil okulları, Üniversite, Yüksek lisans. Facts come from the live pages; wording is ours.
V = "[veri: "

PAGES = []

# ------------------------------------------------------------------ dil-okullari/hub
PAGES.append(dict(
    path="/dil-okullari/hub/", section="Dil okulları", crumb="Dil okulları", kicker="Dil okulları · bölüm rehberi",
    h1="Yurtdışında dil okulu: ülkeye, kursa ve konaklamaya göre rehber",
    lede="Genel, akademik ya da iş İngilizcesi; ülkeyi, süreyi ve konaklamayı aynı dosyada planlıyoruz. Fiyatları yazılı ve kalem kalem görürsünüz.",
    photo="team", meta=[("globe", "22 ülkede rota"), ("clock", "Bölüm rehberi")],
    program="Dil okulu", country="",
    title="Dil okulları | Campus Global (Yön D · Rehber)", desc="Yurtdışı dil okulları: ülke, kurs yoğunluğu, konaklama ve vize adımları tek rehberde.",
    related=["/dil-okullari/malta/", "/work-study/overview/", "/yaz-okulu/ingiltere/"],
    blocks=[
        dict(type="facts", id="hizli", h="Hızlı bakış", nav="Hızlı bakış", items=[
            ("Kurs türleri", "Genel, akademik, iş İngilizcesi, sınav hazırlığı"),
            ("Ücret birimi", "Çoğunlukla hedef ülkenin para birimi (Euro, sterlin, dolar)"),
            ("Konaklama", "Aile yanı, rezidans, öğrenci evi, paylaşımlı apart"),
            ("İlk dönüş", "Talebinizden sonra aynı iş günü içinde hedeflenir"),
        ]),
        dict(type="cards", id="kimler", h="Bu yol kimler için?", intro="Dil okulu tek bir ürün değil; hedefinize göre dört farklı hat var.", items=[
            dict(icon="message-square", t="Seviyesini yükseltmek isteyenler", d="Genel İngilizce ya da yoğun kurs: haftalık ders saatini hedefinize göre seçeriz."),
            dict(icon="file-pen-line", t="Sınav hedefi olanlar", d="IELTS ve benzeri sınavlar için akademik hazırlık blokları; sınav tarihi kurs bitişine göre planlanır."),
            dict(icon="briefcase", t="İş hayatı için öğrenenler", d="İş İngilizcesi ve 30 yaş üstü programları; kariyer hedefine göre süre ve yoğunluk."),
            dict(icon="sparkles", t="Özel hat arayanlar", d="Havacılık İngilizcesi, hukuk İngilizcesi ya da öğretmen eğitimi odaklı programlar."),
        ]),
        dict(type="countries", id="ulkeler", h="Ülke rehberleri", intro="Ülkeye tıklayın; her ülkede kurs, konaklama ve vize notları ayrı sayfada.", items=[
            ("ingiltere", "Dil okulu"), ("malta", "Dil okulu · Work & Study"), ("abd", "Dil okulu"), ("kanada", "Dil okulu"), ("irlanda", "Dil okulu"),
            ("avustralya", "Dil okulu"), ("almanya", "Dil okulu"), ("fransa", "Dil okulu"), ("italya", "Dil okulu"), ("hollanda", "Dil okulu"),
        ], lane_paths={"ingiltere": "/dil-okullari/ingiltere/", "malta": "/dil-okullari/malta/", "abd": "/dil-okullari/amerika/", "kanada": "/dil-okullari/kanada/", "irlanda": "/dil-okullari/irlanda/", "avustralya": "/dil-okullari/avustralya/", "almanya": "/dil-okullari/almanya/", "fransa": "/dil-okullari/fransa/", "italya": "/dil-okullari/italya/", "hollanda": "/dil-okullari/hollanda/"}),
        dict(type="cards", id="kararlar", h="Üç karar, tek dosya", intro="Dil okulu planı üç kararın birlikte verilmesiyle sağlamlaşır.", numbered=True, items=[
            dict(t="Kurs ve yoğunluk", d="Temel seviyedeyseniz yoğun kurs haftalık ders sayısını artırır. Seviyeniz yeterli ama pratik eksikse genel kurs, ders dışı zamanı konuşarak geçirmenize yer bırakır."),
            dict(t="Konaklama", d="Okulun partner konaklamaları arasından kendinizi güvende hissedeceğiniz seçeneği ihtiyaç ve bütçeye göre ayırırız. İyi bir dil eğitimi kadar rahat bir ev de önemli."),
            dict(t="Vize ve dosya", d="Her ülkenin ölçütleri ve her öğrencinin profili farklı. Güncel büyükelçilik bilgisine göre kişiye özel dosya hazırlar, randevu adımlarında yanınızda kalırız."),
        ]),
        dict(type="steps", id="surec", h="Dört adımda süreç", intro="Her aşamada yazılı özet ve tarih hatları paylaşılır; okul başvurusu ile vize paralel yürür.", items=[
            ("Görüşme", "Mevcut seviye, süre, bütçe ve hedef konuşulur; ülke ve kurs tipi birlikte seçilir."),
            ("Teklif", "Okul ve tarih alternatifleri, kurs ve konaklama kalemleri ülke parası üzerinden net bir maliyet özetinde toplanır."),
            ("Başvuru", "Okul kaydı ve öğrenci vizesi dosyası paralel ilerler; evrak seti profilinize göre hazırlanır."),
            ("Gidiş", "Kabul ve vizeden sonra konaklama kesinleşir; uçuş ve varış koordine edilir, oryantasyon notları paylaşılır."),
        ]),
        dict(type="table", id="maliyet", h="Bütçeyi kalem kalem görün", intro="Rakamlar okul, şehir, sezon ve kura göre değişir; yazılı teklif ilk görüşmeden sonra hazırlanır.", head=["Kalem", "Ne içerir", "Tutar"], rows=[
            ["Kurs ücreti", "Haftalık ders saati, kurs süresi, materyal", V + "haftalık ücret bandı]"],
            ["Konaklama", "Aile yanı, rezidans ya da paylaşımlı daire; depozito ayrı", V + "haftalık konaklama bandı]"],
            ["Kayıt ve sınav", "Kayıt ücreti, sınav ücreti, varsa transfer", V + "kayıt ve sınav kalemleri]"],
            ["Sigorta ve vize", "Sağlık sigortası, vize başvuru masrafları", V + "sigorta ve vize masrafı]"],
        ], note="Kampanya ve paket dönemlerinde yazılı karşılaştırma sunarız; iptal ve depozito koşulları önceden paylaşılır."),
        dict(type="faq", id="sss", h="Sık sorulan sorular", items=[
            ("Okul ücretleri hangi para biriminde hesaplanır?", "Çoğu ülkede hedef ülkenin para birimiyle: Avrupa'da genelde Euro, Birleşik Krallık'ta sterlin, ABD'de dolar. Kur ve kampanya dönemlerini yazılı özetle netleştiririz."),
            ("Konaklamayı kim ayarlıyor?", "Okulun partner seçenekleri arasından siz seçersiniz; biz rezervasyon adımlarını ve sözleşme koşullarını sizinle birlikte kontrol ederiz."),
            ("Çalışma izinli program var mı?", "Bazı ülkelerde çalışma hakkı tanıyan program seçenekleri olabilir; kurallar ülkeye ve statüye göre değişir. Resmi kaynaklarla teyit ederiz, [[Work & Study rehberine|/work-study/overview/]] da bakabilirsiniz."),
        ]),
    ],
))

# ------------------------------------------------------------------ dil-okullari/malta
PAGES.append(dict(
    path="/dil-okullari/malta/", section="Dil okulları", crumb="Malta", kicker="Dil okulları · ülke rehberi",
    h1="Malta'da dil okulu: fiyat bandı, konaklama, IELTS ve çalışma notları",
    lede="Akreditasyonlu okullar, St Julian's ile Valletta arasındaki ritim farkı ve yaz dönemi konaklama baskısı: Malta planını bu başlıklarla çıkarıyoruz.",
    photo="malta", meta=[("calendar", "Yayın: 30 Nisan 2026"), ("clock", "~11 dk okuma")],
    program="Dil okulu", country="Malta",
    title="Malta'da dil okulu | Campus Global (Yön D · Rehber)", desc="Malta dil okulu rehberi: bölge seçimi, program türleri, konaklama ve vize notları.",
    related=["/dil-okullari/hub/", "/work-study/malta/", "/yaz-okulu/ingiltere/"],
    blocks=[
        dict(type="facts", id="hizli", h="Hızlı bakış", nav="Hızlı bakış", items=[
            ("Dil ortamı", "Kampüs dışında da İngilizce kullanma fırsatı"),
            ("Bölgeler", "St Julian's, Sliema, Valletta, Gozo"),
            ("Program türleri", "Genel, yoğun, IELTS/TOEFL, iş İngilizcesi, yaz kampı"),
            ("Haftalık ücret", V + "haftalık ücret bandı]"),
        ]),
        dict(type="cards", id="neden", h="Neden Malta?", numbered=True, items=[
            dict(t="Dil ortamı", d="Dersten çıkınca da İngilizceyle karşılaşırsınız: market, ulaşım ve sosyal hayat dil pratiğinin parçası olur."),
            dict(t="Yoğun okul ağı", d="Akredite kurumlar arasında farklı yoğunluk ve fiyat seçenekleri bulunur; kısa liste sizin önceliklerinizle çıkarılır."),
            dict(t="Kısa mesafeler", d="Ada küçük: okul, konaklama ve sosyal hayat arasındaki mesafe kısa kalır, ilk haftalarda uyum kolaylaşır."),
        ], callout=("Hedef sınavsa", "Genel İngilizceyle başlayıp aynı ülkede IELTS hazırlık bloğuna geçmek mümkün; geçişi kurs takvimine baştan yazarız.")),
        dict(type="places", id="bolge", h="Bölge ve kampüs seçimi", intro="Aynı adada üç farklı ritim.", items=[
            dict(tag="Yoğun", t="St Julian's ve Sliema", d="Okul ve sosyal imkân yoğunluğu en yüksek bölge; hareketli bir çevre arıyorsanız."),
            dict(tag="Sakin", t="Valletta ve çevresi", d="Daha sakin bir ritim; tarihî dokuya yakın yaşamak isteyenler için değerlendirilebilir."),
            dict(tag="Doğa", t="Gozo", d="Kalabalıktan uzak, doğa ağırlıklı bir deneyim; okul dağılımı daha sınırlı olabilir."),
        ]),
        dict(type="cards", id="program", h="Program türleri", intro="Broşürde haftalık ders sayısıyla birlikte self-study ve atölye saatlerini de karşılaştırın.", items=[
            dict(icon="book-open", t="Standart ve yoğun genel İngilizce", d="Dil seviyesini adım adım ya da hızlandırılmış tempoda yükseltmek için."),
            dict(icon="briefcase", t="İş İngilizcesine giriş", d="Toplantı, e-posta ve sunum dilini iş hayatı için çalışmak isteyenlere."),
            dict(icon="file-pen-line", t="IELTS / TOEFL hazırlık", d="Sınav odaklı bloklar; sınav merkezi kontenjanını kurs bitişine kilitlemeden önce kontrol edin."),
            dict(icon="sun", t="Yaş grubuna özel yaz kampları", d="Genç öğrenciler için ders ve gezi dengesi gözetilen yaz programları."),
        ]),
        dict(type="cards", id="konaklama", h="Konaklama", intro="Kontratta depozito, iptal ve temizlik kurallarını netleştirin.", items=[
            dict(icon="home", t="Aile yanı", d="Dili günlük hayatta kullanmak ve düzenli yemek için; ilk kez yurtdışına çıkanlar için rahat bir başlangıç."),
            dict(icon="users", t="Paylaşımlı öğrenci dairesi", d="Daha bağımsız ve genelde bütçe dostu; mahalle ve ulaşım mesafesini kontrol edin."),
            dict(icon="building-2", t="Okul anlaşmalı rezidans", d="Okula yakın, yapılandırılmış ve sosyalleşmesi kolay bir seçenek."),
        ], callout=("Yaz sezonu", "Yaz döneminde konaklama stoku erken dolabilir; tarihiniz belliyse erken rezervasyon önerilir.", "warn")),
        dict(type="prose", id="vize", h="Vize ve çalışma (genel)", nav="Vize ve çalışma", paras=[
            "Kurs süresine ve statünüze bağlı olarak bazı düzenlemelerde çalışma ya da staj imkânından söz edilebilir; bu kişiden kişiye değişir.",
            "Başvurudan önce resmi kaynakları ve okulun öğrenci işleri yönlendirmesini esas alın. Campus Global hukuki danışmanlık vermez; evrak ve okul koordinasyonunda yardımcı olur.",
        ], callout=("Resmi kaynakla teyit edin", "Çalışma hakkı pasaporta, kurs süresine, okul tipine ve güncel düzenlemelere göre değişir.", "warn")),
        dict(type="steps", id="adimlar", h="Malta için adımlar", items=[
            ("Şehir ve tarih", "Bölge ritmi, başlangıç tarihi ve süre netleşir."),
            ("Okul kısa listesi", "Akreditasyon, ders saati ve kampüs profiline göre iki ya da üç okul."),
            ("Teklif ve kayıt", "Kurs ve konaklama kalemleri yazılı özetle; iptal koşulları baştan görünür."),
            ("Vize ve evrak", "Checklist'e göre dosya hazırlanır, randevu adımları takip edilir."),
            ("Varış", "Transfer, oryantasyon ve ilk hafta notları paylaşılır."),
        ]),
        dict(type="faq", id="sss", h="Sık sorulan sorular", items=[
            ("Malta dil okulları İngiltere'den daha ucuz mu?", "Okul ücretleri ve konaklama bandı genelde İngiltere'nin büyük şehirlerine göre erişilebilir olabilir; uçuş sıklığı, sezon ve yaşam tarzı toplam maliyeti değiştirir. İki ülke için aynı hafta sayısı ve ders yoğunluğuyla paralel teklif hazırlarız."),
            ("IELTS ya da Cambridge sınavına Malta'da hazırlanmak mantıklı mı?", "Akredite okullarda sınav odaklı bloklar ve sınav merkezi erişimi yaygındır. Sınav tarihini kurs bitişine kilitlemeden önce merkez kontenjanını ve vize süresini kontrol edin."),
            ("Öğrenci vizesiyle çalışma hakkı herkes için aynı mı?", "Hayır. Pasaport, kurs süresi, okul tipi ve güncel düzenlemelere göre değişir; resmi kaynaklardan teyit edilmelidir."),
        ]),
    ],
))

# ------------------------------------------------------------------ universite/hub
PAGES.append(dict(
    path="/universite/hub/", section="Üniversite", crumb="Üniversite", kicker="Üniversite · bölüm rehberi",
    h1="Yurtdışında üniversite: ülkeye göre giriş yolları",
    lede="Her ülkenin başvuru takvimi, dil şartı ve mali ispat kuralı farklı. Ülke rehberleriyle başlayın, bölüm ve belge planını ilk görüşmede birlikte yazalım.",
    photo="campus", meta=[("graduation-cap", "Lisans"), ("globe", "7 ülke rehberi")],
    program="Üniversite (lisans)", country="",
    title="Yurtdışında üniversite | Campus Global (Yön D · Rehber)", desc="Yurtdışında lisans: ülke giriş modelleri, belgeler, sınavlar ve vize adımları.",
    related=["/universite/almanya/", "/yuksek-lisans/hub/", "/lise/overview/"],
    blocks=[
        dict(type="facts", id="hizli", h="Hızlı bakış", nav="Hızlı bakış", items=[
            ("Alanlar", "Tıp, diş, eczacılık, mühendislik, mimarlık, psikoloji, işletme, medya, tasarım"),
            ("Giriş modelleri", "Foundation, pathway, community college ya da doğrudan lisans"),
            ("Sınavlar", "SAT, ACT ve dil testleri; ülkeye göre"),
            ("Belgeler", "Transkript, motivasyon metni, vize ekleri"),
        ]),
        dict(type="cards", id="neden", h="Yurtdışında okumak neyi değiştirir?", items=[
            dict(icon="graduation-cap", t="Dünya standartlarında eğitim", d="Güçlü akademik gelenek, güncel araştırma altyapısı ve yenilikçi öğretim yöntemleri; transkriptinize uygun gerçekçi bir okul ve bölüm seti çıkarırız."),
            dict(icon="languages", t="Dil, kültür, bağımsızlık", d="Akademik seviyede yabancı dil, yeni bir kültür ve kendi kararlarını alma pratiği."),
            dict(icon="briefcase", t="Kariyer ağı", d="Kozmopolit bir kampüste kurulan ilişkiler, ileride iş ve akademik ağınıza dönüşebilir."),
        ]),
        dict(type="countries", id="ulkeler", h="Ülke rehberleri", intro="Ülke kartına tıklayın; her sayfada giriş koşulları, dil ve bütçe notları var.", items=[
            ("almanya", "Üniversite rehberi"), ("ingiltere", "Üniversite rehberi"), ("italya", "Üniversite rehberi"), ("polonya", "Üniversite rehberi"), ("hollanda", "Üniversite rehberi"), ("macaristan", "Üniversite rehberi"), ("abd", "Üniversite rehberi"),
        ], lane_paths={"almanya": "/universite/almanya/", "ingiltere": "/universite/ingiltere/", "italya": "/universite/italya/", "polonya": "/universite/polonya/", "hollanda": "/universite/hollanda/", "macaristan": "/universite/macaristan/", "abd": "/universite/amerika/"}),
        dict(type="table", id="karsilastir", h="Ülke seçerken yan yana bakın", intro="Ayrıntılar ülke sayfalarında; bu tablo yalnızca ilk eleme içindir.", head=["Ülke", "Başvuru yolu", "Dil ve sınav", "Bütçe notu"], rows=[
            ["Almanya", "Doğrudan lisans ya da Studienkolleg; bölümlere göre NC", "Almanca programlarda TestDaF, DSH ya da eşdeğeri", "Kamu harcı düşük olabilir; blokaj ve yaşam ayrı"],
            ["İngiltere", "UCAS, foundation ya da doğrudan lisans", "IELTS ve bölüm eşikleri", V + "yıllık ücret bandı]"],
            ["İtalya", "Bölüm sınavları, ön kayıt ve apostil", "Program diline göre sınav", V + "yıllık bütçe]"],
            ["Polonya", "İngilizce lisanslar; dosya ve apostil adımları", "İngilizce yeterliliği", "Yaşam maliyeti bandı ülke sayfasında"],
            ["Hollanda", "Studielink; research ya da UAS seçimi", "Program diline göre", V + "yıllık ücret bandı]"],
            ["Macaristan", "Tıp ve mühendislikte güçlü talep; sınav takvimi", "Program diline göre", "Yurt ve kampüs için erken planlama"],
        ]),
        dict(type="steps", id="surec", h="Dört adımda lisans dosyası", items=[
            ("Profil", "Eğitim geçmişi, sınavlar, dil seviyesi ve kariyer hedefi konuşulur; hangi ülke ve bölümün gerçekçi olduğu birlikte belirlenir."),
            ("Liste", "Üniversite ve programlar önceliklendirilir; giriş şartları ve burs fırsatları kontrol edilir."),
            ("Başvuru", "Portal yüklemeleri, referanslar ve motivasyon metni taslak ve revizyonla tamamlanır."),
            ("Vize", "Kabul sonrası konsolosluk evrakları ve finans kanıtı hazırlanır; randevu ve mülakat hazırlığı yapılır."),
        ]),
        dict(type="faq", id="sss", h="Sık sorulan sorular", items=[
            ("Ücretsiz ya da düşük harçlı üniversite mümkün mü?", "Bazı Avrupa ülkelerinde kamu üniversiteleri düşük veya sembolik harçla lisans sunar. Dil yeterliliği, yaşam maliyeti ve blokaj gibi kalemler toplam bütçeyi belirler; uygunluk program ve vize koşullarıyla birlikte değerlendirilir."),
            ("Yurtdışı diploması için YÖK denkliği nasıl işler?", "Belgeler üniversiteye ve programa göre değişir. Resmi YÖK duyurularını takip eder, eksik evrak ve çeviri adımlarını baştan planlarız."),
            ("Hangi ülke bana uygun?", "Sınav durumunuza, akademik geçmişinize, bütçenize ve kariyer hedefinize göre puanlanmış bir kısa liste çıkarırız; her seçeneğin giriş koşulları yan yana görünür."),
        ]),
    ],
))

# ------------------------------------------------------------------ universite/almanya
PAGES.append(dict(
    path="/universite/almanya/", section="Üniversite", crumb="Almanya", kicker="Üniversite · ülke rehberi",
    h1="Almanya'da üniversite: harç, Studienkolleg, NC ve blokaj hesabı",
    lede="Kamu üniversitelerinde harç düşük olabilir, ama toplam bütçe yalnızca harçtan oluşmaz. Giriş yolunu, dil planını ve mali ispatı tek takvimde birleştiriyoruz.",
    photo="berlin", meta=[("graduation-cap", "Lisans"), ("clock", "Ülke rehberi")],
    program="Üniversite (lisans)", country="Almanya",
    title="Almanya'da üniversite | Campus Global (Yön D · Rehber)", desc="Almanya lisans rehberi: Universität ve Fachhochschule farkı, Studienkolleg, NC, dil yeterliliği ve blokaj hesabı.",
    related=["/universite/hub/", "/yuksek-lisans/hub/", "/dil-okullari/hub/"],
    blocks=[
        dict(type="facts", id="hizli", h="Hızlı bakış", nav="Hızlı bakış", items=[
            ("Kurum tipleri", "Universität (araştırma odaklı) ve University of Applied Sciences"),
            ("Harç", "Kamu üniversitelerinde düşük olabilir; dönem katkı payı ayrı"),
            ("Dil", "Programların önemli bölümü Almanca; İngilizce lisans sınırlı"),
            ("Mali ispat", "Blokaj hesabı; güncel tutar " + V + "güncel blokaj tutarı]"),
        ]),
        dict(type="prose", id="sistem", h="Almanya'da üniversite sistemi", paras=[
            "Yükseköğretim iki ana çizgide ilerler: daha teorik ve araştırma temelli Universität'ler ve uygulama, staj ve sektör bağlantısı güçlü University of Applied Sciences (Fachhochschule) kurumları.",
            "Kamu üniversitelerindeki harç düzeyi birçok ülkeye göre erişilebilir görünür; ancak dönem katkı payı, şehir kirası, sağlık sigortası, ulaşım, yemek, vize ve blokaj hesabı birlikte düşünülmelidir. Doğru okul seçimi yalnızca harca bakarak yapılmaz.",
        ]),
        dict(type="cards", id="giris", h="Türkiye'den giriş senaryoları", intro="Kritik soru: lise diplomanız ve ders geçmişiniz Almanya'daki giriş koşullarıyla ne kadar uyumlu?", items=[
            dict(tag="Senaryo 1", t="Doğrudan lisans", d="Bazı profiller doğrudan birinci sınıfa başvurabilir; transkript ve bölüm şartı birlikte okunur."),
            dict(tag="Senaryo 2", t="Studienkolleg yılı", d="Bazı profiller için hazırlık yılı gündeme gelir; Feststellungsprüfung ile devam eden bir hat olabilir."),
            dict(tag="Senaryo 3", t="NC'li bölümler", d="Tıp, diş hekimliği, eczacılık gibi kontenjanlı bölümlerde NC başvuru stratejisini doğrudan etkiler; tek sabit bir puan gibi düşünülmemeli."),
        ]),
        dict(type="table", id="dil", h="Dil yeterliliği ve sınav planı", intro="Dil planı yalnızca sınav tarihi değildir: mevcut seviye, hedef sınav bandı, tekrar ihtimali, son başvuru tarihi ve vize dosyası aynı takvimde yer almalı.", head=["Program dili", "Tipik kanıt", "Not"], rows=[
            ["Almanca", "TestDaF, DSH, telc ya da eşdeğeri", "Günlük yaşam, resmi işlemler ve staj için de büyük avantaj"],
            ["İngilizce", "IELTS / TOEFL; eşik " + V + "bölüm eşiği]", "İngilizce lisans seçenekleri yüksek lisansa göre daha sınırlı olabilir"],
        ], note="Almanca hazırlığı başvuru planına paralel eklenebilir; [[dil okulları rehberine|/dil-okullari/hub/]] bakın."),
        dict(type="checklist", id="butce", h="Bütçe tablosuna girecek kalemler", intro="Berlin, Münih, Hamburg ve Köln gibi büyük şehirlerde kira ve yaşam gideri daha yüksek olabilir.", items=[
            "Harç ve dönem katkı payı", "Konaklama ve depozito", "Sağlık sigortası", "Uçuş ve ilk yerleşim", "Vize ve başvuru masrafları", "Blokaj hesabı tutarı (resmi kaynaktan teyit)",
        ]),
        dict(type="steps", id="plan", h="Campus Global ile Almanya başvuru planı", items=[
            ("Transkript ve diploma incelemesi", "Diploma ve ders geçmişiniz hedef bölümün giriş koşullarıyla karşılaştırılır."),
            ("Doğrudan mı, Studienkolleg mi?", "Profilinize uygun giriş yolu belirlenir."),
            ("Dil planı", "Almanca ya da İngilizce yeterlilik kanıtı başvuru takvimine eklenir."),
            ("Başvuru ve belgeler", "Evrak seti, çeviri ve onay adımları tek checklist'te izlenir."),
            ("Vize ve blokaj", "Güncel resmi gerekliliklere göre mali ispat ve randevu planlanır."),
        ]),
        dict(type="prose", id="garanti", h="Neyi vaat etmiyoruz?", paras=[
            "Campus Global'in rolü: yanlış ülke, yanlış program, eksik belge ya da gerçekçi olmayan bütçe yüzünden zaman kaybetmenizi azaltmak ve süreci düzenli yürütmek.",
        ], callout=("Garanti yok", "Bu destek kabul, vize ya da burs garantisi anlamına gelmez. Nihai kararlar üniversite, resmi kurumlar ve ilgili vize birimlerinindir.", "warn")),
        dict(type="faq", id="sss", h="Sık sorulan sorular", items=[
            ("Almanya'da kamu üniversiteleri ücretsiz mi?", "Birçok kamu üniversitesinde harç düşük olabilir; ancak dönem katkı payı, eyalet farkı, özel program ücreti, yaşam gideri ve blokaj birlikte hesaplanmalı. Güncel ücreti hedef üniversite duyurusundan kontrol edin."),
            ("Studienkolleg herkese şart mı?", "Hayır. Lise diplomanıza, ders içeriğinize, hedef bölümünüze ve üniversitenin giriş koşullarına göre değişir. Bazıları doğrudan lisansa başvurur, bazıları hazırlık yılıyla ilerler."),
            ("NC puanı ne anlama gelir?", "Kontenjanı sınırlı bölümlerde başvuruların not ve ek kriterlerle sıralanmasıdır; tıp, diş hekimliği, eczacılık ve bazı mühendislik alanlarında stratejiyi etkileyebilir."),
            ("Almanca bilmeden okunur mu?", "İngilizce programlar var ama sayıları ve kontenjanları sınırlı olabilir. Almanca programlar için TestDaF, DSH ya da eşdeğeri istenebilir."),
            ("Blokaj hesabı kesin kabul anlamına gelir mi?", "Hayır. Blokaj hesabı mali ispatın bir parçasıdır; kabul, vize ve kayıt kararları ayrı değerlendirilir."),
        ]),
    ],
))

# ------------------------------------------------------------------ yuksek-lisans/hub
PAGES.append(dict(
    path="/yuksek-lisans/hub/", section="Yüksek lisans", crumb="Yüksek lisans", kicker="Yüksek lisans · bölüm rehberi",
    h1="Yurtdışında yüksek lisans: program, dosya ve zamanlama",
    lede="Taught mı research mü? SOP, referans ve sınav aynı takvimde nasıl yürür? Master dosyanızı akademik hedefinize ve kariyer planınıza göre kurguluyoruz.",
    photo="library", meta=[("book-open", "MSc, MA, MBA"), ("globe", "12 ülke rotası")],
    program="Yüksek lisans", country="",
    title="Yurtdışında yüksek lisans | Campus Global (Yön D · Rehber)", desc="Yurtdışı yüksek lisans: taught ve research farkı, SOP, referans, GRE/GMAT ve burs planı.",
    related=["/yuksek-lisans/abd/", "/universite/hub/", "/universite/almanya/"],
    blocks=[
        dict(type="facts", id="hizli", h="Hızlı bakış", nav="Hızlı bakış", items=[
            ("Program türleri", "Taught master, research, MBA ve uzmanlık programları"),
            ("Dosya", "SOP, CV, referanslar, transkript"),
            ("Sınavlar", "GRE / GMAT ve dil testleri; waiver senaryoları"),
            ("Destek", "Burs ve assistantship fırsatları ülkeye göre"),
        ]),
        dict(type="cards", id="tur", h="Taught mı research mü?", intro="Program tipi, süre ve mezuniyet sonrası çıktıyı değiştirir.", items=[
            dict(icon="book-open", t="Taught master", d="Ders ağırlıklı, belirli bir süreyle ilerleyen programlar; mesleki uzmanlaşma için."),
            dict(icon="microscope", t="Research ve akademik derinleşme", d="Danışman ve süpervizyon uyumu önemlidir; ileride doktora hedefi olanlara uygun."),
            dict(icon="briefcase", t="MBA ve uzmanlık", d="Kariyer ve network hedefli programlar; sınav ve deneyim beklentisi farklı olabilir."),
        ]),
        dict(type="countries", id="ulkeler", h="Ülke rotaları", intro="Almanya, ABD, İngiltere, Kanada, Hollanda ve daha fazlası.", items=[
            ("almanya", "Yüksek lisans"), ("abd", "Yüksek lisans"), ("ingiltere", "Yüksek lisans"), ("kanada", "Yüksek lisans"), ("hollanda", "Yüksek lisans"), ("irlanda", "Yüksek lisans"), ("avustralya", "Yüksek lisans"), ("fransa", "Yüksek lisans"), ("italya", "Yüksek lisans"), ("polonya", "Yüksek lisans"),
        ], lane_paths={"almanya": "/yuksek-lisans/almanya/", "abd": "/yuksek-lisans/abd/", "ingiltere": "/yuksek-lisans/ingiltere/", "kanada": "/yuksek-lisans/kanada/", "hollanda": "/yuksek-lisans/hollanda/", "irlanda": "/yuksek-lisans/irlanda/", "avustralya": "/yuksek-lisans/avustralya/", "fransa": "/yuksek-lisans/fransa/", "italya": "/yuksek-lisans/italya/", "polonya": "/yuksek-lisans/polonya/"}),
        dict(type="cards", id="dosya", h="Dosyanın üç ayağı", numbered=True, items=[
            dict(t="SOP ve CV tek hikâyede", d="Her okulun motivasyon beklentisi farklı; kopyala yapıştır yerine programa özel paragraflar hedeflenir."),
            dict(t="Referanslar", d="Referans verecek isimler ve iletişim tonu planlanır; portal yüklemeleri takvime bağlanır."),
            dict(t="Sınav ve waiver", d="GRE / GMAT ve dil testleri hedef programın eşiğine göre planlanır; waiver senaryoları ayrıca değerlendirilir."),
        ]),
        dict(type="steps", id="surec", h="Dört adımda master dosyası", items=[
            ("Hedef", "Disiplin, süre, kariyer ve mümkünse ülke önceliği netleşir; master mı uzun vadeli akademik plan mı konuşulur."),
            ("Kısa liste", "Programlar, giriş notu, sınav ve dil şartlarıyla karşılaştırılır; popüler bölüm ve ülke eşleştirilir."),
            ("Dosya", "SOP, CV ve referanslar programa göre revize edilir; okulun tonuna uygun akademik hikâye kurulur."),
            ("Kabul ve vize", "Kayıt, ön ödeme ve öğrenci vizesi evrakları paralel yürütülür; kabul sonrası konaklama ve banka adımları."),
        ]),
        dict(type="table", id="maliyet", h="Maliyet ve destek", head=["Kalem", "Not", "Tutar"], rows=[
            ["Öğrenim ücreti", "Ülke, okul ve programa göre", V + "yıllık ücret bandı]"],
            ["Yaşam gideri", "Şehir ve konaklama tipine göre", V + "aylık yaşam gideri]"],
            ["Burs ve assistantship", "Okul ve bölüme göre; garanti yok, ayrı takvimle izlenir", "Programa özel"],
            ["Başvuru ve skor gönderimi", "Başvuru ücreti, transkript değerlendirmesi, sınav skoru gönderimi", V + "başvuru masrafları]"],
        ]),
        dict(type="faq", id="sss", h="Sık sorulan sorular", items=[
            ("Taught ve research arasında nasıl seçim yapılır?", "Kariyer hedefiniz, süre beklentiniz ve akademik geçmişiniz belirler. Research ağırlıklı programlarda süpervizör uyumu ayrıca değerlendirilir."),
            ("Burs ya da asistanlık kesin alınabilir mi?", "Hayır. Burs ve asistanlık okul, bölüm bütçesi, son tarih ve başvuru rekabetine göre değişir; danışmanlıkta seçenekleri planlamaya yardımcı oluruz."),
            ("Mezuniyet sonrası çalışma hakkı var mı?", "Ülkeye ve programa göre değişir. Resmi kaynaklarla teyit edilerek ön bilgi sunulur; kesin hak vaadi verilmez."),
        ]),
    ],
))

# ------------------------------------------------------------------ yuksek-lisans/abd
PAGES.append(dict(
    path="/yuksek-lisans/abd/", section="Yüksek lisans", crumb="Amerika (ABD)", kicker="Yüksek lisans · ülke rehberi",
    h1="ABD'de yüksek lisans: SOP, GRE/GMAT, funding ve STEM OPT notları",
    lede="Okul listesi, SOP ve CV stratejisi, referans takvimi, sınavlar ve mali evraklar tek zaman çizelgesinde. Kesin vaat yok; her başlık resmi kaynaklarla doğrulanır.",
    photo="nyc", meta=[("book-open", "MS, MEng, MPS"), ("clock", "Ülke rehberi")],
    program="Yüksek lisans", country="Amerika",
    title="ABD'de yüksek lisans | Campus Global (Yön D · Rehber)", desc="ABD master başvurusu: program seçimi, SOP, referans, GRE/GMAT, funding ve vize notları.",
    related=["/yuksek-lisans/hub/", "/lise/abd/", "/universite/hub/"],
    blocks=[
        dict(type="facts", id="hizli", h="Hızlı bakış", nav="Hızlı bakış", items=[
            ("Dosya", "SOP, CV, referans, transkript, sınav skoru, portföy"),
            ("Takvim", "Funding takvimi kabul takviminden ayrı izlenir"),
            ("Sınav", "GRE / GMAT; bazı programlarda waiver"),
            ("Bütçe", "Yıllık tuition " + V + "tuition bandı]"),
        ]),
        dict(type="cards", id="program", h="Program seçimi", intro="Okul markasından önce ders planı, kredi yükü ve mezun sektörlerine bakın.", items=[
            dict(tag="MS", t="Araştırma ve teknik uzmanlık", d="Doktora geçişi ve teknik derinlik için güçlü bir zemin sunabilir."),
            dict(tag="MEng", t="Uygulamalı ve endüstri odaklı", d="Bazı okullarda proje ve sektör uygulaması ağırlıklıdır."),
            dict(tag="MPS", t="Profesyonel master", d="Sektör bağlantısı öne çıkar; akademik araştırma beklentisi farklı olabilir."),
        ]),
        dict(type="checklist", id="shortlist", h="Shortlist'te bakılacaklar", intro="Reach, match ve safety dengesini gerçekçi kurmak için.", items=[
            "Ders planı ve kredi yükü", "Capstone ya da thesis seçeneği", "Mezunların çalıştığı sektörler", "Kampüs lokasyonu", "Kabul edilen önkoşul dersler", "Programın gerçek ders yükü",
        ]),
        dict(type="cards", id="bilesen", h="Başvuru bileşenleri", intro="SOP, CV, akademik referans, transkript, sınav skoru ve portföy birlikte değerlendirilir.", items=[
            dict(icon="file-text", t="SOP", d="\"ABD'de okumak istiyorum\" gibi genel ifadeler yerine hedef programdaki dersler, araştırma grupları ve önceki projelerle net bağ kurun."),
            dict(icon="users", t="Referanslar", d="Referanslar aynı hikâyeyi desteklediğinde dosyanın bütünlüğü artar."),
            dict(icon="file-pen-line", t="Sınav skoru", d="GRE / GMAT hazırlığı aynı takvimde yürütülür; test optional programlarda da güçlü skor dosyayı destekleyebilir."),
            dict(icon="clipboard-check", t="Transkript ve değerlendirme", d="Her okul WES ya da benzeri değerlendirme istemez; istenirse birkaç hafta sürebileceğinden erken kontrol edin."),
        ]),
        dict(type="prose", id="funding", h="Funding ve maliyet", paras=[
            "Asistanlık, burs ve ücret indirimi seçenekleri yüksek rekabetlidir. Bazıları başvuruda otomatik değerlendirilir, bazıları ayrı form, hoca iletişimi ya da erken başvuru gerektirir; bu yüzden funding takvimini kabul takviminden ayrı izleyin.",
            "Bütçe yalnızca yıllık tuition değildir: başvuru ücreti, skor gönderimi, transkript değerlendirmesi, sağlık sigortası, yaşam maliyeti ve vize öncesi finansal belge hazırlığı da hesaba girer.",
        ], callout=("STEM OPT için kesin hak dili yok", "STEM OPT uygunluğu program kodu, güncel resmi kurallar ve kişisel statüye bağlıdır; her aday için başvuru öncesinde doğrulanır.", "warn")),
        dict(type="steps", id="adimlar", h="ABD master takvimi", items=[
            ("Okul listesi", "Reach, match ve safety dengesiyle program kısa listesi."),
            ("SOP ve CV", "Akademik hedef ile kariyer hedefi arasındaki bağı kuran tutarlı bir anlatı."),
            ("Referans takvimi", "Referans verecek hocalar ve teslim tarihleri."),
            ("Sınav ve mali evrak", "GRE / GMAT, dil sınavı ve vize öncesi finansal belgeler."),
            ("Round ve portal akışı", "Başvuru turları ve portal yüklemeleri takvime bağlı izlenir."),
        ]),
        dict(type="faq", id="sss", h="Sık sorulan sorular", items=[
            ("STEM OPT her programa çıkar mı?", "Hayır. Uygunluk program adından değil, okulun bildirdiği program kodundan, güncel resmi kurallardan ve statü şartlarından belirlenir; başvuru öncesi doğrulayın."),
            ("GRE kalktı mı?", "Bazı programlar test optional ya da waiver sunabilir; ancak rekabetli mühendislik, veri, ekonomi ve finans programlarında güçlü bir GRE ya da GMAT skoru dosyayı destekleyebilir."),
            ("WES zorunlu mu?", "Her okul WES ya da benzeri transkript değerlendirmesi istemez. İstendiğinde süreç birkaç hafta sürebileceği için okul listesi netleşir netleşmez kontrol edin."),
            ("SOP ne kadar belirleyici?", "SOP, not ortalaması ve skorların yanında akademik yönünüzü ve programla uyumunuzu anlatan ana metindir; genel cümleler yerine bölüm, ders ve kariyer hedefiyle bağlantılı örnekler kullanın."),
            ("Funding kesin alınabilir mi?", "Hayır. TA, RA, merit bursu ya da tuition discount gibi destekler okul, bölüm bütçesi, son tarih ve rekabete göre değişir; nihai karar okulundur."),
        ]),
    ],
))
