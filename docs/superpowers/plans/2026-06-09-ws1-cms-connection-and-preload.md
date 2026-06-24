# Workstream 1 — CMS Connection & Preload Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fetch projects from Sanity once on app load into a shared context so both the Projects list and detail pages render instantly with no double-fetch, and never show a blank page when Sanity is unreachable.

**Architecture:** A `ProjectsProvider` React context mounted at the app root fetches `getSanityProjects()` once, falling back to local `constants.ts` data on empty/error. Pages consume `useProjects()` / `useProject(id)` instead of fetching themselves. `lib/sanity.ts` switches to `useCdn: true` and surfaces a dev warning instead of swallowing errors.

**Tech Stack:** React 19 context, Vite, `@sanity/client`, Vitest (added here for the data layer).

**Working directory:** `Portfolio-ver2/`

---

### Task 0: Add a test runner (Vitest)

**Files:**
- Modify: `package.json`
- Create: `vitest.config.ts`

- [ ] **Step 1: Install Vitest**

Run: `npm install -D vitest@^2`
Expected: added to devDependencies, no peer errors.

- [ ] **Step 2: Add test script to `package.json`**

In `"scripts"`, add:

```json
"test": "vitest run",
"test:watch": "vitest"
```

- [ ] **Step 3: Create `vitest.config.ts`**

```ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['**/*.test.ts'],
  },
});
```

- [ ] **Step 4: Verify the runner works**

Run: `npm test`
Expected: "No test files found" (exit 0) — runner is wired.

- [ ] **Step 5: Commit**

```bash
git add package.json package-lock.json vitest.config.ts
git commit -m "chore: add vitest test runner"
```

---

### Task 1: `selectProjectById` selector with tests

**Files:**
- Create: `lib/selectProject.ts`
- Test: `lib/selectProject.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
import { describe, it, expect } from 'vitest';
import { selectProjectById } from './selectProject';
import type { Project } from '../types';

const make = (id: string, slug?: string): Project => ({
  id, title: id, description: '', image: '', tags: [],
  category: 'Software', status: 'completed', projectType: 'software_app',
  ...(slug ? { slug } as any : {}),
});

describe('selectProjectById', () => {
  it('matches by id', () => {
    const list = [make('datagen'), make('other')];
    expect(selectProjectById(list, 'datagen')?.id).toBe('datagen');
  });
  it('returns undefined when not found', () => {
    expect(selectProjectById([make('a')], 'missing')).toBeUndefined();
  });
  it('returns undefined for empty id', () => {
    expect(selectProjectById([make('a')], undefined)).toBeUndefined();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run lib/selectProject.test.ts`
Expected: FAIL — "Cannot find module './selectProject'".

- [ ] **Step 3: Write minimal implementation**

```ts
import type { Project } from '../types';

export function selectProjectById(
  projects: Project[],
  id: string | undefined
): Project | undefined {
  if (!id) return undefined;
  return projects.find((p) => p.id === id);
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run lib/selectProject.test.ts`
Expected: PASS (3 passed).

- [ ] **Step 5: Commit**

```bash
git add lib/selectProject.ts lib/selectProject.test.ts
git commit -m "feat: add selectProjectById selector"
```

---

### Task 2: Make `getSanityProjects` resilient (CDN + fallback + dev warning)

**Files:**
- Modify: `lib/sanity.ts:5-10` (client config) and `lib/sanity.ts:101-133` (fetch/return)
- Test: `lib/sanityFallback.test.ts`
- Create: `lib/sanityFallback.ts`

Rationale: keep the network call in `lib/sanity.ts`, but extract the pure "decide what to return" logic into `sanityFallback.ts` so it is testable without network.

- [ ] **Step 1: Write the failing test**

```ts
import { describe, it, expect } from 'vitest';
import { resolveProjects } from './sanityFallback';
import type { Project } from '../types';

const fallback = [{ id: 'local' }] as unknown as Project[];

describe('resolveProjects', () => {
  it('returns fetched data when non-empty', () => {
    const fetched = [{ id: 'remote' }] as unknown as Project[];
    expect(resolveProjects(fetched, fallback)[0].id).toBe('remote');
  });
  it('falls back when fetched is empty', () => {
    expect(resolveProjects([], fallback)[0].id).toBe('local');
  });
  it('falls back when fetched is null', () => {
    expect(resolveProjects(null, fallback)[0].id).toBe('local');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run lib/sanityFallback.test.ts`
Expected: FAIL — module not found.

- [ ] **Step 3: Create `lib/sanityFallback.ts`**

```ts
import type { Project } from '../types';

export function resolveProjects(
  fetched: Project[] | null | undefined,
  fallback: Project[]
): Project[] {
  if (!fetched || fetched.length === 0) {
    if (import.meta.env?.DEV) {
      console.warn('[sanity] No projects returned — using local fallback. Check CORS origins and that projects are published.');
    }
    return fallback;
  }
  return fetched;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run lib/sanityFallback.test.ts`
Expected: PASS (3 passed).

- [ ] **Step 5: Wire fallback + CDN into `lib/sanity.ts`**

Change client config (line ~9) `useCdn: false` → `useCdn: true`.

At the top of `lib/sanity.ts` add:

```ts
import { PROJECTS } from '../constants';
import { resolveProjects } from './sanityFallback';
```

Replace the `catch` block return (`return [];`) and the post-map return so the function ends with:

```ts
    const mapped = data.map((item: any) => ({ /* ...existing mapping unchanged... */ }));
    return resolveProjects(mapped, PROJECTS);
  } catch (error) {
    console.error('Error fetching projects from Sanity:', error);
    return resolveProjects(null, PROJECTS);
  }
}
```

(Keep the existing `.map(...)` body exactly as-is; only the final `return` statements change.)

- [ ] **Step 6: Verify build + tests**

Run: `npm run build && npm test`
Expected: build succeeds; all tests pass.

- [ ] **Step 7: Commit**

```bash
git add lib/sanity.ts lib/sanityFallback.ts lib/sanityFallback.test.ts
git commit -m "feat: resilient sanity fetch with local fallback and cdn reads"
```

---

### Task 3: Create `ProjectsProvider` context

**Files:**
- Create: `lib/ProjectsContext.tsx`

- [ ] **Step 1: Implement the provider and hooks**

```tsx
import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import type { Project } from '../types';
import { getSanityProjects } from './sanity';
import { selectProjectById } from './selectProject';

interface ProjectsContextValue {
  projects: Project[];
  loading: boolean;
  error: Error | null;
}

const ProjectsContext = createContext<ProjectsContextValue | undefined>(undefined);

export const ProjectsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let active = true;
    getSanityProjects()
      .then((data) => { if (active) setProjects(data); })
      .catch((e) => { if (active) setError(e as Error); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return (
    <ProjectsContext.Provider value={{ projects, loading, error }}>
      {children}
    </ProjectsContext.Provider>
  );
};

export const useProjects = (): ProjectsContextValue => {
  const ctx = useContext(ProjectsContext);
  if (!ctx) throw new Error('useProjects must be used within ProjectsProvider');
  return ctx;
};

export const useProject = (id: string | undefined) => {
  const { projects, loading, error } = useProjects();
  return { project: selectProjectById(projects, id), loading, error };
};
```

- [ ] **Step 2: Verify build**

Run: `npm run build`
Expected: build succeeds.

- [ ] **Step 3: Commit**

```bash
git add lib/ProjectsContext.tsx
git commit -m "feat: add ProjectsProvider context with useProjects/useProject"
```

---

### Task 4: Mount provider at app root

**Files:**
- Modify: `App.tsx`

- [ ] **Step 1: Wrap the app in `ProjectsProvider`**

Add import at top of `App.tsx`:

```tsx
import { ProjectsProvider } from './lib/ProjectsContext';
```

Change the `App` component's return so `ProjectsProvider` wraps `Router`:

```tsx
const App: React.FC = () => {
  return (
    <ProjectsProvider>
      <Router>
        <Layout>
          <AnimatedRoutes />
        </Layout>
      </Router>
    </ProjectsProvider>
  );
};
```

- [ ] **Step 2: Verify build**

Run: `npm run build`
Expected: build succeeds.

- [ ] **Step 3: Commit**

```bash
git add App.tsx
git commit -m "feat: mount ProjectsProvider at app root (preload on first load)"
```

---

### Task 5: Refactor `Projects.tsx` to consume the context

**Files:**
- Modify: `pages/Projects.tsx:4` (import), `pages/Projects.tsx:128-138` (state + effect)

- [ ] **Step 1: Replace fetch with context**

Remove the import `import { getSanityProjects } from '../lib/sanity';` and add:

```tsx
import { useProjects } from '../lib/ProjectsContext';
```

Replace the `projects`/`loading` `useState` + `useEffect(getSanityProjects...)` block (lines ~129-138) with:

```tsx
  const { projects, loading } = useProjects();
  const [activeFilter, setActiveFilter] = useState<ProjectCategory | 'All'>('All');
```

(Delete the now-unused `useEffect` and the `setProjects`/`setLoading` calls. Keep `loading` usage as-is.)

- [ ] **Step 2: Verify build + manual check**

Run: `npm run build`
Expected: build succeeds (no unused-var TS error).
Manual: `npm run dev`, open `/projects` — DataGen card renders; Network tab shows the Sanity query fired **once** total for the session.

- [ ] **Step 3: Commit**

```bash
git add pages/Projects.tsx
git commit -m "refactor: Projects page reads from ProjectsProvider"
```

---

### Task 6: Refactor `ProjectDetails.tsx` to consume the context

**Files:**
- Modify: `pages/ProjectDetails.tsx:11` (import), `pages/ProjectDetails.tsx:1420-1448` (state + effect)

- [ ] **Step 1: Replace fetch with `useProject`**

Remove `import { getSanityProjects } from '../lib/sanity';` and add:

```tsx
import { useProjects } from '../lib/ProjectsContext';
import { selectProjectById } from '../lib/selectProject';
```

Replace the local `project`/`loading`/`showSkeleton` state and the `useEffect` that calls `getSanityProjects` with:

```tsx
  const { projects, loading } = useProjects();
  const project = selectProjectById(projects, id) ?? null;
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
```

Keep the existing loading/skeleton guards but base them on context `loading`:

```tsx
  if (loading) {
    return <ProjectDetailsSkeleton />;
  }
  if (!project) {
    // existing "Project not found" block unchanged
  }
```

- [ ] **Step 2: Verify build + manual check**

Run: `npm run build`
Expected: build succeeds.
Manual: `npm run dev`, navigate `/projects` → click DataGen → detail renders **instantly** (cache hit, no second fetch, no double skeleton flash).

- [ ] **Step 3: Commit**

```bash
git add pages/ProjectDetails.tsx
git commit -m "refactor: ProjectDetails reads cached project from context"
```

---

### Task 7: Document CORS + publish steps in Studio README

**Files:**
- Modify: `../projects-portfolio/portfolio/README.md`

- [ ] **Step 1: Append a setup section**

```markdown
## Connecting this Studio to the portfolio website

1. **Publish your projects.** Only *published* documents appear on the website.
   Drafts (orange dot in the Studio) are invisible to the public API.
2. **Allow the website origin (CORS).** In https://manage.sanity.io →
   project `1g52rupw` → API → CORS Origins, add:
   - `http://localhost:5173` (local dev)
   - your deployed site URL (e.g. `https://yourdomain.com`)
   Leave "Allow credentials" unchecked (the site only reads public data).
3. The website reads `dataset = myprojects`. Keep that in sync with `.env.local`.
```

- [ ] **Step 2: Commit (in the Studio repo)**

```bash
cd ../projects-portfolio/portfolio
git add README.md
git commit -m "docs: document CORS + publish steps for website integration"
```

---

## Self-Review

- **Spec coverage (WS1):** shared provider (T3/T4), preload-on-load (T4), useCdn (T2), fallback to constants (T2), dev warning (T2), no double-fetch (T5/T6), CORS + publish docs (T7). ✓
- **Placeholders:** none — all steps contain real code/commands.
- **Type consistency:** `selectProjectById(projects, id)` signature identical across T1/T6; `useProjects()` returns `{ projects, loading, error }` used consistently.
- **Manual user actions still required (cannot be coded):** adding CORS origins and publishing drafts — documented in T7.
