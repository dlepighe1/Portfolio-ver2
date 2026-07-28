import React from 'react';
import { useReveal } from '../hooks/useReveal';

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  /** Stagger in seconds, matching the old framer-motion `delay` prop signature. */
  delay?: number;
  /** Travel distance in px. Defaults to 10. */
  distance?: number;
  /** Element to render. Use `section`/`li` etc. to avoid an extra wrapper div. */
  as?: 'div' | 'section' | 'li' | 'article';
}

/**
 * CSS-driven scroll reveal.
 *
 * Prefer passing the reveal *onto* an existing element via `useReveal` +
 * `className="reveal"` rather than wrapping with this component, especially
 * around glass surfaces: a wrapper that animates opacity becomes the backdrop
 * root for everything inside it, which is what makes backdrop-filter panels
 * sample a transparent surface and wash out. This component exists for content
 * that has no single element of its own to carry the class.
 */
export const Reveal: React.FC<RevealProps> = ({
  children,
  className = '',
  delay = 0,
  distance,
  as: Tag = 'div',
}) => {
  const ref = useReveal<HTMLDivElement>({ delay: Math.round(delay * 1000), distance });
  return (
    <Tag ref={ref as React.Ref<HTMLDivElement>} className={`reveal ${className}`.trim()}>
      {children}
    </Tag>
  );
};

export default Reveal;
