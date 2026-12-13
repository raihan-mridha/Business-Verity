### 05. AI Workflow & Coding Habits
#### Before Starting Any Project
1. Read `AGENTS.md`, `CONTRACTS.md`, and **only the 1–3 guide files in `docs/guide/` relevant to the current task** (context-budget prompting prevents AI rule fatigue—never dump all 10 guide files into every prompt). Keep `AGENTS.md`, `CONTRACTS.md`, and `docs/guide/` at the repository root and excluded from static deployment via `.assetsignore`.
2. Build in **vertical slices**, one step at a time—never ask for an entire multi-page app in one prompt:
   * **Step 1:** Set up `AGENTS.md`, `CONTRACTS.md`, `docs/guide/`, `wrangler.jsonc`, `.assetsignore`, `_headers`, `speculation.json`, folder structure, `reset.css`, and `tokens.css`.
   * **Step 2:** Build one clean HTML + CSS screen with realistic placeholder content and approve the visual design.
   * **Step 3:** Add client-side interactivity in modular ES files (`assets/js/...`) or isolated feature folders (`assets/js/features/<name>/`).
   * **Step 4:** Wire up backend Worker routes, `src/lib/response.js`, D1 migrations (`src/db/migrations/`), or Durable Objects.

#### During Active Coding & Edits
* **Plan Before Editing:** Before modifying existing files, list the exact file paths that will be created or changed.
* **Match Output Mode to Your Tool:**
  * **Chat copy-paste workflow:** Output complete, ready-to-paste file contents—never use lazy placeholders like `// ... existing code ...` that risk deleting working logic.
  * **IDE / repo coding agents:** Apply minimal, targeted diffs rather than rewriting whole files, saving tokens and reducing accidental regressions.
* **Keep `CONTRACTS.md` Current:** Whenever adding or renaming a D1 column, `/api/*` field, or `CustomEvent` name, update `CONTRACTS.md` immediately so future AI sessions stay 100% synced.
* **Zero Manual `?v=` Chasing:** HTML, CSS, and JS rely on Cloudflare's automatic `ETag` revalidation (`max-age=0, must-revalidate`) so ES Module imports stay in sync without manual `?v=` query strings. Only rename filenames if replacing an immutable font or image inside `/assets/fonts/` or `/assets/img/`.
* **Debugging Habit:** Check Chrome DevTools **Console** (for red JS/module/CSP errors) and **Network** (for `/api/*` status codes) first, and paste exact error messages when requesting fixes.
* **Guide Discipline (v1.0):** Only update this guide when a real project build exposes a real bug—avoid theoretical rule bloat.
