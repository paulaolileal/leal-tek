// Fullscreen carousel for `img[data-lightbox]`. The overlay markup lives in BaseLayout.

// Images inside the same gallery container navigate together. Any wrapper can opt
// in with data-lightbox-group; otherwise the closest known wrapper or <section>.
const GROUP_SELECTOR =
  '[data-lightbox-group], .screenshots-grid, .mobile-grid, .featured-screenshot-wrap, section';
const SWIPE_THRESHOLD_PX = 50;

interface Lightbox {
  isOpen(): boolean;
  close(): void;
  showPrev(): void;
  showNext(): void;
}

function createLightbox(): Lightbox {
  const overlay = document.getElementById('lightbox-overlay')!;
  const content = document.getElementById('lightbox-content') as HTMLImageElement;
  const closeButton = overlay.querySelector('.lightbox-close')!;
  const prevButton = document.getElementById('lightbox-prev')!;
  const nextButton = document.getElementById('lightbox-next')!;
  const counter = document.getElementById('lightbox-counter')!;
  const images = document.querySelectorAll<HTMLImageElement>('img[data-lightbox]');

  const findGroupEl = (img: HTMLImageElement) => img.closest(GROUP_SELECTOR) ?? img.parentElement!;

  const groups = new Map<Element, HTMLImageElement[]>();
  images.forEach((img) => {
    const groupEl = findGroupEl(img);
    groups.set(groupEl, [...(groups.get(groupEl) ?? []), img]);
  });

  let currentGroup: HTMLImageElement[] = [];
  let currentIndex = 0;

  function renderCurrent(): void {
    const img = currentGroup[currentIndex];
    content.src = img.currentSrc || img.src;
    content.alt = img.alt;
    const multi = currentGroup.length > 1;
    prevButton.hidden = !multi;
    nextButton.hidden = !multi;
    counter.hidden = !multi;
    if (multi) counter.textContent = `${currentIndex + 1} / ${currentGroup.length}`;
  }

  function show(offset: number): void {
    currentIndex = (currentIndex + offset + currentGroup.length) % currentGroup.length;
    renderCurrent();
  }

  function open(img: HTMLImageElement): void {
    currentGroup = groups.get(findGroupEl(img)) ?? [img];
    currentIndex = currentGroup.indexOf(img);
    renderCurrent();
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function close(): void {
    overlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  const showPrev = () => show(-1);
  const showNext = () => show(1);

  images.forEach((img) => img.addEventListener('click', () => open(img)));
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });
  closeButton.addEventListener('click', close);
  prevButton.addEventListener('click', showPrev);
  nextButton.addEventListener('click', showNext);

  // Swipe support for touch devices
  let touchStartX = 0;
  content.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].clientX;
  }, { passive: true });
  content.addEventListener('touchend', (e) => {
    const deltaX = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(deltaX) < SWIPE_THRESHOLD_PX) return;
    if (deltaX > 0) showPrev();
    else showNext();
  }, { passive: true });

  return { isOpen: () => overlay.classList.contains('active'), close, showPrev, showNext };
}

let lightbox: Lightbox | undefined;

document.addEventListener('astro:page-load', () => {
  lightbox = createLightbox();
});

// Bound once: `document` survives client-side navigations.
document.addEventListener('keydown', (e) => {
  if (!lightbox?.isOpen()) return;
  if (e.key === 'Escape') lightbox.close();
  if (e.key === 'ArrowLeft') lightbox.showPrev();
  if (e.key === 'ArrowRight') lightbox.showNext();
});
