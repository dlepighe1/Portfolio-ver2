import { describe, it, expect } from 'vitest';
import { hotspotToObjectPosition } from './hotspot';

describe('hotspotToObjectPosition', () => {
  it('centers when no hotspot', () => {
    expect(hotspotToObjectPosition(undefined)).toBe('50% 50%');
  });
  it('maps hotspot fractions to percentages', () => {
    expect(hotspotToObjectPosition({ x: 0.25, y: 0.75 })).toBe('25% 75%');
  });
  it('clamps out-of-range values', () => {
    expect(hotspotToObjectPosition({ x: 2, y: -1 })).toBe('100% 0%');
  });
});
