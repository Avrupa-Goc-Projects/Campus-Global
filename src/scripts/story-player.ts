// Autoplay story player (mock J4/J5/J7, index.html lines 1437-1568 and 1628-1655).
// - StoryPlayer: one instance per surface (hero inline, full-screen viewer). 5200 ms per slide via
//   the CSS bar animation (`animationend` advances), pause reasons in a Set so independent causes
//   never fight, press-and-hold >= 230 ms pauses and swallows the following click, next/prev
//   cross story boundaries, the next slide image is preloaded. Reduced motion: static, no autoplay.
// - Default export (anchor data-cg="story-player" on #hero-player): the hero instance, created
//   on every viewport (mobile included: the hero column is visible). Paused until 5%
//   visible, on hover, on focus, while the tab is hidden and while the viewer is open.
// Markup is cloned from <template id="cg-player"> (StoryViewer.astro), never built from strings.
// Events: dispatches `cg:story` {s, i, source} (rail.ts marks rings) and `cg:story-open`
// {s, i, trigger} (viewer.ts opens full screen); listens to `cg:viewer` {open}.
import type { BootContext } from './boot';
import { askTarget, goTo, initStore, leadTarget, setCountry, setProgram, setWho } from '@/lib/store';

export interface PlayerSlide {
  /** Slide image, or the poster of a video slide. */
  img: string;
  /** Video slide (mp4 URL): plays instead of the 5200 ms timer; its bar follows the playback and the
   *  end advances. Muted in the hero (autoplay), with sound in the viewer (opened by a tap). */
  video?: string;
  alt: string;
  kicker: string;
  title: string;
  text: string;
  /** Sample sentence shown instead of a `[veri: ...]` text while the gap chips are off (preview). */
  sampleText?: string;
  end?: boolean;
}

export interface PlayerStory {
  key: string;
  sub: string;
  place: string;
  flag: string;
  parent?: boolean;
  isSample?: boolean;
  mention?: string | null;
  /** Sample mention sticker ("Ece K., 19, İzmir") shown while the gap chips are off. */
  sampleMention?: string;
  formProgram?: string | null;
  formCountry?: string | null;
  slides: PlayerSlide[];
}

export type PlayerAction = 'cta' | 'reply';

export interface PlayerOptions {
  closable?: boolean;
  loop?: boolean;
  announce?: boolean;
  reduced?: boolean;
  source?: 'hero' | 'viewer';
  onClose?: () => void;
  /** `trigger` is the expand button, so the viewer can return focus to it on close. */
  onExpand?: (s: number, i: number, trigger?: HTMLElement) => void;
  onAction?: (act: PlayerAction, story: PlayerStory) => void;
}

const PLACEHOLDER = /^\[veri:/;
const HOLD_MS = 230;

function q<T extends Element = HTMLElement>(root: ParentNode, sel: string): T {
  const el = root.querySelector<T>(sel);
  if (!el) throw new Error(`story-player: missing ${sel}`);
  return el;
}

export class StoryPlayer {
  readonly el: HTMLElement;
  readonly stories: PlayerStory[];
  readonly opts: PlayerOptions;
  s = 0;
  i = 0;
  ended = false;
  readonly pauses = new Set<string>();
  /** Sound for video slides: off in the hero (muted autoplay), on in the viewer (opened by a tap).
   *  The sound button flips it; an unmuted play() the browser refuses falls back to muted. */
  private sound: boolean;
  private soundBtn: HTMLElement;
  private img: HTMLImageElement;
  private video: HTMLVideoElement;
  private bars: HTMLElement;
  private sub: HTMLElement;
  private sample: HTMLElement;
  private loc: HTMLElement;
  private flag: HTMLElement;
  private locText: HTMLElement;
  private mention: HTMLElement;
  private kicker: HTMLElement;
  private title: HTMLElement;
  private ph: HTMLElement;
  private cta: HTMLElement;
  private reply: HTMLElement;
  private endCard: HTMLElement;
  private live: HTMLElement;

  constructor(el: HTMLElement, stories: PlayerStory[], opts: PlayerOptions = {}) {
    const tpl = document.getElementById('cg-player');
    if (!(tpl instanceof HTMLTemplateElement)) throw new Error('story-player: <template id="cg-player"> missing');
    this.el = el;
    this.stories = stories;
    this.opts = opts;
    el.classList.add('player');
    // reduced-motion: do not add is-static (it hid pause + froze the reel).
    el.replaceChildren(tpl.content.cloneNode(true));
    q(el, opts.closable ? '[data-act="expand"]' : '[data-act="close"]').remove();
    this.img = q<HTMLImageElement>(el, '.player-img');
    this.video = q<HTMLVideoElement>(el, '.player-video');
    this.bars = q(el, '.bars');
    this.sub = q(el, '.player-sub');
    this.sample = q(el, '.player-head .chip-sample');
    this.loc = q(el, '.sticker-loc');
    this.flag = q(el, '.sticker-loc .fi');
    this.locText = q(el, '.loc-text');
    this.mention = q(el, '.sticker-mention');
    this.kicker = q(el, '.story-kicker');
    this.title = q(el, '.player-body .story-title > span');
    this.ph = q(el, '.story-ph');
    this.cta = q(el, '.story-cta');
    this.reply = q(el, '.reply-bar');
    this.endCard = q(el, '.player-end');
    this.live = q(el, '[data-live]');
    this.soundBtn = q(el, '[data-act="sound"]');
    this.sound = opts.source === 'viewer';
    this.setSound(this.sound);
    this.img.addEventListener('load', () => this.img.classList.add('is-loaded'));
    this.video.addEventListener('timeupdate', () => {
      const fill = this.bars.querySelector<HTMLElement>('.bar.is-video > i');
      if (fill && this.video.duration) fill.style.width = `${(this.video.currentTime / this.video.duration) * 100}%`;
    });
    this.video.addEventListener('ended', () => {
      if (this.videoSlide()) this.next();
    });
    el.addEventListener('click', (e) => this.onClick(e));
    el.querySelectorAll<HTMLElement>('.tap').forEach((z) => this.bindHold(z));
  }

  get story(): PlayerStory {
    return this.stories[this.s];
  }

  /** Current slide has a video URL. Reduced-motion only skips decorative auto-advance on
   *  image slides — never strips real mp4 content (hero + user-opened viewer). */
  private videoSlide(): boolean {
    return !!this.story.slides[this.i]?.video;
  }

  open(s: number, i = 0): void {
    this.s = Math.min(Math.max(0, s), this.stories.length - 1);
    this.i = i;
    this.setEnded(false);
    this.render();
  }

  setEnded(on: boolean): void {
    this.ended = on;
    this.endCard.hidden = !on;
    if (on) this.pause('end');
    else this.resume('end');
  }

  render(): void {
    const st = this.story;
    const sl = st.slides[this.i];
    const first = this.i === 0;
    this.bars.replaceChildren(
      ...st.slides.map((_, k) => {
        const bar = document.createElement('span');
        bar.className = k < this.i ? 'bar is-done' : 'bar';
        bar.appendChild(document.createElement('i'));
        return bar;
      }),
    );
    if (this.img.getAttribute('src') !== sl.img) {
      this.img.classList.remove('is-loaded');
      this.img.src = sl.img;
    }
    if (this.img.complete && this.img.naturalWidth) this.img.classList.add('is-loaded');
    this.img.alt = sl.alt;
    const vid = this.videoSlide() ? (sl.video as string) : null;
    this.video.hidden = !vid;
    // Video slides get the stronger bottom scrim (CSS .player.is-vid): reels carry burned-in banners.
    this.el.classList.toggle('is-vid', !!vid);
    if (vid) {
      if (this.video.getAttribute('src') !== vid) this.video.setAttribute('src', vid);
      this.video.poster = sl.img;
      // Hero starts muted (autoplay); the viewer, opened by a tap, starts with sound. If the browser
      // refuses unmuted playback, sync() falls back to muted so the slide never stalls.
      this.video.muted = !this.sound;
      this.video.playsInline = true;
      this.video.setAttribute('playsinline', '');
      this.video.setAttribute('webkit-playsinline', '');
      try {
        if (this.video.readyState >= 1) this.video.currentTime = 0;
      } catch {
        /* HAVE_NOTHING: wait for metadata */
      }
      this.video.addEventListener(
        'loadeddata',
        () => {
          try {
            if (this.video.currentTime > 0.05) this.video.currentTime = 0;
          } catch {
            /* ignore */
          }
          this.sync();
        },
        { once: true },
      );
    } else if (this.video.getAttribute('src')) {
      this.video.pause();
      this.video.removeAttribute('src');
      this.video.load();
    }
    this.sub.textContent = st.sub;
    this.sample.hidden = !st.isSample;
    this.loc.hidden = !(first && st.flag);
    if (st.flag) {
      this.flag.className = `fi fis flag-sm fi-${st.flag}`;
      this.locText.textContent = st.place;
    }
    // Preview without ?gaps=1 (UX pass A6): sample sentences stand in for the gap chips; with
    // html.cg-gaps the gap slots show as before. A placeholder mention with no sample stays hidden.
    const gaps = document.documentElement.classList.contains('cg-gaps');
    const mention = gaps ? st.mention : (st.sampleMention ?? (st.mention && !PLACEHOLDER.test(st.mention) ? st.mention : null));
    this.mention.hidden = !first || !mention;
    this.mention.textContent = mention ?? '';
    this.kicker.textContent = sl.kicker;
    this.title.textContent = sl.title;
    const text = !gaps && sl.sampleText ? sl.sampleText : sl.text;
    this.ph.textContent = text;
    this.ph.classList.toggle('ph', PLACEHOLDER.test(text));
    this.cta.hidden = !sl.end;
    this.reply.hidden = !!sl.end;
    const nextSlide = st.slides[this.i + 1] ?? this.stories[this.s + 1]?.slides[0];
    if (nextSlide) new Image().src = nextSlide.img;
    const bar = this.bars.children[this.i];
    bar.classList.add('is-active');
    if (vid) bar.classList.add('is-video');
    else if (!this.opts.reduced) bar.firstElementChild?.addEventListener('animationend', () => this.next(), { once: true });
    this.sync();
    document.dispatchEvent(new CustomEvent('cg:story', { detail: { s: this.s, i: this.i, source: this.opts.source } }));
    if (this.opts.announce) this.live.textContent = `${st.sub}, ${this.i + 1} / ${st.slides.length}`;
  }

  next(): void {
    if (this.ended) return;
    if (this.i < this.story.slides.length - 1) {
      this.i++;
    } else if (this.s < this.stories.length - 1) {
      this.s++;
      this.i = 0;
    } else if (this.opts.loop) {
      this.s = 0;
      this.i = 0;
    } else {
      this.setEnded(true);
      return;
    }
    this.render();
  }

  prev(): void {
    if (this.ended) {
      this.setEnded(false);
      this.render();
      return;
    }
    if (this.i > 0) this.i--;
    else if (this.s > 0) {
      this.s--;
      this.i = this.stories[this.s].slides.length - 1;
    }
    this.render();
  }

  nextStory(): void {
    if (this.ended) return;
    if (this.s < this.stories.length - 1) {
      this.s++;
      this.i = 0;
      this.render();
    } else if (this.opts.loop) {
      this.s = 0;
      this.i = 0;
      this.render();
    } else this.setEnded(true);
  }

  prevStory(): void {
    this.setEnded(false);
    this.s = Math.max(0, this.s - 1);
    this.i = 0;
    this.render();
  }

  pause(reason: string): void {
    this.pauses.add(reason);
    this.sync();
  }

  resume(reason: string): void {
    this.pauses.delete(reason);
    this.sync();
  }

  toggleUser(): void {
    if (this.pauses.has('user')) this.resume('user');
    else this.pause('user');
  }

  /** Sound on or off for video slides; the button label and icon follow (.player.is-sound). */
  setSound(on: boolean): void {
    this.sound = on;
    this.video.muted = !on;
    this.el.classList.toggle('is-sound', on);
    this.soundBtn.setAttribute('aria-label', on ? 'Sesi kapat' : 'Sesi aç');
  }

  private playing(): boolean {
    return this.videoSlide() && !this.ended && this.pauses.size === 0;
  }

  private sync(): void {
    if (this.playing()) {
      // Only play the current slide's video: open() resumes before render() sets the new src, and a
      // play() on the old src would be aborted by the src change.
      const src = this.story.slides[this.i]?.video;
      if (this.video.paused && src && this.video.getAttribute('src') === src) {
        void this.video.play().catch((err: unknown) => {
          // Unmuted playback refused by the autoplay policy: play muted (the sound button shows
          // "Sesi aç") rather than stall. Other rejections (src changed, paused meanwhile) are
          // not about sound and must not mute the player.
          if ((err as { name?: string } | null)?.name !== 'NotAllowedError' || this.video.muted) return;
          if (this.video.getAttribute('src') !== src) return;
          this.setSound(false);
          if (this.playing()) void this.video.play().catch(() => {});
        });
      }
    } else if (!this.video.paused) this.video.pause();
    this.el.classList.toggle('is-paused', this.pauses.size > 0);
    this.el.classList.toggle('is-user-paused', this.pauses.has('user'));
    this.el.querySelector('[data-act="pause"]')?.setAttribute('aria-label', this.pauses.has('user') ? 'Devam et' : 'Duraklat');
  }

  /** Press and hold pauses (Instagram gesture); a short tap navigates. */
  private bindHold(zone: HTMLElement): void {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let held = false;
    zone.addEventListener('pointerdown', () => {
      held = false;
      clearTimeout(timer);
      timer = setTimeout(() => {
        held = true;
        this.pause('hold');
      }, HOLD_MS);
    });
    const release = () => {
      clearTimeout(timer);
      if (held) this.resume('hold');
    };
    (['pointerup', 'pointercancel', 'pointerleave'] as const).forEach((t) => zone.addEventListener(t, release));
    zone.addEventListener('click', (e) => {
      if (held) {
        held = false;
        e.preventDefault();
        e.stopPropagation();
      }
    });
  }

  private onClick(e: MouseEvent): void {
    const t = (e.target as Element | null)?.closest<HTMLElement>('[data-act]');
    if (!t || !this.el.contains(t)) return;
    const act = t.dataset.act;
    if (act === 'next') this.next();
    else if (act === 'prev') this.prev();
    else if (act === 'sound') {
      // A tap is a user gesture, so unmuted playback is allowed from here on.
      this.setSound(!this.sound);
      this.sync();
    }
    else if (act === 'pause') this.toggleUser();
    else if (act === 'close') this.opts.onClose?.();
    else if (act === 'expand') this.opts.onExpand?.(this.s, this.i, t);
    else if (act === 'restart') this.open(0, 0);
    else if (act === 'cta' || act === 'reply') {
      e.preventDefault();
      this.opts.onAction?.(act, this.story);
    }
  }
}

/**
 * Mock storyAction() + site.js askTarget(): the story's program, country and parent flag go to
 * the shared store, then the page scrolls to the full form (CTA) or the short form (reply). A page
 * without either form navigates to `fallbackHref` (/ucretsiz-danismanlik/).
 */
export function storyAction(act: PlayerAction, st: PlayerStory, fallbackHref: string): void {
  if (st.formProgram) setProgram(st.formProgram);
  if (st.formCountry) setCountry(st.formCountry);
  if (st.parent) setWho('parent');
  const target = act === 'cta' ? leadTarget() : askTarget();
  if (target) goTo(...target);
  else window.location.assign(fallbackHref);
}

/** Hero inline player on #hero-player (all viewports). */
export default function initHeroPlayer(els: HTMLElement[], ctx: BootContext): void {
  const el = els[0];
  const stories = ctx.page.stories as unknown as PlayerStory[];
  if (!el || !stories.length) return;
  initStore(ctx.page);
  const fallback = document.getElementById('viewer')?.dataset.leadHref ?? '/ucretsiz-danismanlik/';
  let hero: StoryPlayer | null = null;

  const start = () => {
    if (hero) return;
    let player: StoryPlayer;
    try {
      player = new StoryPlayer(el, stories, {
        loop: true,
        reduced: ctx.reduced,
        source: 'hero',
        onExpand: (s, i, trigger) =>
          document.dispatchEvent(new CustomEvent('cg:story-open', { detail: { s, i, trigger: trigger ?? el } })),
        onAction: (act, st) => storyAction(act, st, fallback),
      });
    } catch (err) {
      console.error(err);
      return;
    }
    hero = player;
    // Open + play immediately. Do NOT start in pause('offscreen'): if IntersectionObserver
    // is delayed or threshold never hits, the hero stayed frozen forever for some users.
    try {
      player.open(0, 0);
    } catch (err) {
      console.error('[story-player] open failed', err);
    }
    player.resume('offscreen');
    // Safety net only: pause when mostly scrolled away.
    new IntersectionObserver(
      (entries) => entries.forEach((en) => (en.isIntersecting ? player.resume('offscreen') : player.pause('offscreen'))),
      { threshold: 0.05 },
    ).observe(el);
    // First gesture on the player: ensure playback (covers stubborn autoplay policies). resume()
    // runs sync(), which retries play() and keeps the chosen sound. A tap on the pause button
    // toggles on click, so resuming here would undo it (the play icon could never resume).
    el.addEventListener(
      'pointerdown',
      (e) => {
        player.resume('offscreen');
        const onPause = (e.target as Element | null)?.closest?.('[data-act="pause"]');
        if (player.pauses.has('user') && !onPause) player.resume('user');
      },
      { passive: true },
    );
    document.addEventListener('visibilitychange', () => (document.hidden ? player.pause('hidden') : player.resume('hidden')));
    document.addEventListener('cg:viewer', (e) => {
      const open = (e as CustomEvent<{ open: boolean }>).detail.open;
      if (open) player.pause('viewer');
      else player.resume('viewer');
    });
  };

  start();
}
