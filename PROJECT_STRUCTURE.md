# Project Structure

Two repos work together: the **Portfolio-ver2** React site (this repo) and the **projects-portfolio/portfolio** Sanity Studio (content management). Both are described below.

---

## Data Flow

1. **Author** creates/edits a Project document in Sanity Studio and clicks _Publish_.
2. **Sanity CDN** makes the document available via the GROQ API (`useCdn: true`).
3. **`getSanityProjects`** (`lib/sanity.ts`) fires a single GROQ query on first mount, maps raw Sanity image references to sized CDN URLs via `urlFor(source, width)`, and passes results through `resolveProjects` — which falls back to the local `PROJECTS` constant if Sanity returns nothing (CORS not configured, nothing published, etc.).
4. **`ProjectsProvider`** (`lib/ProjectsContext.tsx`) calls `getSanityProjects` once in a `useEffect`, stores results in React context, and exposes them to the whole app — so every page shares the same fetch.
5. **Pages** consume data via `useProjects()` (all projects list) or `useProject(id)` (single project, resolved by `selectProjectById`).

---

## Portfolio-ver2 (React 19 + Vite)

```
Portfolio-ver2/
├── index.html                     Entry HTML; mounts React root and imports global CSS
├── index.tsx                      React entry point; creates root and renders <App>
├── App.tsx                        Root component: ProjectsProvider > Router > Layout > AnimatedRoutes; lazy-loads all pages
├── types.ts                       TypeScript interfaces: Project, Metric, ProjectCategory, Skill, Credential, ExperienceItem, etc.
├── constants.ts                   Static fallback data: PROJECTS array, SKILLS, HERO_ROLES, experience, credentials
├── vite.config.ts                 Vite config: React plugin, @/ path alias, dev server on port 3000
├── tsconfig.json                  TypeScript compiler options
├── vitest.config.ts               Vitest test runner config (node env, *.test.ts include pattern)
├── package.json                   Project metadata, scripts (dev/build/preview/test), dependencies
├── .env.example                   Tracked example env file; documents VITE_SANITY_PROJECT_ID and VITE_SANITY_DATASET
├── .env.local                     Local secrets (git-ignored); currently holds VITE_ CMS vars
├── .gitignore                     Ignores node_modules, dist, *.local, .env.*, ux-ui-mastery, agents, .claude
│
├── pages/
│   ├── Home.tsx                   Landing page: animated hero with GSAP/Framer, role typewriter, CTA
│   ├── About.tsx                  About page: story, tech stack, credentials, experience sections
│   ├── Projects.tsx               Projects listing: featured 3-up grid + filterable all-projects grid
│   ├── ProjectDetails.tsx         Dynamic project detail page: reads :id param, selects layout by projectType
│   └── Contact.tsx                Contact page: form + social links
│
├── components/
│   ├── Layout.tsx                 App shell: scroll container, dark/light theme toggle (View Transitions API), Navbar, footer; exports useScrollContext
│   ├── Navbar.tsx                 Fixed glass-morphism navbar: desktop links, mobile hamburger overlay, theme & CV buttons
│   ├── MetricCounter.tsx          Animated count-up card for Metric objects; uses framer-motion animate + useInView
│   ├── BackgroundLayer.tsx        Animated wave/gradient background layer (dark/light aware)
│   ├── AnimatedWaves.tsx          SVG wave animation component used by BackgroundLayer
│   ├── FadeInSection.tsx          Scroll-triggered fade-in wrapper (re-exported; canonical version is in layoutHelpers)
│   ├── Preloader.tsx              Initial loading screen shown before app hydrates
│   └── RippleIcon.tsx             Pulsing ripple icon used in CTA/hero sections
│
├── components/project-layouts/
│   ├── ProjectHero.tsx            Full-bleed hero image with parallax zoom on scroll; uses hotspotToObjectPosition
│   ├── AIMLCaseStudyLayout.tsx    Layout for ai_ml_case_study projects: problem/goal/outcome, dataset specs, pipeline, results metrics, confusion matrix, training curve, gallery, challenges, insights, learnings
│   ├── SoftwareAppLayout.tsx      Layout for software_app projects: key features, user flow, architecture diagram carousel, tech stack, engineering challenges, performance optimizations, visual showcase, impact metrics, learnings
│   ├── UIUXDesignLayout.tsx       Layout for ui_ux_design projects: design brief, moodboard, design process track, design system (colors/typography/buttons/icons), selected screens, UX decisions, before/after iterations, learnings
│   ├── AutomationSystemLayout.tsx Layout for automation_system projects: key benefits, highlight/impact metrics, architecture flow, workflow steps, tech stack, challenges/solutions, learnings
│   ├── ProjectDetailsSkeleton.tsx Skeleton placeholder shown while project data is loading
│   └── layoutHelpers.tsx          Shared helpers: FadeInSection animation wrapper, getTechIcon (maps tech names to react-icons/lucide), getTechColorClass
│
├── lib/
│   ├── sanity.ts                  Sanity client setup; urlFor(source, width?) for sized CDN image URLs; getSanityProjects GROQ query + data mapping
│   ├── imageSizes.ts              sizedImageParams(width) utility: returns {w, auto:'format', fit:'max'} for urlFor
│   ├── imageSizes.test.ts         Unit test for sizedImageParams
│   ├── ProjectsContext.tsx        React context: ProjectsProvider (fetches once), useProjects(), useProject(id)
│   ├── selectProject.ts           selectProjectById(projects, id): resolves by id then slug for URL flexibility
│   ├── selectProject.test.ts      Unit tests for selectProjectById
│   ├── sanityFallback.ts          resolveProjects(fetched, fallback): returns fallback when Sanity fetch is empty/null
│   ├── sanityFallback.test.ts     Unit tests for resolveProjects
│   ├── hotspot.ts                 hotspotToObjectPosition(h): converts Sanity image hotspot {x,y} to CSS object-position string
│   ├── hotspot.test.ts            Unit tests for hotspotToObjectPosition
│   ├── formatMetric.ts            formatMetricDisplay(m) and isNumericMetric(m) helpers for Metric display
│   └── formatMetric.test.ts       Unit tests for formatMetric helpers
│
├── hooks/                         (reserved for custom hooks; empty at this stage)
│
├── src/
│   └── generated/                 Empty placeholder directory; no contents
│
├── scripts/                       Empty placeholder directory; no scripts present
│
└── docs/
    └── superpowers/
        ├── plans/                 Implementation plans for each workstream
        └── cleanup-report.md      Dead-code and security audit report (WS4)
```

---

## projects-portfolio/portfolio (Sanity Studio v3)

```
projects-portfolio/portfolio/
├── sanity.config.ts     Studio configuration: project ID 1g52rupw, dataset myprojects, structureTool plugin, schema registration
├── sanity.cli.ts        Sanity CLI config: project/dataset IDs, autoUpdates enabled
├── package.json         Studio dependencies and npm scripts (dev/build/start/deploy)
├── tsconfig.json        TypeScript config for Studio
├── eslint.config.mjs    ESLint flat config for Studio source
├── README.md            Sanity Studio quick-start instructions
├── SanityExamples.md    Field-by-field examples showing how to populate every project type in the CMS
│
├── schemaTypes/
│   ├── index.ts         Exports schemaTypes array: [projectType, metricType]
│   ├── projectType.ts   Main Project document schema: all fields for all four layout types (ai_ml_case_study, software_app, ui_ux_design, automation_system), conditional field visibility, helper builders
│   └── metricType.ts    Reusable Metric object schema: label (required), value (number, animates count-up), unit (suffix), textValue (fallback for non-numeric)
│
└── static/              Static assets served by the Studio (e.g. favicon)
```

---

## Key Relationships

| Website symbol | Studio counterpart |
|---|---|
| `Project.projectType` | `projectType` field in `projectType.ts` |
| `Metric` interface | `metricType` schema object |
| `urlFor(source, width)` | Sanity image asset reference → CDN URL with auto-format and width |
| `getSanityProjects` GROQ | All published `project` documents |
| `resolveProjects` fallback | `PROJECTS` array in `constants.ts` |
| `useProject(id)` | `selectProjectById` matching by `id` then `slug` |
