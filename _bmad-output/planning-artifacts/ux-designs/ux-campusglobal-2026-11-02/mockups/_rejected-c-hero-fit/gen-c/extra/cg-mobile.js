/*
  Campus Global, direction C: second mobile pass (new code only; the page script, site.js, cg-extra.js and cg-process.js are not edited).
  1. Review ribbon: on phones it is one line, a tap opens the full text; closing it is remembered for the tab (sessionStorage).
  2. "Nasıl çalışıyoruz": on phones one step is shown at a time with a 5-segment selector and previous/next buttons.
     Nothing is removed; the other steps stay in the page and are one tap away. Wider screens show every step as before.
*/
(() => {
  'use strict';
  const mq = window.matchMedia('(max-width: 767px)');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Ribbon ---------- */
  const KEY = 'cg-ribbon-closed';
  const ribbon = document.getElementById('ribbon');
  if (ribbon) {
    try { if (window.sessionStorage.getItem(KEY) === '1') ribbon.remove(); } catch (e) { /* storage blocked: keep the ribbon */ }
  }
  const ribbonLive = document.getElementById('ribbon');
  if (ribbonLive) {
    const close = document.getElementById('ribbon-close');
    if (close) close.addEventListener('click', () => { try { window.sessionStorage.setItem(KEY, '1'); } catch (e) { /* ignore */ } });
    const text = ribbonLive.querySelector('p');
    if (text) {
      const toggle = () => {
        if (!mq.matches) return;
        const open = ribbonLive.classList.toggle('is-open');
        text.setAttribute('aria-expanded', String(open));
      };
      text.addEventListener('click', toggle);
      text.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
      const sync = () => {
        if (mq.matches) {
          text.setAttribute('role', 'button'); text.tabIndex = 0; text.setAttribute('aria-expanded', String(ribbonLive.classList.contains('is-open')));
        } else {
          text.removeAttribute('role'); text.removeAttribute('tabindex'); text.removeAttribute('aria-expanded'); ribbonLive.classList.remove('is-open');
        }
      };
      sync();
      if (mq.addEventListener) mq.addEventListener('change', sync);
    }
  }

  /* ---------- 2. Step selector ---------- */
  const st = document.querySelector('[data-cgs-stepper]');
  const chat = st ? st.closest('.chat') : null;
  if (!st || !chat) return;
  const panels = Array.from(chat.querySelectorAll('.thread'));
  const segs = Array.from(st.querySelectorAll('[data-cgs-go]'));
  const counter = st.querySelector('[data-cgs-count]');
  const prev = chat.querySelector('[data-cgs-prev]');
  const next = chat.querySelector('[data-cgs-next]');
  const total = segs.length;
  let cur = 0;

  function render() {
    panels.forEach(p => {
      Array.from(p.children).filter(el => el.classList.contains('step')).forEach((s, i) => s.classList.toggle('is-cur', i === cur));
    });
    segs.forEach((b, i) => {
      b.classList.toggle('is-done', i < cur);
      if (i === cur) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    if (counter) counter.textContent = (cur + 1) + ' / ' + total;
    chat.classList.toggle('is-last', cur === total - 1);
    if (prev) prev.hidden = cur === 0;
    if (next) next.hidden = cur === total - 1;
  }
  function go(i, keepView) {
    const n = Math.max(0, Math.min(total - 1, i));
    if (n === cur) return;
    cur = n;
    render();
    if (!keepView) {
      const y = st.getBoundingClientRect().top;
      if (y < 84 || y > window.innerHeight * 0.6) window.scrollTo({ top: window.scrollY + y - 88, behavior: reduce ? 'auto' : 'smooth' });
    }
  }
  segs.forEach((b, i) => b.addEventListener('click', () => go(i, true)));
  if (prev) prev.addEventListener('click', () => go(cur - 1));
  if (next) next.addEventListener('click', () => go(cur + 1));
  const apply = () => chat.classList.toggle('cg-st-on', mq.matches);
  render();
  apply();
  if (mq.addEventListener) mq.addEventListener('change', apply);
})();
