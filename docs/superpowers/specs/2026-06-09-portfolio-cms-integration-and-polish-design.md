# Portfolio CMS Integration & Polish — Design Spec

**Date:** 2026-06-09
**Author:** David Lepighe (with Claude)
**Status:** Draft — pending user review

## Scope

Two separate repositories, worked on independently:

- **`Portfolio-ver2/`** — the public portfolio website (React 19 + Vite + Framer Motion, consumes Sanity).
- **`projects-portfolio/portfolio/`** — the Sanity Studio (CMS) that authors project content.

Sibling folders (`nexus-portfolio-*`, `portfolio/`, `portfolio-projects/`, `*.zip`) are **out of scope** and must not be modified — only flagged in the cleanup report.

Four workstreams, executed **data-first**:
1. CMS connection + preload/caching
2. Sanity schema redesign
3. Frontend cleanup (double-load + cover image)
4. Performance, responsiveness, cleanup, security

Plus two documentation deliverables:
- `SanityExamples.md` — 4 worked Studio authoring examples (delivered with WS2).
- `PROJECT_STRUCTURE.md` — full file/folder tree with each file's role (delivered last).

---

## Diagnosis (current state)

Queried the live dataset (`projectId=1g52rupw`, `dataset=myprojects`) directly:

- The dataset is **public** and returns data server-side — the wiring is correct.
- **Only one project is published** (`DataGen`, `ai_ml_case_study`, `featured=false`). All other authored projects are unpublished **drafts** (the public API only returns published docs).
- Because `DataGen.featured=false`, the **Featured Works** row renders empty.
- **Probable CORS gap:** server-side query works, but a browser fetch from the site origin is blocked unless that origin is on the Sanity CORS allow-list. `getSanityProjects()` catches the error and returns `[]`, so the page goes blank with no diagnostic.
- `Projects.tsx` has **no fallback** to `constants.ts`, and `Projects.tsx` + `ProjectDetails.tsx` each call `getSanityProjects()` **independently** (double fetch, no cache).
- `React.StrictMode` double-invokes effects in dev, compounding the perceived double-load.

---

## Workstream 1 — CMS connection + preload/caching

**Goal:** projects load once on first app load and are instantly available everywhere; the site never goes blank.

- **`ProjectsProvider` (React context)** mounted at app root (`App.tsx`). Fetches `getSanityProjects()` **once** on mount, stores `{ projects, loading, error }` in memory.
- `Projects.tsx` and `ProjectDetails.tsx` consume the context via a `useProjects()` hook instead of fetching themselves. This is the pre-load: by the time the user navigates to `/projects` or a detail page, data is already in memory.
- **`useCdn: true`** in `lib/sanity.ts` for faster edge-cached reads.
- **Resilient fetch:** on empty/error, fall back to `constants.ts` projects so the site is never blank. Emit a `console.warn` in dev (not silent).
- **CORS (user action, documented):** exact origins to add in `manage.sanity.io` → API → CORS Origins: `http://localhost:5173` and the deployed domain. Cannot be automated (requires Sanity login).
- **Publish reminder:** Studio README note that drafts must be **published** to appear on the site.

**Interfaces:**
- `useProjects(): { projects: Project[]; loading: boolean; error: Error | null }`
- `useProject(id): Project | undefined` — convenience selector by `id`.

---

## Workstream 2 — Sanity schema redesign

**Goal:** keep the 4 layouts, make authoring easy, fields optional unless essential, add numeric metrics.

- **Keep 4 layouts:** `ai_ml_case_study`, `software_app`, `ui_ux_design`, `automation_system`.
- **Field groups** stay layout-scoped (only the selected layout's group shows). Within each group, only `title`, `slug`, `description`, `category`, `projectType`, `sortOrder` are **required**; everything else is **optional** and renders on the site only when filled.
- **Shared optional pool** usable from any layout (appear only when filled): `gallery`, `videoUrl`, `keyInsights`, and a general `metrics` grid.
- **New numeric metric object type** `metric`:
  - `label: string` (required)
  - `value: number` (optional)
  - `unit: string` (optional — `%`, `ms`, `k`, `x`, etc.)
  - `textValue: string` (optional fallback for non-numeric metrics, e.g. "Real-time")
  - Frontend renders an animated **count-up** when `value` is a number; otherwise shows `textValue`.
  - Applied to **Impact**, **Results**, and the existing `resultsMetrics`.
- **Remove dead schema:** the permanently-hidden `dataScience` group and the `() => true` hidden string-lists (`challenges`, `solutions`, `research`, `datasetSources`, `methods`, `models`, `metrics`, `findings`) that aren't wired to anything; replace Impact/Results with the new `metric` array.
- **Frontend mapping:** update `lib/sanity.ts` GROQ projection + `types.ts` to match the revised schema (drop unused field pulls, add `metric` shape).

**Deliverable:** `SanityExamples.md` — one fully worked example per layout (AI/ML, Software, UI/UX, Automation) showing the exact value to type into each Studio field, including a numeric-metric example and an optional-field-left-blank example.

---

## Workstream 3 — Frontend cleanup (double-load + cover image)

**Double-load:**
- Shared `ProjectsProvider` (WS1) removes the real double-fetch.
- `ProjectDetails` reads the cached project instantly when the list is loaded; skeleton shows only on genuine cold load (no list yet).

**Cover image fills the card:**
- Card image covers edge-to-edge; respect Sanity **hotspot** so the focal point stays centered when cropped.
- Clean up the overlay/blur stack so positioning reads correctly.

**iPhone-style zoom on scroll (detail hero):**
- Replace `translateY` parallax with a **hotspot-anchored scale zoom**: image starts slightly scaled, eases on scroll, GPU-composited (`transform`, `will-change: transform`), `prefers-reduced-motion` respected. No layout shift, no exposed edges.

**Component split:**
- Split the 1697-line `pages/ProjectDetails.tsx` into per-layout components:
  - `components/project-layouts/AIMLCaseStudyLayout.tsx`
  - `components/project-layouts/SoftwareAppLayout.tsx`
  - `components/project-layouts/UIUXDesignLayout.tsx`
  - `components/project-layouts/AutomationSystemLayout.tsx`
  - shared `ProjectHero.tsx`, `ProjectDetailsSkeleton.tsx`, `MetricCounter.tsx`
  - `ProjectDetails.tsx` becomes a thin router that loads the project and picks the layout.

---

## Workstream 4 — Performance, responsiveness, cleanup, security

**Performance:**
- Route-level code splitting (`React.lazy` + `Suspense`).
- `useCdn: true`; request only fields each view needs.
- Sanity image URL sizing (`?w=...&auto=format&fit=max`) instead of full-res; correct `loading`/`decoding` attributes.
- Audit Framer Motion for jank (avoid animating layout-affecting props).

**Responsiveness:**
- Breakpoint pass over project grid, the new layout components, and nav.

**Cleanup (report-then-approve — nothing deleted without sign-off):**
- Candidates: unused `GEMINI_API_KEY`, dead `dataScience` schema group, empty `src/generated`, stale scripts.
- Sibling folders only **flagged**, never modified.

**Security:**
- Confirm `.env.local` stays gitignored (currently correct, untracked).
- Remove unused `GEMINI_API_KEY`.
- Verify no hardcoded secrets; confirm only the public-safe `VITE_`-prefixed Sanity project ID reaches the client (normal/safe for Sanity).

---

## Final deliverable

- **`PROJECT_STRUCTURE.md`** (in `Portfolio-ver2/`): full file/folder tree with a one-line role/function for each file, reflecting the post-refactor state.

---

## Testing & verification

- Run both apps locally; confirm projects render from CMS (after CORS fix + publishing).
- Verify single fetch (no double network call) via devtools.
- Verify count-up animation on numeric metrics and graceful text fallback.
- Verify cover image fills card and hero zoom is smooth + reduced-motion safe.
- Verify fallback to `constants.ts` when Sanity is unreachable.
- Build passes (`npm run build`) for both repos.

## Out of scope / non-goals

- No changes to sibling folders.
- No new layouts beyond the existing 4.
- No backend/auth changes to Sanity beyond CORS documentation.
- No redesign of About/Home/Contact beyond responsiveness fixes.
