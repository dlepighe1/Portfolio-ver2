# Sample Projects — Sanity Studio Filling Guide

A practical reference for filling in **Project** documents in Sanity Studio so they render
correctly on the portfolio. It covers (1) the image sizes you need, (2) the fields shared by
every project, and (3) a fully worked example for each of the four project types.

> The portfolio picks a layout automatically from the **Project Type** field. Fill only the
> fields that belong to your chosen type — unused fields are simply hidden. Empty optional
> sections disappear, so leave a field blank rather than padding it with filler.

---

## 1. Image sizes

All images are uploaded to Sanity and the frontend requests them at a fixed width (it uses
`auto('format')` so it serves WebP/AVIF automatically). Upload images **at least as large** as
the "Upload at" size below so they stay crisp — bigger is fine, Sanity downscales.

| Where it's used | Sanity field | Served width | Display shape | **Upload at (recommended)** |
|---|---|---|---|---|
| **Cover / hero image** | `image` | 1200px | Wide banner, `50vh` tall, **gets cropped** + a 1.12× zoom | **2000 × 1125 (16:9)** — min 1600 × 900 |
| Gallery (live demo previews) | `gallery[]` | 1600px | 16:9 tiles | 1600 × 900 (16:9) |
| Visual showcase | `visualShowcase[]` | 1600px | 16:9 tiles | 1600 × 900 (16:9) |
| Confusion matrix | `confusionMatrix` | 1200px | 16:9 tile | 1600 × 900 (16:9) |
| Training curve | `trainingCurve` | 1200px | 16:9 tile | 1600 × 900 (16:9) |
| Architecture diagram | `architectureDiagram` | 1200px | 16:9 tile | 1600 × 900 (16:9) |
| Research / moodboard | `researchInspiration[]` | 1200px | 16:9 tiles | 1200 × 675 (16:9) |
| Selected screens | `selectedScreens[].screenImage` | 1200px | **4:3 tiles** | 1200 × 900 (4:3) |
| Before / after iterations | `iterations[].beforeImage` / `afterImage` | 1200px | 16:9 tiles | 1200 × 675 (16:9) |

### Cover image — important details
- **Aspect ratio: 16:9 landscape.** The hero is wide and short, so portrait images get badly
  cropped. Use a landscape composition.
- **It is cropped (`object-cover`) and zoomed to 1.12×.** Keep the important subject away from
  the very edges so nothing critical is cut off, and so the subtle zoom doesn't push it out.
- **Set the Hotspot** in Sanity (drag the crop/hotspot target onto the most important area).
  The frontend reads `image.hotspot` and uses it to decide what stays in frame.
- File type: JPG/PNG/WebP all fine. Aim for a reasonably optimized file (< ~600 KB) — Sanity
  re-encodes, but a smaller source still loads faster.

> Diagram-style images (confusion matrix, training curve, architecture) are usually exported
> from a tool. A 16:9 PNG on a solid/transparent background looks best in the 16:9 tiles.

---

## 2. Fields shared by ALL project types

Fill these on every project regardless of type.

| Field | What to put | Example |
|---|---|---|
| **Title** | Project name | `SentimentScope — Real-Time Review Analyzer` |
| **Slug** | URL-safe id (auto-generate from title) | `sentimentscope` |
| **Description** | One/two-sentence summary (cards + meta) | `A real-time NLP dashboard that classifies customer reviews by sentiment and surfaces trends.` |
| **Long Description** | Full paragraph shown in the "Project Description" panel | (a few sentences of context) |
| **Project Type** | Picks the layout — one of: `ai_ml_case_study`, `software_app`, `ui_ux_design`, `automation_system` | `ai_ml_case_study` |
| **Category** | Primary: `Software`, `Data Science`, `UI/UX Design`, or `AI Innovations` | `AI Innovations` |
| **Categories** *(optional)* | Extra categories for filtering | `["AI Innovations", "Data Science"]` |
| **Status** | `completed` or `in-progress` | `completed` |
| **Tags** | Tech stack — **also rendered as the "Tech Stack" list** in software/automation layouts, and as pills on the hero. Use canonical names (e.g. `React`, `TypeScript`, `Python`, `TensorFlow`) so icons resolve. | `["Python", "TensorFlow", "React", "D3.js"]` |
| **Image** | Cover image (see sizes above) + set hotspot | — |
| **Timeline** *(optional)* | When / how long | `Jan 2026 – Mar 2026` |
| **Role** *(optional)* | Your role | `Solo — ML & Frontend` |
| **Featured / Sort Order** *(optional)* | Pin & order on the projects page | `featured: true`, `sortOrder: 1` |

### Action buttons (optional links — each renders its own button)
Add only the ones that apply: `demoUrl` (Live Demo / n8n Automation), `githubUrl` (Source),
`figmaUrl` (View in Figma), `videoUrl` (Watch Video), `reportUrl` (View Report),
`articleUrl` (Read Article). If none are set, the Actions card shows "No actions available."

### How metrics work (Impact / Results / etc.)
Several sections use **Metric** objects. A metric is a `label` plus **either** a number or text:
- Numeric: `{ label: "Accuracy", value: 94, unit: "%" }` → displays **94%** (it animates/counts up).
- Text: `{ label: "Status", textValue: "Deployed" }` → displays **Deployed**.

Use `value` + `unit` whenever you can (it animates); use `textValue` for non-numeric values.

---

## 3. Worked example per project type

Each example below shows realistic content for every field that type's layout renders.
Field names match the Sanity document. Copy the structure, swap in your real content.

---

### 3A. AI / ML Case Study — `projectType: "ai_ml_case_study"`

**Renders:** Problem/Goal/Outcome cards → Dataset & Model spec tables → Pipeline steps →
Results metrics + Confusion Matrix + Training Curve → (Live Demo gallery, if `demoUrl` +
`gallery`) → Challenges & Key Insights → Impact/Results → What I Learned / Next Steps.

```
Title:            SentimentScope — Real-Time Review Analyzer
Slug:             sentimentscope
Project Type:     ai_ml_case_study
Category:         AI Innovations
Status:           completed
Tags:             ["Python", "TensorFlow", "BERT", "Flask", "React", "D3.js"]
Timeline:         Feb 2026 – Apr 2026
Role:             Solo — ML Engineer & Frontend
Image:            sentimentscope-cover.jpg   (2000×1125, hotspot on dashboard)
Description:      A real-time NLP service that classifies customer reviews by sentiment and
                  visualizes emerging trends on a live dashboard.
Long Description: SentimentScope ingests product reviews, runs them through a fine-tuned
                  BERT classifier, and streams results to a dashboard so teams can react to
                  shifts in customer mood within minutes instead of weeks.

# --- AI/ML fields ---
Problem:   Support teams only learned about negative sentiment spikes days later, after
           churn had already happened.
Goal:      Classify incoming reviews in real time with >90% accuracy and surface trends on a
           live dashboard.
Outcome:   Achieved 94% test accuracy and reduced time-to-insight from ~3 days to under a
           minute.

Dataset Source:        Amazon Reviews 2023 + 4k hand-labeled in-domain reviews
Dataset Size:          120,000 labeled reviews
Dataset Classes:       3 (Positive, Neutral, Negative)
Dataset Preprocessing: Lowercasing, emoji normalization, deduplication, 80/10/10 split

Model Used:        Fine-tuned BERT-base (110M params)
Model Approach:    Transfer learning with a classification head; class-weighted loss
Model Training:    5 epochs, AdamW, lr 2e-5, batch 32, early stopping on val F1
Model Evaluation:  Stratified test set; tracked accuracy, macro-F1, per-class recall

Pipeline Steps (ordered list of short labels — icons auto-assigned):
  - "Ingest reviews (API)"
  - "Clean & preprocess"
  - "Tokenize & embed"
  - "BERT inference"
  - "Post-process output"
  - "Dashboard render"

Results Metrics (Metric[]):
  - { label: "Accuracy",  value: 94, unit: "%" }
  - { label: "Macro F1",  value: 0.92 }
  - { label: "Latency",   value: 180, unit: "ms" }
  - { label: "Throughput", value: 500, unit: "/s" }

Confusion Matrix:  confusion-matrix.png   (1600×900)   # optional — a stylized placeholder shows if empty
Training Curve:    training-curve.png     (1600×900)   # optional — a stylized placeholder shows if empty

Challenges & Solutions (challengesSolutions[]):
  - challenge: "Sarcastic reviews were misclassified as positive."
    solution:  "Added 1.2k hand-labeled sarcastic samples and class-weighted the loss."
  - challenge: "Inference latency was too high for real-time use."
    solution:  "Quantized the model and batched requests, cutting latency by 60%."

Key Insights (keyInsights[] — plain strings):
  - "Domain-specific labels beat more generic data"
  - "Class imbalance hurt neutral recall the most"
  - "Quantization gave the biggest latency win"

Impact (Metric[]):
  - { label: "Time to insight", textValue: "<1 min" }
  - { label: "Reviews/day", value: 40, unit: "k" }

What I Learned:  A short paragraph (supports line breaks) about what the project taught you.
Next Steps (nextSteps[] — strings):
  - "Add multilingual support (Spanish, French)"
  - "Stream alerts to Slack on negative spikes"

# Optional: set demoUrl + gallery[] to show the "Live Demo Showcase" grid.
demoUrl:  https://sentimentscope.demo
gallery:  [dash-1.jpg, dash-2.jpg, dash-3.jpg]   (1600×900 each)
githubUrl: https://github.com/you/sentimentscope
```

---

### 3B. Software / App — `projectType: "software_app"`

**Renders:** Product Overview (uses `overviewText`) → Key Features → User Journey →
System Architecture (image **or** auto placeholder) + Tech Stack (from `tags`) → Engineering
Challenges + Performance Optimizations → Visual Showcase → Impact/Results → What I Learned /
Next Version Roadmap.

> Note: for this type the overview panel prefers **`overviewText`** (falls back to
> `longDescription`, then `description`). Fill `overviewText` for the best result.

```
Title:            TaskFlow — Team Project Manager
Slug:             taskflow
Project Type:     software_app
Category:         Software
Status:           completed
Tags:             ["Next.js", "TypeScript", "Node.js", "PostgreSQL", "Redis", "AWS"]
Timeline:         2025 (4 months)
Role:             Full-stack Developer
Image:            taskflow-cover.jpg   (2000×1125)
Description:      A real-time team project manager with boards, comments, and live presence.
Overview Text:    TaskFlow lets distributed teams plan and track work on shared boards with
                  real-time updates, role-based access, and threaded comments. Built to feel
                  instant — every change syncs across clients in under a second.

Key Features (keyFeatures[] — {title, description}):
  - title: "Real-time boards"
    description: "Drag-and-drop cards sync live across every connected client via WebSockets."
  - title: "Threaded comments"
    description: "Discuss tasks inline with @mentions and email notifications."
  - title: "Role-based access"
    description: "Owners, editors, and viewers with granular per-board permissions."

User Flow Steps (userFlowSteps[] — short labels, icons auto-assigned):
  - "Sign in"
  - "Browse boards"
  - "Select a task"
  - "Update status"
  - "View dashboard"

Architecture Text:    Next.js client talks to a Node/GraphQL API, backed by PostgreSQL with
                      Redis for presence and a WebSocket layer for live updates.
Architecture Diagram: taskflow-arch.png   (1600×900)   # optional — auto SVG placeholder shows if empty

Engineering Challenges (engineeringChallenges[] — {issue, impact, solution}):
  - issue:   "Optimistic UI updates drifted out of sync on flaky connections."
    impact:  "Users occasionally saw stale card positions."
    solution: "Added server-authoritative reconciliation with version vectors."
  - issue:   "N+1 queries on board load."
    impact:  "Board open time exceeded 2s for large boards."
    solution: "Batched with DataLoader and added composite indexes — down to 220ms."

Performance Optimizations (performanceOptimizations[] — strings):
  - "Code-split routes; 45% smaller initial bundle"
  - "Redis-backed presence to avoid DB polling"
  - "Edge caching for static board metadata"

Visual Showcase (visualShowcase[] — images, 16:9):
  - board-view.jpg
  - comments.jpg     (1600×900 each)

Impact (Metric[]):
  - { label: "Active teams", value: 120 }
  - { label: "Sync latency", value: 800, unit: "ms" }
Results (Metric[]):
  - { label: "Board load", value: 220, unit: "ms" }

What I Learned:   Paragraph about the engineering lessons.
Next Version (nextVersion[] — strings):
  - "Offline mode with local-first sync"
  - "Mobile app (React Native)"

demoUrl:   https://taskflow.app
githubUrl: https://github.com/you/taskflow
```

---

### 3C. UI/UX Design — `projectType: "ui_ux_design"`

**Renders:** Design Brief + Target Audience → Research/Moodboard → Design Process →
Design System (colors / typography) → Selected Screens → UX Decisions + Before/After
Iterations → Impact/Results → What I Learned / Next Design Cycles.

> **Design Process tip:** the layout pairs each step with a fixed sub-caption *by position*,
> so provide **exactly 5 steps in this order**: Research → Ideation → Style/System →
> Hi-fidelity → Test. (Captions are: "User & competitor analysis", "Low-fidelity layouts",
> "Components & styles", "Final UI exploration", "Interactions & testing".)
>
> **Typography format:** write each entry as `Family (Usage)` — e.g. `Inter (Headings)`.
> The layout splits on the parentheses to show family + usage.
>
> **UX Decisions format:** write each as `Title: explanation` — the part before the colon
> becomes the bold heading.

```
Title:            Lumen — Banking App Redesign
Slug:             lumen-banking
Project Type:     ui_ux_design
Category:         UI/UX Design
Status:           completed
Tags:             ["Figma", "Design System", "Prototyping"]
Timeline:         2025 (6 weeks)
Role:             Product Designer
Image:            lumen-cover.jpg   (2000×1125)
Description:      A calm, accessible redesign of a mobile banking app focused on clarity.
Long Description: Lumen reimagines a cluttered banking app around a single principle —
                  surface what matters now, hide the rest. The result is a calmer, more
                  accessible experience with a reusable design system.

Design Brief:   Redesign the mobile banking experience to reduce cognitive load and improve
                accessibility (WCAG AA) without removing power-user features.
Target Users:   Adults 25–45 managing day-to-day finances on mobile, including low-vision users.

Research Inspiration (researchInspiration[] — moodboard images, 16:9):
  - moodboard-1.jpg
  - moodboard-2.jpg   (1200×675 each)

Design Process Steps (designProcessSteps[] — EXACTLY 5, ordered):
  - "Research"
  - "Ideation"
  - "Design System"
  - "Hi-Fidelity UI"
  - "Usability Testing"

Design System (designSystem):
  colors (name + hex):
    - { name: "Primary",   hex: "#2563EB" }
    - { name: "Surface",   hex: "#0F172A" }
    - { name: "Accent",    hex: "#10B981" }
    - { name: "Warning",   hex: "#F59E0B" }
  typography (strings, "Family (Usage)"):
    - "Inter (Headings)"
    - "Inter (Body)"
    - "Roboto Mono (Figures)"
  componentsList (strings, optional):
    - "Buttons"
    - "Cards"
    - "Input fields"

Selected Screens (selectedScreens[] — {screenName, screenImage}, 4:3 images):
  - { screenName: "Home Dashboard", screenImage: screen-home.jpg }
  - { screenName: "Transfer Flow",  screenImage: screen-transfer.jpg }
  - { screenName: "Card Details",   screenImage: screen-card.jpg }   (1200×900 each)

UX Decisions (uxDecisions[] — "Title: explanation"):
  - "Single primary action: each screen has one obvious next step to reduce hesitation."
  - "High-contrast mode: all text meets WCAG AA against its background."
  - "Progressive disclosure: advanced options are tucked behind a clear expander."

Iterations (iterations[] — {title, beforeImage, afterImage, explanation}, 16:9 images):
  - title: "Home screen hierarchy"
    beforeImage: home-before.jpg
    afterImage:  home-after.jpg
    explanation: "Collapsed six competing modules into a single balance-first view, moving
                  secondary actions into a scrollable section below."   (1200×675 each)

Impact (Metric[]):
  - { label: "Task success", value: 96, unit: "%" }
  - { label: "Taps to transfer", value: 3 }
Results (Metric[]):
  - { label: "SUS score", value: 88 }

What I Learned:  Paragraph about the design lessons.
Next Steps (nextSteps[] — strings):   # rendered as "Next Design Cycles"
  - "Run a moderated test with low-vision users"
  - "Design tablet breakpoints"

figmaUrl: https://figma.com/file/your-file
```

---

### 3D. Automation System — `projectType: "automation_system"`

**Renders:** Key Benefits → Highlight Metrics → Impact → Results → Automation Architecture
Flow (image **or** auto placeholder) → Automation Sequence Steps + Tech Stack (from `tags`) →
Challenges & Solutions → What I Learned / Future Roadmap.

> The Live Demo / action button becomes **"n8n Automation"** (orange) when `demoUrl` is set
> for this type — ideal for linking the workflow.

```
Title:            InvoiceAuto — Invoice Processing Pipeline
Slug:             invoiceauto
Project Type:     automation_system
Category:         Software
Status:           completed
Tags:             ["n8n", "Python", "AWS", "PostgreSQL", "OpenAI API"]
Timeline:         2025
Role:             Automation Engineer
Image:            invoiceauto-cover.jpg   (2000×1125)
Description:      An automated pipeline that turns emailed invoices into structured database
                  records with zero manual data entry.
Long Description: InvoiceAuto watches an inbox, extracts line items from PDF invoices using OCR
                  and an LLM, validates them, and writes clean records to the database —
                  replacing a slow, error-prone manual process.

Key Benefits (keyBenefits[] — strings):
  - "Eliminates manual data entry for ~800 invoices/month"
  - "Cuts processing time from 10 minutes to 15 seconds per invoice"
  - "Flags anomalies for human review automatically"
  - "Full audit trail of every extraction"

Highlight Metrics (highlightMetrics[] — Metric[]):
  - { label: "Time saved", value: 95, unit: "%" }
  - { label: "Invoices/mo", value: 800 }
  - { label: "Accuracy", value: 98, unit: "%" }
  - { label: "Cost/invoice", textValue: "$0.04" }

Impact (Metric[]):
  - { label: "Hours saved/mo", value: 120 }
Results (Metric[]):
  - { label: "Error rate", value: 2, unit: "%" }

Architecture Diagram: invoiceauto-flow.png   (1600×900)   # optional — auto SVG placeholder shows if empty

Workflow Steps (workflowSteps[] — strings, icons auto-assigned):
  - "Trigger on new email"
  - "Fetch & store PDF (S3)"
  - "OCR + LLM extraction"
  - "Validate fields"
  - "Write to database"
  - "Notify on anomalies (Slack)"

Challenges & Solutions (challengesSolutions[] — {challenge, solution}):
  - challenge: "Inconsistent invoice layouts broke naive parsing."
    solution:  "Switched to an LLM extraction step with a strict JSON schema and validation."
  - challenge: "Duplicate emails created duplicate records."
    solution:  "Added an idempotency key based on invoice number + vendor."

What I Learned:  Paragraph about the automation lessons.
Next Improvements (nextImprovements[] — strings):   # rendered as "Future Roadmap Improvements"
  - "Auto-categorize expenses by GL code"
  - "Add a human-in-the-loop approval UI"

demoUrl:   https://your-n8n-workflow-link    # shows as the orange "n8n Automation" button
githubUrl: https://github.com/you/invoiceauto
```

---

## 4. Quick checklist before publishing
- [ ] **Project Type** is set (controls the whole layout).
- [ ] **Cover image** is 16:9, ≥ 1600×900, with the **hotspot** placed on the key subject.
- [ ] **Tags** use canonical tech names (so the Tech Stack icons resolve).
- [ ] Numeric metrics use `value` (+ `unit`); non-numeric ones use `textValue`.
- [ ] Diagram/gallery images are 16:9 (selected screens are **4:3**).
- [ ] Only the action links that exist are filled (`demoUrl`, `githubUrl`, etc.).
- [ ] (UI/UX) Design Process has **5 ordered steps**; typography uses `Family (Usage)`;
      UX decisions use `Title: explanation`.
- [ ] Optional sections you don't need are left **empty** (they hide themselves).
