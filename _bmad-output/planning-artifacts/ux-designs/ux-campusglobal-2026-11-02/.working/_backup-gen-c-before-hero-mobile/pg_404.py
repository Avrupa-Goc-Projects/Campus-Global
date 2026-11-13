from lib import *

P = PFX

ROUTES = [
    ('Dil okulları', [('Dil okulları hub', 'dil-okullari/hub/'), ('Malta', 'dil-okullari/malta/')]),
    ('Üniversite', [('Üniversite hub', 'universite/hub/'), ('Almanya', 'universite/almanya/')]),
    ('Yüksek lisans', [('Yüksek lisans hub', 'yuksek-lisans/hub/'), ('ABD', 'yuksek-lisans/abd/')]),
    ('Yurtdışında lise', [('Genel bakış', 'lise/overview/'), ('ABD', 'lise/abd/')]),
    ('Yaz okulu', [('İngiltere', 'yaz-okulu/ingiltere/'), ('Güvenlik ve sigorta', 'yaz-okulu/guvenlik/')]),
    ('Sertifika', [('Sertifika hub', 'sertifika/hub/'), ('Kanada', 'sertifika/kanada/')]),
    ('Work & Study', [('Genel bakış', 'work-study/overview/'), ('Malta', 'work-study/malta/')]),
    ('Work & Travel', [('Genel bakış', 'work-travel/overview/'), ('Şartlar', 'work-travel/sartlar/')]),
    ('İletişim', [('Ofisler ve iletişim', 'iletisim/')]),
]


def page_404(built):
    cards = ''
    for sec, items in ROUTES:
        links = ''.join('<li><a class="link" href="%s%s">%s</a></li>' % (P, href, label.replace('&', '&amp;')) for label, href in items)
        cards += '<div class="topic"><h3 class="h3">%s</h3><ul class="mt-2 grid gap-1.5">%s</ul></div>' % (sec.replace('&', '&amp;'), links)
    main = '''  <section class="soft-panel" aria-labelledby="nf-title">
    <div class="mx-auto grid max-w-[1200px] items-center gap-8 px-5 py-12 md:px-8 md:py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)]">
      <div>
        <p class="pill mb-4">%(i)s404 · Önizlemede yok</p>
        <h1 id="nf-title" class="h1"><span class="hl">Bu sayfa henüz önizlemede yok.</span></h1>
        <p class="lead mt-5">Bu tasarım önizlemesinde canlı sitenin her sayfası değil, her bölümden iki örnek sayfa var. Aradığın sayfa canlı sitede mevcut, burada henüz çizilmedi.</p>
        <div class="mt-7 flex flex-col gap-3 sm:flex-row">
          <a class="btn btn-primary btn-lg" href="%(p)s">Ana sayfaya dön</a>
          <a class="btn btn-soft btn-lg" href="%(p)siletisim/">Bize ulaş</a>
        </div>
      </div>
      <div class="hidden lg:block">
        <div class="chat">
          <div class="chat-head"><img src="https://campusglobal.com.tr/Campus%%20Global%%20Logo%%20Tek.png" alt="" width="36" height="36"><div class="leading-tight"><p class="font-bold">Campus Global</p><p class="text-sm text-ink-700">Küçük bir not</p></div></div>
          <div class="thread">
            <div class="msg msg-me"><span class="msg-avatar" aria-hidden="true">Sen</span><p class="bubble">Burada ne var peki?</p></div>
            <div class="msg msg-cg"><img class="msg-avatar" src="https://campusglobal.com.tr/Campus%%20Global%%20Logo%%20Tek.png" alt="" width="30" height="30"><p class="bubble">Aşağıdaki listede 17 örnek sayfa var. Hepsi ana sayfayla aynı dilde.</p></div>
          </div>
        </div>
      </div>
    </div>
  </section>
  <section class="section" aria-labelledby="nf-list">
    <div class="mx-auto max-w-[1200px] px-5 md:px-8">
      <div class="sec-head"><h2 id="nf-list" class="h2">Önizlemedeki 17 sayfa</h2><p class="lead mt-3">Her bölümden bir bölüm sayfası ve bir detay sayfası.</p></div>
      <div class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">%(cards)s</div>
    </div>
  </section>
''' % {'i': '', 'p': P, 'cards': cards}
    return dict(title='Sayfa önizlemede yok', desc='Bu sayfa henüz önizlemede yok. Ana sayfaya ya da örnek sayfalardan birine geçebilirsin.', stories=[], cfg={}, main=main)
