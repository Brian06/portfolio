import {
  gsap,
  ScrollTrigger,
  reduce,
  finePointer,
  initLenis,
  initAnchors,
  initTheme,
  initMenu,
  initCopy,
  trackSections,
  token,
} from './shared';
import { createMascot, type Pose } from './mascot';

// The route, Pip, the hero dots and the other page animation.

initLenis();
initAnchors(0); // sections carry scroll-margin-top for the navbar
initMenu();
initCopy();
trackSections(['about', 'experience', 'projects', 'technologies', 'contact']);

const nav = document.querySelector<HTMLElement>('[data-nav]');
// A plain scroll listener: a ScrollTrigger ending at 'max' turned off at the
// very bottom of the page, leaving the navbar see-through there.
const markScrolled = () => nav?.toggleAttribute('data-scrolled', window.scrollY > 8);
window.addEventListener('scroll', markScrolled, { passive: true });
markScrolled();

/* ------------------------------------------------------------------
   The route
   The path is built from where the stops actually are, so it always
   passes through them. It runs straight down a rail beside each section
   and swings across to the other rail in the gap between sections.
------------------------------------------------------------------- */
const journey = document.querySelector<HTMLElement>('[data-journey]');
const svg = document.querySelector<SVGSVGElement>('[data-route]');
const plan = svg?.querySelector<SVGPathElement>('[data-route-plan]');
const done = svg?.querySelector<SVGPathElement>('[data-route-done]');
const gradient = svg?.querySelector<SVGLinearGradientElement>('[data-route-lines]');
const mascotEl = document.querySelector<HTMLElement>('[data-mascot]');
const mascot = mascotEl ? createMascot(mascotEl, reduce) : null;
const stops = Array.from(document.querySelectorAll<HTMLElement>('[data-stop]'));

let total = 0;
let samples: { len: number; y: number }[] = [];
let stopYs: number[] = [];
let ready = false;

// Which line (section colour) each stop belongs to, and where the colour
// changes along the page: at the interchange that starts each new line.
const stopLines = stops.map(
  (stop) => stop.closest<HTMLElement>('[data-line]')?.dataset.line ?? 'experience',
);
let lineChanges: { y: number; line: string }[] = [];
let currentLine = '';

// What Pip does in each section, in page order. Keep in step with the
// section order in src/pages/index.astro.
const POSES: { id: string; pose: Pose }[] = [
  { id: 'top', pose: 'wave' },
  { id: 'about', pose: 'mug' },
  { id: 'experience', pose: 'book' },
  { id: 'projects', pose: 'laptop' },
  { id: 'technologies', pose: 'wrench' },
  { id: 'contact', pose: 'letter' },
];
let poseTops: { top: number; pose: Pose }[] = [];
let lastLen = -1;
let stillTimer: number | undefined;

function buildRoute() {
  if (!journey || !svg || !plan || !done) return;
  const box = journey.getBoundingClientRect();
  svg.setAttribute('width', String(box.width));
  svg.setAttribute('height', String(box.height));

  const points = stops.map((stop) => {
    const r = stop.getBoundingClientRect();
    return { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top };
  });
  stopYs = points.map((p) => p.y);
  if (!points.length) return;

  // Pip changes activity as it crosses into each section.
  poseTops = POSES.flatMap(({ id, pose }) => {
    const section = document.getElementById(id);
    return section ? [{ top: section.getBoundingClientRect().top - box.top, pose }] : [];
  });

  // Like a metro map: straight runs joined by short rounded bends. Between
  // sections the line crosses to the other rail on one straight diagonal,
  // in the empty band just above the next stop.
  let d = `M${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    if (Math.abs(a.x - b.x) < 1) {
      d += ` L${b.x} ${b.y}`;
      continue;
    }
    const span = b.y - a.y;
    const turn = Math.min(260, span * 0.6);
    const y1 = b.y - turn - Math.min(40, span * 0.15);
    const y2 = y1 + turn;
    const dx = b.x - a.x;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    const r = Math.min(28, (y1 - a.y) * 0.9, (b.y - y2) * 0.9, len / 3);
    const ux = (dx / len) * r;
    const uy = (dy / len) * r;
    d += ` L${a.x} ${y1 - r} Q${a.x} ${y1} ${a.x + ux} ${y1 + uy}`;
    d += ` L${b.x - ux} ${y2 - uy} Q${b.x} ${y2} ${b.x} ${y2 + r}`;
    d += ` L${b.x} ${b.y}`;
  }

  // Colour stops: hard changes where the line reaches a new section's interchange.
  lineChanges = [];
  stopLines.forEach((line, i) => {
    if (i === 0 || line !== stopLines[i - 1])
      lineChanges.push({ y: i === 0 ? 0 : points[i].y, line });
  });
  if (gradient) {
    const height = Math.max(1, box.height);
    gradient.setAttribute('y2', String(height));
    const ns = 'http://www.w3.org/2000/svg';
    const colourStop = (y: number, line: string) => {
      const s = document.createElementNS(ns, 'stop');
      s.setAttribute('offset', String(Math.min(1, Math.max(0, y / height))));
      s.setAttribute('style', `stop-color: var(--l-${line})`);
      return s;
    };
    gradient.replaceChildren(
      ...lineChanges.flatMap((change, i) =>
        i === 0
          ? [colourStop(0, change.line)]
          : [colourStop(change.y, lineChanges[i - 1].line), colourStop(change.y, change.line)],
      ),
    );
  }

  plan.setAttribute('d', d);
  done.setAttribute('d', d);
  total = done.getTotalLength();
  done.style.strokeDasharray = `${total}`;

  // Sample the path so a page height can be turned into a length along it.
  samples = [];
  for (let len = 0; len <= total; len += 6) {
    samples.push({ len, y: done.getPointAtLength(len).y });
  }
  samples.push({ len: total, y: done.getPointAtLength(total).y });
  ready = true;
  updateRoute();
}

function lengthAtY(y: number) {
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

function updateRoute() {
  if (!ready || !journey || !done) return;

  // Where the tip of the line sits on screen, measured from the top:
  // - at the top of the page it waits at the start stop, wherever that is;
  // - over the first screen of scrolling it eases down to just below the middle;
  // - over the last screen it adjusts so the line always reaches the final
  //   stop when the page is scrolled to the bottom.
  const top = journey.getBoundingClientRect().top;
  const vh = window.innerHeight;
  const scroll = window.scrollY;
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
  const mid = vh * 0.6;
  const first = stopYs[0] ?? 0;
  const last = stopYs[stopYs.length - 1] ?? 0;

  const atStart = Math.min(mid, first);
  // top + scroll is where the route starts on the page, so this is the
  // screen height the tip needs at full scroll to sit on the last stop.
  const atEnd = Math.max(mid, last + 4 + (top + scroll) - maxScroll);
  let offset = atStart + (mid - atStart) * Math.min(1, scroll / vh);
  const nearEnd = (scroll - (maxScroll - vh)) / vh;
  if (nearEnd > 0) offset += (atEnd - offset) * Math.min(1, nearEnd);

  const tipY = reduce ? Infinity : offset - top;
  const len = reduce ? total : lengthAtY(tipY);

  done.style.strokeDashoffset = `${total - len}`;
  const p = done.getPointAtLength(len);

  if (mascot) {
    mascot.position(p.x, p.y);

    let pose: Pose = 'wave';
    for (const t of poseTops) if (t.top <= p.y) pose = t.pose;
    mascot.setPose(pose);

    // Pip wears the colour of the line it is travelling on.
    let line = lineChanges[0]?.line ?? 'experience';
    for (const change of lineChanges) if (change.y <= p.y + 1) line = change.line;
    if (line !== currentLine) {
      currentLine = line;
      mascotEl?.style.setProperty('--route', `var(--l-${line})`);
    }

    // Walk while the route is moving; lean into the sideways crossings.
    if (lastLen >= 0 && Math.abs(len - lastLen) > 0.3) {
      const ahead = done.getPointAtLength(Math.min(total, len + 8));
      const behind = done.getPointAtLength(Math.max(0, len - 8));
      const dx = ahead.x - behind.x;
      mascot.setMoving(true);
      mascot.setTilt(Math.max(-14, Math.min(14, dx * 1.2 * Math.sign(len - lastLen))));
      window.clearTimeout(stillTimer);
      stillTimer = window.setTimeout(() => {
        mascot.setMoving(false);
        mascot.setTilt(0);
      }, 170);
    }
    lastLen = len;
  }

  stops.forEach((stop, i) => stop.toggleAttribute('data-reached', stopYs[i] <= p.y + 2));
}

if (journey) {
  new ResizeObserver(buildRoute).observe(journey);
  window.addEventListener('scroll', updateRoute, { passive: true });
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: updateRoute });
  buildRoute();
}

/* ------------------------------------------------------------------
   Hero: the trailhead entrance
   The name and intro animate in CSS (global.css) so they never wait for
   this script; Pip and its speech bubble follow here.
------------------------------------------------------------------- */
if (!reduce) {
  const intro = gsap.timeline({ defaults: { ease: 'expo.out' } });
  intro
    // Pip pops in at the trailhead and waves.
    .add(() => mascot?.appear(), 1.1)
    // Then it starts to speak: the bubble opens with typing dots, and the message follows.
    .fromTo(
      '[data-bubble]',
      { opacity: 0, scale: 0.85 },
      { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(1.8)' },
      1.7,
    )
    .fromTo(
      '[data-bubble-typing] span',
      { y: 0 },
      { y: -4, duration: 0.22, ease: 'sine.inOut', yoyo: true, repeat: 5, stagger: 0.12 },
      1.8,
    )
    .to('[data-bubble-typing]', { opacity: 0, duration: 0.2 }, 3.1)
    .fromTo(
      '[data-bubble-content]',
      { opacity: 0, y: 6 },
      { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' },
      3.2,
    )
    .set('[data-bubble-typing]', { display: 'none' })
    // The start stop slides in with the hero, so measure the route again once it has settled.
    .add(buildRoute);
}

// The entrance is set up: tell the safety net in Layout.astro not to step in.
document.documentElement.setAttribute('data-ready', '');

/* ------------------------------------------------------------------
   Hero: a field of dots that parts around the cursor
   The dots swell slowly while idle. Near the pointer they grow, take the
   accent colour and move aside.
------------------------------------------------------------------- */
const hero = document.querySelector<HTMLElement>('[data-hero]');
const canvas = document.querySelector<HTMLCanvasElement>('[data-hero-dots]');
const ctx = canvas?.getContext('2d');

if (hero && canvas && ctx) {
  const GAP = 30;
  const RADIUS = 170;
  let width = 0;
  let height = 0;
  let cols = 0;
  let rows = 0;
  let dotColor = 'rgba(128,128,128,0.4)';
  let accentColor = '#2f55d4';
  let visible = true;
  let frame = 0;
  const target = { x: -9999, y: -9999 };
  const mouse = { x: -9999, y: -9999 };

  const readColors = () => {
    dotColor = token('--dot') || dotColor;
    accentColor = token('--route') || accentColor;
  };

  function draw(time: number) {
    ctx!.clearRect(0, 0, width, height);

    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        let x = i * GAP;
        let y = j * GAP;
        const wave = reduce ? 0.5 : 0.5 + 0.5 * Math.sin(time * 0.9 + i * 0.32 + j * 0.22);
        let r = 1 + wave * 0.5;
        let k = 0;

        const dx = x - mouse.x;
        const dy = y - mouse.y;
        const dist = Math.hypot(dx, dy);
        if (dist < RADIUS) {
          k = (1 - dist / RADIUS) ** 2;
          x += (dx / (dist || 1)) * k * 12;
          y += (dy / (dist || 1)) * k * 12;
          r += k * 2.4;
        }

        ctx!.globalAlpha = 0.45 + wave * 0.55;
        ctx!.fillStyle = dotColor;
        ctx!.beginPath();
        ctx!.arc(x, y, r, 0, Math.PI * 2);
        ctx!.fill();

        if (k > 0.04) {
          ctx!.globalAlpha = Math.min(1, k * 1.4);
          ctx!.fillStyle = accentColor;
          ctx!.beginPath();
          ctx!.arc(x, y, r, 0, Math.PI * 2);
          ctx!.fill();
        }
      }
    }
    ctx!.globalAlpha = 1;
  }

  const resize = () => {
    const box = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = box.width;
    height = box.height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(width / GAP) + 1;
    rows = Math.ceil(height / GAP) + 1;
    readColors();
    draw(gsap.ticker.time);
  };

  resize();
  new ResizeObserver(resize).observe(canvas);
  initTheme(() => {
    readColors();
    draw(gsap.ticker.time);
  });

  if (!reduce) {
    ScrollTrigger.create({
      trigger: hero,
      start: 'top bottom',
      end: 'bottom top',
      onToggle: (self) => {
        visible = self.isActive;
      },
    });

    if (finePointer) {
      hero.addEventListener('pointermove', (event) => {
        const box = canvas.getBoundingClientRect();
        target.x = event.clientX - box.left;
        target.y = event.clientY - box.top;
      });
      hero.addEventListener('pointerleave', () => {
        target.x = -9999;
        target.y = -9999;
      });
    }

    gsap.ticker.add((time) => {
      if (!visible) return;
      // Ease the pointer so the dots follow smoothly; jump when it re-enters.
      if (mouse.x < -999 || target.x < -999) {
        mouse.x = target.x;
        mouse.y = target.y;
      } else {
        mouse.x += (target.x - mouse.x) * 0.14;
        mouse.y += (target.y - mouse.y) * 0.14;
      }
      if (++frame % 60 === 0) readColors();
      draw(time);
    });
  }
} else {
  initTheme();
}

/* ------------------------------------------------------------------
   Project images draw themselves the first time they come into view
------------------------------------------------------------------- */
if (!reduce) {
  gsap.utils.toArray<HTMLElement>('[data-card]').forEach((card) => {
    const st = { trigger: card, start: 'top 80%', once: true } as const;
    const bars = card.querySelectorAll('[data-art="bar"]');
    const line = card.querySelector<SVGPathElement>('[data-art="line"]');
    const term = card.querySelectorAll('[data-art="term"]');
    const tiles = card.querySelectorAll('[data-art="tile"]');
    const cells = card.querySelectorAll('[data-art="cell"]');

    if (bars.length)
      gsap.from(bars, {
        scaleY: 0,
        transformOrigin: '50% 100%',
        duration: 1.2,
        ease: 'expo.out',
        stagger: 0.06,
        scrollTrigger: st,
      });
    if (line) {
      const length = line.getTotalLength();
      gsap.fromTo(
        line,
        { strokeDasharray: length, strokeDashoffset: length },
        { strokeDashoffset: 0, duration: 1.8, ease: 'power2.inOut', delay: 0.2, scrollTrigger: st },
      );
    }
    if (term.length)
      gsap.from(term, {
        scaleX: 0,
        transformOrigin: '0% 50%',
        duration: 0.9,
        ease: 'expo.out',
        stagger: 0.12,
        scrollTrigger: st,
      });
    if (tiles.length)
      gsap.from(tiles, {
        scale: 0.5,
        opacity: 0,
        transformOrigin: '50% 50%',
        duration: 0.9,
        ease: 'back.out(1.6)',
        stagger: 0.05,
        scrollTrigger: st,
      });
    if (cells.length)
      gsap.from(cells, {
        opacity: 0,
        duration: 0.5,
        ease: 'power1.out',
        stagger: { each: 0.025, from: 'random' },
        scrollTrigger: st,
      });
  });
}

document.fonts?.ready.then(() => {
  ScrollTrigger.refresh();
  buildRoute();
});
