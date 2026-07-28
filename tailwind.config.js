/** @type {import('tailwindcss').Config} */
const colorScale = (name) =>
  Object.fromEntries(
    [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950].map((shade) => [
      shade,
      `hsl(var(--${name}-${shade}))`,
    ])
  );

export default {
  content: [
    './index.html',
    './index.tsx',
    './App.tsx',
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './hooks/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Space Grotesk', 'Optima', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        serif: ['Space Grotesk', 'Optima', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        text: colorScale('text'),
        background: colorScale('background'),
        primary: colorScale('primary'),
        secondary: colorScale('secondary'),
        accent: colorScale('accent'),
      },
      // ── Fluid scale ──
      // `fl-*` utilities resolve to the clamp() ramps defined in index.css, so
      // spacing, radius and type all interpolate between a 360px and a 1440px
      // viewport instead of stepping at breakpoints. Use `p-fl-lg`, `gap-fl-md`,
      // `rounded-fl-2xl`, `text-fl-1`. The fixed Tailwind steps are left intact
      // for the cases that genuinely should not scale (hairlines, icon boxes).
      spacing: {
        'fl-3xs': 'var(--space-3xs)',
        'fl-2xs': 'var(--space-2xs)',
        'fl-xs': 'var(--space-xs)',
        'fl-sm': 'var(--space-sm)',
        'fl-md': 'var(--space-md)',
        'fl-lg': 'var(--space-lg)',
        'fl-xl': 'var(--space-xl)',
        'fl-2xl': 'var(--space-2xl)',
        'fl-3xl': 'var(--space-3xl)',
      },
      borderRadius: {
        'fl-sm': 'var(--radius-sm)',
        'fl-md': 'var(--radius-md)',
        'fl-lg': 'var(--radius-lg)',
        'fl-xl': 'var(--radius-xl)',
        'fl-2xl': 'var(--radius-2xl)',
      },
      fontSize: {
        'fl--2': 'var(--step--2)',
        'fl--1': 'var(--step--1)',
        'fl-0': 'var(--step-0)',
        'fl-1': 'var(--step-1)',
        'fl-2': 'var(--step-2)',
        'fl-3': 'var(--step-3)',
        'fl-4': 'var(--step-4)',
        'fl-5': 'var(--step-5)',
      },
      transitionTimingFunction: {
        'out-strong': 'var(--ease-out)',
        'out-soft': 'var(--ease-out-soft)',
        'in-out-strong': 'var(--ease-in-out)',
        drawer: 'var(--ease-drawer)',
        overshoot: 'var(--ease-overshoot)',
      },
      transitionDuration: {
        instant: '120ms',
        fast: '160ms',
        base: '220ms',
        slow: '280ms',
        slower: '420ms',
      },
      scale: {
        102: '1.02',
      },
    },
  },
  plugins: [],
};
