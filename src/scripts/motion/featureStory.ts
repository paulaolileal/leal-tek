// Scroll storytelling for a feature list beside a sticky intro: highlights the feature
// being read and fills the progress bar. Layout and visibility are handled in CSS.
import { gsap, ScrollTrigger, registerScrollMotion } from './scrollMotion';

const READING_LINE = '55%';

registerScrollMotion('.features-story', (root) => {
  const list = root.querySelector<HTMLElement>('.features-grid');
  if (!list) return;

  gsap.fromTo(
    '.features-progress-bar',
    { scaleY: 0 },
    {
      scaleY: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: list,
        start: `top ${READING_LINE}`,
        end: `bottom ${READING_LINE}`,
        scrub: true,
      },
    }
  );

  list.querySelectorAll<HTMLElement>('.feature-card').forEach((card) => {
    ScrollTrigger.create({
      trigger: card,
      start: `top ${READING_LINE}`,
      end: `bottom ${READING_LINE}`,
      toggleClass: 'is-active',
    });
  });
});
