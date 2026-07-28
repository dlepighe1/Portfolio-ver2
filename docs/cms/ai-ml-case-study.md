# Authoring Guide — AI/ML Case Study (`projectType: ai_ml_case_study`)

How to fill a project in Sanity so it renders the AI/ML layout. **Every section
hides automatically when its fields are empty** — fill only what the project has.
Accent color on the page: **violet**.

## Shared fields (all project types)

| Sanity field | Type | Where it appears |
|---|---|---|
| `title` | string | Hero title, browser tab, prev/next cards |
| `slug` | slug | URL: `/projects/<slug>` |
| `description` | text | Project card on /projects + fallback for the Overview panel |
| `longDescription` | text | "Project Description" panel (preserves line breaks) |
| `image` | image (set hotspot!) | Hero banner + project card + related-projects thumbnail |
| `tags` | string[] | Hero chips; also drives "More like this" matching |
| `category` | string | Filtering on /projects + related-projects matching |
| `projectType` | `ai_ml_case_study` | Selects this layout + violet accent badge |
| `status` | `completed` / `in-progress` | Project card badge |
| `sortOrder` | number | Order on /projects and prev/next sequence (low → first) |
| `githubUrl`, `demoUrl`, `videoUrl`, `reportUrl`, `articleUrl`, `figmaUrl` | url | Buttons in the "Actions" card (only set ones render) |

### Metric object (used by several fields below)

| Property | Type | Effect |
|---|---|---|
| `label` | string (required) | Small text under the number |
| `value` | number | Big animated number on top ("Accuracy" style tile) |
| `unit` | string | Appended to the number, e.g. `%`, `ms`, `x` |
| `textValue` | string | Use instead of `value` for non-numeric results ("Top 5%") |
| `description` | text | Adds a **click-to-open popover** with the full explanation |

Rules: `value` → numeric tile in the slider · `textValue`/`description` only →
"Highlights" card · `description` on either → popover on click.

## Page sections (in render order)

### 1. Problem & Goal
- `problem` (text) — red card
- `goal` (text) — blue card
- `outcome` (text) — green card

### 2. Dataset & Model
Two spec panels; each row hides when empty.
- Dataset: `datasetSource`, `datasetSize`, `datasetClasses`, `datasetPreprocessing` (all strings)
- Model: `modelUsed`, `modelApproach`, `modelTraining`, `modelEvaluation` (all strings)

### 3. Pipeline & Data Workflow
- `pipelineSteps` (string[]) — horizontal step track. Icons are auto-picked from
  keywords in each step (e.g. "ingest" → database icon, "train" → CPU icon), so
  short verb-first steps work best: `"Collect raw images"`, `"Preprocess & augment"`, `"Train CNN"`, `"Evaluate on test set"`, `"Deploy dashboard"`.

### 4. Results & Metrics
- `resultsMetrics` (Metric[]) — **numeric** metrics (Accuracy, Precision, Recall…)
  appear first in a slider showing **3 at a time** with left/right arrows; number
  on top, label below; add `description` for a popover.
  Non-numeric metrics from the same list appear as **Highlights** cards below
  (also with popovers when `description` is set).
- **Result Visuals** strip (evaluation artifacts, separate from the demo gallery):
  - `confusionMatrix` (image) — auto-titled "Confusion Matrix"
  - `trainingCurve` (image) — auto-titled "Training Curve"
  - `resultImages` (array of `{ title, image, caption }`) — any other plots/curves

### 5. Live Demo Showcase
- `gallery` (image[]) — **only renders when `demoUrl` is also set**; screenshots
  of the live app (distinct from Result Visuals).

### 6. Challenges & Insights
- `challengesSolutions` (array of `{ challenge, solution }`) — red→green rail cards
- `keyInsights` (string[]) — numbered insight list (panel hides when empty;
  challenges panel widens to full width if insights are missing, and vice versa)

### 7. Impact / Results grids
- `impact` (Metric[]) and `result` (Metric[]) — simple 4-up metric grids

### 8. Learnings & Next Steps
- `whatILearned` (text, line breaks preserved)
- `nextSteps` (string[]) — bullet list

## Minimal viable AI/ML project
`title`, `slug`, `description`, `image`, `tags`, `category`, `projectType`,
`status`, `problem`, `goal`, `resultsMetrics` (2–3 numeric). Everything else is
progressive enhancement.
