import { describe, it, expect } from 'vitest';
import { formatMetricDisplay } from './formatMetric';

describe('formatMetricDisplay', () => {
  it('formats numeric with unit', () => {
    expect(formatMetricDisplay({ label: 'Acc', value: 98.5, unit: '%' })).toBe('98.5%');
  });
  it('uses textValue when no numeric value', () => {
    expect(formatMetricDisplay({ label: 'Mode', textValue: 'Real-time' })).toBe('Real-time');
  });
  it('returns em dash when empty', () => {
    expect(formatMetricDisplay({ label: 'x' })).toBe('—');
  });
});
