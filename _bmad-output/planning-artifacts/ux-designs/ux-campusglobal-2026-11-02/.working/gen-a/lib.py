"""Rendering helpers for the A (Net Rota) inner pages.

Everything reusable (CSS, header, footer, mobile bar, ribbon) is extracted from the approved homepage
at build time, so the inner pages cannot drift from it.
"""
import html
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
SITE = ROOT / "mockups" / "site" / "a-net-rota"
HOME = SITE / "index.html"
PFX = "/a-net-rota/"

# --------------------------------------------------------------------------------------
# Extraction from the homepage
# --------------------------------------------------------------------------------------
_home = HOME.read_text(encoding="utf-8")

CSS = re.search(r'<style type="text/tailwindcss">(.*?)</style>', _home, re.S).group(1)
EXTRA_CSS = (HERE / "extra.css").read_text(encoding="utf-8")
# Mobile pass: the block lives in the homepage source between markers; inner pages load it after extra.css so it wins the cascade
_MOBILE_RE = re.compile(r"/\* @@MOBILE-START \*/.*?/\* @@MOBILE-END \*/", re.S)
MOBILE_CSS = _MOBILE_RE.search(CSS).group(0)
CSS = _MOBILE_RE.sub("", CSS)
HEAD_LINKS = re.search(r'(<link rel="icon".*?<script defer src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>)', _home, re.S).group(1)
RIBBON = re.search(r'(<!-- Review ribbon.*?)\n\n<div class="topbar">', _home, re.S).group(1)
TOPBAR_HEADER = re.search(r'(<div class="topbar">.*?</header>)', _home, re.S).group(1)
FOOTER = re.search(r'(<footer class="site-footer">.*?</footer>)', _home, re.S).group(1)
MOBILE_BAR = re.search(r'(<nav class="mobile-bar".*?</nav>)', _home, re.S).group(1)
SWATCHES = re.search(r'(<ul class="swatches".*?</ul>)', _home, re.S).group(1)

# --------------------------------------------------------------------------------------
# Text DSL
#   [[x]]          -> [veri: x] placeholder chip
#   **x**          -> strong
#   {text|path}    -> inner link (path relative to /a-net-rota/, trailing slash added)
#   {text|!url}    -> external link
# --------------------------------------------------------------------------------------


def url(path: str) -> str:
    if path in ("", "/"):
        return PFX
    p = path.strip("/")
    return f"{PFX}{p}/"


def chip(text: str) -> str:
    return f'<span class="ph">[veri: {html.escape(text, quote=False)}]</span>'


def fmt(s: str) -> str:
    s = html.escape(s, quote=False)
    s = re.sub(r"\[\[(.+?)\]\]", lambda m: f'<span class="ph">[veri: {m.group(1)}]</span>', s)
    s = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", s)

    def link(m):
        text, target = m.group(1), m.group(2)
        if target.startswith("!"):
            return f'<a class="link-quiet" href="{target[1:]}" target="_blank" rel="noopener">{text}</a>'
        return f'<a class="link-quiet" href="{url(target)}">{text}</a>'

    s = re.sub(r"\{([^{}|]+)\|([^{}]+)\}", link, s)
    return s


def esc(s: str) -> str:
    return html.escape(s, quote=True)


# --------------------------------------------------------------------------------------
# Photos
# --------------------------------------------------------------------------------------
PHOTOS = {
    "london": ("1470215645605-f2afbb72eedb", "Londra’da kırmızı bir otobüsün geçtiği, Big Ben’in göründüğü geniş bir cadde"),
    "friends_sunset": ("1511632765486-a01980e01a18", "Gün batımında bir tepede kol kola duran dört arkadaş, arkadan"),
    "airport_board": ("1522199873717-bc67b1a5e32b", "Havalimanında kalkış panosuna bakan sırt çantalı bir yolcu"),
    "graduation_back": ("1525921429624-479b6a26d84d", "Mezuniyet töreninde cüppe ve kep giymiş, arkası dönük bir öğrenci"),
    "nyc_friends": ("1528916451049-e5d097b61db2", "New York manzarasına karşı kollarını açan iki genç kadın, arkadan"),
    "teens_cable": ("1529156069898-49953e39b3ac", "Deniz ve dağ manzarasına karşı kol kola oturan bir grup genç, arkadan"),
    "mother_child": ("1534818113099-dbe2b2e800ae", "Sarılan, gülümseyen bir kadın ve küçük bir kız"),
    "grad_caps": ("1541339907198-e08756dedf3f", "Gün batımında şapkalarını havaya atan, cüppeli mezun öğrenciler"),
    "cafe_students": ("1543269865-cbf427effbad", "Bir masa etrafında dizüstü bilgisayarla çalışıp sohbet eden dört genç"),
    "brandenburg": ("1560969184-10fe8719e047", "Brandenburg Kapısı’na doğru yürüyen genç bir kadın"),
    "classroom": ("1571260899304-425eee4c7efc", "Sınıfta not alan öğrenciler ve kitaplarını tutan gülümseyen bir öğrenci"),
    "campus": ("1576495199011-eb94736d05d6", "Modern bir üniversite kampüsünde, çimenlerin arasındaki yolda yürüyen öğrenciler"),
    "malta_bay": ("1603287208750-496eec1bd190", "Malta’da bir koya inen patika ve turkuaz deniz"),
    "lecture": ("1606761568499-6d2451b23c66", "Öğrencilerle dolu, amfi düzeninde bir üniversite dersliği"),
    "brandenburg_dusk": ("1642764984351-0bc68da72f5a", "Gün batımında Brandenburg Kapısı ve önünde dolaşan insanlar"),
    "berlin_tram": ("1657804121031-d309818fd20c", "Berlin’de tarihi binaların önünden geçen sarı bir tramvay"),
    "london_bridge": ("1686002359940-6a51b0d64f68", "Londra’da Millennium Köprüsü’nde sırt çantalı bir öğrenci, arkadan"),
    "airport_couple": ("1687992176093-6417a93fa3d0", "Havalimanında cam duvarın önünde yürüyen sırt çantalı iki yolcu"),
    "malta_sea": ("1736531966511-181b82f3c238", "Malta’da deniz kıyısından görünen Valletta surları"),
    "malta_terrace": ("1736531966731-13a77c33b61b", "Malta’da limana bakan bir terasta oturan genç bir kadın"),
    "campfire": ("1758272960336-e304478e50de", "Akşam kamp ateşinin başında gitar çalıp gülen arkadaşlar"),
    "library": ("1784359065403-93da31c36115", "Yeşil abajurlu uzun masalarda dizüstü bilgisayarla çalışan öğrenciler"),
    "skyline_group": ("1790337430830-2b53a4697f72", "Şehir silueti karşısında, kıyıda sohbet eden genç bir grup"),
}


def photo_url(key: str, w: int, h: int | None = None) -> str:
    pid = PHOTOS[key][0]
    u = f"https://images.unsplash.com/photo-{pid}?auto=format&amp;fit=crop&amp;w={w}"
    if h:
        u += f"&amp;h={h}"
    return u + "&amp;q=80"


def photo_alt(key: str) -> str:
    return esc(PHOTOS[key][1])


# --------------------------------------------------------------------------------------
# Page registry (built pages), used by related cards, 404 list and breadcrumbs
# --------------------------------------------------------------------------------------
SECTIONS = {
    "dil-okullari": ("Dil okulları", "dil-okullari/hub"),
    "universite": ("Üniversite", "universite/hub"),
    "yuksek-lisans": ("Yüksek lisans", "yuksek-lisans/hub"),
    "lise": ("Yurtdışında lise", "lise/overview"),
    "yaz-okulu": ("Yaz okulu", "yaz-okulu/ingiltere"),
    "sertifika": ("Diploma ve sertifika", "sertifika/hub"),
    "work-study": ("Work & Study", "work-study/overview"),
    "work-travel": ("Work & Travel", "work-travel/overview"),
}

# path -> (card title, card description, thumb key)
CARDS = {
    "dil-okullari/hub": ("Dil okulları", "Kurs, konaklama ve vize aynı planda; ülke ve okul seçimi.", "london_bridge"),
    "dil-okullari/malta": ("Malta’da dil okulu", "Bölge, konaklama, IELTS ve çalışma çerçevesi.", "malta_bay"),
    "universite/hub": ("Yurtdışında üniversite", "Ülkeye göre giriş yolu, belgeler ve bütçe.", "library"),
    "universite/almanya": ("Almanya’da üniversite", "Kamu üniversitesi, Studienkolleg, NC ve blokaj hesabı.", "berlin_tram"),
    "yuksek-lisans/hub": ("Yüksek lisans", "Program seçimi, SOP, referans ve burs takvimi.", "grad_caps"),
    "yuksek-lisans/abd": ("ABD’de yüksek lisans", "MS, MEng, funding ve STEM OPT için dosya planı.", "graduation_back"),
    "lise/overview": ("Yurtdışında lise", "IB, A-Level, AP ve yatılı okul modelleri.", "classroom"),
    "lise/abd": ("Amerika’da lise", "Private day, boarding, AP ve üniversite hazırlığı.", "nyc_friends"),
    "yaz-okulu/ingiltere": ("İngiltere’de yaz okulu", "Şehir seçimi, ders ve gezi dengesi, veli bilgilendirmesi.", "london"),
    "yaz-okulu/guvenlik": ("Yaz okulunda güvenlik", "Sigorta, sağlık ve dijital izinler için veli listesi.", "mother_child"),
    "sertifika/hub": ("Diploma ve sertifika", "Kısa meslek programları; dil, süre ve vize birlikte.", "lecture"),
    "sertifika/kanada": ("Kanada’da sertifika", "College programları, co-op ve PGWP beklentisi.", "campus"),
    "work-study/overview": ("Work & Study", "Eğitim ana unsur, çalışma onun çerçevesinde.", "airport_couple"),
    "work-study/malta": ("Malta’da Work & Study", "Dil eğitimi, kompakt yaşam ve sezonluk iş piyasası.", "malta_sea"),
    "work-travel/overview": ("Work & Travel", "Sezonluk iş, kültürel değişim ve J-1 rotası.", "skyline_group"),
    "work-travel/sartlar": ("Work & Travel şartları", "Yaş, öğrencilik durumu ve evrak beklentisi.", "friends_sunset"),
    "iletisim": ("İletişim ve ofisler", "Altı şehirde yüz yüze, her yerden çevrimiçi.", "cafe_students"),
}

PAGE_ORDER = [
    ("Dil okulları", ["dil-okullari/hub", "dil-okullari/malta"]),
    ("Üniversite", ["universite/hub", "universite/almanya"]),
    ("Yüksek lisans", ["yuksek-lisans/hub", "yuksek-lisans/abd"]),
    ("Yurtdışında lise", ["lise/overview", "lise/abd"]),
    ("Yaz okulu", ["yaz-okulu/ingiltere", "yaz-okulu/guvenlik"]),
    ("Diploma ve sertifika", ["sertifika/hub", "sertifika/kanada"]),
    ("Work & Study", ["work-study/overview", "work-study/malta"]),
    ("Work & Travel", ["work-travel/overview", "work-travel/sartlar"]),
    ("İletişim", ["iletisim"]),
]

# --------------------------------------------------------------------------------------
# Block renderers
# --------------------------------------------------------------------------------------


def eyebrow(text: str) -> str:
    return f'<p class="eyebrow">{fmt(text)}</p>'


def section_head(title: str, lead: str | None, eyebrow_text: str | None = None, tid: str | None = None) -> str:
    out = ['<div class="section-head">']
    if eyebrow_text:
        out.append(f"  {eyebrow(eyebrow_text)}")
    idattr = f' id="{tid}"' if tid else ""
    out.append(f'  <h2 class="h2"{idattr}>{fmt(title)}</h2>')
    if lead:
        out.append(f'  <p class="lead">{fmt(lead)}</p>')
    out.append("</div>")
    return "\n".join(out)


def wrap(sec_id: str, title_id: str, inner: str, mist: bool = False, extra: str = "") -> str:
    cls = "section" + (" surface-mist" if mist else "") + (f" {extra}" if extra else "")
    return (
        f'  <section class="{cls}" id="{sec_id}" aria-labelledby="{title_id}">\n'
        f'    <div class="shell">\n{inner}\n    </div>\n  </section>'
    )


def render_keyfacts(b: dict) -> str:
    items = "\n".join(
        f"        <div><dt>{fmt(k)}</dt><dd>{fmt(v)}</dd></div>" for k, v in b["items"]
    )
    return (
        '  <section class="section section--tight section--after-hero" id="ozet" aria-label="Kısaca">\n'
        '    <div class="shell">\n'
        f'      <dl class="keyfacts">\n{items}\n      </dl>\n'
        "    </div>\n  </section>"
    )


def render_points(b: dict) -> str:
    items = "\n".join(
        f"          <li><h3>{fmt(t)}</h3><p>{fmt(d)}</p></li>" for t, d in b["items"]
    )
    tags = ""
    if b.get("tags"):
        tags = '\n        <ul class="tagrow" aria-label="Özel hatlar">' + "".join(
            f'<li class="tag">{fmt(t)}</li>' for t in b["tags"]
        ) + "</ul>"
    inner = (
        '      <div class="split">\n'
        '        <div class="split-head">\n'
        f"          {eyebrow(b['eyebrow'])}\n"
        f'          <h2 class="h2" id="{b["id"]}-t">{fmt(b["title"])}</h2>\n'
        f'          <p class="lead">{fmt(b["lead"])}</p>\n'
        "        </div>\n"
        "        <div>\n"
        f'          <ol class="points">\n{items}\n          </ol>{tags}\n'
        "        </div>\n"
        "      </div>"
    )
    return wrap(b["id"], b["id"] + "-t", inner, mist=b.get("mist", False))


def render_countries(b: dict) -> str:
    lis = []
    for it in b["items"]:
        flag, name, tags, path = it["flag"], it["name"], it["tags"], it.get("path")
        ready = it.get("ready", False)
        if flag and flag.startswith("icon:"):
            mark = f'<span class="dest-icon" aria-hidden="true"><i data-lucide="{flag[5:]}"></i></span>'
        elif flag:
            mark = f'<span class="fi fi-{flag} dest-flag" aria-hidden="true"></span>'
        else:
            mark = ""
        tag_html = fmt(tags)
        if ready:
            tag_html = f'<span class="is-ready">{tag_html}</span>'
        inner = f'{mark}<span class="dest-name">{esc(name)}</span><span class="dest-tags">{tag_html}</span>'
        if path:
            lis.append(f'        <li><a href="{url(path)}">{inner}</a></li>')
        else:
            lis.append(f'        <li><div>{inner}</div></li>')
    more = f'\n      <p class="lanes-more">{fmt(b["more"])}</p>' if b.get("more") else ""
    cls = "dest-grid" + (" dest-grid--static" if b.get("static") else "")
    inner = (
        section_head(b["title"], b["lead"], b.get("eyebrow"), b["id"] + "-t")
        + f'\n      <ul class="{cls}">\n' + "\n".join(lis) + "\n      </ul>" + more
    )
    return wrap(b["id"], b["id"] + "-t", inner, mist=b.get("mist", False), extra=b.get("extra", ""))


def render_callout(icon: str, title: str, text: str) -> str:
    return (
        '<div class="callout">'
        f'<i data-lucide="{icon}"></i>'
        f"<div><strong>{fmt(title)}</strong><p>{fmt(text)}</p></div></div>"
    )


def render_checklist(items) -> str:
    return '<ul class="checklist">' + "".join(f"<li>{fmt(i)}</li>" for i in items) + "</ul>"


def render_table(cols, rows, caption: str, pay_col: bool = True) -> str:
    """cols: header labels. rows: list of tuples (first cell is the row header). Last column carries the tint."""
    last = len(cols) - 1
    thead = "".join(
        f'<th scope="col"{" class=\"is-pay\"" if pay_col and i == last else ""}>{fmt(c)}</th>' for i, c in enumerate(cols)
    )
    body = []
    for r in rows:
        cells = [f'<th scope="row">{fmt(r[0])}</th>']
        for i, c in enumerate(r[1:], start=1):
            cls = ' class="is-pay"' if pay_col and i == last else ""
            cells.append(f'<td{cls} data-label="{esc(cols[i])}">{fmt(c)}</td>')
        body.append("<tr>" + "".join(cells) + "</tr>")
    return (
        '<div class="table-wrap"><table class="rows">'
        f"<caption>{esc(caption)}</caption><thead><tr>{thead}</tr></thead><tbody>{''.join(body)}</tbody></table></div>"
    )


def render_article(b: dict) -> str:
    toc = "".join(f'<li><a href="#{s["id"]}">{fmt(s["toc"])}</a></li>' for s in b["sections"])
    secs = []
    for s in b["sections"]:
        secs.append(
            f'          <section id="{s["id"]}" aria-labelledby="{s["id"]}-h">\n'
            f'            <h2 id="{s["id"]}-h">{fmt(s["h"])}</h2>\n'
            f'            {s["html"]}\n'
            "          </section>"
        )
    lead = f'          <p class="article-lead">{fmt(b["lead"])}</p>\n' if b.get("lead") else ""
    inner = (
        '      <div class="article-grid">\n'
        '        <nav class="toc" aria-label="Bu sayfada">\n'
        '          <p class="toc-title">Bu sayfada</p>\n'
        f"          <ol>{toc}</ol>\n"
        "        </nav>\n"
        '        <div class="article">\n'
        f"{lead}" + "\n".join(secs) + "\n        </div>\n"
        "      </div>"
    )
    return (
        f'  <section class="section section--tight" id="{b["id"]}" aria-label="{esc(b.get("label", "Sayfa içeriği"))}">\n'
        f'    <div class="shell">\n{inner}\n    </div>\n  </section>'
    )


def P(text: str) -> str:
    return f"<p>{fmt(text)}</p>"


def photo_fig(key: str, caption: str, pos: str = "50% 50%") -> str:
    return (
        '<figure class="article-photo">'
        f'<img src="{photo_url(key, 1200, 675)}" alt="{photo_alt(key)}" width="1200" height="675" loading="lazy" style="object-position:{pos}">'
        f"<figcaption>{fmt(caption)}</figcaption></figure>"
    )


def render_ledger(b: dict) -> str:
    n = len(b["steps"])
    mod = f" ledger--{n}" if n != 5 else ""
    steps = []
    for i, s in enumerate(b["steps"], start=1):
        last = i == n
        marker = (
            '<span class="route-marker route-marker--end" aria-hidden="true"><img src="https://campusglobal.com.tr/Campus%20Global%20Logo%20Tek.png" alt="" width="36" height="36"></span>'
            if last
            else '<span class="route-marker" aria-hidden="true"></span>'
        )
        steps.append(
            f"""          <li class="step">
            <div class="step-head">
              {marker}
              <p class="step-kicker">Adım {i}</p>
              <h3 class="step-title">{fmt(s['title'])}</h3>
            </div>
            <div class="step-cell">
              <span class="cell-label">Ne yapıyoruz</span>
              <p class="cell-text">{fmt(s['do'])}</p>
            </div>
            <div class="step-cell">
              <span class="cell-label">Elinize geçen</span>
              <p class="cell-doc"><i data-lucide="file-text"></i><span>{fmt(s['get'])}</span></p>
            </div>
            <div class="step-cell pay">
              <span class="cell-label">Ne ödersiniz</span>
              <p class="pay-main">{fmt(s['pay'])}</p>
              <p class="pay-sub">{fmt(s['sub'])}</p>
            </div>
          </li>"""
        )
    assurance = ""
    if b.get("assurance"):
        t, d = b["assurance"]
        assurance = (
            f'\n      <p class="assurance"><i data-lucide="file-check"></i><span><strong>{fmt(t)}</strong> {fmt(d)}</span></p>'
        )
    inner = (
        section_head(b["title"], b["lead"], b.get("eyebrow", "Rota"), "route-title")
        + f"""

      <div class="ledger{mod}">
        <div class="ledger-labels" aria-hidden="true">
          <span class="lab lab-head"></span>
          <span class="lab">Ne yapıyoruz</span>
          <span class="lab">Elinize geçen</span>
          <span class="lab lab-pay"><i data-lucide="wallet"></i>Ne ödersiniz</span>
        </div>
        <ol class="ledger-steps">
"""
        + "\n".join(steps)
        + f"""
        </ol>
      </div>{assurance}"""
    )
    return wrap("rota", "route-title", inner, mist=b.get("mist", True))


def render_cost(b: dict) -> str:
    table = render_table(b["cols"], b["rows"], b["title"])
    note = ""
    if b.get("note"):
        note = f'\n      <p class="rows-note"><i data-lucide="info"></i><span>{fmt(b["note"])}</span></p>'
    inner = section_head(b["title"], b["lead"], b.get("eyebrow", "Maliyet"), b["id"] + "-t") + "\n      " + table + note
    return wrap(b["id"], b["id"] + "-t", inner, mist=b.get("mist", False))


def render_checklist_block(b: dict) -> str:
    if b.get("cols"):
        cols = "".join(
            f'<div><h3>{fmt(c["h"])}</h3>{render_checklist(c["items"])}</div>' for c in b["cols"]
        )
        body = f'<div class="cols-2" style="margin-top:44px">{cols}</div>'
    else:
        body = f'<div style="margin-top:36px;max-width:46rem">{render_checklist(b["items"])}</div>'
    inner = section_head(b["title"], b.get("lead"), b.get("eyebrow"), b["id"] + "-t") + "\n      " + body
    return wrap(b["id"], b["id"] + "-t", inner, mist=b.get("mist", False))


def render_faq(b: dict) -> str:
    items = []
    for q, a in b["items"]:
        paras = a if isinstance(a, list) else [a]
        items.append(
            f"        <details><summary>{fmt(q)}<i data-lucide=\"chevron-down\"></i></summary>"
            f'<div class="faq-a">{"".join(P(x) for x in paras)}</div></details>'
        )
    inner = section_head(b.get("title", "Sık sorulanlar"), b.get("lead"), b.get("eyebrow", "Kısa cevaplar"), "faq-t") + (
        '\n      <div class="faq">\n' + "\n".join(items) + "\n      </div>"
    )
    return wrap("sss", "faq-t", inner, mist=b.get("mist", False))


def render_related(b: dict, current: str, flush: bool = True) -> str:
    cards = []
    for path in b["cards"]:
        t, d, thumb = CARDS[path]
        cards.append(
            f"""        <li class="lane">
          <a href="{url(path)}" class="lane-link">
            <img src="{photo_url(thumb, 900, 600)}" alt="{photo_alt(thumb)}" width="900" height="600" loading="lazy">
            <h3 class="lane-title">{fmt(t)}</h3>
            <p class="lane-desc">{fmt(d)}</p>
            <p class="lane-meta">{fmt(b.get('meta', {}).get(path, 'Önizlemede hazır'))}</p>
          </a>
        </li>"""
        )
    more = f'\n      <p class="lanes-more">{fmt(b["more"])}</p>' if b.get("more") else ""
    inner = (
        section_head(b.get("title", "Sıradaki sayfalar"), b.get("lead"), b.get("eyebrow", "Aynı rota"), "related-t")
        + '\n      <ul class="lane-grid">\n' + "\n".join(cards) + "\n      </ul>" + more
    )
    return wrap("sonraki", "related-t", inner, mist=False, extra="section--flush-top" if flush else "")


PROGRAM_OPTIONS = [
    "Dil okulu",
    "Yurtdışında lise",
    "Yaz okulu",
    "Üniversite (lisans)",
    "Yüksek lisans (MSc, MBA, doktora)",
    "Diploma ve sertifika",
    "Work & Study",
    "Work & Travel",
    "Teach in USA",
    "Sınav hazırlığı (IELTS, TOEFL, SAT, GRE/GMAT)",
    "Henüz karar vermedim",
]
COUNTRY_OPTIONS = [
    "İngiltere", "ABD", "Almanya", "Hollanda", "Kanada", "İrlanda", "Avustralya", "İtalya", "Malta",
    "Polonya", "Macaristan", "Fransa", "İspanya", "Dubai (BAE)", "Güney Afrika", "Henüz karar vermedim",
]


def render_form(b: dict, current: str) -> str:
    prog_opts = "\n".join(
        f'                  <option{" selected" if o == b["program"] else ""}>{html.escape(o, quote=False)}</option>'
        for o in PROGRAM_OPTIONS
    )
    ctry_opts = "\n".join(
        f'                  <option{" selected" if o == b["country"] else ""}>{html.escape(o, quote=False)}</option>'
        for o in COUNTRY_OPTIONS
    )
    steps = b.get("steps") or [
        "Danışmanınız aynı gün sizi arar (hafta içi 09:00-18:30).",
        "Ön görüşmeyi ofiste ya da çevrimiçi yaparız.",
        "Bütçe, takvim ve okul seçeneklerini yazılı olarak alırsınız.",
    ]
    steps_html = "\n".join(f"          <li>{fmt(s)}</li>" for s in steps)
    offices_link = ""
    if current != "iletisim":
        offices_link = f'\n          <a class="alt-link" href="{url("iletisim")}">Ofislerimiz ve adresler</a>'
    return f"""  <section class="section surface-mist" id="danismanlik" aria-labelledby="lead-title">
    <div class="shell lead-grid">
      <div class="lead-copy">
        <h2 class="h2" id="lead-title">{fmt(b.get('title', 'Ücretsiz danışmanlık alın'))}</h2>
        <p class="lead">{fmt(b['lead'])}</p>
        <h3 class="next-steps-title">Formdan sonra ne olur?</h3>
        <ol class="next-steps">
{steps_html}
        </ol>
        <div class="alt-contact">
          <p>Hemen konuşmak isterseniz:</p>
          <a href="tel:+902129092034"><i data-lucide="phone"></i>0212 909 20 34</a>
          <a href="#"><i data-lucide="message-circle"></i>WhatsApp <span class="ph">[veri: WhatsApp hattı]</span></a>{offices_link}
        </div>
      </div>

      <form class="lead-form" id="lead-form" novalidate aria-labelledby="form-title">
        <div id="form-body">
          <h3 class="form-title" id="form-title">Sizi arayalım</h3>
          <p class="form-sub">Dört kısa bilgi yeterli.</p>

          <div class="field">
            <label for="f-name">Ad soyad</label>
            <input class="input" id="f-name" name="name" type="text" autocomplete="name" required>
          </div>

          <div class="field">
            <label for="f-phone">Telefon</label>
            <input class="input" id="f-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required aria-describedby="f-phone-error">
            <p class="field-error" id="f-phone-error" hidden><i data-lucide="circle-alert"></i><span>Numara eksik görünüyor. 11 hane olarak yazın, örneğin 0532 000 00 00.</span></p>
          </div>

          <div class="field-row">
            <div class="field">
              <label for="f-program">İlgilendiğiniz program</label>
              <div class="select-wrap">
                <select class="input" id="f-program" name="program" required>
                  <option value="">Seçin</option>
{prog_opts}
                </select>
                <i data-lucide="chevron-down"></i>
              </div>
            </div>
            <div class="field">
              <label for="f-country">Hedef ülke</label>
              <div class="select-wrap">
                <select class="input" id="f-country" name="country" required>
                  <option value="">Seçin</option>
{ctry_opts}
                </select>
                <i data-lucide="chevron-down"></i>
              </div>
            </div>
          </div>

          <div class="check">
            <input type="checkbox" id="f-kvkk" name="kvkk" required aria-describedby="f-kvkk-error">
            <label for="f-kvkk"><a href="#">KVKK Aydınlatma Metni</a>’ni okudum; benimle telefon ve WhatsApp üzerinden iletişime geçilmesini kabul ediyorum.</label>
          </div>
          <p class="field-error check-error" id="f-kvkk-error" hidden><i data-lucide="circle-alert"></i><span>Devam etmek için KVKK onayını işaretleyin.</span></p>

          <button type="submit" class="btn btn-primary btn-lg">Ücretsiz danışmanlık al</button>
          <p class="form-note"><i data-lucide="lock"></i>Verileriniz 6698 sayılı KVKK kapsamında işlenir.</p>
        </div>

        <div class="form-success" id="form-success" tabindex="-1" hidden>
          <i data-lucide="circle-check"></i>
          <h3 class="form-title">Talebiniz bize ulaştı</h3>
          <p>Danışmanınız aynı gün sizi arayacak (hafta içi 09:00-18:30). Görüşmede bütçe, takvim ve okul seçeneklerini birlikte yazacağız.</p>
          <p class="form-note">Bu bir tasarım taslağı: form gerçek bir talep göndermez.</p>
        </div>
      </form>
    </div>
  </section>"""


def render_split_text(b: dict) -> str:
    """A calm two-column block: heading left, free HTML on the right."""
    inner = (
        '      <div class="split">\n'
        '        <div class="split-head">\n'
        f"          {eyebrow(b['eyebrow'])}\n"
        f'          <h2 class="h2" id="{b["id"]}-t">{fmt(b["title"])}</h2>\n'
        + (f'          <p class="lead">{fmt(b["lead"])}</p>\n' if b.get("lead") else "")
        + "        </div>\n"
        f'        <div class="article">{b["html"]}</div>\n'
        "      </div>"
    )
    return wrap(b["id"], b["id"] + "-t", inner, mist=b.get("mist", False))


RENDERERS = {
    "keyfacts": lambda b, cur: render_keyfacts(b),
    "points": lambda b, cur: render_points(b),
    "countries": lambda b, cur: render_countries(b),
    "article": lambda b, cur: render_article(b),
    "ledger": lambda b, cur: render_ledger(b),
    "cost": lambda b, cur: render_cost(b),
    "checklist": lambda b, cur: render_checklist_block(b),
    "faq": lambda b, cur: render_faq(b),
    "related": lambda b, cur: render_related(b, cur),
    "form": lambda b, cur: render_form(b, cur),
    "split": lambda b, cur: render_split_text(b),
    "raw": lambda b, cur: b["html"],
}

# --------------------------------------------------------------------------------------
# Page shell
# --------------------------------------------------------------------------------------


def render_hero(h: dict, compact: bool = False) -> str:
    title_lines = "".join(
        f'<span class="title-line">{fmt(line)}</span> ' for line in h["h1"]
    ).rstrip()
    trust2 = ""
    if h.get("trust2"):
        icon, text = h["trust2"]
        trust2 = f'\n          <span><i data-lucide="{icon}" class="icon-shield"></i>{fmt(text)}</span>'
    secondary = ""
    if h.get("secondary"):
        label, href = h["secondary"]
        secondary = f'\n          <a href="{href}" class="link-quiet">{fmt(label)}</a>'
    cls = "hero hero--inner" + (" hero--compact" if compact else "")
    return f"""  <section class="{cls}" aria-labelledby="hero-title">
    <div class="shell hero-grid">
      <div class="hero-copy">
        {eyebrow(h['eyebrow'])}
        <h1 class="hero-title" id="hero-title">{title_lines}</h1>
        <p class="hero-dek">{fmt(h['dek'])}</p>
        <div class="hero-actions">
          <a href="#danismanlik" class="btn btn-primary btn-lg" id="hero-cta">Ücretsiz danışmanlık al</a>{secondary}
        </div>
        <p class="trust-line">
          <span><i data-lucide="shield-check" class="icon-shield"></i>ICEF akrediteli acente, IAS #7081</span>{trust2}
        </p>
      </div>
      <figure class="hero-figure">
        <img src="{photo_url(h['photo'], 1600)}"
             srcset="{photo_url(h['photo'], 900)} 900w, {photo_url(h['photo'], 1600)} 1600w"
             sizes="(min-width: 1024px) 46vw, 100vw"
             alt="{photo_alt(h['photo'])}"
             width="1600" height="1064" fetchpriority="high" style="object-position:{h.get('pos', '50% 50%')}">
        <figcaption>{fmt(h['caption'])}</figcaption>
      </figure>
    </div>
  </section>"""


def render_crumbs(crumbs) -> str:
    items = []
    for i, (label, path) in enumerate(crumbs):
        if i == len(crumbs) - 1:
            items.append(f'<li><span aria-current="page">{fmt(label)}</span></li>')
        else:
            items.append(f'<li><a href="{url(path)}">{fmt(label)}</a></li>')
    return (
        '  <nav class="crumbs" aria-label="Sayfa yolu">\n'
        f'    <div class="shell"><ol>{"".join(items)}</ol></div>\n  </nav>'
    )


def header_for(section: str | None) -> str:
    """Homepage topbar + header with aria-current on the current section's nav links."""
    out = TOPBAR_HEADER
    if section and section in SECTIONS:
        href = url(SECTIONS[section][1])
        out = out.replace(f'<a href="{href}">', f'<a href="{href}" aria-current="page">')
    return out


def ribbon_for(label: str, note: str) -> str:
    out = RIBBON
    out = re.sub(
        r'<p class="ribbon-text">.*?</p>',
        f'<p class="ribbon-text"><strong>Yön A · Net Rota, iç sayfa:</strong> {fmt(label)}. Ana sayfanın dili burada da geçerli: sakin editoryal akış, büyük belgesel fotoğraf, adım adım rota ve ödeme tablosu.</p>',
        out,
        count=1,
        flags=re.S,
    )
    notes_html = (
        f"<p>{fmt(note)}</p>\n"
        "    <p>Bu sayfa, onaylanan ana sayfanın üstbilgisini, altbilgisini, renk ve yazı sistemini, formunu ve yüklenme animasyonunu aynen kullanır. "
        "Rota tablosu (Ne yapıyoruz, Elinize geçen, Ne ödersiniz) bu sayfanın konusuna göre uyarlanmıştır. Kesin olmayan her veri sarı kesik çizgili [veri: ...] etiketiyle işaretlidir; resmî rakam ve tarihler uydurulmamıştır.</p>\n"
        f"    {SWATCHES}"
    )
    out = re.sub(
        r'(<div class="shell ribbon-notes" id="ribbon-notes" hidden>\s*).*?(\s*</div>\s*</div>\s*$)',
        lambda m: m.group(1) + notes_html + m.group(2),
        out,
        count=1,
        flags=re.S,
    )
    return out


def page_shell(*, title: str, desc: str, ribbon_label: str, ribbon_note: str, section: str | None, body: str) -> str:
    return f"""<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="only light">
<title>{esc(title)} | Campus Global | Yön A: Net Rota</title>
<meta name="description" content="{esc(desc)}">
<meta name="robots" content="noindex, nofollow">
{HEAD_LINKS}
<style type="text/tailwindcss">{CSS}{EXTRA_CSS}{MOBILE_CSS}</style>
</head>
<body>
<a class="skip-link" href="#main">İçeriğe geç</a>

{ribbon_for(ribbon_label, ribbon_note)}

{header_for(section)}

<main id="main" tabindex="-1">
{body}
</main>

<!-- Footer -->
{FOOTER}

{MOBILE_BAR}

<script src="https://unpkg.com/lucide@1.66.0/dist/umd/lucide.min.js"></script>
<script src="{PFX}assets/site.js"></script>
</body>
</html>
"""


def render_page(p: dict) -> str:
    blocks = []
    prev_mist = False
    for b in p["blocks"]:
        if b["type"] == "related":
            html_ = render_related(b, p["path"], flush=not prev_mist)
        else:
            html_ = RENDERERS[b["type"]](b, p["path"])
        blocks.append(html_)
        prev_mist = 'surface-mist' in html_.split(">", 1)[0]
    body = render_crumbs(p["crumbs"]) + "\n\n" + render_hero(p["hero"], compact=p.get("compact", False)) + "\n\n" + "\n\n".join(blocks)
    return page_shell(
        title=p["title"],
        desc=p["desc"],
        ribbon_label=p["ribbon"],
        ribbon_note=p["note"],
        section=p.get("section"),
        body=body,
    )
