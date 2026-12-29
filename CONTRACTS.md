# Project Contracts (`CONTRACTS.md`)

Keep this 1-page map synced whenever you add or rename a D1 column, `/api/*` payload field, or `data-*` / `CustomEvent` name.

## 1. D1 Database Tables & Columns
*(Add tables as you create migrations in `src/db/migrations/`.)*

## 2. API Endpoints & JSON Shapes (`/api/*`)
* `GET /api/health` → `{ "ok": true }`

## 3. Feature Mount Points & Custom Events
* **Hero Search & Mode Tabs (`assets/js/pages/home.js`):**
  * `[data-tabs]` / `[data-tab]` (`aria-pressed="true" | "false"`, `data-hint`) — toggles active search mode tab and updates input placeholder.
  * `[data-search-form]` / `[data-search-select]` / `[data-search-input]` — filters `[data-card]` profiles by category (`all` | `business` | `product`) and query text, then scrolls to `#profiles`.
* **Human-Checked Profiles & Score Scale (`assets/js/pages/home.js`):**
  * `[data-profile-filters]` / `[data-filter-type="all" | "business" | "product"]` (`aria-pressed="true" | "false"`) — filters profile cards in place.
  * `[data-profiles-grid]` / `[data-card]` (`data-type`, `data-name`) — uncluttered preview cards in three bands: identity (monogram, name, domain); verdict (`#00D797` score ring, numeric score, tier label, review count, and `#015255` score fill bar via `--score`); one detail (highest rated criterion when overall ≥ 7, otherwise the lowest).
  * `[data-profiles-empty]` — message shown when a search or filter matches no card.
  * `[data-scale-panel]` — 5-tier rating scale panel (`1–2.9` Poor through `9–10` Excellent) with proportional `#015255` score fill bars (`--level`).
