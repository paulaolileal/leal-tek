// Screenshot targets for the labs documented on lealtek.com.
//
// Each target maps to a `LabProject`/`Product`/`Game` id in src/data/*.ts.
// `capture.mjs` visits `baseUrl + path` for every entry in `pages`, runs any
// extra `steps`, then screenshots at each viewport in viewports.mjs. Output
// goes to src/assets/images/<id>/<prefix>-<name>-<viewport>.png — update the
// `screenshots` array in src/data/*.ts to point at new files if you rename
// or add entries here.
//
// `requiresAuth: true` means capture.mjs needs a saved session first:
//   npm run screenshots:login -- <id>
//
// Steps vocabulary (see runStep in pageSteps.mjs):
//   { goto: '/path' }                          navigate (relative to baseUrl)
//   { click: 'css selector' }                  page.click()
//   { clickRole: { role: 'tab', name: 'X' } }  page.getByRole(role, { name }).click()
//   { fill: { selector: 'css selector', text: 'X' } }  page.fill() — type into a field
//   { press: { selector: 'css selector', key: 'Enter' } }  page.press() — e.g. submit a search
//   { waitForSelector: 'css selector' }
//   { waitForTimeout: ms }
//
// A `pages` entry with `video: true` records a scrolling MP4 instead of a
// static screenshot (top to bottom, smooth-scrolled) — output goes to the
// same <prefix>-<name>-<viewport>.mp4 naming, plus a -poster.jpg, via
// video.mjs. Use it for pages long enough that a single viewport-tall
// screenshot doesn't show the content. `video: { maxWidth, fps, crf,
// scrollFraction, scrollPauseMs, startPauseMs, endPauseMs }` overrides
// video.mjs's defaults (tuned for a slow, readable scroll) per shot.
//
// Search screens usually need a `fill` (+ `press: { key: 'Enter' }` if the
// results only load after submitting, not just on keystroke) so the print
// isn't just an empty state — see home-stock's and syncr's "busca"/"search"
// pages below for both variants.
//
// A `pages` entry with `todo: '...'` is skipped with a warning — it marks a
// screen that needs data-specific info (a real record id) or a UI flow this
// config doesn't encode yet. Fill in `path`/`steps` and drop `todo` once you
// know the selector/route.

export const targets = [
  {
    id: 'splitout',
    name: 'Splitout',
    prefix: 'sp',
    baseUrl: 'https://split.lealtek.com',
    requiresAuth: true,
    pages: [
      { name: 'roles', path: '/' },
      { name: 'novo-role', path: '/role/novo' },
      { name: 'pessoas', path: '/pessoas' },
      {
        // Opens the first rolê from the list, which lands on the
        // "Despesas" tab by default (see PartyPage.tsx).
        name: 'despesas',
        path: '/',
        steps: [{ click: 'a[href^="/role/"]' }],
      },
      {
        // Same page, switched to the "Rolê acertado" tab.
        name: 'acerto',
        path: '/',
        steps: [
          { click: 'a[href^="/role/"]' },
          { clickRole: { role: 'tab', name: 'Rolê acertado' } },
        ],
      },
      { name: 'consolidar', path: '/consolidado' },
      {
        // Enters selection mode from the roles list, picks the first two
        // rolês, then confirms — same flow a user follows by hand.
        name: 'consolidar-resultado',
        path: '/',
        steps: [
          { click: 'button[title="Consolidar"]' },
          { click: 'li:nth-child(1) button[role="checkbox"]' },
          { click: 'li:nth-child(2) button[role="checkbox"]' },
          { click: '.fixed.inset-x-0 button' },
        ],
      },
    ],
  },
  {
    id: 'sheet-budget',
    name: 'Sheet Budget',
    prefix: 'sb',
    baseUrl: 'https://budget.lealtek.com',
    requiresAuth: true,
    pages: [
      { name: 'dashboard', path: '/' },
      { name: 'lancamentos', path: '/transactions' },
      { name: 'receita', path: '/incomes' },
      { name: 'recorrencias', path: '/recurrences' },
      { name: 'cards', path: '/cards' },
      { name: 'planejamento', path: '/planning' },
      { name: 'configuracoes', path: '/settings' },
    ],
  },
  {
    id: 'home-stock',
    name: 'Home Stock',
    prefix: 'hs',
    baseUrl: 'https://stock.lealtek.com',
    requiresAuth: true,
    pages: [
      { name: 'inventario', path: '/' },
      {
        // Filters client-side as you type, no submit needed — a fill is enough.
        name: 'busca',
        path: '/buscar',
        steps: [
          { fill: { selector: 'input[placeholder="Café, arroz, papel..."]', text: 'arroz' } },
          { waitForTimeout: 300 },
        ],
      },
      { name: 'compras', path: '/compras' },
      { name: 'novo-produto', path: '/adicionar' },
      { name: 'ajustes', path: '/configuracoes' },
      {
        // ProductCard links to /produto/:id — open the first card in the
        // inventory list instead of hardcoding an id.
        name: 'item-details',
        path: '/',
        steps: [{ click: 'a[href^="/produto/"]' }],
      },
    ],
  },
  {
    id: 'meta-board',
    name: 'MetaBoard',
    prefix: 'mb',
    baseUrl: 'https://board.lealtek.com',
    requiresAuth: true,
    pages: [
      { name: 'boards', path: '/' },
      {
        // Board cards have no href (navigation is a click handler), but the
        // full-card overlay button carries a stable aria-label.
        name: 'board-detail',
        path: '/boards',
        steps: [{ click: 'button[aria-label^="Abrir "]' }],
      },
    ],
  },
  {
    id: 'syncr',
    name: 'Syncr',
    prefix: 'sy',
    baseUrl: 'https://syncr.lealtek.com',
    requiresAuth: true,
    pages: [
      { name: 'home', path: '/', video: true },
      { name: 'crates', path: '/crates' },
      { name: 'watchlist', path: '/crates/watchlist', video: true },
      { name: 'planner', path: '/planner', video: true },
      {
        // Results only load after the search form is submitted (it's driven
        // by a `?q=` URL param), so fill + Enter, then wait for the fetch.
        name: 'busca',
        path: '/search',
        video: true,
        steps: [
          {
            fill: {
              selector: 'input[placeholder="Buscar filmes, séries, jogos..."]',
              text: 'Pokemon',
            },
          },
          {
            press: {
              selector: 'input[placeholder="Buscar filmes, séries, jogos..."]',
              key: 'Enter',
            },
          },
          { waitForTimeout: 1200 },
        ],
      },
      { name: 'configuracoes', path: '/settings', video: true },
    ],
  },
  {
    id: 'pokemon-world',
    name: 'Pokémon World',
    baseUrl: 'https://pokemon.lealtek.com',
    requiresAuth: true,
    pages: [
      { name: 'login', path: '/auth' },
      { name: 'home', path: '/home' },
      { name: 'team', path: '/team' },
      {
        // TeamMemberCard links to /pokemon/$id — open the first team member
        // instead of hardcoding an owned-pokemon id.
        name: 'pokemon-detail',
        path: '/team',
        steps: [{ click: 'a[href^="/pokemon/"]' }],
      },
      { name: 'pokedex', path: '/pokedex', video: true },
      { name: 'shop', path: '/shop', video: true },
      { name: 'center', path: '/center' },
      { name: 'missions', path: '/missions' },
      { name: 'pvp', path: '/pvp' },
      { name: 'settings', path: '/settings' },
      {
        name: 'starter',
        path: '/starter',
        todo: 'only reachable for a trainer that has not picked a starter yet — redirects to /home otherwise',
      },
      {
        name: 'encounter',
        path: '/encounter',
        todo: 'needs a pending wild encounter in game-store (set by the wild-encounter-tick cron or walking around /home) — redirects to /home otherwise',
      },
      {
        name: 'capture',
        path: '/capture',
        todo: 'needs an active encounter in game-store — redirects to /home otherwise',
      },
      {
        name: 'battle',
        path: '/battle',
        todo: 'needs an active battle in game-store — redirects to /home otherwise',
      },
    ],
  },
  {
    id: 'scriptorium',
    name: 'Scriptorium',
    prefix: 'sc',
    baseUrl: 'https://scriba.lealtek.com',
    requiresAuth: true,
    pages: [
      { name: 'login', path: '/login' },
      { name: 'dashboard', path: '/dashboard', video: true },
      {
        // DocCard has no href (click handler on the card), so open the
        // first card in the "Recentes" section instead of hardcoding a
        // document id.
        name: 'editor',
        path: '/dashboard',
        video: true,
        steps: [{ click: 'section:nth-of-type(1) .grid > div:nth-child(1)' }],
      },
      {
        // The editor links to /review/$docId once opened.
        name: 'review',
        path: '/dashboard',
        video: true,
        steps: [
          { click: 'section:nth-of-type(1) .grid > div:nth-child(1)' },
          { click: 'a[href^="/review/"]' },
        ],
      },
      { name: 'settings', path: '/settings' },
    ],
  },
  {
    id: 'impostor',
    name: 'Impostor',
    baseUrl: 'https://impostor.lealtek.com',
    requiresAuth: false,
    // Fully offline, no account/session — screens are toggled by JS, not
    // real routes, so every entry navigates to "/" and clicks its way there.
    pages: [
      { name: 'home', path: '/' },
      { name: 'players', path: '/', steps: [{ click: '#btn-start' }] },
      {
        name: 'categories',
        path: '/',
        video: true,
        steps: [{ click: '#btn-start' }, { click: '#btn-settings' }],
      },
      {
        name: 'reveal',
        path: '/',
        steps: [
          { click: '#btn-start' },
          { fill: { selector: '#input-player-name', text: 'Ana' } },
          { click: '#btn-add-player' },
          { fill: { selector: '#input-player-name', text: 'Bruno' } },
          { click: '#btn-add-player' },
          { fill: { selector: '#input-player-name', text: 'Carla' } },
          { click: '#btn-add-player' },
          { click: '#btn-start-game' },
        ],
      },
      {
        // Reveals and advances all 3 players — the last "next" click lands
        // on the final results screen.
        name: 'result',
        path: '/',
        steps: [
          { click: '#btn-start' },
          { fill: { selector: '#input-player-name', text: 'Ana' } },
          { click: '#btn-add-player' },
          { fill: { selector: '#input-player-name', text: 'Bruno' } },
          { click: '#btn-add-player' },
          { fill: { selector: '#input-player-name', text: 'Carla' } },
          { click: '#btn-add-player' },
          { click: '#btn-start-game' },
          { click: '#btn-reveal' },
          { waitForTimeout: 2200 },
          { click: '#btn-next-player' },
          { click: '#btn-reveal' },
          { waitForTimeout: 2200 },
          { click: '#btn-next-player' },
          { click: '#btn-reveal' },
          { waitForTimeout: 2200 },
          { click: '#btn-next-player' },
        ],
      },
    ],
  },
  {
    id: 'stop',
    name: 'Stop! Adedanha',
    baseUrl: 'https://stop.lealtek.com',
    requiresAuth: false,
    // Fully offline, no account/session — same single-page, JS-toggled
    // screens as Impostor.
    pages: [
      { name: 'home', path: '/' },
      { name: 'setup', path: '/', steps: [{ click: '#btn-new-game' }] },
      {
        name: 'players',
        path: '/',
        steps: [{ click: '#btn-new-game' }, { click: '#btn-setup-next' }],
      },
      {
        name: 'letter',
        path: '/',
        steps: [
          { click: '#btn-new-game' },
          { click: '#btn-setup-next' },
          { fill: { selector: '#player-name-input', text: 'Ana' } },
          { click: '#btn-start-game' },
        ],
      },
      {
        name: 'game',
        path: '/',
        steps: [
          { click: '#btn-new-game' },
          { click: '#btn-setup-next' },
          { fill: { selector: '#player-name-input', text: 'Ana' } },
          { click: '#btn-start-game' },
          // Manual letter entry skips the ~1.5s spin animation the "sortear"
          // button triggers, so the round starts immediately.
          { fill: { selector: '#letter-manual-input', text: 'A' } },
          { click: '#btn-start-round' },
        ],
      },
      {
        name: 'scoring',
        path: '/',
        steps: [
          { click: '#btn-new-game' },
          { click: '#btn-setup-next' },
          { fill: { selector: '#player-name-input', text: 'Ana' } },
          { click: '#btn-start-game' },
          { fill: { selector: '#letter-manual-input', text: 'A' } },
          { click: '#btn-start-round' },
          { click: '#btn-stop' },
          { click: '#btn-confirm-stop' },
        ],
      },
      {
        name: 'round-result',
        path: '/',
        steps: [
          { click: '#btn-new-game' },
          { click: '#btn-setup-next' },
          { fill: { selector: '#player-name-input', text: 'Ana' } },
          { click: '#btn-start-game' },
          { fill: { selector: '#letter-manual-input', text: 'A' } },
          { click: '#btn-start-round' },
          { click: '#btn-stop' },
          { click: '#btn-confirm-stop' },
          { click: '#btn-confirm-scoring' },
        ],
      },
      {
        // Setting rounds to 3 (the lowest fixed preset) and playing all of
        // them is the shortest deterministic path to the final screen —
        // #rr-actions renders "Próxima Rodada" for rounds 1-2 and "Ver
        // Resultado Final" for round 3, same selector either way.
        name: 'final',
        path: '/',
        steps: [
          { click: '#btn-new-game' },
          { click: 'button[data-rounds="3"]' },
          { click: '#btn-setup-next' },
          { fill: { selector: '#player-name-input', text: 'Ana' } },
          { click: '#btn-start-game' },
          { fill: { selector: '#letter-manual-input', text: 'A' } },
          { click: '#btn-start-round' },
          { click: '#btn-stop' },
          { click: '#btn-confirm-stop' },
          { click: '#btn-confirm-scoring' },
          { click: '#rr-actions button' },
          { fill: { selector: '#letter-manual-input', text: 'B' } },
          { click: '#btn-start-round' },
          { click: '#btn-stop' },
          { click: '#btn-confirm-stop' },
          { click: '#btn-confirm-scoring' },
          { click: '#rr-actions button' },
          { fill: { selector: '#letter-manual-input', text: 'C' } },
          { click: '#btn-start-round' },
          { click: '#btn-stop' },
          { click: '#btn-confirm-stop' },
          { click: '#btn-confirm-scoring' },
          { click: '#rr-actions button' },
        ],
      },
    ],
  },
];
