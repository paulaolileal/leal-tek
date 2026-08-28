#!/usr/bin/env node
// Captures desktop + mobile screenshots for the targets in targets.mjs and
// writes them to public/images/<target.id>/. See targets.mjs for the config
// format and scripts/screenshots/README.md for usage.
//
// Usage:
//   node scripts/screenshots/capture.mjs             # all targets
//   node scripts/screenshots/capture.mjs splitout     # one target

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { targets } from './targets.mjs';
import { VIEWPORTS } from './viewports.mjs';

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
        `  pulado: sem sessão salva. Rode "npm run screenshots:login -- ${target.id}" primeiro.`,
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

        const fileName = `${target.prefix}-${shot.name}-${viewportKey}.png`;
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

async function main() {
  const requestedId = process.argv[2];
  const list = requestedId ? targets.filter((t) => t.id === requestedId) : targets;

  if (list.length === 0) {
    console.error(
      `Nenhum target "${requestedId}". Disponíveis: ${targets.map((t) => t.id).join(', ')}`,
    );
    process.exitCode = 1;
    return;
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
