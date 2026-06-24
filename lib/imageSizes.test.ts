import { describe, it, expect } from 'vitest';
import { sizedImageParams } from './imageSizes';

describe('sizedImageParams', () => {
  it('returns width, auto format, max fit', () => {
    expect(sizedImageParams(800)).toEqual({ w: 800, auto: 'format', fit: 'max' });
  });
});
