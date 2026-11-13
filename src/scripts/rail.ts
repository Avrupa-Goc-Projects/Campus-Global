// Story rail (mock J5 + J8, index.html lines 1570-1573 and 1656-1669). Anchor: data-cg="rail" on
// #rail. Desktop arrows scroll by 280px and hide at the scroll ends (the CSS shows them only for
// (min-width: 1024px) and (hover: hover)). Rings follow the players: `.is-playing` for the hero
// story, `.is-seen` once watched in the viewer (`cg:story` events from story-player.ts).
// "Sıra sende" (#ring-add) scrolls to the short form, or the full form, as askTarget() decides.
import type { BootContext } from './boot';
import { askTarget, goTo } from '@/lib/store';

export default function initRail(els: HTMLElement[], ctx: BootContext): void {
  const rail = els[0];
  if (!rail) return;
  const prev = document.getElementById('rail-prev');
  const next = document.getElementById('rail-next');
  const rings = Array.from(rail.querySelectorAll<HTMLElement>('.story-btn[data-story]'));

  const arrows = () => {
    const max = rail.scrollWidth - rail.clientWidth - 4;
    if (prev) prev.hidden = rail.scrollLeft <= 4;
    if (next) next.hidden = rail.scrollLeft >= max;
  };
  rail.addEventListener('scroll', arrows, { passive: true });
  window.addEventListener('resize', arrows);
  const behavior: ScrollBehavior = ctx.reduced ? 'auto' : 'smooth';
  next?.addEventListener('click', () => rail.scrollBy({ left: 280, behavior }));
  prev?.addEventListener('click', () => rail.scrollBy({ left: -280, behavior }));
  arrows();

  document.addEventListener('cg:story', (e) => {
    const { s, source } = (e as CustomEvent<{ s: number; source?: string }>).detail;
    if (source === 'hero') rings.forEach((b) => b.classList.toggle('is-playing', Number(b.dataset.story) === s));
    if (source === 'viewer') rings.forEach((b) => Number(b.dataset.story) === s && b.classList.add('is-seen'));
  });

  document.getElementById('ring-add')?.addEventListener('click', (e) => {
    const target = askTarget();
    if (!target) return; // no form on this page: follow the real link
    e.preventDefault();
    goTo(...target);
  });
}
