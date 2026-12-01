/**
 * Shared in-page navigation. Uses smooth scrolling once the motion module has
 * registered one, and native anchor jumps (honouring scroll-padding) before that.
 */
type Scroller = (target: HTMLElement | 0) => void;

let smoothScroll: Scroller | null = null;

export function setSmoothScroller(fn: Scroller): void {
  smoothScroll = fn;
}

export const prefersReducedMotion = (): boolean =>
  matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Handles clicks on every same-page `#hash` link. */
export function initAnchorLinks(onNavigate?: () => void): void {
  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const link = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
    if (!link) return;

    const hash = link.getAttribute('href') ?? '';
    if (hash === '#') {
      event.preventDefault(); // placeholder link
      return;
    }

    const target = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (!target) return;

    onNavigate?.();
    if (!smoothScroll) return; // let the browser do it

    event.preventDefault();
    smoothScroll(hash === '#top' ? 0 : target);
    history.pushState(null, '', hash);

    // Move focus for keyboard and screen-reader users without a second jump.
    if (!target.matches('a, button, input, select, textarea, [tabindex]')) {
      target.setAttribute('tabindex', '-1');
    }
    target.focus({ preventScroll: true });
  });
}
