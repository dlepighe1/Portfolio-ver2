import React from 'react';
import { motion, useInView, useReducedMotion, animate } from 'framer-motion';
import type { Metric } from '../types';
import { formatMetricDisplay, isNumericMetric } from '../lib/formatMetric';

export const MetricCounter: React.FC<{ metric: Metric }> = ({ metric }) => {
  const ref = React.useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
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

  return (
    <div ref={ref} className="glass-card rounded-2xl p-5 text-center">
      <div className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white tabular-nums">{display}</div>
      <div className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1">{metric.label}</div>
    </div>
  );
};
