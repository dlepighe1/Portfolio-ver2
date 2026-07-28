import React from 'react';
import { ChevronDown } from 'lucide-react';
import type { Metric } from '../types';
import { MetricDetailPopover } from './MetricDetailPopover';

const hasText = (v?: string) => typeof v === 'string' && v.trim().length > 0;

// A single non-numeric result metric. Shows the textValue (or just the label
// when there is no value). When a description is present the card becomes a
// click-to-expand disclosure (an overlay that floats over the card); otherwise
// it renders as a plain static card.
const ResultMetricCard: React.FC<{ metric: Metric }> = ({ metric }) => {
  const cardRef = React.useRef<HTMLDivElement>(null);
  const [open, setOpen] = React.useState(false);
  const description = (metric.description ?? '').trim();
  const expandable = description.length > 0;
  const hasValueText = hasText(metric.textValue);

  const summary = (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        {hasValueText ? (
          <>
            <div className="text-lg md:text-xl font-bold text-slate-900 dark:text-white leading-snug break-words">{metric.textValue}</div>
            <div className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1">{metric.label}</div>
          </>
        ) : (
          <div className="text-sm md:text-base font-semibold text-slate-900 dark:text-white leading-snug">{metric.label}</div>
        )}
      </div>
      {expandable && (
        <ChevronDown
          size={18}
          aria-hidden="true"
          className={`shrink-0 mt-1 text-slate-400 transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
        />
      )}
    </div>
  );

  return (
    // Card height knob: `p-3.5` is the padding and `min-h-[4rem]` the floor that
    // keeps value-less cards from collapsing. Raise or lower them together.
    <div ref={cardRef} className="glass-inset rounded-2xl p-3.5 min-h-[4rem]">
      {expandable ? (
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-haspopup="dialog"
          aria-expanded={open}
          className="w-full text-left cursor-pointer rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          {summary}
        </button>
      ) : (
        summary
      )}

      {expandable && (
        <MetricDetailPopover
          open={open}
          anchorRef={cardRef}
          label={metric.label}
          description={description}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  );
};

export const ResultMetricCards: React.FC<{ metrics: Metric[] }> = ({ metrics }) => {
  if (metrics.length === 0) return null;
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-start">
      {metrics.map((metric, idx) => (
        <ResultMetricCard key={idx} metric={metric} />
      ))}
    </div>
  );
};
