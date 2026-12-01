import type { APIRoute } from 'astro';
import { ogSvg, svgToPng } from '../lib/brand-images';

export const prerender = true;

export const GET: APIRoute = async () =>
  new Response(await svgToPng(ogSvg()), {
    headers: { 'Content-Type': 'image/png' },
  });
