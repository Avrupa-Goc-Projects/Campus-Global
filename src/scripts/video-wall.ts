// Video wall (VideoWall.astro). Anchor: data-cg="video-wall" on the card row.
// The [data-autoplay] video plays muted while visible (not with reduced motion or Save-Data). A tap
// on a card plays it from the start with sound and controls; any other playing card pauses.
import type { BootContext } from './boot';

export default function initVideoWall(els: HTMLElement[], ctx: BootContext): void {
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
  for (const row of els) {
    const cards = [...row.querySelectorAll<HTMLElement>('.vw-card')];
    const videos = cards.map((c) => c.querySelector<HTMLVideoElement>('video')!);
    const preview = row.querySelector<HTMLVideoElement>('video[data-autoplay]');
    if (preview && !ctx.reduced && !saveData && 'IntersectionObserver' in window) {
      // No video preloads (perf pass 2026-11-13): the muted preview starts only after the page has
      // loaded and the main thread is idle, and only while the card is half in view.
      let visible = false;
      let ready = false;
      const sync = () => {
        if (preview.dataset.live || !ready) return;
        if (visible) void preview.play().catch(() => {});
        else preview.pause();
      };
      afterLoadIdle(() => { ready = true; sync(); });
      new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        sync();
      }, { threshold: 0.5 }).observe(preview);
    }
    cards.forEach((card, i) => {
      card.querySelector('.vw-play')?.addEventListener('click', () => {
        videos.forEach((v, k) => { if (k !== i) { v.pause(); v.closest('.vw-card')?.classList.remove('is-live'); } });
        // Rows are separate anchors (the wall under the hero, inline cards in the text): one voice at a time.
        document.querySelectorAll<HTMLElement>('.vw-card.is-live').forEach((other) => {
          if (other === card) return;
          other.querySelector<HTMLVideoElement>('video')?.pause();
          other.classList.remove('is-live');
        });
        const v = videos[i];
        v.dataset.live = '1';
        v.muted = false;
        v.loop = false;
        v.controls = true;
        v.preload = 'auto';
        v.currentTime = 0;
        card.classList.add('is-live');
        void v.play().catch(() => {});
      });
    });
    picker(row, cards, ctx.reduced);
  }
}

/** Runs `fn` once the load event has fired and the browser reports an idle period (timeout 2 s). */
function afterLoadIdle(fn: () => void): void {
  const idle = () => (typeof requestIdleCallback === 'function' ? requestIdleCallback(() => fn(), { timeout: 2000 }) : setTimeout(fn, 200));
  if (document.readyState === 'complete') idle();
  else window.addEventListener('load', idle, { once: true });
}

// "Hangisi sana benziyor?" (VideoMatch.astro). Each version is a [data-vm] box: tiles carry a full
// answer key (data-key), the others a who (data-who) and a stage (data-stage). The open answer rings
// its students' cards in the wall and fades the rest. Preview builds switch versions (data-vm-show).
function picker(root: HTMLElement, cards: HTMLElement[], reduced: boolean): void {
  const boxes = [...root.querySelectorAll<HTMLElement>('[data-vm]')];
  if (boxes.length === 0) return;
  const list = root.querySelector<HTMLElement>('.vw-row');
  const ring = (ids: string[]) => {
    root.classList.toggle('has-match', ids.length > 0);
    cards.forEach((c) => c.classList.toggle('is-match', ids.includes(c.dataset.vid ?? '')));
  };
  const press = (btns: HTMLElement[], on?: HTMLElement) => btns.forEach((b) => b.setAttribute('aria-pressed', String(b === on)));

  for (const box of boxes) {
    const panes = [...box.querySelectorAll<HTMLElement>('.vm-pane')];
    const keyBtns = [...box.querySelectorAll<HTMLButtonElement>('[data-key]')];
    const whoBtns = [...box.querySelectorAll<HTMLButtonElement>('[data-who]')];
    const stageBtns = [...box.querySelectorAll<HTMLButtonElement>('[data-stage]')];
    const chat = box.querySelector('[data-log]') ? chatLog(box, reduced) : null;
    let who = box.dataset.whoDefault ?? '';
    let stage = '';
    const update = () => {
      box.querySelectorAll<HTMLElement>('[data-for]').forEach((el) => (el.hidden = el.dataset.for !== (who || 'self')));
      const pane = who && stage ? panes.find((p) => p.dataset.pane === `${who}-${stage}`) : undefined;
      panes.forEach((p) => (p.hidden = p !== pane));
      box.querySelectorAll<HTMLElement>('[data-echo]').forEach((el) => {
        const src = el.dataset.echo === 'who' ? whoBtns.find((b) => b.dataset.who === who) : stageBtns.find((b) => b.dataset.stage === stage);
        el.textContent = src ? [...src.querySelectorAll<HTMLElement>('[data-for]')].find((x) => !x.hidden)?.textContent ?? src.textContent : '';
      });
      const after = [...box.querySelectorAll<HTMLElement>('[data-after]')];
      const wanted = (el: HTMLElement) => (el.dataset.after === 'who' ? !!who : !!stage);
      const fresh = after.filter((el) => wanted(el) && el.hidden);
      after.filter((el) => !wanted(el)).forEach((el) => (el.hidden = true));
      if (chat) chat.reveal(fresh);
      else fresh.forEach((el) => (el.hidden = false));
      if (box.hidden) return;
      ring((pane?.dataset.peers ?? '').split(' ').filter(Boolean));
    };
    keyBtns.forEach((b) => b.addEventListener('click', () => {
      press(keyBtns, b);
      const [w, s] = (b.dataset.key ?? '').split('-');
      who = w; stage = s;
      update();
    }));
    whoBtns.forEach((b) => b.addEventListener('click', () => {
      who = b.dataset.who ?? '';
      press(whoBtns, b);
      update();
    }));
    stageBtns.forEach((b) => b.addEventListener('click', () => {
      stage = b.dataset.stage ?? '';
      press(stageBtns, b);
      update();
    }));
    box.querySelector('[data-reset]')?.addEventListener('click', () => {
      who = ''; stage = '';
      press(whoBtns); press(stageBtns);
      update();
      ring([]);
    });
    box.querySelectorAll<HTMLButtonElement>('[data-watch]').forEach((b) => b.addEventListener('click', () => {
      const card = cards.find((c) => c.dataset.vid === b.dataset.watch);
      if (!card) return;
      card.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center', inline: 'nearest' });
      if (list && list.scrollWidth > list.clientWidth) list.scrollTo({ left: card.offsetLeft - list.offsetLeft - 16, behavior: reduced ? 'auto' : 'smooth' });
      card.querySelector<HTMLButtonElement>('.vw-play')?.click();
    }));
    const pressedKey = keyBtns.find((b) => b.getAttribute('aria-pressed') === 'true');
    if (pressedKey) [who, stage] = (pressedKey.dataset.key ?? '').split('-');
    box.addEventListener('vm:shown', update);
  }

  const switchBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-vm-show]')];
  switchBtns.forEach((b) => b.addEventListener('click', () => {
    press(switchBtns, b);
    boxes.forEach((x) => (x.hidden = x.dataset.vmV !== b.dataset.vmShow));
    ring([]);
    boxes.find((x) => !x.hidden)?.dispatchEvent(new Event('vm:shown'));
  }));
  const q = new URLSearchParams(location.search).get('vm');
  switchBtns.find((b) => b.dataset.vmShow === q)?.click();
}

// Chat version: the visitor's bubble shows at once; the consultant "types" (three dots) for a moment,
// then the reply slides in with a soft two-note tick. The greeting plays the same way the first time
// the window is in view. Sound needs an earlier tap or click on the page (browser autoplay rules) and
// can be muted from the chat header; reduced motion shows replies at once.
function chatLog(box: HTMLElement, reduced: boolean): { reveal: (els: HTMLElement[]) => void } {
  const log = box.querySelector<HTMLElement>('[data-log]')!;
  const avatar = box.querySelector<HTMLImageElement>('.msg-cg .msg-avatar')?.getAttribute('src') ?? '';
  const muteBtn = box.querySelector<HTMLButtonElement>('[data-mute]');
  let muted = false;
  try { muted = localStorage.getItem('cg-chat-sound') === 'off'; } catch { /* storage blocked */ }
  const paintMute = () => {
    muteBtn?.setAttribute('aria-pressed', String(muted));
    muteBtn?.setAttribute('aria-label', muted ? 'Bildirim sesini aç' : 'Bildirim sesini kapat');
    muteBtn?.querySelector<HTMLElement>('[data-on]')?.toggleAttribute('hidden', muted);
    muteBtn?.querySelector<HTMLElement>('[data-off]')?.toggleAttribute('hidden', !muted);
  };
  paintMute();
  muteBtn?.addEventListener('click', () => {
    muted = !muted;
    try { localStorage.setItem('cg-chat-sound', muted ? 'off' : 'on'); } catch { /* storage blocked */ }
    paintMute();
  });
  let audio: AudioContext | null = null;
  const tick = () => {
    const activation = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation;
    if (muted || (activation && !activation.hasBeenActive)) return;
    try {
      audio ??= new AudioContext();
      if (audio.state === 'suspended') void audio.resume();
      const t = audio.currentTime;
      [[0, 988], [0.12, 1319]].forEach(([d, f]) => {
        const osc = audio!.createOscillator();
        const gain = audio!.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t + d);
        gain.gain.setValueAtTime(0.0001, t + d);
        gain.gain.exponentialRampToValueAtTime(0.09, t + d + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.11);
        osc.connect(gain).connect(audio!.destination);
        osc.start(t + d);
        osc.stop(t + d + 0.12);
      });
    } catch { /* no Web Audio */ }
  };
  const bottom = () => {
    if (log.scrollHeight > log.clientHeight) log.scrollTo({ top: log.scrollHeight, behavior: reduced ? 'auto' : 'smooth' });
  };
  const show = (el: HTMLElement) => {
    el.hidden = false;
    if (!reduced) {
      el.classList.remove('vm2-in');
      void el.offsetWidth;
      el.classList.add('vm2-in');
    }
  };
  let turn = 0;
  const reveal = (els: HTMLElement[]) => {
    const mine = els.filter((el) => el.classList.contains('msg-me'));
    const rest = els.filter((el) => !mine.includes(el));
    mine.forEach(show);
    log.querySelector('.vm2-typing')?.remove();
    if (rest.length === 0) { bottom(); return; }
    const id = ++turn;
    if (reduced) { rest.forEach(show); tick(); bottom(); return; }
    const typing = document.createElement('div');
    typing.className = 'msg msg-cg vm2-typing vm2-in';
    typing.innerHTML = `<img class="msg-avatar" src="${avatar}" alt="" width="30" height="30"><p class="bubble"><span class="sr-only">Campus Global yazıyor</span><i></i><i></i><i></i></p>`;
    rest[0].before(typing);
    bottom();
    window.setTimeout(() => {
      typing.remove();
      if (id !== turn) return;
      rest.forEach(show);
      tick();
      bottom();
    }, mine.length ? 750 : 950);
  };
  // Greeting: typed in the first time the window is in view.
  const intro = [...box.querySelectorAll<HTMLElement>('[data-intro]')];
  if (!reduced && intro.length && 'IntersectionObserver' in window) {
    intro.forEach((el) => (el.hidden = true));
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      reveal(intro);
    }, { threshold: 0.5 });
    io.observe(log);
  }
  return { reveal };
}
