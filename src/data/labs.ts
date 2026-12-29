export interface LabProject {
  id: string;
  name: string;
  tagline: string;
  description: string;
  status: 'active' | 'wip' | 'complete';
  techStack: string[];
  logo?: string;
  href?: string;
  screenshots?: string[];
  demoUrl?: string;
  gitlabUrl?: string;
  githubUrl?: string;
}

export const labProjects: LabProject[] = [
  {
    id: 'meta-board',
    name: 'MetaBoard',
    tagline: 'Kanban board direto na sua planilha Google Sheets',
    description:
      'Transforma qualquer Google Sheets em um quadro Kanban interativo — sem backend, sem banco de dados próprio, sem mensalidade. Drag & drop, 17 tipos de campo, criação de cards com IA e responsivo por design.',
    status: 'active',
    logo: '/images/meta-board/mb-logo.png',
    href: '/labs/meta-board',
    techStack: ['React 19', 'TypeScript', 'Vite', 'Tailwind CSS v4', 'shadcn/ui', 'dnd-kit', 'Framer Motion', 'TanStack Query', 'Zustand', 'Google Sheets API', 'OpenAI API'],
    screenshots: [
      '/images/meta-board/mb-boards.png',
      '/images/meta-board/mb-board-treino.png',
      '/images/meta-board/mb-criar-card-padrao.png',
      '/images/meta-board/mb-criar-com-ia.png',
      '/images/meta-board/mb-edicao-board-01.png',
      '/images/meta-board/mb-edicao-board-02.png',
      '/images/meta-board/mb-edicao-board-03.png',
    ],
    demoUrl: 'https://board.lealtek.com',
    githubUrl: 'https://github.com/paulaolileal/meta-board',
  },
  {
    id: 'syncr',
    name: 'Syncr',
    tagline: 'Media tracking with timestamp-based async discussions',
    description:
      'Multi-platform tracker for movies, series, anime, and games. Unique twist: timestamp-anchored comments that sync to specific moments of playback, plus emoji reactions visible as timeline markers and weekly scheduling.',
    status: 'active',
    logo: '/images/syncr/sy-logo.png',
    href: '/labs/syncr',
    techStack: ['React 19', 'TanStack Router', 'Hono', 'Supabase', 'TMDB', 'TVDB', 'IGDB'],
    screenshots: [
      '/images/syncr/sy-home-desktop.mp4',
      '/images/syncr/sy-busca-desktop.mp4',
      '/images/syncr/sy-watchlist-desktop.mp4',
      '/images/syncr/sy-crates-desktop.png',
      '/images/syncr/sy-planner-desktop.mp4',
      '/images/syncr/sy-configuracoes-desktop.mp4',
      '/images/syncr/sy-home-mobile.mp4',
    ],
    demoUrl: 'https://syncr.lealtek.com',
    githubUrl: 'https://github.com/paulaolileal/syncr',
  },
  {
    id: 'buddy',
    name: 'Buddy',
    tagline: 'AI desktop pet with voice and personality',
    description:
      'Interactive AI-powered desktop companion for Windows. Listens via wake-word or hotkey, responds with Edge TTS, reacts to your activity, and displays animated sprites with emotional states.',
    status: 'wip',
    techStack: ['Python', 'PyQt6', 'OpenAI Whisper', 'Edge TTS', 'GPT-4'],
    githubUrl: 'https://github.com/paulaolileal/buddy',
  },
  {
    id: 'sheet-budget',
    name: 'Sheet Budget',
    tagline: 'Personal finance tracking — Google Sheets as your database',
    description:
      'Zero-backend personal finance tracker that uses your own Google Sheets as a database. Handles recurring expenses with automatic monthly generation (idempotent), installment tracking with full visibility per month, credit card invoice grouping, and a 6-month spending trends dashboard. Your data never leaves your Google Drive.',
    status: 'complete',
    logo: '/images/sheet-budget/sb-logo.png',
    href: '/labs/sheet-budget',
    techStack: ['React 19', 'TypeScript', 'Vite', 'Tailwind CSS v4', 'Google Sheets API', 'Recharts'],
    screenshots: [
      '/images/sheet-budget/sb-dashboard.png',
      '/images/sheet-budget/sb-tema-claro.png',
      '/images/sheet-budget/sb-lancamentos.png',
      '/images/sheet-budget/sb-receita.png',
      '/images/sheet-budget/sb-recorrencias.png',
      '/images/sheet-budget/sb-configuracoes.png',
      '/images/sheet-budget/sb-login.png',
    ],
    demoUrl: 'https://budget.lealtek.com',
    githubUrl: 'https://github.com/paulaolileal/sheet-budget',
  },
  {
    id: 'home-stock',
    name: 'Home Stock',
    tagline: 'Controle de estoque doméstico — Google Sheets como banco de dados',
    description:
      'Mantém o inventário da casa (despensa, geladeira, banheiro, limpeza) atualizado em segundos, com lista de compras gerada automaticamente a partir dos itens abaixo do mínimo. Scanner de código de barras preenche produtos automaticamente via Open Food Facts. Zero backend próprio, zero mensalidade — os dados vivem na sua própria planilha do Google Drive.',
    status: 'complete',
    logo: '/images/home-stock/hs-logo.png',
    href: '/labs/home-stock',
    techStack: ['React 19', 'TypeScript', 'Vite', 'Tailwind CSS v4', 'TanStack Query', 'Google Sheets API'],
    screenshots: [
      '/images/home-stock/hs-inventario-desktop.png',
      '/images/home-stock/hs-busca-desktop.png',
      '/images/home-stock/hs-compras-desktop.png',
      '/images/home-stock/hs-novo-produto-desktop.png',
      '/images/home-stock/hs-item-details-desktop.png',
      '/images/home-stock/hs-item-details-2-desktop.png',
      '/images/home-stock/hs-ajustes-desktop.png',
      '/images/home-stock/hs-inventario-mobile.png',
    ],
    demoUrl: 'https://stock.lealtek.com',
    githubUrl: 'https://github.com/paulaolileal/home-stock',
  },
  {
    id: 'splitout',
    name: 'Splitout',
    tagline: 'Divida o rolê, acerte as contas — sem login para quem só recebe',
    description:
      'App para dividir despesas de grupo — rolês, viagens, restaurantes — quando cada um consumiu e pagou algo diferente. Cada despesa pode ser individual, dividida igualmente entre todos ou personalizada por valor/porcentagem, com motor de acerto que calcula o menor número de transferências possível. Quem só recebe o resultado não precisa de conta: acessa por link ou QR code.',
    status: 'complete',
    logo: '/images/splitout/sp-logo.png',
    href: '/labs/splitout',
    techStack: ['React 19', 'TypeScript', 'Vite', 'React Router', 'Tailwind CSS v4', 'shadcn/ui', 'TanStack Query', 'Zustand', 'Google Sheets API'],
    screenshots: [
      '/images/splitout/sp-roles-desktop.png',
      '/images/splitout/sp-novo-role-desktop.png',
      '/images/splitout/sp-despesas-desktop.png',
      '/images/splitout/sp-nova-despesa-desktop.png',
      '/images/splitout/sp-acerto-desktop.png',
      '/images/splitout/sp-consolidar-desktop.png',
      '/images/splitout/sp-consolidar-resultado-desktop.png',
      '/images/splitout/sp-roles-mobile.png',
      '/images/splitout/sp-novo-role-mobile.png',
      '/images/splitout/sp-despesas-mobile.png',
      '/images/splitout/sp-nova-despesa-mobile.png',
      '/images/splitout/sp-acerto-mobile.png',
      '/images/splitout/sp-consolidar-mobile.png',
      '/images/splitout/sp-consolidar-resultado-mobile.png',
    ],
    demoUrl: 'https://split.lealtek.com',
    githubUrl: 'https://github.com/paulaolileal/splitout',
  },
];
