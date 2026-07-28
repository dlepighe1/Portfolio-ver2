import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { useReveal } from '../../hooks/useReveal';

// Shared case-study section shell. Every section renders through this so
// headers stay visually identical across the four layout types, and each
// section gets a deep-linkable anchor that clears the fixed navbar.
interface SectionProps {
  id: string;
  title: string;
  icon?: LucideIcon;
  /** Tint for the header icon; defaults to the page accent set by ProjectDetails. */
  iconClassName?: string;
  subtitle?: string;
  /** Render children directly (for grids of sibling panels) instead of one glass panel. */
  bare?: boolean;
  children: React.ReactNode;
}

export const Section: React.FC<SectionProps> = ({
  id,
  title,
  icon: Icon,
  iconClassName = 'text-[rgb(var(--pd-accent))]',
  subtitle,
  bare = false,
  children,
}) => {
  const revealRef = useReveal<HTMLDivElement>();

  // The reveal class lands on the glass panel itself, never on a wrapper around
  // it. An element's own opacity is applied *after* its backdrop-filter samples
  // the page, so the panel fades in correctly; an ancestor's opacity would
  // instead make that ancestor the backdrop root and the panel would sample a
  // transparent surface. In `bare` mode the children are sibling panels we do
  // not control, so the section uses the fade-free `.reveal-lift` variant.
  if (bare) {
    return (
      <section
        id={id}
        ref={revealRef as React.Ref<HTMLElement>}
        className="scroll-mt-28 reveal-lift"
      >
        {children}
      </section>
    );
  }

  return (
    <section id={id} className="scroll-mt-28">
      <div
        ref={revealRef}
        className="reveal glass-panel rounded-fl-2xl p-fl-lg md:p-fl-xl space-y-fl-md"
      >
        <div>
          <h3 className="text-fl-1 font-bold text-slate-900 dark:text-white flex items-center gap-fl-xs m-0 leading-none">
            {Icon && <Icon size={20} className={`${iconClassName} shrink-0`} />}
            {title}
          </h3>
          {subtitle && (
            <p className="text-slate-500 dark:text-slate-400 text-fl--1 mt-1.5">{subtitle}</p>
          )}
        </div>
        {children}
      </div>
    </section>
  );
};
