// Magnetic hover: `[data-magnetic]` elements lean towards the pointer. The offset goes
// into the `translate` property, so it composes with any `transform` hover or animation.
// Smoothing comes from each element's own CSS transition.
// Listeners are delegated to the document, so they survive client-side navigation.
const SELECTOR = '[data-magnetic]';
const PULL_STRENGTH = 0.15;
const MAX_OFFSET_PX = 6;

const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

let attracted: HTMLElement[] = [];

function findMagneticAncestors(target: EventTarget | null): HTMLElement[] {
  const found: HTMLElement[] = [];
  let element = target instanceof Element ? target.closest<HTMLElement>(SELECTOR) : null;
  while (element) {
    found.push(element);
    element = element.parentElement?.closest<HTMLElement>(SELECTOR) ?? null;
  }
  return found;
}

function offsetTowards(pointer: number, start: number, size: number): number {
  const pull = (pointer - (start + size / 2)) * PULL_STRENGTH;
  return Math.max(-MAX_OFFSET_PX, Math.min(MAX_OFFSET_PX, pull));
}

function attract(element: HTMLElement, { clientX, clientY }: PointerEvent): void {
  const { left, top, width, height } = element.getBoundingClientRect();
  const x = offsetTowards(clientX, left, width);
  const y = offsetTowards(clientY, top, height);
  element.style.translate = `${x}px ${y}px`;
}

function release(element: HTMLElement): void {
  element.style.translate = '';
}

function update(event: PointerEvent): void {
  const enabled = finePointer.matches && !reducedMotion.matches;
  const next = enabled ? findMagneticAncestors(event.target) : [];

  attracted.filter((element) => !next.includes(element)).forEach(release);
  next.forEach((element) => attract(element, event));
  attracted = next;
}

function releaseAll(): void {
  attracted.forEach(release);
  attracted = [];
}

document.addEventListener('pointermove', update, { passive: true });
// The pointer left the window, so no further `pointermove` will release the elements.
document.documentElement.addEventListener('pointerleave', releaseAll);
document.addEventListener('astro:before-swap', releaseAll);
