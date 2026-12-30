# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# LealTEK Web — CLAUDE.md

Site estático portfolio/empresa da Paula Leal. Deploy em `lealtek.com` via Coolify (self-hosted, VPS Hostinger) — migrado do DigitalOcean App Platform em 2026-10-17.

## Commands
Ambiente declarado em `mise.toml` (Node, libs do Chromium e task `bootstrap`, que instala as dependências e roda o build): `mise bootstrap --yes --only packages,tools,task`. Ao mudar uma ferramenta ou pacote de sistema, atualize o arquivo.

```bash
npm run dev                    # dev server em localhost:4321
npm run build                  # gera dist/ (output estático)
npm run preview                # preview local do dist/
npm run screenshots            # captura screenshots dos labs publicados (ver scripts/screenshots/README.md)
npm run screenshots:login -- <id>  # salva sessão logada de um lab (necessário antes do primeiro capture)
```

## Tech Stack
- **Astro v5** (SSG, `output: static`)
- **Vanilla CSS + CSS Custom Properties** — sem Tailwind
- **View Transitions** (`<ClientRouter />`) + **GSAP/ScrollTrigger** para motion
- **TypeScript** (strict)
- `@astrojs/sitemap` para SEO

## Project Structure
```
src/
  assets/
    images/   imagens e vídeos otimizados pelo Astro (ver Imagens e vídeos)
  components/
    layout/   BaseLayout, Header, Footer
    ui/       Button, Badge, TechBadge, Media
    sections/ ProductCard, GameCard, BlogPostCard
    pages/    *Content.astro (conteúdo completo de cada página — ver i18n abaixo)
  content/
    blog/     *.md  (posts do blog)
    config.ts (schema da Content Collection)
  data/
    products.ts  (MindCircle, Myth Ecosystem — interfaces Product, ProductFeature, mythPackages)
    labs.ts      (Syncr, Buddy, Deca, SheetBudget — interface LabProject)
    games.ts     (Impostor, Stop! Adedanha, ARK: Territory Wars — interface Game)
  i18n/
    translations.ts  (strings PT/EN — type Locale = 'pt' | 'en')
    utils.ts         (getTranslations(locale) helper)
  scripts/   (client-side: header, lightbox, videoAutoplay, magneticHover, scrollReveal, scrollRestoration, motion/{scrollMotion,staggerReveal,featureStory,heroIntro})
  utils/
    assets.ts     (resolve '/images/...' para src/assets)
    techIcons.ts  (getTechIconClass(tech) → Devicons CSS class string or null)
  pages/
    home, about, now, contact, labs, games  (thin wrappers → *Content)
    products/index, mindcircle, myth        (thin wrappers → *Content)
    blog/index, blog/[slug]
    en/   (espelho de todas as páginas acima, exceto blog/[slug])
  styles/
    global.css   (CSS vars, tipografia, utilitários)
```

## i18n (PT-BR / English)

- **Roteamento**: Astro v5 built-in i18n — PT é o locale padrão (sem prefixo), EN em `/en/...`
- **Config** (`astro.config.mjs`): `i18n.defaultLocale: 'pt'`, `prefixDefaultLocale: false`
- **Detecção de locale**: `Astro.currentLocale` em todos os componentes — sem prop-drilling
- **Traduções**: `src/i18n/translations.ts` — objeto com chaves `pt` e `en`
- **Blog**: independente de idioma — posts só em `/blog/[slug]`, com `alternatePath="/en/blog"` apontando para o índice EN (não há mirror EN por slug)
- **Padrão thin wrapper**: cada página PT e EN importa o `*Content.astro` correspondente em `src/components/pages/`; o componente auto-detecta o locale
- **Links internos**: usar `const base = locale === 'en' ? '/en' : ''` antes de links como `${base}/contact`

### Adicionar nova string traduzida
1. Adicionar a chave em `src/i18n/translations.ts` nos objetos `pt` e `en`
2. Usar no componente: `const t = getTranslations(Astro.currentLocale); t.secao.chave`

### labsContent em translations
O campo `translations.*.labsContent` é um objeto keyed por `lab.id` com `{ tagline }`, usado para sobrescrever o tagline dos labs na página home com texto traduzido. O tipo é `Record<string, { tagline: string }>`.

## Design System

### CSS Custom Properties (global.css)
- **Brand**: `--gold-primary: #C8973A`, `--gold-light: #E0B05A`, `--gold-dim: #8A651F`
- **Backgrounds**: `--bg: #0C0D0F`, `--bg-surface: #111316`, `--bg-card: #161820`, `--bg-card-hover: #1C1F28`
- **Borders**: `--border: #1E2229`, `--border-accent: #2A2E3A`
- **Text**: `--text-primary: #EAE8E4`, `--text-secondary: #B0ADA8`, `--text-muted: #7A7874`
- **Fonts**: `--font-display` (Barlow Condensed 700/800), `--font-body` (Mulish), `--font-mono` (JetBrains Mono) — hospedadas no próprio site via `@fontsource`, importadas no `BaseLayout` com preload das duas do hero; não voltar ao Google Fonts (a troca tardia causava CLS)
- **Spacing**: `--space-xs` a `--space-4xl` (0.25rem → 6rem)
- **Motion**: `--duration-fast/base/reveal`, `--ease-standard/out`, `--reveal-stagger`; `--transition` e `--transition-slow` derivam deles
- **Misc**: `--radius-sm/md/lg`, `--header-height: 64px`, `--max-width: 1200px`
- Tema dark (default) + light via `data-theme` no `<html>`, salvo em `localStorage('lealtek-theme')`

### Utility classes (global.css)
- `.container` — max-width 1200px, centrado com padding horizontal
- `.section` — `padding-block: var(--space-4xl)`, `.section-sm` usa `--space-3xl`
- `.section-label` — texto uppercase monospace dourado (usado antes de headings de seção)
- `.gold-line` — linha decorativa dourada 48px × 2px (usada entre `.section-label` e o `<h2>`)
- `.gold` — aplica `color: var(--gold-primary)`
- `.reveal` — elemento começa invisível (`opacity: 0`, `translateY(24px)`) e anima para visível ao entrar no viewport; `src/scripts/scrollReveal.ts` registra um `IntersectionObserver` que adiciona `.visible` à classe; adicionar `.reveal-delay-1` a `.reveal-delay-4` para staggers. Vale para blocos isolados abaixo da dobra (cabeçalhos, CTA; nos heros use `.rise`, ver Imagens e vídeos); grids de cards usam `data-stagger` (ver Motion)

### Polish visual
- **Grain**: `--grain-image` no `background-image` do `body` (só dark; `none` no light).
- **Gradiente mesh**: classe `.hero-mesh` (host precisa ser `position: relative`, com o conteúdo acima); intensidade via `--mesh-strong`/`--mesh-soft`.
- **Hover magnético**: atributo `data-magnetic` (`src/scripts/magneticHover.ts`, delegado no `document`). Já aplicado nos botões `primary`/`secondary` e nos cards. Usa a propriedade `translate`, então compõe com `transform`; inclua `translate` no `transition` do elemento (ou use `all`).

### Lightbox de imagens (BaseLayout)
Qualquer elemento com o atributo `data-lightbox` (imagem ou vídeo; no `Media`, a prop `zoomable`) fica clicável e abre em um overlay fullscreen (fecha com clique fora, no `×` ou `Esc`). Markup e estilos vivem em `BaseLayout.astro` e o script em `src/scripts/lightbox.ts` — não duplicar por página. Usado nos prints de jogos e produtos (`.featured-screenshot img`, `.screenshot-img img`, screenshots do MindCircle); não usar em logos/ícones pequenos.

## Imagens e vídeos

Imagens de conteúdo ficam em `src/assets/images/` e são renderizadas sempre por `components/ui/Media.astro`, nunca com `<img src="/images/...">`. Dados e traduções continuam usando o caminho `/images/<...>`, que `src/utils/assets.ts` resolve para o arquivo (caminho inexistente quebra o build). O Astro gera WebP responsivo no build.

- `widths` + `sizes`: informar de acordo com o tamanho real do slot no layout.
- `priority`: só no maior elemento acima da dobra (LCP). O padrão é `loading="lazy"`; use `loading="eager"` em logos do topo.
- `zoomable`: abre no lightbox (versão de até 1600px).
- Animações são **MP4**, não GIF, sempre com `<nome>-poster.jpg` ao lado. `Media` renderiza `.mp4` como `<video>` mudo em loop; `src/scripts/videoAutoplay.ts` só baixa e toca perto da viewport e não toca sob reduced-motion. CSS que mira `img` num contêiner de screenshot precisa mirar `video` também.
- `public/` guarda só o que precisa de URL fixa (favicon, ícones de `tools/`, logos originais).

**LCP:** o que está acima da dobra não pode depender de JS nem começar com `opacity: 0`. Use `.rise` (só desliza, via CSS) nos heros, não `.reveal`.

## Motion e navegação client-side

`BaseLayout` usa `<ClientRouter />`: a navegação entre páginas não recarrega o documento.

- **Scripts**: rodam uma única vez por sessão. Inicialize elementos da página em `astro:page-load`, limpe em `astro:before-swap` e prefira `<script>` processado (não `is:inline`).
- **Header/Footer**: persistidos via `transition:persist` (chave por locale). O `src/scripts/header.ts` copia `class`/`href` dos links do Header novo; conteúdo do Header/Footer que varie por página precisa entrar nessa sincronização ou na chave.
- **GSAP**: usar sempre `registerScrollMotion(seletorRaiz, setup)` de `src/scripts/motion/scrollMotion.ts`, no `<script>` da página — cuida do registro do ScrollTrigger, do revert entre páginas e do reduced-motion. Nunca importar no `BaseLayout`. O setup roda assim que o script carrega (sem esperar imagens) e a cada `astro:page-load`. O script continua carregado nas páginas seguintes, então o seletor raiz precisa ser exclusivo da página (`.hero` é compartilhado; a home usa `[data-home-hero]`).
- **Grids de cards**: para revelar em sequência, marque o contêiner com `data-stagger` (não use `.reveal` nos itens) e importe `src/scripts/motion/staggerReveal.ts` no `<script>` da página. Os itens são os filhos diretos. Só os itens abaixo da dobra no carregamento são ocultados e animados; os já visíveis ficam como estão.
- **Storytelling com "pin"**: usar `position: sticky` + ScrollTrigger só para destaque/progresso (`motion/featureStory.ts`, seção de features do MindCircle); nada de `pin`/scroll-jacking.
- **Bento grids**: variar o tamanho das células por `grid-column`, sem `order` nem `grid-auto-flow: dense` — a ordem do DOM é a ordem de leitura.
- **Hero da home**: timeline de entrada + float loops em `src/scripts/motion/heroIntro.ts`. Elementos com `data-intro` ficam ocultos até o script assumir (com fallback CSS de 3s); um elemento novo do hero que entre na timeline precisa estar dentro de um `data-intro`. Exceção: `.hero-sub` é o elemento de LCP e nunca é ocultado (só desliza por CSS). Não animar `transform` por CSS em elementos que o GSAP move.
- **`prefers-reduced-motion`**: toda animação nova precisa de fallback sem movimento; o conteúdo deve ser visível sem o JS de animação. View transitions já são desativadas pelo Astro.

### Padrão de cabeçalho de seção
```astro
<span class="section-label">Label</span>
<span class="gold-line"></span>
<h2>Heading</h2>
<p class="section-description">...</p>
```

## BaseLayout Props
```typescript
interface Props {
  title: string;
  description?: string;
  image?: string;            // OG image, default '/images/og-default.png'
  alternatePath?: string;    // override do caminho alternativo calculado automaticamente
  showLangSwitcher?: boolean; // default true
}
```
O `alternatePath` calculado inverte `/en/` no pathname. Para páginas sem mirror EN (ex: blog post), passar `alternatePath="/en/blog"` explicitamente.

## TechBadge e techIcons
- `TechBadge` renderiza `<i class="devicon-...">` se `getTechIconClass(tech)` retornar um match, senão cai para texto simples
- `getTechIconClass` em `src/utils/techIcons.ts` mapeia strings de tech stack (case-insensitive) para classes do Devicons v2.16. Adicionar novos mapeamentos aqui quando usar techs não listadas

## Adding Content

### Novo post no blog
1. Criar `src/content/blog/meu-slug.md` com frontmatter:
```yaml
---
title: "Título do post"
date: 2026-06-18
excerpt: "Resumo curto para o card"
tags: [tag1, tag2]
linkedinUrl: "https://www.linkedin.com/feed/update/urn:li:ugcPost:XXXX"
linkedinEmbedSrc: "https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:XXXX?collapsed=1"
featured: false
---
Conteúdo markdown aqui...
```
- `linkedinEmbedSrc` é opcional — se presente, renderiza um `<iframe>` do LinkedIn na página do post. Obter via "Incorporar post" no LinkedIn → copiar o atributo `src` do iframe.
- Se omitido, exibe card de fallback com link para o `linkedinUrl`.

### Novo produto/lab
- Editar `src/data/products.ts` ou `src/data/labs.ts` — tipagem TypeScript orienta os campos obrigatórios
- `Product.status`: `'active' | 'wip'`
- `LabProject.status`: `'active' | 'wip' | 'complete'`
- `Game` requer campos extras: `howToPlay: string[]`, `features: string[]`, `players: string`, `playTime: string`, `demoUrl: string` (obrigatório)
- Screenshots: gerar/atualizar via `npm run screenshots -- <id>` (ver Screenshot Tool abaixo) em vez de tirar prints manualmente

## Screenshot Tool

`scripts/screenshots/` automatiza a captura de prints (desktop + mobile) dos labs publicados via Playwright, salvando direto em `src/assets/images/<id>/` na convenção `<prefix>-<name>-<viewport>.png`. Apps com login usam sessão salva (`npm run screenshots:login -- <id>`, uma vez), reaproveitada nas capturas seguintes. Config dos alvos (URL, rotas, passos de navegação) em `scripts/screenshots/targets.mjs`. Páginas longas podem gerar um vídeo MP4 com scroll (mais o poster) no lugar do print estático (`video: true` na entrada de `pages`, via `video.mjs` + `ffmpeg-static`). Detalhes completos em `scripts/screenshots/README.md`.

## Deploy (Coolify)
- Build pack: Railpack (autodetecta, `npm run build`, serve `dist/` estático via Caddy)
- Publish directory: `/dist`, porta exposta `80`
- Domínios: `lealtek.com` (apex, precisa de A record próprio no Cloudflare — o wildcard `*.lealtek.com` não cobre a zona bare) e `www.lealtek.com` (redirect non-www → apex), ambos no mesmo app Coolify
- Certificado Let's Encrypt real emitido para os dois
- Histórico completo da migração: `docs/plano-migracao-vercel-restantes.md` no repo `vps`
