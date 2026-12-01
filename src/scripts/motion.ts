/**
 * Scroll-driven motion: smooth scrolling, title reveals, card illustrations
 * and the experience timeline. Loaded lazily, and only when the reader allows
 * motion; the CSS shows everything when this module never runs.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { setSmoothScroller } from './scroll';

function initSmoothScroll(): void {
  const lenis = new Lenis({ lerp: 0.11, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  // Lenis honours the html `scroll-padding-top`, so the fixed nav needs no JS offset.
  setSmoothScroller((target) => lenis.scrollTo(target, { duration: 1.4 }));
}

function initTitles(): void {
  for (const title of gsap.utils.toArray<HTMLElement>('[data-title]')) {
    gsap.fromTo(
      title,
      { yPercent: 105, opacity: 1 },
      {
        yPercent: 0,
        opacity: 1,
        duration: 1.1,
        ease: 'expo.out',
        scrollTrigger: { trigger: title, start: 'top 88%', once: true },
      },
    );
  }
}

function initCards(): void {
  for (const card of gsap.utils.toArray<HTMLElement>('[data-card]')) {
    const scrollTrigger = { trigger: card, start: 'top 80%', once: true };
    const q = (kind: string) => card.querySelectorAll<SVGElement>(`[data-art="${kind}"]`);

    const bars = q('bar');
    if (bars.length) {
      gsap.from(bars, {
        scaleY: 0,
        transformOrigin: '50% 100%',
        duration: 1.2,
        ease: 'expo.out',
        stagger: 0.06,
        scrollTrigger,
      });
    }

    const line = card.querySelector<SVGPathElement>('[data-art="line"]');
    if (line) {
      const length = line.getTotalLength();
      gsap.fromTo(
        line,
        { strokeDasharray: length, strokeDashoffset: length },
        { strokeDashoffset: 0, duration: 1.8, ease: 'power2.inOut', delay: 0.2, scrollTrigger },
      );
    }

    const term = q('term');
    if (term.length) {
      gsap.from(term, {
        scaleX: 0,
        transformOrigin: '0% 50%',
        duration: 0.9,
        ease: 'expo.out',
        stagger: 0.12,
        scrollTrigger,
      });
    }

    const tiles = q('tile');
    if (tiles.length) {
      gsap.from(tiles, {
        scale: 0.5,
        opacity: 0,
        transformOrigin: '50% 50%',
        duration: 0.9,
        ease: 'back.out(1.6)',
        stagger: 0.05,
        scrollTrigger,
      });
    }

    const cells = q('cell');
    if (cells.length) {
      gsap.from(cells, {
        opacity: 0,
        duration: 0.5,
        ease: 'power1.out',
        stagger: { each: 0.025, from: 'random' },
        scrollTrigger,
      });
    }
  }
}

function initTimeline(): void {
  const timeline = document.querySelector<HTMLElement>('[data-timeline]');
  if (!timeline) return;

  gsap.to('.timeline__fill', {
    scaleY: 1,
    ease: 'none',
    scrollTrigger: { trigger: timeline, start: 'top 60%', end: 'bottom 60%', scrub: true },
  });

  for (const job of gsap.utils.toArray<HTMLElement>('[data-job]')) {
    ScrollTrigger.create({
      trigger: job,
      start: 'top 60%',
      onEnter: () => job.classList.add('is-reached'),
      onLeaveBack: () => job.classList.remove('is-reached'),
    });
  }
}

export function initMotion(): void {
  gsap.registerPlugin(ScrollTrigger);
  try {
    initSmoothScroll();
    initTitles();
    initCards();
    initTimeline();
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  } catch (error) {
    // Never leave content hidden behind a failed animation.
    document.documentElement.classList.remove('motion');
    throw error;
  }
}
