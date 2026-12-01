import { prefersReducedMotion } from './scroll';

const SPACING = 30;
const RADIUS = 170; // pointer influence radius
const PUSH = 12; // max displacement in px

/**
 * Breathing dot grid behind the hero. Dots swell and drift away from the
 * pointer. Pauses when off screen or in a background tab; draws a single
 * static frame for reduced motion.
 */
export function initHeroGrid(): void {
  const hero = document.querySelector<HTMLElement>('[data-hero]');
  const canvas = document.querySelector<HTMLCanvasElement>('[data-hero-grid]');
  const ctx = canvas?.getContext('2d');
  if (!hero || !canvas || !ctx) return;

  const reduced = prefersReducedMotion();
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const root = document.documentElement;

  let width = 0;
  let height = 0;
  let cols = 0;
  let rows = 0;
  let dotColor = 'rgb(128 128 128 / 0.4)';
  let accent = '#2f55d4';
  const target = { x: -9999, y: -9999 };
  const pointer = { x: -9999, y: -9999 };
  let visible = true;
  let frame = 0;

  const readColors = () => {
    const style = getComputedStyle(root);
    dotColor = style.getPropertyValue('--dot').trim() || dotColor;
    accent = style.getPropertyValue('--accent').trim() || accent;
  };

  const draw = (time: number) => {
    ctx.clearRect(0, 0, width, height);
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        let x = c * SPACING;
        let y = r * SPACING;
        const wave = reduced ? 0.5 : 0.5 + 0.5 * Math.sin(time * 0.9 + c * 0.32 + r * 0.22);
        let size = 1 + wave * 0.5;

        let pull = 0;
        const dx = x - pointer.x;
        const dy = y - pointer.y;
        const dist = Math.hypot(dx, dy);
        if (dist < RADIUS) {
          pull = (1 - dist / RADIUS) ** 2;
          x += (dx / (dist || 1)) * pull * PUSH;
          y += (dy / (dist || 1)) * pull * PUSH;
          size += pull * 2.4;
        }

        ctx.globalAlpha = 0.45 + wave * 0.55;
        ctx.fillStyle = dotColor;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();

        if (pull > 0.04) {
          ctx.globalAlpha = Math.min(1, pull * 1.4);
          ctx.fillStyle = accent;
          ctx.beginPath();
          ctx.arc(x, y, size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    ctx.globalAlpha = 1;
  };

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(width / SPACING) + 1;
    rows = Math.ceil(height / SPACING) + 1;
    draw(performance.now() / 1000);
  };

  readColors();
  new ResizeObserver(resize).observe(canvas);

  // Recolour when the theme changes, whether by the toggle or the OS.
  const recolor = () => {
    readColors();
    if (reduced) draw(0);
  };
  new MutationObserver(recolor).observe(root, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', recolor);

  if (reduced) return;

  if (finePointer) {
    hero.addEventListener('pointermove', (e) => {
      const rect = canvas.getBoundingClientRect();
      target.x = e.clientX - rect.left;
      target.y = e.clientY - rect.top;
    });
    hero.addEventListener('pointerleave', () => {
      target.x = -9999;
      target.y = -9999;
    });
  }

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    if (!visible) return;
    // Ease toward the pointer; snap when entering or leaving.
    if (pointer.x < -999 || target.x < -999) {
      pointer.x = target.x;
      pointer.y = target.y;
    } else {
      pointer.x += (target.x - pointer.x) * 0.14;
      pointer.y += (target.y - pointer.y) * 0.14;
    }
    draw(now / 1000);
  };

  const start = () => {
    if (!frame) frame = requestAnimationFrame(tick);
  };
  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
  };

  new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? true;
    if (visible && !document.hidden) start();
    else stop();
  }).observe(hero);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else if (visible) start();
  });
}
