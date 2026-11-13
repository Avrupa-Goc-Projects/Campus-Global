# Block renderers for inner pages (guide-style layout with in-page navigation).
from lib import *


def head_block(b, alt, extra=""):
    eb = f'<span class="eyebrow">{esc(b["eyebrow"])}</span>' if b.get("eyebrow") else ""
    lede = f'<p class="lede">{fmt(b["intro"])}</p>' if b.get("intro") else ""
    return f'<div class="sec-h rv">{eb}<h2>{fmt(b["h"])}</h2>{lede}</div>'


def wrap_section(b, i, inner, split=False, extra_cls=""):
    cls = "sec blk" + (" alt" if i % 2 == 1 else "") + (" " + extra_cls if extra_cls else "")
    bid = b.get("id", f"b{i}")
    if split:
        h = head_block(b, i % 2 == 1)
        return f'<section class="{cls}" id="{bid}"><div class="wrap split">{h}<div class="rv">{inner}</div></div></section>\n'
    h = head_block(b, i % 2 == 1)
    return f'<section class="{cls}" id="{bid}"><div class="wrap">{h}<div class="rv">{inner}</div></div></section>\n'


def r_facts(b, i):
    items = "".join(f'<div class="fact"><span class="k">{esc(k)}</span><span class="v">{fmt(v)}</span></div>' for k, v in b["items"])
    return wrap_section(b, i, f'<div class="facts stagger">{items}</div>')


def r_prose(b, i):
    paras = "".join(f"<p>{fmt(p)}</p>" for p in b["paras"])
    co = ""
    if b.get("callout"):
        t, x, *rest = b["callout"]
        warn = " warn" if (rest and rest[0] == "warn") else ""
        ic = "triangle-alert" if warn else "info"
        co = f'<div class="callout{warn}">{icon(ic)}<div><b>{esc(t)}</b><p>{fmt(x)}</p></div></div>'
    return wrap_section(b, i, f'<div class="prose">{paras}</div>{co}', split=True)


def r_cards(b, i):
    cols = " c2" if b.get("cols") == 2 else ""
    cards = ""
    for n, c in enumerate(b["items"]):
        tag = f'<span class="tag">{esc(c["tag"])}</span>' if c.get("tag") else ""
        ic = f'<span class="ico">{icon(c["icon"])}</span>' if c.get("icon") else ""
        num = f'<span class="num">{n+1:02d}</span>' if b.get("numbered") else ""
        link = f'<a class="link-arrow" href="{href(c["href"])}">{esc(c.get("cta","Devamı"))} {icon("arrow-right")}</a>' if c.get("href") else ""
        cards += f'<article class="card">{ic}{num}{tag}<h3>{fmt(c["t"])}</h3><p>{fmt(c["d"])}</p>{link}</article>'
    inner = f'<div class="cards{cols} stagger">{cards}</div>'
    if b.get("callout"):
        t, x, *rest = b["callout"]
        warn = " warn" if (rest and rest[0] == "warn") else ""
        inner += f'<div class="callout{warn}">{icon("info" if not warn else "triangle-alert")}<div><b>{esc(t)}</b><p>{fmt(x)}</p></div></div>'
    return wrap_section(b, i, inner)


def r_steps(b, i):
    cc = cum_counts(len(b["items"]))
    st = "".join(f'<li class="step"><span class="n">{n+1}</span><div><h3>{fmt(t)}</h3><p>{fmt(d)}</p></div>{stage_mark(cc[n-1] if n else 0, cc[n], n)}</li>' for n, (t, d) in enumerate(b["items"]))
    return wrap_section(b, i, f'<ol class="steps" style="list-style:none;padding:0;margin:0">{st}</ol>', split=True)


def r_table(b, i):
    head = "".join(f"<th>{esc(h)}</th>" for h in b["head"])
    rows = ""
    for r in b["rows"]:
        tds = "".join(f'<td data-l="{esc(b["head"][j])}">{fmt(c)}</td>' for j, c in enumerate(r))
        rows += f"<tr>{tds}</tr>"
    note = f'<p class="tbl-note">{fmt(b["note"])}</p>' if b.get("note") else ""
    return wrap_section(b, i, f'<div class="tbl-wrap"><table class="tbl"><thead><tr>{head}</tr></thead><tbody>{rows}</tbody></table></div>{note}')


def r_places(b, i):
    pl = "".join(f'<article class="place">{"<span class=tag>" + esc(p["tag"]) + "</span>" if p.get("tag") else ""}<h3>{fmt(p["t"])}</h3><p>{fmt(p["d"])}</p></article>' for p in b["items"])
    return wrap_section(b, i, f'<div class="places stagger">{pl}</div>')


def r_checklist(b, i):
    li = "".join(f'<li>{icon("check")}<span>{fmt(x)}</span></li>' for x in b["items"])
    return wrap_section(b, i, f'<ul class="ticks stagger">{li}</ul>')


def r_countries(b, i):
    a = ""
    for slug, sub in b["items"]:
        c = COUNTRY.get(slug)
        if not c:
            continue
        path = b["lane_paths"].get(slug) if b.get("lane_paths") else c[3][0][1]
        a += f'<a href="{href(path)}">{flag_cube(c[2])}<span>{esc(c[1])}<small>{esc(sub)}</small></span></a>'
    return wrap_section(b, i, f'<div class="countries stagger">{a}</div>')


def r_two(b, i):
    def col(c, cls, ic):
        li = "".join(f"<li>{icon(ic)}<span>{fmt(x)}</span></li>" for x in c["items"])
        return f'<div class="{cls}"><h3>{esc(c["t"])}</h3><ul>{li}</ul></div>'
    return wrap_section(b, i, f'<div class="two-col">{col(b["yes"], "yes", "circle-check")}{col(b["no"], "no", "circle-alert")}</div>')


def r_tools(b, i):
    t = ""
    for ic, ti, d, h, cta in b["items"]:
        t += f'<a class="tool" href="{href(h)}"><span class="ico">{icon(ic)}</span><h3>{esc(ti)}</h3><p>{fmt(d)}</p><span class="link-arrow">{esc(cta)} {icon("arrow-right")}</span></a>'
    return wrap_section(b, i, f'<div class="tools stagger">{t}</div>')


def r_contact(b, i):
    t = ""
    for k, v in b["items"]:
        t += f'<div class="fact"><span class="k">{esc(k)}</span><span class="v">{v}</span></div>'
    return wrap_section(b, i, f'<div class="contact-grid stagger">{t}</div>')


def r_offices(b, i):
    return wrap_section(b, i, office_finder())


def r_alloffices(b, i):
    cards = ""
    for oid, c, a, addr in OFFICES:
        line = esc(addr) if addr else '<span class="ph">[veri: ' + esc(c) + " ofis adresi]</span>"
        cards += f'<article class="ocard"><h3><span class="ico" style="width:38px;height:38px">{icon("map-pin")}</span>{esc(c)} · {esc(a)}</h3><p>{line}</p><p>{icon("phone")} <a href="tel:{PHONE_TEL}">{PHONE}</a></p><p>{icon("clock")} {HOURS}</p></article>'
    return wrap_section(b, i, f'<div class="office-all stagger">{cards}</div>')


def r_faq(b, i):
    fq = "".join(f'<details><summary>{fmt(q)}<span class="plus">{icon("plus")}</span></summary><div class="ans"><p>{fmt(a)}</p></div></details>' for q, a in b["items"])
    return wrap_section(b, i, f'<div class="faq">{fq}</div>')


RENDER = {
    "facts": r_facts, "prose": r_prose, "cards": r_cards, "steps": r_steps, "table": r_table, "places": r_places,
    "checklist": r_checklist, "countries": r_countries, "two": r_two, "tools": r_tools, "contact": r_contact,
    "offices": r_offices, "alloffices": r_alloffices, "faq": r_faq,
}


def inner_page(p):
    """p: dict with keys path, section, crumb, h1, lede, kicker, photo, meta, program, country, blocks, related"""
    path = p["path"]
    sec = p["section"]
    sec_href = SECTION_HOME[sec]
    crumbs = f'<nav class="crumbs wrap" aria-label="Sayfa yolu"><a href="{href("/")}">Ana sayfa</a>{icon("chevron-right")}'
    if path == sec_href:
        crumbs += f'<span aria-current="page">{esc(sec)}</span>'
    else:
        crumbs += f'<a href="{href(sec_href)}">{esc(sec)}</a>{icon("chevron-right")}<span aria-current="page">{esc(p["crumb"])}</span>'
    crumbs += "</nav>"
    img, alt = photo(p["photo"], 1000, 750)
    meta = "".join(f"<span>{icon(ic)} {fmt(t)}</span>" for ic, t in p.get("meta", []))
    cc_code = next((c[2] for c in COUNTRIES if c[1] == p.get("country")), None)
    hero_flag = flag_cube(cc_code, " phero-flag") if cc_code else ""
    hero = f"""<section class="phero" aria-labelledby="h1">
  {crumbs}
  <div class="wrap phero-grid">
    <div class="rv">
      <span class="eyebrow">{esc(p["kicker"])}</span>
      <h1 id="h1">{fmt(p["h1"])}</h1>
      <p class="lede">{fmt(p["lede"])}</p>
      <div class="hero-actions"><a class="btn btn-red" href="#form">Ücretsiz danışmanlık talebi {icon("arrow-right")}</a><a class="btn btn-ghost" href="tel:{PHONE_TEL}">{icon("phone")} {PHONE}</a></div>
      <div class="phero-meta">{meta}</div>
    </div>
    <div class="phero-frame">{hero_flag}<div class="phero-photo rv"><img src="{img}" alt="{esc(alt)}" width="1000" height="750" fetchpriority="high"><span class="photo-tag">Örnek görsel</span></div></div>
  </div>
</section>
"""
    blocks = p["blocks"]
    secs = ""
    nav = ""
    for i, b in enumerate(blocks):
        secs += RENDER[b["type"]](b, i)
        nav += f'<li><a href="#{b["id"]}">{esc(b.get("nav") or b["h"])}</a></li>'
    nav += '<li><a href="#form">Başvuru formu</a></li>'
    sub = f'<div class="subnav" id="subnav" aria-label="Sayfa içi gezinti"><div class="wrap"><ul>{nav}</ul><a class="btn btn-red btn-sm" href="#form">Ücretsiz danışmanlık</a></div></div>\n'
    # related
    rel = ""
    for rp in p.get("related", []):
        s2, t2, d2, _ = ROUTES[rp]
        rel += f'<a class="guide" href="{href(rp)}"><span class="tag">{esc(s2)}</span><h3>{esc(t2)}</h3><p>{esc(d2)}</p><span class="link-arrow">Sayfaya git {icon("arrow-right")}</span></a>'
    related = f'<section class="sec blk" id="ilgili"><div class="wrap"><div class="sec-h rv"><span class="eyebrow">Birlikte okuyun</span><h2>İlgili rehberler</h2></div><div class="related stagger rv">{rel}</div></div></section>\n' if rel else ""
    form = lead_section(p.get("program", ""), p.get("country", ""), heading=p.get("form_h", "Bu program için ücretsiz görüşme"), lede=p.get("form_l", "Hedefinizi ve takviminizi anlatın; yazılı bir yol haritasıyla geri dönelim."))
    body = ribbon() + util_bar() + header() + hero + sub + '<main id="main">' + secs + related + form + "</main>" + callback_band() + footer()
    return head(p["title"], p["desc"]) + body + scripts(offices=p.get("offices", False))
