/* D · Rehber mobile pass 2 behaviour (new file; site.js, brand.js and mobile.js are untouched).
   1. Sticky bottom bar appears only after the hero CTA has scrolled out of view.
   2. Phones: "#form" links jump to the compact callback block when it is still ahead; it has its own small validator.
   3. Footer link columns: accordions on phones, always open on wider screens.
   4. Stage rail follows the selected stage; the ribbon expands on tap. Every block is guarded. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var mq = window.matchMedia ? window.matchMedia('(max-width: 639px)') : { matches: false };
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var root = document.documentElement;
  var bar = $('#sticky-bar');
  var compact = $('#hizli-form');

  function compactShown() { return !!(compact && compact.offsetParent !== null); }

  // 1. Sticky bar gate
  var cta = $('.hero .btn-red[href="#form"], .phero .btn-red[href="#form"]');
  var state = { gone: false, hereForm: false };
  function applyBar() { if (bar) bar.classList.toggle('m-on', state.gone && !state.hereForm); }
  if (bar && cta && 'IntersectionObserver' in window) {
    root.classList.add('sb-gated');
    new IntersectionObserver(function (es) {
      es.forEach(function (en) { state.gone = !en.isIntersecting && en.boundingClientRect.top < 0; });
      applyBar();
    }).observe(cta);
    if (compact) {
      new IntersectionObserver(function (es) {
        es.forEach(function (en) { state.hereForm = en.isIntersecting; });
        applyBar();
      }, { threshold: 0.15 }).observe(compact);
    }
  }

  // 2. "#form" links go to the compact block while it is ahead of the reader (phones only)
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href="#form"]') : null;
    if (!a || !compactShown() || a.hasAttribute('data-full-form') || a.hasAttribute('data-office') || a.hasAttribute('data-program')) return;
    if (compact.getBoundingClientRect().top < 80) return; // already passed: let the full form at the bottom open
    e.preventDefault();
    compact.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  });

  // Compact callback form: name, phone, consent (same rules as the full form, no program field)
  var cf = $('#m-lead-form');
  if (cf) {
    var setErr = function (n, on) { var fl = $('[data-f="' + n + '"]', cf); if (fl) fl.classList.toggle('err', on); return on; };
    var val = function (n) { var el = cf.elements[n]; return el ? (el.type === 'checkbox' ? el.checked : el.value.trim()) : ''; };
    var check = function () {
      var bad = [];
      if (setErr('name', val('name').length < 2)) bad.push('name');
      var d = (val('phone') || '').replace(/\D/g, '').replace(/^90/, '').replace(/^0/, '');
      if (setErr('phone', d.length !== 10 || d.charAt(0) !== '5')) bad.push('phone');
      if (setErr('kvkk', !val('kvkk'))) bad.push('kvkk');
      return bad;
    };
    ['name', 'phone'].forEach(function (n) { var el = cf.elements[n]; if (el) el.addEventListener('blur', function () { if (el.value) check(); }); });
    cf.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = check();
      if (bad.length) { var el = cf.elements[bad[0]]; if (el) el.focus(); return; }
      var ok = $('.form-ok', cf.parentNode);
      cf.hidden = true;
      var more = $('.m-lead-more', cf.parentNode); if (more) more.hidden = true;
      if (ok) { ok.classList.add('show'); ok.setAttribute('tabindex', '-1'); ok.focus(); }
      try { if (window.lucide) window.lucide.createIcons(); } catch (err) {}
    });
  }

  // 3. Footer accordions: closed on phones, open elsewhere
  var cols = $$('.fcol');
  function syncCols() { cols.forEach(function (d) { d.open = !mq.matches; }); }
  if (cols.length) {
    syncCols();
    if (mq.addEventListener) mq.addEventListener('change', syncCols);
    cols.forEach(function (d) {
      var s = $('summary', d);
      if (s) s.addEventListener('click', function (e) { if (!mq.matches) e.preventDefault(); });
    });
  }

  // 4a. Stage rail follows the selected stage (horizontal only, never moves the page vertically)
  var list = $('#stage-list');
  if (list && 'MutationObserver' in window) {
    var follow = function () {
      var sel = $('.stage-btn[aria-selected="true"]', list);
      if (!sel || list.scrollWidth <= list.clientWidth + 2) return;
      var left = sel.offsetLeft - 16;
      if (Math.abs(list.scrollLeft - left) > 4) list.scrollTo({ left: left, behavior: reduce ? 'auto' : 'smooth' });
    };
    new MutationObserver(follow).observe(list, { attributes: true, attributeFilter: ['aria-selected'], subtree: true });
  }

  // 4b. Ribbon: one line on phones, tap to read it all
  var rt = $('.ribbon-text');
  var rb = $('#ribbon');
  if (rt && rb) rt.addEventListener('click', function () { if (mq.matches) rb.classList.toggle('open'); });
})();
