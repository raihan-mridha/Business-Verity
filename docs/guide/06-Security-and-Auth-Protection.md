### 06. Security & Auth Protection Rules
#### 1. Never Trust the Browser (Server-Side Auth & CSRF Protection)
* Validate every session token, user role, and resource ownership check inside `src/worker.js`, `src/routes/*.js`, or `src/features/*/routes.js`.
* Do not trust `userId`, `isAdmin`, `price`, or `role` values sent inside a client JSON request body—derive the authenticated user strictly from a verified `HttpOnly` session cookie (`Secure; SameSite=Lax`) or signed bearer token.
* **CSRF Protection:**
  * Never use `GET` for state-changing actions—make logout a `POST` request (`/api/logout`), never a clickable `GET /logout` link.
  * On all cookie-authenticated `POST`, `PUT`, `PATCH`, and `DELETE` `/api/*` endpoints, verify that the `Origin` header matches your site's origin (or that `Sec-Fetch-Site` is `same-origin`) before executing mutations.

#### 2. Prevent XSS (Cross-Site Scripting)
* Render user-generated text (chat messages, reviews, names, comments) using `element.textContent` rather than `element.innerHTML`.
* If rich text or HTML rendering is strictly required, sanitize the string on the server before storing or rendering it.

#### 3. Secrets, Environment Variables & Safe R2 Uploads
* Store all API keys, webhook secrets, and signing salts in Cloudflare Worker Secrets (`wrangler secret put`) or `.dev.vars` locally.
* Do not hardcode secrets or API tokens inside frontend JavaScript, `wrangler.jsonc`, or Markdown guide files. Non-secret Cloudflare resource identifiers (such as D1 `database_id` or R2 `bucket_name`) belong in `wrangler.jsonc` for GitHub auto-deploys, but never in frontend JavaScript.
* **R2 Uploads:** Enforce server-side file size limits and MIME allowlists, store objects under generated UUID keys (never raw user filenames), and stream `request.body` directly to R2 (`env.BUCKET.put`) rather than buffering in Worker memory.

#### 4. Abuse & Bot Protection
* Protect public forms (contact, registration, review submission, login) with Cloudflare Turnstile verification on the backend before writing to D1.
* Enforce strict payload size limits and basic rate limiting on `/api/*` endpoints to protect D1 write quotas.

#### 5. Static Security, CSP, Caching Headers (`_headers`) & Root `.assetsignore`
* **Root `.assetsignore` Protection:** Because Cloudflare Workers Static Assets serves from the repository root (`"directory": "."`), every project **must** maintain a root `.assetsignore` excluding non-static repo, config, doc, and Worker files (`.git`, `.github`, `.gitignore`, `.dev.vars`, `.wrangler`, `AGENTS.md`, `CONTRACTS.md`, `README.md`, `docs`, `src`, `wrangler.jsonc`, `*.zip`) so backend code, local env files, and documentation are never deployed as public assets.
* Include a root `_headers` file in every Cloudflare Workers Static Assets project:
```text
/*
  X-Frame-Options: DENY
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Speculation-Rules: "/speculation.json"
  Content-Security-Policy: default-src 'self'; img-src 'self' data: https:; font-src 'self'; style-src 'self'; style-src-attr 'unsafe-inline'; script-src 'self'; connect-src 'self' wss:; frame-ancestors 'none'; base-uri 'self'; form-action 'self'

/speculation.json
  Content-Type: application/speculationrules+json

/assets/fonts/*
  Cache-Control: public, max-age=31536000, immutable

/assets/img/*
  Cache-Control: public, max-age=31536000, immutable
```
* **Caching Rule (No `Cache-Control` Under `/*`):** Do **not** set `Cache-Control` under `/*`. Cloudflare Workers Static Assets already sends `public, max-age=0, must-revalidate` with automatic `ETag` by default for HTML, CSS, and JS—adding it under `/*` causes Cloudflare to append duplicate conflicting `Cache-Control` headers onto `/assets/fonts/*` and `/assets/img/*`. Keep `immutable` strictly on fonts and images (and give replaced media new filenames).
* **Turnstile CSP Addition:** On projects using Cloudflare Turnstile, add `https://challenges.cloudflare.com` to `script-src` and add `frame-src https://challenges.cloudflare.com`.
* **Real-Time Media Note:** On voice, video, or live classroom projects, update `Permissions-Policy` to `camera=(self), microphone=(self), geolocation=()`.
* **Testing New Third-Party Embeds:** Temporarily use `Content-Security-Policy-Report-Only` in staging/dev to spot blocked domains in DevTools Console before tightening `Content-Security-Policy`.
* **API Routes Reminder:** `_headers` never applies to Worker `/api/*` responses—always set `X-Content-Type-Options: nosniff` and `Cache-Control: no-store` inside `src/lib/response.js`.
