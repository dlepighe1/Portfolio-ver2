# DataGen — Full AI/ML Case Study Sample

A field-by-field, ready-to-paste sample for the **AI/ML Case Study** layout
(`projectType: ai_ml_case_study`). This is the long-form version of
[`DataGen-cms-fill-in.md`](./DataGen-cms-fill-in.md) — same facts, but written out at the depth
the layout was designed for.

Copy each block into Sanity Studio → **Project: DataGen** → **Publish**.

**Legend:** ✍️ paste as-is (or edit to taste) · ⬜ needs a real value from you — *do not ship the
placeholder text*

**Every number below is one you already recorded** (79× cheaper, ~148K rows/sec, 90.5% / 75.3%
of real-data accuracy, $0.002 per run, 4-model fallback, seeded reproducibility). Nothing is
invented. Every field I could not derive from those facts is marked ⬜.

---

## How the prose fields render

Two things changed in the layout recently, and this sample is written to use both:

- **`**bold**` now renders as bold.** Wrap a phrase in double asterisks in any Sanity text
  field and it renders as `<strong>` on the page. Use it on the number or the claim in a
  sentence — not on whole sentences, which just reads as shouting.
- **All body prose is one size now** (`text-sm`). Don't try to create hierarchy with length;
  short paragraphs read better than long ones in these cards.

---

## 1. Overview

### `longDescription` ✍️
*Renders in the "Project Description" panel at the top. Line breaks are preserved.*

```
DataGen is a schema-driven synthetic data engine. You hand it a table schema — columns, types,
and the quality controls you care about — and it generates statistically faithful tabular data
that never existed, with **no source dataset required**.

The point is not fake-looking rows. The point is rows you can actually train on: a model trained
purely on DataGen output recovers **90.5% of real-data accuracy** on univariate tasks, at
**$0.002 per run** and roughly **79× cheaper** than asking an LLM to write rows one at a time.
```

---

## 2. Problem & Goal (three cards: red / blue / green)

### `problem` ✍️
```
High-quality tabular data is often impossible to share or even obtain — real records stay locked
behind privacy, scarcity, and cost, yet ML teams still need realistic data to build and test on.

Every existing shortcut breaks somewhere. **GANs and copulas need real data to learn from**, which
is exactly what you don't have. **Rule-based fakers have no statistical grounding** — the values
look plausible and the distributions are nonsense. And **asking an LLM to write rows directly is
statistically unsound**, as well as far too slow and expensive at any real scale.
```

### `goal` ✍️
```
Build a generation engine that produces statistically faithful tabular data **from a schema
alone** — honoring real distributions and exact quality controls like missing-value rates and
injected outliers, with no source dataset required.

Make it **cheap**, **fast**, **fully reproducible from a single seed**, and reliable enough that
it never hard-fails.
```

### `outcome` ✍️
```
DataGen produces data good enough to train on. A model trained purely on its output reaches
**90.5% of real-data accuracy** on univariate tasks and **75.3%** on harder, interaction-heavy
ones — both far above baseline.

It sustains **~148K rows/sec** at a flat **$0.002 per run**, roughly **79× cheaper** than per-row
LLM generation, and stays up through a **4-model fallback chain** plus an offline engine. Every
run is reproducible from its seed.
```

---

## 3. Dataset & Model

> **Leave every `dataset*` field empty.** DataGen *generates* data from a schema and consumes no
> source dataset — so `datasetSource`, `datasetSize`, `datasetClasses` and `datasetPreprocessing`
> stay blank and the Dataset panel hides itself. That absence is the story; don't invent a dataset
> to fill the panel.

### `modelUsed` ⬜
```
<provider> <model> — text generation only, kept to text for cost control. Backed by a 4-model
fallback chain and an offline engine.
```
⬜ **Fill in the actual provider and model name.** This is the one field the sheet has never had a
real value for.

### `modelApproach` ✍️
```
Schema-driven statistical generation. Distributions and requested controls are honored exactly —
unlike **GAN/copula** approaches (which need real data), **rule-based fakers** (no domain
understanding), or **prompting an LLM to write rows** (statistically unsound at scale).
```

### `modelTraining` ⬜
*DataGen doesn't train a model in the usual sense, so this row may not apply.* If it doesn't,
**leave it blank** and the row disappears. If there is a calibration or fitting step worth
naming, describe it here in one line.

### `modelEvaluation` ✍️
```
Train-on-synthetic, test-on-real. A downstream model is trained **only** on DataGen output, then
evaluated against real held-out data: **90.5%** of real-data accuracy on a univariate-friendly
set, **75.3%** on a harder interaction-heavy set.
```

---

## 4. `pipelineSteps` ✍️

Short and verb-first — the layout auto-picks an icon from keywords in each step.

```
Schema input
Distribution modeling
Quality-control application
Seeded generation
Validation against requested counts
Export
```

---

## 5. Results & Metrics

The section subtitle now reads *"Key performance metrics achieved with this project"* — it no
longer assumes a trained model, so it fits DataGen correctly.

### `resultsMetrics` — numeric tiles ✍️
These animate and count up in a 3-at-a-time slider. A `description` turns the tile into a
click-to-open popover, which is where the nuance goes.

| label | value | unit | description (popover) |
|---|---|---|---|
| Real-data accuracy (univariate) | `90.5` | `%` | Model trained **only** on DataGen output, tested on real held-out data. |
| Real-data accuracy (interaction-heavy) | `75.3` | `%` | The harder set — cross-column interactions are where synthetic data usually collapses. |
| Generation throughput | `148` | `K rows/sec` | Numeric work stays in the engine; the LLM never touches per-row generation. |
| Cheaper than per-row LLM | `79` | `×` | Flat **$0.002** per run vs per-row LLM cost at the same volume. |
| Fallback models | `4` | | Chain of 4, plus a fully offline engine, so a provider outage never hard-fails a run. |

### `resultsMetrics` — Highlights (qualitative) ✍️
Same field, but **leave `value` and `unit` empty**. A metric with only `label` + `description`
(or a `textValue`) renders as a **Highlights** card instead of a number tile. The sub-line under
Highlights now reads *"Qualitative findings and special mentions"* — this is the place for
findings that are real but not a number.

| label | textValue | description |
|---|---|---|
| Cost per run | `$0.002` | Flat per run, not per row — the cost doesn't grow with the size of the dataset. |
| Reproducibility | `Seed → identical output` | Same seed, same rows, every time. Non-negotiable for ML experiments you intend to defend. |
| Never hard-fails | `4-model fallback + offline` | Degrades instead of dying when a provider is down. |
| Where it's weakest | ⬜ | ⬜ **Write this one.** Interaction-heavy data lands at 75.3%, well below the 90.5% univariate result — say plainly what DataGen doesn't do well yet. An honest limitation is the most credible thing on the page. |

> Reviewers trust a case study that names its own weak spot far more than one that only lists
> wins. That last row is worth the five minutes.

### Visuals ⬜
The strip is now titled just **"Visuals"** (*"Plots, curves and evaluation charts"*), so anything
analytical belongs here — not only confusion matrices.

| Field | What to upload |
|---|---|
| `confusionMatrix` | Bar chart: DataGen-trained accuracy vs real-data accuracy, univariate and interaction-heavy side by side. |
| `trainingCurve` | Cost/throughput comparison: DataGen vs per-row LLM. |
| `resultImages` | ⬜ Distribution-match plots (requested vs generated), a sample generated table, missing-rate/outlier controls landing on target. Each takes `{ title, image, caption }`. |

Two or three real plots here do more for the case study than any amount of extra prose.

---

## 6. Challenges & Insights

### `challengesSolutions` ✍️
Each entry is `{ challenge, solution }` and renders on a red→green rail.

| challenge | solution |
|---|---|
| Every existing approach fails somewhere: GAN/copula need real data, fakers have no statistical grounding, LLMs writing rows are statistically unsound. | A schema-driven engine that models the distributions directly and applies quality controls deterministically — **no source dataset required**. |
| Per-row LLM generation is far too slow and expensive to scale. | Keep the LLM to **text only** and let the engine do the numeric heavy lifting: **~148K rows/sec** at a flat **$0.002 per run**, about **79× cheaper**. |
| A provider outage would take the whole tool down. | A **4-model fallback chain** plus a fully offline engine — the run degrades instead of failing. |
| ML experiments are worthless if you can't rerun them. | **Seeded generation**: the same seed reproduces the same rows exactly. |

### `keyInsights` ✍️
Each entry can be a plain string, or `{ title, description }` for a title plus explanation. The
richer form is worth it here.

| title | description |
|---|---|
| Statistical faithfulness beats raw LLM generation | For tabular data, matching the distribution matters far more than each row looking plausible. An LLM optimizes for the wrong one. |
| Separating text work from numeric work is the cost lever | The **79×** saving isn't a clever prompt — it's the LLM never touching per-row generation. |
| Reproducibility is a feature, not a nice-to-have | Seed-identical output is what makes synthetic data usable as an experimental control rather than a demo. |
| Interactions are the hard part | Univariate distributions are close to solved at **90.5%**; cross-column structure at **75.3%** is where the real work still is. |

---

## 7. Learnings & Next Steps

### `whatILearned` ⬜
Two or three sentences, first person, your voice — this is the one field nobody else can write
for you. Prompts if you're stuck: what did you believe about synthetic data before this that
turned out to be wrong? What would you do differently if you started again?

### `nextSteps` ⬜
Ready-made starting points — keep the ones that are actually on your roadmap and cut the rest:
```
Relational / multi-table generation with foreign-key integrity
Better cross-column interaction fidelity (close the 90.5% → 75.3% gap)
Broader schema type coverage
Preset library for common quality-control configurations
```

---

## 8. Actions & assets

| Field | Notes |
|---|---|
| `featured` | ⬜ Set **true** — otherwise DataGen never reaches the Featured Works row. |
| `category` | Data Science or AI Innovations. |
| `githubUrl` | ⬜ |
| `demoUrl` | ⬜ Only set this if there's a live demo — `gallery` renders **only when `demoUrl` is also set**. |
| `gallery` | ⬜ Product screenshots of the engine/UI. Distinct from Visuals: gallery is the product, Visuals are the evidence. |
| `tags` | Drives the "More like this" row. |

---

## Before you publish

1. Every ⬜ above is either filled with something real or **deleted**. Empty sections hide
   themselves cleanly; half-written ones look worse than absent ones.
2. `modelUsed` has a real provider and model name.
3. The "Where it's weakest" highlight says something true.
4. At least two real images in Visuals.
