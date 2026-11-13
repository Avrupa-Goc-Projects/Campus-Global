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
# Office cities (shown as one line of type in the proof panel)
# ---------------------------------------------------------------------------
CITIES = ['İstanbul', 'Bursa', 'Ankara', 'İzmir', 'Antalya', 'Adana']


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
    """Quiet quote card: text, name, place. (ini and c are kept for the data tuples but no longer drawn.)"""
    return ('<li class="cg-rev" role="group" aria-roledescription="slayt">'
            '<p class="cg-rev-q">%s</p>'
            '<p class="cg-rev-who"><b>%s</b><small>%s · %s</small></p></li>'
            % (quote, who, city, prog))


def proof_panel():
    revs = ''.join(review_card(*r) for r in REVIEWS)
    dots = ''.join('<button type="button" class="cg-dot" data-cg-dot="%d" aria-label="Yorum %d"></button>' % (i, i + 1) for i in range(len(REVIEWS)))
    chips = ''.join('<li><a class="cg-city" href="%siletisim/#ofisler">%s</a></li>' % (PFX, c) for c in CITIES)
    return '''  <!-- Added: proof panel (figures, ICEF line, reviews, office cities). Calm light layout; one "örnek" note covers the sample figures and reviews. -->
  <section id="kanit" class="cg-proof" aria-labelledby="cg-proof-title">
    <div class="cg-proof-in mx-auto max-w-[1200px] px-5 py-12 md:px-8 md:py-16">
      <div class="cg-proof-head">
        <div class="max-w-[40rem]">
          <p class="cg-eyebrow">Kanıt panosu</p>
          <h2 id="cg-proof-title" class="h2 mt-3">Sözümüz değil, kanıtlarımız konuşsun.</h2>
          <p class="lead mt-4">Rakamlar, gidenlerin yorumları ve akreditasyon kaydı tek yerde.</p>
        </div>
        <div class="cg-icef">
          <p class="cg-icef-k">ICEF akrediteli acente</p>
          <p class="cg-icef-n">IAS #7081</p>
          <p class="cg-icef-t">Acente kaydını ICEF’in kendi sayfasında kontrol edebilirsin.</p>
          <p class="cg-icef-l"><span class="ph">[veri: ICEF IAS bağlantısı]</span></p>
        </div>
      </div>

      <dl class="cg-counters">
        <div class="cg-count-card">
          <dt>öğrenci bizimle yola çıktı</dt>
          <dd><span class="cg-num"><span data-cg-count="12500" data-suffix="+">12.500+</span></span></dd>
        </div>
        <div class="cg-count-card">
          <dt>başvurularda kabul oranı</dt>
          <dd><span class="cg-num"><span data-cg-count="96" data-prefix="%%">%%96</span></span></dd>
        </div>
        <div class="cg-count-card">
          <dt>Google puanı, 1.240 yorum</dt>
          <dd><span class="cg-num"><span data-cg-count="4.9" data-decimals="1">4,9</span><small>/ 5</small></span></dd>
        </div>
        <div class="cg-count-card">
          <dt>şehirde ofis, istersen online</dt>
          <dd><span class="cg-num"><span data-cg-count="6">6</span></span></dd>
        </div>
      </dl>
      <p class="cg-note">Ofis sayısı ve ICEF kaydı dışındaki rakamlar ve yorumlar örnektir; gerçek veriler gelince burada güncellenecek.</p>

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

        <div class="cg-offices">
          <h3 class="cg-h3">6 şehirde ofis</h3>
          <ul class="cg-cities" aria-label="Ofis şehirleri">%(chips)s</ul>
        </div>
      </div>
    </div>
  </section>

''' % {'left': ic('chevron-left'), 'right': ic('chevron-right'),
       'pause': ic('pause', 'cg-i-pause'), 'play': ic('play', 'cg-i-play'), 'revs': revs, 'dots': dots, 'chips': chips}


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
