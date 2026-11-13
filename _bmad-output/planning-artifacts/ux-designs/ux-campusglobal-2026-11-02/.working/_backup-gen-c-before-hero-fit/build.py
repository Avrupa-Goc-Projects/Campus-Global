#!/usr/bin/env python3
"""Build direction C inner pages. Run: python3 build.py"""
import importlib
import pathlib
import re
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import lib  # noqa: E402
import proof  # noqa: E402

MODULES = ['pg_dil', 'pg_uni', 'pg_yl', 'pg_lise', 'pg_yaz', 'pg_sertifika', 'pg_ws', 'pg_wt', 'pg_iletisim']
EM = '—'


def write(path, text):
    assert EM not in text, 'em dash found in ' + str(path)
    p = lib.SITE / path
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(text, encoding='utf-8')


def main():
    # 1. assets
    write('assets/site.js', lib.build_site_js())

    for name in ('cg-extra.css', 'cg-extra.js', 'cg-process.js', 'cg-mobile.js'):
        write('assets/' + name, (proof.EXTRA_DIR / name).read_text(encoding='utf-8'))

    # 2. homepage: href values + added proof layer (new fragments, new css/js links; existing markup and scripts untouched)
    home = proof.apply_home(lib.rewrite_hrefs(lib.ORIG))
    write('index.html', home)

    # 3. inner pages
    built = []
    for name in MODULES:
        try:
            mod = importlib.import_module(name)
        except ModuleNotFoundError as e:
            if e.name == name:
                print('skip (missing)', name)
                continue
            raise
        importlib.reload(mod)
        for fn in [getattr(mod, n) for n in dir(mod) if n.startswith('page_')]:
            pg = fn()
            has_process = 'id="nasil-calisiyoruz"' in pg['main']
            html = lib.shell(pg['title'], pg['desc'], pg['main'], pg.get('nav'), pg['stories'], pg['cfg'], has_process=has_process, path=pg['path'])
            write(pg['path'] + 'index.html', html)
            built.append(pg['path'])

    # 4. 404
    import pg_404
    importlib.reload(pg_404)
    pg = pg_404.page_404(built)
    html = lib.shell(pg['title'], pg['desc'], pg['main'], None, pg['stories'], pg['cfg'], has_process=False)
    write('404.html', html)
    print('built', len(built), 'pages + 404')
    for b in sorted(built):
        print('  ', b)


if __name__ == '__main__':
    main()
