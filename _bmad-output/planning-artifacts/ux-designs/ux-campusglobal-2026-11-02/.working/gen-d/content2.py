# Inner page content, part 2: Lise, Yaz okulu, Sertifika, Work & Study, Work & Travel, İletişim.
V = "[veri: "

PAGES = []

# ------------------------------------------------------------------ lise/overview
PAGES.append(dict(
    path="/lise/overview/", section="Yurtdışında lise", crumb="Genel bakış", kicker="Yurtdışında lise · bölüm rehberi",
    h1="Yurtdışında lise: IB, A-Level, AP ve yatılı okul seçenekleri",
    lede="Önce \"hangi okul daha iyi?\" değil, \"bu öğrenci için hangi akademik yol doğru?\" sorusuyla başlıyoruz. Ülke, müfredat, konaklama ve üniversite hedefi birlikte planlanır.",
    photo="class", meta=[("school", "Lise"), ("users", "Veli ve öğrenci için")],
    program="Yurtdışında lise", country="",
    title="Yurtdışında lise | Campus Global (Yön D · Rehber)", desc="Yurtdışında lise: IB, A-Level, AP ve yatılı okul modelleri, doğru zaman, ülke ve müfredat seçimi.",
    related=["/lise/abd/", "/yaz-okulu/guvenlik/", "/universite/hub/"],
    blocks=[
        dict(type="facts", id="hizli", h="Hızlı bakış", nav="Hızlı bakış", items=[
            ("Modeller", "IB Diploma, A-Level, AP ağırlıklı Kuzey Amerika lisesi, yatılı okul"),
            ("Başlangıç yaşı", "Ülkeye, okul türüne ve not geçmişine göre değişir"),
            ("Aile tarafı", "İletişim, ziyaret planı, acil durum, sağlık sigortası"),
            ("Hedef", "Üniversite başvurusuna erken ve sistemli hazırlık"),
        ]),
        dict(type="cards", id="modeller", h="Yurtdışında lise modelleri", intro="Hangi model, öğrencinin güçlü olduğu alanlara ve uzun vadeli üniversite ülkesine göre seçilir.", items=[
            dict(tag="IB", t="IB Diploma", d="Disiplinler arasında bağ kurmak isteyen ve farklı ülkelere açık üniversite stratejisi hedefleyen öğrenciler için güçlü."),
            dict(tag="A-Level", t="A-Level", d="İngiltere ve UCAS odaklı başvurularda belirli derslerde derinleşme imkânı verir."),
            dict(tag="AP", t="AP ağırlıklı Kuzey Amerika lisesi", d="GPA, ders zorluğu, kulüp faaliyetleri ve sınav stratejisi birlikte ele alınır."),
            dict(tag="Yatılı", t="Yatılı lise", d="Akademik program kadar kampüs yaşamı, refah sistemi ve bağımsızlık becerisiyle öne çıkar."),
        ]),
        dict(type="prose", id="zaman", h="Doğru zaman ve öğrenci hazırlığı", paras=[
            "Doğru zaman her öğrenci için aynı değildir. Bazıları lise başlangıcında yeni sisteme daha rahat uyum sağlar; bazıları için 10. ya da 11. sınıf öncesi geçiş daha mantıklıdır. Yaş, not dökümü, dil seviyesi ve sosyal olgunluk birlikte değerlendirilir.",
            "Ailede iletişim beklentisi, ziyaret planı, acil durum prosedürleri, sağlık sigortası, okulun veli bilgilendirme sistemi ve konaklama denetimi baştan netleşmeli. İyi planlanmamış bir geçiş, güçlü bir okulda bile zorlayıcı olabilir.",
        ]),
        dict(type="places", id="ulke", h="Ülke, okul ve müfredat", intro="Ülkeyi tek başına değil, okul ve müfredatla birlikte değerlendirin.", items=[
            dict(tag="İngiltere", t="A-Level ve IB", d="UCAS hedefinde ders kombinasyonu kritik hale gelir."),
            dict(tag="ABD", t="AP ve extracurricular kültürü", d="Kulüpler, sınavlar ve üniversite danışmanlığı birlikte planlanır. [[ABD lise rehberi|/lise/abd/]]"),
            dict(tag="Kanada", t="Kredi sistemi ve ESL desteği", d="Dil desteği ve ders seçimi esnekliği öne çıkabilir."),
            dict(tag="Almanya", t="Dil yeterliliği ve yerel hatlar", d="Yerel akademik hatlar dil seviyesine sıkı bağlıdır."),
            dict(tag="İsviçre", t="IB yatılı ve çok dilli kampüs", d="Çok dilli bir kampüs yapısı arayanlar için değerlendirilebilir."),
            dict(tag="İrlanda", t="Transition Year", d="Öğrencinin sosyal uyumunu ve deneyim çeşitliliğini destekleyebilir."),
        ]),
        dict(type="checklist", id="kisa", h="Okul kısa listesinde bakılacaklar", items=[
            "Akreditasyon", "Sınıf mevcudu", "Üniversite yerleştirme geçmişi", "Öğrenci destek birimleri", "Uluslararası öğrenci oranı", "Konaklama güvenliği", "Öğretmen erişilebilirliği", "Ders seçimi esnekliği",
        ]),
        dict(type="steps", id="surec", h="Dört adımda lise planı", items=[
            ("Profil ve hedefler", "Akademik geçmiş, dil seviyesi, aile beklentisi ve üniversite hedefi netleşir."),
            ("Ülke, müfredat, okul türü", "Takvim ve kısa liste çıkarılır."),
            ("Başvuru ve mülakat", "Belgeler, okul iletişimi ve mülakat hazırlığı için kontrol listesi."),
            ("Vize ve konaklama", "Konaklama seçenekleri ve vize sürecine dair checklist."),
        ]),
        dict(type="faq", id="sss", h="Sık sorulan sorular", items=[
            ("Yurtdışında liseye hangi yaşta başlanır?", "Başlangıç yaşı ülkeye, okul türüne ve akademik geçmişe göre değişir. Birçok aile lise başlangıcını ya da lise ortası dönemini değerlendirir; yatılı okullarda sosyal olgunluk ayrıca önemli."),
            ("Yurtdışı lise diploması Türkiye'de tanınır mı?", "Tanınma; programa, okul akreditasyonuna, ders içeriğine ve sonraki hedef ülkeye göre ayrı değerlendirilir. Türkiye'ye dönüş, YKS planı ya da doğrudan yurtdışı üniversite hedefi baştan konuşulmalı."),
            ("IB, A-Level ve AP arasında nasıl seçilir?", "Hedef üniversite ülkesine, akademik güçlü yönlere ve öğrenme stiline göre. IB daha geniş ve disiplinler arası, A-Level daha odaklı ders seçimi sunar."),
            ("Yatılı okul mu, aile yanı konaklama mı?", "Öğrencinin yaşına, bağımsız yaşam alışkanlığına, okulun refah sistemine ve ailenin iletişim beklentisine göre karar verilir."),
        ]),
    ],
))

# ------------------------------------------------------------------ lise/abd
PAGES.append(dict(
    path="/lise/abd/", section="Yurtdışında lise", crumb="Amerika (ABD)", kicker="Yurtdışında lise · ülke rehberi",
    h1="Amerika'da lise: private day, boarding, AP ve üniversite hazırlığı",
    lede="ABD lise sisteminde başarı tek bir sınava bağlı değil: GPA, ders zorluğu, kulüpler ve öğretmen referansları birlikte okunur. Planı öğrencinin hedefine göre kuruyoruz.",
    photo="lecture", meta=[("school", "Lise"), ("clock", "Ülke rehberi")],
    program="Yurtdışında lise", country="Amerika",
    title="Amerika'da lise | Campus Global (Yön D · Rehber)", desc="ABD lise rehberi: private day ve boarding, GPA, AP, kulüp kültürü, SAT/ACT ve F-1 süreci.",
    related=["/lise/overview/", "/yuksek-lisans/abd/", "/yaz-okulu/guvenlik/"],
    blocks=[
        dict(type="facts", id="hizli", h="Hızlı bakış", nav="Hızlı bakış", items=[
            ("Okul modelleri", "Private day, boarding; public yalnızca belirli koşullarla"),
            ("Başarı ölçütü", "GPA, ders zorluğu, aktiviteler, referanslar"),
            ("Vize", "F-1, I-20 ve SEVIS kaydı"),
            ("Sınav", "SAT / ACT planı genelde 10. sınıf sonunda başlar"),
        ]),
        dict(type="cards", id="modeller", h="Okul modelleri", intro="Okul türünü yalnızca ücret ve konuma göre seçmeyin.", items=[
            dict(tag="Private day", t="Private day school", d="Öğrenci okul dışında aile yanı ya da akraba yanında konaklar; ev ortamını ve okul mesafesini birlikte planlamak gerekir."),
            dict(tag="Boarding", t="Boarding school", d="Yapılandırılmış kampüs yaşamı, refah sistemi ve yatılı destek ekibi."),
            dict(tag="Public", t="Public lise", d="Bazı değişim ya da sınırlı süreli modellerle mümkün olabilir; uzun vadeli üniversite hazırlığı için her zaman en esnek yol olmayabilir."),
        ]),
        dict(type="prose", id="gpa", h="GPA, AP ve ders zorluğu", paras=[
            "GPA temel göstergelerden biri, ama üniversiteler yalnızca not ortalamasına bakmaz: hangi zorluk seviyesinde dersler aldığınız da önemli. Honors, AP ya da ileri seviye dersler bu yüzden planlanmalı.",
            "AP dersleri hedef bölümle ilişkili alanlarda stratejik seçilir. Mühendislik ve bilgisayar bilimi hedefleyenler için Calculus, Physics, Computer Science; biyoloji ve sağlık hedefleyenler için Biology ve Chemistry gibi dersler öne çıkabilir.",
        ], callout=("Garanti vermeyiz", "AP dersleri üniversite kabulünü garanti etmez; GPA, ders zorluğu, aktiviteler, essay, referanslar ve okul değerlendirmesiyle birlikte oluşur.", "warn")),
        dict(type="cards", id="kulup", h="Kulüpler ve extracurricular kültürü", intro="ABD lise deneyimini güçlü kılan başlıklardan biri.", items=[
            dict(icon="trophy", t="Spor ve takımlar", d="Takım içi rol ve süreklilik, başvuru dosyasında ilgi alanlarınızı gösterir."),
            dict(icon="mic", t="Debate, robotics, sanat", d="Liderlik alma, proje başlatma ve yarışmalara katılma; essay ve referans için somut hikâye."),
            dict(icon="heart-handshake", t="Gönüllülük", d="Topluma katkı sunan çalışmalar uzun vadeli karakter ve istikrar sinyali verir."),
        ]),
        dict(type="steps", id="surec", h="F-1, I-20 ve uyum süreci", intro="Okulun uluslararası öğrenci kabul yetkisi, I-20 belgesi, SEVIS kaydı, mali evraklar ve konsolosluk adımları güncel resmi yönlendirmelerle kontrol edilmeli.", items=[
            ("Profil", "Not geçmişi, İngilizce seviyesi, hedef üniversite alanı ve aktivite profili."),
            ("Okul listesi", "Private day, boarding ve AP ağırlıklı programlar kısa listeye alınır."),
            ("Başvuru dosyası", "Transcript, öğretmen referansları, İngilizce seviyesi ve okulun kendi değerlendirmesi; bazı okullar çevrim içi mülakat yapabilir."),
            ("Vize", "I-20, SEVIS ve konsolosluk adımları."),
            ("Uyum", "İlk dönem akademik danışman, ESL desteği, mentor öğretmen ya da buddy programı gibi destekler."),
        ]),
        dict(type="checklist", id="aile", h="Aile için kontrol noktaları", intro="Okulun üniversite danışmanlığı kapasitesini mutlaka inceleyin.", items=[
            "College counseling ekibi hangi sınıftan itibaren öğrenciyi takip ediyor?", "AP ve sınav planı nasıl yönetiliyor?", "Essay sürecinde ne kadar destek var?", "Veli bilgilendirme sistemi nasıl işliyor?",
        ]),
        dict(type="faq", id="sss", h="Sık sorulan sorular", items=[
            ("ABD public liseleri uluslararası öğrenci kabul eder mi?", "Bazı public lise seçenekleri değişim ya da sınırlı programlarla mümkün olabilir; uzun vadeli, üniversite odaklı planlarda private day ya da boarding school daha uygun olabilir."),
            ("SAT ya da ACT hazırlığına ne zaman başlanmalı?", "Genellikle 10. sınıf sonu ve 11. sınıf döneminde planlanır; hedef üniversite seviyesi, ders yükü ve yeniden sınav ihtiyacı takvimi belirler."),
            ("ABD'de yatılı okul zorunlu mu?", "Hayır. Boarding, private day, homestay ya da aile yanında yaşama gibi farklı modeller olabilir."),
            ("AP dersleri kabulü garanti eder mi?", "Hayır. Dosyayı güçlendirebilir ama kabul kararı birçok faktöre bağlıdır."),
            ("F-1 sürecinde nelere dikkat edilir?", "Okulun uluslararası öğrenci kabul politikası, I-20 süreci, SEVIS kaydı, mali belgeler ve konsolosluk randevu takvimi güncel resmi yönlendirmelerle kontrol edilmelidir."),
        ]),
    ],
))

# ------------------------------------------------------------------ yaz-okulu/ingiltere
PAGES.append(dict(
    path="/yaz-okulu/ingiltere/", section="Yaz okulu", crumb="İngiltere", kicker="Yaz okulu · bölüm ve ülke rehberi",
    h1="İngiltere'de yaz okulu: Londra, Oxford çevresi ve deniz kenti kampları",
    lede="Aynı adı taşıyan iki yaz programı çok farklı bir günlük akışa sahip olabilir. Şehir, ders yükü, gezi ve veli bilgilendirmesini yan yana koyup karşılaştırıyoruz.",
    photo="london", meta=[("sun", "Yaz dönemi"), ("users", "Çocuk, genç, yetişkin programları")],
    program="Yaz okulu", country="İngiltere",
    title="İngiltere'de yaz okulu | Campus Global (Yön D · Rehber)", desc="İngiltere yaz dil kampları: şehir seçimi, ders yükü, gezi, konaklama ve veli bilgilendirme.",
    related=["/yaz-okulu/guvenlik/", "/dil-okullari/hub/", "/lise/overview/"],
    blocks=[
        dict(type="facts", id="hizli", h="Hızlı bakış", nav="Hızlı bakış", items=[
            ("Program tipleri", "Şehir merkezi dil okulu, üniversite kampüsü, deniz kenti kampı, sınav odaklı kurs"),
            ("Yaş grupları", "Çocuk, genç ve yetişkin programları ayrı kurgulanır"),
            ("Konaklama", "Homestay ya da rezidans"),
            ("Fiyat", V + "haftalık program ücreti]"),
        ]),
        dict(type="places", id="sehir", h="Şehir seçimi", intro="Havalimanı, transfer süresi, konaklama tipi ve ilk yurtdışı deneyimi olup olmadığı birlikte düşünülür.", items=[
            dict(tag="Hareketli", t="Londra", d="Müze, tiyatro ve şehir yürüyüşleri açısından zengin; yoğunluk, ulaşım süresi ve maliyet daha yüksek olabilir."),
            dict(tag="Akademik", t="Oxford çevresi", d="Üniversite şehri atmosferi; daha sakin ve akademik bir ritim arayanlar için."),
            dict(tag="Sakin", t="Brighton, Bournemouth ve küçük üniversite şehirleri", d="Deniz kenarı ve daha sakin bir ritim; kısa programlarda uzun transferden kaçınmak için avantaj."),
        ]),
        dict(type="checklist", id="kiyas", h="Programları karşılaştırırken sorun", intro="Haftalık ders saati, sınıf mevcudu, öğretmen geri bildirimi ve gezi yoğunluğu aynı tabloda görülmeli.", items=[
            "Haftalık ders saati ve sınıf mevcudu", "Öğretmen geri bildirimi nasıl veriliyor?", "Geziler ücrete dahil mi, isteğe bağlı ücretler var mı?", "Veli bilgilendirme sıklığı", "Sosyal program ile ders dengesi", "Dinlenme ve sosyalleşme zamanı",
        ]),
        dict(type="cards", id="ielts", h="IELTS tazeleme modülü", intro="Lise sonu ya da üniversite hazırlığındaki öğrenciler için yaz, speaking ve writing pratiğini artırmak için iyi bir pencere olabilir.", items=[
            dict(icon="file-pen-line", t="Deneme sınavı", d="Sınav modülü varsa deneme sınavı sıklığını baştan sorun."),
            dict(icon="pencil", t="Writing düzeltme ve bireysel geri bildirim", d="Düzeltme ve birebir geri bildirim sayısı modüle göre değişir."),
            dict(icon="calendar-check", t="Sınav kaydı sorumluluğu", d="Sınav kaydını kimin yaptığı yazılı netleşmeli. Genel İngilizce ile sınav hazırlığını karıştırmayın."),
        ]),
        dict(type="steps", id="surec", h="Yaz okulu planı", items=[
            ("Hedef ve yaş grubu", "Öğrencinin yaşı, ilk yurtdışı deneyimi ve dil hedefi."),
            ("Program ve şehir", "Kampüs tipi, ders yükü ve gezi dengesiyle iki ya da üç seçenek."),
            ("Teklif ve kayıt", "Dahil olan ve olmayan kalemler yazılı; iptal koşulları baştan görünür."),
            ("Güvenlik ve evrak", "Sigorta, sağlık formları ve veli izinleri hazırlanır. [[Güvenlik notları|/yaz-okulu/guvenlik/]]"),
        ]),
        dict(type="faq", id="sss", h="Sık sorulan sorular", items=[
            ("Londra her zaman pahalı mı?", "Londra genellikle konaklama, ulaşım ve gezi kalemlerinde üst banda yaklaşır; kampüs lokasyonu, yurt tipi ve paket içeriği toplam fiyatı değiştirir. Oxford çevresi ya da Brighton gibi alternatifler karşılaştırılabilir."),
            ("Yaş sınırı var mı?", "Evet; çocuk, genç ve yetişkin programları ayrıdır. Yaş sınırı yalnızca sınıf için değil, konaklama, curfew, refakat ve aktivite güvenliği için de önemlidir."),
            ("Veli refakati mümkün mü?", "Bazı programlar aile paketi ya da veliyle konaklama seçeneği sunabilir; çoğu genç öğrenci programı grup refakati ya da okul denetimiyle ilerler. Refakat isteniyorsa aynı kampüs kurallarına uyum ve konaklama koşulları sorulur."),
        ]),
    ],
))

# ------------------------------------------------------------------ yaz-okulu/guvenlik
PAGES.append(dict(
    path="/yaz-okulu/guvenlik/", section="Yaz okulu", crumb="Güvenlik ve sigorta", kicker="Yaz okulu · veli rehberi",
    h1="Yaz okulunda güvenlik ve sigorta: veli için kontrol listesi",
    lede="Güvenlik anlatımı korku yaratmak için değil, veli ve öğrencinin hazırlığını artırmak için. Net poliçe, açık iletişim hattı ve yazılı okul prosedürü iyi bir programın temelidir.",
    photo="family", meta=[("shield-check", "Veli için"), ("badge-check", "ICEF IAS #7081")],
    program="Yaz okulu", country="",
    title="Yaz okulunda güvenlik ve sigorta | Campus Global (Yön D · Rehber)", desc="Yaz dil kampı: seyahat sağlık sigortası, ferdi kaza, ilaç politikası, dijital izinler ve okul prosedürleri.",
    related=["/yaz-okulu/ingiltere/", "/lise/overview/", "/dil-okullari/hub/"],
    blocks=[
        dict(type="facts", id="hizli", h="Hızlı bakış", nav="Hızlı bakış", items=[
            ("Sigorta", "Seyahat sağlığı, ferdi kaza, bagaj, iptal, sorumluluk"),
            ("Sağlık", "İlaç, alerji ve acil iletişim bilgileri yazılı"),
            ("Dijital", "Wi-Fi, cihaz, konum paylaşımı ve fotoğraf izni"),
            ("Kalite", "ICEF akrediteli acente · IAS #7081"),
        ]),
        dict(type="cards", id="sigorta", h="Sigorta: hangi kalemler ayrı okunmalı?", intro="\"Sigorta dahil\" ifadesi tek başına yeterli değil; poliçe dili, limitler ve istisnalar okunmalı.", items=[
            dict(icon="plane", t="Seyahat iptali ve bagaj", d="İptal, gecikme ve bagaj kayıpları ayrı limitlerle gelir."),
            dict(icon="heart-pulse", t="Ayakta tedavi ve hastane", d="Ayakta tedavi ve hastane limitleri ayrı kalemlerdir; özel hastane kapsamını sorun."),
            dict(icon="shield-check", t="Ferdi kaza ve sorumluluk", d="Üçüncü şahıs sorumluluğu ve ferdi kaza kapsamını ayrı ayrı okuyun."),
            dict(icon="waves", t="Spor ve su aktiviteleri", d="Yüzme, kayak ve yüksek riskli etkinlikler varsa poliçe kapsamı ayrıca kontrol edilmeli; programdaki her aktivite sigorta kapsamında olmayabilir."),
        ], callout=("Okul sigortası yeterli mi?", "Faydalı olabilir ama tek başına yeterli kabul edilmemeli; limitler, muafiyetler, diş tedavisi, özel hastane, spor kazası ve bagaj kapsamı ayrıca okunmalı.")),
        dict(type="cards", id="saglik", h="Sağlık, ilaç ve beslenme", items=[
            dict(icon="pill", t="Reçeteli ilaçlar", d="Okul hemşiresi prosedürüne uyum gerekir. Orijinal kutu, reçete kopyası ve İngilizce açıklama bazı ülkelerde istenebilir; son hafta değil, başvuru aşamasında hazırlayın."),
            dict(icon="utensils", t="Alerji ve özel beslenme", d="Okula ve konaklama sağlayıcıya yazılı bildirilmeli; aile yanında yemek hassasiyeti, yurtta yemekhane seçenekleri ayrıca sorulur."),
            dict(icon="clipboard-list", t="Kronik hastalık ve acil iletişim", d="Alerji, kronik hastalık, düzenli ilaç ve acil temas bilgileri yazılı bildirilmeli; okulun ilaç saklama yöntemini önceden netleştirin."),
        ]),
        dict(type="cards", id="dijital", h="Dijital kurallar ve mahremiyet", items=[
            dict(icon="wifi", t="Cihaz ve Wi-Fi", d="Genç gruplarda Wi-Fi ve cihaz kullanımı sınırlanabilir; telefon ve konum paylaşımı baştan netleşmeli."),
            dict(icon="camera", t="Fotoğraf ve video izni", d="Okul, acente ya da grup hesaplarında fotoğraf kullanımı için veli izin formu gerekir; kişisel veri ve yayın politikası ayrı sorulur."),
            dict(icon="phone", t="Acil durumda kime ulaşılır?", d="Öğrenci, program yöneticisi ve veli arasındaki iletişim hattı yazılı olmalı."),
        ]),
        dict(type="checklist", id="liste", h="Kayıttan önce sorun", items=[
            "Poliçe limitleri ve istisnaları yazılı mı?", "Okulun sağlık ve ilaç prosedürü nedir?", "Alerji ve özel beslenme bilgisi kime iletildi?", "Fotoğraf izni nasıl veriliyor?", "Acil durum iletişim zinciri nedir?", "Gezi ve aktivite programı sigorta kapsamında mı?",
        ]),
        dict(type="faq", id="sss", h="Sık sorulan sorular", items=[
            ("Okul sigortası yeterli mi?", "Okul sigortası faydalı olabilir ancak tek başına yeterli kabul edilmemelidir. Poliçe limitleri, muafiyetler, diş tedavisi, özel hastane, spor kazası ve bagaj kapsamı ayrıca okunmalıdır."),
            ("Alerji formları nasıl hazırlanır?", "Alerji, kronik hastalık, düzenli ilaç ve acil temas bilgileri yazılı bildirilmeli. Özellikle yemek, arı alerjisi ya da astım gibi durumlarda okulun sağlık prosedürü ve ilaç saklama yöntemi önceden netleştirilmeli."),
            ("Sosyal medya fotoğrafı için izin gerekir mi?", "Evet. Öğrencinin fotoğrafının okul, acente ya da grup hesaplarında kullanılması için veli izin formu gerekir; kişisel veri ve yayın politikası ayrı ayrı sorulmalı."),
        ]),
    ],
))

# ------------------------------------------------------------------ sertifika/hub
PAGES.append(dict(
    path="/sertifika/hub/", section="Sertifika", crumb="Sertifika", kicker="Sertifika · bölüm rehberi",
    h1="Yurtdışında sertifika ve kısa programlar",
    lede="Kariyerinize kesintisiz destek vermek isteyenler için kısa meslek programları ve college modülleri. Süre, giriş koşulu ve vize tipini birlikte netleştiriyoruz.",
    photo="coast", meta=[("award", "Sertifika ve pathway"), ("globe", "6 ülke vitrini")],
    program="Sertifika", country="",
    title="Yurtdışında sertifika | Campus Global (Yön D · Rehber)", desc="Yurtdışı sertifika ve kısa meslek programları: tipler, dil, kabul ve vize planı.",
    related=["/sertifika/kanada/", "/work-study/overview/", "/dil-okullari/hub/"],
    blocks=[
        dict(type="facts", id="hizli", h="Hızlı bakış", nav="Hızlı bakış", items=[
            ("Süre", "Modül ve programa göre; katılım profiline göre seçilir"),
            ("Dil", "İngilizce ya da yerel dil; gerekirse dil okulu + sertifika zinciri"),
            ("Vize tipi", "Ülkeye göre öğrenci, mesleki ya da ziyaretçi çerçeveleri farklı"),
            ("Ücret", V + "program ücreti]"),
        ]),
        dict(type="cards", id="tipler", h="Program tipleri", intro="Kısa meslek sertifikası, college modülü ya da lisansa köprü pathway arasındaki farklar ülkeye göre açıklanır.", items=[
            dict(icon="award", t="Kısa meslek sertifikası", d="Belirli bir beceriye odaklı, hızlı dönüş sağlayan programlar."),
            dict(icon="school", t="College tabanlı modül", d="Akreditasyon, kampüs konumu ve sektör odaklı modüllere göre kısa liste."),
            dict(icon="route", t="Lisansa köprü pathway", d="Üst programa geçiş hedefleyenler için kademeli bir yol."),
            dict(icon="languages", t="Dil + meslek kombinasyonu", d="Dil seviyesi yeterli değilse dil okulu ve sertifika zinciri zamanlaması birlikte planlanır."),
        ]),
        dict(type="countries", id="ulkeler", h="Ülke vitrinleri", intro="İngiltere, İrlanda, Kanada, Avustralya, Amerika ve İtalya.", items=[
            ("ingiltere", "Sertifika"), ("irlanda", "Sertifika"), ("kanada", "Sertifika"), ("avustralya", "Sertifika"), ("abd", "Sertifika"), ("italya", "Sertifika"),
        ], lane_paths={"ingiltere": "/sertifika/ingiltere/", "irlanda": "/sertifika/irlanda/", "kanada": "/sertifika/kanada/", "avustralya": "/sertifika/avustralya/", "abd": "/sertifika/amerika/", "italya": "/sertifika/italya/"}),
        dict(type="table", id="fark", h="Hangisi ne zaman?", head=["Seçenek", "Kim için", "Dikkat edilecek"], rows=[
            ["Sertifika", "Kariyer arası verenler, yeni mezunlar, meslek değiştirenler", "Süre ve yoğunluk; giriş koşulu ve önceki deneyim şartı"],
            ["Diploma", "Daha kapsamlı ve uzun bir meslek eğitimi isteyenler", "Mezuniyet sonrası çalışma ve üst programa geçiş ülkeye göre değişir"],
            ["Pathway", "Lisans ya da yüksek lisansa geçmek isteyenler", "Geçiş otomatik değildir; dil ve başvuru şartı ayrı değerlendirilir"],
        ]),
        dict(type="steps", id="surec", h="Dört adımda sertifika planı", items=[
            ("Katılım profili", "Kariyer arası, yeni mezun ya da meslek değiştiren profiller için süre ve yoğunluk."),
            ("Kısa liste", "Akreditasyon, kampüs konumu ve sektör odaklı modüllere göre; college ve özel merkez karşılaştırması."),
            ("Kabul ve vize", "Kabul mektubu ve finans kanıtıyla dosya hazırlanır; mezuniyet sonrası seçenekler özetlenir."),
            ("Varış öncesi", "Kayıt, konaklama, sigorta ve depozito, iptal politikası özetleri."),
        ]),
        dict(type="faq", id="sss", h="Sık sorulan sorular", items=[
            ("Programlar hangi dilde?", "İngilizce ya da yerel dilde olabilir. IELTS, TOEFL ya da okul içi test senaryoları gerekirse dil okulu + sertifika zinciri önerilir."),
            ("Ücretler nasıl hesaplanır?", "Genelde hedef ülke para birimiyle ve modül süresiyle belirlenir. Konaklama, materyal ve sınav ücretleri tek tabloda toplanır; kampanya dönemlerinde yazılı karşılaştırma sunarız."),
            ("Mezuniyet sonrası çalışma mümkün mü?", "Ülkeye ve programa göre özetlenir; kesin hak vaadi verilmez. [[Kanada örneği|/sertifika/kanada/]] için PGWP notlarına bakın."),
        ]),
    ],
))

# ------------------------------------------------------------------ sertifika/kanada
PAGES.append(dict(
    path="/sertifika/kanada/", section="Sertifika", crumb="Kanada", kicker="Sertifika · ülke rehberi",
    h1="Kanada'da sertifika ve college programları: co-op, PGWP ve kariyer planı",
    lede="En kritik soru: program, kısa ve uzun vadeli hedefinizle gerçekten uyumlu mu? PGWP beklentisi, co-op yapısı ve kurum statüsünü ayrı ayrı inceliyoruz.",
    photo="library", meta=[("award", "College ve sertifika"), ("clock", "Ülke rehberi")],
    program="Sertifika", country="Kanada",
    title="Kanada'da sertifika ve college | Campus Global (Yön D · Rehber)", desc="Kanada college sertifika, diploma, co-op ve PGWP uygunluğu: eyalet, dil ve bütçe planı.",
    related=["/sertifika/hub/", "/work-study/overview/", "/yuksek-lisans/hub/"],
    blocks=[
        dict(type="facts", id="hizli", h="Hızlı bakış", nav="Hızlı bakış", items=[
            ("Program adları", "Certificate, diploma, advanced diploma, graduate certificate"),
            ("PGWP", "Her program için otomatik değil; kurum ve program kriterlerine bağlı"),
            ("Co-op", "Programa entegre staj ya da iş dönemi; iş garantisi değil"),
            ("Dil", "IELTS, TOEFL, PTE ya da okul içi dil değerlendirmesi"),
        ]),
        dict(type="prose", id="model", h="Kanada college ve sertifika modeli", paras=[
            "Kanada'da college programları certificate, diploma, advanced diploma ya da graduate certificate gibi farklı adlarla sunulabilir. Certificate programları daha kısa ve belirli bir alana odaklı olabilirken, diploma programları daha uzun ve kapsamlıdır.",
            "Programın seviyesi, giriş şartı ve mezuniyet çıktısı kurumdan kuruma değişir: aynı \"business certificate\" adı altında bir kurum temel giriş eğitimi, bir başkası yoğun proje ve sektör uygulaması sunabilir.",
        ]),
        dict(type="cards", id="pgwp", h="PGWP, co-op ve çalışma beklentisi", items=[
            dict(tag="PGWP", t="Otomatik değil", d="Uygunluk; kurumun statüsüne, program süresine, eğitim seviyesine, tam zamanlı statüye ve güncel IRCC kriterlerine bağlı. Her kısa program PGWP sağlamaz."),
            dict(tag="Co-op", t="Staj ya da iş dönemi", d="Programın yapılandırılmış parçası; sektörü tanımanıza yardım eder ama iş garantisi anlamına gelmez. Bazı kurumlar yerleştirme desteği verir, bazıları sizden aktif başvuru bekler."),
        ], cols=2, callout=("Her zaman teyit edin", "Çalışma ve oturum konuları güncel resmi kurallara bağlıdır; bu sayfa hukuki tavsiye değildir.", "warn")),
        dict(type="places", id="eyalet", h="Eyalet, şehir ve program seçimi", intro="Tek bir doğru eyalet yoktur.", items=[
            dict(tag="Ontario", t="Büyük şehirler ve geniş network", d="Daha fazla okul ve iş ağı; konaklama maliyeti daha yüksek olabilir."),
            dict(tag="British Columbia", t="Batı kıyısı", d="Sektör yapısı, iklim ve yaşam gideri açısından farklı bir profil."),
            dict(tag="Alberta, Manitoba, Atlantic Canada", t="Alternatif bölgeler", d="Okul çeşitliliği ve yaşam gideri bakımından farklı seçenekler."),
        ]),
        dict(type="checklist", id="butce", h="Dil, kabul ve bütçe planı", intro="Dil yeterliliği yetersizse Kanada dil okulu ya da pathway seçenekleri değerlendirilebilir.", items=[
            "Konaklama", "Sağlık sigortası", "Ulaşım", "Kitap ve materyal", "Kışlık kıyafet", "Vize masrafları", "İş arama dönemi", "Yalnızca ilk dönem değil, tüm eğitim süresi",
        ]),
        dict(type="steps", id="surec", h="Campus Global ile Kanada planı", items=[
            ("Hedef ve profil", "Eğitim geçmişi, dil seviyesi, bütçe ve uzun vadeli ülke planı."),
            ("Program ve kurum analizi", "PGWP beklentisi, co-op yapısı ve kurum statüsü ayrı ayrı incelenir."),
            ("Kabul ve vize", "Dil kanıtı, kabul mektubu ve mali evrak hazırlanır."),
            ("Varış", "Konaklama, sigorta ve ilk dönem bütçesi netleşir."),
        ]),
        dict(type="faq", id="sss", h="Sık sorulan sorular", items=[
            ("Kısa sertifika programı PGWP verir mi?", "Her kısa program PGWP uygunluğu sağlamaz. Kurumun DLI/PGWP statüsü, program süresi, seviyesi, eğitim formatı ve güncel kurallar belirleyicidir."),
            ("Co-op nedir?", "Programın parçası olarak yapılandırılmış iş ya da staj dönemidir. Her programda bulunmaz; süresi, ücretli olup olmadığı ve iş bulma sorumluluğu kuruma göre değişir."),
            ("Certificate ile diploma farkı nedir?", "Certificate genelde daha kısa ve belirli bir beceriye odaklıdır; diploma daha uzun ve kapsamlıdır, bazı durumlarda mezuniyet sonrası çalışma planı açısından daha güçlü olabilir."),
            ("Hangi eyalet daha avantajlı?", "Eğitim maliyeti, yaşam gideri, sektör yoğunluğu, iklim, co-op imkânı ve uzun vadeli hedefler eyalet seçimini etkiler."),
            ("Dil şartı nedir?", "Kuruma ve programa göre IELTS, TOEFL, PTE, Duolingo ya da okul içi değerlendirme istenebilir."),
        ]),
    ],
))

# ------------------------------------------------------------------ work-study/overview
PAGES.append(dict(
    path="/work-study/overview/", section="Work & Study", crumb="Genel bakış", kicker="Work & Study · bölüm rehberi",
    h1="Work & Study nedir? Eğitimle birlikte çalışma modelleri",
    lede="Ana unsur eğitimdir; çalışma tarafı eğitim kaydı, vize sınıfı, program süresi ve kurum onayına bağlıdır. Gerçekçi bir plan için önce hedefi netleştiriyoruz.",
    photo="friends", meta=[("briefcase", "Eğitim + iş"), ("triangle-alert", "Garanti yok")],
    program="Work & Study", country="",
    title="Work & Study | Campus Global (Yön D · Rehber)", desc="Work & Study: dil okulu, sertifika ve pathway ile birlikte yarı zamanlı çalışma modelleri ve riskleri.",
    related=["/work-study/malta/", "/work-travel/overview/", "/dil-okullari/hub/"],
    blocks=[
        dict(type="facts", id="hizli", h="Hızlı bakış", nav="Hızlı bakış", items=[
            ("Çatı", "Dil okulu, mesleki sertifika, VET/college ya da pathway"),
            ("Çalışma tarafı", "Kayıt, vize sınıfı, program süresi ve kurum onayıyla bağlantılı"),
            ("Örnek ülkeler", "Avustralya, Kanada, Malta"),
            ("Risk", "İş bulma ve gelir garantisi yok"),
        ]),
        dict(type="cards", id="modeller", h="Üç yaygın model", numbered=True, items=[
            dict(t="Yarı zamanlı çalışma", d="Öğrenci dil ya da akademik programa devam ederken ülke kurallarına uygun şekilde yarı zamanlı çalışır; tatil ve dönem içi kurallar farklı olabilir."),
            dict(t="Co-op, internship, placement", d="Programa entegre bir staj ya da iş bileşeni; Kanada gibi ülkelerde ayrı izin ya da program şartı gerektirebilir."),
            dict(t="Mesleki İngilizce + iş deneyimi", d="Kurum bazlı programlar; sözleşme, placement ve beklenti yönetimi açısından ayrıca incelenmeli."),
        ]),
        dict(type="two", id="kimler", h="Kimler için mantıklı?", yes=dict(t="Mantıklı olabilir", items=[
            "Dilini pratik ortamda geliştirmek isteyenler", "Mezuniyet öncesi uluslararası deneyim eklemek isteyenler", "Kariyer geçişi düşünen genç profesyoneller", "İleride lisans ya da yüksek lisans planlayanlar",
        ]), no=dict(t="Risk artar", items=[
            "Yüksek gelir beklentisiyle hareket edenler", "İlk aydan tam zamanlı çalışacağını varsayanlar", "Konaklama bütçesini çalışma gelirine bağlayanlar", "Vize ve çalışma hakkını ülke adından genelleyenler",
        ])),
        dict(type="checklist", id="sorular", h="Karar vermeden önce şu başlıklar netleşmeli", intro="Bu soruların tamamı \"evet\" olmadan uçuş, iş arama ve konaklama adımlarına geçmek risklidir.", items=[
            "Seçilen kurum kayıtlı mı?", "Program çalışma hakkıyla uyumlu mu?", "Ders saatleri çalışma planına izin veriyor mu?", "Konaklama ilk ay için güvenli mi?", "Mali yeterlilik belgeleri hazırlanabilir mi?",
        ]),
        dict(type="table", id="butce", h="İlk ay bütçesi", intro="Çalışma geliri planı destekleyebilir ama başvuru ve ilk yerleşim bütçesinin yerine geçmemeli.", head=["Kalem", "Not", "Tutar"], rows=[
            ["Konaklama depozitosu", "İlk ay ve depozito ayrı hesaplanır", V + "depozito]"],
            ["Ulaşım kartı", "Şehre göre", V + "aylık ulaşım]"],
            ["Sağlık sigortası", "Poliçe kapsamına göre", V + "sigorta bedeli]"],
            ["Telefon, alışveriş, acil durum fonu", "Temel ihtiyaçlar ve tampon", V + "ilk ay giderleri]"],
        ]),
        dict(type="faq", id="sss", h="Sık sorulan sorular", items=[
            ("Work & Study ile Work & Travel aynı mı?", "Hayır. Work & Travel genelde sezonluk kültürel değişim programlarıyla ilişkilidir; Work & Study öğrencinin kayıtlı olduğu eğitim programı, vize statüsü ve ülke kuralları üzerinden ilerler. [[Work & Travel rehberi|/work-travel/overview/]]"),
            ("Her ülkede sınırsız çalışma var mı?", "Hayır. Çalışma hakkı ülkeye, vize türüne, program süresine, ders devamına ve bazen dönem ile tatil ayrımına göre değişir; güncel resmi kaynaklar esas alınmalı."),
            ("Danışmanlık neyi kapsar?", "Ülke ve program seçimi, kurum karşılaştırması, belge listesi, başvuru takvimi ve süreç takibi. Nihai kabul, vize ya da çalışma izni kararı okul ve resmi kurumlarındır."),
            ("Önce dil mi, doğrudan kolej mi?", "Mevcut İngilizce seviyesine, akademik geçmişe ve hedef ülkeye göre. Seviye yeterli değilse önce dil programı; hedef daha akademik ya da mesleki ise kolej ya da pathway modeli daha doğru olabilir."),
        ]),
    ],
))

# ------------------------------------------------------------------ work-study/malta
PAGES.append(dict(
    path="/work-study/malta/", section="Work & Study", crumb="Malta", kicker="Work & Study · ülke rehberi",
    h1="Malta Work & Study: dil eğitimi, yaşam maliyeti ve AB içi hareketlilik notları",
    lede="Küçük ülkede kolay uyum avantajını, sınırlı ilan hacmi ve yaz dönemi konaklama baskısıyla birlikte düşünüyoruz. Süre, bütçe ve İngilizce seviyenize göre plan kuruyoruz.",
    photo="malta2", meta=[("briefcase", "Work & Study"), ("clock", "Ülke rehberi")],
    program="Work & Study", country="Malta",
    title="Malta Work & Study | Campus Global (Yön D · Rehber)", desc="Malta Work & Study senaryoları: akredite dil okulları, konaklama, iş piyasası ve süre planı.",
    related=["/work-study/overview/", "/dil-okullari/malta/", "/work-travel/overview/"],
    blocks=[
        dict(type="facts", id="hizli", h="Hızlı bakış", nav="Hızlı bakış", items=[
            ("Eğitim", "Akredite İngilizce dil okulları: genel, yoğun, sınav, iş"),
            ("Konaklama", "Öğrenci yurdu, paylaşımlı ev, homestay"),
            ("İş alanları", "Turizm, hospitality, perakende, müşteri ilişkileri"),
            ("Garanti", "İş bulma garantisi yok; sezon ve İngilizce seviyesi belirler"),
        ]),
        dict(type="prose", id="plan", h="Malta planının dengesi", paras=[
            "Malta İngilizce dil okullarıyla güçlü bilinen bir destinasyon. Work & Study planında haftalık ders saati, kurs yoğunluğu ve boş zaman dengesi önemli: kısa programlarda odak dil pratiği ve kültürel deneyim, uzun programlarda çalışma, konaklama ve sosyal uyumun birlikte sürdürülebilmesi.",
            "[[Malta dil okulu rehberi|/dil-okullari/malta/]] okul tipleri ve bölgeleri ayrıntılı anlatıyor; bu sayfa çalışma ve yaşam tarafına odaklanıyor.",
        ]),
        dict(type="cards", id="yasam", h="Yaşam ve iş piyasası", items=[
            dict(icon="home", t="Konaklama bütçeyi zorlayabilir", d="Özellikle yaz ve turizm dönemlerinde; yurt, paylaşımlı ev ve homestay seçeneklerini lokasyon ve sözleşme şartlarıyla karşılaştırın."),
            dict(icon="store", t="İş piyasası küçük", d="Turizm, hospitality ve perakende öne çıkabilir; iş bulma adayın İngilizce seviyesi, CV, vardiya esnekliği ve sezon uyumuna bağlı."),
            dict(icon="plane", t="Avrupa'ya yakınlık", d="Seyahat hakkı vize statüsüne ve pasaporta göre değişir; öğrenci statüsüyle başka ülkelere giriş kuralları ayrıca kontrol edilmeli."),
        ], callout=("Üniversiteye geçiş", "Dil eğitimi sonrası Avrupa'da lisans, yüksek lisans ya da sertifika düşünenler için stratejik olabilir; ancak geçiş otomatik değildir, her ülkenin başvuru, dil ve vize şartı ayrı değerlendirilir.", "warn")),
        dict(type="cards", id="sure", h="Süre planlama", intro="Başlangıç tarihini yaz sezonu, sınav dönemi ve konaklama stokuna göre belirlemek avantaj sağlar.", items=[
            dict(tag="12 hafta", t="Yoğun dil planı", d="Kısa süreli programlarda odak dil pratiği ve kültürel deneyim."),
            dict(tag="24 hafta ve üzeri", t="Uzun plan", d="Çalışma dengesi ve konaklama sürdürülebilirliği daha belirleyici."),
        ], cols=2),
        dict(type="steps", id="surec", h="Adımlar", items=[
            ("Hedef", "Süre, bütçe ve İngilizce seviyenize göre Malta planı."),
            ("Okul ve konaklama", "Akredite okul, kurs yoğunluğu ve konaklama tipi."),
            ("Kayıt ve evrak", "Yazılı özet, sözleşme ve vize/statü adımları."),
            ("Varış ve iş arama", "CV hazırlığı, sezon uyumu ve gerçekçi beklenti."),
        ]),
        dict(type="faq", id="sss", h="Sık sorulan sorular", items=[
            ("Malta'da iş piyasası küçük mü?", "Büyük ülkelere göre sınırlı olabilir; bu yüzden çalışma beklentisini sektör yoğunluğu, sezon ve İngilizce seviyesiyle birlikte gerçekçi planlamak gerekir."),
            ("İngilizce yeterli mi?", "Eğitim tarafında İngilizce güçlü; ancak iş ortamında müşteri iletişimi, vardiya düzeni ve sektör terimleri için pratik seviye gerekir. Kurumun seviye testi ve placement beklentisini kontrol edin."),
            ("Üniversiteye geçiş mümkün mü?", "Mümkün olabilir; hedef programa, dil yeterliliğine ve akademik geçmişe göre ayrı başvuru gerekir. Pathway ihtimalini baştan konuşun."),
            ("Yaz aylarında konaklama?", "Turizm yoğunluğu nedeniyle maliyet ve oda bulma rekabeti artabilir; erken rezervasyon, alternatif bölge ve esnek başlangıç tarihi avantaj sağlayabilir."),
        ]),
    ],
))

# ------------------------------------------------------------------ work-travel/overview
PAGES.append(dict(
    path="/work-travel/overview/", section="Work & Travel", crumb="Genel bakış", kicker="Work & Travel · bölüm rehberi",
    h1="Work & Travel nedir? Kültürel değişim, sezonluk iş ve ABD rotası",
    lede="\"Yazın çalışıp para kazanmak\" fikrinin ötesinde: uygunluk, sponsor akışı, işveren beklentisi, konaklama, bütçe tamponu ve dönüş takvimini birlikte planlıyoruz.",
    photo="airport", meta=[("plane", "ABD J-1 hattı"), ("triangle-alert", "İş garantisi yok")],
    program="Work & Travel", country="Amerika",
    title="Work & Travel | Campus Global (Yön D · Rehber)", desc="Work & Travel: ABD J-1 Summer Work Travel hattı, sponsor, belge akışı ve Work & Study farkı.",
    related=["/work-travel/sartlar/", "/work-study/overview/", "/lise/abd/"],
    blocks=[
        dict(type="facts", id="hizli", h="Hızlı bakış", nav="Hızlı bakış", items=[
            ("Rota", "Türkiye pazarında en sık anlatılan hat: ABD J-1 Summer Work Travel"),
            ("Süreç", "Sponsor onayı, SEVIS kaydı, DS-2019, vize randevusu"),
            ("İş alanları", "Hospitality, eğlence parkları, perakende, yiyecek-içecek"),
            ("Garanti", "İş garantisi yok; sponsor, mülakat ve işveren onayına bağlı"),
        ]),
        dict(type="cards", id="kapsam", h="Programın kapsamı", intro="Sezonluk iş yalnızca gelir aracı değil; müşteri iletişimi, vardiya disiplini ve günlük İngilizce pratiği de sunar.", items=[
            dict(icon="users", t="Kültürel değişim", d="Farklı kültürlerle çalışma ve yaşama deneyimi programın amacının parçası."),
            dict(icon="file-text", t="Sponsor ve belge hattı", d="Sponsor onayı, iş ya da iş bankası modeli, DS-2019 formu ve konsolosluk adımları birlikte yönetilir."),
            dict(icon="home", t="Konaklama, sigorta, bütçe tamponu", d="Hangi kalemlerin pakete dahil olduğu baştan sorulmalı; sonradan çıkan masraflar plan bozar."),
        ]),
        dict(type="two", id="fark", h="Work & Study ve turist vizesinden farkı", yes=dict(t="Work & Travel", items=[
            "Sezonluk iş ve kültürel değişim çizgisi", "Sponsor raporlaması, adres bildirimi, işyeri kuralları", "Sigorta ve dönüş yükümlülükleri", "ABD'de J-1 Summer Work Travel hattı",
        ]), no=dict(t="Aynı değil", items=[
            "Work & Study eğitim statüsü, ders devamı ve program süresi üzerinden ilerler", "Turistik ya da ziyaretçi statüde çalışmak genelde yasaktır", "Statü dışı çalışma ya da izinsiz kalış ciddi risk doğurur", "Program bitişi ve seyahat penceresi sponsor belgeleriyle sınırlıdır",
        ])),
        dict(type="steps", id="surec", h="Tipik süreç", intro="Önce uygunluk ve hedef netleşir; ardından sponsor/iş modeli, belge seti, bütçe ve zaman çizelgesi puanlanır.", items=[
            ("Uygunluk ve hedef", "Öğrencilik durumu, yaş, İngilizce seviyesi ve hedef iş alanı."),
            ("Sponsor ve iş modeli", "Sponsor şartnamesi, iş ya da iş bankası modeli, işveren beklentisi."),
            ("Belge seti ve DS-2019", "Evraklar, SEVIS kaydı ve sponsor formları."),
            ("Vize randevusu", "Konsolosluk adımları; geç randevu ve pahalı uçuş baskısı için erken plan."),
            ("Varış öncesi oryantasyon", "Konaklama, sigorta ve iş yeri kuralları."),
            ("Dönüş takvimi", "Program kapanışı, seyahat penceresi ve dönüş baştan planlanır."),
        ]),
        dict(type="table", id="takvim", h="Tipik tarih çizelgesi", head=["Aşama", "Ne zaman", "Not"], rows=[
            ["Ön görüşme ve uygunluk", V + "başvuru dönemi]", "Sponsor şartnamesi güncel olmalı"],
            ["Sponsor ve iş modeli", V + "tarih]", "Kontenjan sponsora göre"],
            ["Vize randevusu", V + "randevu dönemi]", "Erken plan önerilir"],
            ["Varış ve program", V + "program dönemi]", "DS-2019 tarihleri bağlayıcı"],
        ]),
        dict(type="faq", id="sss", h="Sık sorulan sorular", items=[
            ("Work & Travel her ülkede aynı mı?", "Hayır. Ülkeye, sponsor yapısına, vize sınıfına, işveren modeline ve sezon takvimine göre farklı kurallar uygulanır. Türkiye pazarında en sık anlatılan rota ABD J-1 Summer Work Travel hattıdır."),
            ("İş garantisi var mı?", "Hayır; resmi süreç tek başına iş garantisi değildir. İş seçimi sponsorun modeline, İngilizce seviyenize, mülakat performansına, sezon ihtiyacına ve işveren onayına göre ilerler."),
            ("Danışmanlıkta neler ele alınır?", "Belge listesi, başvuru takvimi, bütçe kalemleri, sponsor ya da kurum seçimi ve işveren beklentileri. Nihai vize kararı, sponsor onayı ve resmi değerlendirme bizim elimizde değildir."),
            ("Work & Travel ile Work & Study aynı mı?", "Hayır; vize, süre, iş türü ve bütçe farklıdır. Work & Study eğitim statüsüyle, Work & Travel sezonluk iş ve kültürel değişim mantığıyla planlanır."),
            ("Programdan sonra ABD'de kalabilir miyim?", "Program bitişi ve seyahat penceresi sponsor belgeleri ve vize statüsüyle sınırlıdır; statü dışı çalışma ya da izinsiz kalış ciddi risk doğurur. Dönüş takvimini baştan planlayın."),
        ]),
    ],
))

# ------------------------------------------------------------------ work-travel/sartlar
PAGES.append(dict(
    path="/work-travel/sartlar/", section="Work & Travel", crumb="Şartlar", kicker="Work & Travel · kontrol listesi",
    h1="Work & Travel şartları: yaş, öğrencilik durumu ve evrak beklentisi",
    lede="Yaş, öğrencilik, İngilizce seviyesi, sponsor uygunluğu ve temel evraklar için güvenli bir kontrol listesi. ABD J-1 SWT çizgisine odaklanıyoruz.",
    photo="camp", meta=[("clipboard-check", "Kontrol listesi"), ("triangle-alert", "Hukuki tavsiye değildir")],
    program="Work & Travel", country="Amerika",
    title="Work & Travel şartları | Campus Global (Yön D · Rehber)", desc="Work & Travel: yaş, öğrencilik, İngilizce, sponsor uygunluğu ve temel evrak beklentileri.",
    related=["/work-travel/overview/", "/work-study/overview/", "/yaz-okulu/guvenlik/"],
    blocks=[
        dict(type="prose", id="uyari", h="Önce şunu okuyun", nav="Önce okuyun", paras=[
            "Bu sayfa hukuki ya da resmi vize tavsiyesi değildir. Campus Global'in rolü; mevcut profilinizi, belge setinizi ve başvuru zamanlamanızı şeffaf biçimde değerlendirmenize yardımcı olmaktır. Nihai kabul, sponsor ve resmi makamların kararıdır.",
        ], callout=("Sponsor şartnamesi esastır", "Yaş üst sınırı, öğrencilik tanımı ve mezuniyet penceresi sponsora göre değişebilir; önce genel broşüre değil başvurulacak sponsorun güncel şartnamesine bakın.", "warn")),
        dict(type="cards", id="kimlik", h="Kimlik ve öğrencilik", intro="Tipik beklenti: üniversite ya da dengi bir yükseköğretim programında aktif öğrenci olmak, ya da sponsorun kabul ettiği sınırlı mezuniyet penceresinde olmak.", items=[
            dict(icon="graduation-cap", t="Aktif öğrencilik", d="\"Öğrenciyim\" demek tek başına yeterli olmayabilir; hazırlık, açık öğretim, yatay geçiş ve kayıt dondurma gibi durumlar ayrıca sorulur."),
            dict(icon="calendar", t="Yaş ve mezuniyet penceresi", d="Yaş üst sınırı ve mezuniyet sonrası başvuru penceresi sponsora göre farklılaşır."),
            dict(icon="book-open", t="Not ortalaması", d="Tek başına belirleyici olmayabilir; aktif öğrencilik, akademik devam ve Türkiye'ye dönüş bağları dosya bütünlüğü açısından önemli."),
        ]),
        dict(type="cards", id="ingilizce", h="İngilizce seviyesi", intro="Resmi dil sınavı her sponsor için zorunlu olmayabilir; ama sponsor ve işveren görüşmesinde temel düzeyde kendinizi ifade etmeniz beklenir.", items=[
            dict(icon="message-circle", t="Mülakat ve işveren görüşmesi", d="İş güvenliği talimatlarını, vardiya değişikliklerini, müşteri sorularını ve acil durum yönlendirmelerini anlayacak seviye gerekir."),
            dict(icon="briefcase", t="Hedef iş alanı", d="İngilizce seviyesi düşükse hedef iş alanı dikkatli seçilmeli; yoğun müşteri iletişimi isteyen roller arka plan operasyon rollerinden farklı yük taşır."),
        ], cols=2),
        dict(type="checklist", id="evrak", h="Temel belge seti", intro="Konsolosluk aşamasında mali durum, Türkiye ile bağlar ve program sonrası dönüş planı da sorgulanabilir.", items=[
            "Öğrenci belgesi", "Transkript", "Pasaport", "Biyometrik fotoğraf", "Sponsor formları", "Varsa iş teklifi evrakı", "İsim, doğum tarihi, okul adı ve pasaport numarasının tüm belgelerde uyumu", "Evrakların tek PDF klasöründe toplanması",
        ]),
        dict(type="cards", id="saglik", h="Sağlık ve davranış kuralları", items=[
            dict(icon="heart-pulse", t="Sigorta ve sağlık formları", d="Seyahat sigortası, sağlık beyanı, aşı ya da sağlık formları ve iş güvenliği eğitimleri programa göre değişebilir."),
            dict(icon="dumbbell", t="Fiziksel beklentiler", d="Bazı işlerde ayakta çalışma, sıcak ortam, ağır kaldırma ya da uzun vardiya olabilir; kendinizi gerçekçi değerlendirin."),
            dict(icon="shield-alert", t="Önceki vize retleri ve kayıtlar", d="Varsa gizlenmemeli, doğru şekilde ele alınmalı; hangi bilginin sponsora ve resmi formlara nasıl hazırlanacağı birlikte konuşulur."),
        ]),
        dict(type="faq", id="sss", h="Sık sorulan sorular", items=[
            ("Her sponsor aynı şartları mı ister?", "Hayır. Yaş üst sınırı, öğrencilik tanımı, mezuniyet sonrası pencere, kabul edilen okul türleri ve İngilizce beklentisi sponsor politikasına göre değişir."),
            ("Mezun olduktan sonra başvurabilir miyim?", "Bazı programlar sınırlı bir mezuniyet sonrası başvuru penceresi sunabilir, bazıları yalnızca aktif öğrenci kabul eder. Mezuniyet tarihi, transkript ve sponsorun sezon kuralı birlikte değerlendirilir."),
            ("İngilizce belgesi şart mı?", "Her zaman IELTS ya da TOEFL gibi resmi sınav istenmeyebilir; sponsor ve işveren mülakatında temel iletişim seviyesi beklenir."),
            ("Not ortalaması önemli mi?", "Tek başına belirleyici olmayabilir; aktif öğrencilik, akademik devam ve Türkiye'ye dönüş bağları dosya bütünlüğü açısından önemlidir. Zayıf akademik geçmiş varsa gerekçe ve güncel durum açıklanmalı."),
            ("Evrak eksikse süreç başlar mı?", "Ön değerlendirme yapılabilir; ancak sponsor, DS-2019 ya da vize aşaması için kritik belgeler eksikse takvim sıkışır. Pasaport, öğrenci belgesi, transkript ve mali hazırlık erken tamamlanmalı."),
        ]),
    ],
))

# ------------------------------------------------------------------ iletisim
PAGES.append(dict(
    path="/iletisim/", section="İletişim", crumb="İletişim", kicker="İletişim · şubeler ve randevu",
    h1="Bize ulaşın: altı şehirde şube, tek telefon hattı",
    lede="Dil okulu, üniversite ve yüksek lisans süreçleri için ekibimize aşağıdaki kanallardan ulaşabilirsiniz. İlk görüşmede bütçe, sınav, hedef ülke ve akademik takvimi birlikte yazıyoruz.",
    photo="team", meta=[("phone", "0212 909 20 34"), ("clock", "Hafta içi 09:00 - 18:30")],
    program="Henüz karar vermedim", country="",
    title="İletişim | Campus Global (Yön D · Rehber)", desc="Campus Global iletişim: 6 şube, telefon, e-posta, çalışma saatleri ve ücretsiz ön görüşme formu.",
    related=["/dil-okullari/hub/", "/universite/hub/", "/yuksek-lisans/hub/"], offices=True,
    form_h="Ücretsiz ön görüşme talebi", form_l="Formu doldurun, danışmanınız aynı iş günü içinde dönüş hedefiyle sizi arasın.",
    blocks=[
        dict(type="contact", id="kanallar", h="İletişim kanalları", nav="Kanallar", items=[
            ("Telefon", '<a href="tel:+902129092034">0212 909 20 34</a>'),
            ("E-posta", '<a href="mailto:info@campusglobal.com.tr">info@campusglobal.com.tr</a>'),
            ("Adres (Ankara)", "Barbaros, Tunalı Hilmi Cad. No:81 Yavuz İş Merkezi 5. Kat D:9 06660 Çankaya/Ankara"),
            ("Çalışma saatleri", "Hafta içi 09:00 - 18:30"),
            ("WhatsApp", '<span class="ph">[veri: WhatsApp hattı]</span>'),
        ]),
        dict(type="offices", id="subeler", h="Size en yakın şubeyi bulun", nav="Şube bulucu", intro="Şehir seçin, şube bilgisi altta görünsün."),
        dict(type="alloffices", id="liste", h="Tüm şubeler", intro="Merkez adresimiz Ankara'dadır; diğer şubelerimizin adres ve randevu bilgisi için bizi arayın ya da formu doldurun."),
        dict(type="cards", id="randevu", h="İlk görüşmede ne konuşuyoruz?", numbered=True, intro="Yüz yüze ya da çevrim içi randevuyla başlayabilirsiniz.", items=[
            dict(t="Bütçe", d="Ücret, konaklama, sigorta ve vize kalemleri için gerçekçi bir bant."),
            dict(t="Sınav ve dil", d="Mevcut seviyeniz ve hedef sınav; IELTS, TOEFL, SAT, GRE/GMAT planı."),
            dict(t="Hedef ülke", d="Ülke ve program kısa listesi, giriş koşullarıyla yan yana."),
            dict(t="Akademik takvim", d="Başvuru, kabul ve vize tarihlerinin tek çizelgede yazılması."),
        ]),
        dict(type="faq", id="sss", h="Sık sorulan sorular", items=[
            ("Randevu için ne hazırlamalıyım?", "Hedefinizi (dil, diploma, çalışma), tahmini bütçenizi ve varsa not dökümünüzü ya da sınav sonucunuzu getirmeniz yeterli; eksik bilgi ilk görüşmeyi engellemez."),
            ("Çevrim içi görüşme yapılabilir mi?", "Evet; ofiste ya da çevrim içi randevuyla başlayabilirsiniz. Tüm ekip aynı notları görür ve aynı cevabı verir."),
            ("Ücretsiz ön görüşme neyi kapsar?", "Bütçe, sınav, hedef ülke ve akademik süre çizelgesinin birlikte yazılması."),
        ]),
    ],
))
