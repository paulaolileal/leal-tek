// Adds `.visible` to `.reveal` elements as they enter the viewport.
let observer: IntersectionObserver | undefined;

function observeRevealElements(): void {
  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        observer?.unobserve(entry.target);
      });
    },
    { threshold: 0.1 }
  );
  document.querySelectorAll('.reveal').forEach((el) => observer?.observe(el));
}

// `astro:page-load` fires on the first load and after every client-side navigation.
document.addEventListener('astro:page-load', observeRevealElements);
document.addEventListener('astro:before-swap', () => observer?.disconnect());
