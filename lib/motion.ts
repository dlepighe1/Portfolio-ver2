/*
 * Motion tokens: Direction A, "Editorial rise" (tuned in docs/entrance-lab.html).
 *
 * One curve and one set of timings for the whole site. Glass rule (see index.css and the
 * backdrop-root note): a wrapper that contains a .glass-* element may only MOVE, never fade.
 * Only text, images and glass surfaces with no glass inside them may animate their own opacity.
 */
export const ease = [0.16, 1, 0.3, 1] as const;

export const motion = {
  duration: 0.9, // s, each element's arrival
  stagger: 0.055, // s, between words, buttons and cards
  travel: 24, // px, how far things rise
  delay: 0.1, // s, after first paint before the hero moves
  page: 0.45, // s, route change (old page fades out over 45% of this)
} as const;

/** Rise distance, shortened on phones so motion feels proportionate to the screen. */
export const travel = (scale = 1) => {
  const phone = typeof window !== 'undefined' && window.matchMedia('(max-width: 699px)').matches;
  return Math.round(motion.travel * scale * (phone ? 0.7 : 1));
};

/** Words of a headline start rising this long after the page mounts. */
export const headlineStart = motion.delay + 0.16;
/** When the elements that follow a headline of `words` words start. */
export const afterHeadline = (words: number) => headlineStart + words * motion.stagger * 0.6;
