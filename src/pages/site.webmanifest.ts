import type { APIRoute } from 'astro';
import { site } from '../site.config';

export const prerender = true;

export const GET: APIRoute = () =>
  Response.json({
    name: site.name,
    short_name: site.givenName,
    description: site.description,
    start_url: '/',
    display: 'browser',
    background_color: '#0a0d13',
    theme_color: '#0a0d13',
    icons: [
      { src: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  });
