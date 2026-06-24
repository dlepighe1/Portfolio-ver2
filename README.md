# Nexus Portfolio | David Lepighe

A state-of-the-art developer portfolio and case study showcase built using React, Vite, Tailwind CSS, Framer Motion, and Sanity CMS.

---

## 🌟 Key Features

### 1. Adaptive Project Details Layouts
The portfolio adapts its layout dynamically based on the project type to present information in the most optimal format:
- **AI/ML Case Studies**: Includes problem/goal/outcome cards, dataset specifications, pipeline data flow charts, live metrics counters, SVG confusion matrices, interactive training curves, and technical key insights.
- **Software & Apps**: Highlights product features, user journey flow steps, interactive SVG systems architecture diagrams, engineering challenges (issue/impact/solution), and performance optimizations.
- **UI/UX & Figma Designs**: Showcases design briefs, target audiences, research inspiration moodboards, interactive design system tokens (colors, typography, button/pill guidelines), and before/after design iterations.
- **Automation Systems**: Displays system benefits, workflow sequence steps, integrations specs, and future development roadmaps.

### 2. Multi-Category Tagging
Allows projects to map dynamically across multiple categories (e.g., an AI-driven automation system can display under both "AI Innovations" and "Automations" on the main Projects search filter).

### 3. Featured Works Section
A clean, premium 3x1 grid showing exactly 3 featured projects at a time without placeholders or coming-soon blocks, ensuring immediate high-impact presentation.

### 4. Interactive Local Views Tracker
Tracks and aggregates user interaction views dynamically using `localStorage` combined with baseline weights. View counts sync instantly and display with an Eye icon indicator on cards and detail header panels.

### 5. Hybrid Sanity CMS Integration
Supports connection to a Sanity CMS backend to pull dynamic portfolio data. If the CMS credentials are missing or the API query fails, the application automatically falls back to local data defined in `constants.ts`, ensuring high resilience and zero configuration setup.

### 6. Premium Liquid Glass Styling
Frosted card overlays (`glass-card`, `glass-panel`, `glass-pill`) built using custom backdrop blur filters, subpixel anti-aliasing configurations, and hardware acceleration (`will-change`, `translateZ(0)`) to eliminate rendering jank during animations.

---

## 🛠️ Tech Stack

- **Core**: React 19, TypeScript, Vite
- **Styling**: Tailwind CSS & Vanilla HSL variables (with GPU compositing constraints)
- **Animations**: Framer Motion 12
- **CMS**: Sanity Client (`@sanity/client`, `@sanity/image-url`)
- **Icons**: Lucide React

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher recommended)
- npm or yarn

### Installation
1. Install project dependencies:
   ```bash
   npm install
   ```

2. Run the development server locally:
   ```bash
   npm run dev
   ```

3. Build the application for production:
   ```bash
   npm run build
   ```

---

## ⚙️ Sanity CMS Setup (Optional)

To hook up the portfolio to a live Sanity dataset:
1. Create a `.env` file in the root folder based on `.env.example`:
   ```env
   VITE_SANITY_PROJECT_ID=your_sanity_project_id
   VITE_SANITY_DATASET=production
   ```
2. Navigate to `sanity-studio` to manage or deploy your schema:
   - Schema definitions are located under `sanity-studio/schemas/`.
