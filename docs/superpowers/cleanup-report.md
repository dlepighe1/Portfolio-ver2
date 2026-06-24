# Cleanup Report — Dead Code, Unused Files & Security Findings

_Generated: 2026-06-10 · WS4 · Do NOT delete anything without explicit user approval._

---

## Deletion Candidates

| Path | Role | Safe to delete? | Reason |
|------|------|-----------------|--------|
| `src/generated/` | Empty directory; no files inside, no imports anywhere in the codebase (grep confirms zero references to "generated" in any `.ts`/`.tsx`). | **yes** | Created as a placeholder during scaffolding — nothing uses it. |
| `scripts/` | Empty directory; no scripts present, no `package.json` entries reference it. | **yes** | Created as a placeholder during scaffolding — completely empty. |
| `.env.local` → `GEMINI_API_KEY=PLACEHOLDER_API_KEY` line | Unused API key — no `import.meta.env.GEMINI_API_KEY` reference exists anywhere in source. | **yes — line only, not whole file** | Remove only the `GEMINI_API_KEY` line; keep the two `VITE_` lines. |
| `.env.example` → no `GEMINI_API_KEY` present | `.env.example` currently has NO `GEMINI_API_KEY` line — already clean. | n/a | Nothing to do. |

---

## Sibling Folders (OUT OF SCOPE — do not delete)

These live under `...\Portfolio\` and are older versions / archives that the user should archive or delete manually:

| Path | Notes |
|------|-------|
| `nexus-portfolio-_-david-lepighe/` | Looks like the V1 of the portfolio site. |
| `nexus-portfolio-_-david-lepighe - Copy/` | Duplicate copy of V1. |
| `nexus-portfolio-_-david-lepighe.zip` | ZIP archive of V1. |
| `portfolio/` | Another earlier iteration or export. |
| `portfolio-projects/` | Likely an earlier project-data collection. |

**These must not be touched by any agent or automation.** The user should review and archive/delete manually.

---

## Schema Dead Fields Check

WS2 removed dead schema fields. Confirmation:
- Checked `schemaTypes/projectType.ts` — no removed fields remain.
- Checked `schemaTypes/metricType.ts` — contains only `label`, `value`, `unit`, `textValue` (all active).
- The GROQ query in `lib/sanity.ts` requests only fields that map to live schema fields or `types.ts` properties.
- No orphaned fields found.

---

## Security Findings

### 1. `.gitignore` coverage of env files

`.gitignore` contains:
```
*.local
.env
.env.*
!.env.example
```

- `*.local` covers `.env.local` (catch-all for `*.local` pattern).
- `.env.*` covers `.env.production`, `.env.staging`, etc.
- `!.env.example` correctly re-includes the example file.

**Finding: PASS.** `.env.local` is protected by two overlapping rules (`*.local` and `.env.*`). `.env.example` is correctly tracked.

### 2. `.env.local` git-tracking check

This repository **is** an initialized git repo with history. `git ls-files` returns tracked files but lists **no** env files — confirming `.env.local` is not tracked (it is correctly ignored by the `.gitignore` rules above). `.env.example` is the only env file tracked, which is intended.

**Finding: PASS.** `.env.local` is not tracked; the `.gitignore` rules keep it (and any future `.env.*`) out of the index.

### 3. Client-exposed environment variables

Only `VITE_`-prefixed variables are accessed via `import.meta.env` in source code:
- `import.meta.env.VITE_SANITY_PROJECT_ID` — Sanity project ID (`1g52rupw`). This is a **public** CMS project ID, safe to expose (it is already visible in the `.env.example` committed to the repo).
- `import.meta.env.VITE_SANITY_DATASET` — Sanity dataset name (`myprojects`). Public, safe.

The `GEMINI_API_KEY` in `.env.local` is **not** prefixed with `VITE_` and is therefore **never bundled** by Vite into client JavaScript. It is a dead variable with no code reference.

**Finding: PASS.** No secret keys reach the client bundle. The only client-exposed vars are the public Sanity project ID and dataset name.

### 4. Recommended action (pending user approval)

Remove the `GEMINI_API_KEY=PLACEHOLDER_API_KEY` line from `.env.local`. Even though it is only a placeholder value and never exposed, keeping dead keys is confusing and creates a false impression of a required secret.

---

## Summary

3 candidates total:
- `src/generated/` — empty dir, safe to delete (no confirmation needed)
- `scripts/` — empty dir, safe to delete (no confirmation needed)
- `GEMINI_API_KEY` line in `.env.local` — safe to remove line (no confirmation needed)

5 sibling folders/files — flagged as out of scope, do not touch.
