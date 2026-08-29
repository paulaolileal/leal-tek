# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added
- Add a Playwright-based screenshot tool (`scripts/screenshots/`) that captures desktop + mobile screenshots of the published lab apps (splitout, sheet-budget, home-stock, meta-board, syncr) and writes them into `public/images/<id>/`, following the existing `<prefix>-<name>-<viewport>.png` naming convention. Auth-gated apps reuse a one-time saved login session (`npm run screenshots:login -- <id>`) instead of logging in on every run. Run via `npm run screenshots [-- <id>]`. The login helper launches the real installed Edge with its automation fingerprint hidden, since Google's OAuth login otherwise rejects the default Playwright Chromium as an unsafe/automated browser. Search-style screens (that would otherwise screenshot empty) use new `fill`/`press` steps to type a query and, where needed, submit it before capturing — wired up for home-stock's and syncr's search pages. Also hides shadcn/ui Sonner toasts (PWA "works offline" notices, save confirmations, etc.) via injected CSS before every screenshot, since every lab app uses the same toast library. Both the login helper and the capture script now accept `<id> <url> [paths...]` for a repo with no entry in `targets.mjs` yet — login saves its session, and capture takes plain-navigation screenshots of the given routes (`/` by default) — so a brand-new repo doesn't have to wait for its routes to be fully mapped to get usable prints. That URL only needs to be typed once — it's now remembered in a git-tracked `known-urls.json` sidecar (`knownUrls.mjs`), so later `npm run screenshots:login -- <id>` / `npm run screenshots -- <id>` calls for the same id don't need to repeat it. Added full `targets.mjs` entries (routes + click-through steps, no more ad-hoc capture) for Pokémon World, Scriptorium, Impostor, and Stop! Adedanha — the latter two are fully offline single-page games (`requiresAuth: false`) whose "screens" are JS-toggled state, not real routes, so their steps click through the actual play flow (add players/reveal for Impostor; setup/letter/round/scoring for Stop!, including a full 3-round playthrough to reach the final ranking screen). Also resolved the three previously-`todo` detail screens now that their click selectors are known: home-stock's `item-details` (first inventory card), meta-board's `board-detail` (first board's overlay button), and splitout's `consolidar-resultado` (select two rolês then confirm).

## [2026-08-28]

### Added
- Add Splitout lab (group expense splitting app) with a full documentation page, following the same detail-page pattern as Home Stock: hero, concept, features, screenshots, architecture, and tech stack, in both pt and en locales, using the app's real logo and screenshots. Includes a dedicated mobile screenshots section (phone-shaped thumbnails) alongside the desktop grid.

### Changed
- Turn the shared image lightbox into a carousel: screenshots inside the same gallery (`.screenshots-grid`, `.mobile-grid`, `.featured-screenshot-wrap`, or any `data-lightbox-group` wrapper) now navigate as a group via prev/next arrows, arrow-key shortcuts, a position counter, and touch swipe, instead of requiring the user to close and reopen the lightbox for every image.
