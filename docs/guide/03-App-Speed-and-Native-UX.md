### 03. App-Like Speed & Native UX Rules
#### 1. Smooth Cross-Document Page Transitions
* Include `@view-transition { navigation: auto; }` inside shared CSS (`reset.css`) so same-origin `.html` page navigations morph smoothly instead of flashing white.
* Assign matching `view-transition-name` properties to persistent elements (like headers or active cards) when smooth element continuity improves UX.

#### 2. Safe, CSP-Compatible Zero-Delay Link Loading (Speculation Rules)
* Never use inline `<script type="speculationrules">` inside HTML (it conflicts with strict `script-src 'self'` CSP and duplicates rules across pages).
* Instead, store rules in one static `speculation.json` file at the repository root and attach it via `Speculation-Rules: "/speculation.json"` in `_headers` (see `06-Security-and-Auth-Protection`).
* Default to **`prefetch`** globally on hover (`eagerness: "moderate"`), and restrict **`prerender`** strictly to explicitly listed public static routes so authenticated pages, analytics, or `/api/*` calls are never triggered prematurely:
```json
{
  "prefetch": [
    {
      "where": {
        "and": [
          { "href_matches": "/*" },
          { "not": { "href_matches": "/logout" } },
          { "not": { "href_matches": "/api/*" } },
          { "not": { "href_matches": "/admin/*" } },
          { "not": { "href_matches": "*\\?*" } }
        ]
      },
      "eagerness": "moderate"
    }
  ],
  "prerender": [
    {
      "urls": ["/", "/about", "/courses"],
      "eagerness": "moderate"
    }
  ]
}
```
* Always exclude `/logout`, `/api/*`, `/admin/*`, destructive actions, and dynamic query URLs (`?*`) from both prefetching and prerendering.

#### 3. Optimistic UI Updates & Submission Safety
* For interactive actions (sending a chat message, raising a hand, toggling a habit/like), update the DOM immediately on user click *before* awaiting the server response.
* If the API request fails, revert the UI state cleanly and show a brief non-blocking toast notification.
* **No Double-Submits & Clean States:** Always disable submit buttons and show a subtle loading/skeleton indicator while a `fetch()` request is in flight, and provide clear empty and error states for every dynamic list.

#### 4. Native Browser Elements First
* Use native HTML `<dialog>` for modals and popups (built-in backdrop, focus trapping, and Escape-key closing) instead of heavy custom modal scripts.
* Lock background scroll when a modal is open (`body:has(dialog[open]) { overflow: hidden; }`) and add `overscroll-behavior: contain;` on scrollable modals and drawers.
* Use native `<details>` and `<summary>` for accordions and FAQs, and the HTML Popover API (`popover`) for menus and tooltips.
* Load page-specific JS modules and heavy features only on the HTML pages that actually use them.

#### 5. Tactile Micro-Transitions & App-Like Polish
* Never leave buttons, tabs, toggles, or modals snapping abruptly between states. Apply short, consistent transitions (`150ms–220ms`, using shared easing tokens from `tokens.css`) on color, shadow, `transform`, and `opacity`.
* Give buttons subtle physical press feedback (`:active { transform: scale(0.98); }`) and set `touch-action: manipulation;` on interactive controls to remove mobile tap delay.
* Animate `<dialog>`, popovers, tab panels, and active tab indicators smoothly using GPU-composited properties (`transform`, `opacity`) and modern CSS `@starting-style` with `transition-behavior: allow-discrete` where supported.
