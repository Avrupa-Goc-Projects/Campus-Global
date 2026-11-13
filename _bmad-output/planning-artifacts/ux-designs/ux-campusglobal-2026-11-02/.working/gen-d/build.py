#!/usr/bin/env python3
"""Builds mockups/site/d-rehber/ (homepage, 17 inner pages, 404, assets). Run: python3 build.py"""
import os
import shutil
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
OUT = os.path.abspath(os.path.join(HERE, "..", "..", "mockups", "site", "d-rehber"))

from lib import *
from blocks import inner_page
from home import home, data_js
import content1
import content2

NAV = {
    "hizli": "Hızlı bakış", "kimler": "Kimler için", "ulkeler": "Ülkeler", "kararlar": "Kararlar", "surec": "Süreç", "adimlar": "Adımlar", "plan": "Plan",
    "maliyet": "Bütçe", "butce": "Bütçe", "sss": "SSS", "neden": "Neden", "bolge": "Bölgeler", "program": "Programlar", "konaklama": "Konaklama", "vize": "Vize",
    "sistem": "Sistem", "giris": "Giriş yolları", "dil": "Dil", "garanti": "Garanti", "tur": "Türler", "dosya": "Dosya", "karsilastir": "Karşılaştırma",
    "shortlist": "Kısa liste", "bilesen": "Başvuru", "funding": "Funding", "modeller": "Modeller", "zaman": "Zamanlama", "ulke": "Ülkeler", "kisa": "Kısa liste",
    "kulup": "Kulüpler", "aile": "Aile için", "sehir": "Şehirler", "kiyas": "Karşılaştırma", "ielts": "IELTS", "sigorta": "Sigorta", "saglik": "Sağlık",
    "dijital": "Dijital", "liste": "Kontrol", "tipler": "Tipler", "fark": "Fark", "model": "Model", "pgwp": "PGWP ve co-op", "eyalet": "Eyaletler",
    "sorular": "Sorular", "yasam": "Yaşam", "sure": "Süre", "kapsam": "Kapsam", "takvim": "Takvim", "uyari": "Önce okuyun", "kimlik": "Kimlik",
    "ingilizce": "İngilizce", "evrak": "Evrak", "kanallar": "Kanallar", "subeler": "Şube bulucu", "randevu": "Randevu", "gpa": "GPA ve AP", "modeller2": "Modeller",
}


def write(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        f.write(text)


def notfound():
    items = "".join(
        f'<a class="guide" href="{href(p)}"><span class="tag">{esc(s)}</span><h3>{esc(t)}</h3><p>{esc(d)}</p></a>'
        for p, (s, t, d, _) in ROUTES.items()
    )
    body = ribbon() + util_bar() + header() + f"""<main id="main">
<section class="nf"><div class="wrap">
  <span class="eyebrow">404 · önizleme dışı</span>
  <h1>Bu sayfa önizlemenin henüz parçası değil</h1>
  <p class="lede" style="font-size:1.125rem;color:var(--ink-700);max-width:680px;margin:16px 0 24px">Campus Global sitesindeki bu adres gerçek, ama D · Rehber önizlemesinde yalnızca ana sayfa ve her bölümden örnek sayfalar hazır. Aşağıdaki sayfalardan devam edebilirsiniz.</p>
  <div class="hero-actions"><a class="btn btn-red" href="{href('/')}">Ana sayfaya dön</a><a class="btn btn-ghost" href="{href('/iletisim/')}">İletişim</a></div>
  <div class="nf-list" style="margin-top:36px">{items}</div>
</div></section>
</main>""" + lead_section(heading="Aradığınız sayfa yerine konuşalım", lede="Hangi konuyu arıyordunuz? Danışmanımız doğru rehbere ya da doğru kişiye yönlendirsin.") + callback_band() + footer()
    return head("Sayfa bulunamadı | Campus Global (Yön D · Rehber)", "Bu sayfa önizlemenin henüz parçası değil.") + body + scripts()


def main():
    # clean generated output (keep nothing else in this folder)
    if os.path.isdir(OUT):
        shutil.rmtree(OUT)
    os.makedirs(os.path.join(OUT, "assets"))
    shutil.copy(os.path.join(HERE, "site.css"), os.path.join(OUT, "assets", "site.css"))
    shutil.copy(os.path.join(HERE, "site.js"), os.path.join(OUT, "assets", "site.js"))
    shutil.copy(os.path.join(HERE, "brand.css"), os.path.join(OUT, "assets", "brand.css"))
    shutil.copy(os.path.join(HERE, "brand.js"), os.path.join(OUT, "assets", "brand.js"))
    shutil.copy(os.path.join(HERE, "mobile.js"), os.path.join(OUT, "assets", "mobile.js"))
    shutil.copy(os.path.join(HERE, "mobile.css"), os.path.join(OUT, "assets", "mobile.css"))
    shutil.copy(os.path.join(HERE, "mobile-ux.js"), os.path.join(OUT, "assets", "mobile-ux.js"))
    write(os.path.join(OUT, "assets", "data.js"), data_js())
    write(os.path.join(OUT, "index.html"), home())
    write(os.path.join(OUT, "404.html"), notfound())
    pages = content1.PAGES + content2.PAGES
    assert len(pages) == 17, len(pages)
    for p in pages:
        for b in p["blocks"]:
            if not b.get("nav"):
                b["nav"] = NAV.get(b["id"], b["h"])
        assert p["path"] in ROUTES, p["path"]
        write(os.path.join(OUT, p["path"].strip("/"), "index.html"), inner_page(p))
    print("built", len(pages) + 2, "pages into", OUT)


if __name__ == "__main__":
    main()
