// Plays `video[data-autoplay]` only while it is near the viewport, and fetches
// posters on the same condition. Under reduced motion only the poster shows.
let observer: IntersectionObserver | undefined;

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function loadPoster(video: HTMLVideoElement): void {
  if (!video.dataset.poster) return;
  video.poster = video.dataset.poster;
  delete video.dataset.poster;
}

function observeVideos(): void {
  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        const video = target as HTMLVideoElement;
        if (!isIntersecting) return video.pause();
        loadPoster(video);
        if (prefersReducedMotion()) return;
        // Videos brought in by a client-side swap were parsed in another document:
        // their source stays rejected until reloaded, and `muted` may not apply
        // (browsers only autoplay muted media).
        if (video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) video.load();
        video.muted = true;
        // Rejects when the browser blocks autoplay; the poster stays.
        video.play().catch(() => {});
      });
    },
    { rootMargin: '200px' }
  );
  document.querySelectorAll('video[data-autoplay]').forEach((video) => observer?.observe(video));
}

// Videos wait for the load event so they never compete with the LCP image.
document.addEventListener('astro:page-load', () => {
  if (document.readyState === 'complete') observeVideos();
  else window.addEventListener('load', observeVideos, { once: true });
});
document.addEventListener('astro:before-swap', () => observer?.disconnect());
