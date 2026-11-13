(function () {
  'use strict';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }

  function each(selector, fn) {
    Array.prototype.forEach.call(document.querySelectorAll(selector), fn);
  }

  // Review ribbon
  var ribbon = document.getElementById('ribbon');
  var ribbonClose = document.getElementById('ribbonClose');
  if (ribbon && ribbonClose) {
    ribbonClose.addEventListener('click', function () { ribbon.remove(); });
  }

  // Mobile menu
  var menuBtn = document.getElementById('menuBtn');
  var mobileMenu = document.getElementById('mobileMenu');
  function setMenu(open) {
    menuBtn.setAttribute('aria-expanded', String(open));
    mobileMenu.hidden = !open;
    menuBtn.querySelector('span').textContent = open ? 'Kapat' : 'Menü';
  }
  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', function () { setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'); });
    mobileMenu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  }

  // Desktop "Diğer programlar" dropdown
  var moreBtn = document.getElementById('moreBtn');
  var morePanel = document.getElementById('morePanel');
  function setMore(open) {
    moreBtn.setAttribute('aria-expanded', String(open));
    morePanel.hidden = !open;
  }
  if (moreBtn && morePanel) {
    moreBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      setMore(moreBtn.getAttribute('aria-expanded') !== 'true');
    });
    morePanel.addEventListener('click', function (e) { if (e.target.closest('a')) setMore(false); });
    document.addEventListener('click', function (e) { if (!e.target.closest('.nav-more')) setMore(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && moreBtn.getAttribute('aria-expanded') === 'true') { setMore(false); moreBtn.focus(); }
    });
  }

  // Lane chooser: segment by the visitor's situation
  var families = document.getElementById('laneFamilies');
  var laneStatus = document.getElementById('laneStatus');
  each('[data-seg]', function (btn) {
    btn.addEventListener('click', function () {
      var key = btn.getAttribute('data-seg');
      each('[data-seg]', function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
      var count = 0;
      each('.lane', function (card) {
        var match = key !== 'all' && (' ' + card.getAttribute('data-for') + ' ').indexOf(' ' + key + ' ') > -1;
        card.classList.toggle('is-match', match);
        if (match) count += 1;
      });
      families.classList.toggle('is-filtered', key !== 'all');
      laneStatus.textContent = key === 'all'
        ? '10 programın hepsi görünüyor.'
        : btn.textContent.trim() + ': sana uyan ' + count + ' program öne çıktı.';
    });
  });

  // Destination filter
  var destStatus = document.getElementById('destStatus');
  each('[data-lane]', function (btn) {
    btn.addEventListener('click', function () {
      var key = btn.getAttribute('data-lane');
      each('[data-lane]', function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
      var count = 0;
      each('.dest', function (tile) {
        var show = key === 'all' || (' ' + tile.getAttribute('data-lanes') + ' ').indexOf(' ' + key + ' ') > -1;
        tile.hidden = !show;
        if (show) count += 1;
      });
      destStatus.textContent = (key === 'all' ? 'Tüm ülkeler' : btn.textContent.trim()) + ': ' + count + ' ülke görünüyor.';
    });
  });

  // Form
  var form = document.getElementById('leadForm');
  var success = document.getElementById('formSuccess');
  var formSection = document.getElementById('form');
  var nameInput = document.getElementById('f-name');
  var phoneInput = document.getElementById('f-phone');
  var programSelect = document.getElementById('f-program');
  var countrySelect = document.getElementById('f-country');
  var kvkk = document.getElementById('f-kvkk');

  function phoneValid(value) {
    var digits = value.replace(/\D/g, '');
    return /^05\d{9}$/.test(digits) || /^5\d{9}$/.test(digits) || /^905\d{9}$/.test(digits);
  }
  function markField(el, invalid) {
    var holder = el.closest('.field, .check');
    if (holder) holder.classList.toggle('is-error', invalid);
    el.setAttribute('aria-invalid', String(invalid));
  }

  // Lane cards prefill the program and bring the visitor to the form
  each('[data-program]', function (btn) {
    btn.addEventListener('click', function () {
      programSelect.value = btn.getAttribute('data-program');
      markField(programSelect, false);
      var holder = programSelect.closest('.field');
      holder.classList.add('is-prefilled');
      window.setTimeout(function () { holder.classList.remove('is-prefilled'); }, 3200);
      formSection.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      window.setTimeout(function () { nameInput.focus({ preventScroll: true }); }, reduceMotion ? 0 : 650);
    });
  });

  if (form) {
    phoneInput.addEventListener('input', function () { if (phoneValid(phoneInput.value)) markField(phoneInput, false); });
    phoneInput.addEventListener('blur', function () { if (phoneInput.value.trim()) markField(phoneInput, !phoneValid(phoneInput.value)); });
    nameInput.addEventListener('input', function () { if (nameInput.value.trim().length >= 3) markField(nameInput, false); });
    programSelect.addEventListener('change', function () { if (programSelect.value) markField(programSelect, false); });
    countrySelect.addEventListener('change', function () { if (countrySelect.value) markField(countrySelect, false); });
    kvkk.addEventListener('change', function () { if (kvkk.checked) markField(kvkk, false); });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var checks = [
        [nameInput, nameInput.value.trim().length >= 3],
        [phoneInput, phoneValid(phoneInput.value)],
        [programSelect, programSelect.value !== ''],
        [countrySelect, countrySelect.value !== ''],
        [kvkk, kvkk.checked]
      ];
      var firstInvalid = null;
      checks.forEach(function (c) {
        markField(c[0], !c[1]);
        if (!c[1] && !firstInvalid) firstInvalid = c[0];
      });
      if (firstInvalid) { firstInvalid.focus(); return; }
      form.hidden = true;
      success.hidden = false;
      success.focus();
    });
  }

  // Sticky mobile bar: hidden while the hero CTA, the form or the footer is on screen
  var bar = document.getElementById('actionBar');
  var heroActions = document.querySelector('.hero__actions');
  var footer = document.getElementById('iletisim');
  if (bar) {
    if (!('IntersectionObserver' in window)) {
      bar.classList.remove('is-hidden');
    } else {
      var blockers = [];
      var trackBlockers = function (entries) {
        entries.forEach(function (entry) {
          var i = blockers.indexOf(entry.target);
          if (entry.isIntersecting && i === -1) blockers.push(entry.target);
          if (!entry.isIntersecting && i > -1) blockers.splice(i, 1);
        });
        bar.classList.toggle('is-hidden', blockers.length > 0);
      };
      var heroObserver = new IntersectionObserver(trackBlockers);
      if (heroActions) heroObserver.observe(heroActions);
      var endObserver = new IntersectionObserver(trackBlockers, { rootMargin: '0px 0px -25% 0px' });
      if (formSection) endObserver.observe(formSection);
      if (footer) endObserver.observe(footer);
    }
  }

  // Steps: the logo assembles one piece per step when the list scrolls into view
  var steps = document.getElementById('steps');
  if (steps) {
    if (reduceMotion || !('IntersectionObserver' in window)) {
      steps.classList.add('is-in');
    } else {
      var stepsObserver = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { steps.classList.add('is-in'); stepsObserver.disconnect(); }
      }, { threshold: 0.3 });
      stepsObserver.observe(steps);
    }
  }
})();
