# Project Contracts (`CONTRACTS.md`)

Keep this 1-page map synced whenever you add or rename a D1 column, `/api/*` payload field, or `data-feature` / `CustomEvent` name.

## 1. D1 Database Tables & Columns
*(Add tables as you create migrations in `src/db/migrations/`.)*

## 2. API Endpoints & JSON Shapes (`/api/*`)
* `GET /api/health` → `{ "ok": true }`

## 3. Feature Mount Points & Custom Events
* **Responsive Mobile Navigation (`assets/js/main.js`, `assets/css/components.css`):**
  * `[data-navbar]` (`data-nav-open="true" | "false"`) — sticky header navbar state container (`<= 68rem` collapses to a single row with drawer).
  * `[data-nav-toggle]` — `44×44px` menu/close button (`aria-expanded`, `aria-controls="primary-nav-panel"`).
  * `[data-nav-panel]` / `[data-nav-backdrop]` / `[data-nav-link]` — collapsible mobile menu drawer (`inert` when closed on mobile), dim backdrop, and auto-closing nav links.
* **Search & Mode Switcher (`assets/js/main.js`):**
  * `[data-search-switcher]` / `[data-search-mode="reviews" | "scam"]` — switches between Reviews & Ratings and brand-safe Check for Scam mode.
  * `[data-dropdown]` / `[data-dropdown-trigger]` / `[data-dropdown-label]` / `[data-dropdown-menu]` / `[data-dropdown-option="all" | "businesses" | "products"]` — custom accessible scope dropdown (`all` displays as `"All"`).
  * `[data-search-form]` / `[data-search-input]` / `[data-search-submit-label]` / `[data-trending-query]` / `[data-results-section]` / `[data-results-panel]` — search execution, trending quick-query buttons, and live results panel.
* **Single-Line 10-Criteria Ribbon (`assets/js/rating-showcase.js`, `assets/css/home.css`):**
  * `[data-rating-showcase]` — slim single-line ribbon directly below the hero showing 10 standalone primary-mint stars (`#00d797`) progressing 1-by-1 across the 10 review criteria.
  * `[data-star-strip]` / `[data-star-index="1..10"]` (`data-lit`) — 10 interactive standalone stars pausing and previewing their criterion on hover/tap/focus.
  * `[data-rating-score]` / `[data-rating-label]` (`data-swap`) — tabular `01/10`–`10/10` counter and smoothly cross-fading criterion name.
* **Expandable Pillar Cards (`assets/js/main.js`, `assets/css/components.css`):**
  * `[data-pillar-card]` (`data-open="true" | "false"`) — homepage pillar card container with mutually exclusive in-place description reveal.
  * `[data-pillar-toggle]` (`aria-expanded="true" | "false"`) — full-card button toggling its card open while closing any other open pillar card.
* **Featured Profiles Filter (`assets/js/main.js`, `assets/css/home.css`):**
  * `[data-profile-filter="all" | "businesses" | "products"]` — pill toggle buttons (`aria-pressed`) filtering featured profile cards.
  * `[data-profile-scope="businesses" | "products"]` — `.card-host` scope marker toggled via `hidden`.
* **Modals & Delegated Actions (`assets/js/main.js`, `assets/js/ui.js`):**
  * `[data-action="open-breakdown"]` + `[data-business-id]` → opens `<dialog data-modal="breakdown">` (`[data-breakdown-title]`, `[data-breakdown-body]`).
  * `[data-action="open-review"]` → opens `<dialog data-modal="review">` (`[data-review-form]`, `[data-review-criteria]`, `[data-review-auto-score]`, `[data-review-red-flags]`, `[data-review-evidence]`, `[data-review-evidence-hint]`).
  * `[data-action="open-scam"]` → opens `<dialog data-modal="scam">` (`[data-scam-form]`).
  * `[data-action="focus-scam-search"]` → switches hero search to `scam` mode and scrolls/focuses `[data-search-input]`.
  * `[data-action="close-modal"]`, `[data-action="clear-search"]`, `[data-toast]`.
