# Portfolio Liquid Glass Transformation — Design Spec

**Date:** 2026-03-19
**Status:** Draft
**Stack:** Vite + React 19 + TypeScript + Tailwind CSS (CDN) + Framer Motion + GSAP

## Goal

Transform the portfolio website to be lightweight, fluid, and responsive with an iOS 26 liquid glass aesthetic. Improve typography, navbar animations, project filter layout, light mode readability, background performance, and overall code cleanliness.

## Decisions

| Decision | Choice |
|----------|--------|
| Navbar animation | Sliding glass pill (Framer Motion `layoutId`) |
| Project filter layout | Inline row — heading left, ghost pills right |
| Filter categories | All, Software, Data Science, UI/UX Design, AI Innovations |
| Featured Works | Preserved, 3–4 projects above filter bar |
| Font | Optima primary, Space Grotesk fallback |
| Background | Optimized waves (20 threads, solid blue) + subtle CSS gradient |
| Light mode | Cool — translucent glass, stronger blur, high contrast text |
| Three.js | Removed (~200KB savings) |

---

## 1. Typography

**Font stack:** `'Optima', 'Space Grotesk', sans-serif` for all text (body and headings). Segoe UI is removed from the stack — Space Grotesk (loaded via Google Fonts) is the preferred fallback on all platforms including Windows.

**Changes:**
- Remove Inter from Google Fonts import (keep Space Grotesk only as fallback)
- Remove `'Segoe UI'` from both font stacks in Tailwind config and body/heading CSS
- Remove all inline `font-['Space_Grotesk']` overrides — the font stack handles it
- Remove separate heading font family — single stack everywhere
- Update Tailwind config `fontFamily.sans` and `fontFamily.serif` to both be `['Optima', 'Space Grotesk', 'sans-serif']`

**Weight scale:**
- 300: Captions, labels, small muted text
- 400: Body text, descriptions
- 500: UI elements (buttons, nav links, tags)
- 600: Subheadings (h3, section titles)
- 700: Headlines (h1, h2, hero text)

**Responsive sizing (unchanged — already well done):**
- Body: `clamp(1rem, 1vw + 0.75rem, 1.25rem)`
- h1: `clamp(2rem, 4vw + 1rem, 3.25rem)`
- h2: `clamp(1.75rem, 3vw + 1rem, 2.75rem)`
- h3: `clamp(1.5rem, 2vw + 1rem, 2.25rem)`

---

## 2. Navbar — Sliding Glass Pill Animation

**Mechanism:** A `motion.div` with `layoutId="navbar-indicator"` rendered behind the active link inside the navbar pill container.

**Styling:**
- Dark mode: `bg-white/12`, subtle `box-shadow: 0 0 12px rgba(59,130,246,0.15)`
- Light mode: `bg-black/6`
- Rounded full, positioned absolutely within the nav pill

**Animation:**
- `transition: { type: "spring", stiffness: 350, damping: 30 }`
- Framer Motion handles position + size morphing automatically
- Smooth cubic-bezier fallback for non-spring scenarios

**Active link text:**
- Dark: `text-white`
- Light: `text-slate-900`
- Inactive dark: `text-slate-400`, hover → `text-white`
- Inactive light: `text-slate-500`, hover → `text-slate-900`

**Mobile:** No sliding indicator. Active link gets background highlight (`bg-white/10` dark, `bg-black/5` light).

**Entry animation:** Reduce `delay` prop on `motion.nav` from `0.5` to `0.3` for snappier load feel. Mobile menu overlay animation timing is unchanged.

---

## 3. Projects Page Layout

### 3a. Featured Works Section

- Position: Below page header, above filter bar
- Selection: Use existing logic — `PROJECTS.filter(p => p.caseStudyUrl)` — but increase `.slice()` from 2 to 4 to show up to 4 featured projects. No new `featured` flag needed; `caseStudyUrl` presence is the indicator.
- If fewer than 3 projects have `caseStudyUrl`, show however many exist (no minimum enforced)
- 2-column grid desktop, 1-column mobile
- "Featured Works" heading with subtitle
- Remove "High Impact" mono label — unnecessary

### 3b. Filter Bar

**Layout:** Horizontal flex, `justify-between`, `items-center`.
- Left: Heading — "All Projects" (updates to active category name when filtered)
- Right: Individual filter pills in flex row, `gap-2`
- Mobile (<768px): stack vertically, pills wrap

**Inactive pills:**
- Dark: `bg-white/6`, `border border-white/10`, `text-slate-400`
- Light: `bg-black/5`, `border border-gray-200`, `text-slate-500`
- `rounded-full px-4 py-2 text-xs font-medium`
- Hover: text brightens, subtle background increase

**Active pill:**
- `bg-blue-500`, `text-white`
- `shadow-[0_0_12px_rgba(59,130,246,0.35)]`
- No sliding indicator — instant swap (distinct from navbar pattern)

**Categories:** All, Software, Data Science, UI/UX Design, AI Innovations

**Category Mapping (type system update required):**
The `ProjectCategory` type in `types.ts` must be updated from:
```
'Software Engineering' | 'Data Science' | 'UI/UX' | 'AI'
```
to:
```
'Software' | 'Data Science' | 'UI/UX Design' | 'AI Innovations'
```
Each project's `category` field in `constants.ts` must also be updated:
- `'Software Engineering'` → `'Software'`
- `'UI/UX'` → `'UI/UX Design'`
- `'AI'` → `'AI Innovations'`
- `'Data Science'` stays unchanged

### 3c. Project Grid

- Below filter bar
- Shows all projects filtered by active category
- 3-column desktop, 2-column tablet, 1-column mobile
- Standard card size (non-featured variant)

### 3d. Page Flow

1. Page header ("My Projects" + subtitle)
2. Featured Works section (3–4 cards, 2-col grid)
3. Filter bar (heading left + pills right)
4. Full project grid (filtered by category)
5. CTA section ("Let's build something amazing")

**Removed:** Centered divider line, `glass-pill` wrapper around filters.

---

## 4. Background & Performance

### 4a. Animated Waves (Optimized)

**Changes to `AnimatedWaves.tsx`:**
- Reduce thread count from 45 to 20
- Single solid blue color — remove purple/green gradient color stops
- Add `document.visibilitychange` listener — pause GSAP ticker when tab hidden
- Add Intersection Observer — pause when wave canvas is off-screen
- Keep `will-change: transform` and GPU compositing

### 4b. Subtle Gradient Layer (New)

Add a `div` inside `BackgroundLayer.tsx` (before the waves), styled with CSS-only animation:

- **Structure:** Absolute-positioned div, `inset-0`, `z-0` (waves sit on top at `z-1`)
- **Dark mode gradient:** `radial-gradient(ellipse 60% 50% at 20% 50%, rgba(59,130,246,0.12) 0%, transparent 70%), radial-gradient(ellipse 50% 60% at 80% 30%, rgba(37,99,235,0.08) 0%, transparent 70%)`
- **Light mode gradient:** `radial-gradient(ellipse 60% 50% at 20% 50%, rgba(59,130,246,0.08) 0%, transparent 70%), radial-gradient(ellipse 50% 60% at 80% 30%, rgba(37,99,235,0.05) 0%, transparent 70%)`
- **Animation keyframes:**
  ```css
  @keyframes gradientShift {
    0%, 100% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
  }
  ```
- `background-size: 200% 200%`, `animation: gradientShift 20s ease-in-out infinite`
- Opacity: `0.20` (single value, not a range)
- Pure CSS, zero JS cost
- Respects `prefers-reduced-motion: reduce` — animation paused

### 4c. Removals for Lightweight Goal

- Remove Three.js, React Three Fiber, Drei from importmap in `index.html`
- Remove `Scene3D.tsx` component file
- ~200KB bundle reduction

### 4d. Performance Guardrails

- All animations use `transform`/`opacity` only — no layout thrash
- `prefers-reduced-motion: reduce` disables waves + gradient animation
- Page transitions capped at 300ms
- Remove `will-change` from `.glass-card` (unnecessary for simple transform hover)

---

## 5. Light Mode

### 5a. Glass Surfaces

**Implementation mechanism:** Add `:root` (light mode) variants of each glass class in the `<style>` block in `index.html`, alongside the existing dark-mode-inclusive definitions. The existing `.glass-panel`, `.glass-pill`, `.glass-card` rules use HSL CSS variables that already swap between light/dark. Override the specific properties (background opacity, blur strength, border color, box-shadow) under a `:root:not(.dark)` selector.

| Class | Light Background | Light Blur | Light Border |
|-------|-----------------|------------|--------------|
| `.glass-panel` | `rgba(255,255,255,0.70)` | `blur(32px)` | `1px solid rgba(148,163,184,0.25)` |
| `.glass-pill` | `rgba(255,255,255,0.80)` | `blur(36px)` | `1px solid rgba(148,163,184,0.30)` |
| `.glass-card` | `rgba(255,255,255,0.60)` | `blur(24px)` | `1px solid rgba(148,163,184,0.20)` |
| `.glass-card:hover` | `rgba(255,255,255,0.75)` | — | `1px solid rgba(59,130,246,0.30)` |

Inner highlight preserved: `inset 0 1px 1px rgba(255,255,255,0.8)`.
Light mode box-shadow reduced: `0 4px 16px 0 rgba(0,0,0,0.06)` (lighter than dark mode's `0.25`).

### 5b. Text Contrast

- Headings: `slate-900`
- Body: `slate-700` minimum
- Muted/captions: `slate-500` minimum
- All pass WCAG 4.5:1 on light backgrounds

### 5c. Interactive Elements (Light)

- Navbar indicator: `bg-black/6`
- Active filter pill: `bg-blue-500 text-white` (same as dark)
- Hover states: `bg-black/5`
- Project card tags: `bg-blue-500/10 border-blue-500/20 text-blue-700`
- Selection highlight: `bg-blue-500/20 text-blue-700`

### 5d. Background in Light

- Waves: same solid blue, lower opacity (~0.3)
- Gradient layer: soft blue spots on `hsl(231, 76%, 95%)` base
- Bright, airy feel with depth from glass layers

### 5e. Theme Toggle

- Keep View Transition API circle-expand animation (excellent)
- Glass surfaces transition via existing `0.5s ease-in-out`

---

## 6. Code Cleanup

### Removed

- `Scene3D.tsx` — unused 3D component
- Three.js / React Three Fiber / Drei from importmap
- Inter font from Google Fonts import
- Inline `font-['Space_Grotesk']` overrides throughout components
- "High Impact" mono label from Featured Works
- Centered divider line above project filters
- `glass-pill` wrapper around filter button group

### Simplified

- `AnimatedWaves.tsx` — 45→20 threads, single blue, visibility gating
- Project card tag colors — consistent `dark:text-blue-300 text-blue-700`
- Remove `will-change` from `.glass-card`

### Unchanged (Already Well Done)

- `App.tsx` routing, `Layout.tsx` scroll context
- `FadeInSection.tsx`, `useReducedMotionSafe` hook
- View Transition API theme toggle
- Mobile menu, contact form, about scrollspy, services modals
- `MiniPiano.tsx`, `FrenchFlashcard.tsx`, `AnimatedCodeBlock.tsx`
- `portfolio.data.ts`
- `Preloader.tsx`, `RippleIcon.tsx`, `Piano.tsx`

---

## Files Affected

| File | Change Type |
|------|-------------|
| `index.html` | Font imports, Tailwind config, CSS variables, glass classes, importmap cleanup |
| `components/Navbar.tsx` | Sliding pill indicator, font cleanup, animation timing |
| `pages/Projects.tsx` | Filter layout, categories, heading behavior |
| `components/AnimatedWaves.tsx` | Thread reduction, solid blue, visibility gating |
| `components/BackgroundLayer.tsx` | Add CSS gradient layer |
| `components/Layout.tsx` | Light mode selection colors, font references |
| `components/Scene3D.tsx` | Delete |
| `pages/Home.tsx` | Font class cleanup |
| `pages/About.tsx` | Font class cleanup, tag contrast |
| `pages/Services.tsx` | Font class cleanup |
| `pages/Contact.tsx` | Font class cleanup |
| `pages/ProjectDetails.tsx` | Font class cleanup, tag contrast |
| `types.ts` | Update `ProjectCategory` type to new category names |
| `constants.ts` | Update each project's `category` field to match new type, increase featured slice to 4 |
