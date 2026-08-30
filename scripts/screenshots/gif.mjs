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
  scrollFraction: 0.5, // how much of the viewport height to scroll per step — smaller = more, gentler steps
  scrollPauseMs: 900, // dwell time on each scroll step so its content is actually readable, not a blur
  startPauseMs: 700, // dwell time on the very first frame (top of page) before scrolling starts
  endPauseMs: 900, // dwell time on the final scroll position before the GIF ends
  // Kept well below the desktop/mobile viewport widths on purpose — an
  // uncapped GIF of a full desktop scroll easily lands 5-10MB+ (tested),
  // which is too heavy for a site asset. 640px + 96 colors keeps a typical
  // scroll's file size reasonable while staying readable at the thumbnail
  // sizes the screenshot grids actually render these at. The slower pacing
  // above trades a bit more file size for a GIF people can actually read —
  // if a specific shot ends up too heavy, override `fps` or `maxColors`
  // down per-shot rather than speeding the scroll back up.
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

// ffmpeg-static ships ffmpeg but not ffprobe, so duration is read by parsing
// ffmpeg's own stderr banner (it always prints "Duration: HH:MM:SS.cc" for
// any input) rather than pulling in a second binary. `-f null -` decodes
// the whole stream and exits 0, but a bad input would exit non-zero — the
// banner shows up on stderr either way, so both outcomes are parsed the
// same way.
async function getVideoDurationSeconds(videoPath) {
  const result = await execFileAsync(ffmpegPath, ['-i', videoPath, '-f', 'null', '-']).catch((err) => err);
  const match = /Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/.exec(result.stderr ?? '');
  if (!match) {
    throw new Error(`Could not read duration from ffmpeg output for ${videoPath}`);
  }
  const [, h, m, s] = match;
  return Number(h) * 3600 + Number(m) * 60 + Number(s);
}

async function convertVideoToGif(videoPath, gifPath, { fps, width, maxColors, trimSeconds }) {
  const scaleFilter = width ? `scale=${width}:-1:flags=lanczos,` : '';
  // Two-pass palette (generate from the actual frames, then reuse it) keeps
  // GIF size/banding far better than ffmpeg's default fixed palette.
  const filters =
    `fps=${fps},${scaleFilter}split[s0][s1];` +
    `[s0]palettegen=stats_mode=diff:max_colors=${maxColors}[p];` +
    `[s1][p]paletteuse=dither=bayer`;
  // -ss *after* -i does an accurate (decode-and-drop) seek rather than a
  // fast keyframe-snap one — worth the extra cost on these few-second clips
  // so the cut lands exactly where the caller measured "settled", instead
  // of rounding to whatever keyframe VP8 happened to place nearby.
  await execFileAsync(ffmpegPath, [
    '-y',
    '-i',
    videoPath,
    '-ss',
    String(trimSeconds),
    '-vf',
    filters,
    '-loop',
    '0',
    gifPath,
  ]);
}

export async function captureGifShot({ browser, target, shot, viewport, storageState, outDir, fileName }) {
  const opts = resolveGifOptions(shot);
  const videoDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lealtek-gif-'));

  const context = await browser.newContext({ viewport, storageState, recordVideo: { dir: videoDir, size: viewport } });
  const page = await context.newPage();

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

    // Playwright's video starts recording when the page is created, so the
    // raw clip opens on the blank/loading tab, and its internal clock isn't
    // reliably anchored to this process's Date.now() from that early a
    // point — a trim computed from the *start* (elapsed-since-page-created)
    // measured up to ~1s off in practice. Anchoring from the *end* instead
    // sidesteps that: `postSettleSeconds` is measured entirely within this
    // process's clock (settle → context.close()), and the real video
    // duration comes from the file itself, so subtracting one from the
    // other lands the cut exactly where "settled" happened regardless of
    // when the video's own t=0 actually was.
    const settledAt = Date.now();

    await page.waitForTimeout(opts.startPauseMs);
    await scrollToBottom(page, viewport, opts);
    await page.waitForTimeout(opts.endPauseMs);

    const video = page.video();
    await context.close(); // finalizes the video file
    const postSettleSeconds = (Date.now() - settledAt) / 1000;
    const videoPath = await video.path();

    const durationSeconds = await getVideoDurationSeconds(videoPath);
    const trimSeconds = Math.max(0, durationSeconds - postSettleSeconds - 0.1);

    try {
      await convertVideoToGif(videoPath, path.join(outDir, fileName), { ...opts, trimSeconds });
    } finally {
      fs.rmSync(videoDir, { recursive: true, force: true });
    }
  } catch (err) {
    await context.close().catch(() => {});
    fs.rmSync(videoDir, { recursive: true, force: true });
    throw err;
  }
}
