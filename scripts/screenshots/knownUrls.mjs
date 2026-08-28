// Tiny id -> baseUrl bookkeeping for repos not (yet) in targets.mjs.
//
// login.mjs and capture.mjs both accept an explicit URL for an
// unregistered id; the first time you give one, it's remembered here so
// you don't have to repeat it on every later `npm run screenshots -- <id>`.
// This is deliberately a plain JSON sidecar rather than something that
// writes into targets.mjs — that file is hand-authored (routes, click
// steps, comments per lab), and auto-editing it risks mangling it. Once a
// repo is ready for a real target (routes mapped, etc.), add it to
// targets.mjs — it's checked first, so this file is just a bootstrap.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FILE_PATH = path.join(__dirname, 'known-urls.json');

export function loadKnownUrls() {
  try {
    return JSON.parse(fs.readFileSync(FILE_PATH, 'utf8'));
  } catch {
    return {};
  }
}

export function rememberUrl(id, url) {
  const known = loadKnownUrls();
  if (known[id] === url) return;
  known[id] = url;
  fs.writeFileSync(FILE_PATH, JSON.stringify(known, null, 2) + '\n');
}
