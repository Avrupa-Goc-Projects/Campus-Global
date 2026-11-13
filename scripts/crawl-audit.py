#!/usr/bin/env python3
"""Live SEO audit crawler (stdlib only, uses curl for HTTP).

Port of Avrupa Goc 17-seo/teknik/canli-denetim.py (WP-18). The fetch and parse code is unchanged; the
only additions are the --assert step at the bottom and the options it needs.

Reads URLs from sitemap JSON (list of [source, url, lastmod, images]) or a
plain text file (one URL per line, optional second column = expected final status)
and writes one JSON object per URL with status, redirect chain, title, meta
description, canonical, robots, hreflang, H1s, JSON-LD types, visible word count
and selected response headers.

Usage:
    python3 crawl-audit.py urls.txt out.jsonl [--workers 6]
    python3 crawl-audit.py urls.txt out.jsonl --assert [--canonical-origin https://campusglobal.com.tr]
                                              [--expect-noindex] [--min-words 50]

--assert checks every record and exits 1 on any failure:
    final status equals the expected one (default 200), redirect chain length 0, canonical present and
    equal to the final URL (or to --canonical-origin + the final path, for preview hosts), exactly one H1,
    at least one JSON-LD block and none invalid, a non-empty title and description, word count at least
    --min-words. --expect-noindex requires noindex in the robots meta (staging, preview); without it a
    noindex page fails (production crawls). Prints `OK <url>` / `FAIL <url>: <reason>` lines.
"""
import json
import re
import subprocess
import sys
import tempfile
import os
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser

UA = "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36 SEOAudit/1.0"
HEADERS_OF_INTEREST = [
    "cache-control", "content-encoding", "server", "x-cache", "cf-cache-status",
    "x-litespeed-cache", "vary", "x-powered-by", "link", "x-robots-tag",
    "content-type", "age", "expires", "strict-transport-security",
]


class SEOParser(HTMLParser):
    """Collects SEO-relevant tags and visible text from an HTML document."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.title = None
        self._in_title = False
        self.meta = {}
        self.links = []
        self.h1 = []
        self._h1_depth = 0
        self._h1_buf = []
        self.jsonld = []
        self._in_jsonld = False
        self._jsonld_buf = []
        self._skip_depth = 0
        self.text = []
        self.html_lang = None
        self.counts = {"script": 0, "img": 0, "a": 0, "stylesheet": 0, "h2": 0}
        self.img_no_alt = 0
        self.a_hrefs = []

    def handle_starttag(self, tag, attrs):
        a = {k.lower(): (v or "") for k, v in attrs}
        if tag == "html":
            self.html_lang = a.get("lang")
        elif tag == "title" and self.title is None:
            self._in_title = True
            self.title = ""
        elif tag == "meta":
            key = (a.get("name") or a.get("property") or "").lower()
            if key and key not in self.meta:
                self.meta[key] = a.get("content", "")
        elif tag == "link":
            self.links.append(a)
            if "stylesheet" in a.get("rel", ""):
                self.counts["stylesheet"] += 1
        elif tag == "h1":
            self._h1_depth += 1
            self._h1_buf = []
        elif tag == "h2":
            self.counts["h2"] += 1
        elif tag == "img":
            self.counts["img"] += 1
            if not a.get("alt"):
                self.img_no_alt += 1
        elif tag == "a":
            self.counts["a"] += 1
            if a.get("href"):
                self.a_hrefs.append(a["href"])
        if tag == "script":
            self.counts["script"] += 1
            if "ld+json" in a.get("type", ""):
                self._in_jsonld = True
                self._jsonld_buf = []
            else:
                self._skip_depth += 1
        elif tag in ("style", "noscript", "template", "svg"):
            self._skip_depth += 1

    def handle_endtag(self, tag):
        if tag == "title":
            self._in_title = False
        elif tag == "h1" and self._h1_depth:
            self._h1_depth -= 1
            self.h1.append(re.sub(r"\s+", " ", "".join(self._h1_buf)).strip())
        if tag == "script":
            if self._in_jsonld:
                self._in_jsonld = False
                self.jsonld.append("".join(self._jsonld_buf))
            elif self._skip_depth:
                self._skip_depth -= 1
        elif tag in ("style", "noscript", "template", "svg") and self._skip_depth:
            self._skip_depth -= 1

    def handle_data(self, data):
        if self._in_title:
            self.title += data
        if self._in_jsonld:
            self._jsonld_buf.append(data)
            return
        if self._h1_depth:
            self._h1_buf.append(data)
        if not self._skip_depth:
            self.text.append(data)


def collect_types(node, out):
    """Walk JSON-LD and collect every @type value."""
    if isinstance(node, dict):
        t = node.get("@type")
        if isinstance(t, list):
            out.extend(str(x) for x in t)
        elif t:
            out.append(str(t))
        for v in node.values():
            collect_types(v, out)
    elif isinstance(node, list):
        for v in node:
            collect_types(v, out)


def fetch(url):
    with tempfile.TemporaryDirectory() as td:
        hdr, body = os.path.join(td, "h"), os.path.join(td, "b")
        fmt = "%{http_code}|%{url_effective}|%{num_redirects}|%{size_download}|%{time_total}|%{time_starttransfer}"
        cmd = ["curl", "-sS", "-L", "--max-redirs", "10", "--compressed", "-m", "40",
               "-A", UA, "-H", "Accept-Language: tr-TR,tr;q=0.9",
               "-D", hdr, "-o", body, "-w", fmt, url]
        p = subprocess.run(cmd, capture_output=True, text=True)
        rec = {"url": url}
        try:
            code, eff, nred, size, ttot, ttfb = p.stdout.strip().split("|")
        except ValueError:
            rec["error"] = p.stderr.strip()[:200]
            return rec
        rec.update(final_status=int(code), final_url=eff, redirects=int(nred),
                   transfer_bytes=int(float(size)), time_total=float(ttot), ttfb=float(ttfb))
        raw_h = open(hdr, encoding="latin-1").read() if os.path.exists(hdr) else ""
        blocks = [b for b in re.split(r"\r?\n\r?\n", raw_h) if b.strip()]
        chain = []
        for b in blocks:
            m = re.match(r"HTTP/[\d.]+ (\d+)", b)
            if m:
                loc = re.search(r"(?im)^location:\s*(.+)$", b)
                chain.append([int(m.group(1)), loc.group(1).strip() if loc else ""])
        rec["chain"] = chain
        rec["first_status"] = chain[0][0] if chain else None
        last = blocks[-1] if blocks else ""
        h = {}
        for line in last.splitlines()[1:]:
            if ":" in line:
                k, v = line.split(":", 1)
                k = k.strip().lower()
                if k in HEADERS_OF_INTEREST:
                    h[k] = (h.get(k, "") + " " + v.strip()).strip()
        rec["headers"] = h
        # transfer size of decoded body for word counts
        data = open(body, "rb").read() if os.path.exists(body) else b""
        rec["html_bytes"] = len(data)
        if "html" not in h.get("content-type", "html"):
            return rec
        sp = SEOParser()
        try:
            sp.feed(data.decode("utf-8", errors="replace"))
        except Exception as e:  # malformed HTML should not kill the crawl
            rec["parse_error"] = str(e)[:100]
        rec["html_lang"] = sp.html_lang
        rec["title"] = re.sub(r"\s+", " ", sp.title or "").strip()
        rec["meta_desc"] = sp.meta.get("description", "")
        rec["meta_robots"] = sp.meta.get("robots", "")
        rec["og_title"] = sp.meta.get("og:title", "")
        rec["og_image"] = sp.meta.get("og:image", "")
        rec["canonical"] = next((l.get("href") for l in sp.links if l.get("rel", "").lower() == "canonical"), "")
        rec["hreflang"] = [[l.get("hreflang"), l.get("href")] for l in sp.links
                           if l.get("rel", "").lower() == "alternate" and l.get("hreflang")]
        rec["h1"] = sp.h1
        types, bad = [], 0
        for blob in sp.jsonld:
            try:
                collect_types(json.loads(blob), types)
            except Exception:
                bad += 1
        rec["schema_types"] = sorted(set(types))
        rec["jsonld_blocks"] = len(sp.jsonld)
        rec["jsonld_invalid"] = bad
        words = re.findall(r"[\wçğıöşüÇĞİÖŞÜâîû]+", " ".join(sp.text))
        rec["word_count"] = len(words)
        rec["counts"] = sp.counts
        rec["img_no_alt"] = sp.img_no_alt
        rec["generator"] = sp.meta.get("generator", "")
        hosts = {}
        for href in sp.a_hrefs:
            m = re.match(r"https?://([^/]+)", href)
            if m:
                hosts[m.group(1)] = hosts.get(m.group(1), 0) + 1
        rec["link_hosts"] = hosts
        return rec


def assert_record(rec, expect_status=200, canonical_origin=None, expect_noindex=False, min_words=50):
    """Assertion step (WP-18). Returns a list of failure reasons for one crawl record (empty = pass)."""
    if "error" in rec:
        return ["fetch error: " + rec["error"]]
    problems = []
    if rec.get("final_status") != expect_status:
        problems.append("final status %s, expected %s" % (rec.get("final_status"), expect_status))
    if rec.get("redirects", 0) != 0:
        problems.append("redirect chain length %s, expected 0: %s" % (rec.get("redirects"), rec.get("chain")))
    if "title" not in rec:
        # Non-HTML response: nothing else to assert.
        return problems
    if expect_status != 200:
        return problems
    if not rec.get("title"):
        problems.append("empty title")
    if not rec.get("meta_desc"):
        problems.append("empty meta description")
    canonical = rec.get("canonical") or ""
    final_url = rec.get("final_url", "")
    if not canonical:
        problems.append("missing canonical")
    else:
        want = final_url
        if canonical_origin:
            m = re.match(r"https?://[^/]+(/.*)?$", final_url)
            want = canonical_origin.rstrip("/") + ((m.group(1) if m else "") or "/")
        if canonical != want:
            problems.append("canonical %s differs from %s" % (canonical, want))
    if len(rec.get("h1", [])) != 1:
        problems.append("%d H1 elements, expected 1" % len(rec.get("h1", [])))
    if rec.get("jsonld_blocks", 0) < 1:
        problems.append("no JSON-LD block")
    if rec.get("jsonld_invalid", 0):
        problems.append("%d invalid JSON-LD block(s)" % rec["jsonld_invalid"])
    if rec.get("word_count", 0) < min_words:
        problems.append("word count %s below %s" % (rec.get("word_count"), min_words))
    robots = (rec.get("meta_robots") or "").lower()
    if expect_noindex and "noindex" not in robots:
        problems.append("robots meta %r has no noindex (expected on staging/preview)" % robots)
    if not expect_noindex and "noindex" in robots:
        problems.append("robots meta %r contains noindex on a page expected to be indexable" % robots)
    return problems


def option(name, default=None):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default


def read_targets(src):
    """[(url, expected_status)] from a sitemap JSON or a text file (`url [status]` per line)."""
    if src.endswith(".json"):
        return [(r[1], 200) for r in json.load(open(src))]
    targets = []
    for line in open(src):
        parts = line.split()
        if not parts or line.startswith("#"):
            continue
        targets.append((parts[0], int(parts[1]) if len(parts) > 1 else 200))
    return targets


def main():
    if len(sys.argv) < 3:
        print(__doc__)
        sys.exit(2)
    src, out = sys.argv[1], sys.argv[2]
    workers = int(option("--workers", 6))
    seen, ordered, expected = set(), [], {}
    for u, status in read_targets(src):
        if u not in seen:
            seen.add(u)
            ordered.append(u)
            expected[u] = status
    failures = 0
    with ThreadPoolExecutor(max_workers=workers) as ex, open(out, "w", encoding="utf-8") as fh:
        for rec in ex.map(fetch, ordered):
            fh.write(json.dumps(rec, ensure_ascii=False) + "\n")
            print(rec.get("first_status"), rec.get("final_status"), rec["url"], file=sys.stderr)
            if "--assert" in sys.argv:
                problems = assert_record(
                    rec, expected[rec["url"]], option("--canonical-origin"),
                    "--expect-noindex" in sys.argv, int(option("--min-words", 50)))
                if problems:
                    failures += 1
                    for reason in problems:
                        print("FAIL %s: %s" % (rec["url"], reason))
                else:
                    print("OK %s" % rec["url"])
    if "--assert" in sys.argv:
        print("%s crawl-audit: %d of %d URL(s) failed" % ("FAILED" if failures else "OK", failures, len(ordered)))
        sys.exit(1 if failures else 0)


if __name__ == "__main__":
    main()
