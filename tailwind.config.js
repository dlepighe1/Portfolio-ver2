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
        sans: ['Optima', 'Space Grotesk', 'sans-serif'],
        serif: ['Optima', 'Space Grotesk', 'sans-serif'],
      },
      colors: {
        text: colorScale('text'),
        background: colorScale('background'),
        primary: colorScale('primary'),
        secondary: colorScale('secondary'),
        accent: colorScale('accent'),
      },
      scale: {
        102: '1.02',
      },
    },
  },
  plugins: [],
};
