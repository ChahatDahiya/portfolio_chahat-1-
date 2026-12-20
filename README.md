# CHAHAT — Interactive 3D Portfolio (HTML, CSS & Vanilla JS)

An immersive, continuous 3D personal portfolio built with plain **HTML**, **CSS**, and **vanilla JavaScript** (plus standalone local [Three.js](https://threejs.org/) `r169` for the WebGL universe background). No React, Vite, Tailwind, Node.js, or build step is required.

## How to Run

Simply double-click [`index.html`](index.html) to open it directly in any modern browser — or serve it with any static web server:

```bash
# Optional local server (Python)
python -m http.server 8000
```

Then visit `http://localhost:8000/`.

## Project Structure

- [`index.html`](index.html) — Semantic markup for all 8 sections, navigation, loader, inline SVG icons, and 3D fallback.
- [`styles.css`](styles.css) — Complete standalone CSS (glass panels, gradients, responsive layout, scrollbar, keyframes, reduced-motion rules).
- [`js/scene.js`](js/scene.js) — Vanilla Three.js 3D universe:
  - **Home** — Floating geometric energy structure with illuminated edges & gyroscopic rings
  - **About** — Neural network constellation, wireframe globe, code slabs & sound waves alongside Chahat's portrait
  - **Projects** — Interactive **Nudge AI** Opportunity Graph (with projected clickable labels) & **MargSync** miniature 3D city transit grid
  - **Experience** — Floating diagonal 3D timeline spine
  - **MUN Chronicles** — Diplomatic 3D globe, UN-style conference ring & illuminated podium microphone
  - **Achievements** — Floating glass credential monoliths
  - **Skills** — Interactive 3D skill constellation synced with category filters
  - **Contact** — Concentric glowing blue portal
  - Signature electric-blue branching lightning transitions on section boundaries
- [`js/script.js`](js/script.js) — Vanilla JS for the Blue Sun loader, smooth scroll navigation, active-section pill & progress bar, mobile drawer, project focus sync, skill cluster filtering, email copy button, and scroll reveals.
- [`js/three.min.js`](js/three.min.js) — Bundled standalone Three.js `r169` (MIT) so the site works offline and directly via `file://`.
- [`images/chahat-portrait.jpg`](images/chahat-portrait.jpg) — Portrait photo shown in the **About** section.

## Customising Content

Edit text, links, projects, experience, MUN roles, achievements, and skills directly in [`index.html`](index.html). To replace the portrait photo, overwrite `images/chahat-portrait.jpg`.
