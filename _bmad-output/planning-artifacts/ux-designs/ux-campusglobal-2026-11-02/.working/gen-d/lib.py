# Rendering helpers shared by the homepage and the inner pages of direction D.
import html
import re
from data import *
from brand import *

RIBBON_TEXT = "Yön D · Rehber: IDP gibi başarılı bir danışmanlık sitesinin yapısı, Campus Global içeriğiyle."


def esc(s):
    return html.escape(str(s), quote=True)


def href(path):
    if path.startswith("http") or path.startswith("#") or path.startswith("tel:") or path.startswith("mailto:"):
        return path
    return BASE + path


def fmt(s):
    """Escape, then turn [veri: x] into a chip and [[text|/path/]] into a link."""
    s = esc(s)
    s = re.sub(r"\[veri: ([^\]]+)\]", lambda m: f'<span class="ph">[veri: {m.group(1)}]</span>', s)
    s = re.sub(r"\[\[(.+?)\|(.+?)\]\]", lambda m: f'<a href="{href(html.unescape(m.group(2)))}">{m.group(1)}</a>', s)
    return s


def icon(name, cls=""):
    c = f' class="{cls}"' if cls else ""
    return f'<i data-lucide="{name}"{c} aria-hidden="true"></i>'


def flag(code):
    return f'<span class="fi fi-{code}" aria-hidden="true"></span>'


def head(title, desc, depth_assets="/d-rehber/assets", extra_js=""):
    return f"""<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="only light">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<meta name="robots" content="noindex">
<link rel="icon" type="image/png" href="https://campusglobal.com.tr/Campus%20Global%20Logo%20Tek.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&amp;display=swap">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/lipis/flag-icons@7/css/flag-icons.min.css">
<link rel="stylesheet" href="{depth_assets}/site.css">
<link rel="stylesheet" href="{depth_assets}/brand.css">
<link rel="stylesheet" href="{depth_assets}/mobile.css">
<script>document.documentElement.classList.add('js');</script>
</head>
<body>
<a class="skip" href="#main">Ana içeriğe geç</a>
"""


def ribbon():
    return f"""<div class="ribbon" id="ribbon" role="note" aria-label="Tasarım yönü notu">
  <div class="wrap ribbon-row">
    <p class="ribbon-text"><strong>Yön D · Rehber:</strong> IDP gibi başarılı bir danışmanlık sitesinin yapısı, Campus Global içeriğiyle.</p>
    <button type="button" class="ribbon-btn" id="ribbon-close" aria-label="Notu kapat">{icon("x")}</button>
  </div>
</div>
"""


def util_bar():
    return f"""<div class="util">
  <div class="wrap">
    <span class="badge">{icon("badge-check")} ICEF akrediteli acente · IAS #7081</span>
    <ul>
      <li><a href="{href('/rehber/')}">Rehberler</a></li>
      <li><a href="{href('/etkinlikler/')}">Etkinlikler</a></li>
      <li><a href="{href('/iletisim/#subeler')}">Şubeler</a></li>
      <li><a href="tel:{PHONE_TEL}">{icon("phone")} {PHONE}</a></li>
    </ul>
  </div>
</div>
"""


def header():
    lanes = "".join(
        f'<a href="{href(p)}"><span class="ico">{icon(ic)}</span><span><b>{esc(n)}</b><small>{esc(d)}</small></span></a>'
        for _, n, p, ic, d in LANES
    )
    ctr = "".join(
        f'<a href="{href(c[3][0][1])}">{flag(c[2])}<span>{esc(c[1])}</span></a>' for c in COUNTRIES
    )
    stages = "".join(
        f'<a href="{href("/")}#asama-{i+1}"><span class="num">{i+1}</span><span><b>{esc(s[0])}</b><small>{esc(s[1])}</small></span></a>'
        for i, s in enumerate(STAGES)
    )
    exams = "".join(f'<a href="{href(p)}"><span>{esc(n)}</span></a>' for n, p in EXAMS)
    chev = icon("chevron-down", "chev")

    def dd(label, cls, inner):
        return f'<li class="has-dd"><button type="button" class="dd-btn" aria-expanded="false" aria-haspopup="true">{label} {chev}</button><div class="dd {cls}">{inner}</div></li>'

    nav = (
        dd("Eğitim yolculuğu", "dd-stages", stages)
        + dd("Ülkeler", "dd-countries", ctr)
        + dd("Programlar", "dd-lanes", lanes)
        + dd("Sınav hazırlık", "dd-exams", exams)
        + f'<li><a href="{href("/iletisim/#subeler")}">Şubeler</a></li>'
    )
    # mobile drawer
    d_lanes = "".join(f'<a href="{href(p)}">{icon(ic)} {esc(n)}</a>' for _, n, p, ic, d in LANES)
    d_ctr = "".join(f'<a href="{href(c[3][0][1])}">{flag(c[2])} {esc(c[1])}</a>' for c in COUNTRIES)
    d_st = "".join(f'<a href="{href("/")}#asama-{i+1}">{i+1}. {esc(s[0])}</a>' for i, s in enumerate(STAGES))
    d_ex = "".join(f'<a href="{href(p)}">{esc(n)}</a>' for n, p in EXAMS)
    chev2 = icon("chevron-down")
    return f"""<header class="hdr">
  <div class="wrap">
    <a class="logo" href="{href('/')}" aria-label="Campus Global ana sayfa"><img src="{LOGO}" width="120" height="40" alt="Campus Global"></a>
    <nav class="nav" aria-label="Ana menü"><ul>{nav}</ul></nav>
    <div class="hdr-cta">
      <a class="hdr-tel" href="tel:{PHONE_TEL}">{icon("phone")} {PHONE}</a>
      <a class="btn btn-red btn-sm" href="#form">Ücretsiz danışmanlık</a>
    </div>
    <button type="button" class="menu-btn" id="menu-btn" aria-label="Menüyü aç" aria-expanded="false" aria-controls="drawer">{icon("menu")}</button>
  </div>
</header>
<aside class="drawer" id="drawer" aria-label="Mobil menü">
  <div class="drawer-head"><a class="logo" href="{href('/')}"><img src="{LOGO}" width="120" height="40" alt="Campus Global"></a><button type="button" class="menu-btn" data-close-drawer aria-label="Menüyü kapat">{icon("x")}</button></div>
  <div class="drawer-body">
    <details><summary>Eğitim yolculuğu {chev2}</summary><div class="dl">{d_st}</div></details>
    <details><summary>Programlar {chev2}</summary><div class="dl">{d_lanes}</div></details>
    <details><summary>Ülkeler {chev2}</summary><div class="dl">{d_ctr}</div></details>
    <details><summary>Sınav hazırlık {chev2}</summary><div class="dl">{d_ex}</div></details>
    <a class="drawer-plain" href="{href('/iletisim/#subeler')}">Şubeler</a>
    <a class="drawer-plain" href="{href('/iletisim/')}">İletişim</a>
  </div>
  <div class="drawer-foot"><a class="btn btn-red" href="#form" data-close-drawer>Ücretsiz danışmanlık al</a><a class="btn btn-ghost" href="tel:{PHONE_TEL}">{icon("phone")} {PHONE}</a></div>
</aside>
<div class="drawer-bg" id="drawer-bg"></div>
"""


def lead_form(program="", country="", title="Ücretsiz danışmanlık talebi", sub="Birkaç alan, bir dakika. Danışmanınız aynı iş günü içinde dönüş hedefiyle sizi arar.", fid="lead-form"):
    po = "".join(
        f'<option value="{esc(p)}"{" selected" if p == program else ""}>{esc(p)}</option>' for p in PROGRAM_OPTIONS
    )
    co = "".join(
        f'<option value="{esc(c)}"{" selected" if c == country else ""}>{esc(c)}</option>' for c in COUNTRY_OPTIONS
    )
    return f"""<div class="form-card">
  <form class="lead-form" id="{fid}" novalidate>
    <h3>{esc(title)}</h3>
    <p class="sub">{esc(sub)}</p>
    <div class="form-grid">
      <div class="fld" data-f="name"><label for="{fid}-name">Ad soyad</label><input class="inp" id="{fid}-name" name="name" autocomplete="name" placeholder="Adınız ve soyadınız"><span class="msg">{icon("circle-alert")} Lütfen adınızı ve soyadınızı yazın.</span></div>
      <div class="fld" data-f="phone"><label for="{fid}-phone">Telefon</label><input class="inp" id="{fid}-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="05XX XXX XX XX"><span class="msg">{icon("circle-alert")} Telefon numaranızı 05XX XXX XX XX biçiminde yazın.</span></div>
      <div class="form-grid two">
        <div class="fld" data-f="program"><label for="{fid}-program">İlgilendiğiniz program</label><select class="inp" id="{fid}-program" name="program"><option value="">Seçin</option>{po}</select><span class="msg">{icon("circle-alert")} Bir program seçin.</span></div>
        <div class="fld" data-f="country"><label for="{fid}-country">Hedef ülke</label><select class="inp" id="{fid}-country" name="country"><option value="">Seçin (isteğe bağlı)</option>{co}</select></div>
      </div>
      <input type="hidden" name="note" value="">
      <div class="fld" data-f="kvkk"><label class="check"><input type="checkbox" name="kvkk"><span>[[KVKK aydınlatma metnini|/kvkk/]] okudum, iletişim kurulmasını kabul ediyorum.</span></label><span class="msg">{icon("circle-alert")} Devam etmek için onay gerekli.</span></div>
      <button class="btn btn-red" type="submit">Ücretsiz danışmanlık al {icon("arrow-right")}</button>
    </div>
    <p class="form-note">Bilgileriniz yalnızca sizinle iletişime geçmek için kullanılır.</p>
  </form>
  <div class="form-ok" role="status"><span class="ico">{icon("check")}</span><h3>Talebiniz alındı</h3><p class="sub" style="margin:8px 0 0">Danışmanınız aynı iş günü içinde dönüş hedefiyle sizi arayacak.</p></div>
</div>
""".replace("[[KVKK aydınlatma metnini|/kvkk/]]", f'<a href="{href("/kvkk/")}">KVKK aydınlatma metnini</a>')


def lead_section(program="", country="", heading="Planınızı birlikte çizelim", lede="Hedefinizi, bütçenizi ve takviminizi anlatın; yazılı bir yol haritasıyla geri dönelim.", sec_id="form"):
    pts = [
        "Ücretsiz ön görüşme, ofiste, çevrim içi ya da telefonla",
        "Kalem kalem yazılı bütçe özeti, gizli ücret yok",
        "Başvuru ve vize evrakları tek dosyada, tek iletişim hattı",
    ]
    li = "".join(f"<li>{icon('check')}<span>{esc(p)}</span></li>" for p in pts)
    return f"""<section class="sec lead blk" id="{sec_id}" aria-labelledby="lead-h">
  <div class="wrap lead-grid">
    <div class="rv">
      <span class="eyebrow">Ücretsiz danışmanlık</span>
      <h2 id="lead-h">{esc(heading)}</h2>
      <p class="lede">{esc(lede)}</p>
      <ul class="lead-points">{li}</ul>
      <div class="lead-alt">
        <a href="tel:{PHONE_TEL}">{icon("phone")} {PHONE}</a>
        <a href="#">{icon("message-circle")} WhatsApp <span class="ph">[veri: WhatsApp hattı]</span></a>
        <a href="mailto:{MAIL}">{icon("mail")} {MAIL}</a>
      </div>
    </div>
    <div class="rv">{lead_form(program, country)}</div>
  </div>
</section>
"""


def callback_band():
    return f"""<section class="callback" aria-labelledby="cb-h">
  <div class="wrap">
    <h2 id="cb-h">Yurtdışı eğitim için yardım ister misiniz?</h2>
    <div class="cb-grid">
      <a class="cb" href="{href('/iletisim/')}"><span class="ico">{icon("calendar-check")}</span><b>Randevu alın</b><span>Şubede yüz yüze ya da çevrim içi ön görüşme</span></a>
      <a class="cb" href="#form"><span class="ico">{icon("phone-call")}</span><b>Sizi arayalım</b><span>Formu doldurun, aynı iş günü içinde dönüş hedefi</span></a>
      <a class="cb" href="tel:{PHONE_TEL}"><span class="ico">{icon("phone")}</span><b>{PHONE}</b><span>{HOURS} · WhatsApp <span class="ph">[veri: WhatsApp hattı]</span></span></a>
    </div>
  </div>
</section>
"""


def footer():
    progs = "".join(f'<li><a href="{href(p)}">{esc(n)}</a></li>' for _, n, p, _, _ in LANES)
    ctr = "".join(f'<li><a href="{href(c[3][0][1])}">{esc(c[1])}</a></li>' for c in COUNTRIES[:8])
    guides = [
        ("İngiltere'de dil okulu fiyatları", "/dil-okullari/ingiltere/"),
        ("Almanya'da üniversite başvurusu", "/universite/almanya/"),
        ("IELTS sınav hazırlık danışmanlığı", "/dil-okullari/ielts-kurs/"),
        ("ABD'de yüksek lisans başvurusu", "/yuksek-lisans/abd/"),
    ]
    gl = "".join(f'<li><a href="{href(p)}">{esc(n)}</a></li>' for n, p in guides)
    off = "".join(f'<li><a href="{href("/iletisim/#subeler")}">{esc(c)} · {esc(a)}</a></li>' for _, c, a, _ in OFFICES)
    return f"""<footer class="footer">
  <div class="wrap">
    <div class="foot-grid">
      <div>
        <a class="foot-logo" href="{href('/')}"><img src="{LOGO}" width="120" height="34" alt="Campus Global"></a>
        <p>Türkiye genelinden yurtdışında dil okulu, lisans ve yüksek lisans adayları için başvuru, evrak ve vize süreçlerinde tek noktadan koordinasyon.</p>
        <span class="icef">{icon("badge-check")} ICEF akrediteli acente · IAS #7081</span>
      </div>
      <details class="fcol" open><summary><h4>Programlar</h4></summary><ul>{progs}</ul></details>
      <details class="fcol" open><summary><h4>Ülkeler</h4></summary><ul>{ctr}</ul></details>
      <details class="fcol" open><summary><h4>Popüler rehberler</h4></summary><ul>{gl}</ul></details>
      <details class="fcol" open><summary><h4>Şubeler</h4></summary><ul>{off}</ul></details>
      <div>
        <h4>İletişim</h4>
        <p>{esc(ADDRESS_ANKARA)}</p>
        <p><a href="tel:{PHONE_TEL}">{PHONE}</a></p>
        <p><a href="mailto:{MAIL}">{MAIL}</a></p>
        <p>{HOURS}</p>
      </div>
    </div>
    <div class="foot-bottom">
      <span>© 2026 Campus Global · Tüm hakları saklıdır.</span>
      <details class="preview-note"><summary>Önizleme notu</summary><p>Bu sayfa bir tasarım önizlemesidir. Görseller örnektir; kesikli sarı alanlar <span class="ph">[veri: ...]</span> henüz elimizde olmayan bilgilerdir, uydurma rakam gösterilmez.</p></details>
    </div>
  </div>
</footer>
<div class="sticky-bar" id="sticky-bar" role="region" aria-label="Hızlı eylemler">
  <a href="tel:{PHONE_TEL}">{icon("phone")} Ara</a>
  <a href="#" aria-label="WhatsApp (hat bilgisi bekleniyor)">{icon("message-circle")} WhatsApp</a>
  <a class="red" href="#form">Ücretsiz danışmanlık</a>
</div>
<div class="fab-wrap" id="fab-wrap">
  <div class="fab-pop" id="fab-pop" role="dialog" aria-label="Hızlı iletişim">
    <a href="#form"><span class="ico">{icon("phone-call")}</span><span>Sizi arayalım<small>Formu doldurun, dönüş yapalım</small></span></a>
    <a href="tel:{PHONE_TEL}"><span class="ico">{icon("phone")}</span><span>{PHONE}<small>{HOURS}</small></span></a>
    <a href="{href('/iletisim/')}"><span class="ico">{icon("map-pin")}</span><span>Şubeni bul<small>6 şube, 6 şehir</small></span></a>
  </div>
  <button type="button" class="fab" id="fab-btn" aria-expanded="false" aria-controls="fab-pop">{icon("headset")} Danışmana sor</button>
</div>
"""


def scripts(home=False, offices=False):
    s = '<script src="https://unpkg.com/lucide@1.66.0/dist/umd/lucide.min.js"></script>\n'
    if home or offices:
        s += f'<script src="{BASE}/assets/data.js"></script>\n'
    s += f'<script src="{BASE}/assets/site.js"></script>\n<script src="{BASE}/assets/brand.js"></script>\n<script src="{BASE}/assets/mobile.js"></script>\n<script src="{BASE}/assets/mobile-ux.js"></script>\n</body>\n</html>\n'
    return s


def office_finder():
    tabs = "".join(
        f'<button type="button" class="office-tab" role="tab" data-id="{i}" aria-selected="false"><span>{esc(c)}</span><small>{esc(a)}</small></button>'
        for i, c, a, _ in OFFICES
    )
    return f"""<div class="offices">
  <div class="office-tabs" role="tablist" aria-label="Şube seçin">{tabs}</div>
  <div class="office-card" id="office-card" aria-live="polite"></div>
</div>"""
