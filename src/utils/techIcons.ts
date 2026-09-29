export function getTechIconClass(tech: string): string | null {
  const map: Record<string, string> = {
    '.net': 'devicon-dotnetcore-plain',
    '.net 8': 'devicon-dotnetcore-plain',
    '.net 10': 'devicon-dotnetcore-plain',
    'c#': 'devicon-csharp-plain',
    'asp.net core': 'devicon-dotnetcore-plain',
    'entity framework core': 'devicon-dotnetcore-plain',
    'ef core': 'devicon-dotnetcore-plain',
    'nuget': 'devicon-nuget-original',
    'azure devops': 'devicon-azure-plain',
    'signalr': 'devicon-dotnetcore-plain',
    'react': 'devicon-react-original',
    'react 18': 'devicon-react-original',
    'react 19': 'devicon-react-original',
    'typescript': 'devicon-typescript-plain',
    'javascript': 'devicon-javascript-plain',
    'javascript es6+': 'devicon-javascript-plain',
    'javascript es2020+': 'devicon-javascript-plain',
    'html5': 'devicon-html5-plain',
    'css3': 'devicon-css3-plain',
    'tailwind css': 'devicon-tailwindcss-plain',
    'tailwind css v4': 'devicon-tailwindcss-plain',
    'tailwindcss': 'devicon-tailwindcss-plain',
    'vite': 'devicon-vitejs-plain',
    'bootstrap 5': 'devicon-bootstrap-plain',
    'python': 'devicon-python-plain',
    'postgresql': 'devicon-postgresql-plain',
    'mongodb': 'devicon-mongodb-plain',
    'sqlite': 'devicon-sqlite-plain',
    'docker': 'devicon-docker-plain',
    'kubernetes': 'devicon-kubernetes-plain',
    'helm': 'devicon-helm-plain',
    'google sheets api': 'devicon-google-plain',
    'recharts': 'devicon-react-original',
    'tanstack start': 'devicon-react-original',
    'tanstack router': 'devicon-react-original',
    'tanstack query': 'devicon-react-original',
    'supabase': 'devicon-supabase-plain',
    'excalidraw': 'devicon-javascript-plain',
  };
  return map[tech.toLowerCase().trim()] ?? null;
}

export interface TechIconImage {
  src: string;
  /** Monochrome icons drawn in black need to be inverted to stay visible on the (default) dark theme. */
  invertOnDark?: boolean;
}

/**
 * Fallback icons for technologies with no icon in the Devicon library.
 * Assets live in public/tools/. OpenAI-related techs share the same GPT mark.
 */
export function getTechIconImage(tech: string): TechIconImage | null {
  const map: Record<string, TechIconImage> = {
    'shadcn/ui': { src: '/tools/shadcn-ui.png', invertOnDark: true },
    'dnd-kit': { src: '/tools/dnd-kit.png', invertOnDark: true },
    'framer motion': { src: '/tools/framer-motion.png' },
    'zustand': { src: '/tools/zustand.svg' },
    'hono': { src: '/tools/hono.png' },
    'tmdb': { src: '/tools/tmdb.png' },
    'tvdb': { src: '/tools/tvdb.svg', invertOnDark: true },
    'igdb': { src: '/tools/igdb.png' },
    'pyqt6': { src: '/tools/pyqt6-mark.png' },
    'edge tts': { src: '/tools/edge-tts.png' },
    'openai': { src: '/tools/open-ai.png' },
    'openai api': { src: '/tools/open-ai.png' },
    'openai whisper': { src: '/tools/open-ai.png' },
    'gpt-4': { src: '/tools/open-ai.png' },
    'gpt-4o-mini': { src: '/tools/open-ai.png' },
  };
  return map[tech.toLowerCase().trim()] ?? null;
}
