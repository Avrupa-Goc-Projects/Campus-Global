// Program chooser "poll" (mock J3, index.html lines 1430-1431) and inner sub-choosers (J18, site.js
// lines 504-515). Anchor: data-cg="chooser" on each `.poll`.
// - Home lanes `.poll-opt[data-program]` set the shared program (src/lib/store.ts), which presses
//   the option, opens its detail and fills the QuestionForm chip.
// - Inner `.poll[data-choices]` is a local toggle: one option open at a time, a second click on
//   the open one closes it. It never changes the shared program.
// Also applies the page prefill once (store initStore).
import type { BootContext } from './boot';
import { initStore, setProgram } from '@/lib/store';

export default function initChooser(els: HTMLElement[], ctx: BootContext): void {
  for (const poll of els) {
    if (poll.hasAttribute('data-choices')) {
      const opts = Array.from(poll.querySelectorAll<HTMLButtonElement>('[data-choice]'));
      opts.forEach((b) =>
        b.addEventListener('click', () => {
          const on = b.getAttribute('aria-pressed') !== 'true';
          opts.forEach((o) => {
            const pressed = o === b && on;
            o.setAttribute('aria-pressed', String(pressed));
            const d = document.getElementById(o.getAttribute('aria-controls') ?? '');
            if (d) d.hidden = !pressed;
          });
        }),
      );
    } else {
      poll.querySelectorAll<HTMLButtonElement>('.poll-opt[data-program]').forEach((b) =>
        b.addEventListener('click', () => setProgram(b.dataset.program)),
      );
    }
  }
  initStore(ctx.page);
}
