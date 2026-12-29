// Home hero storytelling: an orchestrated intro timeline (label → headline → copy →
// actions → stats, with the floating cards alongside) followed by idle float loops.
import { SplitText } from 'gsap/SplitText';
import { gsap, registerScrollMotion } from './scrollMotion';

gsap.registerPlugin(SplitText);

const FLOAT_CARD_DISTANCE = -10;
const FLOAT_PILL_DISTANCE = 6;

// `.hero` is shared by other pages, and this script stays loaded across navigations.
registerScrollMotion('[data-home-hero]', (root) => {
  const select = gsap.utils.selector(root);
  // Visible before we take over means the CSS fallback already revealed the hero:
  // replaying the intro would make it blink.
  const [label] = select('.hero-label');
  const skipIntro = getComputedStyle(label).visibility === 'visible';

  // Must be set before creating tweens, so they read the visible state as their target.
  root.dataset.introReady = 'true';

  // Hand the CSS centering offsets over to GSAP, so tweens on x/y don't overwrite them.
  gsap.set(select('.vis-card-labs, .vis-card-games'), { yPercent: -50, y: 0 });
  gsap.set(select('.pill-csharp, .pill-ia'), { xPercent: -50, x: 0 });

  const intro = createIntroTimeline(select);
  if (skipIntro) intro.progress(1);

  startFloatLoops(select, skipIntro ? 0 : intro.duration());
});

function createIntroTimeline(select: (selector: string) => Element[]): gsap.core.Timeline {
  const headline = SplitText.create(select('.hero-headline'), {
    type: 'words',
    mask: 'words',
    wordsClass: 'hero-word',
  });

  return gsap
    .timeline({ defaults: { duration: 0.6, ease: 'power3.out' } })
    .from(select('.hero-label'), { autoAlpha: 0, y: -12 })
    .from(headline.words, { yPercent: 120, rotation: 5, duration: 0.8, stagger: 0.1, ease: 'power4.out' }, '-=0.4')
    .fromTo(select('.hero-headline em'), { '--underline-scale': 0 }, { '--underline-scale': 1 }, '-=0.4')
    .from(select('.hero-sub'), { autoAlpha: 0, y: 20 }, '<-0.1')
    .from(select('.hero-actions'), { autoAlpha: 0, y: 20 }, '<0.15')
    .from(select('.hero-stats'), { autoAlpha: 0, y: 20 }, '<0.15')
    .from(select('.stat-item'), { autoAlpha: 0, y: 12, stagger: 0.08, duration: 0.4 }, '<0.1')
    .from(select('.vis-ring'), { autoAlpha: 0, scale: 0.6, stagger: 0.12, duration: 1 }, 0.2)
    .from(select('.vis-card'), { autoAlpha: 0, y: 40, scale: 0.9, stagger: 0.15, ease: 'back.out(1.4)' }, 0.4)
    .from(select('.vis-pill'), { autoAlpha: 0, scale: 0.5, duration: 0.4, stagger: { each: 0.05, from: 'random' } }, 0.9);
}

// Each element gets its own period and phase so the group never moves in lockstep.
function startFloatLoops(select: (selector: string) => Element[], delay: number): void {
  const loop = { repeat: -1, yoyo: true, ease: 'sine.inOut' };

  select('.vis-card').forEach((card, i) => {
    gsap.to(card, { ...loop, y: FLOAT_CARD_DISTANCE, duration: 2.8 + i * 0.3, delay: delay + i * 0.4 });
  });

  select('.vis-pill').forEach((pill, i) => {
    const direction = i % 2 === 0 ? 1 : -1;
    gsap.to(pill, {
      ...loop,
      x: direction * (FLOAT_PILL_DISTANCE / 2),
      y: -direction * FLOAT_PILL_DISTANCE,
      duration: 2.5 + (i % 4) * 0.5,
      delay: delay + (i % 5) * 0.2,
    });
  });
}
