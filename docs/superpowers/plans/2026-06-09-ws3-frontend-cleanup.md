# Workstream 3 — Frontend Cleanup (Double-Load, Cover Image, Hero Zoom, Split) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Eliminate the double-load flash, make the cover image fill its card and respect the Sanity hotspot, give the detail hero a smooth iPhone-style scroll zoom, render numeric metrics with an animated count-up, and split the 1697-line `ProjectDetails.tsx` into focused per-layout components.

**Architecture:** Extract a `MetricCounter`, `ProjectHero`, `ProjectDetailsSkeleton`, and four layout components into `components/project-layouts/`. `ProjectDetails.tsx` becomes a thin router. Cover/hero use hotspot-aware object-position and a transform-only (GPU) scale animation that respects `prefers-reduced-motion`.

**Tech Stack:** React 19, Framer Motion, Vitest (for `MetricCounter` formatting + hotspot math).

**Working directory:** `Portfolio-ver2/`

**Depends on:** WS1 (context) and WS2 (`Metric` type) merged first.

---

### Task 1: Hotspot-aware object-position helper (pure, tested)

**Files:**
- Create: `lib/hotspot.ts`
- Test: `lib/hotspot.test.ts`

Context: Sanity images can carry a `hotspot` `{x, y}` (0–1). To keep the focal point visible when `object-cover` crops, convert it to a CSS `object-position` percentage. The current code drops `image.asset` + hotspot because `urlFor` returns only a URL string — so we keep a parallel raw field. This task provides the math.

- [ ] **Step 1: Write the failing test**

```ts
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run lib/hotspot.test.ts`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement**

```ts
export interface Hotspot { x: number; y: number; }

const clamp = (n: number) => Math.max(0, Math.min(1, n));

export function hotspotToObjectPosition(h: Hotspot | undefined): string {
  if (!h) return '50% 50%';
  return `${Math.round(clamp(h.x) * 100)}% ${Math.round(clamp(h.y) * 100)}%`;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run lib/hotspot.test.ts`
Expected: PASS (3 passed).

- [ ] **Step 5: Carry hotspot through the data layer**

In `Portfolio-ver2/lib/sanity.ts` GROQ projection, replace bare `image,` with:

```groq
      image,
      "imageHotspot": image.hotspot{x, y},
```

In `types.ts` `Project`, add: `imageHotspot?: { x: number; y: number };`

- [ ] **Step 6: Verify build + tests + commit**

Run: `npm run build && npm test`
Expected: pass.

```bash
git add lib/hotspot.ts lib/hotspot.test.ts lib/sanity.ts types.ts
git commit -m "feat: hotspot-aware object-position helper + carry hotspot in data"
```

---

### Task 2: `MetricCounter` component (animated count-up, text fallback)

**Files:**
- Create: `components/MetricCounter.tsx`
- Create: `lib/formatMetric.ts`
- Test: `lib/formatMetric.test.ts`

- [ ] **Step 1: Write the failing test for formatting**

```ts
import { describe, it, expect } from 'vitest';
import { formatMetricDisplay } from './formatMetric';

describe('formatMetricDisplay', () => {
  it('formats numeric with unit', () => {
    expect(formatMetricDisplay({ label: 'Acc', value: 98.5, unit: '%' })).toBe('98.5%');
  });
  it('uses textValue when no numeric value', () => {
    expect(formatMetricDisplay({ label: 'Mode', textValue: 'Real-time' })).toBe('Real-time');
  });
  it('returns em dash when empty', () => {
    expect(formatMetricDisplay({ label: 'x' })).toBe('—');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run lib/formatMetric.test.ts`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement formatter**

```ts
import type { Metric } from '../types';

export function formatMetricDisplay(m: Metric): string {
  if (typeof m.value === 'number') return `${m.value}${m.unit ?? ''}`;
  if (m.textValue) return m.textValue;
  return '—';
}

export function isNumericMetric(m: Metric): boolean {
  return typeof m.value === 'number';
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run lib/formatMetric.test.ts`
Expected: PASS (3 passed).

- [ ] **Step 5: Implement `MetricCounter.tsx`**

```tsx
import React from 'react';
import { motion, useInView, useReducedMotion, animate } from 'framer-motion';
import type { Metric } from '../types';
import { formatMetricDisplay, isNumericMetric } from '../lib/formatMetric';

export const MetricCounter: React.FC<{ metric: Metric }> = ({ metric }) => {
  const ref = React.useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const [display, setDisplay] = React.useState(
    isNumericMetric(metric) && !reduce ? `0${metric.unit ?? ''}` : formatMetricDisplay(metric)
  );

  React.useEffect(() => {
    if (!inView || reduce || !isNumericMetric(metric)) return;
    const controls = animate(0, metric.value as number, {
      duration: 1.2, ease: 'easeOut',
      onUpdate: (v) => setDisplay(`${Number.isInteger(metric.value) ? Math.round(v) : v.toFixed(1)}${metric.unit ?? ''}`),
    });
    return () => controls.stop();
  }, [inView, reduce, metric]);

  return (
    <div ref={ref} className="glass-card rounded-2xl p-5 text-center">
      <div className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white tabular-nums">{display}</div>
      <div className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1">{metric.label}</div>
    </div>
  );
};
```

- [ ] **Step 6: Verify build + tests + commit**

Run: `npm run build && npm test`
Expected: pass.

```bash
git add components/MetricCounter.tsx lib/formatMetric.ts lib/formatMetric.test.ts
git commit -m "feat: MetricCounter with animated count-up and reduced-motion fallback"
```

---

### Task 3: Fix the project card cover image (fill + hotspot)

**Files:**
- Modify: `pages/Projects.tsx:30-42` (card image block)

- [ ] **Step 1: Apply hotspot object-position and ensure full cover**

Add import at top of `Projects.tsx`:

```tsx
import { hotspotToObjectPosition } from '../lib/hotspot';
```

Replace the `<motion.img ... />` (lines ~35-42) with:

```tsx
         <motion.img
           src={project.image}
           alt={project.title}
           loading="lazy"
           decoding="async"
           className="w-full h-full object-cover"
           style={{ objectPosition: hotspotToObjectPosition(project.imageHotspot) }}
           whileHover={{ scale: 1.05 }}
           transition={{ duration: 0.7 }}
         />
```

(The wrapping `div` already has `overflow-hidden` and a fixed height, so `object-cover` + `object-position` now fills the card edge-to-edge with the focal point preserved.)

- [ ] **Step 2: Verify build + manual check**

Run: `npm run build`
Manual: `npm run dev` → `/projects` → image fills the card with no letterboxing; focal point stays visible.

- [ ] **Step 3: Commit**

```bash
git add pages/Projects.tsx
git commit -m "fix: project card cover image fills card and respects hotspot"
```

---

### Task 4: Extract `ProjectHero` with iPhone-style scroll zoom

**Files:**
- Create: `components/project-layouts/ProjectHero.tsx`
- Modify: `pages/ProjectDetails.tsx` (hero block ~1544-1570 → use `<ProjectHero />`)

- [ ] **Step 1: Implement `ProjectHero.tsx`**

```tsx
import React from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import type { Project } from '../../types';
import { hotspotToObjectPosition } from '../../lib/hotspot';
import { useScrollContext } from '../Layout';

export const ProjectHero: React.FC<{ project: Project }> = ({ project }) => {
  const { scrollContainerRef } = useScrollContext();
  const { scrollY } = useScroll({ container: scrollContainerRef });
  const reduce = useReducedMotion();
  // iPhone-style: start slightly zoomed, ease out as you scroll. Transform-only (GPU).
  const scale = useTransform(scrollY, [0, 500], reduce ? [1, 1] : [1.12, 1]);

  return (
    <div className="relative w-full h-[52vh] md:h-[60vh] overflow-hidden">
      <motion.div
        style={{ scale, willChange: 'transform' }}
        className="absolute inset-0"
      >
        <img
          src={project.image}
          alt={project.title}
          className="w-full h-full object-cover opacity-90"
          style={{ objectPosition: hotspotToObjectPosition(project.imageHotspot) }}
        />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-t from-[#020617] via-[#020617]/50 to-transparent" />
      <div className="absolute bottom-0 left-0 w-full p-8 md:p-12 z-20 flex flex-col items-start gap-4">
        <div className="flex flex-wrap gap-2.5">
          {project.tags.map((tag) => (
            <span key={tag} className="px-3 py-1.5 glass-pill border-transparent text-xs font-bold !text-white"
              style={{ textShadow: '0 1px 4px rgba(0,0,0,0.6)' }}>{tag}</span>
          ))}
        </div>
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold !text-white tracking-tight leading-none"
          style={{ textShadow: '0 2px 16px rgba(0,0,0,0.8), 0 1px 4px rgba(0,0,0,0.9)' }}>
          {project.title}
        </h1>
      </div>
    </div>
  );
};
```

- [ ] **Step 2: Use it in `ProjectDetails.tsx`**

Add import: `import { ProjectHero } from '../components/project-layouts/ProjectHero';`
Replace the existing hero `motion.div` (the parallax image block + gradient + title overlay, ~1544-1570) with `<ProjectHero project={project} />`. Remove the now-unused `y`/`useTransform` parallax declarations (lines ~1429-1430) if no longer referenced.

- [ ] **Step 3: Verify build + manual check**

Run: `npm run build`
Manual: scroll a detail page → image eases from slightly zoomed to neutral, smooth, no exposed edges; with OS "reduce motion" on, no zoom.

- [ ] **Step 4: Commit**

```bash
git add components/project-layouts/ProjectHero.tsx pages/ProjectDetails.tsx
git commit -m "feat: ProjectHero with hotspot-anchored iPhone-style scroll zoom"
```

---

### Task 5: Split the four layouts into components

**Files:**
- Create: `components/project-layouts/AIMLCaseStudyLayout.tsx`
- Create: `components/project-layouts/SoftwareAppLayout.tsx`
- Create: `components/project-layouts/UIUXDesignLayout.tsx`
- Create: `components/project-layouts/AutomationSystemLayout.tsx`
- Create: `components/project-layouts/ProjectDetailsSkeleton.tsx`
- Modify: `pages/ProjectDetails.tsx`

> This is a mechanical extraction: the four layout functions and the skeleton already exist inside `ProjectDetails.tsx`. Move each into its own file unchanged except for adding imports and `export`. Do them one at a time, building after each.

- [ ] **Step 1: Extract `ProjectDetailsSkeleton`**

Cut the `ProjectDetailsSkeleton` component out of `ProjectDetails.tsx` into `components/project-layouts/ProjectDetailsSkeleton.tsx`, add `export const ProjectDetailsSkeleton ...`, and import any icons/utilities it used. In `ProjectDetails.tsx`, import it back.
Run: `npm run build` → expect success. Commit:

```bash
git add components/project-layouts/ProjectDetailsSkeleton.tsx pages/ProjectDetails.tsx
git commit -m "refactor: extract ProjectDetailsSkeleton"
```

- [ ] **Step 2: Extract `AIMLCaseStudyLayout`**

Move the `AIMLCaseStudyLayout` function into its own file. Its props are `{ project: Project; setLightboxImage: (s: string | null) => void }`. Update Impact/Results/`resultsMetrics` rendering to map over `Metric[]` using `<MetricCounter metric={m} />` (they are now objects, not strings). Import `MetricCounter`, `Project`, and the icons it uses. Import back into `ProjectDetails.tsx`.
Run: `npm run build` → success. Commit:

```bash
git add components/project-layouts/AIMLCaseStudyLayout.tsx pages/ProjectDetails.tsx
git commit -m "refactor: extract AIMLCaseStudyLayout, render metrics via MetricCounter"
```

- [ ] **Step 3: Extract `SoftwareAppLayout`**

Same procedure. Where it shows Impact/Results, render via `MetricCounter`. Build → success. Commit:

```bash
git add components/project-layouts/SoftwareAppLayout.tsx pages/ProjectDetails.tsx
git commit -m "refactor: extract SoftwareAppLayout"
```

- [ ] **Step 4: Extract `UIUXDesignLayout`**

Same procedure. Build → success. Commit:

```bash
git add components/project-layouts/UIUXDesignLayout.tsx pages/ProjectDetails.tsx
git commit -m "refactor: extract UIUXDesignLayout"
```

- [ ] **Step 5: Extract `AutomationSystemLayout`**

Same procedure (render `highlightMetrics`/Impact via `MetricCounter`). Build → success. Commit:

```bash
git add components/project-layouts/AutomationSystemLayout.tsx pages/ProjectDetails.tsx
git commit -m "refactor: extract AutomationSystemLayout"
```

- [ ] **Step 6: Confirm `ProjectDetails.tsx` is now a thin router**

`ProjectDetails.tsx` should now: read `useProjects()`/`selectProjectById`, show `ProjectDetailsSkeleton` while loading, render `<ProjectHero />`, and `switch (project.projectType)` to the four imported layouts. Verify the file is dramatically smaller (target < 250 lines).
Run: `npm run build && npm test` → pass.

```bash
git add pages/ProjectDetails.tsx
git commit -m "refactor: ProjectDetails is a thin layout router"
```

---

### Task 6: Confirm no double-load remains

**Files:** none (verification task)

- [ ] **Step 1: Manual verification**

Run: `npm run dev`. In the browser Network tab, filter for `api.sanity.io`. Navigate Home → Projects → a detail → back. Expected: the project query fires **once** for the whole session. No skeleton double-flash on the detail page when arriving from the list (cache hit).

- [ ] **Step 2: Production sanity check (StrictMode double-invoke is dev-only)**

Run: `npm run build && npm run preview`. Confirm single fetch and clean transitions in the production build.

---

## Self-Review

- **Spec coverage (WS3):** double-load fixed via WS1 cache + cache-hit skeleton guard (T6, depends on WS1) ✓; cover fills card + hotspot (T1, T3) ✓; iPhone-style hero zoom, reduced-motion safe (T4) ✓; numeric metric rendering (T2 + T5) ✓; component split (T5) ✓.
- **Placeholders:** none — every component/file shown or precisely described with exact move instructions.
- **Type consistency:** `hotspotToObjectPosition(Hotspot|undefined)`, `Metric` shape, and `MetricCounter` props match WS2 types and Task 1/2 definitions.
- **Manual checks** used for visual behavior (zoom, cover) since unit tests cannot assert pixels; pure logic (hotspot math, metric formatting) is unit-tested.
