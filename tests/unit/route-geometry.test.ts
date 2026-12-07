import { describe, expect, it } from 'vitest';
import {
  gradientStops,
  lengthAtY,
  lineAt,
  lineChanges,
  routePath,
  sectionAt,
  tipScreenY,
  type Point,
} from '../../src/lib/route-geometry';

/** The points a path's commands move or draw to, in order. */
const endpoints = (d: string): Point[] =>
  [...d.matchAll(/[ML]\s*(-?[\d.]+)\s+(-?[\d.]+)/g)].map((m) => ({ x: +m[1], y: +m[2] }));

describe('routePath', () => {
  it('returns nothing without stops', () => {
    expect(routePath([])).toBe('');
  });

  it('starts at the first stop', () => {
    expect(routePath([{ x: 40, y: 10 }])).toBe('M40 10');
  });

  it('runs straight down between stops on the same rail', () => {
    const d = routePath([
      { x: 40, y: 0 },
      { x: 40, y: 300 },
      { x: 40.5, y: 600 },
    ]);
    expect(d).toBe('M40 0 L40 300 L40.5 600');
  });

  it('crosses to the other rail with two rounded bends and ends on the stop', () => {
    const a = { x: 40, y: 0 };
    const b = { x: 900, y: 1000 };
    const d = routePath([a, b]);

    expect(d.match(/Q/g)).toHaveLength(2);
    expect(endpoints(d).at(-1)).toEqual(b);
    // It leaves a's rail straight down before turning.
    expect(endpoints(d)[1].x).toBe(a.x);
  });

  it('keeps the crossing between the two stops', () => {
    const a = { x: 40, y: 200 };
    const b = { x: 900, y: 500 };
    for (const p of endpoints(routePath([a, b]))) {
      expect(p.y).toBeGreaterThanOrEqual(a.y);
      expect(p.y).toBeLessThanOrEqual(b.y);
    }
  });

  it('starts the crossing below the content it leaves', () => {
    const a = { x: 40, y: 0 };
    const b = { x: 900, y: 1000, clear: 850 };
    const [, leave] = endpoints(routePath([a, b]));
    // leave: where the first bend starts, still on a's rail.
    expect(leave.x).toBe(a.x);
    expect(leave.y).toBeGreaterThanOrEqual(850);
  });

  it('caps the diagonal at 260px tall however far apart the stops are', () => {
    const d = routePath([
      { x: 40, y: 0 },
      { x: 900, y: 5000 },
    ]);
    const [, leave, arrive] = endpoints(d);
    // leave: where the first bend starts; arrive: where the diagonal ends.
    expect(arrive.y - leave.y).toBeLessThanOrEqual(260 + 28 * 2);
  });
});

describe('lineChanges', () => {
  it('starts the first line at the top and changes at each new line', () => {
    const ys = [100, 200, 300, 400, 500];
    const lines = ['about', 'about', 'experience', 'experience', 'projects'];
    expect(lineChanges(ys, lines)).toEqual([
      { y: 0, line: 'about' },
      { y: 300, line: 'experience' },
      { y: 500, line: 'projects' },
    ]);
  });

  it('returns nothing without stops', () => {
    expect(lineChanges([], [])).toEqual([]);
  });
});

describe('gradientStops', () => {
  const changes = [
    { y: 0, line: 'about' },
    { y: 250, line: 'experience' },
  ];

  it('switches colour with a hard edge: two stops at the same offset', () => {
    expect(gradientStops(changes, 1000)).toEqual([
      { offset: 0, line: 'about' },
      { offset: 0.25, line: 'about' },
      { offset: 0.25, line: 'experience' },
    ]);
  });

  it('keeps offsets between 0 and 1', () => {
    const stops = gradientStops([...changes, { y: 5000, line: 'contact' }], 1000);
    expect(stops.at(-1)).toEqual({ offset: 1, line: 'contact' });
  });

  it('does not divide by zero before the page has a height', () => {
    for (const stop of gradientStops(changes, 0)) expect(Number.isFinite(stop.offset)).toBe(true);
  });
});

describe('lineAt', () => {
  const changes = [
    { y: 0, line: 'about' },
    { y: 300, line: 'experience' },
  ];

  it('is the line of the last change at or above the point', () => {
    expect(lineAt(changes, 100)).toBe('about');
    expect(lineAt(changes, 299)).toBe('experience'); // within the 1px allowance
    expect(lineAt(changes, 800)).toBe('experience');
  });

  it('falls back when there are no changes', () => {
    expect(lineAt([], 100)).toBe('experience');
    expect(lineAt([], 100, 'about')).toBe('about');
  });
});

describe('sectionAt', () => {
  const tops = [
    { top: 0, value: 'wave' },
    { top: 800, value: 'mug' },
    { top: 2000, value: 'book' },
  ];

  it('picks the section the point is in', () => {
    expect(sectionAt(tops, 10, 'none')).toBe('wave');
    expect(sectionAt(tops, 800, 'none')).toBe('mug');
    expect(sectionAt(tops, 2500, 'none')).toBe('book');
  });

  it('falls back above the first section', () => {
    expect(sectionAt(tops, -5, 'none')).toBe('none');
  });
});

describe('lengthAtY', () => {
  // A path that goes down 100px, across (y stays at 100) for 50px, then down again.
  const samples = [
    { len: 0, y: 0 },
    { len: 100, y: 100 },
    { len: 150, y: 100 },
    { len: 250, y: 200 },
  ];

  it('clamps to the ends', () => {
    expect(lengthAtY(samples, 250, -10)).toBe(0);
    expect(lengthAtY(samples, 250, 999)).toBe(250);
  });

  it('interpolates between samples', () => {
    expect(lengthAtY(samples, 250, 50)).toBe(50);
    expect(lengthAtY(samples, 250, 175)).toBe(225);
  });

  it('is 0 without samples', () => {
    expect(lengthAtY([], 0, 100)).toBe(0);
  });
});

describe('tipScreenY', () => {
  const page = { vh: 1000, maxScroll: 10_000, first: 200, last: 10_400 };

  it('waits at the first stop at the top of the page', () => {
    expect(tipScreenY({ ...page, scroll: 0, top: 100 })).toBe(200);
  });

  it('settles at 60% of the screen after the first screen of scrolling', () => {
    expect(tipScreenY({ ...page, scroll: 1000, top: -900 })).toBe(600);
    expect(tipScreenY({ ...page, scroll: 5000, top: -4900 })).toBe(600);
  });

  it('reaches the last stop at the bottom of the page', () => {
    // The last stop sits low on the final screen, below the 60% line.
    const last = 10_800;
    const top = 100 - page.maxScroll; // the container's top once fully scrolled
    const y = tipScreenY({ ...page, last, scroll: page.maxScroll, top });
    expect(y - top).toBe(last + 4);
  });

  it('never stops short of a last stop that sits high on the final screen', () => {
    const top = 100 - page.maxScroll;
    const y = tipScreenY({ ...page, scroll: page.maxScroll, top });
    expect(y).toBe(600);
    expect(y - top).toBeGreaterThan(page.last);
  });

  it('copes with a page that does not scroll', () => {
    const y = tipScreenY({ vh: 1000, maxScroll: 0, first: 200, last: 700, scroll: 0, top: 0 });
    expect(Number.isFinite(y)).toBe(true);
  });
});
