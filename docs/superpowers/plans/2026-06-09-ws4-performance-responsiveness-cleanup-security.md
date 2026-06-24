# Workstream 4 — Performance, Responsiveness, Cleanup & Security Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Improve load performance (route code-splitting, CDN reads, right-sized images), tighten responsiveness across the project pages, remove dead code/files (report-then-approve), harden security (remove unused secret, confirm gitignore), and produce a final `PROJECT_STRUCTURE.md`.

**Architecture:** Lazy-load route components; request right-sized Sanity images via URL params; pass over breakpoints; generate a deletion report for user sign-off before removing anything; write the structure doc last.

**Tech Stack:** React 19 (`lazy`/`Suspense`), `@sanity/image-url`, Vite.

**Working directory:** `Portfolio-ver2/` (sibling folders flagged only, never modified).

**Depends on:** WS1–WS3 merged first.

---

### Task 1: Route-level code splitting

**Files:**
- Modify: `App.tsx`

- [ ] **Step 1: Convert route pages to lazy imports**

Replace the static page imports with:

```tsx
import React, { Suspense, lazy } from 'react';
const Home = lazy(() => import('./pages/Home'));
const About = lazy(() => import('./pages/About'));
const Projects = lazy(() => import('./pages/Projects'));
const Contact = lazy(() => import('./pages/Contact'));
const ProjectDetails = lazy(() => import('./pages/ProjectDetails'));
```

(Each page must have a `export default`. Verify Home/About/Projects/Contact/ProjectDetails already default-export — they do.)

- [ ] **Step 2: Wrap routes in `Suspense`**

In `AnimatedRoutes`, wrap the `<Routes>` with:

```tsx
<Suspense fallback={<div className="min-h-screen" />}>
  <Routes location={location} {...{ key: location.pathname } as any}>
    {/* unchanged */}
  </Routes>
</Suspense>
```

- [ ] **Step 3: Verify build shows split chunks**

Run: `npm run build`
Expected: build output lists multiple `assets/*.js` chunks (per-page), not one monolith.

- [ ] **Step 4: Commit**

```bash
git add App.tsx
git commit -m "perf: route-level code splitting with React.lazy + Suspense"
```

---

### Task 2: Right-sized Sanity images

**Files:**
- Modify: `lib/sanity.ts` (`urlFor`)
- Create: `lib/imageSizes.test.ts`

- [ ] **Step 1: Write the failing test for the sized URL helper**

```ts
import { describe, it, expect, vi } from 'vitest';
import { sizedImageParams } from './imageSizes';

describe('sizedImageParams', () => {
  it('returns width, auto format, max fit', () => {
    expect(sizedImageParams(800)).toEqual({ w: 800, auto: 'format', fit: 'max' });
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run lib/imageSizes.test.ts`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement `lib/imageSizes.ts`**

```ts
export function sizedImageParams(width: number) {
  return { w: width, auto: 'format' as const, fit: 'max' as const };
}
```

- [ ] **Step 4: Add an optional width arg to `urlFor`**

In `lib/sanity.ts`, update `urlFor` so callers can request a width:

```ts
import { sizedImageParams } from './imageSizes';

export function urlFor(source: any, width?: number): string {
  if (typeof source === 'string') return source;
  if (!source) return '';
  try {
    let img = builder.image(source).auto('format').fit('max');
    if (width) img = img.width(width);
    return img.url();
  } catch (e) {
    console.warn('Sanity image building failed', e);
    return '';
  }
}
```

In the `.map(...)` projection, request card-appropriate widths, e.g. `image: item.image ? urlFor(item.image, 1200) : ''` and gallery thumbs `urlFor(img, 1600)`.

- [ ] **Step 5: Verify build + tests + commit**

Run: `npm run build && npm test`
Expected: pass.

```bash
git add lib/sanity.ts lib/imageSizes.ts lib/imageSizes.test.ts
git commit -m "perf: request right-sized, auto-format Sanity images"
```

---

### Task 3: Responsiveness pass

**Files:**
- Modify: `pages/Projects.tsx` (grid), `components/project-layouts/*.tsx`, `components/Navbar.tsx`

- [ ] **Step 1: Audit and fix breakpoints**

Manual + edit pass. For each of these, verify at 360px, 768px, 1024px widths in dev tools and fix overflow/cramping:
- Projects grid: confirm `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3` (or equivalent) with consistent gaps; featured row collapses cleanly on mobile.
- Each layout component: tables/metric grids wrap (`grid-cols-2 md:grid-cols-4`), images keep aspect ratio, no horizontal scroll.
- Navbar: links/hamburger usable at 360px.

Make concrete className fixes where issues are found (no behavioral logic changes).

- [ ] **Step 2: Verify build**

Run: `npm run build`
Expected: success.

- [ ] **Step 3: Commit**

```bash
git add pages/Projects.tsx components/project-layouts components/Navbar.tsx
git commit -m "fix: responsiveness pass on project grid, layouts, navbar"
```

---

### Task 4: Dead-code & file cleanup report (NO deletion yet)

**Files:**
- Create: `docs/superpowers/cleanup-report.md`

- [ ] **Step 1: Generate the report**

Inspect and list every candidate with a reason and a confidence level. Include at minimum:
- `src/generated/` — check if empty/unused; list importers (`grep -rn "generated" --include=*.ts*`).
- Unused `GEMINI_API_KEY` in `.env.local` and `.env.example` — confirm no `import.meta.env` reference.
- `scripts/` — list each script and whether referenced by `package.json`.
- Schema dead fields already removed in WS2 — confirm none remain.
- Sibling folders (`nexus-portfolio-*`, `portfolio/`, `portfolio-projects/`, `*.zip`) — **flag as out-of-scope, do not delete**, note they look like older versions for the user to archive manually.

Format each row: `path | role | safe to delete? (yes/needs-confirmation) | reason`.

- [ ] **Step 2: Commit the report**

```bash
git add docs/superpowers/cleanup-report.md
git commit -m "docs: dead-code and file cleanup report for review"
```

- [ ] **Step 3: STOP and get user approval**

Present the report to the user. Do not delete anything until the user explicitly approves specific items.

---

### Task 5: Apply approved cleanup + security hardening

**Files:** depends on user approval from Task 4. Likely: `.env.local`, `.env.example`, possibly `src/generated/`, `scripts/`.

- [ ] **Step 1: Remove the unused Gemini key**

After confirming no code references it, remove the `GEMINI_API_KEY` line from `.env.local` and `.env.example`.

- [ ] **Step 2: Confirm secret hygiene**

Run: `git ls-files | grep -iE "env|secret|key"`
Expected: no `.env.local` (only `.env.example` may be tracked). Confirm `.gitignore` still lists `.env`/`.env.*` with `!.env.example`. Confirm the only client-exposed var is the `VITE_`-prefixed public Sanity project ID (safe).

- [ ] **Step 3: Delete only user-approved files**

For each item the user approved in Task 4, delete it. Run `npm run build && npm test` after deletions to confirm nothing broke.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "chore: remove unused secret and approved dead files; confirm secret hygiene"
```

---

### Task 6: Write `PROJECT_STRUCTURE.md` (final deliverable)

**Files:**
- Create: `PROJECT_STRUCTURE.md`

- [ ] **Step 1: Generate the structure doc**

Reflect the post-refactor state. For BOTH repos, produce a tree and a one-line role for every meaningful file/folder. Required sections:
- `Portfolio-ver2/` — App.tsx, index.tsx, pages/*, components/* (incl. `project-layouts/*`), lib/* (sanity, ProjectsContext, selectProject, hotspot, formatMetric, imageSizes), hooks/*, constants.ts, types.ts, config files.
- `projects-portfolio/portfolio/` — sanity.config.ts, sanity.cli.ts, schemaTypes/* (projectType, metricType, index), SanityExamples.md, config files.
- A short "Data flow" paragraph: Studio (author + publish) → Sanity dataset → `getSanityProjects` (GROQ, CDN, fallback) → `ProjectsProvider` (preload once) → pages via `useProjects`/`useProject`.

No placeholders — every listed file gets a real one-line description.

- [ ] **Step 2: Commit**

```bash
git add PROJECT_STRUCTURE.md
git commit -m "docs: add PROJECT_STRUCTURE.md describing both repos and data flow"
```

---

### Task 7: Full verification pass

**Files:** none (verification)

- [ ] **Step 1: Build, test, preview both concerns**

Run: `npm run build && npm test && npm run preview`
Expected: build succeeds with split chunks; all unit tests pass; preview serves the site; projects render from CMS (with CORS allowed + projects published); single Sanity fetch; metrics animate; hero zoom smooth; responsive at 360/768/1024.

- [ ] **Step 2: Studio build**

Run: `cd ../projects-portfolio/portfolio && npm run build` (or `npx sanity build`)
Expected: Studio builds with the new schema.

---

## Self-Review

- **Spec coverage (WS4):** code splitting (T1) ✓; CDN already set in WS1, right-sized images (T2) ✓; responsiveness (T3) ✓; cleanup report-then-approve (T4/T5) ✓; security: unused key removal + gitignore confirm + client-exposure check (T5) ✓; sibling folders flagged-not-touched (T4) ✓; PROJECT_STRUCTURE.md (T6) ✓.
- **Placeholders:** none — code shown for T1/T2; T3–T6 are inspection/manual tasks with explicit required outputs and acceptance checks.
- **Type consistency:** `urlFor(source, width?)` and `sizedImageParams(width)` match across T2 usages.
- **Safety:** Task 4 explicitly STOPS for approval before any deletion; sibling folders never modified.
