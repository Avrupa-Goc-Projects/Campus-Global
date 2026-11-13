/* Campus Global, direction C. Derived from the homepage script (same behaviour); guarded for inner pages. */
(() => {
  'use strict';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const icons = () => { if (window.lucide) window.lucide.createIcons(); };
  const CUBE = 'https://campusglobal.com.tr/Campus%20Global%20Logo%20Tek.png';

  /*
    Story data. Photos are Unsplash samples and always carry an "örnek" label.
    Every piece of story content is a [veri: ...] slot until real, consented stories arrive.
  */
  const STORIES = (window.CG_STORIES && window.CG_STORIES.length) ? window.CG_STORIES : [
    { sub: 'Almanya, lisans', place: 'Almanya', flag: 'de', formProgram: 'universite', formCountry: 'Almanya', slides: [
      { img: 'https://images.unsplash.com/photo-1560969184-10fe8719e047?auto=format&fit=crop&w=720&h=1280&q=80', alt: 'Örnek görsel: Berlin’de Brandenburg Kapısı’na doğru yürüyen genç bir kadın', kicker: 'Başlarken', title: 'İlk endişesi neydi?', ph: '[veri: öğrencinin ilk endişesi]' },
      { img: 'https://images.unsplash.com/photo-1657804121031-d309818fd20c?auto=format&fit=crop&w=720&h=1280&q=80', alt: 'Örnek görsel: Berlin’de televizyon kulesine uzanan bir caddede yürüyen biri', kicker: 'Süreçte', title: 'Neyi birlikte çözdük?', ph: '[veri: Studienkolleg ya da doğrudan giriş, blokaj hesabı, vize]' },
      { img: 'https://images.unsplash.com/photo-1642764984351-0bc68da72f5a?auto=format&fit=crop&w=720&h=1280&q=80', alt: 'Örnek görsel: Akşamüstü Brandenburg Kapısı önünde toplanan insanlar', kicker: 'Şimdi', title: 'Bugün ne diyor?', ph: '[veri: öğrenci yorumu]', end: true }
    ] },
    { sub: 'Malta, dil okulu', place: 'Malta', flag: 'mt', formProgram: 'dil', formCountry: 'Malta', slides: [
      { img: 'https://images.unsplash.com/photo-1736531966731-13a77c33b61b?auto=format&fit=crop&w=720&h=1280&q=80', alt: 'Örnek görsel: Malta’da limana bakan bir terasta oturan genç bir kadın', kicker: 'Başlarken', title: 'İlk endişesi neydi?', ph: '[veri: öğrencinin ilk endişesi]' },
      { img: 'https://images.unsplash.com/photo-1736531966511-181b82f3c238?auto=format&fit=crop&w=720&h=1280&q=80', alt: 'Örnek görsel: Deniz kenarındaki masalarda oturan insanlar, karşıda Valletta', kicker: 'Süreçte', title: 'Neyi birlikte çözdük?', ph: '[veri: okul, konaklama ve vize adımları]' },
      { img: 'https://images.unsplash.com/photo-1603287208750-496eec1bd190?auto=format&fit=crop&w=720&h=1280&q=80', alt: 'Örnek görsel: Denize inen bir patika', kicker: 'Şimdi', title: 'Bugün ne diyor?', ph: '[veri: öğrenci yorumu]', end: true }
    ] },
    { sub: 'İngiltere, yüksek lisans', place: 'İngiltere', flag: 'gb', formProgram: 'yukseklisans', formCountry: 'İngiltere', slides: [
      { img: 'https://images.unsplash.com/photo-1686002359940-6a51b0d64f68?auto=format&fit=crop&w=720&h=1280&q=80', alt: 'Örnek görsel: Londra’da Millennium Köprüsü’nde sırt çantalı bir öğrenci', kicker: 'Başlarken', title: 'İlk endişesi neydi?', ph: '[veri: öğrencinin ilk endişesi]' },
      { img: 'https://images.unsplash.com/photo-1784359065403-93da31c36115?auto=format&fit=crop&w=720&h=1280&q=80', alt: 'Örnek görsel: Kalabalık bir kütüphane okuma salonunda çalışan öğrenciler', kicker: 'Süreçte', title: 'Neyi birlikte çözdük?', ph: '[veri: IELTS hedefi, başvuru ve essay turları]' },
      { img: 'https://images.unsplash.com/photo-1470215645605-f2afbb72eedb?auto=format&fit=crop&w=720&h=1280&q=80', alt: 'Örnek görsel: Londra’da kırmızı çift katlı otobüs ve Big Ben', kicker: 'Şimdi', title: 'Bugün ne diyor?', ph: '[veri: öğrenci yorumu]', end: true }
    ] },
    { sub: 'Yaz okulu', place: 'Yaz okulu', flag: '', formProgram: 'yazokulu', formCountry: '', slides: [
      { img: 'https://images.unsplash.com/photo-1563902242731-bcde8ffa1d36?auto=format&fit=crop&w=720&h=1280&q=80', alt: 'Örnek görsel: Yan yana oturup gülümseyen bir grup genç', kicker: 'Başlarken', title: 'İlk endişesi neydi?', ph: '[veri: öğrencinin ilk endişesi]' },
      { img: 'https://images.unsplash.com/photo-1571260899304-425eee4c7efc?auto=format&fit=crop&w=720&h=1280&q=80', alt: 'Örnek görsel: Sınıfta kitaplarını taşıyan gülümseyen bir öğrenci', kicker: 'Süreçte', title: 'Neyi birlikte çözdük?', ph: '[veri: okul, konaklama ve günlük program]' },
      { img: 'https://images.unsplash.com/photo-1758272960336-e304478e50de?auto=format&fit=crop&w=720&h=1280&q=80', alt: 'Örnek görsel: Kamp ateşi başında gitar çalıp gülen gençler', kicker: 'Şimdi', title: 'Bugün ne diyor?', ph: '[veri: öğrenci yorumu]', end: true }
    ] },
    { sub: 'Hollanda, lisans', place: 'Hollanda', flag: 'nl', formProgram: 'universite', formCountry: 'Hollanda', slides: [
      { img: 'https://images.unsplash.com/photo-1541687664971-639c2f8b63f3?auto=format&fit=crop&w=720&h=1280&q=80', alt: 'Örnek görsel: Kanal kenarındaki evlerin önünde bisiklet süren iki genç', kicker: 'Başlarken', title: 'İlk endişesi neydi?', ph: '[veri: öğrencinin ilk endişesi]' },
      { img: 'https://images.unsplash.com/photo-1584003564911-a7a321c84e1c?auto=format&fit=crop&w=720&h=1280&q=80', alt: 'Örnek görsel: Amsterdam’da kanal üzerindeki köprüye park edilmiş bisikletler', kicker: 'Süreçte', title: 'Neyi birlikte çözdük?', ph: '[veri: Studielink başvurusu, research ya da UAS seçimi]' },
      { img: 'https://images.unsplash.com/photo-1588777930357-fb171e43f7ae?auto=format&fit=crop&w=720&h=1280&q=80', alt: 'Örnek görsel: Şehirde bisikletle giden insanlar', kicker: 'Şimdi', title: 'Bugün ne diyor?', ph: '[veri: öğrenci yorumu]', end: true }
    ] },
    { sub: 'İrlanda, dil okulu', place: 'İrlanda', flag: 'ie', formProgram: 'dil', formCountry: 'İrlanda', slides: [
      { img: 'https://images.unsplash.com/photo-1788108621597-1b88834d2adb?auto=format&fit=crop&w=720&h=1280&q=80', alt: 'Örnek görsel: Gün batımında Dublin’de Ha’penny Köprüsü ve Liffey Nehri', kicker: 'Başlarken', title: 'İlk endişesi neydi?', ph: '[veri: öğrencinin ilk endişesi]' },
      { img: 'https://images.unsplash.com/photo-1779551252876-28ec710ed5b9?auto=format&fit=crop&w=720&h=1280&q=80', alt: 'Örnek görsel: Renkli bayraklarla süslü, kafeleri olan tarihi bir sokak', kicker: 'Süreçte', title: 'Neyi birlikte çözdük?', ph: '[veri: dil okulu, konaklama ve vize adımları]' },
      { img: 'https://images.unsplash.com/photo-1776109205667-087e5e19bae2?auto=format&fit=crop&w=720&h=1280&q=80', alt: 'Örnek görsel: Sütunlu tarihi bir bina ve önündeki çimenlik', kicker: 'Şimdi', title: 'Bugün ne diyor?', ph: '[veri: öğrenci yorumu]', end: true }
    ] },
    { sub: 'Amerika, Work & Travel', place: 'Amerika', flag: 'us', formProgram: 'workandtravel', formCountry: 'Amerika', slides: [
      { img: 'https://images.unsplash.com/photo-1522199873717-bc67b1a5e32b?auto=format&fit=crop&w=720&h=1280&q=80', alt: 'Örnek görsel: Havalimanında uçuş tablosuna bakan sırt çantalı bir genç', kicker: 'Başlarken', title: 'İlk endişesi neydi?', ph: '[veri: öğrencinin ilk endişesi]' },
      { img: 'https://images.unsplash.com/photo-1790337430830-2b53a4697f72?auto=format&fit=crop&w=720&h=1280&q=80', alt: 'Örnek görsel: Arkada New York silüeti, iskelede duran gençler', kicker: 'Süreçte', title: 'Neyi birlikte çözdük?', ph: '[veri: iş yeri, vize ve uçuş adımları]' },
      { img: 'https://images.unsplash.com/photo-1528916451049-e5d097b61db2?auto=format&fit=crop&w=720&h=1280&q=80', alt: 'Örnek görsel: New York’ta Empire State binasına bakıp kollarını açan iki genç kadın', kicker: 'Şimdi', title: 'Bugün ne diyor?', ph: '[veri: öğrenci yorumu]', end: true }
    ] },
    { sub: 'Veli gözüyle', place: 'Veli gözüyle', flag: '', formProgram: '', formCountry: '', parent: true, slides: [
      { img: 'https://images.unsplash.com/photo-1534818113099-dbe2b2e800ae?auto=format&fit=crop&w=720&h=1280&q=80', alt: 'Örnek görsel: Sarılan, gülümseyen bir kadın ve çocuk', kicker: 'Başlarken', title: 'İlk sorusu neydi?', ph: '[veri: velinin ilk sorusu]' },
      { img: 'https://images.unsplash.com/photo-1687992176093-6417a93fa3d0?auto=format&fit=crop&w=720&h=1280&q=80', alt: 'Örnek görsel: Havalimanında yan yana yürüyen iki kişi', kicker: 'Süreçte', title: 'Neyi bilmek istedi?', ph: '[veri: velinin süreçte sorduğu konular]' },
      { img: 'https://images.unsplash.com/photo-1534818113099-dbe2b2e800ae?auto=format&fit=crop&w=720&h=1280&q=80', alt: 'Örnek görsel: Sarılan, gülümseyen bir kadın ve çocuk', kicker: 'Şimdi', title: 'Bugün ne diyor?', ph: '[veri: veli yorumu]', end: true }
    ] }
  ];

  const PROGRAM_NAMES = {
    dil: 'Dil okulu', universite: 'Üniversite (lisans)', yukseklisans: 'Yüksek lisans', lise: 'Yurtdışında lise',
    yazokulu: 'Yaz okulu', workandtravel: 'Work & Travel', workandstudy: 'Work & Study', diploma: 'Diploma & sertifika',
    teach: 'Teach in USA', sinav: 'Sınav hazırlığı', kararsiz: 'Henüz karar vermedim'
  };
  const state = { program: '', country: '', who: 'student' };

  /* ---------- Small helpers ---------- */
  const askTarget = () => ($('#soru') ? ['#soru', '#q-name'] : ['#ucretsiz-danismanlik', '#f-name']);
  const parentIdx = () => Math.max(0, STORIES.findIndex(s => s.parent));
  const html = document.documentElement;
  let layers = 0;
  function lockScroll(on) { layers = Math.max(0, layers + (on ? 1 : -1)); html.classList.toggle('is-locked', layers > 0); }
  function focusables(root) {
    return $$('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])', root)
      .filter(el => el.getClientRects().length > 0);
  }
  function trapTab(root, e) {
    const f = focusables(root); if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  function goTo(sel, focusSel) {
    const el = $(sel); if (!el) return;
    el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    if (focusSel) setTimeout(() => { const f = $(focusSel); if (f) f.focus({ preventScroll: true }); }, reduced ? 0 : 500);
  }

  /* ---------- Ribbon ---------- */
  const ribbonClose = $('#ribbon-close');
  if (ribbonClose) ribbonClose.addEventListener('click', () => { const r = $('#ribbon'); if (r) r.remove(); });

  /* ---------- Menu (mobile, tablet) ---------- */
  const menuBtn = $('#menu-btn'), mnav = $('#mnav');
  function setMenu(open) {
    if (!mnav || !menuBtn || mnav.hidden === !open) return;
    mnav.hidden = !open; menuBtn.setAttribute('aria-expanded', String(open)); lockScroll(open);
    if (open) $('#mnav-close').focus();
  }
  if (menuBtn) menuBtn.addEventListener('click', () => setMenu(true));
  if (mnav) {
    const mclose = $('#mnav-close');
    if (mclose) mclose.addEventListener('click', () => { setMenu(false); if (menuBtn) menuBtn.focus(); });
    mnav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
    mnav.addEventListener('keydown', e => {
      if (e.key === 'Escape') { setMenu(false); if (menuBtn) menuBtn.focus(); }
      if (e.key === 'Tab') trapTab(mnav, e);
    });
  }
  document.addEventListener('click', e => {
    $$('details.nav-more[open]').forEach(d => { if (!d.contains(e.target) || e.target.closest('.nav-menu a')) d.open = false; });
  });

  /* ---------- Shared prefill: lane and country flow into both forms ---------- */
  function setProgram(p) {
    state.program = p || '';
    $$('.poll-opt[data-program]').forEach(b => {
      const on = b.dataset.program === state.program;
      b.setAttribute('aria-pressed', String(on));
      const d = document.getElementById(b.getAttribute('aria-controls'));
      if (d) d.hidden = !on;
    });
    const t = $('#q-program-text'), ch = $('#q-program-change');
    if (t) t.textContent = state.program ? 'Seçtiğin yol: ' + (PROGRAM_NAMES[state.program] || state.program) : 'Henüz bir yol seçmedin, sorun değil.';
    if (ch) ch.hidden = !state.program;
    const sel = $('#f-program');
    if (sel && state.program && sel.querySelector('option[value="' + state.program + '"]')) sel.value = state.program;
  }
  function setCountry(c) {
    state.country = c || '';
    const sel = $('#f-country');
    if (sel && c && Array.from(sel.options).some(o => o.value === c)) sel.value = c;
  }
  function setWho(w) {
    state.who = w === 'parent' ? 'parent' : 'student';
    $$('#lead-form [data-who]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.who === state.who)));
    $$('[data-l-student]').forEach(el => { el.textContent = state.who === 'parent' ? el.dataset.lParent : el.dataset.lStudent; });
  }

  $$('.poll-opt[data-program]').forEach(b => b.addEventListener('click', () => setProgram(b.dataset.program)));
  $$('a[data-program]').forEach(a => a.addEventListener('click', () => setProgram(a.dataset.program)));
  $$('[data-ask]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); goTo(...askTarget()); }));
  $$('#lead-form [data-who]').forEach(b => b.addEventListener('click', () => setWho(b.dataset.who)));
  $$('a[data-who]').forEach(a => a.addEventListener('click', () => setWho(a.dataset.who)));

  /* ---------- Story player (used inline in the hero and in the full-screen viewer) ---------- */
  function playerMarkup(closable) {
    return '' +
      '<img class="player-img" alt="" decoding="async">' +
      '<div class="player-shade" aria-hidden="true"></div>' +
      '<div class="player-top">' +
        '<div class="bars" aria-hidden="true"></div>' +
        '<div class="player-head">' +
          '<span class="player-avatar"><img src="' + CUBE + '" alt="" width="24" height="24"></span>' +
          '<span class="player-meta"><span class="player-name">Campus Global</span><span class="player-sub"></span></span>' +
          '<span class="chip-sample">örnek</span>' +
          '<span class="player-actions">' +
            '<button type="button" class="pbtn" data-act="pause" aria-label="Duraklat"><i data-lucide="pause" class="ico-pause"></i><i data-lucide="play" class="ico-play"></i></button>' +
            (closable
              ? '<button type="button" class="pbtn" data-act="close" aria-label="Hikâyeyi kapat"><i data-lucide="x"></i></button>'
              : '<button type="button" class="pbtn" data-act="expand" aria-label="Tam ekran izle"><i data-lucide="maximize-2"></i></button>') +
          '</span>' +
        '</div>' +
      '</div>' +
      '<button type="button" class="tap tap-prev" data-act="prev" aria-label="Önceki"></button>' +
      '<button type="button" class="tap tap-next" data-act="next" aria-label="Sonraki"></button>' +
      '<div class="player-stickers">' +
        '<span class="sticker-loc"><span class="fi fis flag-sm" aria-hidden="true"></span><span class="loc-text"></span></span>' +
        '<span class="sticker-mention ph"></span>' +
      '</div>' +
      '<div class="player-body">' +
        '<span class="story-kicker"></span>' +
        '<p class="story-title"><span></span></p>' +
        '<p class="story-ph ph"></p>' +
        '<a class="btn btn-primary story-cta" href="#ucretsiz-danismanlik" data-act="cta">Ücretsiz danışmanlık al</a>' +
        '<button type="button" class="reply-bar" data-act="reply"><span>Bu yolu danışmana sor</span><i data-lucide="send"></i></button>' +
      '</div>' +
      '<div class="player-end" hidden>' +
        '<p class="story-title"><span>Hepsini izledin. Sıra sende.</span></p>' +
        '<a class="btn btn-primary btn-lg" href="#ucretsiz-danismanlik" data-act="cta">Ücretsiz danışmanlık al</a>' +
        '<button type="button" class="btn btn-light" data-act="restart">Baştan izle</button>' +
      '</div>' +
      '<p class="sr-only" aria-live="polite" data-live></p>';
  }

  class StoryPlayer {
    constructor(el, opts) {
      this.el = el; this.opts = opts || {};
      this.s = 0; this.i = 0; this.pauses = new Set(); this.ended = false;
      el.classList.add('player');
      if (reduced) el.classList.add('is-static');
      el.innerHTML = playerMarkup(!!this.opts.closable);
      this.img = $('.player-img', el); this.bars = $('.bars', el); this.sub = $('.player-sub', el);
      this.loc = $('.sticker-loc', el); this.flag = $('.sticker-loc .fi', el); this.locText = $('.loc-text', el);
      this.mention = $('.sticker-mention', el); this.kicker = $('.story-kicker', el);
      this.title = $('.player-body .story-title > span', el); this.ph = $('.story-ph', el);
      this.cta = $('.story-cta', el); this.reply = $('.reply-bar', el);
      this.endCard = $('.player-end', el); this.live = $('[data-live]', el);
      this.img.addEventListener('load', () => this.img.classList.add('is-loaded'));
      el.addEventListener('click', e => this.onClick(e));
      $$('.tap', el).forEach(z => this.bindHold(z));
    }
    get story() { return STORIES[this.s]; }
    open(s, i) { this.s = s; this.i = i || 0; this.setEnded(false); this.render(); }
    setEnded(on) { this.ended = on; this.endCard.hidden = !on; if (on) this.pause('end'); else this.resume('end'); }
    render() {
      const st = this.story, sl = st.slides[this.i], first = this.i === 0;
      this.bars.innerHTML = st.slides.map((_, k) => '<span class="bar' + (k < this.i ? ' is-done' : '') + '"><i></i></span>').join('');
      if (this.img.getAttribute('src') !== sl.img) { this.img.classList.remove('is-loaded'); this.img.src = sl.img; }
      if (this.img.complete && this.img.naturalWidth) this.img.classList.add('is-loaded');
      this.img.alt = sl.alt;
      this.sub.textContent = st.sub;
      this.loc.hidden = !(first && st.flag);
      if (st.flag) { this.flag.className = 'fi fis flag-sm fi-' + st.flag; this.locText.textContent = st.place; }
      this.mention.hidden = !first;
      this.mention.textContent = st.parent ? '[veri: veli adı, şehri]' : '[veri: öğrenci adı, yaşı, şehri]';
      this.kicker.textContent = sl.kicker; this.title.textContent = sl.title; this.ph.textContent = sl.ph;
      this.cta.hidden = !sl.end; this.reply.hidden = !!sl.end;
      const nextSlide = st.slides[this.i + 1] || (STORIES[this.s + 1] && STORIES[this.s + 1].slides[0]);
      if (nextSlide) { const pre = new Image(); pre.src = nextSlide.img; }
      const bar = this.bars.children[this.i];
      bar.classList.add('is-active');
      if (!reduced) bar.firstElementChild.addEventListener('animationend', () => this.next(), { once: true });
      this.sync();
      if (this.opts.onStory) this.opts.onStory(this.s, this.i);
      if (this.opts.announce) this.live.textContent = st.sub + ', ' + (this.i + 1) + ' / ' + st.slides.length;
    }
    next() {
      if (this.ended) return;
      if (this.i < this.story.slides.length - 1) { this.i++; this.render(); return; }
      if (this.s < STORIES.length - 1) { this.s++; this.i = 0; this.render(); return; }
      if (this.opts.loop) { this.s = 0; this.i = 0; this.render(); return; }
      this.setEnded(true);
    }
    prev() {
      if (this.ended) { this.setEnded(false); this.render(); return; }
      if (this.i > 0) this.i--;
      else if (this.s > 0) { this.s--; this.i = STORIES[this.s].slides.length - 1; }
      this.render();
    }
    nextStory() {
      if (this.ended) return;
      if (this.s < STORIES.length - 1) { this.s++; this.i = 0; this.render(); }
      else if (this.opts.loop) { this.s = 0; this.i = 0; this.render(); }
      else this.setEnded(true);
    }
    prevStory() { this.setEnded(false); this.s = Math.max(0, this.s - 1); this.i = 0; this.render(); }
    pause(r) { this.pauses.add(r); this.sync(); }
    resume(r) { this.pauses.delete(r); this.sync(); }
    toggleUser() { if (this.pauses.has('user')) this.resume('user'); else this.pause('user'); }
    sync() {
      this.el.classList.toggle('is-paused', this.pauses.size > 0);
      this.el.classList.toggle('is-user-paused', this.pauses.has('user'));
      const b = $('[data-act="pause"]', this.el);
      if (b) b.setAttribute('aria-label', this.pauses.has('user') ? 'Devam et' : 'Duraklat');
    }
    bindHold(zone) {
      // Press and hold pauses (Instagram gesture); a short tap navigates.
      let timer = null, held = false;
      zone.addEventListener('pointerdown', () => { held = false; clearTimeout(timer); timer = setTimeout(() => { held = true; this.pause('hold'); }, 230); });
      const release = () => { clearTimeout(timer); if (held) this.resume('hold'); };
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => zone.addEventListener(t, release));
      zone.addEventListener('click', e => { if (held) { held = false; e.preventDefault(); e.stopPropagation(); } });
    }
    onClick(e) {
      const t = e.target.closest('[data-act]');
      if (!t || !this.el.contains(t)) return;
      const act = t.dataset.act;
      if (act === 'next') this.next();
      else if (act === 'prev') this.prev();
      else if (act === 'pause') this.toggleUser();
      else if (act === 'close') { if (this.opts.onClose) this.opts.onClose(); }
      else if (act === 'expand') { if (this.opts.onExpand) this.opts.onExpand(this.s, this.i); }
      else if (act === 'restart') this.open(0, 0);
      else if (act === 'cta' || act === 'reply') { e.preventDefault(); if (this.opts.onAction) this.opts.onAction(act, this.story); }
    }
  }

  /* ---------- Rings: seen and playing states ---------- */
  const ringBtns = $$('.story-btn[data-story]');
  const markPlaying = s => ringBtns.forEach(b => b.classList.toggle('is-playing', Number(b.dataset.story) === s));
  const markSeen = s => ringBtns.forEach(b => { if (Number(b.dataset.story) === s) b.classList.add('is-seen'); });

  function storyAction(act, st, fromViewer) {
    if (st.formProgram) setProgram(st.formProgram);
    if (st.formCountry) setCountry(st.formCountry);
    if (st.parent) setWho('parent');
    if (fromViewer) closeViewer(true);
    if (act === 'cta') goTo('#ucretsiz-danismanlik', '#f-name'); else goTo(...askTarget());
  }

  /* ---------- Full-screen viewer ---------- */
  const viewer = $('#viewer');
  let viewerPlayer = null, lastTrigger = null;
  function ensureViewer() {
    if (viewerPlayer) return viewerPlayer;
    viewerPlayer = new StoryPlayer($('#viewer-player'), {
      closable: true, announce: true,
      onClose: () => closeViewer(),
      onStory: s => markSeen(s),
      onAction: (act, st) => storyAction(act, st, true)
    });
    icons();
    return viewerPlayer;
  }
  function openViewer(s, i, trigger) {
    const p = ensureViewer();
    lastTrigger = trigger || document.activeElement;
    viewer.hidden = false; lockScroll(true);
    if (hero) hero.pause('viewer');
    p.pauses.clear(); p.open(s, i || 0);
    setTimeout(() => { const c = $('[data-act="close"]', viewer); if (c) c.focus(); }, 30);
  }
  function closeViewer(skipFocus) {
    if (!viewer || viewer.hidden) return;
    if (viewerPlayer) viewerPlayer.pause('closed');
    viewer.hidden = true; lockScroll(false);
    if (hero) hero.resume('viewer');
    if (!skipFocus && lastTrigger && lastTrigger.focus) lastTrigger.focus({ preventScroll: true });
  }
  const vPrev = $('#viewer-prev'), vNext = $('#viewer-next');
  if (vPrev) vPrev.addEventListener('click', () => viewerPlayer && viewerPlayer.prevStory());
  if (vNext) vNext.addEventListener('click', () => viewerPlayer && viewerPlayer.nextStory());
  if (viewer) viewer.addEventListener('click', e => { if (e.target === viewer) closeViewer(); });
  document.addEventListener('keydown', e => {
    if (!viewer || viewer.hidden || !viewerPlayer) return;
    if (e.key === 'Escape') { e.preventDefault(); closeViewer(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); viewerPlayer.next(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); viewerPlayer.prev(); }
    else if (e.key === ' ' && !e.target.closest('button, a, input, select, textarea')) { e.preventDefault(); viewerPlayer.toggleUser(); }
    else if (e.key === 'Tab') trapTab(viewer, e);
  });
  $$('[data-story]').forEach(b => b.addEventListener('click', () => openViewer(Number(b.dataset.story), 0, b)));
  $$('[data-open-stories]').forEach(b => b.addEventListener('click', () => openViewer(state.who === 'parent' ? parentIdx() : 0, 0, b)));
  const ringAdd = $('#ring-add');
  if (ringAdd) ringAdd.addEventListener('click', e => { e.preventDefault(); goTo(...askTarget()); });

  /* ---------- Hero inline player (desktop only, so phones never download it) ---------- */
  let hero = null;
  const mqDesk = window.matchMedia('(min-width: 1024px)');
  function initHero() {
    if (hero || !mqDesk.matches) return;
    const el = $('#hero-player'); if (!el) return;
    hero = new StoryPlayer(el, {
      loop: true,
      onStory: s => markPlaying(s),
      onExpand: (s, i) => openViewer(s, i, el),
      onAction: (act, st) => storyAction(act, st, false)
    });
    icons();
    hero.pause('offscreen');
    hero.open(0, 0);
    el.addEventListener('mouseenter', () => hero.pause('hover'));
    el.addEventListener('mouseleave', () => hero.resume('hover'));
    el.addEventListener('focusin', () => hero.pause('focus'));
    el.addEventListener('focusout', e => { if (!el.contains(e.relatedTarget)) hero.resume('focus'); });
    new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) hero.resume('offscreen'); else hero.pause('offscreen'); });
    }, { threshold: 0.35 }).observe(el);
  }
  if (mqDesk.addEventListener) mqDesk.addEventListener('change', initHero);
  document.addEventListener('visibilitychange', () => {
    [hero, viewerPlayer].forEach(p => { if (p) { if (document.hidden) p.pause('hidden'); else p.resume('hidden'); } });
  });

  /* ---------- Rail arrows (desktop pointer) ---------- */
  const rail = $('#rail'), railPrev = $('#rail-prev'), railNext = $('#rail-next');
  function railArrows() {
    if (!rail) return;
    const max = rail.scrollWidth - rail.clientWidth - 4;
    railPrev.hidden = rail.scrollLeft <= 4;
    railNext.hidden = rail.scrollLeft >= max;
  }
  if (rail) {
    rail.addEventListener('scroll', railArrows, { passive: true });
    window.addEventListener('resize', railArrows);
    railNext.addEventListener('click', () => rail.scrollBy({ left: 280, behavior: reduced ? 'auto' : 'smooth' }));
    railPrev.addEventListener('click', () => rail.scrollBy({ left: -280, behavior: reduced ? 'auto' : 'smooth' }));
  }

  /* ---------- Process tabs: student (sen) and parent (siz) ---------- */
  const tabs = $$('[role="tab"]');
  function setTab(which) {
    tabs.forEach(t => {
      const on = t.dataset.tab === which;
      t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute('aria-controls'));
      if (panel) panel.hidden = !on;
    });
    $$('[data-for]').forEach(el => { el.hidden = el.dataset.for !== which; });
  }
  tabs.forEach((t, idx) => {
    t.addEventListener('click', () => setTab(t.dataset.tab));
    t.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const n = tabs[(idx + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
      setTab(n.dataset.tab); n.focus();
    });
  });
  $$('[data-parent-link]').forEach(a => a.addEventListener('click', () => { setTab('parent'); setWho('parent'); }));
  $$('[data-switch-parent]').forEach(b => b.addEventListener('click', () => { setTab('parent'); const t = $('#tab-parent'); if (t) t.focus(); }));

  /* ---------- Destination filter (counts are computed from the tiles) ---------- */
  const destItems = $$('#dest-grid > li');
  $$('.fchip').forEach(ch => {
    const f = ch.dataset.filter;
    const match = li => f === 'all' || li.dataset.programs.split(' ').indexOf(f) !== -1;
    const c = $('.fcount', ch); if (c) c.textContent = String(destItems.filter(match).length);
    ch.addEventListener('click', () => {
      $$('.fchip').forEach(x => x.setAttribute('aria-pressed', String(x === ch)));
      destItems.forEach(li => { li.hidden = !match(li); });
    });
  });

  /* ---------- Forms ---------- */
  function phoneOk(v) {
    let d = String(v || '').replace(/\D/g, '');
    if (d.length === 12 && d.indexOf('90') === 0) d = d.slice(2);
    if (d.length === 11 && d.charAt(0) === '0') d = d.slice(1);
    return d.length === 10 && /^[2-5]/.test(d);
  }
  function setError(input, errEl, on) {
    if (input) input.setAttribute('aria-invalid', on ? 'true' : 'false');
    if (errEl) errEl.hidden = !on;
  }
  function liveClear(input, errEl, isOk) {
    input.addEventListener('input', () => { if (input.getAttribute('aria-invalid') === 'true' && isOk()) setError(input, errEl, false); });
    input.addEventListener('change', () => { if (input.getAttribute('aria-invalid') === 'true' && isOk()) setError(input, errEl, false); });
  }
  function bindForm(cfg) {
    const form = $(cfg.form); if (!form) return;
    const name = $(cfg.name), phone = $(cfg.phone), kvkk = $(cfg.kvkk);
    const nameErr = $(cfg.name + '-err'), phoneErr = $(cfg.phone + '-err'), kvkkErr = $(cfg.kvkk + '-err');
    liveClear(name, nameErr, () => name.value.trim().length > 0);
    liveClear(phone, phoneErr, () => phoneOk(phone.value));
    liveClear(kvkk, kvkkErr, () => kvkk.checked);
    phone.addEventListener('blur', () => { if (phone.value.trim()) setError(phone, phoneErr, !phoneOk(phone.value)); });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const bad = [
        [name, nameErr, !name.value.trim()],
        [phone, phoneErr, !phoneOk(phone.value)],
        [kvkk, kvkkErr, !kvkk.checked]
      ];
      bad.forEach(([i, er, on]) => setError(i, er, on));
      const firstBad = bad.find(b => b[2]);
      if (firstBad) { firstBad[0].focus(); return; }
      cfg.onDone();
    });
  }
  bindForm({
    form: '#soru', name: '#q-name', phone: '#q-phone', kvkk: '#q-kvkk',
    onDone: () => { $('#soru .qbox-body').hidden = true; const d = $('#q-done'); d.hidden = false; d.focus(); }
  });
  bindForm({
    form: '#lead-form', name: '#f-name', phone: '#f-phone', kvkk: '#f-kvkk',
    onDone: () => { $('#lead-form').hidden = true; const d = $('#lead-done'); d.hidden = false; d.focus(); }
  });

  /* ---------- WhatsApp line chooser ---------- */
  const sheet = $('#wa-sheet');
  let sheetTrigger = null;
  function setSheet(open, trigger) {
    if (!sheet) return;
    if (open && sheet.hidden) {
      sheetTrigger = trigger || null; sheet.hidden = false; lockScroll(true);
      setTimeout(() => { const c = $('.sheet-card button[data-close]', sheet); if (c) c.focus(); }, 20);
    } else if (!open && !sheet.hidden) {
      sheet.hidden = true; lockScroll(false);
      if (sheetTrigger && sheetTrigger.focus) sheetTrigger.focus({ preventScroll: true });
    }
  }
  $$('[data-wa]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); setSheet(true, b); }));
  if (sheet) {
    sheet.addEventListener('click', e => { if (e.target.closest('[data-close]')) { e.preventDefault(); setSheet(false); } });
    sheet.addEventListener('keydown', e => { if (e.key === 'Escape') setSheet(false); if (e.key === 'Tab') trapTab(sheet, e); });
  }

  /*
    Sticky actions step aside when a form or the footer is on screen. On phones the bar also waits until the
    hero CTA has scrolled away, so there is never more than one red button in view and the bar never covers it.
  */
  const mbar = $('#mbar'), headerCta = $('#header-cta'), heroCta = $('#hero-cta');
  const onScreen = new Set();
  let heroCtaInView = false;
  function updateCtas() {
    const nearForm = onScreen.size > 0;
    if (mbar) mbar.classList.toggle('is-hidden', nearForm || heroCtaInView);
    if (headerCta) headerCta.classList.toggle('is-quiet', nearForm);
  }
  if (!('IntersectionObserver' in window)) { window.IntersectionObserver = function () { this.observe = this.unobserve = this.disconnect = function () {}; }; }
  const ctaIO = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) onScreen.add(en.target); else onScreen.delete(en.target); });
    updateCtas();
  }, { threshold: 0.15 });
  $$('[data-hide-cta]').forEach(el => ctaIO.observe(el));
  if (heroCta) {
    new IntersectionObserver(entries => {
      entries.forEach(en => { heroCtaInView = en.isIntersecting; });
      updateCtas();
    }, { threshold: 0 }).observe(heroCta);
  }

  /* ---------- Inner pages: sub-choosers, page prefill ---------- */
  $$('[data-choices]').forEach(group => {
    const opts = $$('[data-choice]', group);
    opts.forEach(b => b.addEventListener('click', () => {
      const on = b.getAttribute('aria-pressed') !== 'true';
      opts.forEach(o => {
        const pressed = o === b && on;
        o.setAttribute('aria-pressed', String(pressed));
        const d = document.getElementById(o.getAttribute('aria-controls'));
        if (d) d.hidden = !pressed;
      });
    }));
  });
  const PAGE = window.CG_PAGE || {};
  if (PAGE.program) setProgram(PAGE.program);
  if (PAGE.country) setCountry(PAGE.country);
  if (PAGE.who) setWho(PAGE.who);

  /* ---------- Boot ---------- */
  icons();
  initHero();
  railArrows();
})();
