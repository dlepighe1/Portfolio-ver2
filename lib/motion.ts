// ── Motion tokens ─────────────────────────────────────────────────────────────
// One source of truth for every duration and curve in the app, so nothing is
// animated with an ad-hoc number. Mirrors the CSS custom properties in
// index.css (--ease-*, --dur-*) — keep the two in sync when editing.
//
// Timing philosophy:
//   • UI animations stay under 300ms. A 180ms dropdown genuinely feels more
//     responsive than a 400ms one, and perceived speed is most of the product.
//   • Both enters AND exits decelerate. `ease-in` starts slow, which is exactly
//     the moment the user is watching most closely, so it reads as lag. The
//     asymmetry between enter and exit comes from duration, not from the curve:
//     leaving is always faster than arriving.
//   • Travel distance stays small (6–12px). Large travel is what makes a page
//     feel slow even when the duration is short.
//   • Anything a user can grab mid-flight gets a spring, not a duration —
//     springs animate from the current on-screen value and survive interruption.

/** Cubic-bezier control points, in the tuple form framer-motion expects. */
export const EASE = {
  /**
   * Strong deceleration. The default for essentially everything, entering or
   * exiting. Noticeably punchier than the built-in `easeOut`, which is too
   * weak to read as intentional.
   */
  out: [0.23, 1, 0.32, 1],
  /** Gentler deceleration, for large surfaces where `out` snaps too hard. */
  outSoft: [0.22, 0.61, 0.36, 1],
  /** Symmetrical. Only for elements moving *between* two on-screen positions. */
  inOut: [0.77, 0, 0.175, 1],
  /** iOS drawer/sheet curve (via Ionic). For anything that slides from an edge. */
  drawer: [0.32, 0.72, 0, 1],
  /** Slight overshoot. Small interactive elements only — never on a large panel. */
  overshoot: [0.34, 1.4, 0.64, 1],
} as const;

/** Durations in seconds (framer-motion's unit). */
export const DUR = {
  /** 120ms — press feedback, colour, focus rings. */
  instant: 0.12,
  /** 160ms — hover lift, exits, small toggles. */
  fast: 0.16,
  /** 220ms — the workhorse: card enters, dropdowns, tab indicators. */
  base: 0.22,
  /** 280ms — section reveals, panel slides. At the top of the useful range. */
  slow: 0.28,
  /** 420ms — page transitions and modal choreography only. */
  slower: 0.42,
} as const;

/**
 * Springs, expressed in Apple's two designer-facing parameters rather than the
 * mass/stiffness/damping triplet: `bounce` is the overshoot (0 = critically
 * damped) and `duration` is the response time.
 *
 * Default to `bounce: 0`. Overshoot on a menu that simply faded in feels wrong;
 * overshoot is only earned when the gesture itself carried momentum.
 */
export const SPRING = { type: 'spring', bounce: 0, duration: 0.4 } as const;

/** For momentum-carrying interactions — a flick, a throw, a drag release. */
export const SPRING_MOMENTUM = { type: 'spring', bounce: 0.2, duration: 0.4 } as const;

/** Vertical travel for reveals, in px. Deliberately small. */
export const TRAVEL = { sm: 6, base: 10, lg: 16 } as const;

// ── Reusable variants ─────────────────────────────────────────────────────────

/** Standard "rise into place" reveal. Pair with `staggerParent` for lists. */
export const riseIn = {
  hidden: { opacity: 0, y: TRAVEL.base },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: DUR.slow, ease: EASE.out },
  },
} as const;

/**
 * Parent for staggered children. Keep `stagger` in the 30–80ms band: below it
 * the cascade is invisible, above it the list stops reading as one gesture and
 * starts reading as items queueing up.
 */
export const staggerParent = (stagger = 0.045, delayChildren = 0) => ({
  hidden: {},
  visible: { transition: { staggerChildren: stagger, delayChildren } },
});

/**
 * Page-level transition. Exit is both shorter and shallower than the enter —
 * leaving a page should never cost the user time.
 */
export const pageTransition = {
  initial: { opacity: 0, y: TRAVEL.base },
  animate: { opacity: 1, y: 0, transition: { duration: DUR.slow, ease: EASE.out } },
  exit: { opacity: 0, y: -TRAVEL.sm, transition: { duration: DUR.fast, ease: EASE.out } },
} as const;

/**
 * Modal / lightbox panel. Scales from 0.96 rather than 0 — nothing in the
 * physical world appears out of literally nothing, and `scale(0)` reads as it.
 * Modals keep `transform-origin: center`; they are not anchored to a trigger.
 */
export const dialogPanel = {
  initial: { opacity: 0, scale: 0.96 },
  animate: { opacity: 1, scale: 1, transition: { duration: DUR.base, ease: EASE.out } },
  exit: { opacity: 0, scale: 0.98, transition: { duration: DUR.fast, ease: EASE.out } },
} as const;

/** Collapses any variant above to an instant cut for reduced-motion users. */
export const NO_MOTION = { duration: 0 } as const;
