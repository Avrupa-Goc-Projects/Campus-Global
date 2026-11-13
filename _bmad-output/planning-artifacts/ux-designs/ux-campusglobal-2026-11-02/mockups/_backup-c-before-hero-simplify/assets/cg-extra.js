/*
  Campus Global, direction C: proof and motion layer (new code only, nothing from the page script is edited).
  Every block is guarded, so the file is safe on the homepage, on all inner pages and on the 404.
  prefers-reduced-motion: reduce => no reveal, no counting, no autoplay, no parallax (static, finished state).
*/
(() => {
  'use strict';

  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const hasIO = 'IntersectionObserver' in window;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- Auto counters for plain numbers on existing stat blocks ("6 şehir", "22") ---------- */
  $$('.stat-num').forEach(el => {
    if (el.children.length || el.closest('[data-cg-skip]')) return;
    const m = el.textContent.trim().match(/^([1-9]\d{0,4})(\+)?(\s+[^\d]*)?$/);
    if (!m || +m[1] < 3) return;
    const num = document.createElement('span');
    num.setAttribute('data-cg-count', m[1]);
    if (m[2]) num.setAttribute('data-suffix', '+');
    num.textContent = m[1] + (m[2] || '');
    el.textContent = '';
    el.appendChild(num);
    if (m[3]) el.appendChild(document.createTextNode(m[3]));
  });

  /* ---------- Reveal targets ---------- */
  const GROUP = /(^|\s)(grid|how-grid|dest-grid|proof-grid|cg-counters|cg-lower|poll-list|next-steps|cg-proof-head|cg-strip-stats)(\s|$)/;
  const isGroup = el => /^(UL|OL)$/.test(el.tagName) || GROUP.test(el.className || '');
  const revealTargets = [];
  const mark = (el, i, kind) => {
    if (!el || el.dataset.cgRv) return;
    el.dataset.cgRv = '1';
    el.classList.add('cg-rv');
    if (kind) el.classList.add(kind);
    el.style.setProperty('--cg-d', Math.min(i, 4) * 90 + 'ms');
    revealTargets.push(el);
  };

  if (!reduced) {
    $$('main > section').forEach(sec => {
      if (sec.getAttribute('aria-labelledby') === 'hero-title') return;
      const wrap = $(':scope > .mx-auto', sec) || sec;
      Array.from(wrap.children).forEach((blk, i) => {
        if (blk.tagName === 'STYLE' || blk.tagName === 'SCRIPT') return;
        if (isGroup(blk) && blk.children.length > 1 && !blk.matches('.cg-track, .cg-car-track')) {
          Array.from(blk.children).forEach((c, j) => mark(c, j));
        } else {
          mark(blk, i);
        }
      });
    });
    // Chat messages appear one by one while you read (process thread)
    $$('.thread .msg').forEach(m => mark(m, 0, 'cg-rv-msg'));
    $$('.thread .sep').forEach(m => mark(m, 0));
  }

  /* ---------- Counters ---------- */
  const fmt = (v, dec) => v.toLocaleString('tr-TR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  const counters = $$('[data-cg-count]').map(el => {
    const dec = +(el.dataset.decimals || 0);
    const to = parseFloat(el.dataset.cgCount);
    const pre = el.dataset.prefix || '';
    const suf = el.dataset.suffix || '';
    const finalText = pre + fmt(to, dec) + suf;
    el.textContent = finalText;
    el.style.display = 'inline-block';
    el.style.minWidth = finalText.length + 'ch';
    return { el, to, dec, pre, suf, finalText, done: false };
  });
  const runCounter = c => {
    if (c.done) return;
    c.done = true;
    if (reduced) return;
    const dur = c.to > 1000 ? 1700 : 1300;
    const t0 = performance.now();
    const tick = now => {
      const p = clamp((now - t0) / dur, 0, 1);
      const e = 1 - Math.pow(1 - p, 3);
      c.el.textContent = c.pre + fmt(c.to * e, c.dec) + c.suf;
      if (p < 1) requestAnimationFrame(tick); else c.el.textContent = c.finalText;
    };
    c.el.textContent = c.pre + fmt(0, c.dec) + c.suf;
    requestAnimationFrame(tick);
  };
  const counterByEl = new Map(counters.map(c => [c.el, c]));

  /* ---------- One observer for reveal, watch and counters ---------- */
  const watchEls = $$('[data-cg-watch]');
  const finish = el => {
    if (!el.classList.contains('cg-rv')) return;
    let gone = false;
    const clean = () => { if (gone) return; gone = true; el.classList.remove('cg-rv', 'cg-rv-msg'); el.style.removeProperty('--cg-d'); };
    el.addEventListener('transitionend', e => { if (e.target === el && e.propertyName === 'opacity') clean(); });
    setTimeout(clean, 1800);
  };
  const reveal = el => { el.classList.add('is-in'); finish(el); };
  if (hasIO) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        reveal(en.target);
        $$('[data-cg-count]', en.target).forEach(el => { const c = counterByEl.get(el); if (c) runCounter(c); });
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });
    revealTargets.concat(watchEls).forEach(el => io.observe(el));
    const cio = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        cio.unobserve(en.target);
        const c = counterByEl.get(en.target);
        if (c) runCounter(c);
      });
    }, { threshold: 0.4 });
    counters.forEach(c => cio.observe(c.el));
  } else {
    revealTargets.concat(watchEls).forEach(el => { el.classList.add('is-in'); el.classList.remove('cg-rv'); });
  }

  /* ---------- Ticker: seamless loop, pause button, pause when off screen ---------- */
  const ticker = $('.cg-ticker');
  const marquee = $('[data-cg-marquee]');
  if (ticker && marquee && !reduced) {
    const track = $('.cg-track', marquee);
    const items = Array.from(track.children);
    items.forEach(li => { const c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); track.appendChild(c); });
    const setSpeed = () => { track.style.setProperty('--cg-dur', Math.max(24, Math.round(track.scrollWidth / 2 / 55)) + 's'); };
    setSpeed();
    window.addEventListener('resize', setSpeed, { passive: true });
    const btn = $('[data-cg-pause]', ticker);
    if (btn) btn.addEventListener('click', () => {
      const on = btn.getAttribute('aria-pressed') !== 'true';
      btn.setAttribute('aria-pressed', String(on));
      btn.setAttribute('aria-label', on ? 'Akışı sürdür' : 'Akışı durdur');
      ticker.classList.toggle('is-paused', on);
    });
    if (hasIO) new IntersectionObserver(es => es.forEach(e => ticker.classList.toggle('is-off', !e.isIntersecting))).observe(ticker);
  }

  /* ---------- Reviews carousel ---------- */
  $$('[data-cg-car]').forEach(car => {
    const track = $('.cg-car-track', car);
    const cards = $$('.cg-rev', track);
    const dots = $$('[data-cg-dot]', car);
    const prev = $('[data-cg-prev]', car), next = $('[data-cg-next]', car), pauseBtn = $('[data-cg-pause]', car);
    if (!track || !cards.length) return;
    let idx = 0, userPaused = false, hover = false, offscreen = true, timer = null, raf = 0;
    const left = c => c.offsetLeft - track.offsetLeft - parseFloat(getComputedStyle(track).paddingLeft || 0);
    const setDots = i => dots.forEach((d, k) => d.setAttribute('aria-current', String(k === i)));
    const go = (i, smooth = true) => {
      idx = (i + cards.length) % cards.length;
      track.scrollTo({ left: left(cards[idx]), behavior: smooth && !reduced ? 'smooth' : 'auto' });
      setDots(idx);
    };
    const nearest = () => {
      const x = track.scrollLeft;
      let best = 0, d = Infinity;
      cards.forEach((c, k) => { const dd = Math.abs(left(c) - x); if (dd < d) { d = dd; best = k; } });
      return best;
    };
    track.addEventListener('scroll', () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => { idx = nearest(); setDots(idx); });
    }, { passive: true });
    if (prev) prev.addEventListener('click', () => { go(nearest() - 1); restart(); });
    if (next) next.addEventListener('click', () => { go(nearest() + 1); restart(); });
    dots.forEach((d, k) => d.addEventListener('click', () => { go(k); restart(); }));
    track.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(nearest() + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(nearest() - 1); }
    });
    const canRun = () => !reduced && !userPaused && !hover && !offscreen && !document.hidden;
    function restart() { clearInterval(timer); timer = null; if (canRun()) timer = setInterval(() => go(nearest() + 1), 5500); }
    ['mouseenter', 'focusin', 'touchstart', 'pointerdown'].forEach(ev => car.addEventListener(ev, () => { hover = true; restart(); }, { passive: true }));
    ['mouseleave', 'focusout'].forEach(ev => car.addEventListener(ev, () => { hover = false; restart(); }));
    car.addEventListener('touchend', () => { setTimeout(() => { hover = false; restart(); }, 4000); }, { passive: true });
    document.addEventListener('visibilitychange', restart);
    if (pauseBtn) pauseBtn.addEventListener('click', () => {
      userPaused = pauseBtn.getAttribute('aria-pressed') !== 'true';
      pauseBtn.setAttribute('aria-pressed', String(userPaused));
      pauseBtn.setAttribute('aria-label', userPaused ? 'Otomatik geçişi sürdür' : 'Otomatik geçişi durdur');
      restart();
    });
    setDots(0);
    if (hasIO) new IntersectionObserver(es => es.forEach(e => { offscreen = !e.isIntersecting; restart(); }), { threshold: 0.25 }).observe(car);
  });

  /* ---------- Hero parallax (desktop only, gentle) ---------- */
  const player = $('#hero-player');
  const mqDesk = window.matchMedia('(min-width: 1024px)');
  if (player && player.parentElement && !reduced) {
    const wrap = player.parentElement;
    wrap.classList.add('cg-hero-par');
    let ticking = false;
    const apply = () => {
      ticking = false;
      const y = mqDesk.matches ? clamp(window.scrollY * 0.07, 0, 38) : 0;
      wrap.style.transform = y ? 'translate3d(0,' + y.toFixed(1) + 'px,0)' : '';
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(apply); } }, { passive: true });
    window.addEventListener('resize', apply, { passive: true });
    apply();
  }

  /* ---------- Button ripple ---------- */
  if (!reduced) {
    document.addEventListener('pointerdown', e => {
      const b = e.target.closest && e.target.closest('.btn, .mbar-cta, .mbar-item');
      if (!b || b.disabled) return;
      if (getComputedStyle(b).position === 'static') b.style.position = 'relative';
      b.style.overflow = 'hidden';
      const r = b.getBoundingClientRect();
      const s = document.createElement('span');
      s.className = 'cg-rip cg-ripple-run';
      s.style.left = (e.clientX - r.left) + 'px';
      s.style.top = (e.clientY - r.top) + 'px';
      b.appendChild(s);
      s.addEventListener('animationend', () => s.remove(), { once: true });
      setTimeout(() => s.remove(), 900);
    }, { passive: true });
  }
})();
