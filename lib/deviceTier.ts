// ── Device tier ───────────────────────────────────────────────────────────────
// Decides how much visual work this machine can afford, and publishes the answer
// as `data-tier` on <html> so both CSS (blur radius) and JS (wave thread count,
// frame budget) can read one shared verdict.
//
// The design goal is that the site degrades on machines that are actually slow,
// not on machines that merely *look* slow on paper. Static hints (core count,
// memory) are only a first guess — a laptop with software-only compositing can
// report 8 cores and still miss every frame. So the static guess is confirmed or
// overturned by measuring real frame pacing for the first half second.

export type Tier = 'low' | 'high';

const TIER_ATTR = 'data-tier';

interface NavigatorWithHints extends Navigator {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
}

/** Cheap, synchronous first guess from what the browser will tell us up front. */
function staticGuess(): Tier {
  if (typeof navigator === 'undefined') return 'high';
  const nav = navigator as NavigatorWithHints;

  // Save-Data is an explicit request to spend less. Honour it without arguing.
  if (nav.connection?.saveData) return 'low';

  const cores = nav.hardwareConcurrency ?? 8;
  const memory = nav.deviceMemory ?? 8;

  // deviceMemory is Chromium-only and rounds down to powers of two, so ≤4 is a
  // genuinely small machine rather than a rounding artefact.
  if (cores <= 4 || memory <= 4) return 'low';
  return 'high';
}

/**
 * Measures real frame pacing over `sampleMs`, then resolves with the observed
 * median frame duration. Sampling starts on the second frame so first-paint
 * work is not counted against the device.
 */
function measureFramePacing(sampleMs = 500): Promise<number> {
  return new Promise((resolve) => {
    if (typeof requestAnimationFrame === 'undefined') {
      resolve(16.7);
      return;
    }
    const deltas: number[] = [];
    let last = 0;
    let start = 0;

    const tick = (now: number) => {
      if (!start) {
        start = now;
        last = now;
        requestAnimationFrame(tick);
        return;
      }
      deltas.push(now - last);
      last = now;
      if (now - start < sampleMs) {
        requestAnimationFrame(tick);
      } else {
        deltas.sort((a, b) => a - b);
        resolve(deltas[Math.floor(deltas.length / 2)] ?? 16.7);
      }
    };
    requestAnimationFrame(tick);
  });
}

let cachedTier: Tier | null = null;

/** The current verdict. Safe to call before `initDeviceTier` has settled. */
export function getTier(): Tier {
  if (cachedTier) return cachedTier;
  cachedTier = staticGuess();
  return cachedTier;
}

/** Subscribers are re-notified if the runtime probe overturns the static guess. */
const listeners = new Set<(tier: Tier) => void>();

export function onTierChange(fn: (tier: Tier) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function applyTier(tier: Tier) {
  if (cachedTier === tier) return;
  cachedTier = tier;
  document.documentElement.setAttribute(TIER_ATTR, tier);
  listeners.forEach((fn) => fn(tier));
}

/** Median frame duration above this means the machine is not holding ~50fps. */
const SLOW_FRAME_MS = 24;

/**
 * Publishes the static guess immediately (so the first paint is already correct
 * for obviously-small devices), then confirms it against measured frame pacing.
 *
 * Two guards against downgrading a machine that is merely busy rather than slow:
 *
 * • The first sample is discarded. Boot is the least representative moment on
 *   the page — route chunks are still evaluating and images are still decoding,
 *   so almost any device looks slow if measured there.
 * • Two consecutive slow samples are required. A single GC pause or a
 *   backgrounded tab is enough to produce one bad reading, and dropping a
 *   capable machine to the low tier for the rest of the session on that
 *   evidence is worse than briefly overspending on a slow one.
 *
 * The probe can only ever downgrade. A machine that idles at 60fps with nothing
 * on screen has not proved it can also composite a page full of
 * backdrop-filters, so a fast reading is never treated as permission to promote
 * a device the static hints already flagged as small.
 */
export function initDeviceTier(): void {
  if (typeof document === 'undefined') return;

  const guess = staticGuess();
  cachedTier = guess;
  document.documentElement.setAttribute(TIER_ATTR, guess);

  if (guess === 'low') return;

  const run = async () => {
    // Throw away the boot sample entirely.
    await measureFramePacing(400);
    if (document.hidden) return;

    const first = await measureFramePacing(600);
    if (first <= SLOW_FRAME_MS || document.hidden) return;

    const second = await measureFramePacing(600);
    if (second > SLOW_FRAME_MS) applyTier('low');
  };

  // Wait for the page to go idle before judging it.
  const idle: (cb: () => void) => unknown =
    (window as unknown as { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback
    ?? ((cb: () => void) => window.setTimeout(cb, 1200));
  idle(() => { void run(); });
}
