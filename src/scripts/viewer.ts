// Full-screen story viewer (mock J6, index.html lines 1583-1626, plus storyAction 1575 and the
// site.js askTarget()/parentIdx() patches). Anchor: data-cg="viewer" on #viewer (StoryViewer.astro).
// The player class is a lazy chunk: ./story-player is imported on the first open only.
// Opens from any [data-story] (rings, story cards), [data-open-stories] (QuestionForm success
// panel: the parent story when the form is set to "Veliyim") and `cg:story-open` (hero expand).
// Keys: Esc closes, left/right change slide, space toggles pause outside controls, Tab is trapped.
// Focus returns to the trigger. Scroll lock shares the layer counter with the menu and the sheet.
import type { BootContext } from './boot';
import type { PlayerStory, StoryPlayer } from './story-player';
import { lockScroll, trapTab } from './lock';
import { getSelection, initStore } from '@/lib/store';

export default function initViewer(els: HTMLElement[], ctx: BootContext): void {
  const viewer = els[0];
  const host = document.getElementById('viewer-player');
  const stories = ctx.page.stories as unknown as PlayerStory[];
  if (!viewer || !host || !stories.length) return;
  initStore(ctx.page);
  const fallback = viewer.dataset.leadHref ?? '/ucretsiz-danismanlik/';
  let player: StoryPlayer | null = null;
  let loading: Promise<StoryPlayer> | null = null;
  let lastTrigger: HTMLElement | null = null;

  const announce = (open: boolean) => document.dispatchEvent(new CustomEvent('cg:viewer', { detail: { open } }));

  function ensure(): Promise<StoryPlayer> {
    if (player) return Promise.resolve(player);
    loading ??= import('./story-player').then((mod) => {
      player = new mod.StoryPlayer(host as HTMLElement, stories, {
        closable: true,
        announce: true,
        reduced: ctx.reduced,
        source: 'viewer',
        onClose: () => close(),
        onAction: (act, st) => {
          close(true);
          mod.storyAction(act, st, fallback);
        },
      });
      return player;
    });
    return loading;
  }

  async function open(s: number, i: number, trigger: HTMLElement | null): Promise<void> {
    const p = await ensure();
    lastTrigger = trigger ?? (document.activeElement as HTMLElement | null);
    if (viewer.hidden) {
      viewer.hidden = false;
      lockScroll(true);
    }
    announce(true);
    p.pauses.clear();
    // Opened by a tap: the player starts video slides with sound and falls back to muted (with the
    // "Sesi aç" button) only if the browser refuses unmuted playback.
    p.open(Number.isFinite(s) ? s : 0, i);
    setTimeout(() => viewer.querySelector<HTMLElement>('[data-act="close"]')?.focus(), 30);
  }

  function close(skipFocus = false): void {
    if (viewer.hidden) return;
    player?.pause('closed');
    viewer.hidden = true;
    lockScroll(false);
    announce(false);
    if (!skipFocus && lastTrigger?.focus) lastTrigger.focus({ preventScroll: true });
  }

  document.getElementById('viewer-prev')?.addEventListener('click', () => player?.prevStory());
  document.getElementById('viewer-next')?.addEventListener('click', () => player?.nextStory());
  viewer.addEventListener('click', (e) => {
    if (e.target === viewer) close();
  });
  document.addEventListener('keydown', (e) => {
    if (viewer.hidden || !player) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      player.next();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      player.prev();
    } else if (e.key === ' ' && !(e.target as Element | null)?.closest('button, a, input, select, textarea')) {
      e.preventDefault();
      player.toggleUser();
    } else if (e.key === 'Tab') trapTab(viewer, e);
  });

  // Delegated, so story cards and rings rendered anywhere on the page work.
  document.addEventListener('click', (e) => {
    const target = e.target as Element | null;
    if (!target?.closest || viewer.contains(target)) return;
    const btn = target.closest<HTMLElement>('[data-story]');
    if (btn) {
      void open(Number(btn.dataset.story), 0, btn);
      return;
    }
    const more = target.closest<HTMLElement>('[data-open-stories]');
    if (more) {
      const parentIdx = Math.max(0, stories.findIndex((s) => s.parent));
      void open(getSelection().who === 'parent' ? parentIdx : 0, 0, more);
    }
  });
  document.addEventListener('cg:story-open', (e) => {
    const d = (e as CustomEvent<{ s: number; i: number; trigger: HTMLElement }>).detail;
    void open(d.s, d.i, d.trigger);
  });
  document.addEventListener('visibilitychange', () => {
    if (!player) return;
    if (document.hidden) player.pause('hidden');
    else player.resume('hidden');
  });
}
