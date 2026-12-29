// Reveals the direct children of every `[data-stagger]` grid in sequence, in DOM order,
// as they scroll into view. Items entering together are staggered among themselves.
// Items already on screen are left alone: hiding them until this script runs would
// delay the LCP and blink content the visitor is reading.
import { gsap, ScrollTrigger, registerScrollMotion } from './scrollMotion';

const OFFSET_Y = 32;
const START = 'top 90%';

/** Reads a CSS time token (`600ms`, `.6s`) as seconds, the unit GSAP expects. */
function readSeconds(token: string): number {
  const value = getComputedStyle(document.documentElement).getPropertyValue(token).trim();
  return value.endsWith('ms') ? parseFloat(value) / 1000 : parseFloat(value);
}

registerScrollMotion('main', (root) => {
  const items = [...root.querySelectorAll<HTMLElement>('[data-stagger] > *')].filter(
    (item) => item.getBoundingClientRect().top >= window.innerHeight
  );
  if (items.length === 0) return;

  const duration = readSeconds('--duration-reveal');
  const stagger = readSeconds('--reveal-stagger');

  // CSS transitions on the cards would fight the tween, so they are off until it ends.
  gsap.set(items, { opacity: 0, y: OFFSET_Y, transition: 'none' });

  ScrollTrigger.batch(items, {
    start: START,
    once: true,
    onEnter: (batch) => {
      gsap.to(batch, {
        opacity: 1,
        y: 0,
        duration,
        stagger,
        ease: 'power3.out',
        clearProps: 'opacity,transform,transition',
      });
    },
  });
});
