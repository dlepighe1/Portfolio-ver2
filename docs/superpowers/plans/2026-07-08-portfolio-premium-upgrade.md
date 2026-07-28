# Portfolio Premium Upgrade Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the portfolio feel like a premium production site: cheap-to-render glass system, per-type case-study identity with in-page navigation, a real Web3Forms-powered contact form, and clean URLs for Vercel/Netlify.

**Architecture:** Phase 1 rebuilds the glass CSS into a token system (lower blur, no nested backdrop-filters, GPU-only hover) and removes runtime hot spots (Spline eager-load, 100vh, font nondeterminism). Phase 2 layers a project-type accent theme + scrollspy TOC + prev/next navigation onto the existing four layouts via small shared components. Phase 3 wires Contact to Web3Forms with env vars and fixes all dead links. Phase 4 verifies (tests, build, browser pass).

**Tech Stack:** Vite + React 19 + Tailwind 3.4 + Framer Motion 12, Vitest, Web3Forms REST API.

**Decisions (user-confirmed):** Web3Forms for email; deploy target Vercel/Netlify → switch HashRouter → BrowserRouter; full 4-phase scope.

---

## Phase 1 — Glass system + performance

### Task 1: Glass token system (index.css)

**Files:**
- Modify: `index.css` (glass section, lines ~184–327)

- [ ] **Step 1:** Replace the `.glass-panel` / `.glass-pill` / `.glass-card` block with a token-driven system:

```css
/* ── Liquid Glass tokens ─────────────────────────────────────── */
:root {
  --glass-blur-lg: 20px;  /* panels */
  --glass-blur-md: 16px;  /* pills / navbar */
  --glass-blur-sm: 12px;  /* interactive cards */
  --glass-saturate: 160%;
}
@media (max-width: 767px) {
  :root { --glass-blur-lg: 12px; --glass-blur-md: 10px; --glass-blur-sm: 8px; }
}
```

Each `.glass-*` recipe keeps its current gradients/borders/shadows but swaps blur values for `var(--glass-blur-*)` and caps `saturate()` at `var(--glass-saturate)`. Drop `brightness()` (it forces an extra color pass; compensate with slightly lighter tint stops).

- [ ] **Step 2:** Add a flat child surface (NO backdrop-filter — used inside glass parents):

```css
.glass-inset {
  background: hsl(var(--background-100) / 0.35);
  border: 1px solid hsl(var(--text-50) / 0.10);
  transition: background 0.25s ease, border-color 0.25s ease;
}
:root:not(.dark) .glass-inset {
  background: rgba(255, 255, 255, 0.55);
  border: 1px solid rgba(15, 23, 42, 0.08);
}
```

- [ ] **Step 3:** Add `@supports not (backdrop-filter: blur(1px))` fallback raising glass background opacity to ~0.85 so text stays readable without blur.

- [ ] **Step 4:** Rework `.glass-card` hover to GPU-only:

```css
.glass-card {
  position: relative;
  transition: transform 0.35s cubic-bezier(0.25, 0.8, 0.25, 1), border-color 0.35s ease;
}
.glass-card::after {          /* pre-composited hover glow, animated via opacity */
  content: ''; position: absolute; inset: 0; border-radius: inherit;
  pointer-events: none; opacity: 0;
  box-shadow: 0 20px 40px -8px rgba(0,0,0,0.25), inset 0 0 15px 0 hsl(var(--primary-500) / 0.15), 0 0 0 1px hsl(var(--primary-500) / 0.2);
  transition: opacity 0.35s ease;
}
.glass-card:hover { transform: translateY(-4px) translateZ(0); }
.glass-card:hover::after { opacity: 1; }
```

(Delete the old `transition: all` and hover `background`/`box-shadow` swaps in both themes.)

- [ ] **Step 5:** `npm run build` → succeeds. Visual check dev server both themes.
- [ ] **Step 6:** Commit `feat: token-driven glass system with GPU-only hover`.

### Task 2: Grain + de-nest glass children

**Files:**
- Modify: `components/BackgroundLayer.tsx`, `pages/Contact.tsx`, `components/project-layouts/AIMLCaseStudyLayout.tsx` (+ grep other `glass-card` children of `glass-panel`)

- [ ] **Step 1:** Add ONE fixed noise layer in `BackgroundLayer` (cheaper than per-card grain):

```tsx
<div
  className="absolute inset-0 opacity-[0.05] mix-blend-overlay"
  style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E")` }}
/>
```

- [ ] **Step 2:** Contact form inputs: replace `glass-card !border-… !bg-…` input classes with `glass-inset rounded-xl …` (keep focus ring classes). Same for the icon tiles / social tiles on the right column.
- [ ] **Step 3:** Grep `glass-card` inside components rendered within `glass-panel` wrappers (e.g. `challengesSolutions` cards in AIMLCaseStudyLayout, any in Software/UIUX/Automation layouts, MetricCounter/ResultMetricCards) → switch those inner surfaces to `glass-inset`.
- [ ] **Step 4:** Build + visual check. Commit `perf: eliminate nested backdrop-filters via glass-inset`.

### Task 3: Layout/typography/runtime fixes

**Files:**
- Modify: `index.css`, `tailwind.config.js`, `components/Layout.tsx`, `pages/Home.tsx`

- [ ] **Step 1:** Font determinism: `font-family: 'Space Grotesk', 'Optima', ui-sans-serif, system-ui, sans-serif;` in `index.css` body + headings and `tailwind.config.js` fontFamily.
- [ ] **Step 2:** `Layout.tsx:84` — `h-screen` → `h-dvh` (Tailwind 3.4 native).
- [ ] **Step 3:** Remove global `img { content-visibility: auto }`; keep `.cv-auto` opt-in.
- [ ] **Step 4:** Fix `Home.tsx:71` "Hire me": `<a href="#contact">` → `<Link to="/contact">` (import already present).
- [ ] **Step 5:** Contrast: form/spec labels `text-slate-400` → `text-slate-500 dark:text-slate-400` (Contact + layouts).
- [ ] **Step 6:** Build + commit `fix: deterministic fonts, dvh viewport, hire-me link, label contrast`.

### Task 4: Lazy Spline hero

**Files:**
- Create: `components/SplineHero.tsx`
- Modify: `index.html` (remove unpkg script tag), `pages/Home.tsx`

- [ ] **Step 1:** Create `SplineHero.tsx`: loads the viewer script on `requestIdleCallback` only when `matchMedia('(min-width: 1024px)')` matches AND `prefers-reduced-motion` is not set; otherwise renders a static poster (reuse the existing gradient-glow aesthetic):

```tsx
import React, { useEffect, useState } from 'react';

const SPLINE_SRC = 'https://unpkg.com/@splinetool/viewer@1.12.97/build/spline-viewer.js';
const SCENE_URL = 'https://prod.spline.design/SdkUBXEW2mbQJYn1/scene.splinecode';
let scriptPromise: Promise<void> | null = null;

const loadSplineScript = () => {
  if (!scriptPromise) {
    scriptPromise = new Promise<void>((resolve, reject) => {
      const s = document.createElement('script');
      s.type = 'module'; s.src = SPLINE_SRC;
      s.onload = () => resolve(); s.onerror = () => reject(new Error('spline load failed'));
      document.head.appendChild(s);
    });
  }
  return scriptPromise;
};

const SplineHero: React.FC = () => {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const wantsMotion = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isDesktop = window.matchMedia('(min-width: 1024px)').matches;
    if (!wantsMotion || !isDesktop) return;
    const idle = (window as any).requestIdleCallback ?? ((cb: () => void) => setTimeout(cb, 200));
    idle(() => { loadSplineScript().then(() => setReady(true)).catch(() => {}); });
  }, []);

  if (!ready) {
    return (
      <div aria-hidden="true" className="relative w-full h-full flex items-center justify-center">
        <div className="w-72 h-72 md:w-96 md:h-96 rounded-full bg-gradient-to-tr from-blue-600/30 via-blue-400/20 to-transparent blur-2xl animate-pulse" />
      </div>
    );
  }
  return (
    <spline-viewer
      loading-anim-type="none"
      url={SCENE_URL}
      style={{ width: '115%', height: '115%', pointerEvents: 'auto', display: 'block', position: 'relative', left: '-7.5%', top: '-7.5%', zIndex: 1, background: 'transparent' }}
    />
  );
};
export default SplineHero;
```

- [ ] **Step 2:** Home.tsx: replace inline `<spline-viewer>` with `<SplineHero />`; delete the `<script … spline-viewer.js>` tag from `index.html`.
- [ ] **Step 3:** Build; verify Home renders poster instantly, 3D appears after idle on desktop.
- [ ] **Step 4:** Commit `perf: lazy-load Spline hero with poster fallback`.

### Task 5: BrowserRouter + SPA rewrites

**Files:**
- Modify: `App.tsx`
- Create: `vercel.json`, `public/_redirects`

- [ ] **Step 1:** `App.tsx`: `HashRouter as Router` → `BrowserRouter as Router`.
- [ ] **Step 2:** `vercel.json`: `{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }`. `public/_redirects`: `/*    /index.html   200`.
- [ ] **Step 3:** `npm run build && npx vite preview` → deep-link `/projects` works.
- [ ] **Step 4:** Commit `feat: clean URLs via BrowserRouter + SPA rewrites`.

---

## Phase 2 — Dynamic, adaptive project details

### Task 6: Per-type accent theme + Section primitive

**Files:**
- Create: `lib/projectTheme.ts`, `lib/projectTheme.test.ts`, `components/project-layouts/Section.tsx`
- Modify: `pages/ProjectDetails.tsx`, all four layouts + `layoutHelpers.tsx` (MetricGrid)

- [ ] **Step 1 (failing test):** `lib/projectTheme.test.ts`:

```ts
import { describe, it, expect } from 'vitest';
import { getProjectTheme } from './projectTheme';

describe('getProjectTheme', () => {
  it('maps each project type to a distinct accent', () => {
    expect(getProjectTheme('ai_ml_case_study').accent).toBe('139 92 246');
    expect(getProjectTheme('software_app').accent).toBe('59 130 246');
    expect(getProjectTheme('ui_ux_design').accent).toBe('236 72 153');
    expect(getProjectTheme('automation_system').accent).toBe('245 158 11');
  });
  it('falls back to software accent for unknown types', () => {
    expect(getProjectTheme(undefined as any).accent).toBe('59 130 246');
  });
});
```

- [ ] **Step 2:** Run `npx vitest run lib/projectTheme.test.ts` → FAIL (module missing).
- [ ] **Step 3:** Implement `lib/projectTheme.ts`:

```ts
import type { Project } from '../types';

export interface ProjectTheme {
  label: string;
  accent: string;        // rgb triplet for `rgb(var(--accent) / a)`
  accentSoft: string;    // tailwind-ish classes for badges
  icon: 'brain' | 'code' | 'palette' | 'zap';
}

const THEMES: Record<Project['projectType'], ProjectTheme> = {
  ai_ml_case_study:  { label: 'AI / ML Case Study',  accent: '139 92 246',  accentSoft: 'bg-violet-500/10 text-violet-500 border-violet-500/30', icon: 'brain' },
  software_app:      { label: 'Software / App',      accent: '59 130 246',  accentSoft: 'bg-blue-500/10 text-blue-500 border-blue-500/30',       icon: 'code' },
  ui_ux_design:      { label: 'UI/UX Design',        accent: '236 72 153',  accentSoft: 'bg-pink-500/10 text-pink-500 border-pink-500/30',       icon: 'palette' },
  automation_system: { label: 'Automation System',   accent: '245 158 11',  accentSoft: 'bg-amber-500/10 text-amber-500 border-amber-500/30',    icon: 'zap' },
};

export const getProjectTheme = (type: Project['projectType']): ProjectTheme =>
  THEMES[type] ?? THEMES.software_app;
```

- [ ] **Step 4:** Test passes. Commit `feat: project-type accent themes`.
- [ ] **Step 5:** `components/project-layouts/Section.tsx` — the shared case-study section shell (registers itself for the TOC via `data-toc`):

```tsx
import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { FadeInSection } from './layoutHelpers';

interface SectionProps {
  id: string;            // kebab-case anchor, e.g. "results"
  title: string;
  icon?: LucideIcon;
  iconClassName?: string;
  subtitle?: string;
  bare?: boolean;        // true → no glass-panel wrapper (for grids of panels)
  children: React.ReactNode;
}

export const Section: React.FC<SectionProps> = ({ id, title, icon: Icon, iconClassName = 'text-[rgb(var(--pd-accent))]', subtitle, bare, children }) => (
  <FadeInSection>
    <section id={id} data-toc={title} className="scroll-mt-28">
      {bare ? children : (
        <div className="glass-panel p-6 md:p-8 rounded-3xl space-y-6">
          <div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2 m-0 leading-none">
              {Icon && <Icon size={20} className={iconClassName} />}
              {title}
            </h3>
            {subtitle && <p className="text-slate-500 dark:text-slate-400 text-xs mt-1">{subtitle}</p>}
          </div>
          {children}
        </div>
      )}
    </section>
  </FadeInSection>
);
```

- [ ] **Step 6:** `ProjectDetails.tsx`: wrap the page content in a div that sets the accent variable and shows the type badge in/near the hero:

```tsx
const theme = getProjectTheme(project.projectType);
// wrapper div: style={{ ['--pd-accent' as any]: theme.accent }}
```

- [ ] **Step 7:** Refactor the four layouts: every hand-rolled `glass-panel + h3` section header becomes a `<Section id="…" title="…" icon={…}>`. Grid-of-cards sections (Problem/Goal/Outcome, Learnings) use `bare` and keep internal panels. `MetricGrid` in `layoutHelpers.tsx` gains an `id` prop and uses `Section` internally. Do NOT change section content markup — headers/wrappers only.
- [ ] **Step 8:** Build + visual check on one project of each type (fallback data covers all four). Commit `refactor: shared Section primitive + themed detail pages`.

### Task 7: Scrollspy TOC + reading progress

**Files:**
- Create: `components/project-layouts/CaseStudyNav.tsx`
- Modify: `pages/ProjectDetails.tsx`

- [ ] **Step 1:** `CaseStudyNav.tsx`: after mount (and when `project.id` changes), query `scrollContainerRef.current?.querySelectorAll('[data-toc]')` to build `{id, label}[]`; highlight active via IntersectionObserver (`root` = scroll container, `rootMargin: '-20% 0px -70% 0px'`); render as a `hidden xl:block` sticky rail (`position: sticky; top: 8rem`) of small links; clicking scrolls via `el.scrollIntoView({ behavior: 'smooth', block: 'start' })`. Reading progress: `useScroll({ container: scrollContainerRef })` from framer-motion → fixed top `motion.div` with `scaleX: scrollYProgress`, accent-colored.
- [ ] **Step 2:** In `ProjectDetails.tsx`, render layout in a 2-col grid at `xl:` (content + 200px rail): `<div className="xl:grid xl:grid-cols-[1fr_200px] xl:gap-8">`.
- [ ] **Step 3:** Verify: sections listed match visible sections, active state tracks scroll, respects reduced motion (fall back to `behavior:'auto'`).
- [ ] **Step 4:** Commit `feat: case-study scrollspy TOC + reading progress bar`.

### Task 8: Prev/Next + related projects

**Files:**
- Create: `lib/relatedProjects.ts`, `lib/relatedProjects.test.ts`, `components/project-layouts/ProjectFooterNav.tsx`
- Modify: `pages/ProjectDetails.tsx`

- [ ] **Step 1 (failing test):** `lib/relatedProjects.test.ts`:

```ts
import { describe, it, expect } from 'vitest';
import { getAdjacentProjects, getRelatedProjects } from './relatedProjects';

const p = (id: string, category: string, tags: string[]) =>
  ({ id, category, tags, title: id } as any);

const all = [p('a','Software',['react','ts']), p('b','Software',['react']), p('c','Data Science',['python']), p('d','Software',['go'])];

describe('getAdjacentProjects', () => {
  it('wraps around at the ends', () => {
    expect(getAdjacentProjects(all, 'a')).toEqual({ prev: all[3], next: all[1] });
    expect(getAdjacentProjects(all, 'd')).toEqual({ prev: all[2], next: all[0] });
  });
  it('returns nulls when project not found', () => {
    expect(getAdjacentProjects(all, 'zzz')).toEqual({ prev: null, next: null });
  });
});

describe('getRelatedProjects', () => {
  it('ranks shared tags above shared category and excludes self', () => {
    const rel = getRelatedProjects(all, 'a', 2);
    expect(rel.map(r => r.id)).toEqual(['b', 'd']); // b: tag+category, d: category only
  });
  it('returns empty for singleton lists', () => {
    expect(getRelatedProjects([all[0]], 'a', 3)).toEqual([]);
  });
});
```

- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement:

```ts
import type { Project } from '../types';

export const getAdjacentProjects = (projects: Project[], id: string) => {
  const i = projects.findIndex((p) => p.id === id);
  if (i === -1 || projects.length < 2) return { prev: null, next: null };
  return {
    prev: projects[(i - 1 + projects.length) % projects.length],
    next: projects[(i + 1) % projects.length],
  };
};

export const getRelatedProjects = (projects: Project[], id: string, limit = 3): Project[] => {
  const current = projects.find((p) => p.id === id);
  if (!current) return [];
  return projects
    .filter((p) => p.id !== id)
    .map((p, order) => {
      const shared = p.tags.filter((t) => current.tags.includes(t)).length;
      return { p, order, score: shared * 2 + (p.category === current.category ? 1 : 0) };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, limit)
    .map((x) => x.p);
};
```

- [ ] **Step 4:** Tests pass. Commit `feat: adjacent/related project selectors`.
- [ ] **Step 5:** `ProjectFooterNav.tsx`: bottom of detail page — Prev/Next glass cards (title + category, arrow icons, accent hover) + optional "More like this" row of up to 3 related mini-cards (image, title, tags) linking to `/projects/:id`. Render from `useProjects()` + the selectors. Scroll container already resets on route change (`Layout.tsx:76`).
- [ ] **Step 6:** Visual check navigating between projects. Commit `feat: prev/next + related projects footer`.

---

## Phase 3 — Real contact form + trust links

### Task 9: Web3Forms submission lib (TDD)

**Files:**
- Create: `lib/contact.ts`, `lib/contact.test.ts`
- Modify: `.env.example`

- [ ] **Step 1 (failing test):** `lib/contact.test.ts`:

```ts
import { describe, it, expect, vi } from 'vitest';
import { submitContactForm } from './contact';

const payload = { name: 'A', email: 'a@b.co', subject: 'Hi', message: 'Yo', botcheck: '' };

describe('submitContactForm', () => {
  it('returns not-configured without an access key', async () => {
    const res = await submitContactForm(payload, '', vi.fn());
    expect(res).toEqual({ ok: false, error: 'not-configured' });
  });
  it('silently succeeds on honeypot hits without calling fetch', async () => {
    const f = vi.fn();
    const res = await submitContactForm({ ...payload, botcheck: 'gotcha' }, 'key', f);
    expect(res.ok).toBe(true);
    expect(f).not.toHaveBeenCalled();
  });
  it('posts to web3forms and reports success', async () => {
    const f = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ success: true }) });
    const res = await submitContactForm(payload, 'key', f as any);
    expect(res.ok).toBe(true);
    const [url, init] = f.mock.calls[0];
    expect(url).toBe('https://api.web3forms.com/submit');
    expect(JSON.parse(init.body).access_key).toBe('key');
  });
  it('reports failure on API rejection or network error', async () => {
    const rejected = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ success: false }) });
    expect((await submitContactForm(payload, 'key', rejected as any)).ok).toBe(false);
    const thrown = vi.fn().mockRejectedValue(new Error('net'));
    expect((await submitContactForm(payload, 'key', thrown as any)).ok).toBe(false);
  });
});
```

- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement `lib/contact.ts`:

```ts
export interface ContactPayload {
  name: string; email: string; subject: string; message: string;
  botcheck?: string;   // honeypot — humans never fill this
}
export interface ContactResult { ok: boolean; error?: 'not-configured' | 'failed'; }

export const submitContactForm = async (
  payload: ContactPayload,
  accessKey: string = import.meta.env.VITE_WEB3FORMS_KEY ?? '',
  fetchFn: typeof fetch = fetch,
): Promise<ContactResult> => {
  if (payload.botcheck) return { ok: true };            // pretend success to bots
  if (!accessKey) return { ok: false, error: 'not-configured' };
  try {
    const res = await fetchFn('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ access_key: accessKey, ...payload, from_name: 'Portfolio Contact' }),
    });
    const data = await res.json();
    return data.success ? { ok: true } : { ok: false, error: 'failed' };
  } catch {
    return { ok: false, error: 'failed' };
  }
};
```

- [ ] **Step 4:** Tests pass. **Step 5:** `.env.example` additions:

```bash
# Contact form (Web3Forms — https://web3forms.com, free key tied to your inbox)
VITE_WEB3FORMS_KEY=
# Public contact email shown on the Contact page / mailto link
VITE_CONTACT_EMAIL=you@example.com
```

- [ ] **Step 6:** Commit `feat: web3forms contact submission lib`.

### Task 10: Wire Contact page

**Files:**
- Modify: `pages/Contact.tsx`

- [ ] **Step 1:** Replace fake submit with `submitContactForm`; add `'error'` to the status union; on error show an inline alert card (`role="alert"`) with the message "Something went wrong — email me directly at {email}" + a Retry button that resubmits. When `error === 'not-configured'`, fall back to opening `mailto:` with the form contents prefilled.
- [ ] **Step 2:** Add hidden honeypot input (`name="botcheck"`, `tabIndex={-1}`, `autoComplete="off"`, visually hidden via `absolute -left-[9999px]`), `aria-live="polite"` wrapper around status feedback, `autoComplete="name|email"` on fields.
- [ ] **Step 3:** Display email from `import.meta.env.VITE_CONTACT_EMAIL` (fallback `'Email available on request'` when unset) in the info card + mailto.
- [ ] **Step 4:** Manual test: with no key → mailto fallback; with a test key → real submission (user does final live test post-deploy).
- [ ] **Step 5:** Commit `feat: working contact form with honeypot + error recovery`.

### Task 11: Real profile links everywhere

**Files:**
- Modify: `constants.ts`, `components/Navbar.tsx`, `components/Layout.tsx`, `pages/Contact.tsx`

- [ ] **Step 1:** Add to `constants.ts`:

```ts
export const PROFILE_LINKS = {
  github: 'https://github.com/dlepighe1',
  linkedin: (import.meta.env.VITE_LINKEDIN_URL as string) || 'https://www.linkedin.com/in/david-lepighe',
  resume: (import.meta.env.VITE_RESUME_URL as string) || '',
};
```

(Also add `VITE_LINKEDIN_URL=` / `VITE_RESUME_URL=` to `.env.example`.)

- [ ] **Step 2:** Navbar "Download CV": use `PROFILE_LINKS.resume`; when empty, hide the button entirely (a hidden button beats a dead one).
- [ ] **Step 3:** Footer + Contact socials use `PROFILE_LINKS`; drop the Twitter/Instagram icons unless a URL exists.
- [ ] **Step 4:** Build + click-through check. Commit `fix: real profile links, no dead hrefs`.

---

## Phase 4 — Verification

### Task 12: Full verification pass

- [ ] **Step 1:** `npx vitest run` → all suites pass (19 existing + new projectTheme/relatedProjects/contact suites).
- [ ] **Step 2:** `npm run build` → clean; note bundle sizes vs. baseline.
- [ ] **Step 3:** `npx vite preview` — browser pass: Home / Projects / one detail page per type / Contact, both themes, at 375 / 768 / 1440 widths. Checklist: no horizontal scroll, glass legible in light mode, TOC tracks scroll, prev/next navigates + scrolls to top, form error/success states render, deep-link `/projects/<id>` works.
- [ ] **Step 4:** Reduced-motion spot check (DevTools emulation): no Spline load, no smooth-scroll, sections still visible.
- [ ] **Step 5:** Final commit; leave WIP metric-component changes intact (they're part of the working tree and tested).
