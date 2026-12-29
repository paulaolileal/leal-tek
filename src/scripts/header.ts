// Header behaviour. The header element is persisted across client-side navigations,
// so listeners are delegated to `document` and bound only once.
import type { TransitionBeforeSwapEvent } from 'astro:transitions/client';

const THEME_STORAGE_KEY = 'lealtek-theme';
const PERSIST_ATTR = 'data-astro-transition-persist';

function toggleTheme(): void {
  const html = document.documentElement;
  const next = html.dataset.theme === 'dark' ? 'light' : 'dark';
  html.dataset.theme = next;
  localStorage.setItem(THEME_STORAGE_KEY, next);
}

function setMobileMenu(open: boolean): void {
  document.getElementById('mobile-nav')?.classList.toggle('open', open);
  document.getElementById('mobile-menu-btn')?.setAttribute('aria-expanded', String(open));
}

document.addEventListener('click', (e) => {
  const target = e.target as Element;
  if (target.closest('#theme-toggle')) toggleTheme();
  if (target.closest('#mobile-menu-btn')) {
    setMobileMenu(!document.getElementById('mobile-nav')?.classList.contains('open'));
  }
});

// The persisted header keeps its old DOM, so copy the page-dependent link state
// (active item, language switcher target) from the incoming server-rendered one.
function syncLinks(event: TransitionBeforeSwapEvent): void {
  const current = document.querySelector('.site-header');
  const key = current?.getAttribute(PERSIST_ATTR);
  const incoming = event.newDocument.querySelector(`.site-header[${PERSIST_ATTR}="${key}"]`);
  if (!current || !incoming) return; // Header is being replaced, nothing to sync.

  const incomingLinks = incoming.querySelectorAll('a');
  current.querySelectorAll('a').forEach((link, index) => {
    link.className = incomingLinks[index].className;
    link.setAttribute('href', incomingLinks[index].getAttribute('href') ?? '');
  });
}

document.addEventListener('astro:before-swap', (event) => {
  setMobileMenu(false);
  syncLinks(event);
});
