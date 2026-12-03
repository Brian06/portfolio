/**
 * Build-time raster images (Open Graph card, Apple touch icon) rendered from
 * SVG with sharp, so they always match the site name and palette.
 */
import sharp from 'sharp';
import { site } from '../site.config';

const palette = {
  bg: '#0e1726',
  surface: '#15203a',
  fg: '#ecf1f7',
  muted: '#9daabb',
  line: '#243249',
  accent: '#4da6ff',
};

export const escapeXml = (s: string) => s.replace(/[<>&'"]/g, (c) => `&#${c.charCodeAt(0)};`);

const font = `'Overpass', 'Inter', 'Helvetica Neue', Arial, sans-serif`;

/** Greedy word wrap for SVG text, which has no automatic line breaking. */
export function wrap(text: string, maxChars: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    if (line && `${line} ${word}`.length > maxChars) {
      lines.push(line);
      line = word;
    } else {
      line = line ? `${line} ${word}` : word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function ogSvg(): string {
  const dots: string[] = [];
  for (let x = 30; x < 1200; x += 30) {
    for (let y = 30; y < 630; y += 30) {
      const fade = Math.max(0, 1 - y / 630) * 0.35;
      if (fade > 0.02)
        dots.push(
          `<circle cx="${x}" cy="${y}" r="1.4" fill="${palette.muted}" fill-opacity="${fade.toFixed(2)}"/>`,
        );
    }
  }

  const status = site.status
    ? `<rect x="80" y="150" width="${46 + site.status.length * 9.2}" height="40" rx="20" fill="${palette.surface}" stroke="${palette.line}"/>
  <circle cx="104" cy="170" r="5" fill="${palette.accent}"/>
  <text x="120" y="176" font-family="${font}" font-size="18" fill="${palette.muted}">${escapeXml(site.status)}</text>`
    : '';
  // Long names shrink so they stay inside the 1040px content width.
  const nameSize = Math.min(128, Math.floor(1040 / (site.name.length * 0.54)));

  const introLines = wrap(site.intro, 64);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="${palette.bg}"/>
  ${dots.join('')}
  ${status}
  <text x="76" y="330" font-family="${font}" font-size="${nameSize}" font-weight="600" letter-spacing="${-nameSize * 0.045}" fill="${palette.fg}">${escapeXml(site.name)}</text>
  <text x="80" y="400" font-family="${font}" font-size="38" font-weight="500" fill="${palette.fg}">${escapeXml(site.role)}</text>
  <text font-family="${font}" font-size="28" fill="${palette.muted}">${introLines
    .map((line, i) => `<tspan x="80" y="${450 + i * 38}">${escapeXml(line)}</tspan>`)
    .join('')}</text>
  <rect x="80" y="${450 + introLines.length * 38 + 10}" width="64" height="4" rx="2" fill="${palette.accent}"/>
</svg>`;
}

export function iconSvg(size: number, { rounded = true } = {}): string {
  const initials = site.name
    .split(' ')
    .map((part) => part[0])
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="${rounded ? 14 : 0}" fill="${palette.bg}"/>
  <text x="32" y="41" text-anchor="middle" font-family="${font}" font-size="26" font-weight="600" letter-spacing="-1" fill="${palette.fg}">${escapeXml(initials)}</text>
  <rect x="22" y="47" width="20" height="3" rx="1.5" fill="${palette.accent}"/>
</svg>`;
}

export async function svgToPng(svg: string): Promise<ArrayBuffer> {
  const buffer = await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
  // Copy into a plain ArrayBuffer, which is a valid Response body in every lib.
  return new Uint8Array(buffer).buffer;
}
