# Brand layer for direction D: SVG/markup builders that reuse direction B's logo geometry (b-kup).
# All numbers are B's: hexagon vertices on the logo slope (half-width = 0.923 x half-height), open upper-right corner, the dot.
from brand_geo import LATTICE

# Piece geometry on B's step-stage viewBox "84 72 332 356" (hexagon centred on 250,249.5)
STAGE_VIEWBOX = "84 72 332 356"
# (class, polygon points or circle, fly-in dx, dy). Order = assembly order; the dot lands last.
PIECES = [
    ("p1", "poly", "250,81 94,165.5 250,249.5", -40, -60),
    ("p2", "poly", "94,165.5 94,334.5 250,249.5", -70, 0),
    ("p3", "poly", "94,334.5 250,418 250,249.5", -40, 60),
    ("p4", "poly", "250,418 406,334.5 250,249.5", 40, 60),
    ("p5", "poly", "250,249.5 406,165.5 406,334.5", 70, 0),
    ("pd", "circ", "", 0, -90),
]
SLOTS = (
    '<g class="slots">'
    + "".join(f'<polygon points="{p[2]}"/>' for p in PIECES if p[1] == "poly")
    + '<circle cx="328" cy="165.5" r="35"/></g>'
)


def _piece(k, new, idx):
    cls, kind, pts, dx, dy = PIECES[k]
    extra = f' is-new" style="--i:{idx};--dx:{dx}px;--dy:{dy}px' if new else ""
    if kind == "poly":
        return f'<polygon class="pc {cls}{extra}" points="{pts}"/>'
    return f'<circle class="pc {cls}{extra}" cx="328" cy="165.5" r="35"/>'


def stage_mark(prev, cur, idx, cls="stage-mark"):
    """Logo with pieces [0,prev) placed and pieces [prev,cur) arriving (staggered). cur in 1..6."""
    parts = [SLOTS]
    for k in range(cur):
        parts.append(_piece(k, k >= prev, idx + 0.35 * (k - prev) if k >= prev else 0))
    done = " stage-done" if cur >= 6 else ""
    return f'<svg class="{cls}{done}" viewBox="{STAGE_VIEWBOX}" aria-hidden="true" focusable="false">{"".join(parts)}</svg>'


def cum_counts(n):
    """Cumulative piece count after each of n steps: ceil(i*6/n); the last step always completes the logo."""
    return [min(6, -(-(i * 6) // n)) for i in range(1, n + 1)]


def hero_mark():
    """Hero logo: four brand facets, loose facets, the dot. The photo is the HTML .hero-photo placed in the right facet window."""
    return f"""<svg class="hero-mark" viewBox="23 35 554 525" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="hmGlow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#03D6BA" stop-opacity=".22"/><stop offset=".6" stop-color="#03D6BA" stop-opacity=".05"/><stop offset="1" stop-color="#03D6BA" stop-opacity="0"/></radialGradient>
        <radialGradient id="hmFade" cx="50%" cy="50%" r="50%"><stop offset=".05" stop-color="#FFFFFF"/><stop offset="1" stop-color="#000000"/></radialGradient>
        <mask id="hmGridMask" maskUnits="userSpaceOnUse" x="0" y="0" width="600" height="620"><rect width="600" height="620" fill="url(#hmFade)"/></mask>
      </defs>
      <path mask="url(#hmGridMask)" fill="none" stroke="#00A29B" stroke-opacity=".1" stroke-width="1" vector-effect="non-scaling-stroke" d="{LATTICE}"/>
      <circle cx="300" cy="310" r="290" fill="url(#hmGlow)"/>
      <polygon points="300,310 530.75,185 530.75,435" fill="#D7F4ED" stroke="#D7F4ED" stroke-width="8" stroke-linejoin="round"/>
      <polygon class="hm-piece" style="--dx:-21px;--dy:-34px;--d:.08s" points="300,60 69.25,185 300,310" fill="#03D6BA" stroke="#03D6BA" stroke-width="8" stroke-linejoin="round"/>
      <polygon class="hm-piece" style="--dx:-40px;--dy:0px;--d:.16s" points="69.25,185 69.25,435 300,310" fill="#00A29B" stroke="#00A29B" stroke-width="8" stroke-linejoin="round"/>
      <polygon class="hm-piece" style="--dx:-21px;--dy:34px;--d:.24s" points="69.25,435 300,560 300,310" fill="#F61E00" stroke="#F61E00" stroke-width="8" stroke-linejoin="round"/>
      <polygon class="hm-piece" style="--dx:21px;--dy:34px;--d:.32s" points="300,560 530.75,435 300,310" fill="#FF4A33" stroke="#FF4A33" stroke-width="8" stroke-linejoin="round"/>
      <polygon class="hm-piece" style="--dx:-46px;--dy:-30px;--d:.5s" points="69.25,35 23.1,60 69.25,85" fill="#03D6BA" stroke="#03D6BA" stroke-width="6" stroke-linejoin="round"/>
      <polygon class="hm-piece" style="--dx:46px;--dy:30px;--d:.58s" points="530.75,485 576.9,510 530.75,535" fill="#FF4A33" stroke="#FF4A33" stroke-width="6" stroke-linejoin="round"/>
      <polygon class="hm-piece" style="--dx:-40px;--dy:30px;--d:.62s" points="69.25,485 115.4,510 69.25,535" fill="#00A29B" stroke="#00A29B" stroke-width="6" stroke-linejoin="round"/>
      <polygon class="hm-piece" style="--dx:40px;--dy:-30px;--d:.66s" points="576.9,60 530.75,85 576.9,110" fill="#C8DFE8" stroke="#C8DFE8" stroke-width="6" stroke-linejoin="round"/>
      <circle class="hm-dot" cx="416.5" cy="184.75" r="44" fill="#434041"/>
    </svg>"""


def cube_inner(code):
    """Children of a .flagcube element: two side faces and the flag on the top face (B's logo-proportioned cube)."""
    return f'<span class="flagcube__left"></span><span class="flagcube__right"></span><span class="flagcube__top"><span class="fi fis fi-{code}"></span></span>'


def flag_cube(code, extra=""):
    return f'<span class="fi fi-{code} flagcube{extra}" aria-hidden="true">{cube_inner(code)}</span>'
