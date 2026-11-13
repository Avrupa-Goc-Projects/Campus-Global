---
# WP-08 fixture (preview only): the detail skeleton (R 01 section 3.3) with the mock
# universite/almanya copy (gen-c/pg_uni.py page_uni_almanya). noindex + dataGaps keep it out of
# production. Extension keys (heads, hero, qid) are dropped by the parse until WP-04 adds them.
path: /fixture/detail/
template: T07
title: "Şablon kontrolü: ülke ve konu sayfası | Campus Global"
description: "Önizleme sayfası: ülke ve konu şablonunun bölüm sırasını ve bloklarını mock C Almanya üniversite sayfasının metniyle gösterir."
h1: "Almanya’da kamu üniversitesi, planlı bir yol ister."
lead: "Harç düşük görünebilir; ama toplam bütçe, Studienkolleg ihtimali, bloke hesap ve vize takvimi birlikte okunmalı. Önce gidenleri dinle, sonra kendi planını yazalım."
pill: "Üniversite · Ülke rehberi"
line: uni
country: almanya
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Şablon: hat ana sayfası", "/fixture/hub/"]
  - ["Almanya", "/fixture/detail/"]
priority: P2
phase: "1"
updatedDate: 2026-11-04
noindex: true
dataGaps: ["fixture"]
supportingTerms: ["şablon kontrolü"]
sources:
  - { name: "telc gGmbH, resmi site (şablon örneği)", url: "https://www.telc.net/", accessed: 2026-11-04 }
sections:
  heads:
    facts: { title: "Almanya’da lisans, kısaca" }
    chooser: { title: "Hangi giriş yoluna yakınsın?", lead: "Almanya’da en kritik soru, diploman ve derslerinin giriş koşullarıyla ne kadar uyduğu. Birine dokun, ne anlama geldiğini görelim." }
    topics: { title: "Almanya’ya özel olanlar", lead: "Planını belirleyen başlıklar, kısa notlarla." }
    process: { title: "Almanya için adım adım", lead: "Dört adımda ne olacağını, sorularınla birlikte anlatalım." }
    costs: { title: "Almanya bütçesi, kalem kalem", lead: "Toplam maliyet yalnızca harçtan oluşmaz. Tabloyu şu başlıklarla kuruyoruz." }
    faq: { title: "Almanya hakkında sorulanlar", lead: "En çok sorulanlar, kısa cevaplarıyla." }
    related: { title: "Almanya’yı başka açılardan da bak", lead: "Üniversite sayfalarının geri kalanı ve dil hazırlığı." }
    lead: { title: "Almanya için planını yazalım", lead: "Hedef bölümünü, not profilini, dil seviyeni ve bütçeni birlikte değerlendirip yol haritası çıkaralım." }
  hero:
    railTitle: "Almanya’ya gidenlerin hikâyeleri"
    trust:
      - { icon: calendar-days, text: "Belge hatasına az yer var, erken başlıyoruz" }
  stories: [de_lisans, nl_lisans, veli]
  facts:
    - { value: "2", label: "üniversite türü: Universität ve uygulamalı bilimler (UAS)" }
    - { value: "2", label: "giriş yolu: doğrudan lisans ya da Studienkolleg" }
    - { value: "NC", label: "kontenjanlı bölümlerde not ve ek kriterle sıralama" }
    - { value: "", label: "dönemsel güncellenir, resmi kaynaktan teyit edilir", gap: "blokaj tutarı" }
  chooser:
    qid: deyol
    question: "Başvurunu nasıl düşünüyorsun?"
    options:
      - icon: graduation-cap
        name: "Doğrudan lisans"
        hint: "Diploman ve derslerin birinci sınıfa uyabilir"
        detail: "Bazı profiller doğrudan birinci sınıfa başvurabilir. Bu; lise diploman, dersin, hedef bölümün ve not profiline göre değişir. Transkriptini birlikte inceleriz."
      - icon: route
        name: "Studienkolleg"
        hint: "Hazırlık yılı gündeme gelebilir"
        detail: "Bazı profiller için Studienkolleg hazırlık yılı gerekir. Yılın sonundaki Feststellungsprüfung ana programa geçişte belirleyici olabilir. Herkese şart değil."
      - icon: stethoscope
        name: "NC’li bölüm"
        hint: "Tıp, diş hekimliği, eczacılık gibi kontenjanlı alan"
        detail: "NC tek sabit bir puan değildir; başvuru yılı, kontenjan, aday profili ve üniversite politikasıyla şekillenir. Strateji bu yüzden erken kurulur."
  topics:
    title: "Almanya’ya özel olanlar"
    items:
      - { icon: landmark, title: "İki üniversite türü", body: "Universität daha akademik ve araştırma temelli; UAS (Fachhochschule) uygulama, staj ve sektör bağlantısı açısından daha pratik bir çizgide.", checks: ["Hedef alanına göre ayrım önem kazanır"] }
      - { icon: languages, title: "Dil planı", body: "Lisansın önemli kısmı Almanca. TestDaF, DSH, telc ya da eşdeğeri istenebilir. İngilizce lisans programları var ama sayıları sınırlı olabilir.", checks: ["“İngilizce bir program bulurum” demeden hedef bölüm listesini erken doğrula"] }
      - { icon: wallet, title: "Harç ve yaşam gideri", body: "Kamu üniversitelerinde harç birçok programda erişilebilir. Ama dönem katkı payı, kira, sağlık sigortası, ulaşım ve yemek de hesabın parçası.", checks: ["Büyük şehirlerde kira ve yaşam gideri daha yüksek olabilir", "Daha küçük üniversite şehirleri bütçe avantajı sağlayabilir"] }
      - { icon: lock, title: "Blokaj hesabı", body: "Mali ispatın önemli parçalarından biri. Tutar dönemsel güncellenebileceğinden başvuru öncesi resmi kaynaktan doğrulanır.", checks: ["Blokaj kesin kabul anlamına gelmez"] }
      - { icon: file-text, title: "Belge seti", body: "Lise diploması, ders geçmişi, not dönüşümü, dil kanıtı ve vize dosyası aynı takvimde ilerler.", checks: ["Belgelerde bilgiler birbiriyle tutarlı olmalı"] }
      - { icon: scale, title: "Burs ve çalışma beklentisi", body: "Burs ya da çalışma gelirini garanti gelir gibi yazmayız; daha temkinli bir finansal plan kurarız." }
  process:
    variant: basic
    steps:
      - label: "Profil ve diploma"
        studentQ: "Benim lisem Almanya’da doğrudan geçerli mi?"
        studentA: "Transkriptine, ders içeriğine ve hedef bölümüne bakarız. Doğrudan lisans mı, Studienkolleg mi gündemde, bunu başvurudan önce netleştiririz."
        parentQ: "Çocuğumuz için hangi giriş yolu uygun?"
        parentA: "Lise türü, dersler ve not profiline göre iki senaryoyu yazılı karşılaştırırız. Kabul garantisi vermeyiz, gerçekçi bir çerçeve çizeriz."
      - label: "Dil ve sınav"
        studentQ: "Almanca bilmiyorum, olur mu?"
        studentA: "İngilizce programlar var ama sınırlı. Almanca programlar için TestDaF, DSH ya da eşdeğeri takvimde yer alır; gerekirse dil okulu ya da hazırlık süreci paralel eklenir."
        parentQ: "Dil planı başvuruyu geciktirir mi?"
        parentA: "Dil sınavı, başvuru son tarihi ve vize dosyasını aynı takvime koyarız; tekrar ihtimalini de hesaba katarız."
      - label: "Bütçe ve blokaj"
        studentQ: "Toplam bütçem ne olacak?"
        studentA: "Harç, dönem katkı payı, konaklama, sağlık sigortası, uçuş, depozito, vize masrafı ve ilk ay giderlerini ayrı kalemlerde çıkarırız. Blokaj tutarını resmi kaynaktan teyit ederiz."
        parentQ: "Blokaj hesabı nasıl işliyor, bize ne düşüyor?"
        parentA: "Mali ispat için gereken belgeleri baştan söyleriz. Blokaj kabul demek değildir; bunu açıkça anlatırız."
      - label: "Başvuru ve vize"
        studentQ: "Başvurudan sonra ne yapıyoruz?"
        studentA: "Belge kontrol listesi, üniversite ve şehir kısa listesi ve vize takvimi bir arada ilerler. Nihai kararı üniversite ve resmi kurumlar verir."
        parentQ: "Süreç boyunca bilgilendirilecek miyiz?"
        parentA: "Kritik tarihlerde hatırlatma gider, eksik evrak için uyarı alırsınız. Dosya bir koordinatörde toplanır."
  costs:
    title: "Almanya planındaki kalemler"
    rows:
      - { label: "Harç ve dönem katkı payı", note: "Eyalete ve programa göre", value: null, gap: "dönemlik tutar" }
      - { label: "Konaklama", note: "Şehre göre, büyük şehirlerde yüksek", value: null, gap: "aylık kira aralığı" }
      - { label: "Sağlık sigortası", note: "Öğrenci kapsamına göre", value: null, gap: "aylık tutar" }
      - { label: "Blokaj hesabı", note: "Dönemsel güncellenir, resmi kaynaktan teyit edilir", value: null, gap: "güncel blokaj tutarı" }
      - { label: "Vize, uçuş, depozito, ilk ay", note: "Yerleşim giderleri", value: null, gap: "tutarlar" }
    footnote: "Burs ya da çalışma gelirini bütçenin dayanağı yapmıyoruz; temkinli plan kuruyoruz."
  faqs:
    - uni/almanyada-kamu-universiteleri-ucretsiz-mi
    - uni/studienkolleg-herkese-sart-mi
    - uni/nc-puani-ne-anlama-gelir
    - uni/almanca-bilmeden-almanyada-universite-okunur-mu
    - uni/blokaj-hesabi-kesin-kabul-anlamina-gelir-mi
  related:
    - /fixture/hub/
    - /araclar/uygunluk-kontrolu/
    - /ofisler/
    - /iletisim/
---

## Şablon kontrolü: Markdown gövdesi

Bu bölüm, ülke ve konu şablonunda isteğe bağlı Markdown gövdesinin nasıl göründüğünü gösterir. Henüz yazılmamış planlı bir sayfaya verilen bağlantı, örneğin [İtalya’da tıp okumak](/universite/italya/tip/), derlemede düz metne dönüşür; yayımlanmış bir sayfaya verilen bağlantı, örneğin [Almanya üniversite sayfası](/universite/almanya/), olduğu gibi kalır.

| Başlık | Not |
|---|---|
| Tablo | Prose tablosu, mock C ölçüleriyle |
| Kaynak | Kaynaklar listesi gövdenin altında |

> Not kutusu: alıntı bloğu, bilgi notu olarak kullanılır.
