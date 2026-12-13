# Project Contracts (`CONTRACTS.md`)

Keep this 1-page map synced whenever you add or rename a D1 column, `/api/*` payload field, or `data-feature` / `CustomEvent` name.

## 1. D1 Database Tables & Columns
*(Add tables as you create migrations in `src/db/migrations/`.)*

## 2. API Endpoints & JSON Shapes (`/api/*`)
* `GET /api/health` → `{ "ok": true }`

## 3. Feature Mount Points & Custom Events
* **Search & Mode Switcher (`public/assets/js/main.js`):**
  * `[data-search-switcher]` / `[data-search-mode="reviews" | "scam"]` — switches between Reviews & Ratings and brand-safe Check for Scam mode.
  * `[data-dropdown]` / `[data-dropdown-trigger]` / `[data-dropdown-label]` / `[data-dropdown-menu]` / `[data-dropdown-option="all" | "businesses" | "products"]` — custom accessible scope dropdown.
  * `[data-search-form]` / `[data-search-input]` / `[data-search-submit-label]` / `[data-results-section]` / `[data-results-panel]` — search execution and live results panel.
* **Modals & Delegated Actions (`public/assets/js/main.js`, `public/assets/js/ui.js`):**
  * `[data-action="open-breakdown"]` + `[data-business-id]` → opens `<dialog data-modal="breakdown">` (`[data-breakdown-title]`, `[data-breakdown-body]`).
  * `[data-action="open-review"]` → opens `<dialog data-modal="review">` (`[data-review-form]`, `[data-review-criteria]`, `[data-review-auto-score]`, `[data-review-red-flags]`, `[data-review-evidence]`, `[data-review-evidence-hint]`).
  * `[data-action="open-scam"]` → opens `<dialog data-modal="scam">` (`[data-scam-form]`).
  * `[data-action="close-modal"]`, `[data-action="clear-search"]`, `[data-toast]`.
