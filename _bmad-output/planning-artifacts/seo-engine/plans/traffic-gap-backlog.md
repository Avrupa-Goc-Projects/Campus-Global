# Traffic gap backlog: what competitors earn that Campus Global has no page for

Generated 2026-11-11 from the Semrush TR organic-position exports of 2026-11-09. Data twin: `traffic-gap-backlog.json` (same folder).

## Headline

- Eight competitors earn an estimated **308,888 visits a month**; Campus Global's own export shows **92**.
- 20,977 (6.8%) are queries for the competitors' own names and cannot be won. The other 287,911 sit in **2,183 topics** built from 3,038 URLs.
- Against CG's current terms: **120,879 covered (42%)**, 3,350 partial, **163,682 open (57%)**.
- Without `domestic` (off-mission Turkish education, English lessons, tourism): 227,564 visits, of which 103,335 open and 3,350 partial.
- Where the open traffic is: city guides and country guides (about 94 to 99% of their traffic is open), university profiles (76% open), generic program definitions, visa. Fresh-data pages, language-school lists and university lists are already mostly covered.
- 41 of the top 150 rows below are `domestic`; filter on the Type column, or use `backlog_top150_on_mission` in the JSON (same method, domestic removed).

## Sanity check: pasaport ucretleri

- Topic `pasaport ücretleri`: type `fresh`, state **covered**, CG page `/rehber/pasaport-ucretleri/` (matched as primary, headTerm and several secondaries).
- 14 of 18 passport-fee URLs fall into this one topic (14 URLs after year merging, 51,872 visits, competitors: academix.com.tr, atlasedu.com, endlessabroad.com.tr, global-yurtdisiegitim.com, icesturkey.com, onedu.com.tr). Year variants such as `zamli-pasaport-ucretleri-2023` and `2024-pasaport-ucretleri-aciklandi` are in it.
- Left outside (4 URLs, 3,114 visits, mostly the separate green-passport topic): global-yurtdisiegitim.com/blog/yesil-pasaport-ucreti (2751, topic `yeşil pasaport ücreti`, covered); global-yurtdisiegitim.com/blog/2018-pasaport-harclari-ve-cuzdan-bedelleri (63, topic `pasaport kaç tl`, partial); global-yurtdisiegitim.com/blog/2022-yesil-pasaport-ucretleri (39, topic `yeşil pasaport defter bedeli`, open); icesturkey.com/pasaport-harclari-ve-yenileme-ucreti (261, topic `pasaport kaç tl`, partial).

## Method

- **Data.** 8 competitor files (59,996 rows after de-duplication). Organic rows plus SERP-feature rows only when the same keyword+URL has no Organic row. Competitor-name queries removed first.
- **URL level.** Scheme, www, query and trailing slash dropped; years removed from the path so year variants merge. Keywords differing only by a 4-digit year are one keyword (traffic summed). Per URL: top 5 keywords with traffic by traffic; head = first. URLs without non-brand traffic are dropped.
- **Topics.** Union of URLs that share the same head keyword, or share two or more top-5 keywords. Guards: keywords that are top-5 on more than 25 URLs are ignored for overlap; homepages join only by head; overlap needs the same country/city entities in the head (keeps `ingiltere dil okulu` apart from `dil okulu`). Topic head = keyword with most summed traffic.
- **Coverage.** CG terms: 2,240 from keyword-targets.json (319 pages) and headTerm/supportingTerms of 383 content pages. Case, Turkish characters, apostrophes and spaces folded; years collapsed. `covered` = a top-5 topic keyword equals a CG term. `partial` = a weaker keyword with at least 2% of the topic traffic equals a CG term, or a multi-word top-5 keyword is a word-order/plural/suffix variant of one. Else `open`.
- **Volume** = sum of the Semrush volumes of the five listed keywords (distinct raw year variants summed); `volume_all` in the JSON covers every keyword of the topic.

### Type rules (first match wins, on the head keyword, folded)

1. domestic (needs no yurtdisi/abroad/erasmus marker and no non-Turkey place): Turkish exams and admin (ales, yks, tyt, ayt, lgs, kpss, dgs, osym, yokdil, yds, meb, bursluluk, milli egitim, taban puan, basari siralamasi, yok atlas, acikogretim, e-devlet, ogretmen atama, ek tercih, universite tercih); Turkey + university/ranking/score; English-learning content (ingilizce + sayilar/gramer/test/soru/seviye/isim/film/kelime/deyim/konusma..., tense names, CEFR levels); tourism (gezilecek, turistik, tatil, otel, tarihi yerler, gorulmesi gereken, yemekleri, muze, plaj); trivia (sukran gunu, sevgililer gunu, bayrak, en uzun kelime, en cok konusulan dil, kac dil var, olimpiyat). Topic-level override: Turkish university rankings when the URL path says turkiye. Passport queries without a fee word = domestic (passport-admin). Path fallback for EF grammar URLs.
2. other/consultancy: danisman, acenta, egitim kurumu
3. language-school-brand: known school names (ec, ils, ilac, kaplan, bell, berlitz, st giles, stafford house, british study centres, ...) or '<unknown name> dil okulu'
4. language-school-list: dil okulu/kursu, ingilizce kursu, language school, yurtdisi dil..., dil egitimi, yabanci dil egitimi (before fresh, so school price lists stay lists)
5. fresh: fee, amount or date words (ucret, fiyat, harc, bedel, maas, asgari ucret, kac tl/euro/dolar, ne kadar, ne zaman, tarih, takvim, son basvuru, guncel, zamli, maliyet, masraf, butce, kur, blokaj) unless a named university is in the keyword; burs + fee/date word = fresh
6. scholarship: burs, bursu, scholarship, fulbright, chevening, daad, ylsy, jean monnet, stipend
7. exam: ielts, toefl, sat, gre, gmat, pte, duolingo, testdaf, telc, goethe, dsh, toeic, yds, yokdil, 'ap/ib/act' + sinav/diploma context, any 'sinav'
8. visa: vize, visa, oturum, ikamet, residence permit, schengen, blue card, f1, j1, calisma izni
9. university-list: universite/college/fakulte words with en iyi, top, siralama, ranking, plural 'universiteleri', or only a country in front; university-profile: a named institution (name tokens other than a country, 'universitesi', politecnico, business school, known elite names)
10. other/generic-abroad: bare 'yurtdisi egitim/danismanlik'
11. program: yuksek lisans, master, msc, mba, phd, lisans, bachelor, bolum, tip, psikoloji, yaz okulu, lise, work and travel, staj, au pair, cap, erasmus, 'universite okumak', sertifika, kolej, foundation, a level, pathway
12. city-guide: head names a city/region (bare, or with nerede, saat, nufus, hava, yasam...); country-guide: head names a country/continent (bare, eyaletleri, sehirleri, baskenti, kultur, bilgi...)
13. other: documents and concepts (transkript, gpa, nc, denklik, niyet mektubu, cv, essay, gap year, fafsa), everything else
14. If the head lands in other (except consultancy, generic-abroad, documents) the traffic-weighted vote of the other top-5 keywords decides, then a URL-path fallback (sehir-rehberi, dil-okullari, EF grammar paths).

## Traffic share per page type

Share is of all competitor traffic (including the brand row). Open-for-CG columns are visits in topics with that state.

| Type | Topics | Traffic | Share | Covered | Partial | Open | Open % of type |
|---|---:|---:|---:|---:|---:|---:|---:|
| fresh | 104 | 69,811 | 22.6% | 65,168 | 590 | 4,053 | 5.8% |
| domestic | 192 | 60,347 | 19.5% | 0 | 0 | 60,347 | 100.0% |
| country-guide | 245 | 29,130 | 9.4% | 1,522 | 346 | 27,262 | 93.6% |
| city-guide | 144 | 24,350 | 7.9% | 111 | 0 | 24,239 | 99.5% |
| program | 266 | 22,977 | 7.4% | 13,940 | 76 | 8,961 | 39.0% |
| university-profile | 402 | 20,756 | 6.7% | 4,798 | 133 | 15,825 | 76.2% |
| other | 407 | 20,129 | 6.5% | 5,841 | 739 | 13,549 | 67.3% |
| language-school-list | 156 | 18,060 | 5.8% | 17,065 | 1 | 994 | 5.5% |
| university-list | 91 | 10,195 | 3.3% | 6,528 | 30 | 3,637 | 35.7% |
| exam | 68 | 8,816 | 2.9% | 5,215 | 1,434 | 2,167 | 24.6% |
| visa | 36 | 2,008 | 0.7% | 153 | 0 | 1,855 | 92.4% |
| scholarship | 25 | 675 | 0.2% | 490 | 0 | 185 | 27.4% |
| language-school-brand | 47 | 657 | 0.2% | 48 | 1 | 608 | 92.5% |
| **all non-brand topics** | 2,183 | 287,911 | 93.2% | 120,879 | 3,350 | 163,682 | 56.9% |
| competitor brand queries (excluded) | - | 20,977 | 6.8% | - | - | - | - |
| **total** | | 308,888 | 100% | | | | |

## Top 150 open or partial topics by summed competitor traffic

| # | Topic | Type | Traffic | Vol | Best competitor URL (traffic) | Top keywords | State | CG page |
|---:|---|---|---:|---:|---|---|---|---|
| 1 | türkiyenin en iyi üniversiteleri | domestic | 7,740 | 28,550 | global-yurtdisiegitim.com/blog/turkiyenin-en-iyi-universiteleri (7,740) | türkiyenin en iyi üniversiteleri; türkiye üniversite sıralaması; türkiye en iyi üniversiteler sıralaması; en iyi üniversiteler türkiye; en iyi üniversiteler | open |  |
| 2 | ales ne zaman | domestic | 6,053 | 179,570 | global-yurtdisiegitim.com/blog/ales-ne-zaman (6,053) | ales ne zaman; ales sınavı ne zaman; ales ne zaman açıklanıyor; ales 2 ne zaman; ales sınavı | open |  |
| 3 | ingilizce sayılar | domestic | 5,342 | 51,100 | ef.com.tr/ingilizce-ogreniyorum/ingilizce-gramer/ingilizce-sayilar (5,342) | ingilizce sayılar; 14 ingilizce; 15 ingilizce; ingilizce 100 ne demek; ingilizce 12 ne demek | open |  |
| 4 | bursluluk sınavı sonuçları | domestic | 4,503 | 104,920 | endlessabroad.com.tr/blog/milli-egitim-bakanligi-bursluluk-sinavi-sonuclari (4,503) | bursluluk sınavı sonuçları; bursluluk sınavı sonuçları nereden bakiliyor; bursluluk sınav sonuçları nereden bakılır; bursluluk sınav sonucu; bursluluk sınav sonuçları | open |  |
| 5 | ingiltere | country-guide | 4,277 | 165,990 | global-yurtdisiegitim.com/blog/ingilterede-mutlaka-gorulmesi-gereken-13-yer (4,157) | ingiltere; ingilterer; ingiltere de gezilecek yerler; ingiltere tarihi yerler; ingiltere nin ünlü yerleri | open |  |
| 6 | irlanda | country-guide | 3,977 | 52,080 | global-yurtdisiegitim.com/blog/irlandada-yasam-ve-kuzey-irlanda-ile-farklar (3,291) | irlanda; kuzey irlanda; ireland neresi; kuzey irlanda başkenti; irlanda tarihi | open |  |
| 7 | ingilizce seviyeleri | domestic | 3,666 | 21,490 | onedu.com.tr/ingilizce-seviyeleri (2,630) | ingilizce seviyeleri; dil seviyeleri; seviyesi; ingilizce dil seviyeleri; pre intermediate ne demek | open |  |
| 8 | los angeles | city-guide | 3,547 | 69,370 | academix.com.tr/sehir-rehberi/los-angeles (3,547) | los angeles; la; abd los angeles; los angeles kaliforniya; los angeles california | open |  |
| 9 | m sc ne demek | program | 3,509 | 24,650 | icesturkey.com/msc-nedir (2,014) | m sc ne demek; msc nedir; ma ne demek; ma nedir; master of science | open |  |
| 10 | transkript | other | 3,222 | 30,900 | global-yurtdisiegitim.com/blog/transkript-nedir-transkript-nasil-alinir (1,467) | transkript; transkript nedir; transkript ne demek; transkript belgesi nedir; transkript belgesi | open |  |
| 11 | ales | domestic | 3,018 | 73,030 | global-yurtdisiegitim.com/blog/ales-nedir-ales-sinav-tarihleri (3,018) | ales; ales nedir; ales sınavı nedir; ales ne sınavı; ales ne kadar | open |  |
| 12 | freiburg | city-guide | 2,657 | 52,360 | academix.com.tr/sehir-rehberi/freiburg (2,657) | freiburg; freiburg nerede; freiburg almanya; freiburg im breisgau almanya; almanya freiburg | open |  |
| 13 | üniversite sıralamaları | domestic | 2,357 | 13,810 | global-yurtdisiegitim.com/blog/turkiye-nin-en-iyi-universiteleri-2024 (2,357) | üniversite sıralamaları; türkiye üniversite sıralaması; türkiye'nin en iyi üniversiteleri; türkiye en iyi üniversiteler siralamasi; fenerbahçe üniversitesi türkiye'de kaçıncı sırada | open |  |
| 14 | amerika eyaletleri | country-guide | 2,239 | 18,590 | elt.com.tr/workandtravel/amerika-eyaletleri (1,118) | amerika eyaletleri; abd eyaletleri; amerika kaç eyalet; amerikada kaç eyalet var; eyalet sistemi nedir | open |  |
| 15 | dünyada en çok konuşulan diller | domestic | 1,761 | 14,250 | icesturkey.com/dunyada-en-cok-konusulan-diller (952) | dünyada en çok konuşulan diller; en çok konuşulan diller; dünyada kaç dil var; diller; dil adları | open |  |
| 16 | ispanya gezilecek yerler | domestic | 1,738 | 8,430 | endlessabroad.com.tr/blog/ispanyada-gezilecek-yerler (1,738) | ispanya gezilecek yerler; ispanya nın meşhur yerleri; ispanyada nereler gezilir; ispanya da gezilecek yerler; ispanya turistik yerleri | open |  |
| 17 | kaliforniya | city-guide | 1,683 | 40,620 | global-yurtdisiegitim.com/blog/kaliforniyadaki-sehirler (1,619) | kaliforniya; kaliforniya nerede; california; amerika kaliforniya; kuzey kaliforniya | open |  |
| 18 | münih teknik üniversitesi | university-profile | 1,662 | 2,720 | elt.com.tr/almanyada-universite-egitimi/munih-teknik-universitesi (1,662) | münih teknik üniversitesi; münih üniversitesi; münih teknik üniversitesi bölümleri; münih teknik üniversitesi kabul şartları; münih teknik üniversitesi dünya sıralaması | open |  |
| 19 | new jersey | country-guide | 1,566 | 29,630 | academix.com.tr/sehir-rehberi/new-jersey (1,566) | new jersey; new jersey saat kaç; new jersey amerika birleşik devletleri; new jersey nerede; new corsi | open |  |
| 20 | pasaport yenileme | domestic | 1,552 | 15,880 | global-yurtdisiegitim.com/blog/yesil-pasaport-yenileme (1,552) | pasaport yenileme; pasaport süresi uzatma; yeşil pasaport yenileme; yeşil pasaport yenileme için gerekli belgeler; yeşil pasaport süre uzatma | open |  |
| 21 | manchester | city-guide | 1,535 | 30,590 | academix.com.tr/sehir-rehberi/manchester (1,535) | manchester; manchester city hangi ülkede; manchester şehri; manchester nerede; manchester birleşik krallık | open |  |
| 22 | londra | city-guide | 1,493 | 45,510 | academix.com.tr/sehir-rehberi/londra (1,493) | londra; londra birleşik krallık; londra hangi ülkede; londra nüfusu; ingiltere londra | open |  |
| 23 | present perfect tense | domestic | 1,386 | 27,920 | ef.com.tr/ingilizce-ogreniyorum/ingilizce-gramer/present-perfect (1,386) | present perfect tense; present perfect; perfect ne demek; perfect tense; present perfect tense nedir | open |  |
| 24 | ingilizce isimler | domestic | 1,348 | 17,520 | ef.com.tr/ingilizce-ogreniyorum/ingilizce-adlar (1,348) | ingilizce isimler; ingilizce kız isimleri; yabancı isimler; erkek ingilizce; ingiliz kadın isimleri | open |  |
| 25 | ap ne demek | exam | 1,310 | 40,090 | global-yurtdisiegitim.com/blog/ap-dersleri-nelerdir (396) | ap ne demek; ap; ap sınavı nedir; ap dersleri nedir; ap sınavı | partial | `/rehber/ib-a-level-ap-karsilastirma/` |
| 26 | ingiliz bayrağı | domestic | 1,304 | 14,390 | global-yurtdisiegitim.com/blog/birlesik-krallik-bayraklari (1,304) | ingiliz bayrağı; birleşik krallık bayrağı; britanya bayrağı; ingiltere nin bayrağı; britain bayrağı | open |  |
| 27 | simple present tense | domestic | 1,295 | 24,400 | ef.com.tr/ingilizce-ogreniyorum/ingilizce-gramer/simple-present-tense (1,295) | simple present tense; present simple; simple present; present tense; simple present tense ne demek | open |  |
| 28 | malta nerede | country-guide | 1,269 | 100,950 | ef.com.tr/malta-rehberi/malta-nerede (1,071) | malta nerede; malta; malta adası nerede; malta adası; malta ülkesi | open |  |
| 29 | galler | country-guide | 1,256 | 21,860 | global-yurtdisiegitim.com/blog/galler-hakkinda-ilginc-bilgiler (1,256) | galler; galler nüfusu; galler bayrağı; galler ulkesi; galler ülkeleri | open |  |
| 30 | sevgililer günü | domestic | 1,119 | 372,780 | ef.com.tr/blog/language/sevgililer-gunu (1,119) | sevgililer günü; 14 şubat ne günü; sevgililer gunu ne zaman; sevgililer günü tarihçesi; sevgililer gunu nereden cikti | open |  |
| 31 | ingilizce test çöz | domestic | 1,039 | 11,850 | atlasedu.com/statik/dil-testi (1,039) | ingilizce test çöz; ingilizce test; ingilizce sorular; ingilizce sorular test; ingilizce soruları | open |  |
| 32 | ba hangi bölüm | program | 1,033 | 14,060 | global-yurtdisiegitim.com/blog/bachelor-of-science-ve-bachelor-of-arts-nedir (1,033) | ba hangi bölüm; bsc; bachelor ne demek; bachelor; b sc ne demek | open |  |
| 33 | aachen teknik üniversitesi | university-profile | 983 | 10,020 | elt.com.tr/almanyada-universite-egitimi/aachen-teknik-universitesi (983) | aachen teknik üniversitesi; aachen; almanya aachen üniversitesi; aachen university; rwth aachen üniversitesi | open |  |
| 34 | bristol | city-guide | 942 | 9,560 | academix.com.tr/sehir-rehberi/bristol (475) | bristol; bristol nerede; bristol birleşik krallık; bristol ne demek; ingiltere bristol | open |  |
| 35 | heidelberg | city-guide | 925 | 18,920 | academix.com.tr/sehir-rehberi/heidelberg (925) | heidelberg; heidelberg nüfus; heidelberg nerede | open |  |
| 36 | riga teknik üniversitesi | university-profile | 919 | 2,410 | elt.com.tr/letonyada-universite/riga-teknik-universitesi (919) | riga teknik üniversitesi; letonya riga üniversitesi; letonya riga teknik üniversitesi; rtu; riga technical university | open |  |
| 37 | gpa nedir | other | 907 | 8,360 | global-yurtdisiegitim.com/blog/gpa-nedir-gpa-hesaplama (367) | gpa nedir; gpa; gpa hesaplama; cumulative gpa nedir; cgpa nedir | open |  |
| 38 | ingilizce filmler | domestic | 901 | 3,500 | global-yurtdisiegitim.com/blog/ingilizcenizi-gelistirecek-en-iyi-10-film (870) | ingilizce filmler; film ingilizce; ingilizce film izlemek; ingilizce geliştirmek için filmler; izlenmesi gereken ingilizce filmler | open |  |
| 39 | çap ne demek | program | 867 | 13,560 | icesturkey.com/cift-anadal-cap-nedir-nasil-yapilir (867) | çap ne demek; çap nasıl yapılır; çap; çift anadal nedir; çap yapmak ne demek | open |  |
| 40 | master ne demek | program | 854 | 10,270 | global-yurtdisiegitim.com/blog/master-ne-demek (500) | master ne demek; master yapmak ne demek; master yapmak; master nedir; master yüksek lisans mı | open |  |
| 41 | liverpool hangi ülkede | city-guide | 853 | 16,200 | academix.com.tr/sehir-rehberi/liverpool (853) | liverpool hangi ülkede; liverpool şehri; liverpool hangi ülkenin takımı; liverpool nerenin takımı; liverpool ingiltere | open |  |
| 42 | get | domestic | 839 | 17,220 | ef.com.tr/ingilizce-ogreniyorum/ingilizce-gramer/get-fiili (839) | get; get ne demek; to get; get to ne demek; get ingilizce ne demek | open |  |
| 43 | ingilizce deyimler | domestic | 827 | 2,310 | ef.com.tr/ingilizce-ogreniyorum/ingilizce-deyimler (634) | ingilizce deyimler; ingilizce deyimler ve anlamları; deyim ingilizce; deyimin ingilizcesi; en çok kullanılan ingilizce deyimler ve anlamları pdf | open |  |
| 44 | isviçre avrupa birliğinde mi | country-guide | 821 | 5,230 | global-yurtdisiegitim.com/blog/ab-uyesi-olmayan-ulkeler (821) | isviçre avrupa birliğinde mi; gürcistan ab üyesi mi; isviçre ab üyesi mi; rusya avrupa ülkesi mi; irlanda avrupa birliğinde mi | open |  |
| 45 | dünya üniversite sıralaması | university-list | 792 | 9,830 | global-yurtdisiegitim.com/blog/times-higher-2024-dunya-universite-siralamasi (437) | dünya üniversite sıralaması; dünyanın en iyi üniversiteleri; dünya sıralamasında ilk 400 üniversite; dünyada ilk 400 üniversite; dünya sıralaması üniversiteler | open |  |
| 46 | dünyanın en iyi üniversiteleri | university-list | 782 | 11,500 | global-yurtdisiegitim.com/blog/dunyanin-en-iyi-10-universitesi (656) | dünyanın en iyi üniversiteleri; dünyanın en iyi 5 üniversitesi; dünyanın en iyi üniversitesi; dünyanın en iyi üniversiteleri sıralaması; dünya üniversiteleri | open |  |
| 47 | italya şehirleri | country-guide | 761 | 9,780 | global-yurtdisiegitim.com/blog/italyanin-en-guzel-sehirleri (670) | italya şehirleri; italya nın en güzel şehri; italya nın şehirleri; italya da kaç şehir var; italya illeri | open |  |
| 48 | budapeşte uluslararası işletme okulu | university-profile | 743 | 1,030 | elt.com.tr/macaristanda-universite-egitim/ibs-international-business-school (731) | budapeşte uluslararası işletme okulu; ibs macaristan; ibs budapest; ibs hungary; international business school budapest | open |  |
| 49 | vize | visa | 738 | 208,710 | icesturkey.com/vize-nedir-vize-cesitleri-nelerdir (738) | vize; vize nedir; c tipi vize nedir; vize çeşitleri; vize türleri | open |  |
| 50 | san diego | city-guide | 727 | 12,030 | ef.com.tr/blog/language/san-diegoya-tasinmadan-once-bilmeniz-gereken-seyler (400) | san diego; san diego saat kaç; san diego ne demek; san diego da saat kaç; san diego nerede | open |  |
| 51 | yurt dışı yaz okulları | other | 726 | 4,830 | ef.com.tr/pg/yaz-okullari/ingilizce (310) | yurt dışı yaz okulları; yaz ingilizce; ingilizce yaz okulu; ingilizce yaz; yurtdışında yaz okulu fiyatları | partial | `/yaz-okulu/` |
| 52 | all | domestic | 679 | 27,690 | ef.com.tr/ingilizce-ogreniyorum/ingilizce-gramer/allun-ulestirme-sifati-olarak-kullanimi (679) | all; philips all-in-one tıraş makinesi | open |  |
| 53 | harvard üniversitesi | university-profile | 679 | 28,330 | onedu.com.tr/harvard-university (679) | harvard üniversitesi; harvard; harvard üniversitesi bölümleri; harvard bölümleri; harvard üniversitesi nerede | open |  |
| 54 | dresden | city-guide | 675 | 14,800 | academix.com.tr/sehir-rehberi/dresden (675) | dresden; dresden almanya; dresden nerede; dresden nüfus; dresden ne demek | open |  |
| 55 | barcelona şehri | country-guide | 669 | 14,580 | academix.com.tr/sehir-rehberi/barcelona (669) | barcelona şehri; barcelona ispanya; ispanya barcelona; barcelona ülke; barcelona hangi ülkede | open |  |
| 56 | toronto nerede | city-guide | 658 | 34,200 | onedu.com.tr/toronto (365) | toronto nerede; toronto; toronto ontario kanada; kanada toronto saat kaç; kanada toronto | open |  |
| 57 | polonya hangi dili konuşuyor | country-guide | 624 | 12,950 | endlessabroad.com.tr/blog/polonyada-konusulan-dil-nedir (624) | polonya hangi dili konuşuyor; polonya hangi dil; polonya dili nedir; polonya dili; polonyada hangi dil | open |  |
| 58 | duisburg essen üniversitesi | university-profile | 623 | 3,370 | elt.com.tr/almanyada-universite-egitimi/duisburg-essen-universitesi (623) | duisburg essen üniversitesi; essen üniversitesi; duisburg essen; university of duisburg essen; almanya essen üniversitesi | open |  |
| 59 | houston | city-guide | 616 | 13,460 | academix.com.tr/sehir-rehberi/houston (616) | houston; houston gezilecek yerler; houston nerede; houston teksas amerika birleşik devletleri; hüstın | open |  |
| 60 | isveç asgari ücret | fresh | 604 | 31,560 | icesturkey.com/ulkelere-gore-asgari-ucret (604) | isveç asgari ücret; polonya asgari ücret; macaristan asgari ücret; italya da asgari ücret ne kadar; italya asgari ücret | open |  |
| 61 | kanada şehirleri | country-guide | 600 | 16,780 | global-yurtdisiegitim.com/blog/kanada-sehirleri (324) | kanada şehirleri; kanada başkenti; kanada nın başkenti; kanadanin sehirleri; canada şehirler | open |  |
| 62 | belçika asgari ücret | fresh | 592 | 8,890 | endlessabroad.com.tr/blog/belcika-asgari-ucret (592) | belçika asgari ücret; belçika'da asgari ücret; belçika da asgari ücret ne kadar; belçika asgari ücret ne kadar; brüksel asgari ücret | open |  |
| 63 | vancouver saat | city-guide | 590 | 39,280 | academix.com.tr/sehir-rehberi/vancouver (590) | vancouver saat; kanada vancouver saat; vancouver türkiye saat farkı; vancouver; vancouver saat kaç | open |  |
| 64 | michigan üniversitesi | university-profile | 576 | 720 | onedu.com.tr/university-of-michigan-ann-arbor (576) | michigan üniversitesi | open |  |
| 65 | til | exam | 574 | 5,510 | academix.com.tr/sinav-hazirlik-kurslari/til (270) | til; til sınavı | open |  |
| 66 | isviçre asgari ücret | fresh | 571 | 25,290 | endlessabroad.com.tr/blog/isvicre-asgari-ucret (571) | isviçre asgari ücret; isviçre'de asgari ücret; isviçre de asgari ücret ne kadar; kuveyt asgari ücret | open |  |
| 67 | amerika şehirleri | country-guide | 559 | 7,200 | endlessabroad.com.tr/amerikanin-populer-sehirleri (282) | amerika şehirleri; amerikanin en guzel sehri; amerika nın; amerika eyaletleri ve şehirleri; amerika nın şehirleri | open |  |
| 68 | sicilya | country-guide | 551 | 23,050 | global-yurtdisiegitim.com/blog/sicilya-sehir-rehberi (551) | sicilya; sicilya nerede; sicilya italya; sicilya dili | open |  |
| 69 | yurt dışına nasıl gidilir | other | 528 | 6,040 | icesturkey.com/yurtdisina-nasil-gidilir (357) | yurt dışına nasıl gidilir; yurt dışına nasıl gidebilirim; yurt dışına gitme yolları; yurtdışı nasıl; param yok yurtdışına nasıl giderim | open |  |
| 70 | dünyanın en uzun kelimesi | domestic | 523 | 22,000 | endlessabroad.com.tr/blog/dunyanin-en-uzun-kelimesi (523) | dünyanın en uzun kelimesi; en uzun türkçe kelime; türkçenin en uzun kelimesi; dünyadaki en uzun kelime; dünyanın en uzun yazısı | open |  |
| 71 | giessen üniversitesi | university-profile | 522 | 860 | elt.com.tr/almanyada-universite-egitimi/giessen-universitesi (522) | giessen üniversitesi; justus liebig üniversitesi; justus liebig university giessen | open |  |
| 72 | gezmek ile ilgili sözler | other | 509 | 4,220 | ef.com.tr/blog/language/seyahat-ile-ilgili-sozler (509) | gezmek ile ilgili sözler; yol ile ilgili sözler; yol sözleri; gezmek sözleri; gezme sözleri | open |  |
| 73 | yeşil pasaportla gidilen ülkeler | domestic | 500 | 5,410 | global-yurtdisiegitim.com/blog/yesil-pasaport-ile-vizesiz-ulkeler (500) | yeşil pasaportla gidilen ülkeler; yeşil pasaport ile vizesiz gidilecek ülkeler; yeşil pasaport ile hangi ülkelere gidilir; yeşil pasaportla nerelere gidilir; yeşil pasaport ile vizesiz gidilen ülkeler | open |  |
| 74 | stuttgart üniversitesi | university-profile | 491 | 2,390 | elt.com.tr/almanyada-universite-egitimi/stuttgart-universitesi (491) | stuttgart üniversitesi; stuttgart uni; stuttgart university; universität stuttgart ranking; stü hangi üniversite | open |  |
| 75 | simple past tense | domestic | 485 | 19,800 | ef.com.tr/ingilizce-ogreniyorum/ingilizce-gramer/simple-past-tense (485) | simple past tense; past; simple past; past simple; past simple tense | open |  |
| 76 | san francisco saat | city-guide | 480 | 34,070 | academix.com.tr/sehir-rehberi/san-francisco (480) | san francisco saat; san francisco; san francisco kaliforniya amerika birleşik devletleri; san francisco saat farkı; san francisco hangi ülkede | open |  |
| 77 | montreal | city-guide | 478 | 14,380 | academix.com.tr/sehir-rehberi/montreal (478) | montreal; montreal nerede; montreal kanada; montreal saat kaç; kanada montreal | open |  |
| 78 | mavi diploma veren üniversiteler | university-list | 463 | 16,470 | icesturkey.com/mavi-diploma-nedir (411) | mavi diploma veren üniversiteler; mavi diploma nedir; mavi diploma nasıl alınır; mavi diploma hangi ülkelerde geçerli; türkiye de mavi diploma veren üniversiteler | open |  |
| 79 | ingilizce zamirler | domestic | 460 | 5,200 | ef.com.tr/ingilizce-ogreniyorum/ingilizce-gramer/zamirler (460) | ingilizce zamirler; pronouns ne demek; his erkek mi; she he; ingilizce her ne demek | open |  |
| 80 | sydney | city-guide | 444 | 14,800 | atlasedu.com/sehir-rehberi/dunya--nin-en-guzelsehirlerinden--sydney (444) | sydney | open |  |
| 81 | almanya eyaletleri | country-guide | 443 | 17,490 | icesturkey.com/almanya-eyaletleri-ve-one-cikan-ozellikleri (443) | almanya eyaletleri; almanya da kaç şehir var; almanya bölgeleri; almanya şehirleri; almanya hakkında bilgiler | open |  |
| 82 | sukran gunu ne zaman | domestic | 435 | 10,300 | ef.com.tr/blog/language/yeni-baslayanlar-icin-sukran-gunu (264) | sukran gunu ne zaman; sukran gunu nedir; şükran günü; şükran günü hangi gün; amerika şükran günü | open |  |
| 83 | kanada | country-guide | 434 | 75,340 | academix.com.tr/danisman-yorumlari/kanadada-yasam-hakkinda-bilgiler (434) | kanada; kanada nasıl bir yer; kanada nasıl bir ülke; kanada da yaşam; kanada da | open |  |
| 84 | darmstadt teknik üniversitesi | university-profile | 427 | 910 | elt.com.tr/almanyada-universite-egitimi/darmstadt-teknik-universitesi (427) | darmstadt teknik üniversitesi; darmstadt üniversitesi; darmstadt almanya | open |  |
| 85 | ingilizce günlük konuşma | domestic | 416 | 2,560 | global-yurtdisiegitim.com/blog/ingilizce-gunluk-konusma-kaliplari (416) | ingilizce günlük konuşma; günlük konuşma ingilizce; günlük ingilizce konuşma kaliplari ve okunuşlari; ingilizce günlük; ingilizce kalıp cümleler | open |  |
| 86 | frankfurt am main | city-guide | 415 | 10,560 | academix.com.tr/sehir-rehberi/frankfurt (415) | frankfurt am main; frankfurt almanya; frankfurt saat; frankfurt nüfus; almanya frankfurt | open |  |
| 87 | en kolay vize veren ülkeler | visa | 394 | 7,100 | global-yurtdisiegitim.com/blog/en-kolay-vize-veren-ulkeler (394) | en kolay vize veren ülkeler; en kolay schengen vizesi veren ülke; kolay vize veren ülkeler; en kolay vize veren avrupa ülkeleri; kapıda vize veren ülkeler | open |  |
| 88 | meslekler | other | 385 | 30,390 | global-yurtdisiegitim.com/blog/dunyanin-en-populer-meslekleri (385) | meslekler; en iyi meslekler; popüler meslekler; meslek önerileri; tüm meslekler | open |  |
| 89 | cadiz | country-guide | 381 | 10,800 | academix.com.tr/sehir-rehberi/cadiz (381) | cadiz; cadiz ispanya; ispanya cadiz; cadiz nerede; cadiz gezilecek yerler | open |  |
| 90 | udsp sınavı | exam | 369 | 9,680 | endlessabroad.com.tr/blog/meb-udsp-yabanci-dil-yeterlilik-sinavi-ogretmenlerin-bilmesi-gereken-her-sey (350) | udsp sınavı; udsp sınavı nedir; udsp yabancı dil yeterlilik sınavı; udsp sınavı kaç dakika; udsp başvuru | open |  |
| 91 | ingiltere şehirleri | country-guide | 369 | 4,890 | global-yurtdisiegitim.com/blog/ingiltere-sehirleri (243) | ingiltere şehirleri; ingiltere nin şehirleri; ingilteredeki sehirler; ingiltere ilçeleri; ingiltere şehir nüfusları | open |  |
| 92 | niyet mektubu nedir | other | 369 | 3,500 | global-yurtdisiegitim.com/blog/niyet-mektubu-niyet-mektubu-ornegi (310) | niyet mektubu nedir; niyet mektubu; niyet mektubu nasıl yazılır; motivasyon mektubu örneği; iyi niyet mektubu | open |  |
| 93 | ottawa | city-guide | 363 | 20,220 | academix.com.tr/sehir-rehberi/ottawa (293) | ottawa; kanada başkenti; kanada nın başkenti; ottawa nerede; ottawa nerenin başkentidir | open |  |
| 94 | almanya berlin | country-guide | 362 | 56,180 | academix.com.tr/sehir-rehberi/berlin (362) | almanya berlin; berlin; berlin nüfusu; almanya nın başkenti; berlin hangi ülkede | open |  |
| 95 | gri pasaport nedir | domestic | 359 | 23,400 | global-yurtdisiegitim.com/blog/gri-pasaport-nedir (359) | gri pasaport nedir; gri pasaport; gri pasaport nasıl alınır; gri pasaport süresi; gri pasaport şartları | open |  |
| 96 | cape town | city-guide | 343 | 39,940 | academix.com.tr/sehir-rehberi/cape-town (323) | cape town; captown; cape town nerede; cape town saat kaç; cape town nüfus | open |  |
| 97 | londra havaalanı | city-guide | 333 | 4,430 | global-yurtdisiegitim.com/blog/londra-havaalanlari-ve-ulasim-rehberi (333) | londra havaalanı; londra havalimanları; london city havaalanı; londra havalimanı; londra hangi havaalanı tercih edilmeli | open |  |
| 98 | pte academic sınavı | exam | 332 | 2,620 | academix.com.tr/yurtdisi-egitim-haberleri/pte-academic-nedir-2026-sinav-tarihleri-ve-ucretleri (213) | pte academic sınavı; pte academic sınav ücreti; pte sınavı nedir; pte nedir; pte sınav ücreti | open |  |
| 99 | wuppertal üniversitesi | university-profile | 332 | 700 | elt.com.tr/almanyada-universite-egitimi/wuppertal-bergische-universitesi (332) | wuppertal üniversitesi; wuppertal üniversitesi bölümleri; wuppertal üniversitesi yüksek lisans bölümleri; university of wuppertal; wuppertal university | open |  |
| 100 | oxford nerede | city-guide | 325 | 3,410 | academix.com.tr/sehir-rehberi/oxford (152) | oxford nerede; oxford ne zaman kuruldu; oxford üniversitesi ne zaman kuruldu; oxford hangi ülkede; oxford üniversitesi bölümleri | open |  |
| 101 | ülkeler ingilizce | domestic | 325 | 4,140 | ef.com.tr/ingilizce-ogreniyorum/ingilizce-gramer/milliyetler (325) | ülkeler ingilizce; ingilizce milliyetler; ingilizce ülke ve milliyetler; nationalities türkçesi; ülkeler ve milletleri ingilizce | open |  |
| 102 | seul ulusal üniversitesi | university-profile | 324 | 1,490 | elt.com.tr/guney-kore-universiteleri/seoul-national-university (324) | seul ulusal üniversitesi; snu hangi üniversite; seul üniversitesi; seoul national university bölümleri ve puanları | open |  |
| 103 | pasaport kaç tl | fresh | 324 | 23,890 | icesturkey.com/pasaport-harclari-ve-yenileme-ucreti (261) | pasaport kaç tl; bordo pasaport ücreti; pasaport 10 yıllık; pasaport öğrenci ücreti; bordo pasaport harçları | partial | `/rehber/pasaport-ucretleri/` |
| 104 | para birimi | other | 318 | 53,470 | icesturkey.com/ulkeler-ve-para-birimleri (318) | para birimi; para birimleri sıralaması; en pahalı para birimi; para siralamasi; türk para birimi siralamasi | open |  |
| 105 | dünyada en çok konuşulan dil | domestic | 309 | 3,090 | global-yurtdisiegitim.com/blog/dunyada-en-cok-konusulan-5-dil (309) | dünyada en çok konuşulan dil; dünyada en çok konuşulan dil hangisidir; dünyada en çok kullanılan dil; en yaygın diller; dünyada en çok konuşulan 10 dil | open |  |
| 106 | ingilizce karşılaştırma cümleleri | domestic | 305 | 5,340 | ef.com.tr/ingilizce-ogreniyorum/ingilizce-gramer/karsilastirma-ve-ustunluk-bildirme (305) | ingilizce karşılaştırma cümleleri; good superlative hali; good comparative hali; karşılaştırma ingilizce; comparative ne demek | open |  |
| 107 | keltler | other | 305 | 5,840 | global-yurtdisiegitim.com/blog/keltler-kimdir (305) | keltler; keltler kimdir; kelt; kelt ne demek; kelt nedir | open |  |
| 108 | ispanya nedir | country-guide | 304 | 5,710 | global-yurtdisiegitim.com/blog/15-maddede-ispanya-kulturu (304) | ispanya nedir; ispanya hakkında bilgi; ispanyol kültürü; ispanya gelenekleri; ispanya nın önemli özellikleri | open |  |
| 109 | mit nedir | university-profile | 304 | 14,780 | onedu.com.tr/massachusetts-institute-of-technology (304) | mit nedir; mit üniversitesi; mit açılımı; massachusetts teknoloji enstitüsü; mıt university | open |  |
| 110 | irlanda bayrağı | domestic | 295 | 7,100 | global-yurtdisiegitim.com/blog/irlanda-bayragi (295) | irlanda bayrağı; irlanda bayrak; irlanda nın bayrağı; kuzey irlanda bayrağı | open |  |
| 111 | polyglot nedir | other | 292 | 6,560 | global-yurtdisiegitim.com/blog/polyglot-nedir (287) | polyglot nedir; polyglot; polyglot ne demek; çok dil bilenlere ne denir; polyglott nedir | open |  |
| 112 | present continuous | domestic | 287 | 15,700 | ef.com.tr/ingilizce-ogreniyorum/ingilizce-gramer/present-continuous (287) | present continuous; continuous; present continuous tense; present continuous tense ne demek; continuous ne demek | open |  |
| 113 | chester | country-guide | 282 | 5,680 | academix.com.tr/sehir-rehberi/chester (282) | chester; chester ingiltere; chester şehri; chester naneli | open |  |
| 114 | york | country-guide | 278 | 9,460 | academix.com.tr/sehir-rehberi/york-sehri (278) | york; york şehri; york ne demek; york birleşik krallık; york ingiltere | open |  |
| 115 | özgürlük heykeli | domestic | 277 | 21,180 | ef.com.tr/blog/language/ozgurluk-heykeli-hakkinda-inanilmaz-gercekler (277) | özgürlük heykeli; özgürlük anıtı; özgürlük heykeli resmi; özgürlük heykeli ne zaman yapıldı; özgürlük heykel | open |  |
| 116 | salamanca | country-guide | 275 | 3,240 | global-yurtdisiegitim.com/blog/salamanca-sehir-rehberi (153) | salamanca; ispanya salamanca; salamanca ispanya | open |  |
| 117 | at 11 | other | 273 | 2,010 | elt.com.tr/almanyada-universite-egitimi/at-11-belgesi (273) | at 11; at 11 belgesi nasıl alınır; at 11 için gerekli belgeler; at 11 belgesi nedir; at11 nasıl alınır | open |  |
| 118 | irlanda başkenti | country-guide | 270 | 6,370 | academix.com.tr/sehir-rehberi/dublin (270) | irlanda başkenti; dublin saat; irlanda nın başkenti; dublin nüfusu; dublin saat kaç | open |  |
| 119 | bonn | city-guide | 269 | 7,240 | academix.com.tr/sehir-rehberi/bonn (269) | bonn; bonn almanya; almanya bonn; almanya born; cologne bonn neresi | open |  |
| 120 | past continuous tense | domestic | 261 | 9,290 | ef.com.tr/ingilizce-ogreniyorum/ingilizce-gramer/past-continuous-tense (261) | past continuous tense; past continuous tense nedir; continuous ne demek; past continuous tense konu anlatımı; past continuous | open |  |
| 121 | mannheim üniversitesi | university-profile | 259 | 350 | elt.com.tr/almanyada-universite-egitimi/mannheim-universitesi (259) | mannheim üniversitesi; mannheim üniversitesi kabul şartları | open |  |
| 122 | danimarka asgari ücret | fresh | 259 | 5,010 | endlessabroad.com.tr/blog/danimarka-asgari-ucret (259) | danimarka asgari ücret; danimarkada asgari ücret; danimarka da asgari ücret ne kadar; danimarka asgari ücret kaç euro; danimarka asgari ücret ne kadar | open |  |
| 123 | vrije university | university-profile | 258 | 850 | academix.com.tr/yurtdisinda-universite/vrije-universiteit-amsterdam (258) | vrije university; vrije university of amsterdam; amsterdam vrije üniversitesi | open |  |
| 124 | etmek | other | 258 | 9,610 | ef.com.tr/blog/language/seyahat-etmek-neden-onemlidir (258) | etmek; seyahat ne demek; seyahat anlamı | open |  |
| 125 | essay nedir | other | 257 | 4,900 | global-yurtdisiegitim.com/blog/essay-nedir-nasil-yazilir (160) | essay nedir; essay ne demek; comparing ne demek; essay türleri; essay sınav | open |  |
| 126 | yasaklar neler | fresh | 252 | 20,550 | icesturkey.com/ulkeler-ve-garip-yasaklari (252) | yasaklar neler; gelen yasaklar; ülkelerin yasakları; güncel yasaklar; yasak kuralları | open |  |
| 127 | ingiltere ingilizcesi | country-guide | 246 | 5,860 | global-yurtdisiegitim.com/blog/ingiliz-ingilizcesi-ve-amerikan-ingilizcesi-arasindaki-farklar (246) | ingiltere ingilizcesi; amerika ingilizcesi; amerika nın ingilizcesi; amerikan ingilizcesi; abd ingilizcesi | partial | `/dil-okullari/amerika/` |
| 128 | obuda university | university-profile | 238 | 430 | elt.com.tr/macaristanda-universite-egitim/obuda-universitesi (238) | obuda university | open |  |
| 129 | every | domestic | 237 | 10,040 | ef.com.tr/ingilizce-ogreniyorum/ingilizce-gramer/each-ve-everynin-kullanimi (237) | every; each; each ne demek; her ingilizce ne demek; every kullanımı | open |  |
| 130 | brisbane | city-guide | 236 | 4,160 | academix.com.tr/sehir-rehberi/brisbane (122) | brisbane; avustralya brisbane; brisbane nerede; brisbane queensland avustralya; brisbane avustralya | open |  |
| 131 | kanada vizesi nasıl alınır | visa | 234 | 6,160 | academix.com.tr/yurtdisi-vize/kanada-vizesi (234) | kanada vizesi nasıl alınır; kanada vize başvurusu; kanada vizesi; kanada vize başvurusu nasıl yapılır; kanada vize istiyor mu | open |  |
| 132 | almanca kaç ülkede konuşuluyor | other | 230 | 2,750 | global-yurtdisiegitim.com/blog/almanca-konusulan-ulkeler (230) | almanca kaç ülkede konuşuluyor; almanca konuşan ülkeler; resmi dili almanca olan ülkeler; almancanın resmi dil olduğu ülkeler; almanca resmi dili olan ülkeler | open |  |
| 133 | boston nerede | city-guide | 227 | 4,970 | academix.com.tr/sehir-rehberi/boston (227) | boston nerede; boston amerika; boston ne demek; boston abd; boston hangi eyalette | open |  |
| 134 | cv ne demek | other | 226 | 13,220 | global-yurtdisiegitim.com/blog/cv-hazirlama-cv-nedir (144) | cv ne demek; cv nedir; curriculum vitae; cv açılımı; cv türkçe karşılığı | open |  |
| 135 | ever | domestic | 225 | 7,430 | ef.com.tr/ingilizce-ogreniyorum/ingilizce-gramer/present-perfect-ever-never-already-yet (225) | ever; ever ne demek; yet; ever ne demek ingilizce; ever never farkı | open |  |
| 136 | los angeles film okulu | program | 217 | 340 | academix.com.tr/yurtdisinda-universite/the-los-angeles-film-school (209) | los angeles film okulu; amerika da sinema okumak; los angeles film | open |  |
| 137 | newcastle | city-guide | 217 | 91,460 | academix.com.tr/sehir-rehberi/newcastle (217) | newcastle; newcastle nerede; newcastle şehir; newcastle şehri; newcastle upon tyne birleşik krallık | open |  |
| 138 | unless | domestic | 212 | 9,220 | ef.com.tr/ingilizce-ogreniyorum/ingilizce-gramer/unless-nasil-kullanilir (212) | unless; unless ne demek; unless kullanımı; kullanılır; kömür nerede kullanılır | open |  |
| 139 | greenwich üniversitesi | university-profile | 212 | 370 | elt.com.tr/ingilterede-universite/greenwich-universitesi (211) | greenwich üniversitesi; ingiltere greenwich | open |  |
| 140 | liverpool üniversitesi | university-profile | 211 | 260 | elt.com.tr/ingilterede-universite/liverpool-universitesi (208) | liverpool üniversitesi | open |  |
| 141 | bochum üniversitesi | university-profile | 211 | 5,500 | elt.com.tr/almanyada-universite-egitimi/bochum-universitesi (211) | bochum üniversitesi; bochum university; ruhr; bochum stuttgart; ruhr university bochum | open |  |
| 142 | pasaport yenileme için gerekli evraklar | domestic | 208 | 17,450 | global-yurtdisiegitim.com/blog/yesil-pasaport-yenileme-icin-gerekli-evraklar (208) | pasaport yenileme için gerekli evraklar; pasaport yenileme evrakları; pasaport yenileme için gerekli belgeler; yeşil pasaport için gerekli evraklar; yeşil pasaport için gerekli belgeler | open |  |
| 143 | almanya kültürü | country-guide | 201 | 1,560 | global-yurtdisiegitim.com/blog/alman-kulturu-hakkinda-her-sey (201) | almanya kültürü; alman kültürü; almanya nın kültürleri; almanya gelenek ve görenekleri; almanya nın kültürü kısaca | open |  |
| 144 | ingiltere yesil pasaporta vize istiyor mu | domestic | 201 | 3,500 | global-yurtdisiegitim.com/blog/ingiltere-yesil-pasaport (201) | ingiltere yesil pasaporta vize istiyor mu; yeşil pasaport ingiltere; yeşil pasaporta ingiltere vize istiyor mu; ingiltere yeşil pasaport; ingiltere yeşil pasaport kabul ediyor mu | open |  |
| 145 | ingilizce nasıl öğrenilir | domestic | 200 | 18,170 | ef.com.tr/ingilizce-ogrenme (200) | ingilizce nasıl öğrenilir; ingilizce öğreniyorum; ingilizce öğrenmek istiyorum; ingilizce eğitim; ingilizce öğrenme | open |  |
| 146 | ingilizce çoğul kelimeler listesi | domestic | 198 | 4,120 | ef.com.tr/ingilizce-ogreniyorum/ingilizce-gramer/tekil-ve-cogul-isimler (198) | ingilizce çoğul kelimeler listesi; çoğul isimler nelerdir; tekil; öz türkçe isimler; çoğul isim | open |  |
| 147 | ielts sınav örneği pdf | exam | 197 | 1,890 | academix.com.tr/assets/images/ielts-deneme-sinavi-ornek_636555048365503908.pdf (197) | ielts sınav örneği pdf; ielts örnek sınav; ielts çıkmış sorular pdf; ielts çıkmış sorular; ielts sınav örneği | open |  |
| 148 | azerbaycan asgari ücret | fresh | 197 | 17,240 | endlessabroad.com.tr/blog/azerbaycan-asgari-ucret (197) | azerbaycan asgari ücret; azerbaycanda doktor maaşı; azerbaycan da asgari ücret ne kadar; azerbaycan asgari ücret kaç manat; azerbaycan asgari ücret manat | open |  |
| 149 | ingiltere yönetim şekli | country-guide | 194 | 2,970 | global-yurtdisiegitim.com/blog/ingiltere-yonetim-sekli (194) | ingiltere yönetim şekli; ingiltere nin yönetim şekli; ingiltere nasıl yönetiliyor; avam kamarası nedir; ingiltere nin | open |  |
| 150 | b sc ne demek | program | 193 | 4,080 | icesturkey.com/bsc-bachelor-of-science-nedir (193) | b sc ne demek; bsc nedir; bachelor of science; bachelor of science ne demek; bsc nedir tıp | open |  |

## Limits

- Traffic is the Semrush monthly estimate per keyword; a URL's whole non-brand traffic is assigned to one topic.
- ef.com.tr, global-yurtdisiegitim.com and icesturkey.com exports hit the 10,000-row cap and are not ordered by traffic, so their traffic is a floor.
- A partial or covered state says a CG term matches, not that the page is good or ranks.
- Topic traffic can include a URL's unrelated keywords (homepages, category pages); the best-URL column shows which page carries it.
- The CG repository was being edited while this ran, so term counts may differ by a few from a later run.

