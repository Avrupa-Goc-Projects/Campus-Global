"""Rewrite ONLY href values of internal links in the approved homepage (nav, lane cards, country tiles, footer)."""
import re, sys
P = '/b-kup/'
R = {
 'Dil okulları': P+'dil-okullari/hub/', 'Üniversite': P+'universite/hub/', 'Üniversite (lisans)': P+'universite/hub/',
 'Yüksek lisans': P+'yuksek-lisans/hub/', 'Lise': P+'lise/overview/', 'Yurtdışında lise': P+'lise/overview/',
 'Yaz okulu': P+'yaz-okulu/ingiltere/', 'Work &amp; Travel': P+'work-travel/overview/',
 'Work &amp; Study': P+'work-study/overview/', 'Diploma &amp; sertifika': P+'sertifika/hub/',
 'Teach in USA': P+'work-travel/overview/', 'Sınav hazırlığı': P+'dil-okullari/ielts-kurs/',
 'Şubeler ve iletişim': P+'iletisim/',
}
COUNTRY = {  # flag/name -> route (built page where one exists, else the live route)
 'Almanya': P+'universite/almanya/', 'İngiltere': P+'dil-okullari/ingiltere/', 'Amerika': P+'yuksek-lisans/abd/',
 'Kanada': P+'sertifika/kanada/', 'İrlanda': P+'dil-okullari/irlanda/', 'Malta': P+'dil-okullari/malta/',
 'Hollanda': P+'universite/hollanda/', 'İtalya': P+'dil-okullari/italya/', 'Polonya': P+'universite/polonya/',
 'Macaristan': P+'universite/macaristan/', 'Avustralya': P+'dil-okullari/avustralya/', 'Dubai': P+'dil-okullari/dubai/',
 'Tüm ülkeler': P+'dil-okullari/hub/',
}
lines = open('index.orig.html', encoding='utf8').read().split('\n')
out = []
for i, l in enumerate(lines):
    n = i + 1
    o = l
    # header nav, dropdown, mobile menu, footer programs: href="#programlar" + label
    m = re.match(r'^(\s*(?:<li>)?<a(?: class="nav-link")? )href="#programlar">(.*?)(<small>.*)?$', l)
    if m and 'lane__link' not in l and 'btn--ghost' not in l:
        label = re.sub(r'<small>.*', '', m.group(2)); label = re.sub(r'</a>.*', '', label)
        if label in R:
            l = l.replace('href="#programlar"', 'href="%s"' % R[label], 1)
    # lane cards: the title sits in the h4 two lines above; handled below by lookbehind
    if 'class="lane__link" href="#programlar"' in l:
        j = i
        while 'lane__title' not in lines[j]: j -= 1
        t = re.search(r'lane__title">(.*?)</h4>', lines[j]).group(1)
        l = l.replace('class="lane__link" href="#programlar"', 'class="lane__link" href="%s"' % R[t], 1)
    # country tiles
    if 'class="dest bevel" href="#ulkeler"' in l:
        name = re.search(r'dest__name">(.*?)</span>', l).group(1)
        l = l.replace('href="#ulkeler"', 'href="%s"' % COUNTRY[name], 1)
    # footer lists
    m = re.match(r'^(\s*<li><a )href="#ulkeler">(.*?)</a></li>$', l)
    if m and m.group(2) in COUNTRY:
        l = l.replace('href="#ulkeler"', 'href="%s"' % COUNTRY[m.group(2)], 1)
    if re.match(r'^\s*<li class="branch"><a href="#iletisim">', l):
        l = l.replace('href="#iletisim"', 'href="%siletisim/"' % P, 1)
    if 'Tüm ülkeleri gör</a>' in l:
        l = l.replace('href="#ulkeler"', 'href="%sdil-okullari/hub/"' % P, 1)
    if 'class="brand" href="#top"' in l:
        l = l.replace('href="#top"', 'href="%s"' % P, 1)
    if 'class="logo-tile bevel" href="#top"' in l:
        l = l.replace('href="#top"', 'href="%s"' % P, 1)
    if '<li><a href="#iletisim">Şubeler ve iletişim</a></li>' in l:
        l = l.replace('href="#iletisim"', 'href="%siletisim/"' % P, 1)
    out.append(l)
open('../../mockups/site/b-kup/index.html', 'w', encoding='utf8').write('\n'.join(out))
