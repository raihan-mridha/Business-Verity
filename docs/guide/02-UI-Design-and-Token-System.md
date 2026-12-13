### 02. UI Design & Token System Rules
#### Design Philosophy & Fidelity
* Default to **faithful reproduction** of existing UI layouts and exact hex colors rather than unsolicited creative redesigns.
* Favor clean, minimalist interfaces with generous whitespace, crisp readable typography, subtle soft gradients, and clean layered surfaces.
* **Performance-safe glassmorphism:** Treat frosted glass (`backdrop-filter: blur(...)`) as an **optional accent only** (e.g., sticky header or modal backdrop). Never stack `backdrop-filter` across repeating scrollable feed cards, as it causes GPU lag and dropped frames on mobile devices.
* Avoid common "generic AI" clichés: do not use default purple-blue gradients, repetitive 3-column icon-box grids, heavy black drop shadows, or decorative stock emoji lists.

#### Design Tokens (`tokens.css`)
* Define all brand colors, surface backgrounds, borders, shadows, border radii, font sizes, and spacing scales as CSS Custom Properties (`--var-name`) inside `public/assets/css/tokens.css`.
* **No rogue hex codes:** Never write raw hex or RGB color values inside component or page stylesheets—reference variables from `tokens.css` instead.
* Use modern CSS features (`display: grid`, `display: flex`, `clamp()` for fluid typography, `@container`, and `:has()` for parent-state styling) before writing JavaScript for visual states.
