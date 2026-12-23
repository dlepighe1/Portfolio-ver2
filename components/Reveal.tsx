import React from 'react';
import { motion as m } from 'framer-motion';
import { ease, motion, travel } from '../lib/motion';

type Tag = 'h1' | 'h2' | 'h3' | 'p' | 'span';

const VIEWPORT = { once: true, margin: '0px 0px -12% 0px' } as const;

/**
 * Headline whose words rise one by one from behind a mask (no opacity, so it is safe anywhere).
 * Screen readers get the whole sentence from aria-label; the split words are hidden from them.
 */
export const RevealWords: React.FC<{
  text: string;
  as?: Tag;
  className?: string;
  style?: React.CSSProperties;
  delay?: number;
  /** Play when scrolled into view instead of on mount. */
  inView?: boolean;
}> = ({ text, as = 'h1', className, style, delay = 0, inView }) => {
  const Tag = as;
  const words = text.split(/\s+/).filter(Boolean);
  const play = inView
    ? { initial: 'hidden', whileInView: 'show', viewport: VIEWPORT }
    : { initial: 'hidden', animate: 'show' };
  return (
    <Tag className={className} style={style} aria-label={text}>
      <m.span
        aria-hidden="true"
        {...play}
        variants={{ hidden: {}, show: { transition: { delayChildren: delay, staggerChildren: motion.stagger } } }}
      >
        {words.map((w, i) => (
          <React.Fragment key={i}>
            {/* Padding + negative margin give descenders room inside the clipping mask. */}
            <span className="inline-block overflow-hidden align-top pb-[0.12em] -mb-[0.12em]">
              <m.span
                className="inline-block will-change-transform"
                variants={{ hidden: { y: '105%' }, show: { y: 0, transition: { duration: motion.duration, ease } } }}
              >
                {w}
              </m.span>
            </span>
            {i < words.length - 1 && ' '}
          </React.Fragment>
        ))}
      </m.span>
    </Tag>
  );
};

type RiseProps = React.HTMLAttributes<HTMLDivElement> & {
  delay?: number;
  /** Rise distance as a share of the token travel (1 = 24px, 0.7 of that on phones). */
  distance?: number;
  /**
   * Also fade in. Only for elements with no glass inside them (text, images, or a glass
   * surface that holds no other glass). Wrappers around glass must leave this off.
   */
  fade?: boolean;
  inView?: boolean;
  duration?: number;
};

/** Rises into place. Transform-only by default, which is safe around glass. */
export const Rise: React.FC<RiseProps> = ({ delay = 0, distance = 1, fade, inView, duration = motion.duration, children, ...rest }) => {
  const hidden = { y: travel(distance), ...(fade ? { opacity: 0 } : {}) };
  const shown = { y: 0, ...(fade ? { opacity: 1 } : {}), transition: { duration, ease, delay } };
  const play = inView ? { whileInView: shown, viewport: VIEWPORT } : { animate: shown };
  return (
    <m.div initial={hidden} {...play} {...(rest as object)}>
      {children}
    </m.div>
  );
};
