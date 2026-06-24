# DataGen — CMS Fill-In Sheet

This is everything needed to take DataGen from ~25% populated to a full AI/ML case study,
so it uses the showcasing engine the way the layout was built for.

Open the document in Sanity Studio → **Project: DataGen** → fill the fields below, then **Publish**.

Legend: ✅ already set · ✍️ ready-to-paste value · ⬜ needs your input/asset

---

## 1. Headline fixes (do these first)

| Field | Action |
|---|---|
| `featured` ✍️ | Set to **true** — otherwise DataGen never appears in the "Featured Works" row. |
| `category` | Confirm it's set (Data Science or AI Innovations). |

---

## 2. Metrics — pull the numbers out of your prose into animated tiles

Your `outcome` text already contains great numbers, but they're buried in a paragraph.
The AI/ML layout renders `resultsMetrics` and `highlightMetrics` as animated count-up tiles.

### `highlightMetrics` (headline numbers near the top) ✍️
| label | value | unit |
|---|---|---|
| Cheaper than per-row LLM | 79 | × |
| Generation speed | 148 | K rows/sec |
| Accuracy retained | 90.5 | % |
| Cost per run | — | use **textValue** `$0.002` |

### `resultsMetrics` (the Results section) ✍️
| label | value | unit | textValue |
|---|---|---|---|
| Real-data accuracy (univariate) | 90.5 | % | |
| Real-data accuracy (interaction-heavy) | 75.3 | % | |
| Throughput | 148 | K rows/sec | |
| Cost per run | | | $0.002 |
| Fallback models | 4 | | |

> Note: leave `value` empty and use `textValue` for non-numeric entries like `$0.002`.
> Decimal values (90.5) animate fine but may render rounded depending on the counter.

---

## 3. Empty AI/ML sections — drafts from your existing copy (edit to taste)

### `problem` ✍️ (2–3 sentences, showcase voice)
`High-quality tabular data is often impossible to share or even obtain — real records stay locked behind privacy, scarcity, and cost, yet ML teams still need realistic datasets to build and test on. Every existing shortcut breaks down: GANs and copulas need real data to learn from, rule-based fakers have no statistical grounding, and asking an LLM to write rows is statistically unsound and far too slow and expensive at scale.`

### `goal` ✍️ (2–3 sentences, showcase voice)
`Build a generation engine that produces statistically faithful tabular data from a schema alone — honoring real distributions and exact quality controls like missing-value rates and injected outliers, with no source dataset required. Make it cheap, fast, fully reproducible from a single seed, and reliable enough never to hard-fail.`

### `outcome` ✍️ (2–3 sentences, showcase voice)
`DataGen produces data good enough to train on: a model trained purely on its output reaches 90.5% of real-data accuracy on univariate tasks and 75.3% on harder, interaction-heavy ones. It sustains ~148K rows/sec at a flat $0.002 per run — roughly 79× cheaper than per-row LLM generation — and stays reliable through a 4-model fallback chain plus an offline engine, with every run reproducible from a seed.`

> **Dataset fields intentionally left blank.** DataGen *generates* data from a schema and
> uses no source dataset, so leave `datasetSource`, `datasetSize`, `datasetClasses`, and
> `datasetPreprocessing` empty — the AI/ML layout hides empty sections automatically.

### `modelUsed` ✍️ — *AI provider + model only*
`<AI provider> <model name> — text generation only (kept to text for cost control), with a 4-model fallback chain and an offline engine.`  ⬜ *fill in the actual provider + model you used*

### `modelApproach` ✍️
`Statistically faithful generation from schema alone — distributions and requested controls are honored exactly, unlike GAN/copula (need real data), rule-based fakers (no domain understanding), or asking an LLM to write rows directly (statistically unsound).`

### `modelEvaluation` ✍️
`Trained a downstream model on DataGen output only, then tested on real held-out data: 90.5% of real-data accuracy on a univariate-friendly set, 75.3% on a harder interaction-heavy set — both far above baseline.`

### `pipelineSteps` ✍️ (array)
`Schema input` → `Distribution modeling` → `Quality-control application (missing %, outliers)` → `Seeded generation` → `Validation against requested counts` → `Export`

### `challengesSolutions` ✍️
- **Challenge:** Existing tools each fall short — GAN/copula need real data, fakers lack domain sense, LLMs writing rows are statistically unsound.
  **Solution:** Schema-driven engine that models real distributions and applies controls deterministically.
- **Challenge:** LLM per-row generation is expensive and slow.
  **Solution:** Keep the LLM to text only → flat $0.002/run, ~79× cheaper; engine does the numeric heavy lifting at ~148K rows/sec.
- **Challenge:** Reliability / never hard-fail.
  **Solution:** 4-model fallback chain plus an offline engine.

### `keyInsights` ✍️ (array)
- Statistical faithfulness beats raw LLM generation for tabular data.
- Reproducibility (seed → identical output) is essential for ML experiments.
- Separating "text" work from "numeric" work is the key cost lever.

### `whatILearned` ⬜
1–3 sentences in your voice.

### `nextSteps` ⬜
e.g. broader schema types, relational/multi-table support, UI for control presets.

---

## 4. Visual assets (the engine has slots — currently all empty) ⬜

| Field | What to upload |
|---|---|
| `image` | ✅ already set (card image) |
| `confusionMatrix` (Primary Result Image) | Benchmark chart: DataGen-trained vs real-data accuracy |
| `trainingCurve` (Secondary Result Image) | Throughput/cost comparison chart |
| `resultImages` | Sample generated tables, distribution-match plots, dashboard shots |
| `gallery` | Product screenshots of the engine/UI |

Even 2–3 real screenshots here dramatically increase the perceived depth of the case study.

---

## 5. After publishing

1. Make sure CORS is configured (see Studio README / project notes) or the site won't read live data.
2. Reload the portfolio `/projects` — DataGen should appear in **Featured Works** with metric tiles populated.
