#!/usr/bin/env python3
"""Build the 17 inner pages + 404 for direction A (Net Rota).

Run after patch_home.py:  python3 build.py
"""
import re
import shutil
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import lib
from lib import (SITE, PFX, PAGE_ORDER, CARDS, url, fmt, esc, page_shell, render_page, render_form,
                 photo_url, photo_alt, render_crumbs, eyebrow)
import content1, content2, content3

PAGES = content1.PAGES + content2.PAGES + content3.PAGES


def write(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")


def render_404() -> str:
    groups = []
    for label, paths in PAGE_ORDER:
        links = "".join(
            f'<a href="{url(p)}"><span>{fmt(CARDS[p][0])}</span><i data-lucide="arrow-right"></i></a>' for p in paths
        )
        groups.append(f'<div class="nf-group"><h2>{fmt(label)}</h2>{links}</div>')
    hero = f"""  <section class="hero hero--inner hero--compact" aria-labelledby="hero-title">
    <div class="shell hero-grid">
      <div class="hero-copy">
        {eyebrow("404 · Önizlemede henüz yok")}
        <h1 class="nf-title" id="hero-title"><span class="title-line">Bu sayfa önizlemede</span> <span class="title-line">henüz hazır değil.</span></h1>
        <p class="hero-dek">Aradığınız adres gerçek sitede var; bu tasarım önizlemesinde ise yalnızca 17 örnek sayfa hazır. Aşağıdaki listeden hazır sayfalara geçebilir ya da ana sayfaya dönebilirsiniz.</p>
        <p class="nf-path">İstenen adres: <code id="missing-path">/</code></p>
        <div class="hero-actions">
          <a href="{PFX}" class="btn btn-primary btn-lg" id="hero-cta">Ana sayfaya dön</a>
          <a href="#sayfalar" class="link-quiet">Hazır sayfaları görün</a>
        </div>
      </div>
      <figure class="hero-figure">
        <img src="{photo_url('airport_board', 1600)}"
             srcset="{photo_url('airport_board', 900)} 900w, {photo_url('airport_board', 1600)} 1600w"
             sizes="(min-width: 1024px) 46vw, 100vw"
             alt="{photo_alt('airport_board')}"
             width="1600" height="1064" fetchpriority="high" style="object-position:50% 40%">
        <figcaption>Temsili fotoğraf, Unsplash</figcaption>
      </figure>
    </div>
  </section>"""
    pages = f"""  <section class="section section--tight section--after-hero" id="sayfalar" aria-labelledby="sayfalar-t">
    <div class="shell">
      <div class="section-head">
        {eyebrow("Hazır sayfalar")}
        <h2 class="h2" id="sayfalar-t">Önizlemede hazır 17 sayfa</h2>
        <p class="lead">Her bölümden bir bölüm sayfası ve bir ayrıntı sayfası; hepsi ana sayfayla aynı dili konuşur.</p>
      </div>
      <div class="nf-grid">{''.join(groups)}</div>
    </div>
  </section>"""
    form = render_form(dict(
        program="Henüz karar vermedim", country="Henüz karar vermedim",
        lead="Aradığınızı bulamadıysanız bilgilerinizi bırakın; danışmanınız aynı gün sizi arasın."), "404")
    body = render_crumbs([("Ana sayfa", ""), ("Sayfa önizlemede henüz yok", "404.html")]) + "\n\n" + hero + "\n\n" + pages + "\n\n" + form
    return page_shell(
        title="Sayfa önizlemede henüz yok",
        desc="Bu adres tasarım önizlemesinde henüz hazır değil. Yön A: Net Rota.",
        ribbon_label="404, bu sayfa önizlemede henüz yok",
        ribbon_note="Önizlemede hazır olmayan her adres bu sayfaya düşer. Canlı sitede var olan ama burada hazırlanmamış rotalar (ör. Kanada dil okulu) için dürüst bir karşılama: ne olduğunu söyler, hazır 17 sayfayı gösterir.",
        section=None,
        body=body,
    )


def main() -> None:
    n = 0
    for p in PAGES:
        out = SITE / p["path"] / "index.html"
        write(out, render_page(p))
        n += 1
    write(SITE / "404.html", render_404())
    n += 1
    shutil.copyfile(Path(__file__).resolve().parent / "site.js", SITE / "assets" / "site.js")
    print(f"built {n} pages + assets/site.js")


if __name__ == "__main__":
    main()
