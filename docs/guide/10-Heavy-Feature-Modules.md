### 10. Heavy Custom Feature Modules (Zero-Bloat Architecture)

Use this pattern whenever building large, app-like custom features directly in raw code (e.g., courses/LMS, live messaging, review & filtering engines, booking systems, notifications, or interactive readers).

#### 1. Strict Folder Isolation
* Keep every heavy custom feature completely self-contained so AI edits to one feature never break unrelated pages:
  * **Frontend:** `public/assets/js/features/<feature-name>/` (`index.js`, optional helper modules, optional `style.css` wrapped in `@layer features`)
  * **Backend:** `src/features/<feature-name>/` (`routes.js`, optional helpers, plus a numbered migration in `src/db/migrations/`)
* Mount backend routes cleanly in `src/worker.js` by URL prefix (e.g., `/api/reviews/*` → `src/features/reviews/routes.js`).

#### 2. On-Demand Lazy Loading (Zero Homepage Bloat)
* Never load heavy feature JS or CSS globally on pages that do not use that feature.
* Mark feature mount points in HTML with a data attribute (`<section data-feature="reviews" data-entity-id="42"></section>`) and reserve `min-height` in CSS to avoid layout shift.
* Dynamically load the feature via native ES Module `import()` only when its mount element exists in the DOM (or when the user clicks to open it, e.g., a chat drawer):
```js
const el = document.querySelector('[data-feature="reviews"]');
if (el) {
  const { mount } = await import('/assets/js/features/reviews/index.js');
  mount(el, { api });
}
```
* If a feature has its own `style.css`, load it only on pages using that feature (via `<link rel="stylesheet" href="/assets/js/features/reviews/style.css">` or lazily on demand).

#### 3. Clean `mount` Lifecycle (On-Demand `unmount`)
* Every feature's `index.js` exports `mount(rootEl, ctx)` and uses `AbortController` for cancelling stale `fetch()` calls (like live search) and closing any temporary modal/WebSocket resources.
* **On-demand `unmount()` only:** On standard multi-page HTML sites, page navigation resets JS memory automatically—do not add empty `unmount()` boilerplate on Day 1. Return an `unmount()` cleanup function (calling `ac.abort()`, clearing timers, and closing WebSockets) only for features that dynamically open/close or swap views without a page reload.

#### 4. Zero Cross-Feature Imports (On-Demand Event Bus)
* Features must **never** import files directly from another feature's folder (e.g., `features/reviews/` must never import from `features/notifications/`).
* Import shared utilities only from root-absolute core paths (`/assets/js/core/api.js`).
* **On-demand `core/bus.js`:** Do not pre-scaffold `core/bus.js` until a single page actually hosts multiple live features that need to react to each other. When needed, create a tiny shared `EventTarget` (`export const bus = new EventTarget();`), pass it in `ctx`, dispatch native `CustomEvent` messages, and document the event names in `CONTRACTS.md`.
* **Security Boundary:** Client event-bus messages carry UI state notifications only—never authorization or trust decisions. All permissions and mutations are still enforced server-side in `src/features/<name>/routes.js`.
