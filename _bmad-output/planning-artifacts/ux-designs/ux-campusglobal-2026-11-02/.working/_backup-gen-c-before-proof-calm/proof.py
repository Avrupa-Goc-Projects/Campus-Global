"""Direction C: proof and motion layer (added on top of the approved pages; nothing existing is edited).

Provides HTML fragments for the homepage (result ticker, proof panel, mini bar) and a compact proof
strip for the inner pages. Every sample figure carries the same "örnek" label C already uses.
"""
import pathlib

PFX = '/c-hikaye/'
EXTRA_DIR = pathlib.Path(__file__).resolve().parent / 'extra'

HEAD_LINKS = ('<link rel="stylesheet" href="%sassets/cg-extra.css">\n'
              '<script>document.documentElement.classList.add("cg-js");</script>\n' % PFX)
BODY_SCRIPT = '<script src="%sassets/cg-extra.js" defer></script>\n' % PFX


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


def ticker_section():
    items = ''.join(
        '<li class="cg-res"><span class="cg-av cg-av-%d" aria-hidden="true">%s</span>'
        '<span class="fi fis cg-flag fi-%s" aria-hidden="true"></span>'
        '<span class="cg-res-t"><b>%s</b> · %s</span>%s</li>' % (c, ini, fl, who, what, ic('badge-check', 'cg-res-ok'))
        for ini, c, fl, who, what in TICKER)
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
# Turkey dot map with the six offices
# ---------------------------------------------------------------------------
TURKEY = [(26.05, 41.75), (27.5, 42.0), (28.9, 41.25), (29.8, 41.2), (31.8, 41.45), (32.4, 41.65), (33.8, 41.98),
          (35.1, 42.0), (36.3, 41.3), (37.9, 41.0), (39.7, 41.0), (41.4, 41.4), (41.6, 41.5), (42.7, 41.5),
          (43.5, 41.1), (44.2, 40.6), (44.3, 39.5), (44.8, 39.7), (43.7, 38.9), (44.4, 38.3), (44.2, 37.3),
          (42.3, 37.2), (41.3, 37.1), (40.0, 36.9), (38.0, 36.85), (36.7, 36.8), (36.4, 36.2), (36.0, 35.95),
          (36.15, 36.6), (35.6, 36.65), (34.6, 36.75), (34.0, 36.25), (33.0, 36.1), (32.0, 36.5), (31.0, 36.7),
          (30.6, 36.85), (30.4, 36.3), (29.6, 36.2), (29.1, 36.6), (28.3, 36.8), (27.4, 37.0), (27.2, 37.6),
          (27.2, 37.9), (26.8, 38.3), (26.3, 38.3), (26.5, 38.9), (26.7, 39.3), (26.9, 39.5), (26.2, 39.95),
          (26.3, 40.4), (26.5, 40.55), (26.3, 40.75), (26.35, 41.1), (26.6, 41.35)]
MARMARA = [(26.7, 40.4), (27.5, 40.95), (28.9, 40.97), (29.9, 40.75), (29.3, 40.35), (28.0, 40.3), (27.0, 40.35)]
CITIES = [
    # name, lon, lat, label side
    ('İstanbul', 29.0, 41.02, 't'),
    ('Bursa', 29.05, 40.2, 'l'),
    ('Ankara', 32.85, 39.92, 't'),
    ('İzmir', 27.14, 38.42, 'b'),
    ('Antalya', 30.7, 36.9, 'b'),
    ('Adana', 35.3, 37.0, 'b'),
]
LON0, LAT0, SX, SY = 25.6, 42.3, 47.0, 60.0
VBW, VBH = 920, 400


def _proj(lon, lat):
    return (lon - LON0) * SX, (LAT0 - lat) * SY


def _inside(poly, x, y):
    ins = False
    n = len(poly)
    j = n - 1
    for i in range(n):
        xi, yi = poly[i]
        xj, yj = poly[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi:
            ins = not ins
        j = i
    return ins


def map_svg():
    land = [_proj(*p) for p in TURKEY]
    sea = [_proj(*p) for p in MARMARA]
    step = 11.0
    dots = []
    row = 0
    y = 8.0
    while y < VBH:
        x = 8.0 + (step / 2 if row % 2 else 0)
        while x < VBW:
            if _inside(land, x, y) and not _inside(sea, x, y):
                dots.append('<circle cx="%.0f" cy="%.0f" r="2.7"/>' % (x, y))
            x += step
        y += step * 0.866
        row += 1
    return ('<svg class="cg-map-svg" viewBox="0 0 %d %d" aria-hidden="true" focusable="false"><g fill="currentColor">%s</g></svg>'
            % (VBW, VBH, ''.join(dots)))


def map_pins():
    out = []
    for i, (name, lon, lat, side) in enumerate(CITIES):
        x, y = _proj(lon, lat)
        out.append('<span class="cg-pin cg-pin-%s" style="left:%.2f%%;top:%.2f%%;--i:%d"><span class="cg-pin-dot"></span><span class="cg-pin-name">%s</span></span>'
                   % (side, x / VBW * 100, y / VBH * 100, i, name))
    return ''.join(out)


# ---------------------------------------------------------------------------
# Homepage proof panel
# ---------------------------------------------------------------------------
REVIEWS = [
    ('EK', 1, 'Ece K., 19', 'İzmir', 'Almanya, lisans',
     'Anneme ve bana her adımı sırayla gösterdiler. Hangi belgenin ne zaman lazım olduğunu tahmin etmek zorunda kalmadım.'),
    ('MA', 2, 'Mert A., 24', 'Ankara', 'İngiltere, yüksek lisans',
     'Bütçeden çok sürprizlerden korkuyordum. İlk görüşmede kalemleri tek tek yazdılar, ben de neyi ne için ödediğimi bildim.'),
    ('AH', 3, 'Ayşe H.', 'Bursa, veli', 'Yaz okulu',
     'Kızım ilk kez yurtdışına gidiyordu. Varış günü bile mesajıma döndüler, içim rahat etti.'),
    ('BY', 4, 'Burak Y., 28', 'Antalya', 'Malta, dil okulu',
     'Okulu ben tek başıma seçmedim, birlikte seçtik. Çalışma sorularım da cevapsız kalmadı.'),
    ('ES', 5, 'Elif S., 18', 'Adana', 'Hollanda, lisans',
     'Vize randevusu günü elimdeki liste sayesinde evraklarım tamamdı. Kimseye “bu eksik mi?” diye sormadım.'),
]


def review_card(ini, c, who, city, prog, quote):
    stars = ''.join('<i data-lucide="star" class="star"></i>' for _ in range(5))
    return ('<li class="cg-rev" role="group" aria-roledescription="slayt">'
            '<div class="cg-rev-top"><span class="cg-stars" aria-label="5 üzerinden 5 yıldız (örnek)">%s</span>%s</div>'
            '<p class="cg-rev-q">%s<span>%s</span></p>'
            '<div class="cg-rev-who"><span class="cg-av cg-av-%d" aria-hidden="true">%s</span>'
            '<span><b>%s</b><small>%s · %s</small></span></div></li>'
            % (stars, ORNEK, ic('quote'), quote, c, ini, who, city, prog))


def proof_panel():
    revs = ''.join(review_card(*r) for r in REVIEWS)
    dots = ''.join('<button type="button" class="cg-dot" data-cg-dot="%d" aria-label="Yorum %d"></button>' % (i, i + 1) for i in range(len(REVIEWS)))
    chips = ''.join('<li><a class="cg-city" href="%siletisim/#ofisler">%s</a></li>' % (PFX, c[0]) for c in CITIES)
    return '''  <!-- Added: proof panel (counters, reviews, ICEF card, office map). Sample figures carry "örnek". -->
  <section id="kanit" class="cg-proof" aria-labelledby="cg-proof-title">
    <div class="cg-proof-in mx-auto max-w-[1200px] px-5 py-12 md:px-8 md:py-16">
      <div class="cg-proof-head">
        <div class="max-w-[40rem]">
          <p class="cg-eyebrow">%(shield)sKanıt panosu%(ornek)s</p>
          <h2 id="cg-proof-title" class="h2 mt-3"><span class="hl">Sözümüz değil, kanıtlarımız konuşsun.</span></h2>
          <p class="lead mt-4">Rakamlar, gidenlerin yorumları ve akreditasyon kaydı tek yerde. Şu an hepsi örnek; gerçek veriler gelince aynı kutularda duracak.</p>
        </div>
        <div class="cg-icef" data-cg-watch>
          <svg class="cg-seal" viewBox="0 0 72 72" aria-hidden="true" focusable="false">
            <circle class="cg-seal-bg" cx="36" cy="36" r="30"/>
            <circle class="cg-seal-ring" cx="36" cy="36" r="30" pathLength="100"/>
            <path class="cg-seal-check" d="M23 37.5 32 46.5 49.5 27" pathLength="100"/>
          </svg>
          <div class="cg-icef-body">
            <p class="cg-icef-k">ICEF akrediteli acente</p>
            <p class="cg-icef-n">IAS #7081</p>
            <p class="cg-icef-t">Acente kaydını ICEF’in kendi sayfasında kontrol edebilirsin.</p>
            <p class="cg-icef-l">%(rule)s<span class="ph">[veri: ICEF IAS bağlantısı]</span></p>
          </div>
          <span class="cg-shine" aria-hidden="true"></span>
        </div>
      </div>

      <dl class="cg-counters">
        <div class="cg-count-card">
          <dt>%(users)s<span>öğrenci bizimle yola çıktı</span></dt>
          <dd><span class="cg-num"><span data-cg-count="12500" data-suffix="+">12.500+</span></span>%(ornek)s</dd>
        </div>
        <div class="cg-count-card">
          <dt>%(target)s<span>başvurularda kabul oranı</span></dt>
          <dd>
            <span class="cg-ringfig">
              <svg viewBox="0 0 36 36" aria-hidden="true" focusable="false"><circle class="cg-rf-bg" cx="18" cy="18" r="15.9155"/><circle class="cg-rf-fg" cx="18" cy="18" r="15.9155" pathLength="100" style="--off:4"/></svg>
              <span class="cg-num cg-num-in"><span data-cg-count="96" data-prefix="%%">%%96</span></span>
            </span>%(ornek)s
          </dd>
        </div>
        <div class="cg-count-card">
          <dt>%(star)s<span>Google puanı, 1.240 yorum</span></dt>
          <dd><span class="cg-num"><span data-cg-count="4.9" data-decimals="1">4,9</span><small>/ 5</small></span>%(ornek)s</dd>
        </div>
        <div class="cg-count-card cg-count-real">
          <dt>%(mappin)s<span>şehirde ofis, istersen online</span></dt>
          <dd><span class="cg-num"><span data-cg-count="6">6</span></span></dd>
        </div>
      </dl>

      <div class="cg-lower">
        <div class="cg-car" data-cg-car aria-roledescription="döngü" aria-label="Örnek yorumlar">
          <div class="cg-car-head">
            <h3 class="cg-h3">Gidenlerden örnek yorumlar</h3>
            <div class="cg-car-ctl">
              <button type="button" class="cg-ctl" data-cg-prev aria-label="Önceki yorum">%(left)s</button>
              <button type="button" class="cg-ctl" data-cg-next aria-label="Sonraki yorum">%(right)s</button>
              <button type="button" class="cg-ctl cg-pause" data-cg-pause aria-pressed="false" aria-label="Otomatik geçişi durdur">%(pause)s%(play)s</button>
            </div>
          </div>
          <ul class="cg-car-track" tabindex="0" aria-live="off">%(revs)s</ul>
          <div class="cg-dots" role="group" aria-label="Yorum seç">%(dots)s</div>
        </div>

        <div class="cg-map" data-cg-watch>
          <div class="cg-map-head">
            <h3 class="cg-h3">6 şehirde ofis</h3>
            <span class="cg-map-note">Konumlar şematiktir</span>
          </div>
          <div class="cg-map-stage">%(svg)s%(pins)s</div>
          <ul class="cg-cities" aria-label="Ofis şehirleri">%(chips)s</ul>
        </div>
      </div>
    </div>
  </section>

''' % {'shield': ic('shield-check'), 'ornek': ORNEK, 'rule': ic('link'), 'users': ic('users'), 'target': ic('target'),
       'star': ic('star'), 'mappin': ic('map-pin'), 'left': ic('chevron-left'), 'right': ic('chevron-right'),
       'pause': ic('pause', 'cg-i-pause'), 'play': ic('play', 'cg-i-play'), 'revs': revs, 'dots': dots,
       'svg': map_svg(), 'pins': map_pins(), 'chips': chips}


def mini_bar():
    return '''  <!-- Added: last proof nudge right before the form -->
  <section class="cg-mini" aria-label="Göndermeden önce (örnek rakamlar)">
    <div class="mx-auto max-w-[1200px] px-5 md:px-8">
      <div class="cg-mini-box">
        <p class="cg-mini-t">%(shield)s<span>Göndermeden önce, arkanda kimin olduğunu bil.</span></p>
        <ul class="cg-mini-list">
          <li><b><span data-cg-count="96" data-prefix="%%">%%96</span></b><span>kabul oranı</span>%(ornek)s</li>
          <li><b><span data-cg-count="4.9" data-decimals="1">4,9</span></b><span>Google puanı</span>%(ornek)s</li>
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
    html = html.replace('</body>', BODY_SCRIPT + '</body>', 1)
    return html
