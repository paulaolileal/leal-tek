// `scroll-behavior: smooth` would make back/forward navigation visibly scroll from the
// top to the saved position. Restore it instantly, as a full page load does.
document.addEventListener('astro:before-swap', (event) => {
  if (event.navigationType !== 'traverse') return;
  // The swap copies the incoming <html> attributes onto the current document.
  event.newDocument.documentElement.style.scrollBehavior = 'auto';
});

document.addEventListener('astro:page-load', () => {
  document.documentElement.style.removeProperty('scroll-behavior');
});
