// Records a scrolling GIF for a single `pages` entry in targets.mjs.
//
// Used by capture.mjs when a shot has `gif: true` (or `gif: { ...options }`
// to override the defaults below) instead of a plain screenshot. Playwright
// records video while the page is smooth-scrolled from top to bottom, then
// ffmpeg converts that video to a GIF with a two-pass generated palette
// (palettegen/paletteuse) — much smaller and cleaner than a naive per-frame
// GIF encode.
//
// Requires the target's own storageState/steps to already be resolved by
// the caller (capture.mjs) — this module only owns the record→scroll→
// convert mechanics.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import ffmpegPath from 'ffmpeg-static';
import { runStep, hideToasts } from './pageSteps.mjs';

const execFileAsync = promisify(execFile);

const GIF_DEFAULTS = {
  fps: 6,
  scrollFraction: 0.85, // how much of the viewport height to scroll per step
  scrollPauseMs: 350, // time to let each scroll step + lazy-loaded content settle
  endPauseMs: 700, // pause on the final scroll position before the GIF ends
  // Kept well below the desktop/mobile viewport widths on purpose — an
  // uncapped GIF of a full desktop scroll easily lands 5-10MB+ (tested),
  // which is too heavy for a site asset. 640px + 96 colors keeps a ~7-8s
  // scroll under ~2MB while staying readable at the thumbnail sizes the
  // screenshot grids actually render these at. Override per-shot for a
  // screen that needs more fidelity (e.g. `gif: { width: 960 }`).
  width: 640,
  maxColors: 96,
};

function resolveGifOptions(shot) {
  const overrides = shot.gif === true ? {} : shot.gif;
  return { ...GIF_DEFAULTS, ...overrides };
}

async function scrollToBottom(page, viewport, { scrollFraction, scrollPauseMs }) {
  const scrollHeight = await page.evaluate(() => document.body.scrollHeight);
  const maxScroll = scrollHeight - viewport.height;
  const scrollStep = Math.round(viewport.height * scrollFraction);

  let scrolled = 0;
  while (scrolled < maxScroll) {
    scrolled = Math.min(scrolled + scrollStep, maxScroll);
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'smooth' }), scrolled);
    await page.waitForTimeout(scrollPauseMs);
  }
}

async function convertVideoToGif(videoPath, gifPath, { fps, width, maxColors }) {
  const scaleFilter = width ? `scale=${width}:-1:flags=lanczos,` : '';
  // Two-pass palette (generate from the actual frames, then reuse it) keeps
  // GIF size/banding far better than ffmpeg's default fixed palette.
  const filters =
    `fps=${fps},${scaleFilter}split[s0][s1];` +
    `[s0]palettegen=stats_mode=diff:max_colors=${maxColors}[p];` +
    `[s1][p]paletteuse=dither=bayer`;
  await execFileAsync(ffmpegPath, ['-y', '-i', videoPath, '-vf', filters, '-loop', '0', gifPath]);
}

export async function captureGifShot({ browser, target, shot, viewport, storageState, outDir, fileName }) {
  const opts = resolveGifOptions(shot);
  const videoDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lealtek-gif-'));

  const context = await browser.newContext({ viewport, storageState, recordVideo: { dir: videoDir, size: viewport } });
  const page = await context.newPage();

  let videoPath;
  try {
    await page.goto(target.baseUrl + shot.path, { waitUntil: 'networkidle' });
    await hideToasts(page);
    for (const step of shot.steps ?? []) {
      await runStep(page, target, step);
    }
    if (shot.waitForSelector) {
      await page.waitForSelector(shot.waitForSelector);
    }
    await page.waitForTimeout(shot.settleMs ?? 400);

    await scrollToBottom(page, viewport, opts);
    await page.waitForTimeout(opts.endPauseMs);

    const video = page.video();
    await context.close(); // finalizes the video file
    videoPath = await video.path();
  } catch (err) {
    await context.close().catch(() => {});
    throw err;
  }

  try {
    await convertVideoToGif(videoPath, path.join(outDir, fileName), opts);
  } finally {
    fs.rmSync(videoDir, { recursive: true, force: true });
  }
}
