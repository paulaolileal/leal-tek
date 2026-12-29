// Fullscreen carousel for `[data-lightbox]` images and videos. The overlay markup lives in BaseLayout.

// Images inside the same gallery container navigate together. Any wrapper can opt
// in with data-lightbox-group; otherwise the closest known wrapper or <section>.
const GROUP_SELECTOR =
  '[data-lightbox-group], .screenshots-grid, .mobile-grid, .featured-screenshot-wrap, section';
const SWIPE_THRESHOLD_PX = 50;

type Media = HTMLImageElement | HTMLVideoElement;

interface Lightbox {
  isOpen(): boolean;
  close(): void;
  showPrev(): void;
  showNext(): void;
}

function createLightbox(): Lightbox {
  const overlay = document.getElementById('lightbox-overlay')!;
  const content = document.getElementById('lightbox-content') as HTMLImageElement;
  const player = document.getElementById('lightbox-video') as HTMLVideoElement;
  const closeButton = overlay.querySelector('.lightbox-close')!;
  const prevButton = document.getElementById('lightbox-prev')!;
  const nextButton = document.getElementById('lightbox-next')!;
  const counter = document.getElementById('lightbox-counter')!;
  const items = document.querySelectorAll<Media>('[data-lightbox]');

  const findGroupEl = (item: Media) => item.closest(GROUP_SELECTOR) ?? item.parentElement!;

  const groups = new Map<Element, Media[]>();
  items.forEach((item) => {
    const groupEl = findGroupEl(item);
    groups.set(groupEl, [...(groups.get(groupEl) ?? []), item]);
  });

  let currentGroup: Media[] = [];
  let currentIndex = 0;

  function renderImage(img: HTMLImageElement): void {
    content.src = img.dataset.lightboxSrc || img.currentSrc || img.src;
    content.alt = img.alt;
  }

  function renderVideo(video: HTMLVideoElement): void {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    player.poster = video.poster || video.dataset.poster || '';
    player.src = video.src;
    player.controls = reducedMotion;
    player.setAttribute('aria-label', video.getAttribute('aria-label') ?? '');
    player.muted = true;
    if (!reducedMotion) player.play().catch(() => {});
  }

  function renderCurrent(): void {
    const item = currentGroup[currentIndex];
    const isVideo = item instanceof HTMLVideoElement;
    player.pause();
    player.hidden = !isVideo;
    content.hidden = isVideo;
    if (isVideo) renderVideo(item);
    else renderImage(item);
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

  function open(item: Media): void {
    currentGroup = groups.get(findGroupEl(item)) ?? [item];
    currentIndex = currentGroup.indexOf(item);
    renderCurrent();
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function close(): void {
    overlay.classList.remove('active');
    player.pause();
    document.body.style.overflow = '';
  }

  const showPrev = () => show(-1);
  const showNext = () => show(1);

  items.forEach((item) => item.addEventListener('click', () => open(item)));
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });
  closeButton.addEventListener('click', close);
  prevButton.addEventListener('click', showPrev);
  nextButton.addEventListener('click', showNext);

  // Swipe support for touch devices
  let touchStartX = 0;
  const onTouchStart = (e: TouchEvent) => {
    touchStartX = e.changedTouches[0].clientX;
  };
  const onTouchEnd = (e: TouchEvent) => {
    const deltaX = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(deltaX) < SWIPE_THRESHOLD_PX) return;
    if (deltaX > 0) showPrev();
    else showNext();
  };
  [content, player].forEach((element) => {
    element.addEventListener('touchstart', onTouchStart, { passive: true });
    element.addEventListener('touchend', onTouchEnd, { passive: true });
  });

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
