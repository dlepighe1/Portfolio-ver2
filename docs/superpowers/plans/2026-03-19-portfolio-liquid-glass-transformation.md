# Portfolio Liquid Glass Transformation — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform the portfolio website to be lightweight, fluid, responsive with iOS 26 liquid glass aesthetic — covering typography, navbar animation, project filters, background optimization, light mode, and code cleanup.

**Architecture:** Incremental refinement of existing Vite + React 19 codebase. Each task modifies 1-3 files with no cross-task dependencies except Task 1 (foundation) which must run first. All subsequent tasks can run in parallel.

**Tech Stack:** Vite, React 19, TypeScript, Tailwind CSS (CDN), Framer Motion, GSAP

**Spec:** `docs/superpowers/specs/2026-03-19-portfolio-liquid-glass-transformation-design.md`

---

### Task 1: Foundation — Typography, Fonts & Importmap Cleanup

**Files:**
- Modify: `index.html` (lines 27-111 for Tailwind config, font imports; lines 236-258 for body/heading CSS; lines 355-369 for importmap)
- Delete: `components/Scene3D.tsx`

- [ ] **Step 1: Update Google Fonts import — remove Inter, keep Space Grotesk only**

In `index.html` line 110, change:
```html
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Space+Grotesk:wght@300;400;500;600;700&display=swap" rel="stylesheet">
```
to:
```html
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&display=swap" rel="stylesheet">
```

- [ ] **Step 2: Update Tailwind config font families**

In `index.html` lines 33-36, change:
```js
fontFamily: {
  sans: ['Optima', 'Segoe UI', 'Inter', 'sans-serif'],
  serif: ['Optima', 'Segoe UI', 'Space Grotesk', 'sans-serif'],
},
```
to:
```js
fontFamily: {
  sans: ['Optima', 'Space Grotesk', 'sans-serif'],
  serif: ['Optima', 'Space Grotesk', 'sans-serif'],
},
```

- [ ] **Step 3: Update body and heading CSS**

In `index.html` line 236, change:
```css
font-family: 'Optima', 'Segoe UI', 'Inter', sans-serif;
```
to:
```css
font-family: 'Optima', 'Space Grotesk', sans-serif;
```

In `index.html` line 246, change:
```css
font-family: 'Optima', 'Segoe UI', 'Space Grotesk', sans-serif;
```
to:
```css
font-family: 'Optima', 'Space Grotesk', sans-serif;
```

- [ ] **Step 4: Remove Three.js from importmap**

In `index.html` lines 355-369, remove these three lines from the importmap `"imports"` object:
```json
"@react-three/fiber": "https://aistudiocdn.com/@react-three/fiber@^9.4.2",
"three": "https://aistudiocdn.com/three@^0.181.2",
"@react-three/drei": "https://aistudiocdn.com/@react-three/drei@^10.7.7",
```

- [ ] **Step 5: Delete Scene3D.tsx**

Delete `components/Scene3D.tsx` entirely.

- [ ] **Step 6: Verify dev server starts**

Run: `npm run dev` (or `npx vite --port 3000`)
Expected: No import errors, site loads

- [ ] **Step 7: Commit**

```bash
git add index.html
git rm components/Scene3D.tsx
git commit -m "chore: update fonts to Optima+Space Grotesk, remove Three.js"
```

---

### Task 2: Font Class Cleanup — Remove Inline Overrides

**Files:**
- Modify: `components/Navbar.tsx:37`
- Modify: `pages/Projects.tsx:161,276`
- Modify: `pages/Services.tsx:58,173,324`
- Modify: `pages/Contact.tsx:43,68,178,222`
- Modify: `pages/ProjectDetails.tsx:176,190`
- Modify: `pages/About.tsx:288`
- Modify: `components/Preloader.tsx:53`

- [ ] **Step 1: Remove all `font-['Space_Grotesk']` from source files**

In every file listed above, find each occurrence of ` font-['Space_Grotesk']` (note the leading space) and remove it. The font stack in the Tailwind config now handles this globally.

Specific changes (15 occurrences in source files):

**Navbar.tsx:37** — remove `` font-['Space_Grotesk']`` from the DL logo span

**Projects.tsx:161** — remove from "My Projects" h1
**Projects.tsx:276** — remove from "Let's build something amazing" h2

**Services.tsx:58** — remove from modal title h2
**Services.tsx:173** — remove from "What I Offer" h1
**Services.tsx:324** — remove from "Ready to elevate your skills?" h2

**Contact.tsx:43** — remove from "Get In Touch" h1
**Contact.tsx:68** — remove from "Send a Message" h2
**Contact.tsx:178** — remove from "Contact Info" h2
**Contact.tsx:222** — remove from "Socials" h2

**ProjectDetails.tsx:176** — remove from "Project Overview" h2
**ProjectDetails.tsx:190** — remove from "Gallery" h2

**About.tsx:288** — remove from experience card role h3

**Preloader.tsx:53** — remove from preloader h1

- [ ] **Step 2: Verify site renders correctly**

Run dev server, visit all pages. Headings should use Optima (or Space Grotesk fallback) via the global font stack.

- [ ] **Step 3: Commit**

```bash
git add components/Navbar.tsx pages/Projects.tsx pages/Services.tsx pages/Contact.tsx pages/ProjectDetails.tsx pages/About.tsx components/Preloader.tsx
git commit -m "chore: remove inline Space Grotesk overrides, use global font stack"
```

---

### Task 3: Navbar — Sliding Glass Pill Indicator

**Files:**
- Modify: `components/Navbar.tsx`

- [ ] **Step 1: Add layoutId sliding indicator to desktop nav**

Replace the entire desktop nav link section (lines 42-60) with this implementation:

```tsx
{/* Center: Navigation Links (Desktop) */}
<div className="hidden md:flex justify-center pointer-events-auto">
  <div className="glass-pill rounded-full px-2 py-1.5 flex items-center gap-1 relative">
    {links.map((link) => (
      <NavLink
        key={link.path}
        to={link.path}
        className={({ isActive }) =>
          `relative px-5 py-2 text-sm font-medium transition-colors duration-200 rounded-full ${
            isActive
              ? (isDark ? 'text-white' : 'text-slate-900')
              : (isDark ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900')
          }`
        }
      >
        {({ isActive }) => (
          <>
            {isActive && (
              <motion.div
                layoutId="navbar-indicator"
                className={`absolute inset-0 rounded-full ${isDark ? 'bg-white/12' : 'bg-black/[0.06]'}`}
                style={{ boxShadow: isDark ? '0 0 12px rgba(59,130,246,0.15)' : 'none' }}
                transition={{ type: "spring", stiffness: 350, damping: 30 }}
              />
            )}
            <span className="relative z-10">{link.label}</span>
          </>
        )}
      </NavLink>
    ))}
  </div>
</div>
```

- [ ] **Step 2: Reduce entry animation delay**

On `motion.nav` (line 26), change `delay: 0.5` to `delay: 0.3`:
```tsx
transition={{ delay: 0.3, type: 'spring', stiffness: 100 }}
```

- [ ] **Step 3: Test navbar animation**

Run dev server, click between About/Projects/Services/Contact. The glass pill should slide smoothly between active items with spring animation.

- [ ] **Step 4: Commit**

```bash
git add components/Navbar.tsx
git commit -m "feat: add sliding glass pill indicator to navbar"
```

---

### Task 4: Type System & Category Update

**Files:**
- Modify: `types.ts:4`
- Modify: `constants.ts` (all `category:` lines for projects)
- Modify: `pages/Projects.tsx:131-133`

- [ ] **Step 1: Update ProjectCategory type**

In `types.ts` line 4, change:
```ts
export type ProjectCategory = 'Software Engineering' | 'Data Science' | 'UI/UX' | 'AI';
```
to:
```ts
export type ProjectCategory = 'Software' | 'Data Science' | 'UI/UX Design' | 'AI Innovations';
```

- [ ] **Step 2: Update project categories in constants.ts**

Change each project's `category` field:
- Line 53: `'Data Science'` — unchanged
- Line 80: `'UI/UX'` → `'UI/UX Design'`
- Line 92: `'AI'` → `'AI Innovations'`
- Line 101: `'Software Engineering'` → `'Software'`

Search for any other project entries and update accordingly.

- [ ] **Step 3: Update filter array in Projects.tsx**

In `pages/Projects.tsx` line 133, change:
```ts
const filters: (ProjectCategory | 'All')[] = ['All', 'Software Engineering', 'Data Science', 'UI/UX', 'AI'];
```
to:
```ts
const filters: (ProjectCategory | 'All')[] = ['All', 'Software', 'Data Science', 'UI/UX Design', 'AI Innovations'];
```

- [ ] **Step 4: Increase featured slice from 2 to 4**

In `pages/Projects.tsx` line 136, change:
```ts
const globalFeatured = PROJECTS.filter(p => p.caseStudyUrl).slice(0, 2);
```
to:
```ts
const globalFeatured = PROJECTS.filter(p => p.caseStudyUrl).slice(0, 4);
```

- [ ] **Step 5: Verify TypeScript has no errors**

Run: `npx tsc --noEmit`
Expected: No type errors

- [ ] **Step 6: Commit**

```bash
git add types.ts constants.ts pages/Projects.tsx
git commit -m "feat: update project categories and increase featured count to 4"
```

---

### Task 5: Project Filter Bar Redesign

**Files:**
- Modify: `pages/Projects.tsx` (lines 202-222 — filter bar section)

- [ ] **Step 1: Replace filter bar with inline heading + pills layout**

Replace the filter bar section (DIV 2, lines 202-222) with:

```tsx
{/* --- DIV 2: Filter Bar --- */}
<div className="mb-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
  <h2 className="text-xl font-semibold text-slate-900 dark:text-white tracking-tight">
    {activeFilter === 'All' ? 'All Projects' : activeFilter}
  </h2>

  <div className="flex flex-wrap gap-2">
    {filters.map(filter => (
      <button
        key={filter}
        onClick={() => setActiveFilter(filter)}
        className={`px-4 py-2 rounded-full text-xs font-medium transition-all duration-200 cursor-pointer ${
          activeFilter === filter
            ? 'bg-blue-500 text-white shadow-[0_0_12px_rgba(59,130,246,0.35)]'
            : 'bg-white/[0.06] dark:bg-white/[0.06] bg-black/5 border border-gray-200 dark:border-white/10 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-black/10 dark:hover:bg-white/10'
        }`}
      >
        {filter}
      </button>
    ))}
  </div>
</div>
```

- [ ] **Step 2: Remove the "High Impact" label from Featured Works**

In the Featured Works header (around line 188), remove the entire `<div className="hidden md:block ...">` containing "High Impact":
```tsx
{/* DELETE THIS: */}
<div className="hidden md:block text-slate-500 text-[10px] font-mono uppercase tracking-widest">
  High Impact
</div>
```

- [ ] **Step 3: Remove the centered divider line**

Delete the visual divider line (around line 205):
```tsx
{/* DELETE THIS: */}
<div className="w-full max-w-xs h-px bg-gradient-to-r from-transparent via-blue-500/30 to-transparent" />
```

- [ ] **Step 4: Test filter behavior**

Run dev server, go to Projects page. Verify:
- Heading shows "All Projects" by default, changes to category name on filter
- Active pill is solid blue with glow
- Inactive pills are ghost style
- Grid filters correctly
- Mobile: heading and pills stack vertically

- [ ] **Step 5: Commit**

```bash
git add pages/Projects.tsx
git commit -m "feat: redesign project filter bar — heading left, pills right"
```

---

### Task 6: Light Mode — Glass Surface Overrides

**Files:**
- Modify: `index.html` (add CSS rules after existing glass classes, around line 353)

- [ ] **Step 1: Add light mode glass overrides**

After the `.glass-card:hover` rule (line 351), add the following CSS block:

```css
/* Light Mode Glass Overrides */
:root:not(.dark) .glass-panel {
  background: rgba(255,255,255,0.70);
  backdrop-filter: blur(32px) saturate(150%);
  -webkit-backdrop-filter: blur(32px) saturate(150%);
  border: 1px solid rgba(148,163,184,0.25);
  border-top: 1px solid rgba(255,255,255,0.9);
  box-shadow:
    0 4px 16px 0 rgba(0,0,0,0.06),
    inset 0 1px 1px 0 rgba(255,255,255,0.8);
}

:root:not(.dark) .glass-pill {
  background: rgba(255,255,255,0.80);
  backdrop-filter: blur(36px) saturate(180%);
  -webkit-backdrop-filter: blur(36px) saturate(180%);
  border: 1px solid rgba(148,163,184,0.30);
  border-top: 1px solid rgba(255,255,255,0.9);
  box-shadow:
    0 4px 16px 0 rgba(0,0,0,0.06),
    inset 0 1px 1px 0 rgba(255,255,255,0.8);
}

:root:not(.dark) .glass-card {
  background: rgba(255,255,255,0.60);
  backdrop-filter: blur(24px) saturate(140%);
  -webkit-backdrop-filter: blur(24px) saturate(140%);
  border: 1px solid rgba(148,163,184,0.20);
  border-top: 1px solid rgba(255,255,255,0.8);
  box-shadow:
    0 4px 12px 0 rgba(0,0,0,0.04),
    inset 0 1px 1px 0 rgba(255,255,255,0.8);
}

:root:not(.dark) .glass-card:hover {
  background: rgba(255,255,255,0.75);
  border-color: rgba(59,130,246,0.30);
  border-top-color: rgba(59,130,246,0.40);
  box-shadow:
    0 8px 24px 0 rgba(0,0,0,0.08),
    inset 0 1px 2px 0 rgba(255,255,255,0.9),
    0 0 0 1px rgba(59,130,246,0.15);
}
```

- [ ] **Step 2: Remove `will-change` from `.glass-card`**

In the existing `.glass-card` rule (line 338), remove:
```css
will-change: transform, box-shadow, background;
```

- [ ] **Step 3: Update selection colors in Layout.tsx**

In `components/Layout.tsx` line 84, change:
```tsx
selection:bg-blue-500/30 selection:text-blue-200
```
to:
```tsx
selection:bg-blue-500/30 dark:selection:text-blue-200 selection:text-blue-700
```

- [ ] **Step 4: Test light mode**

Toggle theme. Verify:
- Glass panels are opaque enough to read text through
- Borders are visible
- Text contrast is high (slate-900 headings, slate-700 body)
- Cards hover states work in both modes

- [ ] **Step 5: Commit**

```bash
git add index.html components/Layout.tsx
git commit -m "feat: add light mode glass surface overrides for better readability"
```

---

### Task 7: Background — Optimize Waves & Add Gradient Layer

**Files:**
- Modify: `components/AnimatedWaves.tsx`
- Modify: `components/BackgroundLayer.tsx`
- Modify: `index.html` (add keyframes)

- [ ] **Step 1: Add gradient keyframes to index.html**

In `index.html`, inside the `<style>` block (before the closing `</style>` tag around line 354), add:

```css
@keyframes gradientShift {
  0%, 100% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
}

@media (prefers-reduced-motion: reduce) {
  .animated-gradient { animation: none !important; }
}
```

- [ ] **Step 2: Add gradient layer to BackgroundLayer.tsx**

In `components/BackgroundLayer.tsx`, add a new div before the `<AnimatedWaves>` component (before line 54):

```tsx
{/* ── Subtle animated gradient layer ── */}
<div
    className="absolute inset-0 opacity-20 animated-gradient"
    style={{
        background: isDark
            ? 'radial-gradient(ellipse 60% 50% at 20% 50%, rgba(59,130,246,0.12) 0%, transparent 70%), radial-gradient(ellipse 50% 60% at 80% 30%, rgba(37,99,235,0.08) 0%, transparent 70%)'
            : 'radial-gradient(ellipse 60% 50% at 20% 50%, rgba(59,130,246,0.08) 0%, transparent 70%), radial-gradient(ellipse 50% 60% at 80% 30%, rgba(37,99,235,0.05) 0%, transparent 70%)',
        backgroundSize: '200% 200%',
        animation: 'gradientShift 20s ease-in-out infinite',
    }}
/>
```

- [ ] **Step 3: Reduce wave threads from 45 to 20**

In `components/AnimatedWaves.tsx` line 11, change:
```ts
const numLines = 45
```
to:
```ts
const numLines = 20
```

- [ ] **Step 4: Make waves solid blue — remove purple/green gradient**

In `AnimatedWaves.tsx` lines 162-166, replace the gradient with solid blue:
```tsx
<linearGradient id="wave-grad-interactive" x1="0%" y1="0%" x2="100%" y2="100%">
  <stop offset="0%" stopColor="#3b82f6" stopOpacity={isDark ? "0.7" : "0.3"} />
  <stop offset="100%" stopColor="#3b82f6" stopOpacity={isDark ? "0.5" : "0.2"} />
</linearGradient>
```

- [ ] **Step 5: Remove gradient animation code from the tick handler**

In `AnimatedWaves.tsx`, remove lines 54-56 (the gradStart/gradMid/gradEnd DOM refs):
```ts
const gradStart = document.getElementById('base-grad-start')
const gradMid = document.getElementById('base-grad-mid')
const gradEnd = document.getElementById('base-grad-end')
```

And remove lines 65-67 (the gradient offset animation):
```ts
if (gradStart) gradStart.setAttribute('offset', `${20 + Math.sin(t * 1.5) * 15}%`)
if (gradMid) gradMid.setAttribute('offset', `${50 + Math.cos(t * 1.2) * 20}%`)
if (gradEnd) gradEnd.setAttribute('offset', `${80 + Math.sin(t * 1.8) * 15}%`)
```

Also remove `id="base-grad-start"`, `id="base-grad-mid"`, `id="base-grad-end"` from the gradient stops since they're no longer needed.

- [ ] **Step 6: Add visibility gating — pause when tab hidden or off-screen**

In `AnimatedWaves.tsx`, inside the `useEffect` (after `const state = waveState.current` on line 51), add visibility and intersection gating:

```ts
// Pause when tab is hidden
let isPaused = false
const handleVisibility = () => { isPaused = document.hidden }
document.addEventListener('visibilitychange', handleVisibility)

// Pause when off-screen
const observer = new IntersectionObserver(
  ([entry]) => { isPaused = !entry.isIntersecting },
  { threshold: 0 }
)
if (containerRef.current) observer.observe(containerRef.current)
```

Then at the top of `tickHandler`, add early return:
```ts
if (isPaused) return
```

In the cleanup return, add:
```ts
document.removeEventListener('visibilitychange', handleVisibility)
observer.disconnect()
```

- [ ] **Step 7: Test waves**

Run dev server. Verify:
- Waves animate in solid blue (no purple/green)
- Fewer threads but still visually rich
- Subtle gradient layer drifts behind the waves
- Switching tabs pauses animation (check Performance tab — no CPU usage when tabbed away)

- [ ] **Step 8: Commit**

```bash
git add components/AnimatedWaves.tsx components/BackgroundLayer.tsx index.html
git commit -m "perf: optimize waves (20 threads, solid blue, visibility gating) + add gradient layer"
```

---

### Task 8: Light Mode Text Contrast Fixes

**Files:**
- Modify: `pages/Projects.tsx` (tag colors)
- Modify: `pages/About.tsx` (hardcoded dark-only colors)

- [ ] **Step 1: Fix project card tag colors**

In `pages/Projects.tsx` line 73, change:
```tsx
className="px-2.5 py-1 rounded-md bg-blue-500/10 border border-blue-500/20 text-blue-200 text-[10px] font-semibold tracking-wide group-hover:bg-blue-500/20 transition-colors"
```
to:
```tsx
className="px-2.5 py-1 rounded-md bg-blue-500/10 border border-blue-500/20 text-blue-700 dark:text-blue-300 text-[10px] font-semibold tracking-wide group-hover:bg-blue-500/20 transition-colors"
```

- [ ] **Step 2: Fix About page hardcoded white-only text**

In `pages/About.tsx`, the `SectionWrapper` h2 (line 45) uses `text-white` without dark mode variant. Change:
```tsx
<h2 className="text-3xl md:text-5xl font-bold text-white tracking-tight">
```
to:
```tsx
<h2 className="text-3xl md:text-5xl font-bold text-slate-900 dark:text-white tracking-tight">
```

Similarly check other hardcoded `text-white` in About.tsx and add `dark:text-white text-slate-900` pattern where appropriate (lines 181, 221, 399, 519, 534, 545, 553).

- [ ] **Step 3: Test light mode text**

Toggle to light mode. Verify all text is readable on all pages — no white-on-white situations.

- [ ] **Step 4: Commit**

```bash
git add pages/Projects.tsx pages/About.tsx
git commit -m "fix: improve light mode text contrast across all pages"
```

---

### Task 9: Final Verification

- [ ] **Step 1: Full test pass — dark mode**

Visit every page (Home, About, Projects, Project Detail, Services, Contact) in dark mode. Verify:
- Optima font renders (or Space Grotesk fallback)
- Navbar sliding pill animates between links
- Project filter shows heading left, pills right
- Waves are solid blue, animated
- Gradient layer is visible behind waves
- No console errors

- [ ] **Step 2: Full test pass — light mode**

Toggle theme. Visit every page. Verify:
- Glass panels are readable
- Text has proper contrast
- Borders visible
- Theme toggle animation works (circle expand)
- Waves at lower opacity

- [ ] **Step 3: Mobile responsive check**

Resize browser to 375px width. Verify:
- Navbar mobile menu works
- Project filters wrap properly
- No horizontal scroll
- Touch targets are 44px minimum

- [ ] **Step 4: Performance check**

Open DevTools Performance tab. Verify:
- No layout thrash from animations
- Waves pause when tab hidden
- No Three.js imports in network tab
- Page transitions under 300ms

- [ ] **Step 5: Commit final state**

```bash
git add -A
git commit -m "feat: complete liquid glass transformation — typography, navbar, filters, light mode, performance"
```
