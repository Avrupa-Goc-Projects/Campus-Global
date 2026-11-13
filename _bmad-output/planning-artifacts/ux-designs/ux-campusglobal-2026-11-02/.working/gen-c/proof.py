"""Direction C: proof and motion layer (added on top of the approved pages; nothing existing is edited).

Provides HTML fragments for the homepage (result ticker, proof panel, mini bar) and a compact proof
strip for the inner pages. Every sample figure carries the same "örnek" label C already uses.
"""
import pathlib

PFX = '/c-hikaye/'
EXTRA_DIR = pathlib.Path(__file__).resolve().parent / 'extra'

HEAD_LINKS = ('<link rel="stylesheet" href="%sassets/cg-extra.css">\n'
              '<script>document.documentElement.classList.add("cg-js");</script>\n' % PFX)
BODY_SCRIPT = ('<script src="%sassets/cg-extra.js" defer></script>\n'
               '<script src="%sassets/cg-mobile.js" defer></script>\n' % (PFX, PFX))
# Mobile pass: "only light" lock (every page) and the logo-assembly behaviour (homepage only, new file)
VIEWPORT_META = '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">'
SCHEME_META = '<meta name="color-scheme" content="only light">'
PROCESS_SCRIPT = '<script src="%sassets/cg-process.js" defer></script>\n' % PFX


def add_scheme_meta(html):
    """Insert the light-only meta right after the viewport meta."""
    assert html.count(VIEWPORT_META) == 1
    return html.replace(VIEWPORT_META, VIEWPORT_META + '\n' + SCHEME_META, 1)


def ic(name, cls=''):
    c = ' class="%s"' % cls if cls else ''
    return '<i data-lucide="%s"%s></i>' % (name, c)


ORNEK = '<span class="cg-ornek">örnek</span>'


# ---------------------------------------------------------------------------
# Sample results (names are invented, labelled "örnek"; flags only, never school logos)
# ---------------------------------------------------------------------------
TICKER = [
    ('EK', 1, 'de', 'Ece K.', 'TU München kabulü'),
    ('MA', 2, 'gb', 'Mert A.', 'İngiltere yüksek lisans kabulü'),
    ('ZT', 3, 'mt', 'Zeynep T.', 'Malta dil okulu kaydı'),
    ('CD', 4, 'gb', 'Can D.', 'İngiltere öğrenci vizesi onayı'),
    ('ES', 5, 'nl', 'Elif S.', 'Hollanda lisans kabulü'),
    ('BY', 1, 'ie', 'Burak Y.', 'İrlanda dil okulu kaydı'),
    ('AH', 3, 'us', 'Ayşe H. (veli)', 'ABD yaz programı kaydı'),
    ('DA', 2, 'it', 'Deniz A.', 'İtalya lisans kabulü'),
    ('SB', 4, 'us', 'Selin B.', 'ABD yüksek lisans kabulü'),
    ('OK', 5, 'de', 'Onur K.', 'Almanya öğrenci vizesi onayı'),
]


# Phone-only extras per chip: photo avatar (same Unsplash set as the story rail) and a short text
_TP = {
    'de': 'photo-1560969184-10fe8719e047', 'gb': 'photo-1686002359940-6a51b0d64f68', 'mt': 'photo-1736531966731-13a77c33b61b',
    'nl': 'photo-1541687664971-639c2f8b63f3', 'ie': 'photo-1788108621597-1b88834d2adb', 'us': 'photo-1528916451049-e5d097b61db2',
    'it': 'photo-1563902242731-bcde8ffa1d36',
}
_TSHORT = ['TU München', 'İngiltere', 'Malta', 'İngiltere vizesi', 'Hollanda', 'İrlanda', 'ABD yaz', 'İtalya', 'ABD', 'Almanya vizesi']


def ticker_section():
    items = ''.join(
        '<li class="cg-res"><span class="cg-av cg-av-%d" aria-hidden="true">%s</span>'
        '<img class="cg-av-ph" src="https://images.unsplash.com/%s?auto=format&amp;fit=crop&amp;w=72&amp;h=72&amp;q=75" alt="" width="36" height="36" loading="lazy">'
        '<span class="fi fis cg-flag fi-%s" aria-hidden="true"></span>'
        '<span class="cg-res-t"><b>%s</b> · %s</span><span class="cg-res-s"><b>%s</b> · %s</span>%s</li>'
        % (c, ini, _TP[fl], fl, who, what, who.split(' (')[0], _TSHORT[i], ic('badge-check', 'cg-res-ok'))
        for i, (ini, c, fl, who, what) in enumerate(TICKER))
    return '''  <!-- Added: result ticker (sample, labelled örnek) -->
  <section class="cg-ticker" id="sonuclar" aria-label="Son sonuçlar (örnek)">
    <div class="cg-ticker-bar mx-auto max-w-[1200px] px-5 md:px-8">
      <div class="cg-ticker-label">
        <span class="cg-live" aria-hidden="true"></span><b>Son sonuçlar</b>%(ornek)s
        <button type="button" class="cg-pause" data-cg-pause aria-pressed="false" aria-label="Akışı durdur">%(pause)s%(play)s</button>
      </div>
      <div class="cg-marquee" data-cg-marquee>
        <ul class="cg-track" aria-label="Örnek kabul, kayıt ve vize sonuçları">%(items)s</ul>
      </div>
    </div>
  </section>

''' % {'ornek': ORNEK, 'pause': ic('pause', 'cg-i-pause'), 'play': ic('play', 'cg-i-play'), 'items': items}


# ---------------------------------------------------------------------------
# Office cities (pins on the soft Turkey map; positions are percentages of the 920x400 map box)
# ---------------------------------------------------------------------------
CITIES = [  # name, left %, top %, label side (t = above, b = below, l = left of the pin)
    ('İstanbul', 17.37, 19.2, 't'),
    ('Bursa', 17.62, 31.5, 'l'),
    ('Ankara', 37.04, 35.7, 't'),
    ('İzmir', 7.87, 58.2, 'b'),
    ('Antalya', 26.05, 81.0, 'b'),
    ('Adana', 49.55, 79.5, 'b'),
]
# Land silhouette traced from the v1 dot map (smoothed contour, built once by the helper in the scratchpad)
TURKEY_PATH = (pathlib.Path(__file__).resolve().parent / 'extra' / 'turkey_path.txt').read_text(encoding='utf-8').strip()
ICEF_IMG = 'https://campusglobal.com.tr/icef-agency-badge-7081.jpeg'


# ---------------------------------------------------------------------------
# Homepage proof panel
# ---------------------------------------------------------------------------
REVIEWS = [  # initials, avatar colour, name, place, programme, quote, when
    ('EK', 1, 'Ece K.', 'İzmir', 'Almanya, lisans',
     'Her adımı anneme ve bana sırayla gösterdiler. Hangi belge ne zaman lazım, tahmin etmedim.', '3 hafta önce'),
    ('MA', 2, 'Mert A.', 'Ankara', 'İngiltere, yüksek lisans',
     'İlk görüşmede kalemleri tek tek yazdılar. Neyi ne için ödediğimi baştan bildim.', '1 ay önce'),
    ('AH', 3, 'Ayşe H.', 'Bursa', 'Yaz okulu, veli',
     'Kızım ilk kez gidiyordu. Varış günü bile mesajıma döndüler, içim rahat etti.', '2 ay önce'),
    ('BY', 4, 'Burak Y.', 'Antalya', 'Malta, dil okulu',
     'Okulu tek başıma seçmedim, birlikte seçtik. Sorularım cevapsız kalmadı.', '2 ay önce'),
    ('ES', 5, 'Elif S.', 'Adana', 'Hollanda, lisans',
     'Vize günü elimdeki liste sayesinde evraklarım tamamdı. Kimseye sormam gerekmedi.', '3 ay önce'),
]


def stars(label='5 üzerinden 5 yıldız'):
    return '<span class="cg-stars" role="img" aria-label="%s">%s</span>' % (label, ic('star', 'star') * 5)


# Phone-only extras per review (same Unsplash set as the story rail and hero cards) and a one-line quote
_RP = {
    'EK': 'photo-1560969184-10fe8719e047?auto=format&amp;fit=crop&amp;w=420&amp;h=300&amp;q=75',
    'MA': 'photo-1686002359940-6a51b0d64f68?auto=format&amp;fit=crop&amp;w=420&amp;h=300&amp;q=75',
    'AH': 'photo-1534818113099-dbe2b2e800ae?auto=format&amp;fit=crop&amp;w=420&amp;h=300&amp;q=75',
    'BY': 'photo-1736531966731-13a77c33b61b?auto=format&amp;fit=crop&amp;crop=focalpoint&amp;fp-x=0.72&amp;fp-y=0.66&amp;w=420&amp;h=300&amp;q=75',
    'ES': 'photo-1541687664971-639c2f8b63f3?auto=format&amp;fit=crop&amp;w=420&amp;h=300&amp;q=75',
}
_RQ = {'EK': 'Her adım netti.', 'MA': 'Maliyet baştan açıktı.', 'AH': 'İçim rahat etti.', 'BY': 'Birlikte seçtik.', 'ES': 'Evraklarım tamamdı.'}


def review_card(ini, c, who, city, prog, quote, when):
    """Google-review style card: avatar, name, place, stars with time, short quote. Phones: photo-led, one-line quote."""
    return ('<li class="cg-rev" role="group" aria-roledescription="slayt">'
            '<img class="cgp-rev-ph" src="https://images.unsplash.com/%s" alt="" width="420" height="300" decoding="async">'
            '<div class="cg-rev-who"><span class="cg-av cg-av-%d" aria-hidden="true">%s</span>'
            '<span><b>%s</b><small>%s · %s</small></span></div>'
            '<div class="cg-rev-meta">%s<span class="cg-rev-when">%s</span></div>'
            '<p class="cg-rev-q">%s</p>'
            '<p class="cgp-rev-qs">“%s”</p></li>'
            % (_RP[ini], c, ini, who, city, prog, stars(), when, quote, _RQ[ini]))


def map_pin(i, name, left, top, side):
    return ('<a class="cg-pin cg-pin-%s" href="%siletisim/#ofisler" style="left:%.2f%%;top:%.2f%%;--i:%d" aria-label="%s ofisi">'
            '<span class="cg-pin-dot"></span><span class="cg-pin-name">%s</span></a>'
            % (side, PFX, left, top, i, name, name))


def proof_panel():
    revs = ''.join(review_card(*r) for r in REVIEWS)
    dots = ''.join('<button type="button" class="cg-dot" data-cg-dot="%d" aria-label="Yorum %d"></button>' % (i, i + 1) for i in range(len(REVIEWS)))
    pins = ''.join(map_pin(i, *c) for i, c in enumerate(CITIES))
    avs = ''.join('<span class="cg-av cg-av-%d">%s</span>' % (c, ini) for ini, c in (('EK', 1), ('MA', 2), ('AH', 3), ('BY', 4)))
    tpl = '''  <!-- Added: proof panel v3 (figures, ICEF badge, Google-style reviews, Turkey office map). Light C palette; one "örnek" note covers the sample figures and reviews. -->
  <section id="kanit" class="cg-proof" aria-labelledby="cg-proof-title">
    <div class="cg-proof-in mx-auto max-w-[1200px] px-5 py-12 md:px-8 md:py-16">
      <div class="cg-proof-head">
        <div class="max-w-[40rem]">
          <p class="cg-eyebrow">Kanıt panosu</p>
          <h2 id="cg-proof-title" class="h2 mt-3">Sözümüz değil, kanıtlarımız konuşsun.</h2>
          <p class="lead mt-3">Rakamlar, yorumlar ve akreditasyon tek yerde.</p>
        </div>
        <div class="cg-icef">
          <img class="cg-icef-img" src="@ICEF@" alt="ICEF Accredited, Trusted Agency rozeti, ajans numarası 7081" width="650" height="762" loading="lazy" decoding="async">
          <div class="cg-icef-body">
            <p class="cg-icef-k">ICEF akrediteli acente</p>
            <p class="cg-icef-n">IAS #7081</p>
            <p class="cg-icef-l"><span class="ph">[veri: ICEF IAS bağlantısı]</span></p>
          </div>
        </div>
      </div>

      <dl class="cg-counters">
        <div class="cg-count-card">
          <dt>öğrenci<span class="cgp-x"> yola çıktı</span></dt>
          <dd class="cg-fig"><span class="cg-avs" aria-hidden="true">@AVS@</span><span class="cg-num"><span data-cg-count="12500" data-suffix="+">12.500+</span></span></dd>
        </div>
        <div class="cg-count-card cg-count-ring">
          <dt>kabul<span class="cgp-x"> oranı</span></dt>
          <dd class="cg-fig">
            <span class="cg-ringfig">
              <svg viewBox="0 0 36 36" aria-hidden="true" focusable="false"><circle class="cg-rf-bg" cx="18" cy="18" r="15.9155"/><circle class="cg-rf-fg" cx="18" cy="18" r="15.9155" pathLength="100" style="--off:4"/></svg>
              <span class="cg-num cg-num-in"><span data-cg-count="96" data-prefix="%">%96</span></span>
            </span>
          </dd>
        </div>
        <div class="cg-count-card">
          <dt>Google<span class="cgp-x"> puanı</span></dt>
          <dd class="cg-fig">@STARS@<span class="cg-num"><span data-cg-count="4.9" data-decimals="1">4,9</span><small>/ 5</small></span></dd>
        </div>
        <div class="cg-count-card">
          <dt><span class="cgp-x">şehirde </span>ofis</dt>
          <dd class="cg-fig"><span class="cg-pips" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span><span class="cg-num"><span data-cg-count="6">6</span></span></dd>
        </div>
      </dl>

      <div class="cg-lower">
        <div class="cg-car" data-cg-car aria-roledescription="döngü" aria-label="Google yorumları (örnek)">
          <div class="cg-car-head">
            <div class="cg-g-head">
              <p class="cg-g-title"><span class="cg-g" aria-hidden="true">G</span><span class="cgp-gt">Google yorumları</span></p>
              <p class="cg-g-rate"><b>4,9</b>/ 5@STARS@<span>1.240 yorum</span></p>
            </div>
            <div class="cg-car-ctl">
              <button type="button" class="cg-ctl" data-cg-prev aria-label="Önceki yorum">@LEFT@</button>
              <button type="button" class="cg-ctl" data-cg-next aria-label="Sonraki yorum">@RIGHT@</button>
              <button type="button" class="cg-ctl cg-pause" data-cg-pause aria-pressed="false" aria-label="Otomatik geçişi durdur">@PAUSE@@PLAY@</button>
            </div>
          </div>
          <ul class="cg-car-track" tabindex="0" aria-live="off">@REVS@</ul>
          <div class="cg-dots" role="group" aria-label="Yorum seç">@DOTS@</div>
        </div>

        <div class="cg-map" data-cg-watch>
          <div class="cg-map-head">
            <h3 class="cg-h3">6 şehirde ofis</h3>
            <a class="cg-map-link" href="@PFX@iletisim/#ofisler">Ofisler@ARROW@</a>
          </div>
          <div class="cg-map-stage">
            <svg class="cg-map-svg" viewBox="0 0 920 400" aria-hidden="true" focusable="false"><path class="cg-land" d="@LAND@"/></svg>
            @PINS@
          </div>
        </div>
      </div>
      <p class="cg-note"><span class="cgp-nl">Rakamlar ve yorumlar örnektir (ofis ve ICEF hariç).</span><span class="cgp-ns">Rakamlar ve yorumlar: örnek</span></p>
    </div>
  </section>

'''
    rep = {'@ICEF@': ICEF_IMG, '@AVS@': avs, '@STARS@': stars(), '@LEFT@': ic('chevron-left'), '@RIGHT@': ic('chevron-right'),
           '@PAUSE@': ic('pause', 'cg-i-pause'), '@PLAY@': ic('play', 'cg-i-play'), '@REVS@': revs, '@DOTS@': dots,
           '@PFX@': PFX, '@ARROW@': ic('arrow-right'), '@LAND@': TURKEY_PATH, '@PINS@': pins}
    for k, v in rep.items():
        tpl = tpl.replace(k, v)
    return tpl


def mini_bar():
    return '''  <!-- Added: last proof nudge right before the form -->
  <section class="cg-mini" aria-label="Göndermeden önce (örnek rakamlar)">
    <div class="mx-auto max-w-[1200px] px-5 md:px-8">
      <div class="cg-mini-box">
        <p class="cg-mini-t">%(shield)s<span>Göndermeden önce, arkanda kimin olduğunu bil.</span>%(ornek)s</p>
        <ul class="cg-mini-list">
          <li><b><span data-cg-count="96" data-prefix="%%">%%96</span></b><span>kabul oranı</span></li>
          <li><b><span data-cg-count="4.9" data-decimals="1">4,9</span></b><span>Google puanı</span></li>
          <li><b>IAS #7081</b><span>ICEF akrediteli acente</span></li>
        </ul>
      </div>
    </div>
  </section>

''' % {'shield': ic('shield-check'), 'ornek': ORNEK}


def home_inserts():
    """(anchor, fragment) pairs: fragment is inserted BEFORE the anchor in the homepage."""
    return [
        ('<!-- 3. Program lane chooser', ticker_section()),
        ('<!-- 4. How we work', proof_panel()),
        ('<!-- 7. Lead form (full)', mini_bar()),
    ]


# ---------------------------------------------------------------------------
# Inner pages: one compact proof strip per page
# ---------------------------------------------------------------------------
# program key -> (title, [(count, kind, label)], [(flag, who, what)])
STRIP = {
    'dil': ('Dil okulu yolundan örnek sonuçlar',
            [(3400, '+', 'dil okulu kaydı'), (99, '%', 'okul kaydı onayı')],
            [('mt', 'Zeynep T.', 'Malta dil okulu kaydı'), ('ie', 'Burak Y.', 'İrlanda dil okulu kaydı')]),
    'universite': ('Üniversite yolundan örnek sonuçlar',
                   [(2100, '+', 'üniversite başvurusu'), (93, '%', 'kabul oranı')],
                   [('de', 'Ece K.', 'TU München kabulü'), ('nl', 'Elif S.', 'Hollanda lisans kabulü')]),
    'yukseklisans': ('Yüksek lisans yolundan örnek sonuçlar',
                     [(1800, '+', 'yüksek lisans başvurusu'), (91, '%', 'kabul oranı')],
                     [('gb', 'Mert A.', 'İngiltere yüksek lisans kabulü'), ('us', 'Selin B.', 'ABD yüksek lisans kabulü')]),
    'lise': ('Lise yolundan örnek sonuçlar',
             [(640, '+', 'lise yerleştirmesi'), (97, '%', 'vize onayı')],
             [('us', 'Ayşe H. (veli)', 'ABD lise kabulü'), ('ca', 'Cem R.', 'Kanada lise kaydı')]),
    'yazokulu': ('Yaz okulu yolundan örnek sonuçlar',
                 [(1200, '+', 'yaz okulu kaydı'), (98, '%', 'vize ve giriş onayı')],
                 [('gb', 'Defne M.', 'İngiltere yaz okulu kaydı'), ('us', 'Ayşe H. (veli)', 'ABD yaz programı kaydı')]),
    'diploma': ('Sertifika yolundan örnek sonuçlar',
                [(520, '+', 'sertifika kaydı'), (96, '%', 'kayıt onayı')],
                [('ca', 'Tuna E.', 'Kanada sertifika kaydı'), ('gb', 'Ece Y.', 'İngiltere sertifika kaydı')]),
    'workandstudy': ('Work & Study yolundan örnek sonuçlar',
                     [(380, '+', 'work & study başvurusu'), (95, '%', 'vize onayı')],
                     [('mt', 'Kaan P.', 'Malta work & study kaydı'), ('ie', 'Nehir G.', 'İrlanda work & study kaydı')]),
    'workandtravel': ('Work & Travel yolundan örnek sonuçlar',
                      [(2600, '+', 'work & travel katılımcısı'), (94, '%', 'işveren eşleşmesi')],
                      [('us', 'Berk T.', 'ABD yaz işi eşleşmesi'), ('us', 'İrem D.', 'ABD vize randevusu onayı')]),
    'iletisim': ('Bizi tanıyanlardan örnek rakamlar',
                 [(12500, '+', 'öğrenci yola çıktı'), (96, '%', 'başvuruda kabul')],
                 [('de', 'Ece K.', 'TU München kabulü'), ('mt', 'Zeynep T.', 'Malta dil okulu kaydı')]),
}
STRIP_BY_PATH = {'iletisim/': 'iletisim'}


def _fmt(n):
    return '{:,}'.format(n).replace(',', '.')


def strip_for(path, cfg):
    key = STRIP_BY_PATH.get(path) or (cfg or {}).get('program')
    if key not in STRIP:
        return ''
    title, stats, results = STRIP[key]
    cells = ''
    for n, kind, label in stats:
        shown = ('%s%s' % (_fmt(n), kind)) if kind == '+' else '%%%d' % n
        attrs = 'data-cg-count="%d"' % n + (' data-suffix="+"' if kind == '+' else ' data-prefix="%"')
        cells += '<li><b><span %s>%s</span></b><span>%s</span></li>' % (attrs, shown, label)
    cells += '<li><b><span data-cg-count="4.9" data-decimals="1">4,9</span></b><span>Google puanı</span></li>'
    res = ''.join('<li class="cg-res cg-res-sm"><span class="fi fis cg-flag fi-%s" aria-hidden="true"></span>'
                  '<span class="cg-res-t"><b>%s</b> · %s</span>%s</li>' % (fl, who, what, ic('badge-check', 'cg-res-ok'))
                  for fl, who, what in results)
    return '''  <!-- Added: compact proof strip (sample figures, labelled örnek) -->
  <section class="cg-strip" aria-label="%(title)s">
    <div class="mx-auto max-w-[1200px] px-5 md:px-8">
      <div class="cg-strip-box">
        <p class="cg-strip-t">%(shield)s<span>%(title)s</span>%(ornek)s</p>
        <ul class="cg-strip-stats">%(cells)s</ul>
        <ul class="cg-strip-res" aria-label="Örnek sonuçlar">%(res)s<li class="cg-icef-pill">%(badge)s<span>ICEF IAS #7081</span></li></ul>
      </div>
    </div>
  </section>

''' % {'title': title, 'shield': ic('shield-check'), 'ornek': ORNEK, 'cells': cells, 'res': res, 'badge': ic('badge-check')}


def inject_after_hero(main_html, strip_html):
    """Insert the strip right after the first </section> (the hero)."""
    if not strip_html:
        return main_html
    marker = '</section>\n'
    i = main_html.index(marker) + len(marker)
    return main_html[:i] + '\n' + strip_html + main_html[i:]


def apply_home(html):
    """Insert the proof fragments into the homepage and wire the new CSS and script (new code only)."""
    for anchor, frag in home_inserts():
        assert html.count(anchor) == 1, anchor
        html = html.replace(anchor, frag + '  ' + anchor if not anchor.startswith('  ') else frag + anchor, 1)
    assert html.count('</head>') == 1
    html = html.replace('</head>', HEAD_LINKS + '</head>', 1)
    assert html.count('</body>') == 1
    html = html.replace('</body>', BODY_SCRIPT + PROCESS_SCRIPT + '</body>', 1)
    import process
    html = process.apply_process(html)
    import mobile
    html = mobile.apply_mobile(html)
    return add_scheme_meta(html)
