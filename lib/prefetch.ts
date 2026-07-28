import type { Project } from '../types';

// Background warm-up after first paint: pull every route chunk and the
// project imagery into cache during idle time, so navigating anywhere
// renders instantly and completely. Never blocks the initial render.
const routeImporters: Array<() => Promise<unknown>> = [
  () => import('../pages/Home'),
  () => import('../pages/About'),
  () => import('../pages/Projects'),
  () => import('../pages/Contact'),
  () => import('../pages/ProjectDetails'),
];

let started = false;

export const prefetchAppAssets = (projects: Project[]): void => {
  if (started || typeof window === 'undefined') return;
  started = true;

  const idle: (cb: () => void) => void =
    'requestIdleCallback' in window
      ? (cb) => window.requestIdleCallback(cb)
      : (cb) => window.setTimeout(cb, 300);

  // Route chunks are tiny (2–7 kB gzipped each) — always prefetch.
  idle(() => {
    routeImporters.forEach((imp) => {
      imp().catch(() => { /* offline / dev HMR — safe to ignore */ });
    });
  });

  // Images are the heavy part — skip on data-saver connections.
  const saveData = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData === true;
  if (saveData) return;

  idle(() => {
    for (const p of projects) {
      if (p.image) {
        const img = new Image();
        img.src = p.image;
      }
    }
  });
};
