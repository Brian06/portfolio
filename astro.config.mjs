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
      // Overpass comes from US highway signage, which suits a page drawn as a transit map.
      provider: fontProviders.fontsource(),
      name: 'Overpass',
      cssVariable: '--font-overpass',
      weights: ['100 900'],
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
