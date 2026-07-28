import React from 'react';
import { StepIcon } from '../../lib/stepIcons';
import { RichText } from '../../lib/richText';
import { useReveal } from '../../hooks/useReveal';

// ── Flow rail ─────────────────────────────────────────────────────────────────
// One shared renderer for every ordered sequence in the case studies: AI/ML
// pipelines, automation workflows, product user flows and design processes. They
// were four near-identical blocks with four separate icon tables; unifying them
// means a step reads the same way whichever kind of project it belongs to.
//
// Layout: a horizontal rail on wide screens, a vertical one below `md`. The
// switch is not cosmetic — beyond about four steps a horizontal rail either
// truncates the labels or shrinks them past readability, and a vertical rail is
// the honest presentation of a long sequence on a narrow screen.
//
// Motion: each node reveals on a short stagger so the sequence draws itself in
// reading order, which is the one place on this page where animation carries
// real meaning — it says "this happens, then this". The stagger is capped so a
// twelve-step pipeline does not take three seconds to finish arriving.

interface FlowRailProps {
  steps: string[];
  /** `horizontal` collapses to vertical under `md`; `vertical` is always stacked. */
  orientation?: 'horizontal' | 'vertical';
  /** Tailwind text colour for the icons. Defaults to the page accent. */
  accentClassName?: string;
}

const STAGGER_MS = 55;
const MAX_STAGGER_MS = 440;

interface NodeProps {
  step: string;
  index: number;
  vertical: boolean;
  accentClassName: string;
}

const FlowNode: React.FC<NodeProps> = ({ step, index, vertical, accentClassName }) => {
  const ref = useReveal<HTMLDivElement>({
    delay: Math.min(index * STAGGER_MS, MAX_STAGGER_MS),
    distance: 8,
  });

  return (
    <div
      ref={ref}
      className={`reveal relative z-10 flex items-center gap-fl-sm ${
        vertical ? 'w-full' : 'md:flex-col md:text-center md:flex-1 md:gap-fl-xs'
      }`}
    >
      <span
        className={`grid place-items-center w-9 h-9 shrink-0 rounded-full
          bg-[rgb(var(--pd-accent))]/10 ring-1 ring-[rgb(var(--pd-accent))]/25
          ${accentClassName}`}
      >
        <StepIcon step={step} size={16} />
      </span>
      <span
        className={`text-fl--1 font-semibold leading-snug text-slate-700 dark:text-slate-300 ${
          vertical ? '' : 'md:max-w-[14ch]'
        }`}
      >
        <RichText text={step} />
      </span>
    </div>
  );
};

export const FlowRail: React.FC<FlowRailProps> = ({
  steps,
  orientation = 'horizontal',
  accentClassName = 'text-[rgb(var(--pd-accent))]',
}) => {
  if (!steps?.length) return null;
  const vertical = orientation === 'vertical';

  return (
    <ol
      className={`relative flex flex-col gap-fl-sm ${
        vertical ? '' : 'md:flex-row md:items-start md:gap-fl-2xs'
      }`}
    >
      {steps.map((step, idx) => (
        <li
          key={idx}
          className={`relative flex flex-col ${vertical ? '' : 'md:flex-1 md:flex-row md:items-start'}`}
        >
          <FlowNode step={step} index={idx} vertical={vertical} accentClassName={accentClassName} />

          {idx < steps.length - 1 && (
            <>
              {/* Vertical connector (mobile, and always in vertical mode). Sits
                  under the icon's centre — 1.125rem is half the 2.25rem node. */}
              <span
                aria-hidden="true"
                className={`ml-[1.125rem] w-px h-fl-sm -translate-x-1/2 bg-gradient-to-b
                  from-[rgb(var(--pd-accent))]/40 to-[rgb(var(--pd-accent))]/5
                  ${vertical ? '' : 'md:hidden'}`}
              />
              {/* Horizontal connector.
                  Pinned to the icon row (1.125rem = half the 2.25rem node) rather
                  than the block's centre, so it stays level when one label wraps
                  to two lines and its neighbour does not.
                  Width spans one full item plus one gap — the centre-to-centre
                  distance between equal `flex-1` items — so the line actually
                  reaches the next icon instead of stopping at this item's edge
                  and reading as a stray dash. */}
              {!vertical && (
                <span
                  aria-hidden="true"
                  className="hidden md:block absolute top-[1.125rem] left-1/2 h-px
                    w-[calc(100%+var(--space-2xs))]
                    bg-gradient-to-r from-[rgb(var(--pd-accent))]/35 to-[rgb(var(--pd-accent))]/10"
                />
              )}
            </>
          )}
        </li>
      ))}
    </ol>
  );
};

export default FlowRail;
