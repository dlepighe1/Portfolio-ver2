import React, { useEffect, useState } from 'react';

const SPLINE_SRC = 'https://unpkg.com/@splinetool/viewer@1.12.97/build/spline-viewer.js';
const SCENE_URL = 'https://prod.spline.design/SdkUBXEW2mbQJYn1/scene.splinecode';

// Load the viewer runtime once per session, and only when actually needed —
// the multi-MB Spline runtime was previously fetched for every visitor on
// every device before first paint.
let scriptPromise: Promise<void> | null = null;
const loadSplineScript = () => {
  if (!scriptPromise) {
    scriptPromise = new Promise<void>((resolve, reject) => {
      const s = document.createElement('script');
      s.type = 'module';
      s.src = SPLINE_SRC;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error('spline viewer failed to load'));
      document.head.appendChild(s);
    });
  }
  return scriptPromise;
};

// Poster shown on mobile, for reduced-motion users, while the runtime loads,
// or if the CDN fails — an ambient glow that matches the scene's palette.
const HeroPoster: React.FC = () => (
  <div aria-hidden="true" className="relative w-full h-full flex items-center justify-center">
    <div className="absolute w-64 h-64 md:w-96 md:h-96 rounded-full bg-gradient-to-tr from-blue-600/30 via-blue-400/15 to-transparent blur-3xl" />
    <div className="absolute w-40 h-40 md:w-60 md:h-60 rounded-full bg-gradient-to-bl from-blue-300/20 to-transparent blur-2xl translate-x-12 -translate-y-8" />
  </div>
);

const SplineHero: React.FC = () => {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isDesktop = window.matchMedia('(min-width: 1024px)').matches;
    if (reducedMotion || !isDesktop) return;

    let cancelled = false;
    const idle: (cb: () => void) => number =
      (window as unknown as { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback
      ?? ((cb: () => void) => window.setTimeout(cb, 200));
    idle(() => {
      loadSplineScript()
        .then(() => { if (!cancelled) setReady(true); })
        .catch(() => { /* poster stays — no broken hero */ });
    });
    return () => { cancelled = true; };
  }, []);

  if (!ready) return <HeroPoster />;

  return (
    <spline-viewer
      loading-anim-type="none"
      url={SCENE_URL}
      style={{ width: '115%', height: '115%', pointerEvents: 'auto', display: 'block', position: 'relative', left: '-7.5%', top: '-7.5%', zIndex: 1, background: 'transparent' }}
    ></spline-viewer>
  );
};

export default SplineHero;
