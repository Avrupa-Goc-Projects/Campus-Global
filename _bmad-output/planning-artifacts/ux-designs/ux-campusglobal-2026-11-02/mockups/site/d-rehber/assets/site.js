/* D · Rehber behaviour. Every block is guarded so the script never throws on pages that lack an element. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var BASE = '/d-rehber';

  function store(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } }

  // Icons
  function icons() { try { if (window.lucide) window.lucide.createIcons(); } catch (e) {} }
  icons();

  // Ribbon
  var ribbon = $('#ribbon');
  if (ribbon) {
    if (store('d-ribbon') === '1') ribbon.hidden = true;
    var rc = $('#ribbon-close');
    if (rc) rc.addEventListener('click', function () { ribbon.hidden = true; store('d-ribbon', '1'); });
  }

  // Header dropdowns
  function closeDd() { $$('.has-dd.open').forEach(function (li) { li.classList.remove('open'); var b = $('button', li); if (b) b.setAttribute('aria-expanded', 'false'); }); }
  $$('.has-dd > button').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      var li = btn.parentNode, was = li.classList.contains('open');
      closeDd();
      if (!was) { li.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); }
      e.stopPropagation();
    });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest || !e.target.closest('.has-dd')) closeDd(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeDd(); closeDrawer(); closeFab(); } });

  // Mobile drawer
  var drawer = $('#drawer'), dbg = $('#drawer-bg'), menuBtn = $('#menu-btn');
  function openDrawer() { if (!drawer) return; drawer.classList.add('open'); dbg.classList.add('open'); document.body.classList.add('no-scroll'); menuBtn.setAttribute('aria-expanded', 'true'); }
  function closeDrawer() { if (!drawer) return; drawer.classList.remove('open'); dbg.classList.remove('open'); document.body.classList.remove('no-scroll'); if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false'); }
  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', openDrawer);
    $$('[data-close-drawer]').forEach(function (b) { b.addEventListener('click', closeDrawer); });
    dbg.addEventListener('click', closeDrawer);
    $$('a', drawer).forEach(function (a) { a.addEventListener('click', closeDrawer); });
  }

  // Reveal on scroll + counters
  var rvs = $$('.rv');
  $$('.stagger').forEach(function (g) { $$('.rv', g).forEach(function (el, i) { el.style.setProperty('--d', (i * 70) + 'ms'); }); });
  function countUp(el) {
    var target = parseFloat(el.getAttribute('data-count')), final = el.getAttribute('data-final') || String(target);
    if (reduce || isNaN(target)) { el.textContent = final; return; }
    var t0 = null, dur = 1100;
    function tick(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = p < 1 ? String(Math.round(target * e)) : final;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        $$('[data-count]', en.target).forEach(countUp);
        if (en.target.hasAttribute('data-count')) countUp(en.target);
        io.unobserve(en.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rvs.forEach(function (el) { io.observe(el); });
  } else {
    rvs.forEach(function (el) { el.classList.add('in'); });
  }

  // Sub navigation scroll spy (inner pages)
  var sub = $('#subnav');
  if (sub) {
    var links = $$('ul a[href^="#"]', sub), secs = links.map(function (a) { return $(a.getAttribute('href')); }).filter(Boolean);
    var setH = function () { document.documentElement.style.setProperty('--sub', sub.offsetHeight + 'px'); };
    setH(); window.addEventListener('resize', setH);
    var spy = function () {
      var y = window.scrollY + (sub.offsetHeight + 110), cur = null;
      secs.forEach(function (s) { if (s.offsetTop <= y) cur = s; });
      links.forEach(function (a) {
        var on = cur && a.getAttribute('href') === '#' + cur.id;
        a.classList.toggle('on', !!on);
        if (on) { var ul = a.parentNode.parentNode; var left = a.offsetLeft - ul.clientWidth / 2 + a.clientWidth / 2; if (Math.abs(ul.scrollLeft - left) > 8) ul.scrollLeft = left; }
      });
    };
    window.addEventListener('scroll', spy, { passive: true }); spy();
  }

  // Finder tabs (home)
  var tablist = $('#finder-tabs');
  if (tablist) {
    var tabs = $$('[role="tab"]', tablist);
    var activate = function (tab) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        var p = document.getElementById(t.getAttribute('aria-controls'));
        if (p) p.hidden = !on;
      });
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { activate(t); });
      t.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
        if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (n) { e.preventDefault(); activate(n); n.focus(); }
      });
    });
    $$('[data-open-tab]').forEach(function (a) {
      a.addEventListener('click', function () { var t = document.getElementById(a.getAttribute('data-open-tab')); if (t) activate(t); });
    });
  }

  // Finder search
  var form = $('#find-form');
  var IDX = window.CG_INDEX || [];
  function norm(s) { return (s || '').toLocaleLowerCase('tr').replace(/[ıİ]/g, 'i').replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u'); }
  function search(q, lane, country) {
    var terms = norm(q).split(/\s+/).filter(Boolean);
    var scored = IDX.map(function (it) {
      var s = 0, hay = norm(it.t + ' ' + it.k + ' ' + it.l);
      if (lane) { if (it.lane === lane) s += 4; else s -= 1; }
      if (country) { if (it.c === country) s += 4; else if (it.c) s -= 1; }
      terms.forEach(function (w) { if (hay.indexOf(w) > -1) s += 3; });
      if (it.built) s += 1;
      return { it: it, s: s };
    });
    var need = (lane || country || terms.length) ? 4 : 1;
    scored = scored.filter(function (x) { return x.s >= need; }).sort(function (a, b) { return b.s - a.s; });
    return scored.slice(0, 6).map(function (x) { return x.it; });
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function runSearch() {
    var out = $('#find-results'); if (!out) return;
    var res = search($('#f-q').value, $('#f-level').value, $('#f-country').value);
    var h = '';
    if (res.length) {
      h += '<div class="results-h">' + res.length + ' rehber bulundu</div><div class="res-list">';
      res.forEach(function (r) { h += '<a class="res" href="' + BASE + r.p + '"><small>' + esc(r.lbl) + '</small><strong>' + esc(r.t) + '</strong><span>' + esc(r.d) + '</span>' + (r.built ? '' : '<span class="off">Bu önizlemede henüz yok</span>') + '</a>'; });
      h += '</div>';
    } else {
      h += '<div class="results-h">Bu birleşim için hazır bir rehberimiz yok.</div><p style="margin:0">Danışmanımız seçeneklerinizi sizin için kontrol etsin: <a href="#form">ücretsiz danışmanlık talebi bırakın</a> ya da <a href="tel:+902129092034">0212 909 20 34</a> numarasını arayın.</p>';
    }
    out.innerHTML = h;
    out.setAttribute('tabindex', '-1');
  }
  if (form) {
    form.addEventListener('submit', function (e) { e.preventDefault(); runSearch(); });
    $$('[data-q]').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); $('#f-q').value = b.getAttribute('data-q'); runSearch(); }); });
  }

  // Guide me quiz
  var quiz = $('#quiz');
  if (quiz) {
    var Q = [
      { q: 'Şu an neredesiniz?', o: [['Lisedeyim (ya da lisedeki çocuğum için bakıyorum)', 'lise'], ['Liseyi bitirdim veya bitirmek üzereyim', 'uni'], ['Üniversite mezunuyum / mezun olmak üzereyim', 'yl'], ['Çalışıyorum, kariyer değişikliği düşünüyorum', 'sert']] },
      { q: 'Önceliğiniz hangisi?', o: [['Diploma almak', 'dip'], ['Dil seviyemi yükseltmek', 'dil'], ['Çalışarak deneyim kazanmak', 'work'], ['Kısa süreli deneyim (yaz dönemi)', 'short']] },
      { q: 'Ne kadar süre düşünüyorsunuz?', o: [['Birkaç hafta', 'w'], ['Bir yıl civarı', 'y'], ['Birkaç yıl', 'yy']] }
    ];
    var ans = [], step = 0;
    var LANE = {
      lise: ['Yurtdışında lise', '/lise/overview/', 'school', 'IB, A-Level, AP ve yatılı okul modellerini aile ile birlikte karşılaştırın.', 'Yurtdışında lise'],
      uni: ['Üniversite (lisans)', '/universite/hub/', 'graduation-cap', 'Ülke, bölüm ve giriş sınavı eşleşmesiyle lisans yolunu planlayın.', 'Üniversite (lisans)'],
      yl: ['Yüksek lisans', '/yuksek-lisans/hub/', 'book-open', 'Taught ya da research, SOP ve referans takvimiyle master dosyası.', 'Yüksek lisans'],
      dil: ['Dil okulu', '/dil-okullari/hub/', 'languages', 'Ülke, kurs yoğunluğu ve konaklamayı aynı dosyada planlayın.', 'Dil okulu'],
      ws: ['Work & Study', '/work-study/overview/', 'briefcase', 'Eğitimle birlikte çalışma modellerini riskleriyle birlikte görün.', 'Work & Study'],
      wt: ['Work & Travel', '/work-travel/overview/', 'plane', 'Sezonluk iş ve kültürel değişim hattının şartlarını ve belgelerini görün.', 'Work & Travel'],
      yaz: ['Yaz okulu', '/yaz-okulu/ingiltere/', 'sun', 'Yaz dil kampları: şehir, yaş grubu ve güvenlik notları.', 'Yaz okulu'],
      sert: ['Sertifika', '/sertifika/hub/', 'award', 'Kısa meslek sertifikaları ve college modülleri.', 'Sertifika']
    };
    function pick() {
      var a = ans[0], b = ans[1];
      if (b === 'work') return a === 'lise' ? 'yaz' : (a === 'sert' ? 'ws' : (a === 'yl' ? 'ws' : 'wt'));
      if (b === 'short') return a === 'lise' ? 'yaz' : (a === 'uni' ? 'wt' : 'yaz');
      if (b === 'dil') return a === 'lise' ? 'yaz' : 'dil';
      return a; // diploma
    }
    function bar() { var h = '<div class="quiz-bar" aria-hidden="true">'; for (var i = 0; i < Q.length; i++) h += '<i class="' + (i <= step ? 'on' : '') + '"></i>'; return h + '</div>'; }
    function renderQ() {
      if (step >= Q.length) return renderRes();
      var q = Q[step], h = bar() + '<div class="quiz-q" id="quiz-q">' + (step + 1) + '/' + Q.length + ' · ' + esc(q.q) + '</div><div class="quiz-opts" role="group" aria-labelledby="quiz-q">';
      q.o.forEach(function (o, i) { h += '<button type="button" class="quiz-opt" data-i="' + i + '">' + esc(o[0]) + '</button>'; });
      h += '</div>' + (step ? '<button type="button" class="quiz-back" data-back>Önceki soru</button>' : '');
      quiz.innerHTML = h;
      $$('.quiz-opt', quiz).forEach(function (b) { b.addEventListener('click', function () { ans[step] = Q[step].o[+b.getAttribute('data-i')][1]; step++; renderQ(); }); });
      var back = $('[data-back]', quiz); if (back) back.addEventListener('click', function () { step--; renderQ(); });
    }
    function renderRes() {
      var L = LANE[pick()] || LANE.dil, extra = ans[2] === 'w' ? 'Kısa süreli bir plan düşündüğünüz için tarih ve kontenjan takvimini ilk görüşmede birlikte bakarız.' : (ans[2] === 'yy' ? 'Birkaç yıllık bir plan için toplam bütçeyi yıl yıl yazılı görmek önemli.' : 'Bir yıl civarı bir plan için süre ve bütçe bandını yazılı karşılaştırırız.');
      quiz.innerHTML = '<div class="quiz-res"><span class="eyebrow">Size uygun ilk hat</span><h3><i data-lucide="' + L[2] + '"></i> ' + esc(L[0]) + '</h3><p style="margin:0">' + esc(L[3]) + ' ' + esc(extra) + '</p><div class="quiz-actions"><a class="btn btn-red" href="' + BASE + L[1] + '">Bu hattı incele</a><a class="btn btn-ghost" href="#form" data-program="' + esc(L[4]) + '">Danışmanla netleştir</a><button type="button" class="quiz-back" data-restart>Testi yeniden yap</button></div></div>';
      icons();
      $('[data-restart]', quiz).addEventListener('click', function () { ans = []; step = 0; renderQ(); });
      var pg = $('[data-program]', quiz); if (pg) pg.addEventListener('click', function () { var s = $('#lead-form [name="program"]'); if (s) s.value = pg.getAttribute('data-program'); });
    }
    renderQ();
  }

  // Journey stages
  var stageList = $('#stage-list');
  if (stageList) {
    var sbtns = $$('.stage-btn', stageList), panels = $$('[data-stage-panel]');
    var showStage = function (i) {
      sbtns.forEach(function (b, j) { b.setAttribute('aria-selected', j === i ? 'true' : 'false'); });
      panels.forEach(function (p, j) { p.hidden = j !== i; });
    };
    sbtns.forEach(function (b, i) { b.addEventListener('click', function () { showStage(i); }); });
    $$('[data-stage-link]').forEach(function (a) { a.addEventListener('click', function () { var i = +a.getAttribute('data-stage-link'); showStage(i); }); });
    showStage(0);
    var hm = function () { var m = location.hash.match(/^#asama-(\d)$/); if (m) showStage(+m[1] - 1); };
    hm(); window.addEventListener('hashchange', hm);
  }

  // Office finder
  var oTabs = $$('.office-tab');
  if (oTabs.length && window.CG_OFFICES) {
    var card = $('#office-card');
    var showOffice = function (id) {
      var o = window.CG_OFFICES.filter(function (x) { return x.id === id; })[0]; if (!o) return;
      oTabs.forEach(function (t) { t.setAttribute('aria-selected', t.getAttribute('data-id') === id ? 'true' : 'false'); });
      var addr = o.addr ? esc(o.addr) : '<span class="ph">[veri: ' + esc(o.city) + ' ofis adresi]</span>';
      card.innerHTML = '<h3>' + esc(o.city) + ' · ' + esc(o.area) + '</h3><ul class="office-lines">' +
        '<li><span class="ico"><i data-lucide="map-pin"></i></span><div><b>Adres</b>' + addr + '</div></li>' +
        '<li><span class="ico"><i data-lucide="phone"></i></span><div><b>Telefon</b><a href="tel:+902129092034">0212 909 20 34</a></div></li>' +
        '<li><span class="ico"><i data-lucide="clock"></i></span><div><b>Çalışma saatleri</b>Hafta içi 09:00 - 18:30</div></li></ul>' +
        '<div class="office-actions"><a class="btn btn-red btn-sm" href="#form" data-office="' + esc(o.city) + '">Bu şubede randevu al</a><a class="btn btn-ghost btn-sm" href="tel:+902129092034">Ara</a></div>';
      icons();
      var ob = $('[data-office]', card); if (ob) ob.addEventListener('click', function () { var n = $('#lead-form [name="note"]'); if (n) n.value = ob.getAttribute('data-office') + ' şubesinde yüz yüze görüşme isterim.'; });
    };
    oTabs.forEach(function (t) { t.addEventListener('click', function () { showOffice(t.getAttribute('data-id')); }); });
    showOffice('ankara');
  }

  // Lead forms
  $$('form.lead-form').forEach(function (f) {
    function setErr(name, on) { var fl = $('[data-f="' + name + '"]', f); if (fl) fl.classList.toggle('err', on); return on; }
    function validate() {
      var bad = [], v = function (n) { var el = f.elements[n]; return el ? (el.type === 'checkbox' ? el.checked : el.value.trim()) : ''; };
      if (setErr('name', v('name').length < 2)) bad.push('name');
      var digits = (v('phone') || '').replace(/\D/g, '').replace(/^90/, '').replace(/^0/, '');
      if (setErr('phone', digits.length !== 10 || digits.charAt(0) !== '5')) bad.push('phone');
      if (setErr('program', !v('program'))) bad.push('program');
      if (setErr('kvkk', !v('kvkk'))) bad.push('kvkk');
      return bad;
    }
    ['name', 'phone'].forEach(function (n) { var el = f.elements[n]; if (el) el.addEventListener('blur', function () { if (el.value) validate(); }); });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = validate();
      if (bad.length) { var el = f.elements[bad[0]]; if (el) el.focus(); return; }
      var ok = $('.form-ok', f.parentNode); f.hidden = true; if (ok) { ok.classList.add('show'); ok.setAttribute('tabindex', '-1'); ok.focus(); }
      icons();
    });
  });

  // Sticky bar + FAB visibility (hide near the form and the footer)
  var bar = $('#sticky-bar'), fab = $('#fab-wrap');
  var targets = $$('.lead, .footer');
  if ((bar || fab) && 'IntersectionObserver' in window && targets.length) {
    var vis = new Set();
    var io2 = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) vis.add(en.target); else vis.delete(en.target); });
      var hide = vis.size > 0;
      if (bar) bar.classList.toggle('hide', hide);
      if (fab) fab.classList.toggle('hide', hide);
    }, { threshold: 0.2 });
    targets.forEach(function (t) { io2.observe(t); });
  }
  var fabBtn = $('#fab-btn'), pop = $('#fab-pop');
  function closeFab() { if (pop) { pop.classList.remove('open'); if (fabBtn) fabBtn.setAttribute('aria-expanded', 'false'); } }
  if (fabBtn && pop) {
    fabBtn.addEventListener('click', function (e) { e.stopPropagation(); var o = pop.classList.toggle('open'); fabBtn.setAttribute('aria-expanded', o ? 'true' : 'false'); });
    document.addEventListener('click', function (e) { if (!e.target.closest('#fab-wrap')) closeFab(); });
  }
})();
