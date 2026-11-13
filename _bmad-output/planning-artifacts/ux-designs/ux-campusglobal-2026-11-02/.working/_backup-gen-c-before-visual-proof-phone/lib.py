"""Direction C (Hikaye) inner page generator: shell extraction, href rewrite, components, story library."""
import json
import pathlib
import re

BASE = pathlib.Path(__file__).resolve().parent
PROJECT = BASE.parent.parent
SITE = PROJECT / 'mockups' / 'site' / 'c-hikaye'
ORIG = (BASE / 'home.orig.html').read_text(encoding='utf-8')
PFX = '/c-hikaye/'

# ---------------------------------------------------------------------------
# Route helpers
# ---------------------------------------------------------------------------
PROG_ROUTE = {
    'dil': PFX + 'dil-okullari/hub/',
    'universite': PFX + 'universite/hub/',
    'yukseklisans': PFX + 'yuksek-lisans/hub/',
    'lise': PFX + 'lise/overview/',
    'yazokulu': PFX + 'yaz-okulu/ingiltere/',
    'workandtravel': PFX + 'work-travel/overview/',
}
TEXT_ROUTE = {
    'Work &amp; Study': PFX + 'work-study/overview/',
    'Diploma &amp; sertifika': PFX + 'sertifika/hub/',
    'Diploma &amp; sertifika, Teach in USA': PFX + 'sertifika/hub/',
    'Teach in USA': PFX + 'sertifika/hub/',
    'Sınav hazırlık': PFX + 'dil-okullari/ielts-kurs/',
    'Sınav hazırlık: IELTS, TOEFL iBT, SAT, GRE / GMAT': PFX + 'dil-okullari/ielts-kurs/',
    'sınav hazırlığı': PFX + 'dil-okullari/ielts-kurs/',
    'İngiltere’de dil okulu fiyatları': PFX + 'dil-okullari/ingiltere/',
    'Almanya’da üniversite başvurusu': PFX + 'universite/almanya/',
    'IELTS sınav hazırlığı': PFX + 'dil-okullari/ielts-kurs/',
    'ABD’de yüksek lisans başvurusu': PFX + 'yuksek-lisans/abd/',
}
COUNTRY_ROUTE = {
    'Almanya': PFX + 'universite/almanya/',
    'İngiltere': PFX + 'dil-okullari/ingiltere/',
    'Malta': PFX + 'dil-okullari/malta/',
    'İrlanda': PFX + 'dil-okullari/irlanda/',
    'Kanada': PFX + 'dil-okullari/kanada/',
    'Amerika': PFX + 'yuksek-lisans/abd/',
    'Hollanda': PFX + 'universite/hollanda/',
    'İtalya': PFX + 'universite/italya/',
    'Polonya': PFX + 'universite/polonya/',
    'Macaristan': PFX + 'universite/macaristan/',
    'Avustralya': PFX + 'dil-okullari/avustralya/',
    'Dubai': PFX + 'dil-okullari/dubai/',
    'Fransa': PFX + 'dil-okullari/fransa/',
    'İspanya': PFX + 'dil-okullari/ispanya/',
    'Güney Afrika': PFX + 'dil-okullari/guney-afrika/',
}


def strip_tags(s):
    return re.sub(r'<[^>]+>', '', s).strip()


def rewrite_hrefs(frag):
    """Only href values of internal links change. Everything else stays byte-identical."""
    # 1. anchors that point to the program chooser
    def prog_anchor(m):
        attrs1, attrs2, inner = m.group(1), m.group(2), m.group(3)
        whole_attrs = attrs1 + attrs2
        dp = re.search(r'data-program="([a-z]+)"', whole_attrs)
        if dp and dp.group(1) in PROG_ROUTE:
            route = PROG_ROUTE[dp.group(1)]
        else:
            txt = strip_tags(inner)
            if txt not in TEXT_ROUTE:
                return m.group(0)
            route = TEXT_ROUTE[txt]
        return '<a%shref="%s"%s>%s</a>' % (attrs1, route, attrs2, inner)
    frag = re.sub(r'<a\b([^>]*?)href="#yolunu-sec"([^>]*)>(.*?)</a>', prog_anchor, frag, flags=re.S)

    # 2. country tiles
    def dest_anchor(m):
        inner = m.group(1)
        name = strip_tags(re.search(r'<span class="dest-name">(.*?)</span>', inner).group(1))
        return '<a class="dest" href="%s">%s</a>' % (COUNTRY_ROUTE[name], inner)
    frag = re.sub(r'<a class="dest" href="#ulkeler">(.*?)</a>', dest_anchor, frag, flags=re.S)

    # 3. footer guides
    def guide_anchor(m):
        txt = m.group(1)
        return '<a href="%s">%s</a>' % (TEXT_ROUTE[txt], txt)
    frag = re.sub(r'<a href="#ulkeler">([^<]+)</a>', guide_anchor, frag)

    # 4. logo
    frag = frag.replace('<a href="#top" class="shrink-0" aria-label="Campus Global ana sayfa">',
                        '<a href="%s" class="shrink-0" aria-label="Campus Global ana sayfa">' % PFX)
    return frag


# ---------------------------------------------------------------------------
# Shell pieces taken verbatim from the homepage
# ---------------------------------------------------------------------------
def _between(s, a, b, include_a=False):
    i = s.index(a)
    j = s.index(b, i + len(a))
    return s[i:j] if include_a else s[i + len(a):j]

CSS = _between(ORIG, '<style type="text/tailwindcss">\n', '\n</style>')
TOP = _between(ORIG, '<a class="skip"', '<main id="main">', include_a=True)
FOOT_AND_UI = _between(ORIG, '<!-- 8. Footer -->', '<script src="https://unpkg.com/lucide', include_a=True)
HOME_SCRIPT = _between(ORIG, '<script>\n(() => {', '</script>', include_a=True) + '</script>'
LUCIDE_TAG = '<script src="https://unpkg.com/lucide@1.66.0/dist/umd/lucide.min.js"></script>'
INTER_LINK = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400..800&amp;text=%E2%82%BA&amp;display=swap">'
assert INTER_LINK in ORIG

INNER_CSS = r'''
/* ======== Inner pages (added on top of the homepage CSS; same tokens) ======== */
@layer components {
  .crumbs ol { display: flex; flex-wrap: wrap; align-items: center; gap: 0.2rem 0.35rem; font-size: 0.8125rem; color: var(--color-ink-700); }
  .crumbs li { display: inline-flex; align-items: center; gap: 0.35rem; }
  .crumbs a { color: var(--color-teal-700); font-weight: 650; }
  .crumbs a:hover { text-decoration: underline; }
  .crumbs [aria-current="page"] { color: var(--color-ink-950); font-weight: 700; }
  .crumbs .lucide { width: 14px; height: 14px; color: var(--color-ink-400); }
  .nav-link[aria-current="page"] { color: var(--color-teal-700); background: var(--color-teal-50); }

  .pill { display: inline-flex; align-items: center; gap: 0.4rem; width: fit-content; padding: 0.22rem 0.75rem; border-radius: 999px; background: var(--color-teal-400); color: var(--color-ink-950); font-size: 0.8125rem; font-weight: 750; }
  .pill .lucide { width: 1em; height: 1em; }

  .sec-head { max-width: 46rem; }
  .soft-panel + .soft-panel { margin-top: 1rem; }
  .topic { padding: 1.2rem 1.25rem 1.3rem; border-radius: 24px; background: #FFFFFF; box-shadow: 0 0 0 1px var(--color-ink-100); }
  .soft-panel .topic { box-shadow: 0 0 0 1px var(--color-teal-100); }
  .topic .done-icon { width: 44px; height: 44px; }
  .topic-list { margin-top: 0.7rem; display: grid; gap: 0.35rem; font-size: 0.95rem; color: var(--color-ink-700); }
  .topic-list li { display: flex; gap: 0.5rem; align-items: flex-start; }
  .topic-list .lucide { margin-top: 0.22em; color: var(--color-teal-700); width: 1em; height: 1em; }

  .cost { overflow: hidden; border-radius: 26px; background: #FFFFFF; box-shadow: var(--shadow-sticker), 0 0 0 1px var(--color-ink-100); }
  .cost-head { display: flex; align-items: center; gap: 0.6rem; padding: 0.95rem 1.25rem; background: var(--color-teal-400); color: var(--color-ink-950); font-weight: 800; font-stretch: 90%; font-size: 1.125rem; }
  .cost-row { display: grid; gap: 0.3rem 1.25rem; padding: 0.95rem 1.25rem; border-top: 1px dashed var(--color-teal-200); }
  .cost-row:first-of-type { border-top: 0; }
  @media (min-width: 768px) { .cost-row { grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr); align-items: center; } }
  .cost-label { font-weight: 720; }
  .cost-note { display: block; margin-top: 0.1rem; font-size: 0.875rem; font-weight: 500; color: var(--color-ink-700); }
  .cost-foot { padding: 0.85rem 1.25rem 1rem; background: var(--color-teal-50); font-size: 0.9375rem; color: var(--color-teal-800); font-weight: 620; display: flex; gap: 0.55rem; align-items: flex-start; }
  .cost-foot .lucide { margin-top: 0.2em; }

  .faq { display: grid; gap: 1rem; padding: 0.9rem 0.9rem 1.3rem; }
  @media (min-width: 768px) { .faq { padding: 1.1rem 1.4rem 1.6rem; } }
  .faq-item { display: grid; gap: 0.5rem; }
  .faq-item > summary { list-style: none; cursor: pointer; justify-self: end; max-width: 94%; display: flex; align-items: flex-start; gap: 0.6rem; padding: 0.7rem 0.95rem; border-radius: 20px 20px 6px 20px; background: var(--color-teal-400); color: var(--color-ink-950); font-weight: 640; line-height: 1.4; }
  .faq-item > summary::-webkit-details-marker { display: none; }
  .faq-item > summary .lucide { margin-top: 0.14em; transition: transform 0.2s var(--ease-soft); }
  .faq-item[open] > summary .lucide { transform: rotate(180deg); }
  .faq-a { display: flex; align-items: flex-end; gap: 0.5rem; max-width: 94%; animation: rise 0.3s var(--ease-soft); }
  .faq-a img { flex: none; width: 30px; height: 30px; padding: 3px; border-radius: 999px; background: #FFFFFF; box-shadow: 0 0 0 1px var(--color-teal-100); }
  .faq-a p { padding: 0.7rem 0.95rem; border-radius: 20px 20px 20px 6px; background: var(--color-ink-50); font-size: 0.98rem; line-height: 1.45; }

  .rel { display: flex; height: 100%; gap: 0.85rem; align-items: flex-start; padding: 1.05rem 1.1rem; border-radius: 22px; background: #FFFFFF; box-shadow: 0 0 0 1px var(--color-ink-100); transition: transform 0.22s var(--ease-soft), box-shadow 0.22s; }
  .rel:hover { transform: translateY(-3px); box-shadow: 0 0 0 1px var(--color-teal-200), var(--shadow-lift); }
  .rel-ico { display: grid; flex: none; place-items: center; width: 42px; height: 42px; border-radius: 999px; background: var(--color-teal-100); color: var(--color-teal-800); }
  .rel-title { display: block; font-weight: 740; line-height: 1.25; }
  .rel-text { display: block; margin-top: 0.2rem; font-size: 0.9rem; line-height: 1.4; color: var(--color-ink-700); }
  .rel-go { display: inline-flex; align-items: center; gap: 0.3rem; margin-top: 0.5rem; font-size: 0.875rem; font-weight: 700; color: var(--color-teal-700); }

  .office { padding: 1.15rem 1.25rem; border-radius: 24px; background: #FFFFFF; box-shadow: 0 0 0 1px var(--color-teal-100); }
  .office dl { display: grid; gap: 0.5rem; margin-top: 0.8rem; font-size: 0.95rem; }
  .office dt { font-size: 0.75rem; font-weight: 720; letter-spacing: 0.02em; color: var(--color-ink-700); }
  .office dd { display: flex; gap: 0.5rem; align-items: flex-start; font-weight: 600; }
  .office dd .lucide { margin-top: 0.2em; color: var(--color-teal-700); }

  .mini-stories { display: flex; align-items: center; gap: 0.5rem; }
  .step-strip { counter-reset: s; display: grid; gap: 0.75rem; }
  .step-strip li { display: flex; gap: 0.8rem; align-items: flex-start; }
}
'''

# ---------------------------------------------------------------------------
# JS: the homepage script with guarded patches
# ---------------------------------------------------------------------------
def _patch(src, old, new, count=1):
    assert src.count(old) == count, ('patch target count', old, src.count(old))
    return src.replace(old, new)


def build_site_js():
    js = HOME_SCRIPT
    # strip the <script> wrapper
    assert js.startswith('<script>\n') and js.endswith('</script>')
    js = js[len('<script>\n'):-len('</script>')]
    js = _patch(js, "  const STORIES = [\n", "  const STORIES = (window.CG_STORIES && window.CG_STORIES.length) ? window.CG_STORIES : [\n")
    # The ask form: inner pages without the short form fall back to the full form.
    js = _patch(js, "goTo('#soru', '#q-name')", "goTo(...askTarget())", count=3)
    js = _patch(js, "  /* ---------- Small helpers ---------- */\n",
                "  /* ---------- Small helpers ---------- */\n"
                "  const askTarget = () => ($('#soru') ? ['#soru', '#q-name'] : ['#ucretsiz-danismanlik', '#f-name']);\n"
                "  const parentIdx = () => Math.max(0, STORIES.findIndex(s => s.parent));\n")
    # Only the homepage lane chooser carries data-program.
    js = _patch(js, "    $$('.poll-opt').forEach(b => {\n      const on = b.dataset.program === state.program;",
                "    $$('.poll-opt[data-program]').forEach(b => {\n      const on = b.dataset.program === state.program;")
    js = _patch(js, "  $$('.poll-opt').forEach(b => b.addEventListener('click', () => setProgram(b.dataset.program)));",
                "  $$('.poll-opt[data-program]').forEach(b => b.addEventListener('click', () => setProgram(b.dataset.program)));")
    js = _patch(js, "openViewer(state.who === 'parent' ? 7 : 0, 0, b)", "openViewer(state.who === 'parent' ? parentIdx() : 0, 0, b)")
    js = _patch(js, "  /* ---------- Boot ---------- */\n  icons();\n  initHero();\n  railArrows();\n",
                r'''  /* ---------- Inner pages: sub-choosers, page prefill ---------- */
  $$('[data-choices]').forEach(group => {
    const opts = $$('[data-choice]', group);
    opts.forEach(b => b.addEventListener('click', () => {
      const on = b.getAttribute('aria-pressed') !== 'true';
      opts.forEach(o => {
        const pressed = o === b && on;
        o.setAttribute('aria-pressed', String(pressed));
        const d = document.getElementById(o.getAttribute('aria-controls'));
        if (d) d.hidden = !pressed;
      });
    }));
  });
  const PAGE = window.CG_PAGE || {};
  if (PAGE.program) setProgram(PAGE.program);
  if (PAGE.country) setCountry(PAGE.country);
  if (PAGE.who) setWho(PAGE.who);

  /* ---------- Boot ---------- */
  icons();
  initHero();
  railArrows();
''')
    # Guards: elements that only exist on some pages.
    js = _patch(js, "  $('#viewer-prev').addEventListener('click', () => viewerPlayer && viewerPlayer.prevStory());\n  $('#viewer-next').addEventListener('click', () => viewerPlayer && viewerPlayer.nextStory());\n  viewer.addEventListener('click', e => { if (e.target === viewer) closeViewer(); });\n",
                "  const vPrev = $('#viewer-prev'), vNext = $('#viewer-next');\n  if (vPrev) vPrev.addEventListener('click', () => viewerPlayer && viewerPlayer.prevStory());\n  if (vNext) vNext.addEventListener('click', () => viewerPlayer && viewerPlayer.nextStory());\n  if (viewer) viewer.addEventListener('click', e => { if (e.target === viewer) closeViewer(); });\n")
    js = _patch(js, "    if (viewer.hidden || !viewerPlayer) return;", "    if (!viewer || viewer.hidden || !viewerPlayer) return;")
    js = _patch(js, "    if (!mnav || mnav.hidden === !open) return;", "    if (!mnav || !menuBtn || mnav.hidden === !open) return;")
    js = _patch(js, "    $('#mnav-close').addEventListener('click', () => { setMenu(false); menuBtn.focus(); });",
                "    const mclose = $('#mnav-close');\n    if (mclose) mclose.addEventListener('click', () => { setMenu(false); if (menuBtn) menuBtn.focus(); });")
    js = _patch(js, "      if (e.key === 'Escape') { setMenu(false); menuBtn.focus(); }", "      if (e.key === 'Escape') { setMenu(false); if (menuBtn) menuBtn.focus(); }")
    js = _patch(js, "  const ctaIO = new IntersectionObserver(", "  if (!('IntersectionObserver' in window)) { window.IntersectionObserver = function () { this.observe = this.unobserve = this.disconnect = function () {}; }; }\n  const ctaIO = new IntersectionObserver(")
    return '/* Campus Global, direction C. Derived from the homepage script (same behaviour); guarded for inner pages. */\n' + js.lstrip('\n')


# ---------------------------------------------------------------------------
# Small HTML helpers
# ---------------------------------------------------------------------------
def ph(t):
    return '<span class="ph">[veri: %s]</span>' % t


def ic(name, cls=''):
    if cls:
        return '<i data-lucide="%s" class="%s"></i>' % (name, cls)
    return '<i data-lucide="%s"></i>' % name


def attr(s):
    return s.replace('&', '&amp;').replace('"', '&quot;')


# ---------------------------------------------------------------------------
# Story library (photos are the same verified Unsplash samples as the homepage)
# ---------------------------------------------------------------------------
U = 'https://images.unsplash.com/%s?auto=format&fit=crop&w=720&h=1280&q=80'

PHOTO = {
    'de1': ('photo-1560969184-10fe8719e047', 'Örnek görsel: Berlin’de Brandenburg Kapısı’na doğru yürüyen genç bir kadın'),
    'de2': ('photo-1657804121031-d309818fd20c', 'Örnek görsel: Berlin’de televizyon kulesine uzanan bir caddede yürüyen biri'),
    'de3': ('photo-1642764984351-0bc68da72f5a', 'Örnek görsel: Akşamüstü Brandenburg Kapısı önünde toplanan insanlar'),
    'mt1': ('photo-1736531966731-13a77c33b61b', 'Örnek görsel: Malta’da limana bakan bir terasta oturan genç bir kadın'),
    'mt2': ('photo-1736531966511-181b82f3c238', 'Örnek görsel: Deniz kenarındaki masalarda oturan insanlar, karşıda Valletta'),
    'mt3': ('photo-1603287208750-496eec1bd190', 'Örnek görsel: Denize inen bir patika'),
    'gb1': ('photo-1686002359940-6a51b0d64f68', 'Örnek görsel: Londra’da Millennium Köprüsü’nde sırt çantalı bir öğrenci'),
    'gb2': ('photo-1784359065403-93da31c36115', 'Örnek görsel: Kalabalık bir kütüphane okuma salonunda çalışan öğrenciler'),
    'gb3': ('photo-1470215645605-f2afbb72eedb', 'Örnek görsel: Londra’da kırmızı çift katlı otobüs ve Big Ben'),
    'su1': ('photo-1563902242731-bcde8ffa1d36', 'Örnek görsel: Yan yana oturup gülümseyen bir grup genç'),
    'su2': ('photo-1571260899304-425eee4c7efc', 'Örnek görsel: Sınıfta kitaplarını taşıyan gülümseyen bir öğrenci'),
    'su3': ('photo-1758272960336-e304478e50de', 'Örnek görsel: Kamp ateşi başında gitar çalıp gülen gençler'),
    'nl1': ('photo-1541687664971-639c2f8b63f3', 'Örnek görsel: Kanal kenarındaki evlerin önünde bisiklet süren iki genç'),
    'nl2': ('photo-1584003564911-a7a321c84e1c', 'Örnek görsel: Amsterdam’da kanal üzerindeki köprüye park edilmiş bisikletler'),
    'nl3': ('photo-1588777930357-fb171e43f7ae', 'Örnek görsel: Şehirde bisikletle giden insanlar'),
    'ie1': ('photo-1788108621597-1b88834d2adb', 'Örnek görsel: Gün batımında Dublin’de Ha’penny Köprüsü ve Liffey Nehri'),
    'ie2': ('photo-1779551252876-28ec710ed5b9', 'Örnek görsel: Renkli bayraklarla süslü, kafeleri olan tarihi bir sokak'),
    'ie3': ('photo-1776109205667-087e5e19bae2', 'Örnek görsel: Sütunlu tarihi bir bina ve önündeki çimenlik'),
    'us1': ('photo-1522199873717-bc67b1a5e32b', 'Örnek görsel: Havalimanında uçuş tablosuna bakan sırt çantalı bir genç'),
    'us2': ('photo-1790337430830-2b53a4697f72', 'Örnek görsel: Arkada New York silüeti, iskelede duran gençler'),
    'us3': ('photo-1528916451049-e5d097b61db2', 'Örnek görsel: New York’ta Empire State binasına bakıp kollarını açan iki genç kadın'),
    'pa1': ('photo-1534818113099-dbe2b2e800ae', 'Örnek görsel: Sarılan, gülümseyen bir kadın ve çocuk'),
    'pa2': ('photo-1687992176093-6417a93fa3d0', 'Örnek görsel: Havalimanında yan yana yürüyen iki kişi'),
}
# rail thumbnails: first slide photo, square crop (the Malta thumb keeps the homepage focal point)
THUMB_EXTRA = {'mt1': '&crop=focalpoint&fp-x=0.72&fp-y=0.66'}


def photo_url(key, w, h):
    pid = PHOTO[key][0]
    extra = THUMB_EXTRA.get(key, '') if w == 200 else ''
    return 'https://images.unsplash.com/%s?auto=format&fit=crop%s&w=%d&h=%d&q=80' % (pid, extra, w, h)


def slide(photo, kicker, title, ph_text, end=False):
    d = {'img': U % PHOTO[photo][0], 'alt': PHOTO[photo][1], 'kicker': kicker, 'title': title, 'ph': ph_text}
    if end:
        d['end'] = True
    return d


def story(label, sub2, sub, place, flag, fp, fc, slides, parent=False):
    """label/sub2: rail caption (two lines); sub: player sub line."""
    d = {'sub': sub, 'place': place, 'flag': flag, 'formProgram': fp, 'formCountry': fc, 'slides': slides}
    if parent:
        d['parent'] = True
    d['_rail'] = (label, sub2, slides_key(slides))
    return d


def slides_key(slides):
    return slides[0]


def S3(p1, p2, p3, ph1, ph2, ph3, k=('Başlarken', 'Süreçte', 'Şimdi'), t=('İlk endişesi neydi?', 'Neyi birlikte çözdük?', 'Bugün ne diyor?')):
    return [slide(p1, k[0], t[0], ph1), slide(p2, k[1], t[1], ph2), slide(p3, k[2], t[2], ph3, end=True)]


def first_photo_key(st):
    for k, (pid, alt) in PHOTO.items():
        if U % pid == st['slides'][0]['img']:
            return k
    raise KeyError


STORIES = {}


def reg(key, label, sub2, sub, place, flag, fp, fc, slides, parent=False):
    d = {'sub': sub, 'place': place, 'flag': flag, 'formProgram': fp, 'formCountry': fc, 'slides': slides}
    if parent:
        d['parent'] = True
    STORIES[key] = {'data': d, 'label': label, 'sub2': sub2}


reg('de_lisans', 'Almanya', 'Lisans', 'Almanya, lisans', 'Almanya', 'de', 'universite', 'Almanya',
    S3('de1', 'de2', 'de3', '[veri: öğrencinin ilk endişesi]', '[veri: Studienkolleg ya da doğrudan giriş, blokaj hesabı, vize]', '[veri: öğrenci yorumu]'))
reg('mt_dil', 'Malta', 'Dil okulu', 'Malta, dil okulu', 'Malta', 'mt', 'dil', 'Malta',
    S3('mt1', 'mt2', 'mt3', '[veri: öğrencinin ilk endişesi]', '[veri: okul, konaklama ve vize adımları]', '[veri: öğrenci yorumu]'))
reg('gb_yl', 'İngiltere', 'Yüksek lisans', 'İngiltere, yüksek lisans', 'İngiltere', 'gb', 'yukseklisans', 'İngiltere',
    S3('gb1', 'gb2', 'gb3', '[veri: öğrencinin ilk endişesi]', '[veri: IELTS hedefi, başvuru ve essay turları]', '[veri: öğrenci yorumu]'))
reg('yaz', 'Yaz okulu', 'Yaz dönemi', 'Yaz okulu', 'Yaz okulu', '', 'yazokulu', '',
    S3('su1', 'su2', 'su3', '[veri: öğrencinin ilk endişesi]', '[veri: okul, konaklama ve günlük program]', '[veri: öğrenci yorumu]'))
reg('nl_lisans', 'Hollanda', 'Lisans', 'Hollanda, lisans', 'Hollanda', 'nl', 'universite', 'Hollanda',
    S3('nl1', 'nl2', 'nl3', '[veri: öğrencinin ilk endişesi]', '[veri: Studielink başvurusu, research ya da UAS seçimi]', '[veri: öğrenci yorumu]'))
reg('ie_dil', 'İrlanda', 'Dil okulu', 'İrlanda, dil okulu', 'İrlanda', 'ie', 'dil', 'İrlanda',
    S3('ie1', 'ie2', 'ie3', '[veri: öğrencinin ilk endişesi]', '[veri: dil okulu, konaklama ve vize adımları]', '[veri: öğrenci yorumu]'))
reg('us_wt', 'Amerika', 'Work & Travel', 'Amerika, Work & Travel', 'Amerika', 'us', 'workandtravel', 'Amerika',
    S3('us1', 'us2', 'us3', '[veri: öğrencinin ilk endişesi]', '[veri: iş yeri, vize ve uçuş adımları]', '[veri: öğrenci yorumu]'))
reg('veli', 'Veli gözüyle', 'Aileler', 'Veli gözüyle', 'Veli gözüyle', '', '', '',
    S3('pa1', 'pa2', 'pa1', '[veri: velinin ilk sorusu]', '[veri: velinin süreçte sorduğu konular]', '[veri: veli yorumu]',
       t=('İlk sorusu neydi?', 'Neyi bilmek istedi?', 'Bugün ne diyor?')), parent=True)
# program-relevant variants (same sample photos, program-specific captions)
reg('gb_dil', 'İngiltere', 'Dil okulu', 'İngiltere, dil okulu', 'İngiltere', 'gb', 'dil', 'İngiltere',
    S3('gb1', 'gb3', 'gb2', '[veri: öğrencinin ilk endişesi]', '[veri: okul, şehir ve konaklama seçimi]', '[veri: öğrenci yorumu]'))
reg('gb_lisans', 'İngiltere', 'Lisans', 'İngiltere, lisans', 'İngiltere', 'gb', 'universite', 'İngiltere',
    S3('gb2', 'gb1', 'gb3', '[veri: öğrencinin ilk endişesi]', '[veri: UCAS takvimi, personal statement ve foundation seçimi]', '[veri: öğrenci yorumu]'))
reg('us_yl', 'Amerika', 'Yüksek lisans', 'Amerika, yüksek lisans', 'Amerika', 'us', 'yukseklisans', 'Amerika',
    S3('us3', 'gb2', 'us2', '[veri: öğrencinin ilk endişesi]', '[veri: SOP, GRE / GMAT ve funding adımları]', '[veri: öğrenci yorumu]'))
reg('nl_yl', 'Hollanda', 'Yüksek lisans', 'Hollanda, yüksek lisans', 'Hollanda', 'nl', 'yukseklisans', 'Hollanda',
    S3('nl2', 'gb2', 'nl3', '[veri: öğrencinin ilk endişesi]', '[veri: program seçimi, essay ve belgeler]', '[veri: öğrenci yorumu]'))
reg('lise_us', 'Amerika', 'Lise', 'Amerika, lise', 'Amerika', 'us', 'lise', 'Amerika',
    S3('su2', 'us2', 'pa1', '[veri: öğrencinin ya da velinin ilk endişesi]', '[veri: okul türü, AP ve konaklama seçimi]', '[veri: öğrenci ya da veli yorumu]'))
reg('lise_gb', 'İngiltere', 'Lise', 'İngiltere, lise', 'İngiltere', 'gb', 'lise', 'İngiltere',
    S3('gb2', 'gb1', 'su2', '[veri: öğrencinin ya da velinin ilk endişesi]', '[veri: A-Level ya da IB seçimi ve konaklama]', '[veri: öğrenci ya da veli yorumu]'))
reg('yaz_gb', 'İngiltere', 'Yaz okulu', 'İngiltere, yaz okulu', 'İngiltere', 'gb', 'yazokulu', 'İngiltere',
    S3('su1', 'gb3', 'su3', '[veri: öğrencinin ilk endişesi]', '[veri: şehir, ders ve gezi dengesi]', '[veri: öğrenci yorumu]'))
reg('yaz_mt', 'Malta', 'Yaz okulu', 'Malta, yaz okulu', 'Malta', 'mt', 'yazokulu', 'Malta',
    S3('mt2', 'su2', 'su3', '[veri: öğrencinin ilk endişesi]', '[veri: okul, konaklama ve günlük program]', '[veri: öğrenci yorumu]'))
reg('ser_ca', 'Kanada', 'Sertifika', 'Kanada, sertifika', 'Kanada', 'ca', 'diploma', 'Kanada',
    S3('gb2', 'su2', 'ie3', '[veri: öğrencinin ilk endişesi]', '[veri: college seçimi, PGWP uygunluğu ve co-op]', '[veri: öğrenci yorumu]'))
reg('ser_gb', 'İngiltere', 'Sertifika', 'İngiltere, sertifika', 'İngiltere', 'gb', 'diploma', 'İngiltere',
    S3('gb2', 'gb1', 'gb3', '[veri: öğrencinin ilk endişesi]', '[veri: program tipi, süre ve kabul belgeleri]', '[veri: öğrenci yorumu]'))
reg('ws_mt', 'Malta', 'Work & Study', 'Malta, Work & Study', 'Malta', 'mt', 'workandstudy', 'Malta',
    S3('mt1', 'mt2', 'mt3', '[veri: öğrencinin ilk endişesi]', '[veri: kurs yoğunluğu, konaklama ve çalışma planı]', '[veri: öğrenci yorumu]'))
reg('ws_ie', 'İrlanda', 'Work & Study', 'İrlanda, Work & Study', 'İrlanda', 'ie', 'workandstudy', 'İrlanda',
    S3('ie2', 'ie1', 'ie3', '[veri: öğrencinin ilk endişesi]', '[veri: okul, konaklama ve çalışma planı]', '[veri: öğrenci yorumu]'))
reg('us_wt2', 'Amerika', 'Work & Travel', 'Amerika, Work & Travel', 'Amerika', 'us', 'workandtravel', 'Amerika',
    S3('us1', 'us2', 'us3', '[veri: öğrencinin ilk endişesi]', '[veri: sponsor, iş ve vize adımları]', '[veri: öğrenci yorumu]'))


def stories_for(keys):
    return [STORIES[k] for k in keys]


def stories_json(keys):
    return json.dumps([STORIES[k]['data'] for k in keys], ensure_ascii=False, separators=(',', ':'))


# ---------------------------------------------------------------------------
# Components
# ---------------------------------------------------------------------------
def crumbs(items):
    """items: [(label, href or None), ...] after 'Ana sayfa'."""
    lis = ['<li><a href="%s">Ana sayfa</a></li>' % PFX]
    for i, (label, href) in enumerate(items):
        last = i == len(items) - 1
        if last:
            lis.append('<li>%s<span aria-current="page">%s</span></li>' % (ic('chevron-right'), label))
        elif not href:
            lis.append('<li>%s<span>%s</span></li>' % (ic('chevron-right'), label))
        else:
            lis.append('<li>%s<a href="%s">%s</a></li>' % (ic('chevron-right'), href, label))
    return ('<nav class="crumbs mx-auto max-w-[1200px] px-5 pt-4 md:px-8" aria-label="Sayfa yolu"><ol>%s</ol></nav>\n' % ''.join(lis))


def rail_item(i, key, lazy):
    st = STORIES[key]
    d = st['data']
    first = d['slides'][0]
    pk = None
    for k, (pid, alt) in PHOTO.items():
        if U % pid == first['img']:
            pk = k
            break
    thumb = photo_url(pk, 200, 200)
    return ('<li><button type="button" class="story-btn" data-story="%d" aria-label="%s: hikâyeyi izle (örnek görsel)">'
            '<span class="ring"><span class="ring-inner"><img src="%s" alt="" width="200" height="200"%s></span><span class="ring-badge">örnek</span></span>'
            '<span class="ring-label">%s<span class="ring-sub">%s</span></span></button></li>'
            % (i, attr(d['sub']), thumb.replace('&', '&amp;'), ' loading="lazy"' if lazy else '', st['label'], st['sub2'].replace('&', '&amp;')))


def hero(h1, lead, story_keys, rail_title, trust, pill=None, lead_short=None, micro='İlk görüşme ücretsiz, ofiste ya da online.'):
    items = ''.join(rail_item(i, k, i >= 4) for i, k in enumerate(story_keys))
    pill_html = '<p class="pill mb-4">%s</p>\n        ' % pill if pill else ''
    trust_html = ''.join('<li>%s</li>' % t for t in trust)
    return '''  <section class="soft-panel" aria-labelledby="hero-title">
    <div class="mx-auto grid max-w-[1200px] items-center gap-10 px-4 pb-7 pt-3 sm:px-6 md:px-8 md:pb-12 md:pt-9 lg:grid-cols-[minmax(0,1fr)_340px] lg:py-12 xl:gap-20">
      <div class="flex min-w-0 flex-col">
        %(pill)s<h1 id="hero-title" class="h1"><span class="hl">%(h1)s</span></h1>
        <p class="lead mt-4 md:mt-6">%(lead)s</p>
        <div class="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center md:mt-8">
          <a class="btn btn-primary btn-lg" id="hero-cta" href="#ucretsiz-danismanlik">Ücretsiz danışmanlık al</a>
          <button type="button" class="btn btn-soft btn-lg hidden sm:inline-flex" data-wa><i data-lucide="message-circle" class="text-teal-700"></i>WhatsApp’tan yaz</button>
        </div>
        <p class="micro mt-3">%(micro)s <button type="button" class="link sm:hidden" data-wa>WhatsApp’tan yaz</button></p>
        <ul class="trust mt-4" aria-label="Güven bilgileri">
          %(trust)s
        </ul>

        <div class="rail-block order-first -mx-4 mb-6 sm:-mx-6 md:mx-0 lg:order-none lg:mb-0 lg:mt-9">
          <div class="rail-cap">
            <span class="rail-title">%(rail_title)s</span>
            <span class="rail-note"><i data-lucide="camera"></i>Görseller örnektir</span>
          </div>
          <div class="rail-wrap">
            <button type="button" class="rail-arrow rail-arrow-prev" id="rail-prev" aria-label="Önceki hikâyeler" hidden><i data-lucide="chevron-left"></i></button>
            <ul class="rail" id="rail" aria-label="Öğrenci hikâyeleri">
              %(items)s
              <li><a class="story-btn ring-add" href="#ucretsiz-danismanlik" id="ring-add">
                <span class="ring"><span class="ring-inner"><i data-lucide="plus"></i></span></span>
                <span class="ring-label">Sıra sende<span class="ring-sub">Planını başlat</span></span>
              </a></li>
            </ul>
            <button type="button" class="rail-arrow rail-arrow-next" id="rail-next" aria-label="Diğer hikâyeler"><i data-lucide="chevron-right"></i></button>
          </div>
        </div>
      </div>

      <div class="hidden lg:block">
        <div id="hero-player" class="player-inline" role="region" aria-label="Öne çıkan öğrenci hikâyeleri (örnek)"></div>
      </div>
    </div>
  </section>
''' % {'pill': pill_html, 'h1': h1, 'lead': lead, 'micro': micro, 'trust': trust_html, 'rail_title': rail_title, 'items': items}


TRUST_ICEF = '<i data-lucide="badge-check" class="text-teal-700"></i><span>ICEF akrediteli acente, IAS #7081</span>'


def trust_star():
    return '<i data-lucide="star" class="star"></i><span>%s Google’da</span>' % ph('Google puanı')


def trust_item(icon, text):
    return '<i data-lucide="%s" class="text-teal-700"></i><span>%s</span>' % (icon, text)


def sec_head(title, lead=None, hl=False, id_=None, extra=''):
    t = '<span class="hl">%s</span>' % title if hl else title
    idp = ' id="%s"' % id_ if id_ else ''
    lead_html = '\n        <p class="lead mt-3">%s</p>' % lead if lead else ''
    return '<div class="sec-head">\n        <h2%s class="h2">%s</h2>%s%s\n      </div>' % (idp, t, lead_html, extra)


def section(inner, id_=None, soft=False, labelledby=None, hide_cta=False):
    cls = 'soft-panel' if soft else 'section'
    idp = ' id="%s"' % id_ if id_ else ''
    lb = ' aria-labelledby="%s"' % labelledby if labelledby else ''
    hc = ' data-hide-cta' if hide_cta else ''
    pad = ' py-14 md:py-20' if soft else ''
    return '''  <section%s class="%s"%s%s>
    <div class="mx-auto max-w-[1200px] px-5 md:px-8%s">
      %s
    </div>
  </section>
''' % (idp, cls, lb, hc, pad, inner)


def head_with_id(id_, title, lead=None, hl=False):
    t = '<span class="hl">%s</span>' % title if hl else title
    lead_html = '\n        <p class="lead mt-3">%s</p>' % lead if lead else ''
    return '<div class="sec-head">\n        <h2 id="%s" class="h2">%s</h2>%s\n      </div>' % (id_, t, lead_html)


# --- facts (stats grid)
def facts(items):
    cells = ''.join('<div class="stat"><dt class="stat-label">%s</dt><dd class="stat-num">%s</dd></div>' % (label, num) for num, label in items)
    return '<dl class="stats">%s</dl>' % cells


# --- topic cards
def topics(cards, cols='lg:grid-cols-3'):
    out = []
    for c in cards:
        icon, title, text = c[0], c[1], c[2]
        bullets = c[3] if len(c) > 3 else None
        li = ''
        if bullets:
            li = '<ul class="topic-list">%s</ul>' % ''.join('<li>%s<span>%s</span></li>' % (ic('check'), b) for b in bullets)
        out.append('<div class="topic"><span class="done-icon">%s</span><h3 class="h3 mt-3">%s</h3><p class="mt-1.5 text-[0.98rem] text-ink-700">%s</p>%s</div>' % (ic(icon), title, text, li))
    return '<div class="mt-8 grid gap-4 md:grid-cols-2 %s">%s</div>' % (cols, ''.join(out))


# --- poll style sub-chooser
def chooser(qid, question, options, more=None):
    lis = []
    for i, (icon, name, hint, detail_html) in enumerate(options):
        did = '%s-d%d' % (qid, i)
        lis.append('''<li>
              <button type="button" class="poll-opt" data-choice aria-pressed="false" aria-controls="%s">
                <span class="poll-ico">%s</span>
                <span class="min-w-0"><span class="poll-name">%s</span><span class="poll-hint">%s</span></span>
                <span class="poll-check" aria-hidden="true">%s</span>
              </button>
              <div class="poll-detail" id="%s" hidden>%s</div>
            </li>''' % (did, ic(icon), name, hint, ic('check'), did, detail_html))
    more_html = '<p class="poll-more">%s</p>' % more if more else ''
    return '''<div class="poll" role="group" aria-labelledby="%s-q" data-choices>
          <p class="poll-q" id="%s-q">%s</p>
          <ul class="poll-list">
            %s
          </ul>
          %s
        </div>''' % (qid, qid, question, '\n            '.join(lis), more_html)


def detail(text, place=None, link=None):
    h = '<p>%s</p>' % text
    if place:
        h += '<p class="pd-places">%s<span>%s</span></p>' % (ic('map-pin'), place)
    if link:
        h += '<a href="%s" class="link mt-3 inline-block">%s</a>' % (link[0], link[1])
    return h


# --- short lead form (question sticker)
def qbox():
    return '''<form id="soru" class="qbox" novalidate data-hide-cta aria-labelledby="qbox-title">
          <div class="qbox-head">
            <span class="qbox-avatar"><img src="https://campusglobal.com.tr/Campus%20Global%20Logo%20Tek.png" alt="" width="40" height="40"></span>
            <p id="qbox-title" class="qbox-title">Seni arayalım, aklındakini konuşalım</p>
          </div>
          <div class="qbox-body">
            <p class="qbox-program" id="q-program"><i data-lucide="signpost"></i><span id="q-program-text">Henüz bir yol seçmedin, sorun değil.</span></p>
            <div>
              <label class="field-label" for="q-name">Adın</label>
              <input id="q-name" name="name" class="input" autocomplete="name" placeholder="Adın ve soyadın" aria-describedby="q-name-err">
              <p class="err" id="q-name-err" hidden><i data-lucide="circle-alert"></i><span>Ad alanı boş, adını yaz.</span></p>
            </div>
            <div>
              <label class="field-label" for="q-phone">Telefonun</label>
              <input id="q-phone" name="phone" class="input" type="tel" inputmode="tel" autocomplete="tel" placeholder="05XX XXX XX XX" aria-describedby="q-phone-err">
              <p class="err" id="q-phone-err" hidden><i data-lucide="circle-alert"></i><span>Telefon numarası eksik: başında 0 ile 11 hane yaz.</span></p>
            </div>
            <div>
              <label class="check"><input type="checkbox" id="q-kvkk" aria-describedby="q-kvkk-err"><span><a href="#kvkk">KVKK aydınlatma metnini</a> okudum, aranmayı kabul ediyorum.</span></label>
              <p class="err" id="q-kvkk-err" hidden><i data-lucide="circle-alert"></i><span>Devam etmek için KVKK onayını işaretle.</span></p>
            </div>
            <button type="submit" class="btn btn-primary btn-lg w-full">Beni arayın</button>
            <p class="qbox-foot">Hafta içi aynı gün dönüyoruz. Yazmayı mı seversin? <button type="button" class="link" data-wa>WhatsApp’tan yaz</button></p>
          </div>
          <div class="done-panel" id="q-done" hidden role="status" tabindex="-1">
            <span class="done-icon"><i data-lucide="check"></i></span>
            <p class="h3">Aranma talebin alındı</p>
            <p class="micro">Danışmanın hafta içi aynı gün seni arayacak. Bu arada başka bir hikâye izleyebilirsin.</p>
            <button type="button" class="btn btn-soft btn-sm" data-open-stories><i data-lucide="play"></i>Hikâyeleri izle</button>
          </div>
        </form>'''


def chooser_section(qid, title, lead, question, options, more=None, with_qbox=True, id_='yolunu-sec'):
    ch = chooser(qid, question, options, more)
    if with_qbox:
        body = '''<div class="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-12">
        %s
        %s
      </div>''' % (ch, qbox())
    else:
        body = '<div class="mt-8 max-w-[46rem]">%s</div>' % ch
    return section(head_with_id(qid + '-title', title, lead) + '\n      ' + body, id_=id_, labelledby=qid + '-title')


# --- countries grid
def country_tiles(tiles):
    """tiles: [(flagcode, name, tags, href)]"""
    lis = ''.join(
        '<li><a class="dest" href="%s"><span class="fi fis flag-round fi-%s" aria-hidden="true"></span><span class="min-w-0"><span class="dest-name">%s</span><span class="dest-tags">%s</span></span></a></li>' % (href, flag, name, tags)
        for flag, name, tags, href in tiles)
    return '<ul class="dest-grid mt-8">%s</ul>' % lis


# --- chat style process
def chat_section(title, lead, steps, who_noun='Öğrenci', id_='nasil-calisiyoruz', title_id='how-title'):
    """steps: [(label, student_q, cg_answer_student, parent_q, cg_answer_parent)]"""
    logo = 'https://campusglobal.com.tr/Campus%20Global%20Logo%20Tek.png'

    def thread(kind, panel_id, tab_id, hidden):
        lis = []
        for n, s in enumerate(steps, 1):
            label = s[0]
            q, a = (s[1], s[2]) if kind == 'student' else (s[3], s[4])
            me_av, me_sr = ('Sen', 'Öğrenci') if kind == 'student' else ('Veli', 'Veli')
            lis.append('''<li class="step">
              <p class="sep"><span class="sep-num">%d</span>%s</p>
              <div class="msg msg-me"><span class="msg-avatar" aria-hidden="true">%s</span><p class="bubble"><span class="sr-only">%s: </span>%s</p></div>
              <div class="msg msg-cg"><img class="msg-avatar" src="%s" alt="" width="30" height="30"><p class="bubble"><span class="sr-only">Campus Global: </span>%s</p></div>
            </li>''' % (n, label, me_av, me_sr, q, logo, a))
        return '<ol class="thread" id="%s" role="tabpanel" aria-labelledby="%s"%s>\n            %s\n          </ol>' % (panel_id, tab_id, ' hidden' if hidden else '', '\n            '.join(lis))

    n_steps = len(steps)
    return '''  <section id="%(id)s" class="soft-panel" aria-labelledby="%(tid)s">
    <div class="how-grid mx-auto max-w-[1200px] px-5 py-14 md:px-8 md:py-20">
      <div class="how-intro">
        <h2 id="%(tid)s" class="h2"><span class="hl">%(title)s</span></h2>
        <p class="lead mt-3">%(lead)s</p>
        <div class="tabs mt-6" role="tablist" aria-label="Kimin gözünden">
          <button type="button" class="tab" role="tab" id="tab-student" data-tab="student" aria-selected="true" aria-controls="panel-student">Öğrenciysen</button>
          <button type="button" class="tab" role="tab" id="tab-parent" data-tab="parent" aria-selected="false" aria-controls="panel-parent" tabindex="-1">Veliyseniz</button>
        </div>
      </div>

      <div class="how-chat">
        <div class="chat">
          <div class="chat-head">
            <img src="%(logo)s" alt="" width="36" height="36">
            <div class="leading-tight">
              <p class="font-bold">Campus Global</p>
              <p class="text-sm text-ink-700"><span data-for="student">%(n)s adım, senin sorularınla</span><span data-for="parent" hidden>%(n)s adım, velilerin sorularıyla</span></p>
            </div>
          </div>
          %(st)s
          %(pa)s
        </div>
      </div>

      <div class="how-notes">
        <div class="note-card" data-for="student">
          <p class="font-bold">Ailen de sürece katılsın mı?</p>
          <p class="mt-1 text-[0.98rem] text-ink-700">İlk görüşmeye birlikte gelebilirsiniz. Velilerin sorularını da ayrıca cevapladık.</p>
          <button type="button" class="link mt-3" data-switch-parent>Veli gözüyle oku</button>
        </div>
        <div class="note-card" data-for="parent" hidden>
          <p class="h3">Veliler için dört güvence</p>
          <ul class="mt-3">
            <li class="guarantee"><i data-lucide="file-text"></i><span>Sözleşme, iptal ve erteleme koşulları imzadan önce yazılı olarak elinizde.</span></li>
            <li class="guarantee"><i data-lucide="receipt"></i><span>Bütçe kalem kalem çıkarılır; gizli kalem, sürpriz fatura yok.</span></li>
            <li class="guarantee"><i data-lucide="map-pin"></i><span>6 şehirde yüz yüze görüşme: İstanbul, Ankara, İzmir, Bursa, Antalya, Adana.</span></li>
            <li class="guarantee"><i data-lucide="badge-check"></i><span>ICEF akrediteli acente (IAS #7081). Kaydımızı resmi dizinden doğrulayabilirsiniz: <span class="ph">[veri: ICEF IAS bağlantısı]</span></span></li>
          </ul>
          <a href="#ucretsiz-danismanlik" class="btn btn-primary mt-4" data-who="parent">Veli olarak görüşme isteyin</a>
        </div>
      </div>
    </div>
  </section>
''' % {'id': id_, 'tid': title_id, 'title': title, 'lead': lead, 'logo': logo, 'n': n_steps,
       'st': thread('student', 'panel-student', 'tab-student', False),
       'pa': thread('parent', 'panel-parent', 'tab-parent', True)}


# --- costs
def costs(title, rows, foot=None, head_icon='receipt'):
    rs = ''.join('<div class="cost-row"><p class="cost-label">%s%s</p><p>%s</p></div>' % (label, ('<span class="cost-note">%s</span>' % note) if note else '', value)
                 for label, note, value in rows)
    foot_html = '<p class="cost-foot">%s<span>%s</span></p>' % (ic('badge-check'), foot) if foot else ''
    return '<div class="cost"><p class="cost-head">%s%s</p>%s%s</div>' % (ic(head_icon), title, rs, foot_html)


# --- faq in a chat card
def faq_section(title, lead, items, id_='sss'):
    logo = 'https://campusglobal.com.tr/Campus%20Global%20Logo%20Tek.png'
    its = ''.join('''<details class="faq-item"><summary><span>%s</span>%s</summary><div class="faq-a"><img src="%s" alt="" width="30" height="30"><p>%s</p></div></details>''' % (q, ic('chevron-down'), logo, a) for q, a in items)
    inner = '''<div class="grid items-start gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-14">
        <div>%s</div>
        <div class="chat">
          <div class="chat-head">
            <img src="%s" alt="" width="36" height="36">
            <div class="leading-tight"><p class="font-bold">Campus Global</p><p class="text-sm text-ink-700">Sık sorulanlar, tek tek açılır</p></div>
          </div>
          <div class="faq">%s</div>
        </div>
      </div>''' % (head_with_id(id_ + '-title', title, lead), logo, its)
    return section(inner, id_=id_, labelledby=id_ + '-title')


# --- related pages
def related(title, lead, cards):
    """cards: [(icon, title, text, href)]"""
    cs = ''.join('<li><a class="rel" href="%s"><span class="rel-ico">%s</span><span class="min-w-0"><span class="rel-title">%s</span><span class="rel-text">%s</span><span class="rel-go">Sayfaya git%s</span></span></a></li>' % (href, ic(icon), t, tx, ic('arrow-right')) for icon, t, tx, href in cards)
    inner = '%s\n      <ul class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-%d">%s</ul>' % (head_with_id('rel-title', title, lead), min(4, max(2, len(cards))), cs)
    return section(inner, soft=True, labelledby='rel-title', id_='ilgili')


# --- full lead form (copied from the homepage, no sample error, program preselected)
def lead_section(title='Planını birlikte yazalım', lead='Dört kısa soru. Gönderdiğinde danışmanın hafta içi aynı gün seni arar.', extra_alt=''):
    return '''  <section id="ucretsiz-danismanlik" class="section" aria-labelledby="lead-title" data-hide-cta>
    <div class="mx-auto grid max-w-[1200px] items-start gap-10 px-5 md:px-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-16">
      <div>
        <h2 id="lead-title" class="h2">%(title)s</h2>
        <p class="lead mt-3">%(lead)s</p>
        <h3 class="h3 mt-8">Formu gönderince ne olur?</h3>
        <ol class="next-steps mt-4">
          <li><span class="step-num">1</span><div><p class="font-bold">Danışmanın seni arar.</p><p class="text-[0.98rem] text-ink-700">Hafta içi aynı gün; hedefini ve takvimini kısaca konuşursunuz.</p></div></li>
          <li><span class="step-num">2</span><div><p class="font-bold">Ön görüşme gününü seçersin.</p><p class="text-[0.98rem] text-ink-700">6 şehirden birinde ofiste ya da online.</p></div></li>
          <li><span class="step-num">3</span><div><p class="font-bold">Planın yazılı olarak sende olur.</p><p class="text-[0.98rem] text-ink-700">Kalem kalem bütçe, okul listesi ve başvuru takvimi.</p></div></li>
        </ol>
        <div class="alt-contact mt-8">
          <p class="text-sm font-semibold text-ink-700">Form doldurmak istemiyor musun?</p>
          <a href="tel:+902129092034"><i data-lucide="phone"></i>Ara: 0212 909 20 34</a>
          <button type="button" data-wa><i data-lucide="message-circle"></i>WhatsApp’tan yaz</button>
          <a href="mailto:info@campusglobal.com.tr"><i data-lucide="mail"></i>info@campusglobal.com.tr</a>
          <a href="/c-hikaye/iletisim/"><i data-lucide="map-pin"></i>6 şehirdeki ofislerimiz</a>
        </div>
      </div>

      <div>
        <form class="lead-card" id="lead-form" novalidate aria-labelledby="lead-form-title">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <p class="h3" id="lead-form-title">Ücretsiz danışmanlık</p>
            <div class="flex flex-col items-start gap-1 sm:items-end">
              <span class="text-xs font-semibold text-ink-700" id="who-label">Formu kim dolduruyor?</span>
              <div class="seg" role="group" aria-labelledby="who-label">
                <button type="button" data-who="student" aria-pressed="true">Öğrenciyim</button>
                <button type="button" data-who="parent" aria-pressed="false">Veliyim</button>
              </div>
            </div>
          </div>

          <div class="mt-6 grid gap-4 sm:grid-cols-2">
            <div class="sm:col-span-2">
              <label class="field-label" for="f-name" data-l-student="Adın soyadın" data-l-parent="Adınız soyadınız">Adın soyadın</label>
              <input id="f-name" name="name" class="input" autocomplete="name" placeholder="Ad ve soyad" aria-describedby="f-name-err">
              <p class="err" id="f-name-err" hidden><i data-lucide="circle-alert"></i><span>Ad soyad alanı boş.</span></p>
            </div>
            <div class="sm:col-span-2">
              <label class="field-label" for="f-phone">Telefon</label>
              <input id="f-phone" name="phone" class="input" type="tel" inputmode="tel" autocomplete="tel" placeholder="05XX XXX XX XX" aria-describedby="f-phone-err">
              <p class="err" id="f-phone-err" hidden><i data-lucide="circle-alert"></i><span data-l-student="Telefon numarası eksik: başında 0 ile 11 hane yaz. Örnek biçim: 05XX XXX XX XX" data-l-parent="Telefon numarası eksik: başında 0 ile 11 hane yazın. Örnek biçim: 05XX XXX XX XX">Telefon numarası eksik: başında 0 ile 11 hane yaz. Örnek biçim: 05XX XXX XX XX</span></p>
            </div>
            <div>
              <label class="field-label" for="f-program" data-l-student="İlgilendiğin program" data-l-parent="İlgilendiğiniz program">İlgilendiğin program</label>
              <select id="f-program" name="program" class="select">
                <option value="" selected>Seç</option>
                <option value="dil">Dil okulu</option>
                <option value="universite">Üniversite (lisans)</option>
                <option value="yukseklisans">Yüksek lisans (MSc, MBA, doktora)</option>
                <option value="lise">Yurtdışında lise</option>
                <option value="yazokulu">Yaz okulu</option>
                <option value="workandstudy">Work &amp; Study</option>
                <option value="workandtravel">Work &amp; Travel</option>
                <option value="diploma">Diploma &amp; sertifika</option>
                <option value="teach">Teach in USA</option>
                <option value="sinav">Sınav hazırlığı (IELTS, TOEFL iBT, SAT, GRE / GMAT)</option>
                <option value="kararsiz">Henüz karar vermedim</option>
              </select>
            </div>
            <div>
              <label class="field-label" for="f-country">Hedef ülke</label>
              <select id="f-country" name="country" class="select">
                <option value="" selected>Seç</option>
                <option>Almanya</option>
                <option>Amerika</option>
                <option>Avustralya</option>
                <option>Dubai</option>
                <option>Fransa</option>
                <option>Güney Afrika</option>
                <option>Hollanda</option>
                <option>İngiltere</option>
                <option>İrlanda</option>
                <option>İspanya</option>
                <option>İtalya</option>
                <option>Kanada</option>
                <option>Macaristan</option>
                <option>Malta</option>
                <option>Polonya</option>
                <option value="kararsiz">Henüz karar vermedim</option>
              </select>
            </div>
          </div>

          <div class="mt-5">
            <label class="check"><input type="checkbox" id="f-kvkk" aria-describedby="f-kvkk-err"><span><a href="#kvkk">KVKK aydınlatma metnini</a> okudum, benimle iletişime geçilmesini kabul ediyorum.</span></label>
            <p class="err" id="f-kvkk-err" hidden><i data-lucide="circle-alert"></i><span>Devam etmek için KVKK onayı gerekli.</span></p>
          </div>
          <button type="submit" class="btn btn-primary btn-lg mt-5 w-full">Ücretsiz danışmanlık al</button>
          <p class="mt-3 text-center text-sm text-ink-700">İlk görüşme ücretsiz. Hafta içi 09:00-18:30 arası dönüyoruz.</p>
        </form>

        <div class="lead-card done-panel" id="lead-done" hidden role="status" tabindex="-1">
          <span class="done-icon"><i data-lucide="check"></i></span>
          <p class="h3" data-l-student="Ücretsiz danışmanlık talebin alındı" data-l-parent="Ücretsiz danışmanlık talebiniz alındı">Ücretsiz danışmanlık talebin alındı</p>
          <p class="micro" data-l-student="Danışmanın hafta içi aynı gün seni arayacak. Aramayı beklerken hikâyelere göz atabilirsin." data-l-parent="Danışmanınız hafta içi aynı gün sizi arayacak. Aramayı beklerken veli hikâyesine göz atabilirsiniz.">Danışmanın hafta içi aynı gün seni arayacak. Aramayı beklerken hikâyelere göz atabilirsin.</p>
          <button type="button" class="btn btn-soft btn-sm" data-open-stories><i data-lucide="play"></i>Hikâyeleri izle</button>
        </div>
      </div>
    </div>
  </section>
''' % {'title': title, 'lead': lead}


# ---------------------------------------------------------------------------
# Page shell
# ---------------------------------------------------------------------------
def shell(title, desc, main_html, nav_key, story_keys, page_cfg, has_process=True, path=None):
    import proof
    main_html = proof.inject_after_hero(main_html, proof.strip_for(path, page_cfg))
    top = rewrite_hrefs(TOP)
    foot = rewrite_hrefs(FOOT_AND_UI)
    if not has_process:
        top = top.replace('href="#nasil-calisiyoruz"', 'href="%s#nasil-calisiyoruz"' % PFX)
        foot = foot.replace('href="#nasil-calisiyoruz"', 'href="%s#nasil-calisiyoruz"' % PFX)
    if nav_key:
        route = PROG_ROUTE.get(nav_key)
        if route:
            top = top.replace('<a class="nav-link" href="%s" data-program="%s">' % (route, nav_key),
                              '<a class="nav-link" href="%s" data-program="%s" aria-current="page">' % (route, nav_key), 1)
        else:
            # "Diğer" menu entries: highlight the summary
            if nav_key == 'diger':
                top = top.replace('<summary class="nav-link">', '<summary class="nav-link" aria-current="page">', 1)
    # Footer: the kvkk anchor exists in the footer already.
    stories_js = 'window.CG_STORIES=%s;\nwindow.CG_PAGE=%s;' % (stories_json(story_keys) if story_keys else '[]', json.dumps(page_cfg, ensure_ascii=False))
    head = '''<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="only light">
<title>%(title)s | Campus Global | Yön C: Hikâye</title>
<meta name="description" content="%(desc)s">
<meta name="theme-color" content="#ECFAF7">
<link rel="icon" type="image/png" href="https://campusglobal.com.tr/Campus%%20Global%%20Logo%%20Tek.png">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Figtree:wght@300..900&amp;display=swap">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/lipis/flag-icons@7/css/flag-icons.min.css">
<script defer src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
<style type="text/tailwindcss">
%(css)s
%(inner)s
</style>
%(inter)s
%(extra)s</head>
<body>
''' % {'title': title, 'desc': attr(desc), 'css': CSS, 'inner': INNER_CSS, 'inter': INTER_LINK, 'extra': proof.HEAD_LINKS}
    return (head + top + '<main id="main">\n' + main_html + '</main>\n\n' + foot +
            LUCIDE_TAG + '\n<script>\n' + stories_js + '\n</script>\n<script src="%sassets/site.js"></script>\n' % PFX + proof.BODY_SCRIPT + '</body>\n</html>\n')
