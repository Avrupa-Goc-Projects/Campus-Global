/*
  Campus Global mock, direction A "Net Rota": shared script for the inner pages.
  This is the homepage script (same behaviour, same ids) with null guards so it never throws on a page
  that lacks one of the homepage elements, plus two small additions: the contents-list highlight on article
  pages and the "missing address" line on the 404 page.
*/
(function () {
  'use strict';

  // Icons: the Lucide UMD build bundles every icon; a lighter stroke suits the editorial register.
  if (window.lucide) {
    window.lucide.createIcons({ attrs: { 'stroke-width': 1.75 } });
  }

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  // Placeholder links in the mock must not jump to the top of the page.
  document.addEventListener('click', function (e) {
    var link = e.target.closest('a[href="#"]');
    if (link) e.preventDefault();
  });

  // Review ribbon: notes toggle and dismiss.
  var ribbon = $('#direction-ribbon');
  var notesBtn = $('#ribbon-notes-btn');
  var notes = $('#ribbon-notes');
  if (notesBtn && notes) {
    notesBtn.addEventListener('click', function () {
      var open = notes.hidden;
      notes.hidden = !open;
      notesBtn.setAttribute('aria-expanded', String(open));
    });
  }
  var ribbonClose = $('#ribbon-close');
  if (ribbonClose && ribbon) ribbonClose.addEventListener('click', function () { ribbon.hidden = true; });

  // "Diğer programlar" dropdown.
  var moreBtn = $('#more-btn');
  var moreMenu = $('#more-menu');
  function setMore(open) {
    if (!moreBtn || !moreMenu) return;
    moreMenu.hidden = !open;
    moreBtn.setAttribute('aria-expanded', String(open));
  }
  if (moreBtn && moreMenu) {
    moreBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      setMore(moreMenu.hidden);
    });
    document.addEventListener('click', function (e) {
      if (!moreMenu.hidden && !moreMenu.contains(e.target)) setMore(false);
    });
  }

  // Mobile menu.
  var menuBtn = $('#menu-btn');
  var mobileMenu = $('#mobile-menu');
  function setMobile(open) {
    if (!menuBtn || !mobileMenu) return;
    mobileMenu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Menüyü kapat' : 'Menüyü aç');
  }
  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', function () { setMobile(mobileMenu.hidden); });
    $$('#mobile-menu a').forEach(function (a) {
      a.addEventListener('click', function () { setMobile(false); });
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (moreMenu && !moreMenu.hidden) { setMore(false); if (moreBtn) moreBtn.focus(); }
    if (mobileMenu && !mobileMenu.hidden) { setMobile(false); if (menuBtn) menuBtn.focus(); }
  });

  // Lane filter: who is the visitor looking for? Non-matching lanes dim, they never disappear.
  var filterBtns = $$('[data-filter]');
  var lanes = $$('.lane[data-for]');
  var laneStatus = $('#lane-status');
  var statusText = {
    all: '',
    child: 'Çocuğunuz için uygun {n} program öne çıktı.',
    self: 'Sizin için uygun {n} program öne çıktı.'
  };
  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var filter = btn.getAttribute('data-filter');
      var count = 0;
      filterBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
      lanes.forEach(function (lane) {
        var match = filter === 'all' || lane.getAttribute('data-for').split(' ').indexOf(filter) !== -1;
        lane.setAttribute('data-dim', String(!match));
        if (match) count += 1;
      });
      if (laneStatus) laneStatus.textContent = (statusText[filter] || '').replace('{n}', String(count));
    });
  });

  // One loud red at a time: the header CTA turns red only after the hero CTA has left the screen,
  // and the mobile bar only appears then (so it never covers the hero CTA at the fold).
  // Both step back while the lead form is visible; the bar also hides over the footer.
  var heroCta = $('#hero-cta');
  var headerCta = $('#header-cta');
  var bar = $('#mobile-bar');
  var leadForm = $('#lead-form');
  var footer = $('.site-footer');
  var seen = { hero: !!heroCta, form: false, footer: false };
  function syncActions() {
    if (headerCta) headerCta.setAttribute('data-loud', String(!seen.hero && !seen.form));
    if (bar) bar.setAttribute('data-hidden', String(seen.hero || seen.form || seen.footer));
  }
  if (!('IntersectionObserver' in window)) {
    if (bar) bar.setAttribute('data-hidden', 'false');
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.target === heroCta) seen.hero = entry.isIntersecting;
        else if (entry.target === leadForm) seen.form = entry.isIntersecting;
        else if (entry.target === footer) seen.footer = entry.isIntersecting;
      });
      syncActions();
    }, { threshold: 0 });
    [heroCta, leadForm, footer].forEach(function (el) { if (el) observer.observe(el); });
    syncActions();
  }

  // Lead form. The phone field opens in its error state on purpose (state variant for review).
  var phone = $('#f-phone');
  var kvkk = $('#f-kvkk');
  var kvkkError = $('#f-kvkk-error');
  var phoneError = $('#f-phone-error');
  if (leadForm && phone && kvkk) {
    var phoneField = phone.closest('.field');

    var isValidPhone = function (value) {
      var digits = value.replace(/\D/g, '');
      return (digits.length === 11 && digits.charAt(0) === '0') ||
             (digits.length === 10 && digits.charAt(0) !== '0') ||
             (digits.length === 12 && digits.slice(0, 2) === '90');
    };
    var setPhoneState = function (valid) {
      if (phoneField) phoneField.classList.toggle('is-invalid', !valid);
      phone.setAttribute('aria-invalid', String(!valid));
      if (phoneError) phoneError.hidden = valid;
    };
    phone.addEventListener('input', function () {
      if (isValidPhone(phone.value)) setPhoneState(true);
    });
    phone.addEventListener('blur', function () {
      if (phone.value.trim()) setPhoneState(isValidPhone(phone.value));
    });
    kvkk.addEventListener('change', function () {
      if (kvkk.checked && kvkkError) kvkkError.hidden = true;
    });
    leadForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var phoneOk = isValidPhone(phone.value);
      setPhoneState(phoneOk);
      if (kvkkError) kvkkError.hidden = kvkk.checked;
      if (!phoneOk) { phone.focus(); return; }
      if (!kvkk.checked) { kvkk.focus(); return; }
      var body = $('#form-body');
      var done = $('#form-success');
      if (body) body.hidden = true;
      if (done) { done.hidden = false; done.focus(); }
    });
  }

  // Article pages: highlight the contents entry of the section that is being read.
  var tocLinks = $$('.toc a[href^="#"]');
  if (tocLinks.length && 'IntersectionObserver' in window) {
    var targets = tocLinks.map(function (a) { return $(a.getAttribute('href')); });
    var current = null;
    var setCurrent = function (id) {
      if (id === current) return;
      current = id;
      tocLinks.forEach(function (a) {
        a.setAttribute('aria-current', String(a.getAttribute('href') === '#' + id));
      });
    };
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setCurrent(entry.target.id);
      });
    }, { rootMargin: '-20% 0px -65% 0px', threshold: 0 });
    targets.forEach(function (t) { if (t) spy.observe(t); });
    if (targets[0]) setCurrent(targets[0].id);
  }

  // 404 page: show the address that was asked for.
  var missing = $('#missing-path');
  if (missing) missing.textContent = location.pathname;
})();
