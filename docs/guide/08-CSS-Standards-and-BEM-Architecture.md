### 08. CSS Standards & BEM Architecture

#### 1. Strict BEM Naming Convention
* Use **BEM** (`block__element--modifier`) for all custom component and feature classes so class names stay predictable and self-documenting:
  * **Block:** Standalone component (`.card`, `.navbar`, `.modal`)
  * **Element:** Child tied to its block (`.card__header`, `.card__title`, `.navbar__link`)
  * **Modifier:** Visual or state variant (`.btn--primary`, `.card--featured`, `.is-open`)
* Never invent vague or numbered classes (e.g., `.top-box-2`, `.inner-wrapper-new`, `.left-div`).
* Never tie JavaScript logic to BEM styling classes—use `data-*` attributes for JS hooks instead.

#### 2. CSS Cascade Layers (`@layer`) & Zero `!important`
* Declare an explicit cascade order on line 1 of `public/assets/css/reset.css` (before any rules):
```css
@layer reset, tokens, layout, components, features, pages, utilities;
```
* Wrap every stylesheet's rules in its matching `@layer` block (`@layer tokens { ... }`, `@layer features { ... }`, etc.) so specificity stays flat and predictable.
* **Ban `!important`** in all normal stylesheets. Resolve override order cleanly through `@layer`.

#### 3. Modern Native CSS Only
* **Native CSS Nesting:** Use standard CSS nesting for block elements and pseudo-states, capped at **2–3 levels deep** to prevent specificity bloat.
* **Container Queries (`@container`):** Use container queries for reusable components and feature widgets so they adapt to their parent container rather than only the viewport width.
* **Logical Properties:** Prefer `margin-block`, `margin-inline`, `padding-block`, `padding-inline`, and `inset-inline` over physical `left`/`right`/`top`/`bottom` for cleaner responsive and RTL (e.g., Arabic) support.
* **Viewport & Overflow Stability:**
  * Use `dvh` / `svh` instead of `100vh` to prevent mobile address-bar jumps.
  * Set `scrollbar-gutter: stable;` on `html` so opening a `<dialog>` or modal never shifts the page horizontally.
  * Prevent sideways mobile wobble: set `min-width: 0;` on flex/grid children, `overflow-wrap: break-word;` on user-generated text, and `overflow-x: clip;` on `body` (never `overflow-x: hidden`, which breaks `position: sticky`).
  * Apply `text-wrap: balance;` on headings and `text-wrap: pretty;` on body paragraphs.
* **Motion Safety:** Always respect user accessibility preferences with `@media (prefers-reduced-motion: reduce)` and animate only GPU-composited properties (`transform`, `opacity`).

#### 4. Clean Focus Rings, Mobile Polish & Transition Tokens
* **No Square Tap or Click Boxes on Rounded Controls:**
  * Set `-webkit-tap-highlight-color: transparent;` on interactive elements (`button`, `a`, `[role="tab"]`, `summary`) in `reset.css` so mobile browsers never flash a sharp square box over rounded buttons.
  * Style keyboard focus strictly with `:focus-visible` (never `:focus` on mouse clicks), using a rounded ring (`outline` with `outline-offset: 2px` or a `box-shadow` ring) that follows the element's `border-radius`.
* **Touch-Safe Hover States:** Wrap `:hover` styles in `@media (hover: hover) and (pointer: fine)` so touchscreens never leave stuck hover styles after a tap.
* **No iOS Input Zoom:** Keep `<input>`, `<select>`, and `<textarea>` font-size at **`16px` minimum** on mobile so iOS Safari never auto-zooms the page when typing.
* **Clean Interactive Controls & Tap Targets:** In `reset.css`, set `font: inherit;` on all form controls and `user-select: none; cursor: pointer;` on buttons and tabs. Enforce a **`44×44px` minimum tap target** on all interactive controls (including icon and modal close buttons).
* **Consistent Transition Tokens:** Define reusable timing/easing tokens in `tokens.css` (e.g., `--duration-fast: 150ms;`, `--duration-base: 220ms;`, `--ease-out: cubic-bezier(0.2, 0.8, 0.2, 1);`) so buttons, tabs, and overlays share one cohesive motion feel.

#### 5. No AI-Drawn Graphics or Fake Artwork
* **Never** ask or allow AI to hand-code complex inline `<svg>` illustrations, scenes, avatars, or fake UI mockups.
* Use real compressed **WebP/AVIF** assets in `public/assets/img/` for photography/illustrations, and clean standardized icon sets (e.g., Lucide or Tabler SVG sprites) for UI icons only.
