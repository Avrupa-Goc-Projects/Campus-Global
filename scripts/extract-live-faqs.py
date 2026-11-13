#!/usr/bin/env python3
"""
One-off FAQ seed for the Campus Global Astro site (WP-09a).

Reads the FAQPage JSON-LD of every live campusglobal.com.tr page listed in the 301 map
(report 04, Appendix A, 162 rows), and writes one JSON file per distinct question/answer pair to
src/content/faqs/<line>/<slug>.json, following the `faqs` collection schema in src/content.config.ts:

    { "q": str, "a": str, "scope": [route, ...], "source": "live", "reviewed": false, "updated": null }

Rules
- Standard library only. Network: polite sequential fetch (delay between requests), cached on disk.
- `scope` holds the NEW site route of the page the pair came from (301 map target column), so the
  FAQ follows the page when it moved or was merged. `kosullu` rows keep their intended target.
- `<line>` is the line id (src/data/lines.json) owning the NEW route, or `genel` for the home page and
  the core pages (owned by the home/contact WP).
- Identical pairs (same normalised question and answer) are merged and their scopes joined. The same
  QUESTION with a different ANSWER is kept as a separate file: live answers are country specific
  (for example "IELTS merkezi?" on Avusturya vs Macaristan), so collapsing them would put the wrong
  answer on the other page. Those files get the old page slug as a suffix.
- `reviewed` is always false and `updated` null (the live dateModified is bulk generated).
- After this seed each `faqs/<line>/` folder belongs to its line WP, so the script refuses to touch
  an existing file unless --force is given.

Usage
  python3 scripts/extract-live-faqs.py                       # fetch (cached) and write
  python3 scripts/extract-live-faqs.py --dry-run             # report only, write nothing
  python3 scripts/extract-live-faqs.py --html-dir DIR        # offline: DIR/<path with / as __>.html
  python3 scripts/extract-live-faqs.py --force               # overwrite existing seed files
"""

from __future__ import annotations

import argparse
import collections
import json
import re
import sys
import tempfile
import time
import unicodedata
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MAP_FILE = ROOT / "_bmad-output/planning-artifacts/astro-build/04-cg-routes-content.md"
LINES_FILE = ROOT / "src/data/lines.json"
OUT_DIR = ROOT / "src/content/faqs"
BASE = "https://campusglobal.com.tr"
EM_DASH = "\u2014"

ROW_RE = re.compile(r"^(/\S*)\s+->\s+(/\S*)\s+(ayni|tasi|birlestir|kosullu)\b")
LD_RE = re.compile(r"<script[^>]*application/ld\+json[^>]*>(.*?)</script>", re.S | re.I)
TR_ASCII = str.maketrans({"ı": "i", "İ": "i", "ş": "s", "Ş": "s", "ğ": "g", "Ğ": "g", "ü": "u", "Ü": "u", "ö": "o", "Ö": "o", "ç": "c", "Ç": "c"})


def parse_map(path: Path) -> list[tuple[str, str]]:
    """Return [(old_path, new_path)] from the Appendix A code block, in file order."""
    text = path.read_text(encoding="utf-8")
    start = text.index("## Appendix A")
    rows: list[tuple[str, str]] = []
    seen: set[str] = set()
    for line in text[start:].splitlines():
        m = ROW_RE.match(line)
        if m and m.group(1) not in seen:
            seen.add(m.group(1))
            rows.append((m.group(1), m.group(2)))
    return rows


def load_line_hubs() -> list[tuple[str, str]]:
    """[(hubPath, lineId)] from src/data/lines.json."""
    lines = json.loads(LINES_FILE.read_text(encoding="utf-8"))
    return [(l["hubPath"], l["id"]) for l in lines]


def line_of(new_path: str, hubs: list[tuple[str, str]]) -> str:
    for hub, line_id in hubs:
        if new_path.startswith(hub):
            return line_id
    return "genel"


def cache_name(old_path: str) -> str:
    return (old_path.strip("/").replace("/", "__") or "home") + ".html"


def fetch(old_path: str, cache: Path, delay: float) -> str:
    target = cache / cache_name(old_path)
    if target.exists() and target.stat().st_size > 0:
        return target.read_text(encoding="utf-8")
    last: Exception | None = None
    for attempt in range(3):
        try:
            req = urllib.request.Request(BASE + old_path, headers={"User-Agent": "Mozilla/5.0 (campusglobal faq seed; polite)"})
            with urllib.request.urlopen(req, timeout=25) as resp:
                body = resp.read().decode("utf-8", "replace")
            cache.mkdir(parents=True, exist_ok=True)
            target.write_text(body, encoding="utf-8")
            time.sleep(delay)
            return body
        except (urllib.error.URLError, TimeoutError, OSError) as exc:
            last = exc
            time.sleep(1.5 * (attempt + 1))
    raise RuntimeError(f"fetch failed for {old_path}: {last}")


def walk(node):
    if isinstance(node, list):
        for item in node:
            yield from walk(item)
    elif isinstance(node, dict):
        yield node
        for value in node.values():
            yield from walk(value)


def clean(text: str) -> str:
    text = text.replace(EM_DASH, ", ")
    return re.sub(r"\s+", " ", text).strip()


def extract_pairs(html: str) -> list[tuple[str, str]]:
    pairs: list[tuple[str, str]] = []
    for block in LD_RE.findall(html):
        try:
            data = json.loads(block)
        except json.JSONDecodeError:
            continue
        for node in walk(data):
            if node.get("@type") != "FAQPage":
                continue
            entities = node.get("mainEntity") or []
            if isinstance(entities, dict):
                entities = [entities]
            for ent in entities:
                q = clean(str(ent.get("name", "")))
                answer = ent.get("acceptedAnswer") or {}
                a = clean(str(answer.get("text", ""))) if isinstance(answer, dict) else ""
                if q and a:
                    pairs.append((q, a))
    return pairs


def norm(text: str) -> str:
    return re.sub(r"\s+", " ", text.casefold().replace("’", "'")).strip()


def slugify(text: str, limit: int = 64) -> str:
    text = unicodedata.normalize("NFC", text).translate(TR_ASCII)
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode("ascii").lower()
    text = re.sub(r"[^a-z0-9]+", "-", text).strip("-")
    if len(text) > limit:
        text = text[:limit].rsplit("-", 1)[0] or text[:limit]
    return text or "faq"


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--out", type=Path, default=OUT_DIR)
    ap.add_argument("--map", type=Path, default=MAP_FILE)
    ap.add_argument("--html-dir", type=Path, default=None, help="offline source: use only cached HTML in this dir")
    ap.add_argument("--cache", type=Path, default=Path(tempfile.gettempdir()) / "cg-live-faqs")
    ap.add_argument("--delay", type=float, default=0.4)
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--force", action="store_true", help="overwrite existing files")
    args = ap.parse_args()

    rows = parse_map(args.map)
    if len(rows) != 162:
        print(f"warning: expected 162 map rows, parsed {len(rows)}", file=sys.stderr)
    hubs = load_line_hubs()
    cache = args.html_dir or args.cache

    # (norm q, norm a) -> record
    records: dict[tuple[str, str], dict] = collections.OrderedDict()
    pages_without_faq: list[str] = []
    total_pairs = 0
    for old, new in rows:
        html = fetch(old, cache, args.delay) if args.html_dir is None else (cache / cache_name(old)).read_text(encoding="utf-8")
        pairs = extract_pairs(html)
        if not pairs:
            pages_without_faq.append(old)
        for q, a in pairs:
            total_pairs += 1
            key = (norm(q), norm(a))
            rec = records.get(key)
            if rec is None:
                rec = records[key] = {"q": q, "a": a, "scope": [], "old": [], "lines": []}
            if new not in rec["scope"]:
                rec["scope"].append(new)
                rec["old"].append(old)
                rec["lines"].append(line_of(new, hubs))

    by_question: dict[str, list[dict]] = collections.defaultdict(list)
    for rec in records.values():
        by_question[norm(rec["q"])].append(rec)

    used: dict[str, set[str]] = collections.defaultdict(set)  # line -> slugs
    outputs: list[tuple[Path, dict]] = []
    per_line: collections.Counter[str] = collections.Counter()
    for rec in records.values():
        line = collections.Counter(rec["lines"]).most_common(1)[0][0]  # majority line, first seen wins ties
        slug = slugify(rec["q"])
        if len(by_question[norm(rec["q"])]) > 1:
            slug = f"{slug}-{slugify(rec['old'][0].strip('/').replace('/', '-'), 40)}"
        base, n = slug, 2
        while slug in used[line]:
            slug, n = f"{base}-{n}", n + 1
        used[line].add(slug)
        data = {"q": rec["q"], "a": rec["a"], "scope": rec["scope"], "source": "live", "reviewed": False, "updated": None}
        outputs.append((args.out / line / f"{slug}.json", data))
        per_line[line] += 1

    unique_q = len(by_question)
    print(f"pages read: {len(rows)}; pages without FAQPage: {len(pages_without_faq)}")
    print(f"pairs: {total_pairs}; distinct pairs (files): {len(outputs)}; unique questions: {unique_q}")
    print("per line: " + ", ".join(f"{k}={v}" for k, v in sorted(per_line.items())))
    if pages_without_faq:
        print("no FAQ on: " + ", ".join(pages_without_faq))

    if args.dry_run:
        print("dry run: nothing written")
        return 0
    existing = [p for p, _ in outputs if p.exists()]
    if existing and not args.force:
        print(f"refusing to overwrite {len(existing)} existing files (first: {existing[0]}); use --force", file=sys.stderr)
        return 1
    for path, data in outputs:
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"wrote {len(outputs)} files under {args.out}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
