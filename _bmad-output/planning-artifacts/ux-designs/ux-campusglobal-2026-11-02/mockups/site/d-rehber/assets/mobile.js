/* D · Rehber mobile helpers (new file; site.js and brand.js are untouched).
   On narrow screens the stage panel sits below the six stage buttons, so a tap would change nothing visible: bring the panel into view. */
(function () {
  'use strict';
  var list = document.getElementById('stage-list');
  var panel = document.querySelector('.stage-wrap');
  if (!list || !panel || !window.matchMedia) return;
  var narrow = window.matchMedia('(max-width: 639px)');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  list.addEventListener('click', function (e) {
    if (!narrow.matches || !e.target.closest || !e.target.closest('.stage-btn')) return;
    panel.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'nearest' });
  });
})();
