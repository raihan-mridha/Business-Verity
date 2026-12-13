### 09. Modern JavaScript Standards

#### 1. Modern ES2024+ Syntax & Clean Imports
* Use **Native ES Modules** (`<script type="module">`, `import` / `export`) with strict single-responsibility files and **root-absolute import paths** (e.g., `import { api } from '/assets/js/core/api.js';`)—avoid fragile `../../../` relative chains and avoid inline `<script type="importmap">` (which conflicts with strict CSP).
* **Strictly banned:** `var`, `document.write()`, `eval()`, `new Function()`, inline `<script>` blocks, inline HTML event handlers (`onclick="..."`, `onchange="..."`), jQuery, and legacy utility libraries (like Lodash or Moment.js).
* Default to `const`; use `let` only when a variable is genuinely reassigned.
* Prefer `async` / `await` wrapped in `try` / `catch` over nested `.then()` chains, and use optional chaining (`?.`) and nullish coalescing (`??`) for safe property access.

#### 2. Decouple JS from CSS (`data-*` Hooks)
* Never query or bind JavaScript behavior to BEM styling classes (e.g., avoid `document.querySelector('.btn--primary')`).
* Use explicit `data-*` attributes for all JS hooks (e.g., `data-action="open-modal"`, `data-modal-target="settings"`, `data-item-id="42"`), so redesigning CSS never breaks interactivity.

#### 3. Event Delegation & Memory Hygiene
* Use **event delegation** on a stable parent container (`listEl.addEventListener('click', (e) => { const btn = e.target.closest('[data-action]'); ... })`) instead of attaching individual listeners inside loops.
* Use `AbortController` to cancel stale `fetch()` requests (such as live search inputs) and to clean up event listeners or WebSocket subscriptions cleanly.
* Never leave orphan `setInterval` timers or unclosed WebSocket connections when switching views or closing modals.

#### 4. Native Web APIs First
* Use built-in browser APIs instead of writing or importing custom helper bloat:
  * **URLs:** `URL` and `URLSearchParams`
  * **Formatting:** `Intl.NumberFormat`, `Intl.DateTimeFormat`, `Intl.RelativeTimeFormat`
  * **Visibility & Sizing:** `IntersectionObserver` and `ResizeObserver` (never attach heavy scroll/resize listeners)
  * **Data & IDs:** `structuredClone()`, `crypto.randomUUID()`, `FormData`
  * **Dialogs & Popovers:** Native `dialog.showModal()` / `dialog.close()` and HTML Popover API

#### 5. Lightweight Type Clarity (JSDoc)
* Add brief **JSDoc** annotations (`@param`, `@returns`, `@typedef`) on exported functions in `public/assets/js/core/`, `public/assets/js/features/`, and `src/routes/` so both humans and AI understand exact data shapes without needing a TypeScript build step.
