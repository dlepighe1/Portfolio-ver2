# Authoring Guide — UI/UX Design (`projectType: ui_ux_design`)

How to fill a project in Sanity so it renders the UI/UX layout. **Every section
hides automatically when its fields are empty.** Accent color: **pink**.

> ⚠️ **Schema note:** the frontend now supports `designSystem.icons` (string
> array). If your Sanity studio's `designSystem` object doesn't have an `icons`
> field yet, add it next to `componentsList` — the frontend already fetches and
> renders it.

## Shared fields (all project types)

| Sanity field | Type | Where it appears |
|---|---|---|
| `title` | string | Hero title, prev/next cards |
| `slug` | slug | URL: `/projects/<slug>` |
| `description` | text | Project card + overview fallback |
| `longDescription` | text | "Project Description" panel |
| `image` | image (set hotspot!) | Hero banner + cards |
| `tags` | string[] | Hero chips + related-projects matching |
| `category` | string | /projects filtering |
| `projectType` | `ui_ux_design` | Selects this layout + pink badge |
| `status` | `completed` / `in-progress` | Card badge |
| `sortOrder` | number | Ordering (low → first) |
| `figmaUrl` | url | Orange "View in Figma" action button |
| `githubUrl`, `demoUrl`, `videoUrl`, `reportUrl`, `articleUrl` | url | Other action buttons |

### Metric object
`{ label, value?, unit?, textValue?, description? }` — `value` gives an animated
number tile; `description` adds a click popover. See the AI/ML guide for details.

## Page sections (in render order)

### 1. Brief & Research
- `designBrief` (text) — "Design Brief" panel
- `targetUsers` (string) — "Target Audience" line inside the brief panel
- `researchInspiration` (image[]) — 2-up zoomable moodboard grid

### 2. Design Process
- `designProcessSteps` (string[]) — horizontal step track; icons auto-picked
  from keywords ("research" → magnifier, "wireframe", "prototype", "test", …).
  Works best with the classic 5: Research → Wireframes → Design System →
  High-Fidelity → Usability Testing.

### 3. Design System & Guidelines
All live inside the `designSystem` object; each card hides when its list is empty:
- `designSystem.colors` (array of `{ name, hex }`) — swatch list (`hex` like `#3B82F6`)
- `designSystem.typography` (string[]) — write as `"Font Name (usage)"`, e.g.
  `"Space Grotesk (Headings)"` — the part in parentheses becomes the subtitle
- `designSystem.componentsList` (string[]) — rendered as accent chips, e.g.
  `"Buttons"`, `"Cards"`, `"Navigation Bar"`, `"Modals"`
- `designSystem.icons` (string[]) — rendered as accent chips, e.g.
  `"Lucide — outline set"`, `"Custom brand glyphs"`

### 4. Selected Screens Showcase
- `selectedScreens` (array of `{ screenName, screenImage }`) — shown **3 per
  view** in a slider with left/right arrows, so add as many screens as you want.
  Every screen opens in the lightbox on click.

### 5. UX Decisions & Iterations
- `uxDecisions` (string[]) — write each as `"Title: explanation"`; the part
  before the first colon becomes the bold heading
- `iterations` (array of `{ title, beforeImage, afterImage, explanation }`) —
  before/after comparison blocks

### 6. Impact / Results grids
- `impact` (Metric[]) and `result` (Metric[]) — 4-up metric grids.

### 7. Learnings & Next Cycles
- `whatILearned` (text)
- `nextSteps` (string[]) — "Next Design Cycles" bullets

## Minimal viable UI/UX project
`title`, `slug`, `description`, `image`, `tags`, `category`, `projectType`,
`status`, `designBrief`, `selectedScreens` (3+), `figmaUrl`.
