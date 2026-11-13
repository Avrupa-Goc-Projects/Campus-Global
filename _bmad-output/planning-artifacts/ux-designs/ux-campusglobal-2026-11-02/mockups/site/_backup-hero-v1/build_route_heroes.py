#!/usr/bin/env python3
"""Builds the 8 route hero mocks into mockups/site/oneri/. Run from anywhere."""
import re
from pathlib import Path

REPO = Path('/Users/sucreistaken/Desktop/Projects/avrupa/campusglobal')
ONERI = REPO / '_bmad-output/planning-artifacts/ux-designs/ux-campusglobal-2026-11-02/mockups/site/oneri'
LUCIDE = REPO / 'node_modules/lucide-static/icons'

ROUTES = [
    ('language', 'Dil okulu', 'hero-language.html', '/dil-okullari/'),
    ('university', 'Üniversite', 'hero-university.html', '/universite/'),
    ('masters', 'Yüksek lisans', 'hero-masters.html', '/yuksek-lisans/'),
    ('highschool', 'Lise', 'hero-highschool.html', '/lise/'),
    ('summer', 'Yaz okulu', 'hero-summer.html', '/yaz-okulu/'),
    ('worktravel', 'Work & Travel', 'hero-work-travel.html', '/work-and-travel/'),
    ('tools', 'Araçlar', 'hero-tools.html', '/araclar/'),
    ('guide', 'Blog', 'hero-guide.html', '/rehber/'),
]

NOTE_LEAD = 'Mock: gerçek sitede ücretsiz danışmanlık formuna gider.'
NOTE_WA = 'Mock: WhatsApp açılır.'
NOTE_STORY = 'Mock: gerçek sitede hikâye oynatıcı açılır.'
NOTE_PAGE = 'Mock: gerçek sitede bu sayfa açılır.'


def icon(name, cls=''):
    svg = (LUCIDE / f'{name}.svg').read_text()
    inner = re.search(r'<svg[^>]*>(.*)</svg>', svg, re.S).group(1).strip()
    c = ('ic ' + cls).strip()
    return (f'<svg class="{c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" '
            f'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">{inner}</svg>')


def site_header(active_file):
    src = (ONERI / 'ana-sayfa-sira.html').read_text()
    h = src[src.index('<header'):src.index('</header>') + 9]
    h = h.replace('/brand/campus-global-logo.png', 'assets/campus-global-logo.png')
    h = h.replace('href="/"', 'href="index.html"')
    for _k, _l, f, path in ROUTES:
        h = h.replace(f'href="{path}"', f'href="{f}"')
    h = h.replace(f'href="{active_file}" data-program', f'href="{active_file}" aria-current="page" data-program')
    if 'aria-current' not in h:  # tools / guide have no data-program attribute
        h = h.replace(f'href="{active_file}" data-astro', f'href="{active_file}" aria-current="page" data-astro')
    return h


def h1(kicker, pre, marked, post):
    sep = ' ' if kicker.endswith('?') else ': '
    return (f'<h1 class="rg-h1" id="hero-title"><span class="rg-kicker">{kicker}<span class="sr-only">{sep}</span></span>'
            f'{pre}<mark>{marked}</mark>{post}</h1>')


def cta():
    return (f'<div class="rg-cta"><a class="btn btn-primary btn-lg" href="#" data-mock-note="{NOTE_LEAD}">Ücretsiz danışmanlık al</a>'
            f'<a class="btn btn-soft btn-lg rg-wa" href="#" data-mock-note="{NOTE_WA}">{icon("message-circle")}WhatsApp’tan yaz</a></div>'
            f'<p class="rg-micro">İlk görüşme ücretsiz, ofiste ya da online. '
            f'<button type="button" data-mock-note="{NOTE_WA}">WhatsApp’tan yaz</button></p>'
            f'<p class="rg-trust">{icon("badge-check")}ICEF akrediteli acente, IAS #7081</p>')


def chips(items):
    return '<ul class="rg-chips">' + ''.join(f'<li class="rg-chip">{icon(i)}{t}</li>' for i, t in items) + '</ul>'


def rail(title, items):
    out = [f'<p class="rg-rail-t">{title} <small>Görseller örnektir.</small></p><div class="rg-rail">']
    for label, sub, img in items:
        out.append(f'<a class="rg-ring" href="#" data-mock-note="{NOTE_STORY}"><i><img src="assets/photos/{img}" alt="" width="60" height="60" loading="lazy"></i>{label}<small>{sub}</small></a>')
    out.append(f'<a class="rg-ring add" href="#" data-mock-note="{NOTE_LEAD}"><i>{icon("plus")}</i>Sıra sende<small>Planını başlat</small></a></div>')
    return ''.join(out)


def sample_tag():
    return f'<span class="rg-sample">{icon("camera")}örnek</span>'


# ---------------------------------------------------------------- routes
def hero_language():
    cards = [('Malta', 'mt1-card.jpg', 'Hello!', 'mt'), ('İrlanda', 'ie1.jpg', 'Howya!', 'ie'), ('İngiltere', 'gb3.jpg', 'Alright?', 'gb')]
    deck = ''
    for i, (name, img, hello, fl) in enumerate(cards):
        deck += (f'<figure class="rg-card" data-pos="{i}" data-hello="{hello}"><img src="assets/photos/{img}" alt="" width="720" height="900">'
                 f'<div class="rg-card-top"><span class="rg-flagpill"><img src="assets/flags/{fl}.svg" alt="" width="22" height="22">{name}</span>{sample_tag()}</div>'
                 f'<div class="rg-card-bot"><div><b>{name}</b><span>Dil okulu</span></div>'
                 f'<button type="button" class="rg-play" data-mock-note="{NOTE_STORY}">{icon("play")}Hikâyeyi izle</button></div></figure>')
    rings = ''
    for i, (name, img, _h, _f) in enumerate(cards):
        rings += (f'<button type="button" class="rg-ring" data-pick="{i}" aria-pressed="{"true" if i == 0 else "false"}" aria-label="{name} hikâyesini göster">'
                  f'<i><img src="assets/photos/{img}" alt="" width="60" height="60"></i>{name}<small>Dil okulu</small></button>')
    rings += (f'<a class="rg-ring" href="#" data-mock-note="{NOTE_STORY}"><i><img src="assets/photos/pa1.jpg" alt="" width="60" height="60" loading="lazy"></i>Veli gözüyle<small>Aileler</small></a>'
              f'<a class="rg-ring add" href="#" data-mock-note="{NOTE_LEAD}"><i>{icon("plus")}</i>Sıra sende<small>Planını başlat</small></a>')
    head = h1('Yurtdışı dil okulu', 'Dili ', 'konuşulduğu yerde', ' öğren.')
    art = (f'<div class="rg-deck" data-deck><span class="rg-bubble" data-bubble aria-live="polite">Hello!</span><span class="rg-bubble2"></span>{deck}</div>'
           f'<p class="rg-rail-t" style="text-align:center">Nereye gitmek istersin? <small>Bir ülkeye dokun, hikâyeyi gör. Görseller örnektir.</small></p>'
           f'<div class="rg-rail" style="justify-content:center">{rings}</div>')
    body = ('<p class="rg-lead">Genel, akademik ya da iş İngilizcesi fark etmez. Kurs, konaklama ve vize adımlarını tek dosyada birleştiriyoruz.</p>'
            '<p class="rg-label">Tek dosyada ne var?</p>'
            + chips([('book-open', 'Kurs'), ('home', 'Konaklama'), ('file-check', 'Vize adımları')]) + cta())
    peek = ['Hikâye halkaları artık ülke seçici: dokununca postcard destesi döner, konuşma balonu o ülkenin İngilizcesiyle selam verir.',
            'H1 arkasındaki beyaz kutular kalktı; yerine kelimeyi çizen işaretleyici çizgi geldi.',
            '"Tek dosyada ne var?" satırı ilk 3 saniyede ne satıldığını söylüyor: kurs, konaklama, vize.']
    return head, art, body, peek, ''


def hero_university():
    slides = [('Almanya', 'de3.jpg', 'de'), ('Hollanda', 'nl1.jpg', 'nl'), ('İngiltere', 'gb2.jpg', 'gb')]
    sl = ''.join(f'<div class="rg-slide" data-label="{n}" data-flag="assets/flags/{f}.svg"><img src="assets/photos/{img}" alt="" width="720" height="1280"></div>' for n, img, f in slides)
    art = (f'<div class="rg-arch" data-arch><div class="rg-arch-in">{sl}</div>{sample_tag().replace("rg-sample", "rg-sample rg-arch-tag")}'
           f'<div class="rg-arch-cap"><span class="rg-flagpill"><img data-arch-flag src="assets/flags/de.svg" alt="" width="22" height="22"><span data-arch-name>Almanya</span><span style="font-weight:600;color:#46606b">· Lisans</span></span></div></div>')
    steps = ''.join(f'<li><b>{icon(i)}</b>{t}</li>' for i, t in [('book-open', 'Bölüm'), ('file-text', 'Başvuru'), ('badge-check', 'Kabul'), ('shield-check', 'Vize')])
    body = ('<p class="rg-lead">Başvuru yolu, dil şartı ve bütçe her ülkede farklı. Önce gidenlerin hikâyelerine bak; bölümünü, ülkeni ve takvimini birlikte netleştirelim.</p>'
            '<p class="rg-label">Yolun 4 adımı</p>'
            f'<ol class="rg-steps">{steps}</ol>' + cta()
            + rail('Üniversiteye gidenlerin hikâyeleri', [('Almanya', 'Lisans', 'de3.jpg'), ('Hollanda', 'Lisans', 'nl1.jpg'), ('İngiltere', 'Lisans', 'gb2.jpg'), ('Veli gözüyle', 'Aileler', 'pa1.jpg')]))
    head = h1('Yurtdışında üniversite', 'Lisansı ', 'dünyanın başka bir yerinde', ' yaz.')
    peek = ['Kemer biçimli pencere ve kampüs fotoğrafları yavaşça akıyor: "üniversite = kampüs" hissi, ülke etiketi fotoğrafla değişiyor.',
            'Dört adımlık yol (bölüm, başvuru, kabul, vize) sırayla yanıp ilerliyor; ziyaretçi süreci okumadan görüyor.',
            'Zemin: nokta ızgarası (grafik kâğıdı), akademik ama soğuk değil.']
    return head, art, body, peek, ''


def hero_masters():
    art = ('<div class="rg-paper-wrap"><div class="rg-paper"><small>Motivasyon mektubu · örnek taslak</small>'
           '<span class="rg-type l1" style="--n:21">Sayın Kabul Komitesi,</span>'
           '<span class="rg-type l2" style="--n:35">Bu programı seçmemin üç nedeni var.</span>'
           '<span class="rg-type l3" style="--n:33">Birincisi, hedefimi netleştirdim.</span>'
           '<div class="rg-lines"><i></i><i></i><i></i></div>'
           '<svg class="rg-sign" viewBox="0 0 120 44" aria-hidden="true"><path d="M4 30 C14 6 22 40 30 20 S46 8 52 26 S70 38 78 18 S100 10 116 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>'
           '</div><figure class="rg-polaroid" style="margin:0"><img src="assets/photos/gb1.jpg" alt="" width="200" height="200"><span>örnek</span></figure></div>')
    ticks = ''.join(f'<li><b>{icon("check")}</b>{t}</li>' for t in ['SOP', 'Referans', 'GRE / GMAT', 'Vize'])
    body = ('<p class="rg-lead">SOP’tan referansa, GRE / GMAT’ten vizeye her adımı programına göre birlikte planlıyoruz. Önce gidenleri dinle, sonra kendi başvuru takvimini kuralım.</p>'
            '<p class="rg-label">Dosyanda birlikte hazırlayacağımız</p>'
            f'<ul class="rg-ticks">{ticks}</ul>' + cta()
            + rail('Master için gidenlerin hikâyeleri', [('İngiltere', 'Master', 'gb1.jpg'), ('ABD', 'Master', 'us2.jpg'), ('Hollanda', 'Master', 'nl3.jpg'), ('Veli gözüyle', 'Aileler', 'pa1.jpg')]))
    head = h1('Yurtdışında yüksek lisans', 'Masterına bir ', 'hikâye yazarak', ' başla.')
    peek = ['H1 "hikâye yazarak" diyor, hero da bunu yapıyor: mektup kendi kendine yazılıyor, imza çiziliyor.',
            'Kırmızı kalem tonu ve krem defter zemini: ciddi, kişisel, "başvuru dosyası" duygusu.',
            'SOP, referans, GRE / GMAT, vize listesi sırayla işaretleniyor.']
    return head, art, body, peek, ''


def hero_highschool():
    steps = ''.join(f'<div class="rg-step"><b>{n}</b><span>sınıf</span></div>' for n in (9, 10, 11, 12))
    art = (f'<div class="rg-stairs">{steps}<span class="rg-flag">{icon("graduation-cap")}Üniversite</span>'
           '<img class="rg-climber" data-climber src="assets/photos/us2.jpg" alt="" width="54" height="54"></div>')
    sw = ('<div class="rg-switch2" role="group" aria-label="Kimin için?">'
          '<button type="button" data-who="student" data-photo="assets/photos/us2.jpg" aria-pressed="true">Öğrenciyim</button>'
          '<button type="button" data-who="parent" data-photo="assets/photos/pa2.jpg" aria-pressed="false">Veliyim</button></div>')
    panels = ('<div class="rg-for" data-for="student"><p class="rg-lead">IB, A-Level, AP ya da yatılı okul: hangisi sana uyuyor? Ülkeyi ve hazırlığını birlikte planlayalım.</p></div>'
              '<div class="rg-for" data-for="parent" hidden><p class="rg-lead">Bu karar aile masasında alınır. Okul türünü, ülkeyi ve öğrencinin hazırlığını birlikte konuşalım; veliler için ayrı bir yol da var.</p></div>')
    body = (sw + panels + chips([('school', 'IB'), ('school', 'A-Level'), ('school', 'AP'), ('school', 'Yatılı okul')]) + cta()
            + rail('Lise için gidenlerin hikâyeleri', [('ABD', 'Lise', 'us2.jpg'), ('İngiltere', 'Lise', 'gb3.jpg'), ('Veli gözüyle', 'Aileler', 'pa2.jpg')]))
    head = h1('Yurtdışında lise', 'Üniversite yolu ', 'lisede', ' çizilir.')
    peek = ['Merdiven 9. sınıftan üniversiteye çıkıyor ve bir öğrenci tırmanıyor: başlık görsele dönüşüyor.',
            '"Öğrenciyim / Veliyim" anahtarı mesajı ve tırmanan kişiyi değiştiriyor: karar aile masasında alınıyor.',
            'Gökyüzü mavisi bu rotaya özel; diğer rotalar teal, kırmızı ya da sarı.']
    return head, art, body, peek, ''


def hero_summer():
    pols = ''.join(f'<figure class="rg-pol"><img src="assets/photos/{img}" alt="" width="360" height="390"><figcaption>{cap}</figcaption></figure>'
                   for img, cap in [('su1.jpg', 'Yeni arkadaşlar'), ('su3.jpg', 'Akşam sohbeti'), ('mt3.jpg', 'Yeni şehir')])
    art = (f'<div class="rg-pols">{pols}</div><p class="rg-season-t">Yaz dönemi <span class="rg-sample" style="margin-left:6px">{icon("camera")}görseller örnek</span></p>'
           '<div class="rg-season"><span>Haziran</span><span>Temmuz</span><span>Ağustos</span></div>')
    body = ('<p class="rg-lead">Yaz programı kısa olduğu için yanlış seçim hızlı hissedilir. Yaş grubunu, hedefi, süreyi ve konaklamayı aynı tabloda düşünelim.</p>'
            '<p class="rg-label">Birlikte netleştireceğimiz 4 şey</p>'
            + chips([('users', 'Yaş grubu'), ('target', 'Hedef'), ('calendar-range', 'Süre'), ('bed-double', 'Konaklama')]) + cta()
            + rail('Yaz okuluna gidenlerin hikâyeleri', [('Yaz okulu', 'Grup', 'su1.jpg'), ('İngiltere', 'Yaz', 'gb3.jpg'), ('Malta', 'Yaz', 'mt3.jpg'), ('Veli gözüyle', 'Aileler', 'pa1.jpg')]))
    head = h1('Yurtdışında yaz okulu', 'Bir yaz, yeni bir dil, ', 'yeni arkadaşlar', '.')
    peek = ['Dönen güneş ve sıcak krem zemin: tek sıcak renkli rota, "yaz" ilk bakışta okunuyor.',
            'Polaroidler yukarıdan düşüyor, üzerine gelince düzeliyor; arkadaşlık vaadi fotoğrafla anlatılıyor.',
            'Haziran, Temmuz, Ağustos şeridi: program kısa, takvim önemli (kesin tarih iddiası yok).']
    return head, art, body, peek, '<span class="rg-sun" aria-hidden="true"></span>'


def hero_worktravel():
    plane_path = (LUCIDE / 'plane.svg').read_text()
    plane_inner = re.search(r'<svg[^>]*>(.*)</svg>', plane_path, re.S).group(1).strip()
    arc = ('<svg class="rg-arc" viewBox="0 0 900 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'
           '<path id="rg-trail" class="trail" d="M-20 400 C 220 80 560 30 940 170"/>'
           '<g class="plane"><g transform="rotate(45) translate(-12 -12) scale(1.7)" fill="currentColor" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round">'
           f'{plane_inner}</g><animateMotion dur="9s" repeatCount="indefinite" rotate="auto"><mpath href="#rg-trail"/></animateMotion></g></svg>')
    grid = ''.join(f'<li><b>{icon("check")}</b>{t}</li>' for t in ['Sponsor', 'İş', 'Vize', 'Bütçe'])
    art = ('<div class="rg-ticket"><div class="rg-t-main"><div class="rg-t-bar"><span>WORK &amp; TRAVEL</span><span>PROGRAM KARTI</span></div>'
           f'<div class="rg-t-route"><div><small>NEREDEN</small><strong>Türkiye</strong></div>{icon("plane")}<div><small>NEREYE</small><strong>ABD</strong></div></div>'
           f'<p class="rg-t-cap">Birlikte planlanan 4 şey</p><ul class="rg-t-grid">{grid}</ul></div>'
           f'<div class="rg-t-stub"><img src="assets/photos/us1.jpg" alt="" width="200" height="360">{sample_tag()}</div>'
           '<span class="rg-stamp">TATİL DEĞİL, PROGRAM</span></div>')
    body = ('<p class="rg-lead">Sponsor, iş, vize ve bütçe birlikte planlanınca yaz gerçekten yaz olur. Önce yazı yaşayanların hikâyelerine bak, sonra hattını seçelim.</p>'
            + cta() + rail('Work & Travel’a gidenlerin hikâyeleri', [('ABD', 'Work & Travel', 'us3.jpg'), ('ABD', 'Work & Travel', 'us1.jpg'), ('Veli gözüyle', 'Aileler', 'pa1.jpg')]))
    head = h1('Work & Travel nedir?', 'Tatile benzer, ama bir ', 'programdır', '.')
    peek = ['Başlığın cevabı görselde: uçuş izi, program kartı ve sonunda "TATİL DEĞİL, PROGRAM" damgası.',
            'Sponsor, iş, vize, bütçe kutuları sırayla işaretleniyor: ziyaretçi neyin planlandığını görüyor.',
            'Kırmızı-mercan rota; diğer rotalardan renkle de ayrışıyor.']
    return head, art, body, peek, arc


def hero_tools():
    def title(fn, fallback):
        txt = (REPO / f'src/content/pages/araclar/{fn}.md').read_text()
        m = re.search(r'^cardTitle:\s*"?(.+?)"?\s*$', txt, re.M)
        return m.group(1) if m else fallback
    tools = [('calculator', title('nc-hesaplama', 'NC hesaplama'), 'Ücretsiz'),
             ('wallet', title('butce-hesaplama', 'Bütçe hesaplama'), 'Ücretsiz'),
             ('languages', title('dil-okulu-fiyat-hesaplama', 'Dil okulu fiyat hesaplama'), 'Ücretsiz'),
             ('clipboard-check', title('uygunluk-kontrolu', 'Uygunluk kontrolü'), 'Ücretsiz'),
             ('bot', title('yks-ile-almanya-tercih-robotu', 'YKS ile Almanya Tercih Robotu'), 'Kısa form')]
    tiles = ''.join(f'<li><a class="rg-tile" href="#" data-mock-note="{NOTE_PAGE}"><span class="rg-tile-ic">{icon(i)}</span><b>{t}</b><em>{tag}</em>{icon("arrow-right", "go")}</a></li>' for i, t, tag in tools)
    art = f'<ul class="rg-tiles">{tiles}</ul>'
    body = ('<p class="rg-lead">Araçlar ücretsiz. Çoğu sonucu kişisel bilgi vermeden görürsün; tercih robotunun tam listesi için kısa bir form var.</p>'
            f'<p class="rg-note">{icon("shield-check")}Çoğu araçta kişisel bilgi gerekmez</p>' + cta())
    head = h1('Yurtdışı eğitim hesaplama araçları', 'Görüşmeden önce ', 'kendin hesapla', '.')
    peek = ['Hero bir çalışma tezgâhı: mavi proje kâğıdı ızgarası, uygulama ikonu gibi araç kartları sırayla beliriyor.',
            'Kartlar doğrudan araca gidiyor; hero sayfanın kendisi bir menü oluyor, hikâye halkası yok.',
            'Araç adları içerik dosyalarından okundu (uydurma ad yok).']
    return head, art, body, peek, ''


def hero_guide():
    chapters = [('01', 'Karar', 'Neden, nereye, ne zaman?'), ('02', 'Ülke', 'Ülkeleri karşılaştır'), ('03', 'Okul', 'Okul ve program seçimi'),
                ('04', 'Başvuru', 'Evrak ve takvim'), ('05', 'Vize', 'Adım adım'), ('06', 'Varış', 'Konaklama ve ilk hafta')]
    toc = ''.join(f'<li><a href="#" data-mock-note="{NOTE_PAGE}"><span class="n">{n}</span><b>{t}</b><span class="h">{h}</span></a></li>' for n, t, h in chapters)
    art = f'<p class="rg-toc-t">İçindekiler</p><ol class="rg-toc">{toc}</ol>'
    body = ('<p class="rg-lead">Neye bakacağını, neyi soracağını ve sıradaki adımı tek sayfada gör. Her rehberde resmî kaynaklar ve güncelleme tarihi açıkça yazılı.</p>'
            + cta().replace('<p class="rg-trust">', f'<p class="rg-trust">{icon("calendar-days")}Resmî kaynak, güncelleme tarihi yazılı</p><p class="rg-trust">', 1))
    head = h1('Yurtdışında okumak rehberi', 'Karardan varışa ', 'her adım', '.')
    peek = ['Ortalanmış, editoryal düzen: tek merkezli tek rota. Sağda büyük görsel yok, içindekiler sayfası var.',
            'Altı bölüm (karar, ülke, okul, başvuru, vize, varış) büyük çizgili rakamlarla; üstüne gelince dolu rakam.',
            'Kırmızı vurgu: blog "okunacak" bir yer, gösteri yok.']
    return head, art, body, peek, ''


BUILDERS = {'language': hero_language, 'university': hero_university, 'masters': hero_masters, 'highschool': hero_highschool,
            'summer': hero_summer, 'worktravel': hero_worktravel, 'tools': hero_tools, 'guide': hero_guide}


def page(key, label, fname):
    head, art, body, peek, deco = BUILDERS[key]()
    switch = '<nav class="rg-switch" aria-label="Mock sayfaları"><b>MOCK</b>' + ''.join(
        f'<a href="{f}"{" aria-current=\"page\"" if k == key else ""}>{l}</a>' for k, l, f, _p in ROUTES) + '<a href="index.html">Hepsi</a></nav>'
    crumbs = f'<nav class="rg-crumbs" aria-label="Sayfa yolu"><a href="index.html">Ana sayfa</a><span aria-hidden="true">›</span><span>{label}</span></nav>'
    peek_html = ('<section class="rg-peek"><h2>Bu hero neden farklı?</h2><ul style="margin:0;padding-left:1.1rem;color:#46606b;line-height:1.6;max-width:44rem">'
                 + ''.join(f'<li>{p}</li>' for p in peek) + '</ul></section>')
    return f'''<!doctype html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow">
<title>{label} hero mock | Campus Global</title><meta name="theme-color" content="#ECFAF7">
<style>
@font-face{{font-family:Figtree-09bf40ded77c97bd;src:url("assets/fonts/2b18b17155d067e4.woff2") format("woff2");font-display:swap;unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD;font-weight:300 900}}
@font-face{{font-family:Figtree-09bf40ded77c97bd;src:url("assets/fonts/d3d0c9f849add937.woff2") format("woff2");font-display:swap;unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF;font-weight:300 900}}
:root{{--font-figtree:Figtree-09bf40ded77c97bd,ui-sans-serif,system-ui,sans-serif}}
</style>
<link rel="stylesheet" href="assets/StoryViewer.DhST0Nyj.css">
<link rel="stylesheet" href="hero-routes.css">
</head><body>
{site_header(fname)}
<main>
<section class="rg rg-{key}" aria-labelledby="hero-title">{deco}{crumbs}
<div class="rg-in"><div class="rg-head">{head}</div><div class="rg-art">{art}</div><div class="rg-body">{body}</div></div></section>
{peek_html}
</main>
{switch}
<script src="hero-routes.js" defer></script>
</body></html>
'''


def main():
    for key, label, fname, _p in ROUTES:
        (ONERI / fname).write_text(page(key, label, fname))
        print('wrote', fname)
    # index card
    idx = ONERI / 'index.html'
    t = idx.read_text()
    card = ('<a class="card" href="hero-language.html"><b>4 · Route hero\'ları (8 sayfa)</b><span>Dil okulu, üniversite, yüksek lisans, lise, yaz okulu, Work &amp; Travel, araçlar, blog: her rotanın kendi hero\'su.</span></a>\n')
    if 'hero-language.html' not in t:
        t = t.replace('<p style="margin-top:24px">', card + '<p style="margin-top:24px">', 1)
        idx.write_text(t)
        print('index updated')


main()
