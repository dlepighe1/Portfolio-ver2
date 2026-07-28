import { describe, it, expect } from 'vitest';
import { formatMetricDisplay, isDescriptionMetric } from './formatMetric';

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

describe('isDescriptionMetric', () => {
  it('is true when only label + description are set', () => {
    expect(isDescriptionMetric({ label: 'Approach', description: 'Real-time inference at the edge' })).toBe(true);
  });
  it('is false when a numeric value is present (value wins)', () => {
    expect(isDescriptionMetric({ label: 'Acc', value: 98, description: 'ignored' })).toBe(false);
  });
  it('is false when textValue is present (textValue wins)', () => {
    expect(isDescriptionMetric({ label: 'Mode', textValue: 'Real-time', description: 'ignored' })).toBe(false);
  });
  it('is false when description is missing or blank', () => {
    expect(isDescriptionMetric({ label: 'x' })).toBe(false);
    expect(isDescriptionMetric({ label: 'x', description: '   ' })).toBe(false);
  });
});
