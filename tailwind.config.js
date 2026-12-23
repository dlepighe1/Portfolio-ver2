/** @type {import('tailwindcss').Config} */
const scale = (name) =>
  Object.fromEntries([50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950].map((n) => [n, `hsl(var(--${name}-${n}))`]));

export default {
  darkMode: 'class',
  content: ['./index.html', './*.tsx', './{components,pages,hooks,lib}/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Optima', 'Space Grotesk', 'sans-serif'],
        serif: ['Optima', 'Space Grotesk', 'sans-serif'],
      },
      colors: {
        text: scale('text'),
        background: scale('background'),
        primary: scale('primary'),
        secondary: scale('secondary'),
        accent: scale('accent'),
      },
    },
  },
  plugins: [],
};
