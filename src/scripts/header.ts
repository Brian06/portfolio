import { initAnchorLinks, prefersReducedMotion } from './scroll';

const root = document.documentElement;
const systemDark = matchMedia('(prefers-color-scheme: dark)');

type Theme = 'light' | 'dark';

const currentTheme = (): Theme =>
  (root.dataset.theme as Theme | undefined) ?? (systemDark.matches ? 'dark' : 'light');

function initThemeToggle(): void {
  const toggle = document.querySelector<HTMLButtonElement>('[data-theme-toggle]');
  if (!toggle) return;

  const syncLabel = () =>
    toggle.setAttribute(
      'aria-label',
      currentTheme() === 'dark' ? 'Switch to light theme' : 'Switch to dark theme',
    );

  toggle.addEventListener('click', () => {
    const next: Theme = currentTheme() === 'dark' ? 'light' : 'dark';
    root.classList.add('theme-anim');
    root.dataset.theme = next;
    try {
      localStorage.setItem('theme', next);
    } catch {
      /* storage unavailable: choice lasts for this page view */
    }
    syncLabel();
    window.setTimeout(() => root.classList.remove('theme-anim'), 450);
  });

  systemDark.addEventListener('change', syncLabel);
  syncLabel();
}

function initMenu(header: HTMLElement): () => void {
  const burger = header.querySelector<HTMLButtonElement>('[data-burger]');

  const setOpen = (open: boolean) => {
    header.classList.toggle('is-open', open);
    burger?.setAttribute('aria-expanded', String(open));
    burger?.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  const close = () => header.classList.contains('is-open') && setOpen(false);

  burger?.addEventListener('click', () => setOpen(!header.classList.contains('is-open')));
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && header.classList.contains('is-open')) {
      close();
      burger?.focus();
    }
  });
  // Close when the layout grows past the mobile breakpoint.
  matchMedia('(width >= 50rem)').addEventListener('change', (e) => e.matches && close());

  return close;
}

function initScrolledState(header: HTMLElement): void {
  let ticking = false;
  const update = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 8);
    ticking = false;
  };
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true },
  );
  update();
}

/** Marks the link for the section crossing 45% of the viewport and slides the underline to it. */
function initActiveSection(header: HTMLElement): void {
  const list = header.querySelector<HTMLElement>('[data-nav-list]');
  const indicator = header.querySelector<HTMLElement>('[data-nav-indicator]');
  const links = [...header.querySelectorAll<HTMLAnchorElement>('[data-nav-link]')];
  if (!list || !indicator || links.length === 0) return;

  const ids = [...links.map((l) => l.hash.slice(1)), 'contact'];
  const sections = ids
    .map((id) => document.getElementById(id))
    .filter((el): el is HTMLElement => el !== null);

  let active = '';
  const animate = !prefersReducedMotion();

  const place = (withTransition: boolean) => {
    const link = links.find((l) => l.hash === `#${active}`);
    indicator.style.transition = withTransition
      ? 'transform .55s cubic-bezier(.22,1,.36,1), width .55s cubic-bezier(.22,1,.36,1), opacity .3s'
      : 'opacity .3s';
    if (!link) {
      indicator.style.opacity = '0';
      return;
    }
    const l = link.getBoundingClientRect();
    const p = list.getBoundingClientRect();
    indicator.style.transform = `translateX(${l.left - p.left + 14}px)`;
    indicator.style.width = `${l.width - 28}px`;
    indicator.style.opacity = '1';
  };

  const setActive = (id: string) => {
    if (id === active) return;
    const wasHidden = !links.some((l) => l.hash === `#${active}`);
    active = id;
    for (const link of links) {
      if (link.hash === `#${id}`) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
    // Appear in place rather than sliding in from the left edge.
    place(animate && !wasHidden);
  };

  // A zero-height band at 45% of the viewport: whichever section overlaps it is active.
  const visible = new Set<string>();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target.id);
        else visible.delete(entry.target.id);
      }
      setActive(ids.find((id) => visible.has(id)) ?? '');
    },
    { rootMargin: '-45% 0px -55% 0px' },
  );
  sections.forEach((s) => observer.observe(s));

  window.addEventListener('resize', () => place(false), { passive: true });
  document.fonts?.ready.then(() => place(false));
}

export function initHeader(): void {
  const header = document.querySelector<HTMLElement>('[data-nav]');
  initThemeToggle();
  if (!header) return;
  const closeMenu = initMenu(header);
  initAnchorLinks(closeMenu);
  initScrolledState(header);
  initActiveSection(header);
}
