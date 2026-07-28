# Authoring Guide — Software / App (`projectType: software_app`)

How to fill a project in Sanity so it renders the Software layout. **Every
section hides automatically when its fields are empty.** Accent color: **blue**.

## Shared fields (all project types)

| Sanity field | Type | Where it appears |
|---|---|---|
| `title` | string | Hero title, prev/next cards |
| `slug` | slug | URL: `/projects/<slug>` |
| `description` | text | Project card + overview fallback |
| `longDescription` | text | Overview fallback (after `overviewText`) |
| `image` | image (set hotspot!) | Hero banner + cards |
| `tags` | string[] | Hero chips **and the Tech Stack panel** (icons/colors auto-matched: React, Python, Docker, AWS, n8n, Figma, …) |
| `category` | string | /projects filtering + related matching |
| `projectType` | `software_app` | Selects this layout + blue badge |
| `status` | `completed` / `in-progress` | Card badge |
| `sortOrder` | number | Ordering (low → first) |
| `githubUrl`, `demoUrl`, `videoUrl`, `reportUrl`, `articleUrl`, `figmaUrl` | url | "Actions" buttons (only set ones render) |

### Metric object
`{ label, value?, unit?, textValue?, description? }` — `value` gives an animated
number tile; `description` adds a click popover. See the AI/ML guide for details.

## Page sections (in render order)

### 0. Product Overview panel
- `overviewText` (text) — preferred; falls back to `longDescription`, then `description`.

### 1. Key Features
- `keyFeatures` (array of `{ title, description }`) — 3-up feature cards.

### 2. User Journey & Flow
- `userFlowSteps` (string[]) — horizontal step track; icons auto-picked from
  keywords ("login" → user icon, "search" → magnifier, "checkout" → award, …).

### 3. Architecture & Stack
- `architectureText` (text) — short paragraph above the diagram
- `architectureDiagram` (image) — zoomable diagram
- Tech Stack panel fills from `tags` automatically.
- If neither architecture field is set, the section renders as just "Tech Stack".

### 4. Challenges & Optimizations
- `engineeringChallenges` (array of `{ issue, impact, solution }`) — red-rail cards
- `performanceOptimizations` (string[]) — green checkmark list

### 5. Visual Showcase
- `visualShowcase` (image[]) — 2-up zoomable app screenshots
  (product marketing shots — different from architecture diagrams).

### 6. Impact / Results grids
- `impact` (Metric[]) and `result` (Metric[]) — 4-up metric grids.

### 7. Learnings & Roadmap
- `whatILearned` (text)
- `nextVersion` (string[]) — "Next Version Roadmap" bullets

## Minimal viable Software project
`title`, `slug`, `description`, `image`, `tags`, `category`, `projectType`,
`status`, `overviewText`, `keyFeatures` (3). Add `githubUrl`/`demoUrl` for the
action buttons.
