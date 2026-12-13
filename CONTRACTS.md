# Project Contracts (`CONTRACTS.md`)

Keep this 1-page map synced whenever you add or rename a D1 column, `/api/*` payload field, or `data-feature` / `CustomEvent` name.

## 1. D1 Database Tables & Columns
*(Add tables as you create migrations in `src/db/migrations/`.)*

## 2. API Endpoints & JSON Shapes (`/api/*`)
* `GET /api/health` → `{ "ok": true }`

## 3. Feature Mount Points & Custom Events
*(Document `[data-feature]` hooks and `core/bus.js` event names only when used.)*
