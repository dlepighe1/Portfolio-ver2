# Workstream 2 — Sanity Schema Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Keep the 4 detail layouts but make authoring easy: non-essential fields optional (render only when filled), a shared optional field pool usable from any layout, and a reusable numeric `metric` type (value + unit + label, with text fallback) for Impact/Results, plus a `SanityExamples.md` authoring guide.

**Architecture:** Add a `metric` object to the Studio schema and a shared optional pool; remove dead/legacy fields. Mirror the shape in the website's `types.ts` and `lib/sanity.ts` GROQ projection. No new layouts.

**Tech Stack:** Sanity v4 schema (`defineType`/`defineField`), TypeScript types on the website side.

**Working directories:** Studio = `projects-portfolio/portfolio/`; Website = `Portfolio-ver2/`.

---

### Task 1: Add reusable `metric` object type to the Studio

**Files:**
- Create: `projects-portfolio/portfolio/schemaTypes/metricType.ts`
- Modify: `projects-portfolio/portfolio/schemaTypes/index.ts`

- [ ] **Step 1: Create the metric object type**

```ts
// schemaTypes/metricType.ts
import {defineField, defineType} from 'sanity'

export const metricType = defineType({
  name: 'metric',
  title: 'Metric',
  type: 'object',
  fields: [
    defineField({name: 'label', title: 'Label', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'value', title: 'Numeric Value', type: 'number',
      description: 'Leave blank for non-numeric metrics; the site animates a count-up when set.'}),
    defineField({name: 'unit', title: 'Unit', type: 'string',
      description: "Optional suffix, e.g. %, ms, k, x."}),
    defineField({name: 'textValue', title: 'Text Value (fallback)', type: 'string',
      description: 'Use instead of Numeric Value when the metric is not a number (e.g. "Real-time").'}),
  ],
  preview: {
    select: {label: 'label', value: 'value', unit: 'unit', text: 'textValue'},
    prepare: ({label, value, unit, text}) => ({
      title: label || 'Metric',
      subtitle: value != null ? `${value}${unit || ''}` : (text || '—'),
    }),
  },
})
```

- [ ] **Step 2: Register it in `index.ts`**

```ts
import {projectType} from './projectType'
import {metricType} from './metricType'

export const schemaTypes = [projectType, metricType]
```

- [ ] **Step 3: Verify the schema compiles**

Run: `cd projects-portfolio/portfolio && npx sanity schema validate`
Expected: no schema errors. (If `schema validate` is unavailable in this CLI version, run `npx tsc --noEmit` and expect no type errors.)

- [ ] **Step 4: Commit**

```bash
cd projects-portfolio/portfolio
git add schemaTypes/metricType.ts schemaTypes/index.ts
git commit -m "feat: add reusable metric object type"
```

---

### Task 2: Add shared optional pool + numeric Impact/Results; remove dead fields

**Files:**
- Modify: `projects-portfolio/portfolio/schemaTypes/projectType.ts`

- [ ] **Step 1: Remove dead/legacy fields**

Delete these lines (permanently-hidden, unused by the website):
- The `dataScience` group entry in `groups` (line ~95).
- `stringList('challenges', ...)`, `stringList('solutions', ...)`, `stringList('research', ...)` (lines ~233-235).
- The entire `dataScience` block: `stringList('datasetSources'...)`, `methods`, `models`, `metrics`, `findings` (lines ~255-259).

- [ ] **Step 2: Replace Impact/Results string lists with numeric metric arrays**

Replace lines ~236-237 (`stringList('impact'...)` and `stringList('result'...)`) with:

```ts
defineField({
  name: 'impact', title: 'Impact (metrics)', type: 'array', group: 'core',
  description: 'Optional. Shown as animated number tiles when a numeric value is set.',
  of: [defineArrayMember({type: 'metric'})],
}),
defineField({
  name: 'result', title: 'Results (metrics)', type: 'array', group: 'core',
  description: 'Optional. Shown as animated number tiles when a numeric value is set.',
  of: [defineArrayMember({type: 'metric'})],
}),
```

- [ ] **Step 3: Convert `resultsMetrics` (AI layout) to the metric type**

Replace `metricList('resultsMetrics', 'Results Metrics', 'ai', ...)` (line ~286) with:

```ts
defineField({
  name: 'resultsMetrics', title: 'Results Metrics', type: 'array', group: 'ai',
  hidden: hideUnlessLayout('ai_ml_case_study'),
  of: [defineArrayMember({type: 'metric'})],
}),
```

Then delete the now-unused `metricList` helper (lines ~34-50).

- [ ] **Step 4: Add a shared optional "Extras" group usable from any layout**

Add to `groups`:

```ts
{name: 'extras', title: 'Extras (optional)'},
```

Add these fields (no `hidden` → always available, render only when filled):

```ts
stringList('keyInsightsShared', 'Key Insights (any layout)', 'extras'),
defineField({
  name: 'highlightMetrics', title: 'Highlight Metrics (any layout)', type: 'array', group: 'extras',
  description: 'Optional headline numbers shown near the top of any project.',
  of: [defineArrayMember({type: 'metric'})],
}),
```

- [ ] **Step 5: Verify schema compiles**

Run: `cd projects-portfolio/portfolio && npx tsc --noEmit`
Expected: no type errors.

- [ ] **Step 6: Commit**

```bash
cd projects-portfolio/portfolio
git add schemaTypes/projectType.ts
git commit -m "feat: numeric Impact/Results metrics, shared extras pool, remove dead fields"
```

---

### Task 3: Mirror the metric shape in the website types + GROQ

**Files:**
- Modify: `Portfolio-ver2/types.ts:49` (resultsMetrics), add Metric type; `Portfolio-ver2/types.ts:31-32` (impact/result)
- Modify: `Portfolio-ver2/lib/sanity.ts` GROQ projection (lines ~36-99) and `.map` (lines ~104-129)

- [ ] **Step 1: Add the `Metric` type and update fields in `types.ts`**

Add near the top of the `Project` interface block:

```ts
export interface Metric {
  label: string;
  value?: number;
  unit?: string;
  textValue?: string;
}
```

Change in `Project`:
- `impact?: string[];` → `impact?: Metric[];`
- `result?: string[];` → `result?: Metric[];`
- `resultsMetrics?: { label: string; value: string }[];` → `resultsMetrics?: Metric[];`

Add:
- `highlightMetrics?: Metric[];`
- `keyInsightsShared?: string[];`

- [ ] **Step 2: Update the GROQ projection in `lib/sanity.ts`**

In the query string, ensure these are selected (add `highlightMetrics`, `keyInsightsShared`; `impact`, `result`, `resultsMetrics` already selected as raw objects now). Remove pulls for deleted fields (`challenges`, `solutions`, `research` were never in the query — confirm none reference removed names). No `urlFor` mapping is needed for metrics (plain objects), so the `.map(...)` body is unchanged except no metric transform is added.

Add to the projection list (alongside other core fields):

```groq
      highlightMetrics,
      keyInsightsShared,
```

- [ ] **Step 3: Verify build**

Run: `cd Portfolio-ver2 && npm run build`
Expected: build succeeds, no TS errors referencing `impact`/`result`/`resultsMetrics`.

> Note: frontend rendering of these metrics (count-up component) is implemented in Workstream 3 (`MetricCounter`). This task only fixes the data shape so the build stays green.

- [ ] **Step 4: Commit**

```bash
cd Portfolio-ver2
git add types.ts lib/sanity.ts
git commit -m "feat: align website types and GROQ with metric schema"
```

---

### Task 4: Write `SanityExamples.md` (4 worked examples)

**Files:**
- Create: `projects-portfolio/portfolio/SanityExamples.md`

- [ ] **Step 1: Write the authoring guide**

The file must contain one complete example per layout, each as a field-by-field table (Studio field label → exact value to type), and must demonstrate: a numeric metric (value+unit+label), a text-fallback metric, and at least one optional field intentionally left blank. Use this structure:

```markdown
# Sanity Studio — How to Fill a Project (4 Examples)

Each example lists the **exact Studio field** and what to type. Fields not listed
can be left blank — the website only renders sections that have content.
Remember: **Publish** (not just save) for a project to appear on the site.

## Example 1 — AI / ML Case Study ("DataGen")
| Field | Value |
|-------|-------|
| Title | DataGen |
| Slug | datagen (click "Generate") |
| Detail Page Layout | AI / ML Case Study |
| Category | AI Innovations |
| Card Description | Synthetic tabular data generator using a diffusion model. |
| Project Sort Number | 1 |
| Project Overview | A diffusion-based pipeline that produces privacy-safe... |
| Problem | Real datasets were too small and PII-laden to share. |
| Goal | Generate statistically faithful synthetic rows. |
| Outcome | Matched real-data model accuracy within 1.5%. |
| Dataset Size | 120,000 rows |
| Model Used / AI Provider | Custom diffusion (PyTorch) |
| Results Metrics → item 1 | Label: Accuracy, Numeric Value: 98.5, Unit: % |
| Results Metrics → item 2 | Label: Inference, Numeric Value: 42, Unit: ms |
| Results Metrics → item 3 | Label: Mode | Label: Latency, Text Value: Real-time |
| Impact (metrics) → item 1 | Label: Data shared safely, Numeric Value: 5, Unit: x |
| Key Insights | "Diffusion beat GANs on tabular fidelity" (add as list item) |
| Confusion Matrix / Result Image | (optional — leave blank if none) |

## Example 2 — Software App
(table with: Detail Page Layout = Software App, Product Overview, Key Features
items with Title+Description, User Flow Steps list, Architecture Notes,
Performance Optimizations list, Impact metric with value, one optional field blank)

## Example 3 — UI/UX Design
(table with: Detail Page Layout = UI/UX Design, Design Brief, Target Users,
Research/Inspiration Images note, Design Process Steps list, UX Decisions list,
Results metric using Text Value fallback)

## Example 4 — Automation System
(table with: Detail Page Layout = Automation System, Key Benefits list,
Workflow Steps list, Challenges & Solutions items, Next Improvements list,
Highlight Metrics (any layout) with Numeric Value + Unit)
```

Fill Examples 2–4 with the same level of concrete, copy-pasteable detail as Example 1 (no parenthetical placeholders in the final file — replace the guidance in parentheses with real sample values).

- [ ] **Step 2: Commit**

```bash
cd projects-portfolio/portfolio
git add SanityExamples.md
git commit -m "docs: add SanityExamples.md authoring guide with 4 layout examples"
```

---

## Self-Review

- **Spec coverage (WS2):** keep 4 layouts ✓; optional fields render-when-filled ✓ (no required flags added); shared optional pool ✓ (T2 extras group); numeric metric type with text fallback ✓ (T1); Impact/Results numeric ✓ (T2); dead fields removed ✓ (T2); website type/GROQ alignment ✓ (T3); SanityExamples.md ✓ (T4).
- **Placeholders:** Example 1 is fully concrete; T4 Step 1 explicitly requires Examples 2–4 be filled with real values (no parentheses) before commit.
- **Type consistency:** `Metric { label; value?; unit?; textValue? }` identical in Studio (`metricType`) and website (`types.ts`); `impact`/`result`/`resultsMetrics`/`highlightMetrics` all typed `Metric[]`.
- **Dependency:** Frontend rendering of metrics is in WS3 (`MetricCounter`); this plan keeps the build green by only changing data shape.
