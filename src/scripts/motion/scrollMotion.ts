// Entry point for GSAP + ScrollTrigger animations. Import it only from the <script>
// of pages/components that animate, so GSAP stays out of the global bundle.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const MOTION_ALLOWED = '(prefers-reduced-motion: no-preference)';

/**
 * Runs `setup` every time a page containing `rootSelector` is shown, and reverts its
 * tweens and ScrollTriggers before leaving. `setup` never runs under reduced motion,
 * so the markup must be fully visible without it. Selector strings used inside
 * `setup` are scoped to the root element.
 */
export function registerScrollMotion(
  rootSelector: string,
  setup: (root: HTMLElement) => void
): void {
  let media: gsap.MatchMedia | undefined;

  const start = (): void => {
    if (media) return;
    const root = document.querySelector<HTMLElement>(rootSelector);
    if (!root) return;
    media = gsap.matchMedia(root);
    media.add(MOTION_ALLOWED, () => setup(root));
  };

  // On the first load `astro:page-load` waits for every image, so start right away
  // to keep above-the-fold content from staying hidden.
  start();
  document.addEventListener('astro:page-load', start);

  document.addEventListener('astro:before-swap', () => {
    media?.revert();
    media = undefined;
  });
}

export { gsap, ScrollTrigger };
