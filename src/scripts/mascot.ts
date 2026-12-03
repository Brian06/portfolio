// Pip, the mascot who walks the route. The route script tells it where it
// is, which section it is in and whether it is moving; this file decides
// how that looks.
import { gsap } from './shared';

export type Pose = 'wave' | 'mug' | 'book' | 'laptop' | 'wrench' | 'letter';

type Point = [number, number];

// Where the hands go to hold each prop, on the 64 × 64 grid.
const HANDS: Record<Pose, { l: Point; r: Point }> = {
  wave: { l: [15, 38], r: [51, 21] },
  mug: { l: [15, 38], r: [43, 43] },
  book: { l: [19, 46], r: [45, 46] },
  laptop: { l: [23, 55], r: [41, 55] },
  wrench: { l: [15, 38], r: [50, 31] },
  letter: { l: [21, 46], r: [43, 46] },
};

// Where the eyes look in each pose.
const LOOK: Record<Pose, Point> = {
  wave: [0, 0],
  mug: [1.2, 0],
  book: [0, 1.6],
  laptop: [0, 1.8],
  wrench: [1.2, -1.4],
  letter: [0, 0.8],
};

export function createMascot(holder: HTMLElement, reduce: boolean) {
  // holder is positioned on the route; el inside it is what GSAP animates.
  const el = holder.querySelector<HTMLElement>('[data-mascot-inner]') ?? holder;
  const q = <T extends Element>(selector: string) => el.querySelector<T>(selector)!;
  const qa = <T extends Element>(selector: string) => Array.from(el.querySelectorAll<T>(selector));

  const handL = q<SVGCircleElement>('[data-m-hand="l"]');
  const handR = q<SVGCircleElement>('[data-m-hand="r"]');
  const footL = q<SVGEllipseElement>('[data-m-foot="l"]');
  const footR = q<SVGEllipseElement>('[data-m-foot="r"]');
  const body = q<SVGGElement>('[data-m-body]');
  const eyes = q<SVGGElement>('[data-m-eyes]');
  const pupils = q<SVGGElement>('[data-m-pupils]');
  const sprout = q<SVGGElement>('[data-m-sprout]');
  const props = Object.fromEntries(
    qa<SVGGElement>('[data-prop]').map((g) => [g.dataset.prop, g]),
  ) as Record<Pose, SVGGElement>;

  let pose: Pose | null = null;
  let moving = false;
  let idle: gsap.Context | null = null;

  /* Always on: blinking and a sprout that sways */
  if (!reduce) {
    gsap
      .timeline({ repeat: -1, repeatDelay: 2.6, delay: 1.5 })
      .to(eyes, { scaleY: 0.1, transformOrigin: '50% 50%', duration: 0.07, ease: 'power1.in' })
      .to(eyes, { scaleY: 1, duration: 0.12, ease: 'power1.out' });

    gsap.fromTo(
      sprout,
      { rotation: -7 },
      {
        rotation: 7,
        svgOrigin: '32 18',
        smoothOrigin: false,
        duration: 1.6,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
      },
    );
  }

  /* Walk cycle: feet step in turn while the body bobs */
  const walk = gsap
    .timeline({ repeat: -1, paused: true, defaults: { duration: 0.13, ease: 'sine.inOut' } })
    .to(footL, { attr: { cy: 47.2 } })
    .to(body, { y: -1.4 }, '<')
    .to(footL, { attr: { cy: 50.5 } })
    .to(body, { y: 0 }, '<')
    .to(footR, { attr: { cy: 47.2 } })
    .to(body, { y: -1.4 }, '<')
    .to(footR, { attr: { cy: 50.5 } })
    .to(body, { y: 0 }, '<');

  /* What each pose does while Pip stands still */
  function idleFor(p: Pose) {
    switch (p) {
      case 'wave':
        gsap.fromTo(
          handR,
          { rotation: -16 },
          {
            rotation: 16,
            svgOrigin: '44 32',
            smoothOrigin: false,
            duration: 0.32,
            ease: 'sine.inOut',
            yoyo: true,
            repeat: -1,
          },
        );
        break;

      case 'mug':
        gsap.fromTo(
          qa('[data-m-steam]'),
          { y: 0, opacity: 0.9 },
          { y: -5, opacity: 0, duration: 1.4, ease: 'sine.out', stagger: 0.6, repeat: -1 },
        );
        // Every few seconds, a sip.
        gsap
          .timeline({ repeat: -1, repeatDelay: 2.4 })
          .to([props.mug, handR], {
            y: -4,
            x: -2,
            rotation: -12,
            svgOrigin: '47 47',
            smoothOrigin: false,
            duration: 0.35,
            ease: 'power2.out',
          })
          .to(
            [props.mug, handR],
            { y: 0, x: 0, rotation: 0, duration: 0.35, ease: 'power2.in' },
            '+=0.5',
          );
        break;

      case 'book': {
        const page = q('[data-m-page]');
        gsap
          .timeline({ repeat: -1, repeatDelay: 1.4 })
          .fromTo(
            page,
            { scaleX: 1 },
            {
              scaleX: -1,
              svgOrigin: '32 46',
              smoothOrigin: false,
              duration: 0.7,
              ease: 'power2.inOut',
            },
          )
          .set(page, { scaleX: 1 });
        // A small nod as Pip reads along.
        gsap.fromTo(
          body,
          { rotation: -2 },
          {
            rotation: 2,
            svgOrigin: '32 50',
            smoothOrigin: false,
            duration: 1.1,
            ease: 'sine.inOut',
            yoyo: true,
            repeat: -1,
          },
        );
        break;
      }

      case 'laptop':
        gsap
          .timeline({ repeat: -1, repeatDelay: 0.6 })
          .fromTo(
            qa('[data-m-code]'),
            { scaleX: 0 },
            {
              scaleX: 1,
              transformOrigin: '0% 50%',
              duration: 0.35,
              ease: 'steps(6)',
              stagger: 0.4,
            },
          )
          .to({}, { duration: 0.8 });
        gsap.to(q('[data-m-caret]'), {
          opacity: 0,
          duration: 0.4,
          ease: 'steps(1)',
          yoyo: true,
          repeat: -1,
        });
        gsap.to(handL, {
          attr: { cy: 53.2 },
          duration: 0.11,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
        });
        gsap.to(handR, {
          attr: { cy: 53.2 },
          duration: 0.11,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
          delay: 0.07,
        });
        break;

      case 'wrench':
        gsap.fromTo(
          q('[data-m-wrench]'),
          { rotation: -22 },
          {
            rotation: 18,
            svgOrigin: '50 31',
            smoothOrigin: false,
            duration: 0.45,
            ease: 'sine.inOut',
            yoyo: true,
            repeat: -1,
          },
        );
        gsap.to(q('[data-m-gear]'), {
          rotation: 360,
          svgOrigin: '13 20',
          smoothOrigin: false,
          duration: 2.4,
          ease: 'none',
          repeat: -1,
        });
        break;

      case 'letter':
        gsap
          .timeline({ repeat: -1, repeatDelay: 0.6 })
          .fromTo(
            q('[data-m-heart]'),
            { y: 4, opacity: 0, scale: 0.6, transformOrigin: '50% 50%' },
            { y: -3, opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(2)' },
          )
          .to(q('[data-m-heart]'), { y: -10, opacity: 0, duration: 0.7, ease: 'power1.in' });
        break;
    }
  }

  function setPose(next: Pose) {
    if (next === pose) return;
    const prev = pose;
    pose = next;

    // Stop the old pose's loops and put everything they moved back.
    idle?.revert();

    const t = reduce ? 0 : 1;
    if (prev)
      gsap.to(props[prev], {
        opacity: 0,
        scale: 0.6,
        transformOrigin: '50% 100%',
        smoothOrigin: false,
        duration: 0.18 * t,
        overwrite: true,
      });
    gsap.fromTo(
      props[next],
      // Same origin as the exit, with smoothOrigin off: GSAP otherwise shifts
      // an SVG element to hide an origin change, and the shift adds up each
      // time a prop comes back, so the gadgets crept up the page.
      { opacity: 0, scale: 0.4, x: 0, y: 0, transformOrigin: '50% 100%', smoothOrigin: false },
      {
        opacity: 1,
        scale: 1,
        duration: 0.45 * t,
        delay: prev ? 0.12 * t : 0,
        ease: 'back.out(2)',
        overwrite: true,
      },
    );

    const hands = HANDS[next];
    gsap.to(handL, {
      attr: { cx: hands.l[0], cy: hands.l[1] },
      duration: 0.35 * t,
      ease: 'power3.out',
      overwrite: 'auto',
    });
    gsap.to(handR, {
      attr: { cx: hands.r[0], cy: hands.r[1] },
      duration: 0.35 * t,
      ease: 'power3.out',
      overwrite: 'auto',
    });
    gsap.to(pupils, { x: LOOK[next][0], y: LOOK[next][1], duration: 0.3 * t });

    if (reduce) return;
    // A little hop when Pip arrives somewhere new, then the pose's own loop.
    gsap.fromTo(el, { y: 0 }, { y: -6, duration: 0.16, ease: 'power2.out', yoyo: true, repeat: 1 });
    gsap.delayedCall(0.4, () => {
      if (pose !== next) return;
      idle = gsap.context(() => idleFor(next));
    });
  }

  function setMoving(next: boolean) {
    if (reduce || next === moving) return;
    moving = next;
    if (moving) {
      walk.play();
    } else {
      walk.pause();
      gsap.to([footL, footR], { attr: { cy: 50.5 }, duration: 0.15 });
      gsap.to(body, { y: 0, duration: 0.15 });
    }
  }

  /** Lean into sideways travel, upright when going straight down. */
  function setTilt(deg: number) {
    if (reduce) return;
    gsap.to(el, { rotation: deg, duration: 0.35, ease: 'power2.out', overwrite: 'auto' });
  }

  /** Place Pip on the route. */
  function position(x: number, y: number) {
    holder.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    // Pip stays hidden until it is on the route, so it never shows up in a corner.
    holder.setAttribute('data-placed', '');
  }

  function appear() {
    gsap.fromTo(
      el,
      { opacity: 0, scale: 0 },
      { opacity: 1, scale: 1, duration: 0.7, ease: 'back.out(2.2)' },
    );
  }

  return { setPose, setMoving, setTilt, position, appear };
}
