export interface Hotspot { x: number; y: number; }

const clamp = (n: number) => Math.max(0, Math.min(1, n));

export function hotspotToObjectPosition(h: Hotspot | undefined): string {
  if (!h) return '50% 50%';
  return `${Math.round(clamp(h.x) * 100)}% ${Math.round(clamp(h.y) * 100)}%`;
}
