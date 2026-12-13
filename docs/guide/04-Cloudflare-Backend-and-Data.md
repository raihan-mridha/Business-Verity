### 04. Cloudflare Backend & Data Rules
#### Workers with Static Assets (`wrangler.jsonc`)
* Serve all static HTML, CSS, JS, fonts, and images from the repository root (`.`) using Cloudflare Workers Static Assets so static traffic incurs zero Worker request charges, and protect non-static files (`src/`, `docs/`, `AGENTS.md`, `CONTRACTS.md`, `wrangler.jsonc`, dotfiles) with a root `.assetsignore` file.
* Configure `run_worker_first` to route **only** backend paths (`/api/*`, `/ws/*`)—plus any specific database-driven public SEO prefixes (e.g., `/courses/*`, `/business/*`)—to `src/worker.js`:
```jsonc
{
  "name": "project-name",
  "main": "./src/worker.js",
  "compatibility_date": "2026-12-13",
  "assets": {
    "directory": ".",
    "binding": "ASSETS",
    "not_found_handling": "404-page",
    "run_worker_first": ["/api/*", "/ws/*"]
  }
}
```
* **Cost Warning:** Never set `run_worker_first: true` or include `"/*"` in `run_worker_first`—doing so routes every static file through the Worker and causes unnecessary billed Worker invocations.

#### Dynamic Public SEO Pages (Bridging Static Assets & D1)
* For database-driven public pages that require unique `<title>`, Open Graph previews, and crawlable SEO text (such as `/courses/slug` or `/business/slug`), add that specific route prefix to `run_worker_first` and inject the dynamic metadata and initial HTML server-side via **`HTMLRewriter`** (transforming a static shell from `env.ASSETS.fetch(...)`) or a lightweight Worker HTML template, paired with edge caching (`Cache-Control: public, s-maxage=...`).
* Reserve client-only `fetch()` rendering strictly for private or authenticated dashboards (e.g., `/admin`, `/account`) where SEO is not needed.

#### Thin Router & Consistent API Responses
* Keep `src/worker.js` under ~100 lines as a clean URL dispatcher; place feature logic inside `src/routes/` or `src/features/<name>/routes.js`.
* **API Response Helper (`src/lib/response.js`):** Because `_headers` never applies to Worker responses, every `/api/*` endpoint must return through a shared `jsonResponse(data, status = 200)` helper that automatically sets:
  * `Content-Type: application/json; charset=utf-8`
  * `X-Content-Type-Options: nosniff`
  * `Cache-Control: no-store`

#### D1 Database Hygiene & Safe Migrations
* **D1 SQL Security:** Always use parameterized queries (`env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(userId)`). Never concatenate user input into SQL strings.
* **Incremental Migrations:** Never re-run `CREATE TABLE` directly against a live database. Create numbered migration files inside `src/db/migrations/` (e.g., `0001_init.sql`, `0002_reviews_feature.sql`) and apply them via `wrangler d1 migrations apply`.
* **Schema & Contract Tracking:** Whenever adding a migration, update both `src/db/schema.sql` (full current table snapshot) and `CONTRACTS.md` (column names and API payload shapes) in the same step.
* **Write Optimization:** Minimize unnecessary D1 row writes. Never write individual keystrokes or rapid chat messages directly to D1 on every event.

#### R2 Media & File Uploads
* Enforce strict server-side file size limits and MIME-type allowlists (never trust client-supplied filenames or extensions).
* Save uploaded objects under server-generated **UUID keys** (e.g., `uploads/${crypto.randomUUID()}.webp`) rather than raw user filenames.
* **Stream directly to R2** (`await env.BUCKET.put(key, request.body, { httpMetadata: { contentType } })`)—never buffer whole file uploads into Worker memory (`arrayBuffer()`), to stay safely under Cloudflare's 128 MB Worker memory limit.

#### Real-Time Rooms (WebSockets + Durable Objects)
* For live classrooms, chat, or interactive rooms, use **Cloudflare Durable Objects** with the **Hibernation WebSocket API** (`state.acceptWebSocket(ws)`).
* Keep active room state in Durable Object memory/storage during the live session and batch-save important logs/scores to D1 periodically or when the session ends.
