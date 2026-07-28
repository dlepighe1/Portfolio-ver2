import React from 'react';
import { useInView, useReducedMotion, animate } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import type { Metric } from '../types';
import { formatMetricDisplay, isNumericMetric, isDescriptionMetric } from '../lib/formatMetric';
import { MetricDetailPopover } from './MetricDetailPopover';
import { RichText } from '../lib/richText';

export const MetricCounter: React.FC<{ metric: Metric; expandable?: boolean }> = ({ metric, expandable = false }) => {
  const ref = React.useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const [open, setOpen] = React.useState(false);
  const [display, setDisplay] = React.useState(
    isNumericMetric(metric) && !reduce ? `0${metric.unit ?? ''}` : formatMetricDisplay(metric)
  );

  React.useEffect(() => {
    if (!inView || reduce || !isNumericMetric(metric)) return;
    const controls = animate(0, metric.value as number, {
      duration: 1.2, ease: 'easeOut',
      onUpdate: (v) => setDisplay(`${Number.isInteger(metric.value) ? Math.round(v) : v.toFixed(1)}${metric.unit ?? ''}`),
    });
    return () => controls.stop();
  }, [inView, reduce, metric]);

  const description =
    typeof metric.description === 'string' && metric.description.trim().length > 0
      ? metric.description.trim()
      : undefined;

  // Description-only tile: no value/textValue, so show the label + descriptive
  // paragraph instead of a large number. Left-aligned for readable prose, while
  // keeping the same glass-inset container so it sits cleanly beside numeric tiles.
  if (isDescriptionMetric(metric)) {
    return (
      <div ref={ref} className="glass-inset rounded-2xl p-5 text-left h-full">
        <div className="text-sm md:text-base font-semibold text-slate-900 dark:text-white">{metric.label}</div>
        <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed mt-2"><RichText text={metric.description} /></p>
      </div>
    );
  }

  // Numeric tile inside an expandable context (e.g. the results carousel): keeps
  // the animated number, and—when a description exists—becomes a click-to-expand
  // disclosure. The card grows only itself; siblings are unaffected because its
  // container aligns items to the start rather than stretching them.
  if (expandable && isNumericMetric(metric)) {
    const summary = (
      <div className="relative flex flex-col items-center justify-center text-center min-h-[4.5rem]">
        {description && (
          <ChevronDown size={16} aria-hidden="true" className="absolute top-0 right-0 text-slate-400" />
        )}
        <div className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white tabular-nums">{display}</div>
        <div className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1">{metric.label}</div>
      </div>
    );

    return (
      <div ref={ref} className="glass-inset rounded-2xl p-5 flex flex-col">
        {description ? (
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-haspopup="dialog"
            aria-expanded={open}
            className="cursor-pointer rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            {summary}
          </button>
        ) : (
          summary
        )}
        {description && (
          <MetricDetailPopover
            open={open}
            anchorRef={ref}
            label={metric.label}
            description={description}
            onClose={() => setOpen(false)}
          />
        )}
      </div>
    );
  }

  return (
    <div ref={ref} className="glass-inset rounded-2xl p-5 text-center h-full flex flex-col justify-center">
      <div className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white tabular-nums">{display}</div>
      <div className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1">{metric.label}</div>
    </div>
  );
};
