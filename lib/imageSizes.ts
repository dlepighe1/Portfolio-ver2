export function sizedImageParams(width: number) {
  return { w: width, auto: 'format' as const, fit: 'max' as const };
}
