# Project Build & Maintenance Instructions (AGENTS.md — v1.0)

## Core Stack & Boundaries
* **Frontend:** Zero-build semantic HTML5, modern CSS (`tokens.css`, `@layer`, BEM), and Native ES Modules (`<script type="module">`) with root-absolute imports (`/assets/js/...`). No React, Vue, Tailwind, jQuery, inline `<script>`/`onclick`, or build pipelines.
* **Backend:** Cloudflare Workers with Static Assets (`.`, protected by root `.assetsignore`), D1 (parameterized SQL + migrations), R2 (streamed UUID uploads), and Durable Objects.
* **File Discipline:** Keep individual files under **25 KB** (~250–400 lines) with a hard cap of **60 KB** so edits stay fast and clean. Keep HTML, CSS, and JS in separate files.
* **Project Contracts:** Always read and keep `CONTRACTS.md` synced (exact D1 column names, `/api/*` JSON shapes, and `data-feature` / event names) before editing code.

## Which Guide File to Apply (Load Only 1–3 Per Task)
Keep `AGENTS.md`, `CONTRACTS.md`, `docs/guide/`, `src/`, and `wrangler.jsonc` at the repository root and excluded from static deployment via `.assetsignore`.
* **Starting or structuring files:** `docs/guide/01-Architecture-and-File-Structure.md`
* **Styling, colors, or UI layout:** `docs/guide/02-UI-Design-and-Token-System.md`
* **Page transitions, modals, or UI speed:** `docs/guide/03-App-Speed-and-Native-UX.md`
* **Workers, D1 SQL, migrations, dynamic SEO, R2, or WebSockets:** `docs/guide/04-Cloudflare-Backend-and-Data.md`
* **Multi-step coding & file edits:** `docs/guide/05-AI-Workflow-and-Coding-Habits.md`
* **Auth, CSRF, forms, CSP, APIs, or headers:** `docs/guide/06-Security-and-Auth-Protection.md`
* **Pre-launch SEO, images, or cleanup:** `docs/guide/07-SEO-Accessibility-and-Maintenance.md`
* **CSS naming, `@layer`, container queries, or SVG rules:** `docs/guide/08-CSS-Standards-and-BEM-Architecture.md`
* **JS syntax, `data-*` hooks, delegation, or native Web APIs:** `docs/guide/09-Modern-JavaScript-Standards.md`
* **Complex/heavy custom features (LMS, chat, reviews, etc.):** `docs/guide/10-Heavy-Feature-Modules.md`

## Execution Rules
1. List exact file paths to create or modify before writing code.
2. **Edit Output Mode:**
   * **Chat copy-paste workflow:** Output complete file contents—never use partial snippets or `// ... existing code` placeholders.
   * **IDE / repo coding agents:** Apply minimal, targeted diffs instead of rewriting entire files to avoid token waste and accidental regressions.
3. Rely on Cloudflare's automatic `ETag` revalidation for HTML, CSS, and JS—do not add manual `?v=` query strings to JS/CSS tags.
