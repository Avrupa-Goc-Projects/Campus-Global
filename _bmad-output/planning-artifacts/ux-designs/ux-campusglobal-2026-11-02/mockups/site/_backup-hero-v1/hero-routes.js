// Route hero mocks: tiny vanilla behaviours (deck, arch slideshow, audience switch, mock toast).
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Mock-only toast for links that would open a real page or the story viewer.
  const toast = document.createElement('div');
  toast.className = 'rg-toast';
  toast.setAttribute('role', 'status');
  document.body.append(toast);
  let toastTimer;
  const say = (text) => {
    toast.textContent = text;
    toast.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('on'), 2400);
  };
  document.querySelectorAll('[data-mock-note]').forEach((el) =>
    el.addEventListener('click', (e) => {
      e.preventDefault();
      say(el.dataset.mockNote);
    })
  );

  // 1. Language school: story rings pick the postcard in front.
  const deck = document.querySelector('[data-deck]');
  if (deck) {
    const cards = [...deck.querySelectorAll('.rg-card')];
    const rings = [...document.querySelectorAll('[data-pick]')];
    const bubble = document.querySelector('[data-bubble]');
    let current = 0;
    let timer;
    const show = (i) => {
      current = i;
      cards.forEach((c, k) => {
        c.dataset.pos = String((k - i + cards.length) % cards.length);
        c.inert = k !== i;
      });
      rings.forEach((r, k) => r.setAttribute('aria-pressed', String(k === i)));
      if (bubble) {
        bubble.textContent = cards[i].dataset.hello;
        bubble.classList.remove('pop');
        void bubble.offsetWidth;
        bubble.classList.add('pop');
      }
    };
    const stop = () => clearInterval(timer);
    rings.forEach((r, k) =>
      r.addEventListener('click', () => {
        stop();
        show(k);
      })
    );
    show(0);
    if (!reduce) timer = setInterval(() => show((current + 1) % cards.length), 4200);
    deck.addEventListener('pointerenter', stop);
  }

  // 2. University: crossfade the campus photos and update the country pill.
  const arch = document.querySelector('[data-arch]');
  if (arch) {
    const slides = [...arch.querySelectorAll('.rg-slide')];
    const name = arch.querySelector('[data-arch-name]');
    const flag = arch.querySelector('[data-arch-flag]');
    let k = 0;
    const show = (i) => {
      k = i;
      slides.forEach((s, n) => s.classList.toggle('is-on', n === i));
      if (name) name.textContent = slides[i].dataset.label;
      if (flag) flag.src = slides[i].dataset.flag;
    };
    show(0);
    if (!reduce) setInterval(() => show((k + 1) % slides.length), 3600);
  }

  // 4. High school: student / parent switch swaps the message and the climber photo.
  const who = [...document.querySelectorAll('[data-who]')];
  if (who.length) {
    const panels = [...document.querySelectorAll('[data-for]')];
    const climber = document.querySelector('[data-climber]');
    who.forEach((b) =>
      b.addEventListener('click', () => {
        who.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        panels.forEach((p) => (p.hidden = p.dataset.for !== b.dataset.who));
        if (climber) climber.src = b.dataset.photo;
      })
    );
  }
})();
