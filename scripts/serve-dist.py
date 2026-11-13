#!/usr/bin/env python3
"""Serve dist/ like the production host would (WP-18). Port of Avrupa Goc YAYIN/serve.py, extended.

  - files only from dist/ (no fallback, so a missing asset shows up as 404)
  - /path -> /path/ 301 for a directory that has an index.html (--slash-status 307 emulates html_handling)
  - dist/_redirects rules: `from to [status]`, first match wins, exact rules before `*` / `:name` rules,
    statuses 301/302/303/307/308 and 410, `:splat` for `*`, `:name` placeholders
  - the request's query string is appended to a redirect target that has none (--drop-query turns it off;
    whether Cloudflare keeps the query string is the open question test-redirects.mjs answers on preview)
  - everything else: 404, with dist/404.html as the body when it exists

Usage: python3 scripts/serve-dist.py [port] [dist-dir] [--slash-status 301|307] [--drop-query] [--host 127.0.0.1]
Defaults: port 8790, dist-dir ./dist.
"""
import argparse
import http.server
import os
import posixpath
import re
import socketserver
import sys
from urllib.parse import unquote, urlsplit

REDIRECT_STATUSES = {301, 302, 303, 307, 308}


def parse_rules(text):
    """[(source, target, status)] from `_redirects` text. Comments, blanks and malformed lines are skipped."""
    rules = []
    for line in text.splitlines():
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        parts = line.split()
        if len(parts) < 2:
            continue
        status = 301
        if len(parts) >= 3:
            if not parts[2].rstrip("!").isdigit():
                continue
            status = int(parts[2].rstrip("!"))
        rules.append((parts[0], parts[1], status))
    return rules


def compile_rule(source):
    """Regex for a dynamic source (`*` splat, `:name` placeholders), or None for an exact source."""
    if "*" not in source and not re.search(r":[A-Za-z_]\w*", source):
        return None
    pattern, i = "", 0
    while i < len(source):
        ch = source[i]
        if ch == "*":
            pattern += "(?P<splat>.*)"
            i += 1
        elif ch == ":" and re.match(r"[A-Za-z_]", source[i + 1:i + 2] or ""):
            m = re.match(r":([A-Za-z_]\w*)", source[i:])
            pattern += "(?P<%s>[^/]+)" % m.group(1)
            i += len(m.group(0))
        else:
            pattern += re.escape(ch)
            i += 1
    return re.compile("^" + pattern + "$")


class RuleSet:
    def __init__(self, rules):
        self.exact = {}
        self.dynamic = []
        for source, target, status in rules:
            regex = compile_rule(source)
            if regex is None:
                self.exact.setdefault(source, (target, status))
            else:
                self.dynamic.append((regex, target, status))

    def match(self, path):
        """(target, status) for the first matching rule, else None. Exact rules win over dynamic ones."""
        if path in self.exact:
            return self.exact[path]
        for regex, target, status in self.dynamic:
            m = regex.match(path)
            if not m:
                continue
            out = target
            for name, value in m.groupdict().items():
                out = out.replace(":splat" if name == "splat" else ":" + name, value or "")
            return out, status
        return None


def make_handler(root, rules, slash_status, keep_query):
    class Handler(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *a, **k):
            super().__init__(*a, directory=root, **k)

        def log_message(self, *a):
            pass

        def redirect(self, location, status, query):
            if keep_query and query and "?" not in location:
                location += "?" + query
            self.send_response(status)
            self.send_header("Location", location)
            self.send_header("Content-Length", "0")
            self.end_headers()

        def not_found(self, head):
            page = os.path.join(root, "404.html")
            body = open(page, "rb").read() if os.path.isfile(page) else b"not found"
            self.send_response(404)
            self.send_header("Content-Type", "text/html; charset=utf-8" if os.path.isfile(page) else "text/plain")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            if not head:
                self.wfile.write(body)

        def handle_any(self, head):
            parts = urlsplit(self.path)
            path = posixpath.normpath(unquote(parts.path)) if parts.path else "/"
            if unquote(parts.path).endswith("/") and path != "/":
                path += "/"
            hit = rules.match(path)
            if hit:
                target, status = hit
                if status == 410:
                    self.send_response(410)
                    self.send_header("Content-Length", "0")
                    self.end_headers()
                elif status in REDIRECT_STATUSES:
                    self.redirect(target, status, parts.query)
                else:
                    self.not_found(head)
                return
            full = os.path.normpath(os.path.join(root, path.lstrip("/")))
            if full != root and not full.startswith(root + os.sep):
                self.not_found(head)
                return
            if os.path.isdir(full):
                if not path.endswith("/"):
                    if os.path.exists(os.path.join(full, "index.html")):
                        self.redirect(path + "/", slash_status, parts.query)
                    else:
                        self.not_found(head)
                    return
                if not os.path.exists(os.path.join(full, "index.html")):
                    self.not_found(head)
                    return
            elif not os.path.isfile(full):
                self.not_found(head)
                return
            self.path = path
            return http.server.SimpleHTTPRequestHandler.do_HEAD(self) if head else http.server.SimpleHTTPRequestHandler.do_GET(self)

        def do_GET(self):
            self.handle_any(False)

        def do_HEAD(self):
            self.handle_any(True)

        def list_directory(self, path):
            self.send_error(404)

    return Handler


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("port", nargs="?", type=int, default=8790)
    ap.add_argument("dist", nargs="?", default="dist")
    ap.add_argument("--slash-status", type=int, default=301, choices=[301, 307, 308])
    ap.add_argument("--drop-query", action="store_true")
    ap.add_argument("--host", default="127.0.0.1")
    args = ap.parse_args()
    root = os.path.abspath(args.dist)
    if not os.path.isdir(root):
        print("FAIL serve-dist: not a directory: %s" % root, file=sys.stderr)
        sys.exit(1)
    redirects_file = os.path.join(root, "_redirects")
    rules = RuleSet(parse_rules(open(redirects_file, encoding="utf-8").read()) if os.path.exists(redirects_file) else [])
    handler = make_handler(root, rules, args.slash_status, not args.drop_query)
    socketserver.TCPServer.allow_reuse_address = True
    # The default listen backlog (5) resets connections when test-redirects runs 8 requests at once.
    socketserver.ThreadingTCPServer.request_queue_size = 64
    socketserver.ThreadingTCPServer.daemon_threads = True
    with socketserver.ThreadingTCPServer((args.host, args.port), handler) as server:
        print("serving %s on http://%s:%d" % (root, args.host, args.port), flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
