import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { OrbHandle } from '../lib/orb/engine';
import { waveSettled } from './BackgroundLayer';

// The slot is only shown from the lg breakpoint (see Home); below it the orb isn't loaded at all.
const DESKTOP = '(min-width: 1024px)';

/** A still stand-in for when WebGL isn't available (or the GPU dropped it). */
const StillOrb: React.FC = () => (
  <div className="absolute inset-0 flex items-center justify-center pointer-events-none" aria-hidden="true">
    <div
      className="relative h-[38%] aspect-square rounded-full -translate-y-[8%]"
      style={{ background: 'radial-gradient(circle at 38% 30%, #6d86ff 0%, #2236d8 45%, #0b1470 100%)', boxShadow: '0 20px 60px -10px rgba(37,54,216,.55)' }}
    >
      <span className="absolute top-[44%] left-[24%] w-[19%] h-[9%] rounded-[50%] bg-white shadow-[0_0_10px_rgba(160,180,255,.9)] rotate-[8deg]" />
      <span className="absolute top-[44%] right-[24%] w-[19%] h-[9%] rounded-[50%] bg-white shadow-[0_0_10px_rgba(160,180,255,.9)] -rotate-[8deg]" />
    </div>
  </div>
);

/*
 * The hero creature. The canvas covers the viewport (portalled to <body>, between the wave video
 * and the page) and is centred on this slot; three.js is loaded only once the slot is on a desktop
 * screen. Rendering pauses whenever the slot is scrolled away or the tab is hidden.
 */
const HeroOrb: React.FC<{ className?: string }> = ({ className }) => {
  const anchorRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [desktop, setDesktop] = useState(() => matchMedia(DESKTOP).matches);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const mq = matchMedia(DESKTOP);
    const on = () => setDesktop(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  useEffect(() => {
    if (!desktop) return;
    let orb: OrbHandle | null = null, io: IntersectionObserver | null = null, cancelled = false;
    // three.js start-up blocks the main thread for ~0.7 s; doing it during the wave video's first
    // second starved the video and made it stutter. Wait until the background plays smoothly, then
    // for an idle moment. On later visits to Home the gate is already open, so the orb loads at once.
    const idle = (cb: () => void) =>
      typeof window.requestIdleCallback === 'function' ? window.requestIdleCallback(cb, { timeout: 800 }) : window.setTimeout(cb, 1);
    waveSettled
      .then(() => new Promise<void>(resolve => idle(resolve)))
      .then(() => (cancelled ? Promise.reject(new Error('unmounted')) : import('../lib/orb/engine')))
      .then(({ createOrb }) => {
      if (cancelled || !canvasRef.current || !anchorRef.current) return;
      orb = createOrb({ canvas: canvasRef.current, anchor: anchorRef.current, onFallback: setFallback });
      if (!orb) { setFallback(true); return; }
      io = new IntersectionObserver(([e]) => orb?.setVisible(e.isIntersecting), { threshold: 0.2 });
      io.observe(anchorRef.current);
    }).catch(() => { if (!cancelled) setFallback(true); });
    return () => { cancelled = true; io?.disconnect(); orb?.destroy(); };
  }, [desktop]);

  return (
    <div ref={anchorRef} className={`relative ${className ?? ''}`} style={{ touchAction: 'none' }}>
      {fallback && <StillOrb />}
      {desktop && createPortal(
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="fixed inset-0 w-full h-full pointer-events-none"
          style={{ zIndex: 0 }}
        />,
        document.body,
      )}
    </div>
  );
};

export default HeroOrb;
