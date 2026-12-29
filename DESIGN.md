# DESIGN.md

Índice de decisões de UI/UX e frontend do LealTEK Web. Entradas curtas; detalhe aprofundado vai em `docs/ai-knowledges/` quando necessário.

## Motion stack: Astro View Transitions + GSAP/ScrollTrigger

Decidido no estudo de redesign visual (2026-11-26, Agent Board card `c73cf1b4-c1a9-4c4c-80f4-1bb598b0b01a`, pacote "Redesign visual + motion"). `<ClientRouter />` nativo do Astro para transições entre páginas; GSAP + ScrollTrigger (gratuito) para storytelling de scroll e timelines do hero, carregado só nas páginas que o usam — não entra no bundle global. Não usar Framer Motion/React para isso (manteria a stack Astro + vanilla). Toda animação nova deve respeitar `prefers-reduced-motion: reduce`.

Fundação implementada em 2026-12-29: Header e Footer persistidos entre páginas (o Header fica fora do fade, com `transition:animate="none"`), tokens de duração/easing em `global.css` e `registerScrollMotion` como única porta de entrada do GSAP. Convenções em `CLAUDE.md` ("Motion e navegação client-side").

## Scroll storytelling e bento grids

Implementado em 2026-12-29. Grids de cards revelam em sequência (`data-stagger` + `ScrollTrigger.batch`); `.reveal` fica só para blocos isolados. O "pin" é `position: sticky` com scroll nativo (features do MindCircle), sem `pin` do ScrollTrigger nem scroll-jacking. Bento grids mudam só o tamanho das células, preservando a ordem do DOM. Convenções em `CLAUDE.md`.

## Polish visual: grain, gradiente mesh e hover magnético

Grain é um SVG `feTurbulence` inline (`--grain-image`) no fundo do `body`, só no tema dark, atrás de todo o conteúdo (não afeta o contraste do texto). Gradiente mesh dourado é a utility estática `.hero-mesh`, com intensidade por tema. Hover magnético é o atributo `data-magnetic` + `src/scripts/magneticHover.ts`: vanilla, porque vale em todas as páginas e o GSAP não entra no bundle global.

## Fontes self-hosted e LCP do hero

Decidido na auditoria de performance (2026-12-29). Fontes via `@fontsource` com preload das usadas no hero, no lugar do `@import` do Google Fonts: a troca tardia deslocava o hero centralizado (CLS 0,18 no desktop). O elemento de LCP (`.hero-sub`) não participa de animação com opacidade: esperar o GSAP atrasava o LCP (até 7,3 s no mobile simulado).

## Hero da home: uma única timeline, sem reveals isolados

`heroIntro.ts` orquestra headline (por palavra, com máscara, via `SplitText`), textos, CTAs, stats e cards; os loops de flutuação começam quando a entrada termina. Todo movimento do hero é do GSAP (nada de `@keyframes` disputando `transform`); sob reduced-motion o hero é totalmente estático.

## Imagens responsivas e vídeo no lugar de GIF

Decidido em 2026-12-29 para o LCP mobile. `astro:assets` (sharp) gera WebP responsivo a partir de `src/assets/images/`; GIFs viraram MP4 H.264 com poster (um só formato: suportado em todos os navegadores). Conteúdo acima da dobra nunca fica oculto esperando JS: heros usam `.rise` (só transform) e o stagger só anima o que está abaixo da dobra. Convenções em `CLAUDE.md` ("Imagens e vídeos").

## Identidade visual: dark/gold, Barlow Condensed + Mulish

Paleta e tipografia já em uso em `src/styles/global.css` (gold `#C8973A`/`#E0B05A`, dark `#0C0D0F`/`#111316`, display Barlow Condensed, body Mulish, mono JetBrains Mono). O redesign visual/motion em andamento aprofunda essa identidade (grain texture, gradiente mesh dourado, microinterações) em vez de substituí-la.
