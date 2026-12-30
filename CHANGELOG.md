# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added

- `mise.toml` declaring the development environment (Node 22, Playwright Chromium system libraries and a `bootstrap` task that installs dependencies and builds the site).

## [2026-12-30]

### Changed

- Images are optimized at build time (`astro:assets`): responsive WebP, lazy loading below the fold, and they now live in `src/assets/images/`. The animated GIFs became MP4 videos with a poster, played only near the viewport and not under `prefers-reduced-motion`; the lightbox handles videos and the screenshot tool now records MP4.
- Content already on screen no longer waits for JavaScript to appear: page heroes slide in with CSS and the card stagger only animates what is below the fold, cutting mobile LCP.

### Added

- Visual polish: subtle film grain over the dark theme background, a discreet gold gradient mesh behind the home hero (both themes), and magnetic hover on primary/secondary buttons and product, game, lab and blog cards (fine pointers only, disabled under `prefers-reduced-motion`).
- Motion foundation: native page transitions via Astro's `<ClientRouter />` with a persisted Header/Footer, motion tokens in `global.css`, a `prefers-reduced-motion` fallback for scroll reveal and smooth scrolling, and GSAP + ScrollTrigger with a `registerScrollMotion` helper (loaded only by pages that import it). Page scripts moved to `src/scripts/` so they survive client-side navigation.
- Scroll storytelling with GSAP ScrollTrigger: card grids (home, products, labs, games, blog, MindCircle, Myth) now reveal in sequence via `data-stagger`, and the MindCircle features section keeps its intro sticky while the current feature is highlighted and a progress bar fills. Both are skipped under `prefers-reduced-motion`.
- Self-hosted fonts (`@fontsource`) with the two hero fonts preloaded, replacing the Google Fonts `@import`.
- Modular bento layouts for the products, labs, games and blog grids, keeping DOM order as reading order (`GameCard` gained a `wide` variant).
- Motion storytelling on the home hero: a GSAP intro timeline with per-word kinetic headline (`SplitText`), staggered copy, CTAs, stats and floating cards, followed by idle float loops. Static under `prefers-reduced-motion`, and all other decorative hero loops are disabled there too. `registerScrollMotion` now also runs as soon as the script loads, without waiting for images.

### Fixed

- Home LCP and CLS regressions from the motion work: the hero subtitle now paints immediately (CSS slide, no fade) and fonts no longer swap in late.

## [2026-12-29]

### Added

- Scriptorium screenshots and animated captures for the lab page, and a `DESIGN.md` index of UI decisions.

### Removed

- Unused `public/favicon.svg` (the layout references `favicon.png`).

### Fixed
- Corrected stale hosting claims left over from recent infra migrations: `CLAUDE.md`'s "Deploy" section said DigitalOcean App Platform, but this site itself moved to Coolify (self-hosted VPS) on 2026-10-17 — updated, including the footer's `deployedOn` text (`src/i18n/translations.ts`, both locales) which publicly said "Hospedado na DigitalOcean"/"Deployed on DigitalOcean". The Syncr lab page (`SyncrContent.astro`'s tech stack, `translations.ts`'s architecture copy in both locales) still described Syncr's API as "Vercel Edge Functions"/"serverless", but it moved to Coolify (self-hosted Node process) on 2026-10-15 — updated to match.

### Changed
- Replace missing-icon tech badges (`shadcn/ui`, `dnd-kit`, `Framer Motion`, `Zustand`, `Hono`, `TMDB`, `TVDB`, `IGDB`, `PyQt6`, `Edge TTS`) with brand icons from `public/tools/`, since Devicon 2.16.0 doesn't ship them. `TechBadge.astro` now falls back to `getTechIconImage()` (new export in `techIcons.ts`) when there's no Devicon class, rendering an `<img>` instead of an `<i>`. Monochrome black icons (`shadcn-ui.png`, `tvdb.svg`, the fixed `dnd-kit.png`) are inverted by default and un-inverted on the light theme (`[data-theme='light']`), since Devicon's icons already carry their own brand colors but these don't. Consolidated every OpenAI-related tech (`OpenAI API`, `OpenAI Whisper`, `GPT-4`, `GPT-4o-mini`, bare `openai`) onto the same `open-ai.png` GPT mark instead of the dead `devicon-openai-plain` class (Devicon 2.16.0 has no OpenAI icon at all, so it silently rendered nothing) — dropping the separate Whisper wordmark icon in favor of one consistent OpenAI mark. Fixed `public/tools/dnd-kit.png`, which held a generic "broken image" placeholder graphic instead of a real icon, by rebuilding it from dnd-kit's own site favicon (a move/drag glyph). Added `public/tools/pyqt6-mark.png`, a crop of `pyqt6.png` isolating just the icon mark — the original is a wide text+mark lockup that duplicated the "PyQt6" badge label and threw off the badge's proportions.

## [2026-09-29]

### Added
- Add Syncr lab detail page, following the same pattern as Splitout/Home Stock (hero, concept, features, desktop + mobile screenshots, architecture, tech stack) in both pt and en locales, using the real screenshots captured by the new screenshot tool and the app's own logo. Promote Syncr's status from `wip` to `active` and update its tech stack in `src/data/labs.ts` to match the current architecture (React 19 + TanStack Router on the frontend, Hono on Vercel Edge Functions + Supabase on the backend, TMDB/TVDB/IGDB as metadata sources) — replacing the stale `.NET 10` / `Myth Ecosystem` / `Trakt` entries left over from before the backend migration. Added `tanstack router`, `tanstack query`, and `supabase` mappings to `techIcons.ts`. Swap in the new scrolling GIFs where they read better than a static frame (home desktop, home mobile, busca mobile) and keep the same references in sync between the pt and en locales — the en copy had drifted to a busca-desktop GIF that was later dropped, so both locales now point at its static screenshot instead.
- Add a Playwright-based screenshot tool (`scripts/screenshots/`) that captures desktop + mobile screenshots of the published lab apps (splitout, sheet-budget, home-stock, meta-board, syncr) and writes them into `public/images/<id>/`, following the existing `<prefix>-<name>-<viewport>.png` naming convention. Auth-gated apps reuse a one-time saved login session (`npm run screenshots:login -- <id>`) instead of logging in on every run. Run via `npm run screenshots [-- <id>]`. The login helper launches the real installed Edge with its automation fingerprint hidden, since Google's OAuth login otherwise rejects the default Playwright Chromium as an unsafe/automated browser. Search-style screens (that would otherwise screenshot empty) use new `fill`/`press` steps to type a query and, where needed, submit it before capturing — wired up for home-stock's and syncr's search pages. Also hides shadcn/ui Sonner toasts (PWA "works offline" notices, save confirmations, etc.) via injected CSS before every screenshot, since every lab app uses the same toast library. Both the login helper and the capture script now accept `<id> <url> [paths...]` for a repo with no entry in `targets.mjs` yet — login saves its session, and capture takes plain-navigation screenshots of the given routes (`/` by default) — so a brand-new repo doesn't have to wait for its routes to be fully mapped to get usable prints. That URL only needs to be typed once — it's now remembered in a git-tracked `known-urls.json` sidecar (`knownUrls.mjs`), so later `npm run screenshots:login -- <id>` / `npm run screenshots -- <id>` calls for the same id don't need to repeat it. Added full `targets.mjs` entries (routes + click-through steps, no more ad-hoc capture) for Pokémon World, Scriptorium, Impostor, and Stop! Adedanha — the latter two are fully offline single-page games (`requiresAuth: false`) whose "screens" are JS-toggled state, not real routes, so their steps click through the actual play flow (add players/reveal for Impostor; setup/letter/round/scoring for Stop!, including a full 3-round playthrough to reach the final ranking screen). Also resolved the three previously-`todo` detail screens now that their click selectors are known: home-stock's `item-details` (first inventory card), meta-board's `board-detail` (first board's overlay button), and splitout's `consolidar-resultado` (select two rolês then confirm). A `pages` entry can now set `gif: true` to record a scrolling GIF instead of a static screenshot, for pages too tall to show their content in one viewport-height print — Playwright records video while the page smooth-scrolls top to bottom, then `gif.mjs` converts it with `ffmpeg-static` (a bundled ffmpeg binary, no system install needed) using a two-pass generated palette for size/quality. Defaults (640px wide, 6fps, 96-color palette, plus a slow scroll pace with dwell pauses at the top, each scroll step, and the end) favor a readable, print-like scroll over a tiny file size; override per shot (`gif: { width, fps, maxColors, scrollFraction, scrollPauseMs, startPauseMs, endPauseMs }`) when a screen needs more fidelity or a different pace. `runStep`/`hideToasts` extracted from `capture.mjs` into a new shared `pageSteps.mjs` so both capture modes use the same `steps` vocabulary. Fixed the recorded GIF opening on a blank/loading frame: Playwright's video starts recording the instant the page is created, and a first attempt at trimming that lead-in by timing elapsed-since-page-created against `Date.now()` landed the cut up to ~1s off (confirmed by extracting frames — the "settled" wall-clock offset wasn't reliably anchored to the video's own internal clock that early on). Recomputed the trim from the *end* instead: `postSettleSeconds` (settle → `context.close()`) is measured entirely within one process clock, and gets subtracted from the video's real duration (read by parsing `ffmpeg -f null -`'s stderr banner, since `ffmpeg-static` doesn't ship `ffprobe`) — lands the cut exactly at "settled" regardless of the video's own t=0. Wired `gif: true` into `syncr` (home, busca), `pokemon-world` (pokedex, shop), `scriptorium` (dashboard), and `impostor` (categories) in `targets.mjs`, and regenerated Syncr's screenshots with the fix.

## [2026-08-28]

### Added
- Add Splitout lab (group expense splitting app) with a full documentation page, following the same detail-page pattern as Home Stock: hero, concept, features, screenshots, architecture, and tech stack, in both pt and en locales, using the app's real logo and screenshots. Includes a dedicated mobile screenshots section (phone-shaped thumbnails) alongside the desktop grid.

### Changed
- Turn the shared image lightbox into a carousel: screenshots inside the same gallery (`.screenshots-grid`, `.mobile-grid`, `.featured-screenshot-wrap`, or any `data-lightbox-group` wrapper) now navigate as a group via prev/next arrows, arrow-key shortcuts, a position counter, and touch swipe, instead of requiring the user to close and reopen the lightbox for every image.
