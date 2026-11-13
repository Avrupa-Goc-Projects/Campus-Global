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


# ---------------------------------------------------------------------------
# C6: phone hero, proof first. New fragments only (hidden on desktop); the old trust line, long lead and
# long micro text stay in the HTML and are hidden by the phone-only CSS.
# ---------------------------------------------------------------------------
_PHOTOS = ['photo-1560969184-10fe8719e047', 'photo-1736531966731-13a77c33b61b', 'photo-1686002359940-6a51b0d64f68']
_STAR = '<i data-lucide="star" class="star"></i>'


# Phone first screen v2 (user 2026-11-03: less text, more visuals): swipeable photo cards + one compact line.
# The older text strip above stays in the HTML and is hidden on phones by the new CSS.
_CARDS = [  # photo path, name, place
    ('photo-1560969184-10fe8719e047?auto=format&amp;fit=crop&amp;w=240&amp;h=300&amp;q=75', 'Ece K.', 'TU München'),
    ('photo-1736531966731-13a77c33b61b?auto=format&amp;fit=crop&amp;crop=focalpoint&amp;fp-x=0.72&amp;fp-y=0.66&amp;w=240&amp;h=300&amp;q=75', 'Zeynep T.', 'Malta'),
    ('photo-1686002359940-6a51b0d64f68?auto=format&amp;fit=crop&amp;w=240&amp;h=300&amp;q=75', 'Aslı M.', 'Londra'),
    ('photo-1541687664971-639c2f8b63f3?auto=format&amp;fit=crop&amp;w=240&amp;h=300&amp;q=75', 'Elif S.', 'Hollanda'),
]


def _hero_visual():
    cards = ''.join(
        '<li class="cg-hv-card"><img src="https://images.unsplash.com/%s" alt="" width="240" height="300"%s>'
        '<span class="cg-hv-cap"><b>%s</b><span>%s<i data-lucide="badge-check" class="cg-hv-ok"></i></span></span></li>'
        % (src, '' if i < 3 else ' loading="lazy"', who, place) for i, (src, who, place) in enumerate(_CARDS))
    return (
        '\n        <div class="cg-hv" role="group" aria-label="Öğrenci kanıtı (örnek)">'
        '<ul class="cg-hv-row" tabindex="0" aria-label="Örnek öğrenci sonuçları, yana kaydır">%s</ul>'
        '<p class="cg-hv-line"><b>12.500+</b> öğrenci<span class="cg-hv-dot" aria-hidden="true">·</span>'
        '<i data-lucide="star" class="star"></i><b>4,9</b><span class="cg-ornek">örnek</span></p>'
        '</div>' % cards)


def hero_proof(html):
    # 1. student-proof strip right under the headline
    imgs = ''.join(
        '<img src="https://images.unsplash.com/%s?auto=format&amp;fit=crop&amp;w=96&amp;h=96&amp;q=80" alt="" width="96" height="96">' % p
        for p in _PHOTOS)
    strip = (
        '\n        <div class="cg-hero-proof" role="group" aria-label="Öğrenci kanıtı (örnek)">'
        '<div class="cg-hp-row"><span class="cg-hp-avs" aria-hidden="true">%s</span>'
        '<span class="cg-hp-text"><span class="cg-hp-main"><b>12.500+</b> öğrenci yola çıktı</span>'
        '<span class="cg-hp-sub"><span class="cg-stars" role="img" aria-label="5 üzerinden 5 yıldız">%s</span>'
        '<b>4,9</b> Google<span class="cg-ornek">örnek</span></span></span></div>'
        '<p class="cg-hp-result"><i data-lucide="badge-check" class="cg-res-ok"></i><span><b>Ece K.</b> · TU München kabulü</span></p>'
        '</div>' % (imgs, _STAR * 5))
    strip += _hero_visual()
    end = '</span></h1>'
    html = _once(html, end, end + strip)

    # 2. short lead for phones (the original sentences are kept and hidden on phones)
    old_lead = ('<p class="lead mt-4 md:mt-6"><span class="hidden sm:inline">Dil okulu, üniversite ya da yüksek lisans fark etmez. </span>'
                'Önce bizimle yola çıkanların hikâyelerini izle; sonra bütçeni, okulunu ve vize adımlarını birlikte yazalım.</p>')
    new_lead = ('<p class="lead mt-4 md:mt-6"><span class="cg-l-long"><span class="hidden sm:inline">Dil okulu, üniversite ya da yüksek lisans fark etmez. </span>'
                'Önce bizimle yola çıkanların hikâyelerini izle; sonra bütçeni, okulunu ve vize adımlarını birlikte yazalım.</span>'
                '<span class="cg-l-short">Önce gidenlerin hikâyelerini izle, sonra bütçeni ve okulunu birlikte yazalım.</span></p>')
    html = _once(html, old_lead, new_lead)

    # 3. one compact line: free first meeting + WhatsApp (desktop text unchanged)
    old_micro = '<p class="micro mt-3">İlk görüşme ücretsiz, ofiste ya da online. <button type="button" class="link sm:hidden" data-wa>'
    new_micro = ('<p class="micro mt-3">İlk görüşme ücretsiz<span class="cg-m-x">, ofiste ya da online.</span>'
                 '<span class="cg-m-sep" aria-hidden="true"> · </span> <button type="button" class="link sm:hidden" data-wa>')
    html = _once(html, old_micro, new_micro)
    return html


def apply_mobile(html):
    html = neutral_form(html)
    html = hero_eyebrow(html)
    html = hero_proof(html)
    html = proof_note(html)
    html = process_mobile(html)
    return html
