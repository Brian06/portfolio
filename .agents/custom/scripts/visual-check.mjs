#!/usr/bin/env node
/**
 * Screenshots the page at several widths, light and dark, and reports layout
 * problems: sideways scrolling, page errors, and the route crossing over
 * content. Used by the visual-qa agent; run it against a running server.
 *
 *   node .agents/custom/scripts/visual-check.mjs --url http://localhost:4321 --out .tmp/shots
 *
 * Options:
 *   --url     Page to check (default http://localhost:4321/)
 *   --out     Folder for the screenshots (default .tmp/visual-check)
 *   --widths  Comma-separated widths (default 360,390,768,900,1024,1280,1440,1920)
 *   --themes  light, dark or light,dark (default light,dark)
 *
 * Pages load with reduced motion, so every section is visible and the whole
 * route is drawn in the screenshots. Exits with 1 when it finds a problem.
 */
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from '@playwright/test';

const { values } = parseArgs({
  options: {
    url: { type: 'string', default: 'http://localhost:4321/' },
    out: { type: 'string', default: '.tmp/visual-check' },
    widths: { type: 'string', default: '360,390,768,900,1024,1280,1440,1920' },
    themes: { type: 'string', default: 'light,dark' },
  },
});

const widths = values.widths.split(',').map(Number);
const themes = values.themes.split(',');
const out = resolve(values.out);
mkdirSync(out, { recursive: true });

// Content the route must never run over. Its stops and rails sit beside these.
const CONTENT = 'main :is(h1, h2, h3, p, li, img, button, a, figure, [data-card] > div)';

const browser = await chromium.launch();
const problems = [];

for (const theme of themes) {
  for (const width of widths) {
    const page = await browser.newPage({
      viewport: { width, height: 900 },
      colorScheme: theme === 'dark' ? 'dark' : 'light',
      reducedMotion: 'reduce',
    });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });

    await page.goto(values.url, { waitUntil: 'networkidle' });
    await page.locator('html[data-ready]').waitFor({ state: 'attached', timeout: 10_000 });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);

    const report = await page.evaluate((selector) => {
      const doc = document.documentElement;
      const overflow = doc.scrollWidth - doc.clientWidth;

      const path = document.querySelector('[data-route-plan]');
      const journey = document.querySelector('[data-journey]');
      const overlaps = [];
      if (path instanceof SVGPathElement && journey) {
        const box = journey.getBoundingClientRect();
        // Only the innermost matches, so a list item doesn't hide the paragraph in it.
        const elements = [...document.querySelectorAll(selector)].filter(
          (el) => !el.querySelector(selector) && el.getBoundingClientRect().width > 0,
        );
        const rects = elements.map((el) => {
          const r = el.getBoundingClientRect();
          const name = el.tagName.toLowerCase();
          const text = (el.textContent ?? el.getAttribute('alt') ?? '').trim().slice(0, 40);
          return {
            label: `${name} "${text}" in #${el.closest('section')?.id ?? 'page'}`,
            l: r.left - box.left + 4,
            r: r.right - box.left - 4,
            t: r.top - box.top,
            b: r.bottom - box.top,
          };
        });
        const total = path.getTotalLength();
        const seen = new Set();
        for (let len = 0; len < total; len += 4) {
          const p = path.getPointAtLength(len);
          for (const r of rects) {
            if (p.x > r.l && p.x < r.r && p.y > r.t && p.y < r.b && !seen.has(r.label)) {
              seen.add(r.label);
              overlaps.push(`${r.label} at y=${Math.round(p.y)}`);
            }
          }
        }
      }
      return { overflow, overlaps };
    }, CONTENT);

    const file = `${out}/${theme}-${width}.png`;
    await page.screenshot({ path: file, fullPage: true });

    const found = [];
    if (report.overflow > 1) found.push(`scrolls sideways by ${report.overflow}px`);
    for (const o of report.overlaps) found.push(`route crosses ${o}`);
    for (const e of errors) found.push(`page error: ${e}`);
    problems.push(...found.map((f) => `${theme} ${width}px: ${f}`));
    console.log(`${found.length ? 'FAIL' : 'ok  '} ${theme} ${width}px  ${file}`);
    await page.close();
  }
}

await browser.close();

if (problems.length) {
  console.log(`\n${problems.length} problem(s):`);
  for (const p of problems) console.log(`- ${p}`);
  process.exitCode = 1;
} else {
  console.log('\nNo problems found.');
}
