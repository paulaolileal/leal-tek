#!/usr/bin/env node
// Captures desktop + mobile screenshots for the targets in targets.mjs and
// writes them to public/images/<target.id>/. See targets.mjs for the config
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

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const authDir = path.join(__dirname, '.auth');
const publicImagesDir = path.join(__dirname, '..', '..', 'public', 'images');

// All the lab apps use shadcn/ui's Sonner for toasts (PWA "works offline"
// notices, save confirmations, etc.) — transient UI that has no business in
// a documentation screenshot. Hidden via CSS (not dismissed) so it doesn't
// matter whether a toast fires before or after this runs.
const HIDE_TOASTS_CSS = '[data-sonner-toaster] { display: none !important; }';

async function hideToasts(page) {
  await page.addStyleTag({ content: HIDE_TOASTS_CSS }).catch(() => {});
}

async function runStep(page, target, step) {
  if (step.goto) {
    await page.goto(target.baseUrl + step.goto, { waitUntil: 'networkidle' });
    await hideToasts(page);
  } else if (step.click) {
    await page.click(step.click);
  } else if (step.clickRole) {
    await page.getByRole(step.clickRole.role, { name: step.clickRole.name }).click();
  } else if (step.fill) {
    await page.fill(step.fill.selector, step.fill.text);
  } else if (step.press) {
    await page.press(step.press.selector, step.press.key);
  } else if (step.waitForSelector) {
    await page.waitForSelector(step.waitForSelector);
  } else if (step.waitForTimeout) {
    await page.waitForTimeout(step.waitForTimeout);
  } else {
    throw new Error(`Unknown step: ${JSON.stringify(step)}`);
  }
}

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

  const outDir = path.join(publicImagesDir, target.id);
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
