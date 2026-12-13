### 07. SEO, Accessibility & Maintenance Rules
#### 1. Technical SEO Foundations
* Every public HTML page must include a unique `<title>`, `<meta name="description">`, canonical `<link rel="canonical">`, and Open Graph tags (`og:title`, `og:description`, `og:image`).
* Include valid `robots.txt` and `sitemap.xml` files at the repository root on all public-facing websites.
* Use clean semantic landmarks (`<header>`, `<nav>`, `<main>`, `<article>`, `<footer>`) and a single `<h1>` per page. Keep primary SEO text in static HTML—never hide main copy behind client-side JS rendering.

#### 2. Media & Layout Stability (Zero CLS)
* Serve images in modern formats (WebP or AVIF) compressed under 150 KB where practical, stored in `assets/img/`.
* Include explicit `width` and `height` attributes on every `<img>` tag and `loading="lazy"` on below-the-fold images (use `fetchpriority="high"` on the main hero image only).
* Reserve explicit `min-height` on shared `<site-header>`, `<site-footer>`, and lazy-loaded feature containers (`[data-feature]`) so the page never jumps during load.

#### 3. Accessibility & Keyboard Usability
* Every interactive control must use semantic `<button>` or `<a>` tags—avoid clickable `<div>` elements.
* Maintain clear `:focus-visible` outlines for keyboard users, descriptive `alt` text on meaningful images, and readable color contrast (WCAG AA minimum) against gradients or glass surfaces.

#### 4. Long-Term Maintenance & Safe Updates
* **Git Checkpoints:** Commit working changes with clear labels (e.g., `feat: add review filters`) before starting a new feature so you can roll back cleanly if an AI edit goes wrong.
* **Database Backups:** Export D1 backups (`wrangler d1 export`) before running destructive schema changes or data migrations.
* **Asset & Contract Hygiene:** Remove unused CSS rules, orphaned JS modules, obsolete feature folders, and unreferenced R2 uploads during periodic cleanups, and keep `CONTRACTS.md` and `src/db/schema.sql` aligned with the live codebase.
