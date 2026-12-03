import type { APIRoute } from 'astro';
import { iconSvg, svgToPng } from '../lib/brand-images';

export const prerender = true;

export const GET: APIRoute = async () =>
  new Response(await svgToPng(iconSvg(512)), {
    headers: { 'Content-Type': 'image/png' },
  });
