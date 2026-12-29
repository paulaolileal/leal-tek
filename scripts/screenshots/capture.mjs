#!/usr/bin/env node
// Captures desktop + mobile screenshots for the targets in targets.mjs and
// writes them to src/assets/images/<target.id>/. See targets.mjs for the config
// format and scripts/screenshots/README.md for usage.
//
// Usage:
//   node scripts/screenshots/capture.mjs                          # all targets in targets.mjs
//   node scripts/screenshots/capture.mjs splitout                 # one target from targets.mjs
//   node scripts/screenshots/capture.mjs pokemon-world [https://pokemon.lealtek.com] [/rota1 /rota2 ...]
//     ^ ad-hoc: works for a repo not in targets.mjs yet, as long as its
//       session was saved (screenshots:login). The URL only needs to be
//       typed once — login.mjs/capture.mjs remember it in known-urls.json.
//       Defaults to just "/" when no routes are given. Screens needing
//       clicks/typing/tabs still need a real target in targets.mjs — this
//       is the plain-navigation fallback.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { targets } from './targets.mjs';
import { VIEWPORTS } from './viewports.mjs';
import { loadKnownUrls, rememberUrl } from './knownUrls.mjs';
import { runStep, hideToasts } from './pageSteps.mjs';
import { captureVideoShot } from './video.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const authDir = path.join(__dirname, '.auth');
const imagesDir = path.join(__dirname, '..', '..', 'src', 'assets', 'images');

async function captureTarget(browser, target) {
  console.log(`\n=== ${target.name} (${target.id}) ===`);

  let storageState;
  if (target.requiresAuth) {
    const authPath = path.join(authDir, `${target.id}.json`);
    if (!fs.existsSync(authPath)) {
      console.warn(
        `  pulado: sem sessão salva. Rode "npm run screenshots:login -- ${target.id}` +
          `${target.adHoc ? ` ${target.baseUrl}` : ''}" primeiro.`,
      );
      return;
    }
    storageState = authPath;
  }

  const outDir = path.join(imagesDir, target.id);
  fs.mkdirSync(outDir, { recursive: true });

  for (const [viewportKey, viewport] of Object.entries(VIEWPORTS)) {
    const context = await browser.newContext({ viewport, storageState });
    const page = await context.newPage();

    for (const shot of target.pages) {
      if (shot.only && !shot.only.includes(viewportKey)) continue;

      if (shot.todo) {
        console.warn(`  TODO pulado: ${shot.name} — ${shot.todo}`);
        continue;
      }

      try {
        if (shot.video) {
          // Scrolling videos need their own recordVideo-enabled context (that
          // option can't be added to one already open), so this delegates
          // the whole navigate→steps→scroll→convert flow to video.mjs instead
          // of reusing the shared `page` below.
          const fileName = `${target.prefix ?? target.id}-${shot.name}-${viewportKey}.mp4`;
          await captureVideoShot({ browser, target, shot, viewport, storageState, outDir, fileName });
          console.log(`  ok: ${fileName}`);
          continue;
        }

        await page.goto(target.baseUrl + shot.path, { waitUntil: 'networkidle' });
        await hideToasts(page);
        for (const step of shot.steps ?? []) {
          await runStep(page, target, step);
        }
        if (shot.waitForSelector) {
          await page.waitForSelector(shot.waitForSelector);
        }
        await page.waitForTimeout(shot.settleMs ?? 400); // let animations/fonts settle

        const fileName = `${target.prefix ?? target.id}-${shot.name}-${viewportKey}.png`;
        await page.screenshot({
          path: path.join(outDir, fileName),
          fullPage: shot.fullPage ?? false,
        });
        console.log(`  ok: ${fileName}`);
      } catch (err) {
        console.error(`  falhou: ${shot.name} (${viewportKey}) — ${err.message}`);
      }
    }

    await context.close();
  }
}

function pathToName(routePath) {
  const slug = routePath
    .replace(/^\/+|\/+$/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .toLowerCase();
  return slug || 'home';
}

function buildAdHocTarget(id, url, routePaths) {
  const paths = routePaths.length > 0 ? routePaths : ['/'];
  return {
    id,
    name: id,
    baseUrl: url,
    requiresAuth: true,
    adHoc: true,
    pages: paths.map((p) => ({ name: pathToName(p), path: p })),
  };
}

async function main() {
  const [requestedId, ...rest] = process.argv.slice(2);
  // The URL is optional past the id (it may already be remembered in
  // known-urls.json) — only treat the next arg as a URL if it looks like
  // one, otherwise everything after the id is route paths.
  const hasUrlArg = /^https?:\/\//.test(rest[0] ?? '');
  const urlArg = hasUrlArg ? rest[0] : undefined;
  const pathArgs = hasUrlArg ? rest.slice(1) : rest;

  let list;

  if (!requestedId) {
    list = targets;
  } else {
    let target = targets.find((t) => t.id === requestedId);
    if (target && urlArg) {
      target = { ...target, baseUrl: urlArg };
    } else if (!target) {
      const url = urlArg ?? loadKnownUrls()[requestedId];
      if (!url) {
        console.error(
          `Nenhum target "${requestedId}" em targets.mjs nem em known-urls.json. Disponíveis: ${targets.map((t) => t.id).join(', ')}\n` +
            `Para um repo novo, passe a URL: npm run screenshots -- ${requestedId} https://...`,
        );
        process.exitCode = 1;
        return;
      }
      if (urlArg) rememberUrl(requestedId, urlArg);
      target = buildAdHocTarget(requestedId, url, pathArgs);
      console.log(
        `"${requestedId}" não está em targets.mjs — capturando ad-hoc de ${url} ` +
          `(rotas: ${target.pages.map((p) => p.path).join(', ')}).`,
      );
    }
    list = [target];
  }

  const browser = await chromium.launch();
  try {
    for (const target of list) {
      await captureTarget(browser, target);
    }
  } finally {
    await browser.close();
  }
}

main();
