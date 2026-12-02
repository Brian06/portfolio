// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  // TODO: replace with the production domain. Canonical URLs, Open Graph
  // tags and the sitemap are all derived from this value.
  site: 'https://example.com',
  trailingSlash: 'ignore',

  integrations: [sitemap()],

  // Self-hosted, subset and preloaded at build time; Astro also generates
  // metric-matched fallbacks so the swap from system font causes no layout shift.
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Red Hat Display',
      cssVariable: '--font-red-hat-display',
      weights: ['300 900'],
      styles: ['normal'],
      subsets: ['latin', 'latin-ext'],
      fallbacks: ['system-ui', 'sans-serif'],
    },
    {
      provider: fontProviders.fontsource(),
      name: 'Red Hat Text',
      cssVariable: '--font-red-hat-text',
      weights: ['300 700'],
      styles: ['normal'],
      subsets: ['latin', 'latin-ext'],
      fallbacks: ['system-ui', 'sans-serif'],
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
