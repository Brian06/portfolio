/**
 * The maths behind the scroll route, kept free of the DOM so it can be unit
 * tested. src/scripts/route.ts measures the page and feeds the numbers in.
 */

export type Point = {
  x: number;
  y: number;
  /**
   * When the line crosses to this stop from the other rail: the page height
   * the crossing must stay below, i.e. the bottom of the content it leaves.
   */
  clear?: number;
};
export type LineChange = { y: number; line: string };
export type Sample = { len: number; y: number };

/**
 * SVG path data through every stop, like a metro map: straight runs joined by
 * short rounded bends. When two stops sit on different rails the line crosses
 * on one straight diagonal, in the band just above the second stop, and
 * below the second stop's `clear` height so it never runs over content.
 */
export function routePath(points: Point[]): string {
  if (!points.length) return '';
  let d = `M${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    if (Math.abs(a.x - b.x) < 1) {
      d += ` L${b.x} ${b.y}`;
      continue;
    }
    // The crossing starts no higher than the content it leaves allows.
    const top = Math.min(b.y, Math.max(a.y, b.clear ?? a.y));
    const span = b.y - top;
    const turn = Math.min(260, span * 0.6);
    const y1 = b.y - turn - Math.min(40, span * 0.15);
    const y2 = y1 + turn;
    const dx = b.x - a.x;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    const r = Math.min(28, (y1 - top) * 0.9, (b.y - y2) * 0.9, len / 3);
    const ux = (dx / len) * r;
    const uy = (dy / len) * r;
    d += ` L${a.x} ${y1 - r} Q${a.x} ${y1} ${a.x + ux} ${y1 + uy}`;
    d += ` L${b.x - ux} ${y2 - uy} Q${b.x} ${y2} ${b.x} ${y2 + r}`;
    d += ` L${b.x} ${b.y}`;
  }
  return d;
}

/**
 * Where the route changes colour: at the first stop, then at every stop whose
 * line differs from the stop before it. `lines[i]` is the line of `stopYs[i]`.
 */
export function lineChanges(stopYs: number[], lines: string[]): LineChange[] {
  const changes: LineChange[] = [];
  lines.forEach((line, i) => {
    if (i === 0 || line !== lines[i - 1]) changes.push({ y: i === 0 ? 0 : stopYs[i], line });
  });
  return changes;
}

/**
 * Gradient stops for the route's colours, as offsets from 0 to 1 of `height`.
 * Each change after the first gets two stops at the same offset (the old line,
 * then the new one), so colours switch with a hard edge instead of blending.
 */
export function gradientStops(
  changes: LineChange[],
  height: number,
): { offset: number; line: string }[] {
  const h = Math.max(1, height);
  const offset = (y: number) => Math.min(1, Math.max(0, y / h));
  return changes.flatMap((change, i) =>
    i === 0
      ? [{ offset: 0, line: change.line }]
      : [
          { offset: offset(change.y), line: changes[i - 1].line },
          { offset: offset(change.y), line: change.line },
        ],
  );
}

/** The line the route is on at page height `y`. */
export function lineAt(changes: LineChange[], y: number, fallback = 'experience'): string {
  let line = changes[0]?.line ?? fallback;
  for (const change of changes) if (change.y <= y + 1) line = change.line;
  return line;
}

/** The value for the last section whose top is at or above `y`, else `fallback`. */
export function sectionAt<T>(tops: { top: number; value: T }[], y: number, fallback: T): T {
  let value = fallback;
  for (const t of tops) if (t.top <= y) value = t.value;
  return value;
}

/**
 * Length along the path at page height `y`, from samples of the path taken in
 * order of length (so their y only grows). Interpolates between samples and
 * clamps to the ends.
 */
export function lengthAtY(samples: Sample[], total: number, y: number): number {
  if (!samples.length) return 0;
  if (y <= samples[0].y) return 0;
  if (y >= samples[samples.length - 1].y) return total;
  let lo = 0;
  let hi = samples.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (samples[mid].y < y) lo = mid;
    else hi = mid;
  }
  const a = samples[lo];
  const b = samples[hi];
  const t = b.y === a.y ? 0 : (y - a.y) / (b.y - a.y);
  return a.len + (b.len - a.len) * t;
}

export type TipInput = {
  /** Viewport height. */
  vh: number;
  /** Current scroll position. */
  scroll: number;
  /** Largest possible scroll position. */
  maxScroll: number;
  /** Top of the route's container on screen. */
  top: number;
  /** Page heights, within the container, of the first and last stops. */
  first: number;
  last: number;
};

/**
 * How far from the top of the screen the tip of the drawn line sits.
 * - At the top of the page it waits at the first stop.
 * - Over the first screen of scrolling it eases down to 60% of the screen.
 * - Over the last screen it moves so the line reaches the last stop exactly
 *   when the page is scrolled to the bottom.
 */
export function tipScreenY({ vh, scroll, maxScroll, top, first, last }: TipInput): number {
  const mid = vh * 0.6;
  const max = Math.max(1, maxScroll);
  const atStart = Math.min(mid, first);
  // top + scroll is where the route starts on the page.
  const atEnd = Math.max(mid, last + 4 + (top + scroll) - max);
  let offset = atStart + (mid - atStart) * Math.min(1, scroll / vh);
  const nearEnd = (scroll - (max - vh)) / vh;
  if (nearEnd > 0) offset += (atEnd - offset) * Math.min(1, nearEnd);
  return offset;
}
