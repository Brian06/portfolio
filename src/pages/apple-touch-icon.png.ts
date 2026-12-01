import type { APIRoute } from 'astro';
import { iconSvg, svgToPng } from '../lib/brand-images';

export const prerender = true;

// iOS applies its own corner mask, so the source is square.
export const GET: APIRoute = async () =>
  new Response(await svgToPng(iconSvg(180, { rounded: false })), {
    headers: { 'Content-Type': 'image/png' },
  });
