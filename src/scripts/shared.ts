// Shared behaviour: smooth scroll, anchors, theme toggle, mobile menu and
// the copy buttons.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
export const root = document.documentElement;
export const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

/** Duration helper: 0 when the reader prefers reduced motion. */
export const d = (seconds: number) => (reduce ? 0 : seconds);

let lenis: Lenis | null = null;

export function initLenis() {
  if (reduce) return null;
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis?.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

export function scrollToTarget(target: HTMLElement | number, offset = 0) {
  if (lenis) {
    lenis.scrollTo(target, { duration: 1.4, offset: typeof target === 'number' ? 0 : -offset });
  } else if (typeof target === 'number') {
    window.scrollTo({ top: target });
  } else {
    target.scrollIntoView();
  }
}

/* ------------------------------------------------------------------
   Mobile menu
------------------------------------------------------------------- */
const nav = () => document.querySelector<HTMLElement>('[data-nav]');
const burger = () => document.querySelector<HTMLButtonElement>('[data-burger]');

export function closeMenu() {
  const bar = nav();
  if (!bar?.hasAttribute('data-open')) return;
  bar.removeAttribute('data-open');
  burger()?.setAttribute('aria-expanded', 'false');
  burger()?.setAttribute('aria-label', 'Open menu');
}

export function initMenu() {
  const bar = nav();
  const button = burger();
  button?.addEventListener('click', () => {
    const open = !bar?.hasAttribute('data-open');
    bar?.toggleAttribute('data-open', open);
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  // Close when the layout grows past the mobile breakpoint.
  window
    .matchMedia('(min-width: 52.01rem)')
    .addEventListener('change', (e) => e.matches && closeMenu());
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && bar?.hasAttribute('data-open')) {
      closeMenu();
      button?.focus();
    }
  });
}

/* ------------------------------------------------------------------
   Anchors
------------------------------------------------------------------- */
export function initAnchors(offset: number) {
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const hash = link.getAttribute('href');
      if (!hash) return;

      // Placeholder links should not jump to the top of the page.
      if (hash === '#') {
        event.preventDefault();
        return;
      }

      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (!target) return;

      closeMenu();
      if (!lenis) return; // let the browser jump, honouring scroll-margin-top

      event.preventDefault();
      scrollToTarget(hash === '#top' ? 0 : target, offset);
      history.pushState(null, '', hash);

      // Move focus for keyboard and screen-reader users without a second jump.
      if (!target.matches('a, button, input, select, textarea, [tabindex]')) {
        target.setAttribute('tabindex', '-1');
      }
      target.focus({ preventScroll: true });
    });
  });
}

/* ------------------------------------------------------------------
   Theme toggle: light, dark, or the system setting until chosen
------------------------------------------------------------------- */
export const currentTheme = () => root.dataset.theme ?? (systemDark.matches ? 'dark' : 'light');

export function initTheme(onChange?: () => void) {
  const button = document.querySelector<HTMLButtonElement>('[data-theme-toggle]');
  const sync = () =>
    button?.setAttribute(
      'aria-label',
      currentTheme() === 'dark' ? 'Switch to light theme' : 'Switch to dark theme',
    );

  button?.addEventListener('click', () => {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    root.classList.add('theme-anim');
    root.dataset.theme = next;
    try {
      localStorage.setItem('theme', next);
    } catch {
      /* Storage can be blocked; the choice then lasts for this visit only. */
    }
    sync();
    onChange?.();
    window.setTimeout(() => root.classList.remove('theme-anim'), 450);
  });

  systemDark.addEventListener('change', () => {
    sync();
    onChange?.();
  });
  sync();
}

/** Read a CSS custom property from the root, e.g. a colour token. */
export const token = (name: string) => getComputedStyle(root).getPropertyValue(name).trim();

/* ------------------------------------------------------------------
   Copy buttons
   Each [data-copy] button copies its value. Its nearest [data-copy-scope]
   holds the visible text to select if the clipboard is refused, and the
   status line that announces the result to screen readers.
------------------------------------------------------------------- */
export function initCopy() {
  document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((button) => {
    const scope = button.closest<HTMLElement>('[data-copy-scope]') ?? document.body;
    const label = button.querySelector<HTMLElement>('[data-copy-label]');
    const status = scope.querySelector<HTMLElement>('[data-copy-status]');
    const idle = label?.textContent ?? '';
    const done = button.dataset.copyDone ?? 'Copied';
    const selected = button.dataset.copySelected ?? 'Selected';
    let timer: number | undefined;

    button.addEventListener('click', async () => {
      let copied = true;
      try {
        await navigator.clipboard.writeText(button.dataset.copy ?? '');
      } catch {
        // Clipboard access can be refused (embedded views, older browsers).
        // Select the text instead so it can be copied by hand.
        copied = false;
        const text = scope.querySelector('[data-copy-text]');
        if (text) window.getSelection()?.selectAllChildren(text);
      }
      if (label) label.textContent = copied ? done : selected;
      if (status) status.textContent = copied ? done : `${selected}. Copy it with your keyboard.`;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (label) label.textContent = idle;
        if (status) status.textContent = '';
      }, 2600);
    });
  });
}

/** Mark the nav link for the section being read. */
export function trackSections(ids: string[], onActive?: (id: string) => void) {
  const links = gsap.utils.toArray<HTMLAnchorElement>('[data-nav-link]');
  let active = '';
  const set = (id: string) => {
    if (id === active) return;
    active = id;
    links.forEach((l) => {
      if (l.getAttribute('href') === `#${id}`) l.setAttribute('aria-current', 'true');
      else l.removeAttribute('aria-current');
    });
    onActive?.(id);
  };
  ids.forEach((id) => {
    const section = document.getElementById(id);
    if (!section) return;
    ScrollTrigger.create({
      trigger: section,
      start: 'top 50%',
      end: 'bottom 50%',
      onToggle: (self) => {
        if (self.isActive) set(id);
        else if (active === id) set('');
      },
    });
  });
}

export { gsap, ScrollTrigger };
