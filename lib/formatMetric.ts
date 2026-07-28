import type { Metric } from '../types';

export function formatMetricDisplay(m: Metric): string {
  if (typeof m.value === 'number') return `${m.value}${m.unit ?? ''}`;
  if (m.textValue) return m.textValue;
  return '—';
}

export function isNumericMetric(m: Metric): boolean {
  return typeof m.value === 'number';
}

// True when the metric has no numeric value and no textValue, but does have a
// description. These tiles render the label + descriptive text instead of a
// large number/value.
export function isDescriptionMetric(m: Metric): boolean {
  return (
    typeof m.value !== 'number' &&
    !m.textValue &&
    typeof m.description === 'string' &&
    m.description.trim().length > 0
  );
}
