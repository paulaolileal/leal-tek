// Screenshot targets for the labs documented on lealtek.com.
//
// Each target maps to a `LabProject`/`Product`/`Game` id in src/data/*.ts.
// `capture.mjs` visits `baseUrl + path` for every entry in `pages`, runs any
// extra `steps`, then screenshots at each viewport in viewports.mjs. Output
// goes to public/images/<id>/<prefix>-<name>-<viewport>.png — update the
// `screenshots` array in src/data/*.ts to point at new files if you rename
// or add entries here.
//
// `requiresAuth: true` means capture.mjs needs a saved session first:
//   npm run screenshots:login -- <id>
//
// Steps vocabulary (see runStep in capture.mjs):
//   { goto: '/path' }                          navigate (relative to baseUrl)
//   { click: 'css selector' }                  page.click()
//   { clickRole: { role: 'tab', name: 'X' } }  page.getByRole(role, { name }).click()
//   { waitForSelector: 'css selector' }
//   { waitForTimeout: ms }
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
        name: 'consolidar-resultado',
        path: '/consolidado',
        todo: 'depends on selecting people for the group first — no generic selector confirmed yet',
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
      { name: 'busca', path: '/buscar' },
      { name: 'compras', path: '/compras' },
      { name: 'novo-produto', path: '/adicionar' },
      { name: 'ajustes', path: '/configuracoes' },
      {
        name: 'item-details',
        path: '/',
        todo: 'needs a real product id — either hardcode /produto/<id> once you have one, or add a click step for the first inventory card',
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
        name: 'board-detail',
        path: '/',
        todo: 'needs a real board id — hardcode /board/<id> once you have one, or add a click step for the first board card',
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
      { name: 'home', path: '/' },
      { name: 'crates', path: '/crates' },
      { name: 'watchlist', path: '/crates/watchlist' },
      { name: 'planner', path: '/planner' },
      { name: 'busca', path: '/search' },
      { name: 'configuracoes', path: '/settings' },
    ],
  },
];
