P = '/b-kup/'

ROUTE_INDEX = {
    'dil': P + 'dil-okullari/hub/', 'uni': P + 'universite/hub/', 'yl': P + 'yuksek-lisans/hub/',
    'lise': P + 'lise/overview/', 'yaz': P + 'yaz-okulu/ingiltere/', 'wt': P + 'work-travel/overview/',
    'ws': P + 'work-study/overview/', 'cert': P + 'sertifika/hub/',
}

PH = {  # verified Unsplash ids already used by the approved homepages
    'dil': 'photo-1543269865-cbf427effbad', 'malta': 'photo-1736531966731-13a77c33b61b',
    'lecture': 'photo-1606761568499-6d2451b23c66', 'berlin': 'photo-1560969184-10fe8719e047',
    'library': 'photo-1784359065403-93da31c36115', 'nyc': 'photo-1790337430830-2b53a4697f72',
    'class': 'photo-1571260899304-425eee4c7efc', 'hill': 'photo-1511632765486-a01980e01a18',
    'london': 'photo-1470215645605-f2afbb72eedb', 'hug': 'photo-1534818113099-dbe2b2e800ae',
    'columns': 'photo-1776109205667-087e5e19bae2', 'path': 'photo-1603287208750-496eec1bd190',
    'sea': 'photo-1529156069898-49953e39b3ac', 'airport': 'photo-1687992176093-6417a93fa3d0',
    'flags': 'photo-1779551252876-28ec710ed5b9', 'grad': 'photo-1525921429624-479b6a26d84d',
    'camp': 'photo-1758272960336-e304478e50de', 'amsterdam': 'photo-1584003564911-a7a321c84e1c',
}


def V(t):
    return '<span class="veri">[veri: %s]</span>' % t


def ps(*paras):
    return ''.join('<p>%s</p>' % p for p in paras)


def bl(items):
    return '<ul class="bullets">%s</ul>' % ''.join('<li>%s</li>' % i for i in items)


def tk(items):
    return '<ul class="ticks">%s</ul>' % ''.join('<li><span>%s</span></li>' % i for i in items)


def note(text, icon='info', plain=False):
    return ('<div class="note bevel%s"><span class="corner-dot" aria-hidden="true"></span><i data-lucide="%s" class="ico"></i><p>%s</p></div>'
            % (' note--plain' if plain else '', icon, text))


def tbl(headers, rows, caption):
    th = ''.join('<th scope="col">%s</th>' % h for h in headers)
    body = ''
    for r in rows:
        body += '<tr><th scope="row">%s</th>' % r[0]
        for i, c in enumerate(r[1:], 1):
            body += '<td data-label="%s">%s</td>' % (headers[i], c)
        body += '</tr>'
    return ('<div class="ctable-wrap"><table class="ctable"><caption class="visually-hidden">%s</caption>'
            '<thead><tr>%s</tr></thead><tbody>%s</tbody></table></div>' % (caption, th, body))


def sec(id_, title, html):
    return {'id': id_, 'title': title, 'html': html}


def hub(label):
    return P + label


# Country tiles: (flag code, name, tags, href)
def tile(cc, name, tags, href):
    return (cc, name, tags, href)
