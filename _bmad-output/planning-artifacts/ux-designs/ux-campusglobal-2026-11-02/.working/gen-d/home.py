from lib import *
import json

LANE_CODE = {"Dil okulu": "dil", "Üniversite": "uni", "Yüksek lisans": "yl", "Yaz okulu": "yaz", "Sertifika": "sert", "Lise": "lise", "Work & Study": "ws", "Work & Travel": "wt"}
PATH_COUNTRY = {"malta": "malta", "almanya": "almanya", "abd": "abd", "ingiltere": "ingiltere", "kanada": "kanada"}
DISC = ["Tıp", "Diş hekimliği", "Eczacılık", "Mühendislik", "Mimarlık", "Psikoloji", "İşletme", "İletişim ve medya", "Tasarım", "Bilgisayar mühendisliği"]
LANE_KW = {
    "dil": "ingilizce ielts toefl genel akademik is ingilizcesi konaklama kurs",
    "uni": "lisans bolum tip dis eczacilik muhendislik mimarlik psikoloji isletme iletisim medya tasarim bilgisayar sat",
    "yl": "master msc mba doktora gre gmat sop psikoloji muhendislik isletme bilgisayar",
    "lise": "lise ib a-level ap yatili okul",
    "yaz": "yaz kamp genc cocuk",
    "sert": "sertifika college diploma meslek",
    "ws": "work study calisma",
    "wt": "work travel j-1 sezonluk",
}


def build_index():
    out = []
    for p, (sec, title, desc, lane) in ROUTES.items():
        if lane is None:
            continue
        slug = p.strip("/").split("/")[-1]
        c = PATH_COUNTRY.get(slug, "")
        lbl = sec
        t = f"{sec}: {title}" if title not in ("Genel bakış",) and not title.endswith("rehberi") else title
        out.append({"t": t, "k": LANE_KW[lane] + " " + title, "l": sec, "lane": lane, "c": c, "p": p, "d": desc, "lbl": lbl, "built": True})
    seen = {o["p"] for o in out}
    for slug, name, code, lanes in COUNTRIES:
        for label, p in lanes:
            if p in seen:
                continue
            lane = LANE_CODE[label]
            out.append({"t": f"{name}: {label.lower() if label != 'Work & Study' and label != 'Work & Travel' else label}", "k": LANE_KW[lane] + " " + name, "l": label, "lane": lane, "c": slug, "p": p, "d": f"{name} için {label.lower()} rehberi.", "lbl": label, "built": False})
            seen.add(p)
    for n, p in EXAMS:
        out.append({"t": f"{n} hazırlık", "k": n.lower() + " sinav puan skor hedef band", "l": "Sınav", "lane": "dil" if n in ("IELTS", "TOEFL iBT") else ("uni" if n == "SAT" else "yl"), "c": "", "p": p, "d": f"{n} için hedef skor ve hazırlık planı.", "lbl": "Sınav hazırlık", "built": False})
    return out


def data_js():
    offices = [{"id": i, "city": c, "area": a, "addr": ad} for i, c, a, ad in OFFICES]
    return "window.CG_INDEX = " + json.dumps(build_index(), ensure_ascii=False) + ";\nwindow.CG_OFFICES = " + json.dumps(offices, ensure_ascii=False) + ";\n"


def sec_head(eyebrow, title, lede="", center=False):
    c = " center" if center else ""
    l = f'<p class="lede">{fmt(lede)}</p>' if lede else ""
    return f'<div class="sec-h{c} rv"><span class="eyebrow">{esc(eyebrow)}</span><h2>{fmt(title)}</h2>{l}</div>'


def m_lead():
    """Phones only (hidden from 640px up by mobile.css): a short callback form near the top, so the lead capture is not ~75% down the page."""
    return f"""<section class="m-lead" id="hizli-form" aria-labelledby="ml-h">
  <div class="wrap">
    <div class="form-card m-lead-card">
      <span class="eyebrow">Ücretsiz ön görüşme</span>
      <h2 id="ml-h">Sizi arayalım</h2>
      <p class="sub">Adınızı ve telefonunuzu bırakın; danışmanınız aynı iş günü içinde dönüş hedefiyle sizi arasın.</p>
      <form class="m-lead-form" id="m-lead-form" novalidate>
        <div class="form-grid">
          <div class="fld" data-f="name"><label for="ml-name">Ad soyad</label><input class="inp" id="ml-name" name="name" autocomplete="name" placeholder="Adınız ve soyadınız"><span class="msg">{icon("circle-alert")} Lütfen adınızı ve soyadınızı yazın.</span></div>
          <div class="fld" data-f="phone"><label for="ml-phone">Telefon</label><input class="inp" id="ml-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="05XX XXX XX XX"><span class="msg">{icon("circle-alert")} Telefon numaranızı 05XX XXX XX XX biçiminde yazın.</span></div>
          <div class="fld" data-f="kvkk"><label class="check"><input type="checkbox" name="kvkk"><span><a href="{href('/kvkk/')}">KVKK aydınlatma metnini</a> okudum, iletişim kurulmasını kabul ediyorum.</span></label><span class="msg">{icon("circle-alert")} Devam etmek için onay gerekli.</span></div>
          <button class="btn btn-red" type="submit">Beni arayın {icon("phone-call")}</button>
        </div>
      </form>
      <div class="form-ok" role="status"><span class="ico">{icon("check")}</span><h3>Talebiniz alındı</h3><p class="sub" style="margin:8px 0 0">Danışmanınız aynı iş günü içinde dönüş hedefiyle sizi arayacak.</p></div>
      <p class="form-note m-lead-more">Program ve ülke de seçmek ister misiniz? <a href="#form" data-full-form>Ayrıntılı formu açın</a></p>
    </div>
  </div>
</section>
"""


def home():
    img, alt = photo("team", 1100, 880)
    lvl = "".join(f'<option value="{c}">{esc(n)}</option>' for c, n in [("dil", "Dil okulu"), ("uni", "Üniversite (lisans)"), ("yl", "Yüksek lisans"), ("lise", "Yurtdışında lise"), ("yaz", "Yaz okulu"), ("sert", "Sertifika"), ("ws", "Work & Study"), ("wt", "Work & Travel")])
    ctr = "".join(f'<option value="{s}">{esc(n)}</option>' for s, n, *_ in COUNTRIES)
    trending = "".join(f'<a class="pill" href="#" data-q="{esc(q)}">{esc(q)}</a>' for q in ["Psikoloji", "Bilgisayar mühendisliği", "İşletme", "Tıp", "IELTS"])
    exam_pills = "".join(f'<a class="pill" href="{href(p)}">{esc(n)}</a>' for n, p in EXAMS)
    ctr_pills = "".join(f'<a class="pill" href="{href(c[3][0][1])}">{flag(c[2])} {esc(c[1])}</a>' for c in COUNTRIES)

    hero = f"""<section class="hero" aria-labelledby="h1">
  <div class="wrap hero-grid">
    <div class="rv">
      <span class="eyebrow">Yurtdışı eğitim danışmanlığı</span>
      <h1 id="h1">Yurtdışı eğitim yolculuğunuz <em>burada netleşir</em></h1>
      <p class="lede">Dil okulu, üniversite ve yüksek lisanstan sınav planına kadar: ülke rehberleri, kalem kalem yazılı bütçe ve ücretsiz bir ön görüşmeyle hangi yolun size uyduğunu birlikte bulalım.</p>
      <div class="hero-actions">
        <a class="btn btn-red" href="#form">Ücretsiz danışmanlık al {icon("arrow-right")}</a>
        <a class="btn btn-ghost" href="#bul" data-open-tab="tab-program">Programı bul</a>
      </div>
      <div class="hero-trust">
        <span>{icon("badge-check")} ICEF akrediteli acente · IAS #7081</span>
        <span>{icon("star")} Google <span class="ph">[veri: Google puanı]</span></span>
      </div>
    </div>
    <div class="hero-media rv">
      {hero_mark()}
      <span class="facet f1"></span><span class="facet f2"></span><span class="facet f3"></span>
      <div class="hero-photo"><img src="{img}" alt="{esc(alt)}" width="1100" height="880" fetchpriority="high"><span class="photo-tag">Örnek görsel</span></div>
      <div class="float-card"><span class="ico">{icon("phone-call")}</span><span><b>Ücretsiz ön görüşme</b><small>Aynı iş günü içinde dönüş hedefi</small></span></div>
    </div>
  </div>
</section>
<div class="finder-wrap wrap" id="bul">
  <div class="finder rv">
    <div class="tabs" role="tablist" id="finder-tabs" aria-label="Arama türü">
      <button class="tab" role="tab" id="tab-program" aria-selected="true" aria-controls="p-program">{icon("search")} Program bul</button>
      <button class="tab" role="tab" id="tab-ulke" aria-selected="false" tabindex="-1" aria-controls="p-ulke">{icon("globe")} Ülke seç</button>
      <button class="tab" role="tab" id="tab-sinav" aria-selected="false" tabindex="-1" aria-controls="p-sinav">{icon("file-pen-line")} Sınav planı</button>
      <button class="tab" role="tab" id="tab-rehber" aria-selected="false" tabindex="-1" aria-controls="p-rehber">{icon("compass")} Beni yönlendir</button>
    </div>
    <div class="panel" id="p-program" role="tabpanel" aria-labelledby="tab-program">
      <form id="find-form" class="find-grid" role="search">
        <div class="fld"><label for="f-q">Bölüm veya konu</label><input class="inp" id="f-q" name="q" placeholder="Örneğin: Psikoloji" autocomplete="off"></div>
        <div class="fld"><label for="f-level">Eğitim türü</label><select class="inp" id="f-level"><option value="">Tümü</option>{lvl}</select></div>
        <div class="fld"><label for="f-country">Hedef ülke</label><select class="inp" id="f-country"><option value="">Tümü</option>{ctr}</select></div>
        <button class="btn btn-red" type="submit" style="min-height:52px">{icon("search")} Rehberleri bul</button>
      </form>
      <div class="trending"><span>Sık aranan:</span>{trending}</div>
      <div class="results" id="find-results" aria-live="polite"></div>
    </div>
    <div class="panel" id="p-ulke" role="tabpanel" aria-labelledby="tab-ulke" hidden>
      <p class="exam-note" style="margin:0 0 14px">Ülkeye tıklayın, o ülkedeki ilk program rehberine gidin. Aynı ülkenin diğer hatları rehberin içinde.</p>
      <div class="chips-grid">{ctr_pills}</div>
    </div>
    <div class="panel" id="p-sinav" role="tabpanel" aria-labelledby="tab-sinav" hidden>
      <p class="exam-note" style="margin:0 0 14px">Hedef band ya da skor, okulun dil eşiği ve yeniden sınav tarihleri başvuru takviminize bağlanır. Sınavınızı seçin:</p>
      <div class="chips-grid">{exam_pills}</div>
    </div>
    <div class="panel" id="p-rehber" role="tabpanel" aria-labelledby="tab-rehber" hidden>
      <div id="quiz" aria-live="polite"></div>
    </div>
  </div>
</div>
"""

    stats = f"""<section class="sec" aria-labelledby="st-h">
  <div class="wrap">
    {sec_head("Neden Campus Global", "Aynı masada, net karar", "Şubelerimiz, program hatlarımız ve akreditasyonumuz tek bakışta.")}
    <div class="stats stagger">
      <div class="stat rv"><span class="big" data-count="6" data-final="6">6</span><h3>Şube</h3><p>İstanbul, Ankara, İzmir, Bursa, Antalya ve Adana'da yüz yüze; ayrıca çevrim içi görüşme.</p></div>
      <div class="stat rv"><span class="big" data-count="22" data-final="22">22</span><h3>Ülkede dil okulu rotası</h3><p>Dil okulları rehberinde listelenen ülkeler; üniversite ve yüksek lisansta ayrı ülke sayfaları.</p></div>
      <div class="stat rv"><span class="big" data-count="8" data-final="8">8</span><h3>Program hattı</h3><p>Dil okulu, lisans, yüksek lisans, lise, yaz okulu, sertifika, Work &amp; Study, Work &amp; Travel.</p></div>
      <div class="stat rv"><span class="big" style="font-size:2rem;padding-top:6px">ICEF</span><h3>IAS #7081</h3><p>ICEF akrediteli acenteyiz; kaydımızı resmi IAS dizininde doğrulayabilirsiniz.</p></div>
      <div class="stat rv"><span class="big"><span class="ph">[veri: öğrenci sayısı]</span></span><h3>Öğrenci bu yolu bizimle yürüdü</h3><p>Başvurudan varışa aynı ekiple yürüyen öğrencilerimiz.</p></div>
      <div class="stat rv"><span class="big"><span class="ph">[veri: Google puanı]</span></span><h3>Öğrenci ve veli puanı</h3><p>Öğrenci ve velilerin Google yorumlarındaki değerlendirmesi.</p></div>
    </div>
  </div>
</section>
"""

    more = f"""<section class="sec alt" aria-labelledby="mr-h">
  <div class="wrap">
    {sec_head("Ayrıca bilmeniz gerekenler", "Karar vermeden önce yararlanabileceğiniz üç fırsat")}
    <div class="more stagger">
      <div class="more-card rv"><span class="ico">{icon("calendar-days")}</span><h3>Bilgilendirme günleri</h3><p>Ülke temsilcileri ve danışmanlarla yüz yüze ya da çevrim içi tanışma oturumları. Takvim: <span class="ph">[veri: etkinlik takvimi]</span></p><a class="link-arrow" href="{href('/etkinlikler/')}">Etkinlikleri gör {icon("arrow-right")}</a></div>
      <div class="more-card rv"><span class="ico">{icon("badge-check")}</span><h3>Hızlı uygunluk kontrolü</h3><p>Üç kısa soruyla size en yakın program hattını görün, sonra danışmanınızla netleştirin.</p><a class="link-arrow" href="#bul" data-open-tab="tab-rehber">Soruları yanıtla {icon("arrow-right")}</a></div>
      <div class="more-card rv"><span class="ico">{icon("stamp")}</span><h3>Vize başvuru desteği</h3><p>Vize dosyası, konsolosluk randevusu ve evrak listesi güncel resmi bilgilere göre kişiye özel hazırlanır.</p><a class="link-arrow" href="{href('/work-travel/sartlar/')}">Örnek evrak listesi {icon("arrow-right")}</a></div>
    </div>
  </div>
</section>
"""

    tiles = ""
    for slug, ph_key, blurb in TILES:
        c = COUNTRY[slug]
        im, al = photo(ph_key, 800, 500)
        chips = "".join(f'<a href="{href(p)}">{esc(l)}</a>' for l, p in c[3])
        tiles += f"""<article class="tile rv"><div class="tile-top"><div class="tile-img"><img src="{im}" alt="{esc(al)}" loading="lazy" width="800" height="500"></div><span class="tile-flag fi fi-{c[2]} flagcube" aria-hidden="true">{cube_inner(c[2])}</span></div>
<div class="tile-body"><h3>{esc(c[1])}</h3><p>{esc(blurb)}</p><div class="tile-lanes">{chips}</div></div></article>"""
    others = "".join(f'<a class="pill" href="{href(c[3][0][1])}">{flag(c[2])} {esc(c[1])}</a>' for c in COUNTRIES[6:])
    countries = f"""<section class="sec" id="ulkeler" aria-labelledby="ct-h">
  <div class="wrap">
    {sec_head("Popüler hedefler", "Altı ülke, her biri için birden fazla yol", "Kartlardaki etiketler aynı ülkedeki program hatlarına götürür. Görseller örnektir.")}
    <div class="tiles stagger">{tiles}</div>
    <div class="more-countries rv"><span>Diğer ülkeler:</span>{others}</div>
  </div>
</section>
"""

    sb = ""
    pn = ""
    for i, (k, t, d, items, p, cta) in enumerate(STAGES):
        sb += f'<button type="button" class="stage-btn" id="asama-{i+1}" aria-selected="false"><span class="n">{i+1}</span><span><b>{esc(k)}</b><small>{esc(t)}</small></span>{stage_mark(i, i + 1, i)}</button>'
        li = "".join(f"<li>{icon('check')}<span>{esc(x)}</span></li>" for x in items)
        pn += f'<div data-stage-panel hidden><span class="k">Aşama {i+1} / 6</span><h3>{esc(t)}</h3><p>{esc(d)}</p><ul>{li}</ul><a class="btn btn-light" href="{href(p)}">{esc(cta)} {icon("arrow-right")}</a></div>'
    journey = f"""<section class="sec tint" id="yolculuk" aria-labelledby="jr-h">
  <div class="wrap">
    {sec_head("Eğitim yolculuğu", "Altı aşamada, ne zaman ne yapacağınızı bilin", "Aşamaya tıklayın: o aşamada neler olduğunu, size ne hazırlayacağımızı ve nereden devam edeceğinizi görün.")}
    <div class="journey rv">
      <div class="stage-list" id="stage-list" role="tablist" aria-label="Yolculuk aşamaları">{sb}</div>
      <div class="stage-wrap"><div class="stage-panel" aria-live="polite">{pn}</div></div>
    </div>
  </div>
</section>
"""

    svc_items = [
        ("stamp", "Vize ve konsolosluk randevusu", "Güncel konsolosluk bilgisine göre dosya, biyometri ve randevu adımlarında yanınızda kalırız."),
        ("home", "Konaklama", "Aile yanı, rezidans, öğrenci evi ya da paylaşımlı apart; ihtiyaç ve bütçenize göre."),
        ("heart-pulse", "Sağlık sigortası", "Poliçe kapsamı, limit ve istisnalar okunarak kalem kalem netleştirilir."),
        ("plane-landing", "Varış ve oryantasyon", "Havalimanı, yurt teslimi ve ilk haftanın notları mini bir varış planında."),
        ("landmark", "Banka ve SIM hazırlığı", "Varışta işlerinizi kolaylaştıracak kısa bir yapılacaklar listesi."),
        ("file-signature", "Sözleşme ve iptal koşulları", "Okul sözleşmesi, depozito ve iptal koşulları önceden yazılı paylaşılır."),
    ]
    svc = "".join(f'<div class="svc-card rv"><span class="ico">{icon(ic)}</span><div><h3>{esc(t)}</h3><p>{esc(d)}</p></div></div>' for ic, t, d in svc_items)
    services = f"""<section class="sec alt" aria-labelledby="sv-h">
  <div class="wrap">
    {sec_head("Öğrenci hizmetleri", "Kabulden sonra da yanınızdayız", "Yola çıkmadan önce ve varıştan sonra ihtiyaç duyacağınız pratik başlıklar tek ekipte.")}
    <div class="svc stagger">{svc}</div>
  </div>
</section>
"""

    tools_items = [
        ("compass", "Uygunluk kontrolü", "Hangi hat size daha yakın? Üç soruyla ilk fikri alın.", "#bul", "Hemen başla", ' data-open-tab="tab-rehber"'),
        ("wallet", "Yazılı bütçe özeti", "Ücret, konaklama, sigorta ve vize kalemleri tek tabloda; gizli ücret yok.", "#form", "Özet iste", ""),
        ("award", "Burs ve son tarihler", "Başvuru pencereleri ve burs uyarıları takviminize eklenir.", href("/universite/burs/"), "Burs rehberi", ""),
        ("clipboard-check", "Evrak takibi", "Transkript, referans, motivasyon metni: adım adım checklist ve hatırlatmalar.", href("/work-travel/sartlar/"), "Örnek checklist", ""),
        ("users", "Uzman danışman", "Ofiste ya da çevrim içi; tüm ekip aynı notları görür, aynı cevabı verir.", href("/iletisim/"), "Şubeni bul", ""),
        ("message-circle", "Aileyle toplantı", "Karar notları paylaşılır; veli ve öğrenci aynı bilgiyle ilerler.", "#form", "Randevu al", ""),
    ]
    tl = "".join(f'<a class="tool rv" href="{h}"{extra}><span class="ico">{icon(ic)}</span><h3>{esc(t)}</h3><p>{esc(d)}</p><span class="link-arrow">{esc(cta)} {icon("arrow-right")}</span></a>' for ic, t, d, h, cta, extra in tools_items)
    tools = f"""<section class="sec" aria-labelledby="tl-h">
  <div class="wrap">
    {sec_head("Araçlar ve destek", "Campus Global size nasıl yardımcı olur?")}
    <div class="tools stagger">{tl}</div>
  </div>
</section>
"""

    st = ""
    for i in range(3):
        st += f"""<article class="story rv"><div class="story-top"><span class="avatar" aria-hidden="true"></span><div><b><span class="ph">[veri: öğrenci adı]</span></b><br><span class="ph">[veri: program ve ülke]</span></div></div><q><span class="ph">[veri: öğrenci yorumu]</span></q><a class="link-arrow" href="#form">Bu öğrenciyle konuşmak isterim {icon("arrow-right")}</a></article>"""
    stories = f"""<section class="sec alt" aria-labelledby="sy-h">
  <div class="wrap">
    {sec_head("Öğrenci topluluğu", "Eski öğrencilerle konuşun", "Yurtdışında okumuş öğrencilerle tanışın; şehri, okulu ve süreci doğrudan onlardan dinleyin.")}
    <div class="stories stagger">{st}</div>
  </div>
</section>
"""

    disc = "".join(f'<a class="pill" href="#bul" data-q="{esc(d)}">{esc(d)}</a>' for d in DISC)
    gd = "".join(f'<a class="guide rv" href="{href(p)}"><span class="tag">{esc(t)}</span><h3>{esc(h)}</h3><p>{esc(d)}</p><span class="link-arrow">Oku {icon("arrow-right")}</span></a>' for t, h, d, p in GUIDES)
    guides = f"""<section class="sec" aria-labelledby="gd-h">
  <div class="wrap">
    {sec_head("Popüler bölümler", "Hangi alanı okumak istiyorsunuz?", "Bir alana tıklayın, arama kutusu ilgili rehberleri getirsin.")}
    <div class="disc rv" id="disc">{disc}</div>
    <div style="margin-top:64px">{sec_head("Rehberler", "Yurtdışı eğitim rehberleri")}</div>
    <div class="guides stagger">{gd}</div>
  </div>
</section>
"""

    offices = f"""<section class="sec tint" id="subeler" aria-labelledby="of-h">
  <div class="wrap">
    {sec_head("Şubeler", "Size en yakın şubeyi bulun", "Altı şehirde yüz yüze görüşebilir ya da aynı ekiple çevrim içi buluşabilirsiniz.")}
    <div class="rv">{office_finder()}</div>
  </div>
</section>
"""

    fq = "".join(f'<details><summary>{esc(q)}<span class="plus">{icon("plus")}</span></summary><div class="ans"><p>{esc(a)}</p></div></details>' for q, a in FAQ_HOME)
    faq = f"""<section class="sec" aria-labelledby="fq-h">
  <div class="wrap">
    {sec_head("Sık sorulan sorular", "Aklınızdaki ilk sorulara kısa yanıtlar", "Kişisel planınız ilk görüşmede ayrıntılanır.")}
    <div class="faq rv">{fq}</div>
  </div>
</section>
"""
    body = ribbon() + util_bar() + header() + '<main id="main">' + hero + stats + m_lead() + more + countries + journey + services + tools + stories + guides + offices + faq + lead_section() + "</main>" + callback_band() + footer()
    title = "Campus Global | Yurtdışı eğitim danışmanlığı (Yön D · Rehber)"
    desc = "Dil okulu, üniversite ve yüksek lisans için ülke rehberleri, yazılı bütçe özeti ve ücretsiz ön görüşme."
    return head(title, desc) + body + scripts(home=True)
