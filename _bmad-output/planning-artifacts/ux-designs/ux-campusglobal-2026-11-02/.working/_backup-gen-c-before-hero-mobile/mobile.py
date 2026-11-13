"""Direction C: second mobile pass (new fragments only; no existing script block is edited).

Applies Sally's critique items for C to the homepage markup:
  K1  lead form opens empty and neutral (no prefilled phone, no error on load)
  C1  category line above the headline ("Yurtdışı eğitim danışmanlığı")
  C5  one "örnek" note for the proof-card block instead of a badge on every card (phones)
  C2/C3  "Nasıl çalışıyoruz": step selector (new markup, driven by the new cg-mobile.js) and a side wrapper
         that lets the left column stay in view on desktop
"""
import re


def _once(html, old, new):
    assert html.count(old) == 1, old
    return html.replace(old, new, 1)


# ---------------------------------------------------------------------------
# K1: neutral form
# ---------------------------------------------------------------------------
def neutral_form(html):
    html = _once(html, ' value="0532 12" aria-invalid="true" aria-describedby="f-phone-err">', ' aria-describedby="f-phone-err">')
    html = _once(html, '<p class="err" id="f-phone-err">', '<p class="err" id="f-phone-err" hidden>')
    return html


# ---------------------------------------------------------------------------
# C1: category line
# ---------------------------------------------------------------------------
def hero_eyebrow(html):
    return _once(html, '<h1 id="hero-title" class="h1">',
                 '<p class="cg-eyebrow cg-hero-eyebrow">Yurtdışı eğitim danışmanlığı</p>\n        <h1 id="hero-title" class="h1">')


# ---------------------------------------------------------------------------
# C5: one note for the story-card block (the per-card chips stay for desktop)
# ---------------------------------------------------------------------------
def proof_note(html):
    return _once(html, '<ul class="proof-grid mt-8">',
                 '<p class="cg-block-note">Hikâye görselleri ve alıntılar örnektir.</p>\n\n      <ul class="proof-grid mt-8">')


# ---------------------------------------------------------------------------
# C2/C3: "Nasıl çalışıyoruz"
# ---------------------------------------------------------------------------
STEP_TITLES = ['Ön görüşme', 'Ülke ve okul seçimi', 'Başvuru ve kabul', 'Vize', 'Varış ve sonrası']


def _stepper():
    segs = ''.join(
        '<li><button type="button" class="cg-seg-b" data-cgs-go="%d" aria-label="%d. adım: %s"><span class="sr-only">%d. adım</span></button></li>'
        % (i, i + 1, t, i + 1) for i, t in enumerate(STEP_TITLES))
    return ('<div class="cg-stepper" data-cgs-stepper>'
            '<ol class="cg-seg" aria-label="Adımlar">%s</ol>'
            '<p class="cg-count" aria-live="polite"><span data-cgs-count>1 / 5</span></p>'
            '</div>\n          ' % segs)


STEPNAV = ('\n          <div class="cg-stepnav" data-cgs-stepnav>'
           '<button type="button" class="btn btn-soft btn-sm" data-cgs-prev hidden><i data-lucide="arrow-left"></i>Önceki adım</button>'
           '<button type="button" class="btn btn-soft btn-sm cg-next" data-cgs-next>Sonraki adım<i data-lucide="arrow-right"></i></button>'
           '</div>')


def process_mobile(html):
    start = html.index('<section id="nasil-calisiyoruz"')
    end = html.index('</section>', start)
    sec = html[start:end]

    # side wrapper (intro + notes) so the left column can stay in view beside the long chat on desktop
    a = sec.index('<div class="how-intro">')
    b = sec.index('<div class="how-chat">')
    c = sec.index('<div class="how-notes">')
    last = sec.rindex('</div>', c)
    intro = sec[a:b].rstrip()
    chat = sec[b:c].rstrip()
    notes = sec[c:last].rstrip()
    sec = (sec[:a] + '<div class="how-side">\n        ' + intro + '\n\n        ' + notes + '\n      </div>\n\n      ' + chat + '\n\n    ' + sec[last:])

    # step selector right under the chat header, previous/next after the two threads
    marker = '<ol class="thread" id="panel-student"'
    assert sec.count(marker) == 1
    sec = sec.replace(marker, _stepper() + marker, 1)
    p = sec.index('<ol class="thread" id="panel-parent"')
    close = sec.index('</ol>', p) + len('</ol>')
    sec = sec[:close] + STEPNAV + sec[close:]
    return html[:start] + sec + html[end:]


def apply_mobile(html):
    html = neutral_form(html)
    html = hero_eyebrow(html)
    html = proof_note(html)
    html = process_mobile(html)
    return html
