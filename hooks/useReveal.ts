import { useEffect, useRef } from 'react';

// ── Scroll reveal ─────────────────────────────────────────────────────────────
// Returns a ref to attach to the element that should reveal. The element must
// carry the `.reveal` class; this hook only toggles state classes on it.
//
// Three deliberate properties:
//
// 1. One shared IntersectionObserver for the whole page, not one per element.
//    A case study renders 20+ reveals; 20 observers means 20 sets of callbacks
//    competing on the main thread during exactly the scroll we are trying to
//    keep smooth.
//
// 2. No per-frame JavaScript at all. The hook adds a class and the animation is
//    a plain CSS transition, which the compositor runs off the main thread. A
//    framer-motion equivalent drives every frame through requestAnimationFrame
//    on the main thread, so it drops frames precisely when the page is busy —
//    during route changes and image decodes, which is when reveals fire.
//
// 3. On completion the element is marked `.is-settled`, which drops the
//    transition and resets `translate` to `none`. That returns it to a fully
//    static, unpromoted state. Leaving dozens of composited layers alive after
//    their animation has finished is what turns a glass panel into a stale grey
//    rectangle (see the long note in index.css).

type RevealTarget = HTMLElement & { __revealDone?: boolean };

let observer: IntersectionObserver | null = null;

function getObserver(): IntersectionObserver | null {
  if (typeof IntersectionObserver === 'undefined') return null;
  if (observer) return observer;

  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target as RevealTarget;
        el.classList.add('is-visible');
        observer!.unobserve(el);

        // `transitionend` fires once per animated property, and the two reveal
        // variants animate different sets (`.reveal` fades and travels,
        // `.reveal-lift` only travels). Settling on the first of either that
        // completes is correct — they share one duration, so the first to
        // finish is the last to finish.
        const settle = (e: TransitionEvent) => {
          if (e.target !== el) return;
          if (e.propertyName !== 'opacity' && e.propertyName !== 'translate') return;
          el.classList.add('is-settled');
          el.removeEventListener('transitionend', settle);
        };
        el.addEventListener('transitionend', settle);

        // Safety net: if the element is display:none'd or its transition is
        // cancelled, `transitionend` never fires and the layer would stay
        // promoted forever. Settle it manually once the duration has elapsed.
        window.setTimeout(() => {
          if (!el.isConnected) return;
          el.classList.add('is-settled');
          el.removeEventListener('transitionend', settle);
        }, 900);
      }
    },
    // Fire slightly before the element reaches the viewport edge, so the reveal
    // is already underway by the time the user could notice it was hidden.
    { rootMargin: '0px 0px -8% 0px', threshold: 0.01 }
  );
  return observer;
}

interface RevealOptions {
  /** Stagger, in ms, applied as a CSS transition-delay. Keep within 30–80ms steps. */
  delay?: number;
  /** Travel distance in px. Defaults to the CSS default of 10px. */
  distance?: number;
}

export function useReveal<T extends HTMLElement = HTMLDivElement>({
  delay = 0,
  distance,
}: RevealOptions = {}) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current as RevealTarget | null;
    if (!el) return;

    if (delay) el.style.setProperty('--reveal-delay', `${delay}ms`);
    if (distance !== undefined) el.style.setProperty('--reveal-y', `${distance}px`);

    const io = getObserver();
    if (!io) {
      // No IntersectionObserver: show the content rather than hiding it forever.
      el.classList.add('is-visible', 'is-settled');
      return;
    }

    io.observe(el);
    return () => io.unobserve(el);
  }, [delay, distance]);

  return ref;
}
