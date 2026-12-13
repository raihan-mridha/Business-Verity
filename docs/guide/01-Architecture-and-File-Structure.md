### 01. Architecture & File Structure Rules
#### Core Stack
* Build exclusively with **Modular Zero-Build HTML5**, **modern CSS**, and **Native ES Modules** (`<script type="module">`).
* Do not introduce React, Vue, Next.js, Astro, Tailwind CSS, Node.js (`package.json`), or compilation/build steps unless explicitly requested.
* Every file must run directly in modern browsers and deploy cleanly to Cloudflare Workers Static Assets without a build pipeline.

#### Strict File Size & Splitting Rules
* **Target size:** Keep every individual file under **25 KB** (roughly 250–400 lines).
* **Hard limit:** Never let any single file exceed **60 KB**. Splitting early prevents AI truncation and keeps edits fast, clean, and bug-free.
* **Separation of concerns:** Never mix HTML, CSS, and JavaScript inside the same file.
  * HTML files contain clean semantic markup only (no inline `<script>` or `<style>` tags).
  * CSS is split into global tokens, shared layout/components, feature stylesheets, and page-specific stylesheets.
  * JavaScript uses native `export` and `import` with root-absolute paths (`/assets/js/...`) across small, single-purpose modules.

#### Shared Navigation on Multi-Page Sites
* **Small sites (3–5 pages):** Keep `<header>` and `<footer>` directly inside plain static HTML so navigation paints instantly with zero blank flash while JS loads.
* **Larger multi-page sites:** Render shared chrome via lightweight native Custom Elements (`<site-header>`, `<site-footer>`) in `assets/js/ui/layout.js` using **Light DOM only—never call `attachShadow()`**, so global `@layer` and BEM stylesheets (`layout.css`, `components.css`) style them cleanly.
* Reserve exact `min-height` for `<site-header>` and `<site-footer>` in `layout.css` so Cumulative Layout Shift (CLS) stays `0`. Keep primary page content directly inside static HTML for SEO and instant first paint.

#### Standard Project Folder Layout
* Serve static files directly from the repository root (`.`) with a root `.assetsignore` file excluding repo metadata, docs, config, and Worker source (`src/`, `docs/`, `AGENTS.md`, `CONTRACTS.md`, `wrangler.jsonc`, dotfiles, etc.) from static deployment.
* Do **not** pre-scaffold optional files (`core/bus.js`, `core/state.js`, `features/`, `objects/`) on Day 1—create them on demand only when a page actually needs them.

```text
project-root/                       # Flat root static assets (directory: "."), protected by .assetsignore
├── .assetsignore                   # Excludes repo/config/docs/src files from edge static serving
├── AGENTS.md                       # Short root index pointing AI to the right rules (excluded via .assetsignore)
├── CONTRACTS.md                    # 1-page map: D1 columns, /api/* JSON shapes, event names (excluded via .assetsignore)
├── wrangler.jsonc                  # Cloudflare Workers + Static Assets config (excluded via .assetsignore)
├── docs/
│   └── guide/                      # Modular AI build rules (excluded via .assetsignore)
├── _headers                        # Security, CSP, Speculation-Rules & caching headers
├── speculation.json                # Header-delivered prefetch/prerender rules (CSP-safe)
├── index.html
├── 404.html
├── robots.txt
├── sitemap.xml
├── assets/
│   ├── fonts/                      # Self-hosted WOFF2 fonts (immutable cache)
│   ├── img/                        # Compressed WebP/AVIF images (immutable cache)
│   ├── css/
│   │   ├── reset.css               # @layer order, baseline styles & @view-transition
│   │   ├── tokens.css              # Exact hex colors, fonts, spacing, surface vars
│   │   ├── layout.css              # Header/footer sizing, navigation, page grids
│   │   ├── components.css          # Buttons, cards, modals, badges, forms (BEM)
│   │   └── [page].css              # Styles loaded only on that specific page
│   └── js/
│       ├── core/
│       │   ├── api.js              # Central fetch() wrapper and error handling
│       │   ├── bus.js              # [On-demand only] Shared EventTarget for live feature events
│       │   └── state.js            # [On-demand only] Shared state when a page needs it
│       ├── ui/
│       │   └── layout.js           # Shared Light-DOM <site-header>/<site-footer> & toast logic
│       ├── features/               # [On-demand only] Isolated heavy custom features
│       │   └── [feature]/          # index.js + optional style.css
│       └── pages/
│           └── [page].js           # Logic loaded only on that specific page
└── src/                            # Backend Cloudflare Worker (excluded via .assetsignore)
    ├── worker.js                   # Thin route dispatcher (/api/*, /ws/*, dynamic SEO routes)
    ├── lib/
    │   └── response.js             # JSON helper enforcing API security/no-store headers
    ├── routes/                     # General API endpoint modules
    ├── features/                   # [On-demand only] Backend routes for heavy custom features
    │   └── [feature]/
    │       └── routes.js
    ├── db/
    │   ├── schema.sql              # Full current snapshot of D1 database tables
    │   └── migrations/             # Incremental D1 migrations (0001_init.sql, etc.)
    └── objects/                    # [On-demand only] Durable Objects for live WebSocket rooms
```
