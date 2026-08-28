#!/usr/bin/env node
// One-time login helper: opens a real (headed) browser on the target's
// site, lets you log in by hand, then saves the session (cookies +
// localStorage) to .auth/<id>.json so capture.mjs can reuse it without
// logging in again. Re-run whenever a saved session expires.
//
// Usage:
//   node scripts/screenshots/login.mjs splitout

import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { targets } from './targets.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const authDir = path.join(__dirname, '.auth');

async function main() {
  const id = process.argv[2];
  const target = targets.find((t) => t.id === id);

  if (!target) {
    console.error(`Target "${id}" não encontrado. Disponíveis: ${targets.map((t) => t.id).join(', ')}`);
    process.exitCode = 1;
    return;
  }
  if (!target.requiresAuth) {
    console.error(`"${id}" não está marcado como requiresAuth em targets.mjs — não precisa de login salvo.`);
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
