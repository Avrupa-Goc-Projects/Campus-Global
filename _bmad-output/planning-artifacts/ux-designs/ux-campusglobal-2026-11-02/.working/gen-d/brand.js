/* D · Rehber brand layer behaviour (new code; site.js is untouched). The logo assembly plays once when the list scrolls into view. */
(function () {
  'use strict';
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var targets = Array.prototype.slice.call(document.querySelectorAll('#stage-list, .steps'));
  if (!targets.length) return;
  if (reduce || !('IntersectionObserver' in window)) {
    targets.forEach(function (el) { el.classList.add('is-in'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      en.target.classList.add('is-in');
      io.unobserve(en.target);
    });
  }, { threshold: 0.3 });
  targets.forEach(function (el) { io.observe(el); });
})();
