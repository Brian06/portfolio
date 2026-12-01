// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  // TODO: replace with the production domain. Canonical URLs, Open Graph
  // tags and the sitemap are all derived from this value.
  site: 'https://elenamarin.dev',
  trailingSlash: 'ignore',

  integrations: [sitemap()],

  // Self-hosted, subset and preloaded at build time; Astro also generates
  // metric-matched fallbacks so the swap from system font causes no layout shift.
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Geist',
      cssVariable: '--font-geist',
      weights: ['100 900'],
      styles: ['normal'],
      subsets: ['latin', 'latin-ext'],
      fallbacks: ['system-ui', 'sans-serif'],
    },
    {
      provider: fontProviders.fontsource(),
      name: 'Geist Mono',
      cssVariable: '--font-geist-mono',
      weights: ['100 900'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['ui-monospace', 'monospace'],
    },
  ],

  build: {
    // Small per-page CSS is cheaper inline than as a render-blocking request.
    inlineStylesheets: 'auto',
  },

  prefetch: false,

  vite: {
    plugins: [tailwindcss()],
  },
});
