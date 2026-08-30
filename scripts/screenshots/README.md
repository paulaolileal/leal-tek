---
title: Screenshot Tool
tags: [tooling, screenshots, playwright, labs]
date: 2026-08-28
---

# Screenshot tool

Captures desktop + mobile screenshots of the published lab apps
(`*.lealtek.com`) with Playwright and writes them straight into
`public/images/<id>/`, following the naming convention already used by
`src/data/labs.ts`: `<prefix>-<name>-<desktop|mobile>.png`.

## First-time setup

Chromium is already installed via `npx playwright install chromium`
(run once per machine — not needed again unless Playwright is reinstalled).

## Usage

1. **Log in once per app** (saves cookies/localStorage to
   `scripts/screenshots/.auth/<id>.json`, git-ignored):
   ```bash
   npm run screenshots:login -- splitout
   ```
   A real browser window opens on the app's URL. Log in by hand (Google
   OAuth included), come back to the terminal, press Enter. Re-run this
   whenever a saved session expires (capture.mjs will tell you when it's
   missing).

   Works for **any** repo, not just the ones already in `targets.mjs` — pass
   the published URL as a second argument and it saves the session under
   that id anyway:
   ```bash
   npm run screenshots:login -- pokemon-world https://pokemon.lealtek.com
   ```
   The session sits there ready for whenever a full target (routes, pages)
   gets added below — you don't need to wait for that to log in. The URL
   only needs to be typed this once: it's remembered in `known-urls.json`
   (git-tracked, just id → URL — see `knownUrls.mjs`), so `npm run
   screenshots:login -- pokemon-world` (no URL) works from then on too.

2. **Capture screenshots**:
   ```bash
   npm run screenshots -- splitout   # one target from targets.mjs
   npm run screenshots               # all targets in targets.mjs
   ```
   Output lands in `public/images/<id>/`, overwriting existing files with
   the same name — re-run any time the app's UI changes to refresh the
   site's screenshots.

   Also works ad-hoc for a repo not in `targets.mjs` yet, same as login —
   give the URL once (or skip it if login.mjs already remembered it) and,
   optionally, which routes to capture (defaults to just `/`):
   ```bash
   npm run screenshots -- pokemon-world https://pokemon.lealtek.com /home /battle
   npm run screenshots -- pokemon-world /home /battle   # URL already known
   ```
   This only does plain navigation + screenshot at both viewports, filed as
   `<id>-<route>-<viewport>.png` — no clicks, typing, or tabs. A screen that
   needs those (or a nicer file prefix) still wants a real entry below.

## Adding or fixing a target

Edit `targets.mjs` — each target is `{ id, name, prefix, baseUrl,
requiresAuth, pages }`. Each entry in `pages` navigates to `baseUrl + path`,
runs optional `steps` (click/wait), then screenshots at every viewport in
`viewports.mjs`. See the comments at the top of `targets.mjs` for the full
steps vocabulary.

### Scrolling GIFs for long pages

A page too tall for a single viewport-height screenshot to show its content
can capture a scrolling GIF instead — add `gif: true` to that `pages` entry:

```js
{ name: 'dashboard', path: '/dashboard', gif: true }
```

This records the page (via Playwright's video capture) while it's
smooth-scrolled from top to bottom, then converts it to an optimized GIF
with ffmpeg (`gif.mjs`, using `ffmpeg-static` — no system ffmpeg install
needed). Output follows the same naming as screenshots, just
`<prefix>-<name>-<viewport>.gif` instead of `.png`.

Defaults (`GIF_DEFAULTS` in `gif.mjs`) are tuned for readability first (slow,
deliberate scroll with a dwell pause at the top, each step and the end) and
file size second — 640px wide, 6fps, 96-color palette. Override per shot when
a screen needs more fidelity, or a faster/slower pace:

```js
{ name: 'dashboard', path: '/dashboard', gif: { width: 960, fps: 10 } }
```

Add the resulting `.gif` path to the lab's `screenshots` array in
`src/data/*.ts` same as any `.png` — the screenshot grids just render
whatever's in that array as an `<img>`, GIF included.

Omit `requiresAuth` (or set it to `false`) for apps with no login/session —
e.g. Impostor and Stop! Adedanha are fully offline, single-page games where
every "route" is really a JS-toggled screen reached by clicking through the
real user flow from `/`, not a URL.

Some screens need a real record id (a specific rolê, board, product) that
only exists in your own account data — those are left as `todo` entries so
the tool doesn't guess a wrong selector. Fill in a hardcoded `path` (e.g.
`/role/abc123`) or a `click` step once you know it, and drop `todo`.

Promoting a repo from `known-urls.json` (ad-hoc) to a full `targets.mjs`
entry: copy its `baseUrl` over, flesh out `pages` with real routes/steps,
then remove its line from `known-urls.json` — `targets.mjs` is checked
first either way, so leaving it isn't harmful, just redundant.

## Notes

- Targets capture from the **published** app (`demoUrl`), not a local dev
  server — keeps this tool decoupled from each sibling project's own setup.
- After refreshing screenshots for a lab, update its `screenshots` array in
  `src/data/labs.ts` (or `products.ts`/`games.ts`) if filenames changed.
