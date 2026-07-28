import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

// Circular liquid loading indicator: a slowly spinning lens ring with a
// diagonal accent, surrounded by semi-distorted ripple rings that expand and
// fade. Shown on first launch while the app shell (fonts + CMS data) loads;
// route chunks and images prefetch in the background after it exits.
const RIPPLE_COUNT = 3;

const Preloader: React.FC = () => {
  const reduce = useReducedMotion();

  return (
    <motion.div
      role="status"
      aria-label="Loading portfolio"
      exit={{ opacity: 0, transition: { duration: 0.6, ease: 'easeInOut' } }}
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden"
      style={{ background: 'linear-gradient(160deg, #060d1b 0%, #040c1a 40%, #030612 100%)' }}
    >
      {/* Ambient glow behind the ring */}
      <div className="absolute w-[55vmin] h-[55vmin] rounded-full bg-blue-600/10 blur-[80px]" />

      {/* Semi-distorted ripples — irregular border radius + slight rotation
          reads as liquid; diagonal gradient carries the accent. */}
      {!reduce &&
        Array.from({ length: RIPPLE_COUNT }, (_, i) => (
          <motion.div
            key={i}
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{
              scale: [0.5, 1.7],
              opacity: [0, 0.35, 0],
              rotate: i % 2 ? [0, -50] : [0, 50],
            }}
            transition={{ duration: 2.8, repeat: Infinity, delay: i * 0.9, ease: 'easeOut' }}
            className="absolute w-44 h-44 border"
            style={{
              borderRadius: '47% 53% 50% 50% / 51% 47% 53% 49%',
              borderColor: 'rgba(96, 165, 250, 0.35)',
              background: 'linear-gradient(135deg, rgba(59,130,246,0.12), transparent 60%)',
              filter: 'blur(1px)',
            }}
          />
        ))}

      {/* The liquid ring — conic gradient starting on the diagonal (45°),
          hollowed out with a radial mask, spinning steadily. */}
      <motion.div
        animate={reduce ? undefined : { rotate: 360 }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
        className="relative w-24 h-24 rounded-full"
        style={{
          background:
            'conic-gradient(from 45deg, rgba(59,130,246,0.95), rgba(59,130,246,0.08) 45%, transparent 70%, rgba(147,197,253,0.6))',
          WebkitMask: 'radial-gradient(farthest-side, transparent calc(100% - 8px), #000 calc(100% - 7px))',
          mask: 'radial-gradient(farthest-side, transparent calc(100% - 8px), #000 calc(100% - 7px))',
        }}
      />

      {/* Inner glass lens.
          No backdrop-filter: the only thing behind it is this component's own
          flat gradient, so the blur had nothing to sample and cost a full
          offscreen pass for no visible difference. Worse, the preloader's
          wrapper fades its opacity on exit, which made it a backdrop root — so
          on the way out the lens sampled a transparent surface and could flash.
          The specular border and inset highlights are what read as glass here. */}
      <div
        className="absolute w-16 h-16 rounded-full"
        style={{
          background: 'linear-gradient(135deg, rgba(255,255,255,0.14), rgba(255,255,255,0.03))',
          border: '1px solid rgba(255,255,255,0.15)',
          boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.25), inset 0 0 12px rgba(255,255,255,0.06)',
        }}
      />

      <motion.span
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.6 }}
        className="absolute translate-y-24 text-blue-200/40 font-mono text-[10px] tracking-[0.35em] select-none"
      >
        LOADING
      </motion.span>
    </motion.div>
  );
};

export default Preloader;
