import type { Metric } from '../types';

export function formatMetricDisplay(m: Metric): string {
  if (typeof m.value === 'number') return `${m.value}${m.unit ?? ''}`;
  if (m.textValue) return m.textValue;
  return '—';
}

export function isNumericMetric(m: Metric): boolean {
  return typeof m.value === 'number';
}
