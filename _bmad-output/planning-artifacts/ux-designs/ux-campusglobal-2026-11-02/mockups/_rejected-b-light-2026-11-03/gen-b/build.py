# Generator for the direction B (Küp) inner pages. Run: python3 build.py
import re, os, html, sys
sys.path.insert(0, os.path.dirname(__file__))
from content import PAGES, ROUTE_INDEX, V

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.normpath(os.path.join(HERE, '..', '..', 'mockups', 'site', 'b-kup'))
P = '/b-kup/'
home = open(os.path.join(SITE, 'index.html'), encoding='utf8').read()

# ---------- shared pieces cut out of the approved homepage ----------
styles = re.findall(r'<style>([\s\S]*?)</style>', home)           # [main css, flagcube override]
site_css = styles[0].strip('\n') + '\n\n' + styles[1].strip('\n') + '\n'
tw_theme = re.search(r'<style type="text/tailwindcss">[\s\S]*?</style>', home).group(0)
scripts = re.findall(r'<script>([\s\S]*?)</script>', home)
site_js = scripts[-1].strip('\n') + '\n'                            # the homepage script, verbatim
assert site_js.lstrip().startswith('(function')
body_top = re.search(r'<a class="skip"[\s\S]*?</header>', home).group(0)
ribbon_to_header = body_top
footer = re.search(r'<footer class="site-footer[\s\S]*?</nav>\s*(?=<script)', home).group(0).rstrip()   # footer + action bar
form_src = re.search(r'<form class="form-card[\s\S]*?</form>', home).group(0)
success_src = re.search(r'<div class="form-success[\s\S]*?</div>\s*</div>', home)  # not used directly
success_html = re.search(r'<div class="form-success bevel"[\s\S]*?</div>', home).group(0)

os.makedirs(os.path.join(SITE, 'assets'), exist_ok=True)
open(os.path.join(SITE, 'assets', 'site.css'), 'w', encoding='utf8').write(site_css)
open(os.path.join(SITE, 'assets', 'site.js'), 'w', encoding='utf8').write(site_js)
open(os.path.join(SITE, 'assets', 'inner.css'), 'w', encoding='utf8').write(open(os.path.join(HERE, 'inner.css'), encoding='utf8').read())
open(os.path.join(SITE, 'assets', 'inner.js'), 'w', encoding='utf8').write(open(os.path.join(HERE, 'inner.js'), encoding='utf8').read())

e = html.escape

def ico(name, cls='ico'):
    return '<i data-lucide="%s" class="%s"></i>' % (name, cls)

# ---------- header (current page marked) ----------
def header_for(nav_key):
    h = body_top
    h = h.replace('href="#ulkeler">Ülkeler', 'href="%s#ulkeler">Ülkeler' % P)
    if nav_key:
        target = ROUTE_INDEX[nav_key]
        # desktop nav, dropdown and mobile menu
        h = re.sub(r'(<a class="nav-link" href="%s")' % re.escape(target), r'\1 aria-current="page"', h, count=1)
        h = re.sub(r'(<li><a href="%s")(>)' % re.escape(target), r'\1 aria-current="page"\2', h, count=1)
        if nav_key in ('ws', 'cert'):
            h = re.sub(r'(<a href="%s")(>[^<]*<small>)' % re.escape(target), r'\1 aria-current="page"\2', h, count=1)
    return h

# ---------- SVG hero mark (same artwork and motion as the homepage) ----------
LATTICE = re.search(r'<path mask="url\(#hmGridMask\)"[^>]*/>', home).group(0)
def hero_mark(photo, title):
    return '''<svg class="hero-mark" viewBox="0 0 600 620" role="img" aria-labelledby="hmTitle">
          <title id="hmTitle">%s</title>
          <defs>
            <radialGradient id="hmGlow" cx="50%%" cy="50%%" r="50%%"><stop offset="0" stop-color="#03D6BA" stop-opacity=".22"/><stop offset=".6" stop-color="#03D6BA" stop-opacity=".05"/><stop offset="1" stop-color="#03D6BA" stop-opacity="0"/></radialGradient>
            <radialGradient id="hmFade" cx="50%%" cy="50%%" r="50%%"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#000000"/></radialGradient>
            <mask id="hmGridMask" maskUnits="userSpaceOnUse" x="0" y="0" width="600" height="620"><rect width="600" height="620" fill="url(#hmFade)"/></mask>
            <clipPath id="hmOpening"><polygon points="300,310 530.75,185 530.75,435"/></clipPath>
          </defs>
          %s
          <circle cx="300" cy="320" r="300" fill="url(#hmGlow)"/>
          <g class="hm-piece" style="--dx:40px;--dy:0px;--sc:1.05;--d:.18s">
            <image href="https://images.unsplash.com/%s?auto=format&amp;fit=crop&amp;w=1600&amp;q=80" x="67" y="50" width="600" height="400" preserveAspectRatio="xMidYMid slice" clip-path="url(#hmOpening)"/>
          </g>
          <polygon class="hm-piece" style="--dx:-21px;--dy:-34px;--d:.08s" points="300,60 69.25,185 300,310" fill="#03D6BA" stroke="#03D6BA" stroke-width="16" stroke-linejoin="round"/>
          <polygon class="hm-piece" style="--dx:-40px;--dy:0px;--d:.16s" points="69.25,185 69.25,435 300,310" fill="#00A29B" stroke="#00A29B" stroke-width="16" stroke-linejoin="round"/>
          <polygon class="hm-piece" style="--dx:-21px;--dy:34px;--d:.24s" points="69.25,435 300,560 300,310" fill="#F61E00" stroke="#F61E00" stroke-width="16" stroke-linejoin="round"/>
          <polygon class="hm-piece" style="--dx:21px;--dy:34px;--d:.32s" points="300,560 530.75,435 300,310" fill="#FF4A33" stroke="#FF4A33" stroke-width="16" stroke-linejoin="round"/>
          <polygon class="hm-piece" style="--dx:-46px;--dy:-30px;--d:.5s" points="105.6,71.0 47.8,94.4 56.5,32.6" fill="#03D6BA" stroke="#03D6BA" stroke-width="10" stroke-linejoin="round"/>
          <polygon class="hm-piece" style="--dx:46px;--dy:30px;--d:.58s" points="570.3,513.0 544.7,545.8 529.1,507.2" fill="#FF4A33" stroke="#FF4A33" stroke-width="8" stroke-linejoin="round"/>
          <polygon class="hm-piece" style="--dx:-40px;--dy:30px;--d:.62s" points="126.5,523.3 75.7,534.1 91.8,484.7" fill="#00A29B" stroke="#00A29B" stroke-width="9" stroke-linejoin="round"/>
          <circle class="hm-piece" style="--dx:40px;--dy:-30px;--d:.66s" cx="552" cy="66" r="13" fill="#69DFCD"/>
          <circle class="hm-dot" cx="416.5" cy="184.75" r="44" fill="#FFFFFF"/>
        </svg>''' % (e(title), LATTICE, photo)

def flagcube(cc, extra=''):
    return '<span class="flagcube %s" aria-hidden="true"><span class="flagcube__left"></span><span class="flagcube__right"></span><span class="flagcube__top"><span class="fi fis fi-%s"></span></span></span>' % (extra, cc)

# ---------- blocks ----------
def sec_head(title, intro='', kicker='', tid=None):
    return '<div class="section-head">%s<h2 class="h2"%s>%s</h2>%s</div>' % (
        ('<p class="sec-kicker">%s</p>' % kicker) if kicker else '',
        (' id="%s"' % tid) if tid else '', title, ('<p>%s</p>' % intro) if intro else '')

def b_facts(b):
    cells = ''.join('<div class="stat"><p class="stat__value">%s</p><p class="stat__label">%s</p></div>' % (v, l) for v, l in b['items'])
    return '<div class="stats">%s</div>' % cells

def card(c):
    icon, title, text, meta = c[:4]
    return ('<article class="lane lane--info bevel"><span class="corner-dot lane__dot" aria-hidden="true"></span>'
            '<div class="lane__top"><span class="hexbadge" aria-hidden="true">%s</span></div>'
            '<h3 class="lane__title">%s</h3><p class="lane__text">%s</p>%s</article>') % (
            ico(icon), title, text, ('<p class="lane__meta">%s%s</p>' % (ico('users'), meta)) if meta else '')

def b_cards(b):
    cols = b.get('cols', 3)
    cls = {2: 'cards cards--2', 3: 'cards', 4: 'cards cards--4'}[cols]
    return '%s<div class="%s">%s</div>' % (sec_head(b['title'], b.get('intro', ''), b.get('kicker', ''), b.get('id') and b['id'] + 'T'),
                                          cls, ''.join(card(c) for c in b['cards']))

def b_dests(b):
    tiles = ''
    for t in b['tiles']:
        cc, name, tags, href = t
        tiles += '<a class="dest bevel" href="%s">%s<span class="dest__name">%s</span><span class="dest__tags">%s</span></a>' % (href, flagcube(cc), name, tags)
    cls = 'dests' + (' dests--few' if len(b['tiles']) in (4, 8) else ' dests--5' if len(b['tiles']) == 5 else '')
    more = ('<p class="dests-more">%s</p>' % b['more']) if b.get('more') else ''
    return '%s<div class="%s">%s</div>%s' % (sec_head(b['title'], b.get('intro', ''), b.get('kicker', ''), b.get('id') and b['id'] + 'T'), cls, tiles, more)

def ctable(headers, rows, caption):
    th = ''.join('<th scope="col">%s</th>' % h for h in headers)
    body = ''
    for r in rows:
        body += '<tr><th scope="row">%s</th>' % r[0]
        for i, c in enumerate(r[1:], 1):
            body += '<td data-label="%s">%s</td>' % (headers[i], c)
        body += '</tr>'
    return '<div class="ctable-wrap"><table class="ctable"><caption class="visually-hidden">%s</caption><thead><tr>%s</tr></thead><tbody>%s</tbody></table></div>' % (caption, th, body)

def b_cost(b):
    note = ('<p class="table-note">%s</p>' % b['note']) if b.get('note') else ''
    return '%s%s%s' % (sec_head(b['title'], b.get('intro', ''), b.get('kicker', ''), b.get('id') and b['id'] + 'T'),
                       ctable(b['headers'], b['rows'], b['title']), note)

SLOTS = '<g class="slots"><polygon points="250,81 94,165.5 250,249.5"/><polygon points="94,165.5 94,334.5 250,249.5"/><polygon points="94,334.5 250,418 250,249.5"/><polygon points="250,418 406,334.5 250,249.5"/><circle cx="328" cy="165.5" r="35"/></g>'
PIECES = [('p1', '250,81 94,165.5 250,249.5', -40, -60), ('p2', '94,165.5 94,334.5 250,249.5', -70, 0),
          ('p3', '94,334.5 250,418 250,249.5', -40, 60), ('p4', '250,418 406,334.5 250,249.5', 40, 60)]
def stage(k):  # k = 1..5: pieces 1..k-1 settled, piece k arriving
    s = '<svg class="stage%s" viewBox="84 72 332 356" aria-hidden="true">%s' % (' stage--done' if k == 5 else '', SLOTS)
    for i, (cls, pts, dx, dy) in enumerate(PIECES, 1):
        if i < k: s += '<polygon class="pc %s" points="%s"/>' % (cls, pts)
        elif i == k: s += '<polygon class="pc %s is-new" style="--i:%d;--dx:%dpx;--dy:%dpx" points="%s"/>' % (cls, i - 1, dx, dy, pts)
    if k == 5: s += '<circle class="pc pd is-new" style="--i:4;--dx:0px;--dy:-90px" cx="328" cy="165.5" r="35"/>'
    return s + '</svg>'

def b_steps(b):
    assert len(b['steps']) == 5, b['title']
    lis = ''
    for i, (t, tx, out) in enumerate(b['steps'], 1):
        lis += ('<li class="step">%s<span class="step__num">Adım %d</span><h3 class="step__title">%s</h3><p class="step__text">%s</p>'
                '<span class="step__out">%s%s</span></li>') % (stage(i), i, t, tx, ico('file-check'), out)
    assure = ('<div class="assure">%s<p>%s</p></div>' % (ico('shield-check'), b['assure'])) if b.get('assure') else ''
    return '%s<ol class="steps" id="steps">%s</ol>%s' % (sec_head(b['title'], b.get('intro', ''), b.get('kicker', ''), b.get('id') and b['id'] + 'T'), lis, assure)

def b_article(b):
    toc = ''.join('<li><a href="#%s">%s</a></li>' % (s['id'], s['title']) for s in b['sections'])
    secs = ''
    for i, s in enumerate(b['sections'], 1):
        secs += '<section id="%s" aria-labelledby="%s-h"><h2 id="%s-h"><span class="next__num" aria-hidden="true">%d</span>%s</h2>%s</section>' % (s['id'], s['id'], s['id'], i, s['title'], s['html'])
    lead = ('<p class="lead-in">%s</p>' % b['lead']) if b.get('lead') else ''
    return '%s<div class="article"><nav class="toc" aria-label="İçindekiler"><p class="toc__title">Bu sayfada</p><ol>%s</ol></nav><div class="prose">%s</div></div>' % (lead, toc, secs)

def b_faq(b):
    items = ''.join('<details><summary>%s</summary><div class="faq__a"><p>%s</p></div></details>' % (q, a) for q, a in b['items'])
    return '%s<div class="faq">%s</div>' % (sec_head(b.get('title', 'Sık sorulan sorular'), b.get('intro', ''), '', b.get('id') and b['id'] + 'T'), items)

def b_related(b):
    cs = ''
    for icon, title, text, href in b['items']:
        cs += ('<a class="lane lane--info bevel" href="%s"><span class="corner-dot lane__dot" aria-hidden="true"></span>'
               '<div class="lane__top"><span class="hexbadge" aria-hidden="true">%s</span></div><h3 class="lane__title">%s</h3>'
               '<p class="lane__text">%s</p><span class="lane__go">Sayfaya git%s</span></a>') % (href, ico(icon), title, text, ico('arrow-right'))
    return '%s<div class="cards">%s</div>' % (sec_head(b.get('title', 'Birlikte okuyabileceğin sayfalar'), b.get('intro', ''), '', b.get('id') and b['id'] + 'T'), cs)

def b_offices(b):
    cs = ''
    for city, district, addr, extra in b['items']:
        cs += ('<div class="dest office bevel"><span class="hexbadge" aria-hidden="true">%s</span><h3 class="office__city">%s</h3><p class="dest__tags">%s</p>'
               '<p class="office__row">%s<span>%s</span></p><p class="office__row">%s<span>%s</span></p></div>') % (
               ico('map-pin'), city, district, ico('building-2'), addr, ico('clock'), extra)
    return '%s<div class="offices">%s</div>' % (sec_head(b['title'], b.get('intro', ''), b.get('kicker', ''), b.get('id') and b['id'] + 'T'), cs)

def b_routes(b):
    cols = ''
    for title, links in b['groups']:
        cols += '<div><h3 class="routes__title">%s</h3><ul>%s</ul></div>' % (title, ''.join('<li><a href="%s">%s%s</a></li>' % (h, l, ico('arrow-right')) for l, h in links))
    return '%s<div class="routes">%s</div>' % (sec_head(b['title'], b.get('intro', ''), b.get('kicker', ''), b.get('id') and b['id'] + 'T'), cols)

def b_form(pg):
    f = form_src
    f = f.replace('<div class="field is-error">', '<div class="field">').replace(' value="0532 41"', '').replace(' aria-invalid="true"', '')
    if pg.get('program'):
        f = f.replace('<option>%s</option>' % pg['program'], '<option selected>%s</option>' % pg['program'], 1)
    if pg.get('country'):
        f = f.replace('<option>%s</option>' % pg['country'], '<option selected>%s</option>' % pg['country'], 1)
    fm = pg['form']
    return '''<section class="section section--lead" id="form" aria-labelledby="formHeading">
    <div class="wrap lead">
      <div class="lead__intro">
        <h2 class="h2" id="formHeading">%s</h2>
        <p class="lead__lede">%s</p>
        <h3 class="lead__sub">Sonra ne olacak?</h3>
        <ol class="next">
          <li><span class="next__num">1</span><p>Danışmanın seni arar; hedefini, bütçeni ve takvimini dinler.</p></li>
          <li><span class="next__num">2</span><p>%s</p></li>
          <li><span class="next__num">3</span><p>%s</p></li>
        </ol>
        <div class="alt-contact">
          <p class="alt-contact__title">Formla uğraşmak istemiyor musun?</p>
          <a class="alt-link" href="tel:+902129092034">%s<span><strong>0212 909 20 34</strong>, hafta içi 09:00-18:30</span></a>
          <p class="alt-link">%s<span>WhatsApp: <span class="veri">[veri: WhatsApp hattı]</span></span></p>
          <p class="alt-link">%s<span>İstanbul, Ankara, İzmir, Bursa, Antalya ve Adana’da ofis; çevrimiçi görüşme de olur. <a href="%siletisim/">Ofisleri gör</a></span></p>
        </div>
        <div class="lead__photo" aria-hidden="true">
          <div class="cphoto"><img src="https://images.unsplash.com/%s?auto=format&amp;fit=crop&amp;w=1600&amp;q=80" alt="" width="1600" height="1067" loading="lazy"></div>
          <span class="cphoto__dot"></span>
        </div>
      </div>
      <div>
        %s
        %s
      </div>
    </div>
  </section>''' % (fm['h2'], fm['lede'], fm.get('n2', 'Ön görüşmeyi ofiste ya da çevrimiçi yaparsınız. Ailen de katılabilir.'),
                   fm.get('n3', 'Yazılı ön planını alırsın: seçenekler, bütçe aralığı ve takvim.'),
                   ico('phone'), ico('message-circle'), ico('map-pin'), P, fm.get('photo', pg['photo']), f, success_html)

BLOCK = {'facts': b_facts, 'cards': b_cards, 'dests': b_dests, 'cost': b_cost, 'steps': b_steps, 'article': b_article,
         'faq': b_faq, 'related': b_related, 'offices': b_offices, 'routes': b_routes}
DARK = {'dests', 'steps', 'offices'}

def render_blocks(pg):
    out = []
    prev_dark = True  # hero is dark
    blocks = pg['blocks']
    i = 0
    kinds = [b['kind'] for b in blocks]
    # group consecutive light blocks that belong together: facts + article/cards share one section
    sections = []
    for b in blocks:
        k = b['kind']
        dark = k in DARK
        if sections and not dark and not sections[-1]['dark'] and b.get('join'):
            sections[-1]['blocks'].append(b)
        else:
            sections.append({'dark': dark, 'blocks': [b]})
    prev = True
    for s in sections:
        assert not (s['dark'] and prev), 'two dark bands in a row on %s' % pg['path']
        prev = s['dark']
    assert not prev or True
    for n, s in enumerate(sections):
        inner = ''.join(BLOCK[b['kind']](b) + '\n' for b in s['blocks'])
        first = s['blocks'][0]
        sid = first.get('id')
        label = ' id="%s"' % sid if sid else ''
        lab = ''
        if sid and first['kind'] in ('cards', 'dests', 'cost', 'steps', 'faq', 'related', 'offices', 'routes'):
            lab = ' aria-labelledby="%sT"' % sid
        if s['dark']:
            # tinted band (kept the old key "dark"): steps on mint, country tiles on peach, offices on mint
            tint = 'section--peach' if first['kind'] == 'dests' else 'section--mint'
            out.append('<section class="section %s"%s%s><div class="wrap">%s</div></section>' % (tint, label, lab, inner))
        else:
            out.append('<section class="section"%s%s><div class="wrap">%s</div></section>' % (label, lab, inner))
    return '\n\n  '.join(out)

def page_html(pg):
    path = pg['path']
    url = P + path
    crumbs = [('Ana sayfa', P)] + pg['crumbs']
    cl = ''
    for i, (lab, href) in enumerate(crumbs):
        if i == len(crumbs) - 1: cl += '<li><span aria-current="page">%s</span></li>' % lab
        elif href is None: cl += '<li><span>%s</span></li>' % lab
        else: cl += '<li><a href="%s">%s</a></li>' % (href, lab)
    flag = ''
    if pg.get('flag'):
        flag = '<div class="hero__flag">%s</div>' % flagcube(pg['flag'])
    chips = ''
    if pg.get('chips'):
        chips = '<div class="hero-chips">%s</div>' % ''.join('<span class="hero-chip">%s%s</span>' % (ico(i), t) for i, t in pg['chips'])
    cta2 = pg.get('cta2', ('Ayrıntılara geç', '#icerik'))
    hero = '''<section class="hero hero--inner" aria-labelledby="heroTitle">
    <div class="wrap hero__grid">
      <div class="hero__copy">
        <nav aria-label="Sayfa yolu"><ol class="crumbs">%s</ol></nav>
        <p class="kicker">%s</p>
        <h1 class="hero__title" id="heroTitle">%s</h1>
        <p class="hero__lede">%s</p>
        <div class="hero__actions">
          <a class="btn btn--primary btn--lg" href="#form">Ücretsiz danışmanlık al</a>
          <a class="btn btn--ghost btn--lg" href="%s">%s</a>
        </div>
        %s
        <div class="trust"><span class="trust__item">%s ICEF akrediteli ajans, IAS #7081</span></div>
      </div>
      <div class="hero__visual">
        %s
        %s
      </div>
    </div>
  </section>''' % (cl, pg['kicker'], pg['h1'], pg['lede'], cta2[1], cta2[0], chips, ico('badge-check'), flag, hero_mark(pg['photo'], pg['photo_alt']))
    body = render_blocks(pg)
    return page_shell(pg['title'], pg['meta'], pg.get('nav'), hero, body, b_form(pg), url)

def head(title, meta):
    # identical font / icon / Tailwind loading to the homepage; stylesheet copy of the homepage CSS first
    return '''<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="only light">
<title>%s | Campus Global (Yön B · Küp)</title>
<meta name="description" content="%s">
<script>document.documentElement.classList.add('js');</script>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400..800&display=swap">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/lipis/flag-icons@7/css/flag-icons.min.css">
<link rel="stylesheet" href="%sassets/site.css">
<link rel="stylesheet" href="%sassets/inner.css">
<script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
%s
</head>
<body id="top">''' % (e(title), e(meta), P, P, tw_theme)

TAIL = '''
<script src="https://unpkg.com/lucide@1.66.0/dist/umd/lucide.min.js"></script>
<script src="%sassets/site.js"></script>
<script src="%sassets/inner.js"></script>
</body>
</html>
''' % (P, P)

def page_shell(title, meta, nav, hero, body, form, url):
    return '%s\n%s\n\n<main id="main">\n\n  %s\n\n  %s\n\n  %s\n\n</main>\n\n%s\n%s' % (
        head(title, meta), header_for(nav), hero, body, form, footer, TAIL)

def write(path, content):
    full = os.path.join(SITE, path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    assert '\u2014' not in content, 'em dash in ' + path
    open(full, 'w', encoding='utf8').write(content)

if __name__ == '__main__':
    for pg in PAGES:
        write(pg['path'] + 'index.html', page_html(pg))
    from content import NOT_FOUND
    pg = NOT_FOUND
    crumbs = ''
    hero = '''<section class="hero hero--inner" aria-labelledby="heroTitle">
    <div class="wrap hero__grid">
      <div class="hero__copy">
        <p class="kicker">404 · Önizleme</p>
        <h1 class="hero__title" id="heroTitle">%s</h1>
        <p class="hero__lede">%s</p>
        <div class="hero__actions">
          <a class="btn btn--primary btn--lg" href="%s">Ana sayfaya dön</a>
          <a class="btn btn--ghost btn--lg" href="#sayfalar">Hazır sayfalara bak</a>
        </div>
      </div>
      <div class="hero__visual">%s</div>
    </div>
  </section>''' % (pg['h1'], pg['lede'], P, hero_mark(pg['photo'], pg['photo_alt']).replace('<circle class="hm-dot" cx="416.5" cy="184.75" r="44" fill="#FFFFFF"/>', '<circle class="hm-dot" cx="416.5" cy="184.75" r="44" fill="#FFFFFF"/>'))
    body = '<section class="section" id="sayfalar" aria-labelledby="sayfalarT"><div class="wrap">%s</div></section>' % b_routes(pg['routes'])
    html404 = '%s\n%s\n\n<main id="main">\n\n  %s\n\n  %s\n\n</main>\n\n%s\n%s' % (head(pg['title'], pg['meta']), header_for(None), hero, body, footer.replace('href="#form"', 'href="%siletisim/#form"' % P), TAIL)
    html404 = html404.replace('href="#form"', 'href="%siletisim/#form"' % P)
    write('404.html', html404)
    print('built', len(PAGES) + 1, 'pages')
