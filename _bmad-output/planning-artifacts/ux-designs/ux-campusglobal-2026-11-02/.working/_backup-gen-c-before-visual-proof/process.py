"""Direction C: "Nasıl çalışıyoruz" logo-assembly layer (new fragments only; the chat Q&A and the tabs stay as they are).

Each `li.step` of the homepage chat gets (1) a mini logo in its title row that completes one piece per step
(geometry copied from direction B), (2) an "attached file" bubble with the written output of the step, and the
student thread ends with the "Baştan yazılı, sonradan sürpriz yok." bubble.
"""
import re

SLOTS = ('<g class="slots"><polygon points="250,81 94,165.5 250,249.5"/><polygon points="94,165.5 94,334.5 250,249.5"/>'
         '<polygon points="94,334.5 250,418 250,249.5"/><polygon points="250,418 406,334.5 250,249.5"/>'
         '<circle cx="328" cy="165.5" r="35"/></g>')
# (class, points, dx, dy) for pieces 1..4; the dot is handled separately
PIECES = [
    ('p1', '250,81 94,165.5 250,249.5', -40, -60),
    ('p2', '94,165.5 94,334.5 250,249.5', -70, 0),
    ('p3', '94,334.5 250,418 250,249.5', -40, 60),
    ('p4', '250,418 406,334.5 250,249.5', 40, 60),
]
DOT = ('<circle class="pc pd is-new" style="--i:0;--dx:0px;--dy:-90px" cx="328" cy="165.5" r="35"/>')
OUTPUTS = ['Yazılı ön plan', 'Kısa liste ve maliyet tablosu', 'Başvuru takip dosyası', 'Vize evrak kontrolü', 'Varış rehberi ve destek hattı']


def mark(n):
    """Mini logo for step n (1..5): pieces up to n completed, the newest one animates in."""
    parts = []
    for k, (cls, pts, dx, dy) in enumerate(PIECES[:min(n, 4)], 1):
        new = (k == n)
        parts.append('<polygon class="pc %s%s"%s points="%s"/>' % (
            cls, ' is-new' if new else '',
            ' style="--i:0;--dx:%dpx;--dy:%dpx"' % (dx, dy) if new else '', pts))
    if n == 5:
        parts.append(DOT)
    return ('<svg class="step-mark%s" viewBox="84 72 332 356" width="40" height="43" aria-hidden="true" focusable="false">%s%s</svg>'
            % (' step-mark--done' if n == 5 else '', SLOTS, ''.join(parts)))


def out_bubble(n):
    return ('<div class="msg msg-cg msg-out"><span class="out-bubble"><i data-lucide="file-check"></i>'
            '<span class="out-text"><span class="out-label">Elinize geçen</span><span class="out-name">%s</span></span></span></div>' % OUTPUTS[n - 1])


ASSURE = ('<li class="msg msg-cg msg-assure"><p class="assure-bubble"><i data-lucide="shield-check"></i>'
          '<span><strong>Baştan yazılı, sonradan sürpriz yok.</strong> Sözleşme, iptal ve erteleme koşullarını önceden yazılı paylaşıyoruz; '
          'bütçede her ücret kalemi ayrı satırda durur.</span></p></li>')

STEP_RE = re.compile(r'(<li class="step">\s*)<p class="sep">(<span class="sep-num">(\d)</span>[^<]*)</p>(.*?)(\s*</li>)', re.S)


def apply_process(html):
    start = html.index('<section id="nasil-calisiyoruz"')
    end = html.index('</section>', start)
    sec = html[start:end]

    def step(m):
        n = int(m.group(3))
        return '%s<p class="sep sep--mark">%s%s</p>%s\n              %s%s' % (m.group(1), mark(n), m.group(2), m.group(4), out_bubble(n), m.group(5))

    sec, count = STEP_RE.subn(step, sec)
    assert count == 10, count  # 5 steps x 2 panels
    # student panel only: closing guarantee bubble (the parent panel already shows the four guarantees)
    panel = '<ol class="thread" id="panel-student"'
    a = sec.index(panel)
    close = sec.index('</ol>', a)
    sec = sec[:close] + '  ' + ASSURE + '\n          ' + sec[close:]
    return html[:start] + sec + html[end:]
