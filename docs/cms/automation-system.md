# Authoring Guide — Automation System (`projectType: automation_system`)

How to fill a project in Sanity so it renders the Automation layout. **Every
section hides automatically when its fields are empty.** Accent color: **amber**.

## Shared fields (all project types)

| Sanity field | Type | Where it appears |
|---|---|---|
| `title` | string | Hero title, prev/next cards |
| `slug` | slug | URL: `/projects/<slug>` |
| `description` | text | Project card + overview fallback |
| `longDescription` | text | "Project Description" panel |
| `image` | image (set hotspot!) | Hero banner + cards |
| `tags` | string[] | Hero chips **and the Tech Stack panel** (n8n, Python, Redis, … icons auto-matched) |
| `category` | string | /projects filtering |
| `projectType` | `automation_system` | Selects this layout + amber badge |
| `status` | `completed` / `in-progress` | Card badge |
| `sortOrder` | number | Ordering (low → first) |
| `demoUrl` | url | Renders as the **orange "n8n Automation" button** for this type |
| `githubUrl`, `videoUrl`, `reportUrl`, `articleUrl`, `figmaUrl` | url | Other action buttons |

### Metric object
`{ label, value?, unit?, textValue?, description? }` — `value` gives an animated
number tile; `description` adds a click popover. See the AI/ML guide for details.

## Page sections (in render order)

### 1. Key System Benefits
- `keyBenefits` (string[]) — 2-up green checkmark cards; keep each to one line,
  e.g. `"Saves ~6 hours of manual entry per week"`.

### 2. Key Metrics / Impact / Results
Three optional 4-up metric grids, all `Metric[]`:
- `highlightMetrics` — "Key Metrics" (headline numbers of the automation)
- `impact` — "Impact"
- `result` — "Results"

### 3. Automation Architecture Flow
- `architectureDiagram` (image) — zoomable workflow diagram (an n8n canvas
  screenshot works great here).

### 4. Workflow & Stack
- `workflowSteps` (string[]) — vertical numbered sequence; icons auto-picked
  from keywords ("trigger" → zap, "fetch" → database, "parse" → CPU,
  "notify"/"email" → send icon, …). Write them as the actual run order:
  `"Cron trigger every morning"`, `"Fetch new invoices from Gmail"`,
  `"Parse totals with OCR"`, `"Insert rows into PostgreSQL"`, `"Notify Slack"`.
- Tech Stack panel fills from `tags` automatically.
- If `workflowSteps` is empty the section renders as just "Tech Stack".

### 5. Technical Challenges & Solutions
- `challengesSolutions` (array of `{ challenge, solution }`) — 2-up cards with
  a red rail and a green "Solution:" line.

### 6. Learnings & Roadmap
- `whatILearned` (text)
- `nextImprovements` (string[]) — "Future Roadmap Improvements" bullets

## Minimal viable Automation project
`title`, `slug`, `description`, `image`, `tags` (include `n8n` for the icon),
`category`, `projectType`, `status`, `keyBenefits` (4), `workflowSteps` (5),
`demoUrl`.
