#!/usr/bin/env python3
"""Rewrite the internal href values of the approved A homepage.

Reads the pristine copy (index.orig.html) and writes mockups/site/a-net-rota/index.html.
Only href attribute values of internal links change; nothing else is touched.
"""
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
SRC = HERE / "index.orig.html"
DST = ROOT / "mockups" / "site" / "a-net-rota" / "index.html"
P = "/a-net-rota/"

# Link text -> route (nav, mobile menu, footer, "Ayrıca" line)
BY_TEXT = {
    "Dil okulları": "dil-okullari/hub/",
    "Üniversite": "universite/hub/",
    "Üniversite (lisans)": "universite/hub/",
    "Yüksek lisans": "yuksek-lisans/hub/",
    "Lise": "lise/overview/",
    "Yurtdışında lise": "lise/overview/",
    "Yaz okulu": "yaz-okulu/ingiltere/",
    "Work &amp; Travel": "work-travel/overview/",
    "Diploma ve sertifika": "sertifika/hub/",
    "Diploma ve sertifika programları": "sertifika/hub/",
    "Work &amp; Study": "work-study/overview/",
    # Teach in USA has no page of its own on the live site; its card goes to the Work & Travel overview
    "Teach in USA": "work-travel/overview/",
    "Sınav hazırlığı: IELTS, TOEFL iBT, SAT, GRE/GMAT": "dil-okullari/ielts-kurs/",
    "Sınav hazırlığı": "dil-okullari/ielts-kurs/",
    "sınav hazırlığı": "dil-okullari/ielts-kurs/",
}

# Lane cards, in document order
LANES = [
    "dil-okullari/hub/",
    "universite/hub/",
    "yuksek-lisans/hub/",
    "lise/overview/",
    "yaz-okulu/ingiltere/",
    "work-travel/overview/",
]

# Country tiles, by country name (matching live route where one exists)
TILES = {
    "İngiltere": "dil-okullari/ingiltere/",
    "ABD": "yuksek-lisans/abd/",
    "Almanya": "universite/almanya/",
    "Hollanda": "universite/hollanda/",
    "Kanada": "dil-okullari/kanada/",
    "İrlanda": "dil-okullari/irlanda/",
    "Avustralya": "dil-okullari/avustralya/",
    "İtalya": "dil-okullari/italya/",
    "Malta": "dil-okullari/malta/",
    "Polonya": "universite/polonya/",
    "Macaristan": "universite/macaristan/",
    "Fransa": "dil-okullari/fransa/",
    "İspanya": "dil-okullari/ispanya/",
    "Dubai (BAE)": "dil-okullari/dubai/",
    "Güney Afrika": "dil-okullari/guney-afrika/",
}


def main() -> None:
    src = SRC.read_text(encoding="utf-8")
    lines = src.split("\n")
    out = []
    lane_i = 0
    changed = 0
    for line in lines:
        new = line

        # brand
        if 'class="brand"' in line and 'href="#"' in line:
            new = line.replace('href="#"', f'href="{P}"', 1)

        # lane cards (in order)
        elif 'class="lane-link"' in line and 'href="#"' in line:
            new = line.replace('href="#"', f'href="{P}{LANES[lane_i]}"', 1)
            lane_i += 1

        # country tiles
        elif 'class="dest-name"' in line and 'href="#"' in line:
            name = re.search(r'class="dest-name">([^<]+)<', line).group(1)
            new = line.replace('href="#"', f'href="{P}{TILES[name]}"', 1)

        # text-keyed links: every <a href="#programlar">TEXT</a> or <a href="#">TEXT</a> that is a program link
        else:
            def sub(m):
                href, text = m.group(1), m.group(2)
                if text in BY_TEXT and (href == "#programlar" or href == "#"):
                    return f'<a href="{P}{BY_TEXT[text]}">{text}</a>'
                return m.group(0)
            new = re.sub(r'<a href="(#programlar|#)">([^<]+)</a>', sub, line)

        if new != line:
            changed += 1
        out.append(new)

    assert lane_i == len(LANES), lane_i
    DST.parent.mkdir(parents=True, exist_ok=True)
    DST.write_text("\n".join(out), encoding="utf-8")
    print(f"lines changed: {changed}")


if __name__ == "__main__":
    sys.exit(main())
