# Shared data for direction D (Rehber). English identifiers, Turkish visible copy.
BASE = "/d-rehber"
LOGO = "https://campusglobal.com.tr/campus-global-logo.png"
PHONE = "0212 909 20 34"
PHONE_TEL = "+902129092034"
MAIL = "info@campusglobal.com.tr"
ADDRESS_ANKARA = "Barbaros, Tunalı Hilmi Cad. No:81 Yavuz İş Merkezi 5. Kat D:9 06660 Çankaya/Ankara"
HOURS = "Hafta içi 09:00 - 18:30"

def U(photo, w=1200, h=800):
    return f"https://images.unsplash.com/photo-{photo}?auto=format&fit=crop&w={w}&h={h}&q=75"

# Verified photo ids (curl -sI 200) and what they show
PH = {
    "team": ("1543269865-cbf427effbad", "Bir masa etrafında dizüstü bilgisayarla çalışıp sohbet eden dört genç"),
    "campus": ("1576495199011-eb94736d05d6", "Kampüste çimenlerin arasındaki yolda yürüyen öğrenciler"),
    "lecture": ("1606761568499-6d2451b23c66", "Öğrencilerle dolu, amfi düzeninde bir ders salonu"),
    "grad": ("1525921429624-479b6a26d84d", "Cüppe ve kep giymiş, arkası dönük bir mezun öğrenci"),
    "class": ("1571260899304-425eee4c7efc", "Sınıfta not alan öğrenciler"),
    "friends": ("1511632765486-a01980e01a18", "Gün batımında bir tepede kol kola duran arkadaşlar"),
    "berlin": ("1560969184-10fe8719e047", "Berlin'de Brandenburg Kapısı'na doğru yürüyen genç bir kadın"),
    "berlin2": ("1657804121031-d309818fd20c", "Berlin'de tarihi binaların önünden geçen sarı tramvay"),
    "malta": ("1736531966511-181b82f3c238", "Malta'da deniz kıyısından görünen Valletta surları"),
    "malta2": ("1603287208750-496eec1bd190", "Malta'da bir koya inen patika ve turkuaz deniz"),
    "malta3": ("1736531966731-13a77c33b61b", "Malta'da limana bakan bir terasta oturan genç bir kadın"),
    "london": ("1470215645605-f2afbb72eedb", "Londra'da kırmızı bir otobüsün geçtiği, Big Ben'in göründüğü cadde"),
    "london2": ("1686002359940-6a51b0d64f68", "Londra'da bir köprüde sırt çantalı bir öğrenci"),
    "nyc": ("1528916451049-e5d097b61db2", "New York manzarasına karşı kollarını açan iki genç kadın"),
    "family": ("1534818113099-dbe2b2e800ae", "Sarılan, gülümseyen bir kadın ve küçük bir kız"),
    "library": ("1784359065403-93da31c36115", "Yeşil abajurlu uzun masalarda dizüstü bilgisayarla çalışan öğrenciler"),
    "airport": ("1687992176093-6417a93fa3d0", "Havalimanında cam duvarın önünde yürüyen sırt çantalı iki yolcu"),
    "coast": ("1790337430830-2b53a4697f72", "Şehir silueti karşısında kıyıda sohbet eden genç bir grup"),
    "camp": ("1758272960336-e304478e50de", "Akşam kamp ateşinin başında gitar çalıp gülen arkadaşlar"),
}

def photo(key, w=1200, h=800):
    pid, alt = PH[key]
    return U(pid, w, h), alt

# Program lanes (nav order follows the live site, Yaz okulu lands on yaz-okulu/ingiltere/)
LANES = [
    ("dil", "Dil okulları", "/dil-okullari/hub/", "languages", "Genel, akademik ve iş İngilizcesi"),
    ("uni", "Üniversite", "/universite/hub/", "graduation-cap", "Lisans için ülke ve bölüm rehberleri"),
    ("yl", "Yüksek lisans", "/yuksek-lisans/hub/", "book-open", "MSc, MBA ve doktora planı"),
    ("ws", "Work & Study", "/work-study/overview/", "briefcase", "Eğitimle birlikte çalışma modelleri"),
    ("lise", "Yurtdışında lise", "/lise/overview/", "school", "IB, A-Level, AP ve yatılı okul"),
    ("yaz", "Yaz okulu", "/yaz-okulu/ingiltere/", "sun", "Gençler için yaz dil kampları"),
    ("sert", "Sertifika", "/sertifika/hub/", "award", "Kısa meslek ve college programları"),
    ("wt", "Work & Travel", "/work-travel/overview/", "plane", "Sezonluk iş ve kültürel değişim"),
]

# Countries: slug, name, flag code, lanes[(label, path)]
COUNTRIES = [
    ("ingiltere", "İngiltere", "gb", [("Dil okulu", "/dil-okullari/ingiltere/"), ("Üniversite", "/universite/ingiltere/"), ("Yüksek lisans", "/yuksek-lisans/ingiltere/"), ("Yaz okulu", "/yaz-okulu/ingiltere/"), ("Sertifika", "/sertifika/ingiltere/")]),
    ("almanya", "Almanya", "de", [("Üniversite", "/universite/almanya/"), ("Yüksek lisans", "/yuksek-lisans/almanya/"), ("Dil okulu", "/dil-okullari/almanya/")]),
    ("malta", "Malta", "mt", [("Dil okulu", "/dil-okullari/malta/"), ("Work & Study", "/work-study/malta/")]),
    ("abd", "Amerika", "us", [("Yüksek lisans", "/yuksek-lisans/abd/"), ("Lise", "/lise/abd/"), ("Dil okulu", "/dil-okullari/amerika/"), ("Work & Travel", "/work-travel/overview/"), ("Sertifika", "/sertifika/amerika/")]),
    ("kanada", "Kanada", "ca", [("Sertifika", "/sertifika/kanada/"), ("Dil okulu", "/dil-okullari/kanada/"), ("Yüksek lisans", "/yuksek-lisans/kanada/")]),
    ("irlanda", "İrlanda", "ie", [("Dil okulu", "/dil-okullari/irlanda/"), ("Yüksek lisans", "/yuksek-lisans/irlanda/"), ("Sertifika", "/sertifika/irlanda/")]),
    ("italya", "İtalya", "it", [("Üniversite", "/universite/italya/"), ("Dil okulu", "/dil-okullari/italya/"), ("Sertifika", "/sertifika/italya/")]),
    ("hollanda", "Hollanda", "nl", [("Üniversite", "/universite/hollanda/"), ("Yüksek lisans", "/yuksek-lisans/hollanda/"), ("Dil okulu", "/dil-okullari/hollanda/")]),
    ("polonya", "Polonya", "pl", [("Üniversite", "/universite/polonya/"), ("Yüksek lisans", "/yuksek-lisans/polonya/")]),
    ("macaristan", "Macaristan", "hu", [("Üniversite", "/universite/macaristan/"), ("Yüksek lisans", "/yuksek-lisans/macaristan/")]),
    ("avustralya", "Avustralya", "au", [("Dil okulu", "/dil-okullari/avustralya/"), ("Yüksek lisans", "/yuksek-lisans/avustralya/"), ("Sertifika", "/sertifika/avustralya/")]),
    ("fransa", "Fransa", "fr", [("Dil okulu", "/dil-okullari/fransa/"), ("Yüksek lisans", "/yuksek-lisans/fransa/")]),
]
COUNTRY = {c[0]: c for c in COUNTRIES}

# Home country tiles: slug, photo key, blurb
TILES = [
    ("ingiltere", "london", "UCAS, pathway ve yaz kampları: aynı ülkede dört farklı yol."),
    ("almanya", "berlin", "Kamu üniversiteleri, Studienkolleg ve blokaj hesabı tek planda."),
    ("malta", "malta", "Küçük ada, yoğun İngilizce ve sınav hazırlığı."),
    ("abd", "nyc", "Master dosyası, lise yolu ve sezonluk Work & Travel."),
    ("kanada", "coast", "College programları, co-op ve çalışma izni beklentileri."),
    ("irlanda", "campus", "İngilizce konuşulan, AB üyesi bir ülkede dil okulu ve master."),
]

OFFICES = [
    ("istanbul", "İstanbul", "Merkez", None),
    ("ankara", "Ankara", "Çankaya", "Barbaros, Tunalı Hilmi Cad. No:81 Yavuz İş Merkezi 5. Kat D:9 06660 Çankaya/Ankara"),
    ("izmir", "İzmir", "Alsancak", None),
    ("bursa", "Bursa", "Nilüfer", None),
    ("antalya", "Antalya", "Konyaaltı", None),
    ("adana", "Adana", "Seyhan", None),
]

STAGES = [
    ("Karar", "Neden yurtdışı?", "Hedefi yazıya dökün: hangi dil, hangi diploma, hangi iş. Bütçe aralığını ve aile beklentisini baştan konuşmak sonraki her adımı kısaltır.",
     ["Hedef ve süre netleşir", "Bütçe aralığı yazılır", "Aile ile ortak toplantı"], "/iletisim/", "Ön görüşme planla"),
    ("Seçim", "Nerede ve ne okumalı?", "Ülke, program ve okul kısa listesi sizin önceliklerinizle puanlanır. Tek taraflı yönlendirme yok, her seçeneğin giriş koşulları tabloda yan yana durur.",
     ["Ülke ve program kıyası", "Giriş koşulları ve sınav eşiği", "Okul kısa listesi"], "/universite/hub/", "Programları incele"),
    ("Başvuru", "Nasıl başvurulur?", "Motivasyon metni, transkript, referans ve portal yüklemeleri tek checklist'te toplanır. Kritik tarihlerde hatırlatma alırsınız.",
     ["Evrak checklist'i", "Motivasyon ve CV taslağı", "Portal ve son tarih takibi"], "/yuksek-lisans/hub/", "Başvuru rehberi"),
    ("Kabul ve vize", "Kabulden sonra", "Kabul mektubu, ön ödeme ve öğrenci vizesi dosyası paralel ilerler. Güncel konsolosluk bilgisine göre randevu ve evrak adımları planlanır.",
     ["Kabul ve ön ödeme", "Vize dosyası ve randevu", "Mali evrak hazırlığı"], "/work-travel/sartlar/", "Evrak örneği gör"),
    ("Yola çıkış", "Hazırlık", "Konaklama, sağlık sigortası, uçuş ve varış planı kesinleşir. Okul sözleşmesi ve iptal koşulları önceden yazılı paylaşılır.",
     ["Konaklama ve sigorta", "Uçuş ve transfer", "Sözleşme ve iptal koşulları"], "/yaz-okulu/guvenlik/", "Güvenlik notları"),
    ("Varış", "Uyum ve destek", "İlk haftalarda iletişim hattı açık kalır: banka, SIM, ulaşım ve okul kaydı için mini bir varış planı paylaşılır.",
     ["Varış ve oryantasyon notları", "Banka ve SIM hazırlığı", "Dönem içi destek hattı"], "/dil-okullari/malta/", "Örnek ülke rehberi"),
]

# Route registry (built pages). path is under BASE
ROUTES = {
    "/dil-okullari/hub/": ("Dil okulları", "Dil okulları rehberi", "Ülke, kurs ve konaklamaya göre dil okulu planı.", "dil"),
    "/dil-okullari/malta/": ("Dil okulları", "Malta", "Fiyat bandı, bölge farkı, konaklama ve IELTS özeti.", "dil"),
    "/universite/hub/": ("Üniversite", "Üniversite rehberi", "Lisans için ülke, bölüm ve belge yolu.", "uni"),
    "/universite/almanya/": ("Üniversite", "Almanya", "Harç, Studienkolleg, NC ve blokaj hesabı.", "uni"),
    "/yuksek-lisans/hub/": ("Yüksek lisans", "Yüksek lisans rehberi", "Taught, research ve MBA; SOP ve referans planı.", "yl"),
    "/yuksek-lisans/abd/": ("Yüksek lisans", "Amerika (ABD)", "SOP, GRE/GMAT, funding ve STEM OPT notları.", "yl"),
    "/lise/overview/": ("Yurtdışında lise", "Genel bakış", "IB, A-Level, AP ve yatılı okul modelleri.", "lise"),
    "/lise/abd/": ("Yurtdışında lise", "Amerika (ABD)", "Private day, boarding, AP ve F-1 süreci.", "lise"),
    "/yaz-okulu/ingiltere/": ("Yaz okulu", "İngiltere", "Londra, Oxford çevresi ve deniz kenti kampları.", "yaz"),
    "/yaz-okulu/guvenlik/": ("Yaz okulu", "Güvenlik ve sigorta", "Seyahat sağlığı, poliçe ve okul prosedürleri.", "yaz"),
    "/sertifika/hub/": ("Sertifika", "Sertifika rehberi", "Kısa meslek ve college programlarına genel bakış.", "sert"),
    "/sertifika/kanada/": ("Sertifika", "Kanada", "College, co-op ve PGWP beklentileri.", "sert"),
    "/work-study/overview/": ("Work & Study", "Genel bakış", "Eğitimle birlikte çalışma modelleri ve riskleri.", "ws"),
    "/work-study/malta/": ("Work & Study", "Malta", "Dil eğitimi, yaşam maliyeti ve iş piyasası notları.", "ws"),
    "/work-travel/overview/": ("Work & Travel", "Genel bakış", "ABD J-1 hattı, sponsor ve belge akışı.", "wt"),
    "/work-travel/sartlar/": ("Work & Travel", "Şartlar", "Yaş, öğrencilik, İngilizce ve evrak beklentileri.", "wt"),
    "/iletisim/": ("İletişim", "İletişim", "Şubeler, telefon, e-posta ve randevu.", None),
}
SECTION_HOME = {
    "Dil okulları": "/dil-okullari/hub/", "Üniversite": "/universite/hub/", "Yüksek lisans": "/yuksek-lisans/hub/",
    "Yurtdışında lise": "/lise/overview/", "Yaz okulu": "/yaz-okulu/ingiltere/", "Sertifika": "/sertifika/hub/",
    "Work & Study": "/work-study/overview/", "Work & Travel": "/work-travel/overview/", "İletişim": "/iletisim/",
}

PROGRAM_OPTIONS = ["Dil okulu", "Üniversite (lisans)", "Yüksek lisans", "Yurtdışında lise", "Yaz okulu", "Sertifika", "Work & Study", "Work & Travel", "Henüz karar vermedim"]
COUNTRY_OPTIONS = ["İngiltere", "Almanya", "Malta", "Amerika", "Kanada", "İrlanda", "İtalya", "Hollanda", "Polonya", "Macaristan", "Avustralya", "Fransa", "Henüz karar vermedim", "Diğer"]

EXAMS = [("IELTS", "/dil-okullari/ielts-kurs/"), ("TOEFL iBT", "/dil-okullari/toefl-kurs/"), ("SAT", "/universite/sat-ozet/"), ("GRE", "/yuksek-lisans/gre-rehber/"), ("GMAT", "/yuksek-lisans/gmat-rehber/")]

FAQ_HOME = [
    ("Yurtdışı dil okulu fiyatları ülkeye göre neden farklı?", "Haftalık maliyeti kurs saati, konaklama tipi (aile yanı, yurt, stüdyo), şehir ve sezon belirler. Bütçeyi kalem kalem açıp güncel kur ve kampanyayla netleştiririz; nihai teklif okul onayı ve görüşmeyle kesinleşir."),
    ("Hangi ülke benim planıma daha uygun?", "Sınav durumunuza, akademik geçmişinize, bütçenize ve kariyer hedefinize göre bir ülke kısa listesi çıkarırız. Tek bir ideal ülke yerine, her biri için giriş koşullarının yan yana durduğu puanlanmış seçenekler sunarız."),
    ("Ücretsiz ya da düşük harçlı yurtdışı üniversite mümkün mü?", "Bazı Avrupa ülkelerinde kamu üniversiteleri düşük veya sembolik harçla lisans sunar. Dil yeterliliği, yaşam maliyeti ve blokaj gibi kalemler toplam bütçeyi belirler; uygunluk program ve vize koşullarıyla birlikte değerlendirilir."),
    ("Yurtdışı diploması için YÖK denkliği süreci nasıl işler?", "İstenen belgeler üniversiteye ve programa göre değişir. Resmi YÖK duyurularını ve güncel denklik listelerini takip eder, eksik evrak ve çeviri adımlarını baştan planlarız."),
]

GUIDES = [
    ("Üniversite", "Almanya'da üniversite: harç, blokaj ve Studienkolleg", "Devlet üniversiteleri, İngilizce bölümler ve vize öncesi mali ispat adımları.", "/universite/almanya/"),
    ("Sınav", "IELTS hedef bandı üniversite eşiğiyle nasıl eşleşir?", "Bölüm ve ülkeye göre dil yeterliliği, tekrar tarihleri ve kurs + sınav paketi.", "/dil-okullari/ielts-kurs/"),
    ("Üniversite", "Sıralama etiketlerinin ötesinde doğru programı seçmek", "Staj, mezun ağı ve bölüm gücünü hedefinizle dengelemek.", "/universite/hangi-universite/"),
    ("Burs", "Yurtdışında burs: erken başvuru ve dosya", "Başvuru pencereleri, motivasyon mektubu ve referansların rolü.", "/universite/burs/"),
]
