#!/usr/bin/env node
// One-time login helper: opens a real (headed) browser on the target's
// site, lets you log in by hand, then saves the session (cookies +
// localStorage) to .auth/<id>.json so capture.mjs can reuse it without
// logging in again. Re-run whenever a saved session expires.
//
// Usage:
//   node scripts/screenshots/login.mjs splitout
//   node scripts/screenshots/login.mjs pokemon-world https://pokemon.lealtek.com
//   node scripts/screenshots/login.mjs pokemon-world   (after the URL was given once — see known-urls.json)
//
// The second form works for any repo, even one with no entry in
// targets.mjs yet — the session is saved under that id regardless, ready
// for whenever a full target (with its pages/routes) gets added. The URL
// is also remembered in known-urls.json, so later runs (here or in
// capture.mjs) don't need to repeat it.

import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { targets } from './targets.mjs';
import { loadKnownUrls, rememberUrl } from './knownUrls.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const authDir = path.join(__dirname, '.auth');

async function main() {
  const id = process.argv[2];
  const urlArg = process.argv[3];
  let target = targets.find((t) => t.id === id);

  if (!id) {
    console.error('Uso: node scripts/screenshots/login.mjs <id> [url]');
    process.exitCode = 1;
    return;
  }

  if (!target) {
    const url = urlArg ?? loadKnownUrls()[id];
    if (!url) {
      console.error(
        `"${id}" não está em targets.mjs nem em known-urls.json ainda. Passe a URL publicada: ` +
          `npm run screenshots:login -- ${id} https://...`,
      );
      process.exitCode = 1;
      return;
    }
    target = { id, name: id, baseUrl: url, requiresAuth: true };
    rememberUrl(id, url);
    console.log(`"${id}" ainda não está em targets.mjs — logando ad-hoc em ${url}.`);
    console.log('A sessão fica salva; adicione um target completo (rotas etc.) quando for gerar os prints de verdade.');
  } else if (urlArg && urlArg !== target.baseUrl) {
    console.log(`Usando a URL informada (${urlArg}) em vez de ${target.baseUrl}, cadastrada em targets.mjs.`);
    target = { ...target, baseUrl: urlArg };
  }

  if (target.requiresAuth === false) {
    console.error(`"${id}" está marcado como requiresAuth: false em targets.mjs — não precisa de login salvo.`);
    process.exitCode = 1;
    return;
  }

  fs.mkdirSync(authDir, { recursive: true });

  // Google's OAuth login blocks the default Playwright Chromium with
  // "this browser or app may not be secure" — it detects the
  // CDP-automation fingerprint (navigator.webdriver, the
  // --enable-automation flag). Launching the real, installed Edge and
  // stripping those tells is enough to pass through normally.
  const browser = await chromium.launch({
    channel: 'msedge',
    headless: false,
    args: ['--disable-blink-features=AutomationControlled'],
    ignoreDefaultArgs: ['--enable-automation'],
  });
  const context = await browser.newContext({ viewport: null });
  await context.addInitScript(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => undefined });
  });
  const page = await context.newPage();
  await page.goto(target.baseUrl);

  console.log(`\nUma janela do navegador abriu em ${target.baseUrl}.`);
  console.log(`Faça o login normalmente (inclusive fluxo de OAuth do Google, se houver).`);

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  await rl.question('Quando estiver logado e vendo o app, volte aqui e pressione Enter... ');
  rl.close();

  const authPath = path.join(authDir, `${id}.json`);
  await context.storageState({ path: authPath });
  await browser.close();

  console.log(`Sessão salva em scripts/screenshots/.auth/${id}.json`);
  console.log(`Agora rode: npm run screenshots -- ${id}`);
}

main();
