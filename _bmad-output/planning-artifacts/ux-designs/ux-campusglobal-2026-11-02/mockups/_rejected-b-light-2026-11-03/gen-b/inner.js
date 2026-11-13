// Inner-page helpers, loaded after the homepage script. Every block is guarded: pages without the element do nothing.
(function () {
  'use strict';
  var links = Array.prototype.slice.call(document.querySelectorAll('.toc a'));
  if (!links.length || !('IntersectionObserver' in window)) return;
  var map = {};
  links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
  var visible = {};
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { visible[en.target.id] = en.isIntersecting; });
    var current = null;
    Object.keys(map).forEach(function (id) { if (!current && visible[id]) current = id; });
    links.forEach(function (a) { a.classList.remove('is-active'); });
    if (current) map[current].classList.add('is-active');
  }, { rootMargin: '-80px 0px -55% 0px' });
  Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
})();
