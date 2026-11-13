---
# R602 /rehber/ulkeler/ingiltere/sehirler/ (T09 country guide, P2, guides wave 2, agent H1). Owns "ingiltere şehirleri" (official city list, populations, regions, county/district structure).
# The language-school city chooser stays on /dil-okullari/ingiltere/ (anchor sehir-title); it is only linked here.
# Figures live in src/content/facts/ingiltere-sehir-nufuslari.json (tokens in the body). Template cloned: rehber/londra-sehir-rehberi.md.
path: /rehber/ulkeler/ingiltere/sehirler/
template: T09
register: R602
title: "İngiltere şehirleri: liste, nüfus, bölgeler | Campus Global"
description: "İngiltere şehirleri hangileri, en kalabalığı hangisi? GOV.UK’nın resmî şehir listesi, ONS nüfusları, dokuz bölge ve il-ilçe karşılığı; kampüs şehirlerimiz."
cardTitle: "İngiltere şehirleri"
cardText: "Resmî şehir listesi, nüfuslar, bölgeler ve kampüs şehirleri."
h1: "İngiltere şehirleri: resmî liste, nüfuslar ve bölgeler"
lead: "İngiltere’de hangi yer resmen “şehir” sayılıyor, en kalabalık şehirler hangileri, ülke nasıl bölgelere ve kontluklara ayrılıyor? GOV.UK ve ONS verileriyle; kampüslerimizin olduğu şehirler de burada."
pill: "Rehber · Ülke"
line: rehber
country: ingiltere
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Rehber", "/rehber/"]
  - ["İngiltere", "/rehber/ulkeler/ingiltere/"]
  - ["Şehirler", "/rehber/ulkeler/ingiltere/sehirler/"]
priority: P2
phase: "2"
headTerm: "ingiltere şehirleri"
supportingTerms: ["ingiltere nin şehirleri", "ingilteredeki sehirler", "ingiltere ilçeleri", "ingiltere illeri", "ingiltere şehir nüfusları"]
ymyl: false
reviewBy: 2027-02-01
updatedDate: 2026-11-11
publishedDate: 2026-11-11
sources:
  - { name: "GOV.UK (Cabinet Office), List of cities, 29 Ağustos 2022. Contains public sector information licensed under the Open Government Licence v3.0", url: "https://www.gov.uk/government/publications/list-of-cities/list-of-cities-html", accessed: 2026-11-11 }
  - { name: "ONS / Nomis, Population estimates: local authority based by single year of age, mid-2025 (belediye alanları). Contains public sector information licensed under the Open Government Licence v3.0", url: "https://www.nomisweb.co.uk/api/v01/dataset/NM_2002_1.data.csv?geography=TYPE424&date=latest&gender=0&c_age=200&measures=20100&select=date_name,geography_name,geography_code,obs_value", accessed: 2026-11-11 }
  - { name: "ONS / Nomis, Population estimates mid-2025 (bölgeler). Contains public sector information licensed under the Open Government Licence v3.0", url: "https://www.nomisweb.co.uk/api/v01/dataset/NM_2002_1.data.csv?geography=TYPE480&date=latest&gender=0&c_age=200&measures=20100&select=date_name,geography_name,geography_code,obs_value", accessed: 2026-11-11 }
  - { name: "ONS, Administrative geographies: England (bölgeler, kontluklar, ilçeler). Contains public sector information licensed under the Open Government Licence v3.0", url: "https://www.ons.gov.uk/methodology/geography/ukgeographies/administrativegeography/england", accessed: 2026-11-11 }
  - { name: "GOV.UK, How government works: Local government. Contains public sector information licensed under the Open Government Licence v3.0", url: "https://www.gov.uk/government/how-government-works", accessed: 2026-11-11 }
  - { name: "Wikidata (CC0): Scotland Q22, Wales Q25, Northern Ireland Q26 (başkentler)", url: "https://www.wikidata.org/wiki/Q22", accessed: 2026-11-11 }
sections:
  heads:
    related: { title: "İngiltere şehirleri için sonraki adımlar", lead: "Ülke rehberi, şehir rehberleri ve dil okulu sayfası." }
    lead: { title: "Hangi şehir sana uyar, birlikte bakalım", lead: "Hedefini, bütçeni ve nasıl bir şehir istediğini yaz; kampüslerimizin olduğu şehirleri senin için karşılaştıralım." }
  related:
    - /rehber/ulkeler/ingiltere/
    - /dil-okullari/ingiltere/
    - /rehber/sehirler/londra/
    - /rehber/sehirler/manchester/
---
İngiltere’de bir yerin “şehir” (city) sayılması nüfusa değil, verilmiş bir statüye bağlı. Birleşik Krallık hükümetinin (Cabinet Office) 29 Ağustos 2022 tarihli resmî şehir listesinde İngiltere başlığı altında 55 yer var; sayı bizim saymamız. Nüfusa bakarsan, Londra’yı ayrı tutunca, İngiltere’nin en kalabalık ilçe düzeyi belediye alanı (local authority district) {{fact:ingiltere-sehir-nufuslari.la-birmingham}} ile Birmingham, ardından {{fact:ingiltere-sehir-nufuslari.la-leeds}} ile Leeds geliyor (Ulusal İstatistik Ofisi ONS, 2025 ortası tahmini). Londra bölgesinin nüfusu ise {{fact:ingiltere-sehir-nufuslari.region-london}}. Bu sayfa resmî şehir listesini, şehir nüfuslarını, İngiltere’nin dokuz bölgesini ve “İngiltere’de il ve ilçe var mı” sorusunun cevabını resmî kaynaklarla veriyor; kampüslerimizin olduğu şehirleri de gösteriyor.

> Son kontrol: 11 Kasım 2026. Nüfus rakamları ONS’nin 2025 ortası tahminleri; her yıl güncellenir ve revize edilir. Şehir listesi 29 Ağustos 2022 tarihli; yeni bir şehir statüsü verilirse liste değişir.

## İngiltere’nin şehirleri: resmî liste

GOV.UK listesinde İngiltere başlığı altında şu yerler var, listedeki yazımla: Bath, Birmingham, Bradford, Brighton & Hove, Bristol, Cambridge, Canterbury, Carlisle, Chelmsford, Chester, Chichester, Colchester, Coventry, Derby, Doncaster, Durham, Ely, Exeter, Gloucester, Hereford, Kingston-upon-Hull, Lancaster, Leeds, Leicester, Lichfield, Lincoln, Liverpool, London, Manchester, Milton Keynes, Newcastle-upon-Tyne, Norwich, Nottingham, Oxford, Peterborough, Plymouth, Portsmouth, Preston, Ripon, Salford, Salisbury, Sheffield, Southampton, Southend-on-Sea, St Albans, Stoke on Trent, Sunderland, Truro, Wakefield, Wells, Westminster, Winchester, Wolverhampton, Worcester ve York.

Listede yıldızla işaretlenen yerlere ayrıca Lord Mayor unvanı verilmiş; Londra, Birmingham, Manchester, Liverpool, Leeds, Bristol, Oxford, Canterbury ve York bunlardan bazıları. Listenin dipnotu, 2022’deki Platin Jübile yarışmasında verilen statülerin bir kısmının liste yayımlandığında henüz resmen tamamlanmamış olabileceğini yazıyor. Listede Westminster ayrı bir şehir olarak geçiyor; ONS tablosunda Westminster, kodu E09 ile başlayan Londra borough’larından biri, yani Londra’nın içinde.

## “City” ne demek, neden bazı büyük yerler listede yok?

Listede bir yer, nüfusundan bağımsız olarak verilmiş bir unvanla yer alıyor; yani “city” bir büyüklük ölçüsü değil. Kampüslerimizin olduğu yerlerden Reading, Bournemouth ve Eastbourne bu listede yok, yani resmî “city” statüleri yok. Buna rağmen ONS’ye göre Reading belediye alanında {{fact:ingiltere-sehir-nufuslari.la-reading}} yaşıyor; bu, listede şehir olarak geçen Oxford’un {{fact:ingiltere-sehir-nufuslari.la-oxford}} nüfusundan fazla. Eastbourne’un nüfusu {{fact:ingiltere-sehir-nufuslari.la-eastbourne}}. Okul seçerken bu statünün bir önemi yok; önemli olan okulun yeri, ulaşım ve konaklama.

## İngiltere şehir nüfusları: en kalabalık şehirler

Aşağıdaki tablo, resmî şehir listesinde olan ve aynı adla bir belediye alanına (local authority) karşılık gelen en kalabalık yerleri ONS’nin 2025 ortası tahminiyle veriyor. Londra burada yok, çünkü Londra tek bir belediye değil, 32 borough ve City of London’dan oluşan bir bölge.

| Şehir | Bölge | Nüfus (belediye alanı, 2025 ortası) |
|---|---|---|
| Birmingham | Batı Midlands | {{fact:ingiltere-sehir-nufuslari.la-birmingham}} |
| Leeds | Yorkshire ve Humber | {{fact:ingiltere-sehir-nufuslari.la-leeds}} |
| Manchester | Kuzey Batı | {{fact:ingiltere-sehir-nufuslari.la-manchester}} |
| Sheffield | Yorkshire ve Humber | {{fact:ingiltere-sehir-nufuslari.la-sheffield}} |
| Bradford | Yorkshire ve Humber | {{fact:ingiltere-sehir-nufuslari.la-bradford}} |
| Liverpool | Kuzey Batı | {{fact:ingiltere-sehir-nufuslari.la-liverpool}} |
| Bristol | Güney Batı | {{fact:ingiltere-sehir-nufuslari.la-bristol}} |
| Leicester | Doğu Midlands | {{fact:ingiltere-sehir-nufuslari.la-leicester}} |
| Wakefield | Yorkshire ve Humber | {{fact:ingiltere-sehir-nufuslari.la-wakefield}} |
| Coventry | Batı Midlands | {{fact:ingiltere-sehir-nufuslari.la-coventry}} |
| Nottingham | Doğu Midlands | {{fact:ingiltere-sehir-nufuslari.la-nottingham}} |
| Doncaster | Yorkshire ve Humber | {{fact:ingiltere-sehir-nufuslari.la-doncaster}} |
| [Newcastle upon Tyne](/rehber/sehirler/newcastle/) | Kuzey Doğu | {{fact:ingiltere-sehir-nufuslari.la-newcastle}} |

Bu rakamları okurken bir şeye dikkat et: belediye sınırı şehrin yerleşik alanıyla aynı değil. Bir belediye çevredeki kasabaları da kapsayabilir ya da çevresindeki geniş kentsel alanın yalnızca bir parçası olabilir. Bu yüzden başka sitelerde aynı şehir için farklı nüfuslar görebilirsin; hangisinin hangi sınıra ait olduğuna bak. Bölge adlarının Türkçesi bizim çevirimiz. Sıralama ONS tablosundaki belediye alanlarına göre ve yalnızca resmî listede adı geçen yerleri kapsıyor; North Yorkshire ya da Cornwall gibi geniş kontluk belediyeleri tabloda yok.

## İngiltere’nin bölgeleri

ONS’ye göre İngiltere’de 1994’te kurulan dokuz bölge (region) var ve bunlar ülke içindeki en üst alt bölünme düzeyi. Bölgelerin adına kurulan bölge hükümet ofisleri 2011’de kapatıldı; ONS bölgeleri bugün istatistik için kullanıyor. 2025 ortası nüfusları:

| Bölge | Nüfus (2025 ortası) |
|---|---|
| Kuzey Doğu (North East) | {{fact:ingiltere-sehir-nufuslari.region-north-east}} |
| Kuzey Batı (North West) | {{fact:ingiltere-sehir-nufuslari.region-north-west}} |
| Yorkshire ve Humber (Yorkshire and The Humber) | {{fact:ingiltere-sehir-nufuslari.region-yorkshire}} |
| Doğu Midlands (East Midlands) | {{fact:ingiltere-sehir-nufuslari.region-east-midlands}} |
| Batı Midlands (West Midlands) | {{fact:ingiltere-sehir-nufuslari.region-west-midlands}} |
| Doğu (East of England) | {{fact:ingiltere-sehir-nufuslari.region-east}} |
| Londra (London) | {{fact:ingiltere-sehir-nufuslari.region-london}} |
| Güney Doğu (South East) | {{fact:ingiltere-sehir-nufuslari.region-south-east}} |
| Güney Batı (South West) | {{fact:ingiltere-sehir-nufuslari.region-south-west}} |

ONS ayrıca bölgelerin ve metropolitan kontlukların gerçekte yönetim hiyerarşisinin parçası olmadığını yazıyor. Londra bir istisna: ONS’ye göre Greater London’da 2000’de Greater London Authority ile yeniden iki katmanlı bir yapı kuruldu.

## İngiltere’nin illeri ve ilçeleri var mı? Kontluklar ve belediyeler

Türkiye’deki gibi il ve ilçe yok, ama benzer iki katman var. GOV.UK’a göre İngiltere’nin birçok yerinde yerel yönetim iki katmanlı: kontluk (county) meclisleri ve ilçe, borough ya da şehir meclisleri. Bazı yerlerde ise bütün hizmetleri tek bir belediye veriyor; buna “unitary authority” deniyor. ONS’nin İngiltere sayfası yapıyı rakamlarla veriyor: 1 Nisan 2023 itibarıyla 63 tek katmanlı belediye (unitary authority) ve 164 ilçeye (non-metropolitan district) bölünmüş 21 kontluk var. Büyük kent bölgelerinde altı metropolitan kontluk (metropolitan county) var ve bunlar metropolitan ilçelere ayrılıyor; bugün 36 metropolitan ilçe belediyesi tek katmanlı çalışıyor. Londra’da ise 32 borough ve City of London var.

Kabaca bir karşılık arıyorsan “county” Türkçedeki ile, “district” ya da “borough” ilçeye yakın; ama bu bizim benzetmemiz, yetkiler aynı değil. ONS ayrıca sınırların dönem dönem değiştiğini yazıyor; 2023’ten sonraki değişiklikler bu sayıları etkilemiş olabilir.

## Kampüslerimizin olduğu İngiltere şehirleri

Campus Global’in İngiltere’de 14 şehirde kampüsü var. Nüfuslar ONS’nin 2025 ortası belediye alanı tahminleri:

- **Londra** ({{fact:ingiltere-sehir-nufuslari.region-london}}, bölge): [St Giles London Central](/dil-okullari/ingiltere/londra/st-giles/), [International House London](/dil-okullari/ingiltere/londra/international-house-london/), [The London School of English](/dil-okullari/ingiltere/londra/london-school-of-english/), [Bayswater](/dil-okullari/ingiltere/londra/bayswater/), [Frances King](/dil-okullari/ingiltere/londra/frances-king/), [English Path](/dil-okullari/ingiltere/londra/english-path/), [Kings Education London](/dil-okullari/ingiltere/londra/kings-education/), [Oxford International London](/dil-okullari/ingiltere/londra/oxford-international/), [Stafford House London](/dil-okullari/ingiltere/londra/stafford-house/) ve [Wimbledon School of English](/dil-okullari/ingiltere/londra/wimbledon-school-of-english/). Semtler için [Londra şehir rehberine](/rehber/sehirler/londra/) bak.
- **Brighton** (Brighton and Hove belediyesi, {{fact:ingiltere-sehir-nufuslari.la-brighton-hove}}): [St Giles Brighton](/dil-okullari/ingiltere/brighton/st-giles/), [ELC Brighton](/dil-okullari/ingiltere/brighton/elc-schools/), [Kings Education Brighton](/dil-okullari/ingiltere/brighton/kings-education/), [Oxford International Brighton](/dil-okullari/ingiltere/brighton/oxford-international/) ve [Bayswater Brighton](/dil-okullari/ingiltere/brighton/bayswater/).
- **Bristol** ({{fact:ingiltere-sehir-nufuslari.la-bristol}}): [International House Bristol](/dil-okullari/ingiltere/bristol/international-house-bristol/); şehir için [Bristol şehir rehberi](/rehber/sehirler/bristol/).
- **Bournemouth** (Bournemouth, Christchurch and Poole belediyesi, {{fact:ingiltere-sehir-nufuslari.la-bcp}}): [Anglo-Continental](/dil-okullari/ingiltere/bournemouth/anglo-continental/), [Kings Education Bournemouth](/dil-okullari/ingiltere/bournemouth/kings-education/) ve [Bayswater Bournemouth](/dil-okullari/ingiltere/bournemouth/bayswater/). Bu rakam Bournemouth, Christchurch ve Poole’un ortak belediyesine ait, yalnızca Bournemouth’a değil.
- **Reading** ({{fact:ingiltere-sehir-nufuslari.la-reading}}): [Eurospeak Reading](/dil-okullari/ingiltere/reading/eurospeak/).
- **Oxford** ({{fact:ingiltere-sehir-nufuslari.la-oxford}}): [Oxford International Oxford](/dil-okullari/ingiltere/oxford/oxford-international/) ve [Oxford School of English](/dil-okullari/ingiltere/oxford/oxford-school-of-english/). Şehrin kendisi ve Oxford Üniversitesi için [Oxford şehir rehberine](/rehber/sehirler/oxford/) bak.
- **Canterbury** ({{fact:ingiltere-sehir-nufuslari.la-canterbury}}): [Concorde International](/dil-okullari/ingiltere/canterbury/concorde-international/) ve [Stafford House Canterbury](/dil-okullari/ingiltere/canterbury/stafford-house/).
- **Cambridge** ({{fact:ingiltere-sehir-nufuslari.la-cambridge}}): [St Giles Cambridge](/dil-okullari/ingiltere/cambridge/st-giles/) ve [Stafford House Cambridge](/dil-okullari/ingiltere/cambridge/stafford-house/).
- **Eastbourne** ({{fact:ingiltere-sehir-nufuslari.la-eastbourne}}): [ELC Eastbourne](/dil-okullari/ingiltere/eastbourne/elc-schools/) ve [St Giles Eastbourne](/dil-okullari/ingiltere/eastbourne/st-giles/).
- **Birmingham** ({{fact:ingiltere-sehir-nufuslari.la-birmingham}}): [English Path Birmingham](/dil-okullari/ingiltere/birmingham/english-path/).
- **Leeds** ({{fact:ingiltere-sehir-nufuslari.la-leeds}}): [English Path Leeds](/dil-okullari/ingiltere/leeds/english-path/) ve [Bayswater Leeds](/dil-okullari/ingiltere/leeds/bayswater/).
- **Liverpool** ({{fact:ingiltere-sehir-nufuslari.la-liverpool}}): [Atlas Language School Liverpool](/dil-okullari/ingiltere/liverpool/atlas-language-school/) ve [Bayswater Liverpool](/dil-okullari/ingiltere/liverpool/bayswater/); şehir için [Liverpool şehir rehberi](/rehber/sehirler/liverpool/).
- **Southampton** ({{fact:ingiltere-sehir-nufuslari.la-southampton}}): [Eurospeak Southampton](/dil-okullari/ingiltere/southampton/eurospeak/).
- **Chester** (Cheshire West and Chester belediyesi, {{fact:ingiltere-sehir-nufuslari.la-cheshire-west-chester}}): [ELC Chester](/dil-okullari/ingiltere/chester/elc-schools/). Bu rakam Chester’ı da içine alan Cheshire West and Chester belediyesine ait, yalnızca Chester’a değil.

Büyük şehir mi, küçük sahil kenti mi sorusunun bütçeye ve günlük hayata etkisini [İngiltere’de dil okulu](/dil-okullari/ingiltere/) sayfasındaki şehir seçicide anlattık. Manchester’da kampüs sayfamız henüz yok; şehrin kendisi için [Manchester şehir rehberine](/rehber/sehirler/manchester/) bak.

## Edinburgh, Glasgow, Cardiff, Belfast İngiltere’de mi?

Hayır. Bu şehirler Birleşik Krallık’ta ama İngiltere’de değil: Edinburgh ve Glasgow İskoçya’da, Cardiff Galler’de, Belfast Kuzey İrlanda’da. GOV.UK’ın resmî listesi bu şehirleri kendi ülkelerinin başlığı altında sayıyor; Wikidata’ya göre Edinburgh İskoçya’nın, Cardiff Galler’in, Belfast Kuzey İrlanda’nın başkenti. Türkçede “İngiltere şehirleri” diye arandığında bu şehirler de sık geçiyor; ayrımı [İngiltere ülke rehberinde](/rehber/ulkeler/ingiltere/), Kuzey İrlanda farkını [İrlanda ülke rehberinde](/rehber/ulkeler/irlanda/) anlattık. Bu şehirlerden yalnızca Edinburgh’da kampüs sayfamız var: [Oxford International Edinburgh](/dil-okullari/ingiltere/edinburgh/oxford-international/); okul İskoçya’da olduğu için yukarıdaki İngiltere listesinde yok. Galler’in yedi resmî şehri ve nüfusları [Galler ülke rehberinde](/rehber/ulkeler/galler/).

## Campus Global bu konuda ne yapar, ne yapmaz?

Yapmadıklarımız: kabul ya da vize garantisi vermeyiz; okulların fiyatını ve kurallarını biz belirlemeyiz. Yaptıklarımız: İngiltere’deki 14 şehirdeki kampüsleri senin hedefine, bütçene ve nasıl bir şehirde yaşamak istediğine göre karşılaştırır, okul seçimine, başvuruya ve vize dosyanı hazırlamana yardım ederiz.

## Rakamların kaynağı

[[facts:ingiltere-sehir-nufuslari]]

Tablodaki her rakamın kaynağı ve kontrol tarihi yazıyor. Şehir listesi ve yönetim yapısı bilgilerinin kaynakları sayfanın üstündeki kaynak listesinde. Nüfuslar ONS’nin tahminleri; ONS bunların istatistiksel belirsizlik taşıdığını ve her yıl revize edildiğini belirtiyor.

## Sonraki adım

Ülkenin genelini görmek için [İngiltere ülke rehberi](/rehber/ulkeler/ingiltere/), şehrine göre okul seçmek için [İngiltere’de dil okulu](/dil-okullari/ingiltere/) sayfasına geç.
