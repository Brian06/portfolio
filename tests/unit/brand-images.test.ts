import { describe, expect, it } from 'vitest';
import { escapeXml, iconSvg, ogSvg, svgToPng, wrap } from '../../src/lib/brand-images';
import { site } from '../../src/site.config';

describe('wrap', () => {
  it('breaks between words without passing the limit', () => {
    const lines = wrap('Staff Engineer, Tech Lead and Product Engineer', 20);
    expect(lines.join(' ')).toBe('Staff Engineer, Tech Lead and Product Engineer');
    for (const line of lines) expect(line.length).toBeLessThanOrEqual(20);
  });

  it('keeps a word longer than the limit on its own line', () => {
    expect(wrap('a supercalifragilistic b', 5)).toEqual(['a', 'supercalifragilistic', 'b']);
  });

  it('returns no lines for empty text', () => {
    expect(wrap('', 10)).toEqual([]);
  });
});

describe('escapeXml', () => {
  it('escapes the characters that would break the SVG', () => {
    expect(escapeXml(`<a & 'b' "c">`)).toBe('&#60;a &#38; &#39;b&#39; &#34;c&#34;&#62;');
  });
});

describe('ogSvg', () => {
  const svg = ogSvg();

  it('is a 1200 × 630 card', () => {
    expect(svg).toMatch(/^<svg[^>]*width="1200"[^>]*height="630"/);
  });

  it('shows the name', () => {
    expect(svg).toContain(escapeXml(site.name));
  });
});

describe('iconSvg', () => {
  it('is drawn at the requested size', () => {
    expect(iconSvg(180)).toMatch(/width="180"[^>]*height="180"/);
  });

  it('can be square for platforms that round icons themselves', () => {
    expect(iconSvg(180, { rounded: false })).not.toBe(iconSvg(180));
  });
});

describe('svgToPng', () => {
  it('renders the icon to a PNG', async () => {
    const png = new Uint8Array(await svgToPng(iconSvg(32)));
    expect([...png.slice(0, 8)]).toEqual([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  });
});
