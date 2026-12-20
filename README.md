# CHAHAT — Interactive 3D Portfolio

An immersive, continuous 3D personal portfolio built with React, Vite, Three.js, React Three Fiber, Drei, GSAP + ScrollTrigger, Framer Motion, and Tailwind CSS.

## Quick Start

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Customising Your Content

All personal content, projects, experience highlights, MUN roles, achievements, skills, and placeholder contact links are stored in one editable file:

- [`src/data/portfolio.js`](src/data/portfolio.js)

Replace the placeholder Email, LinkedIn, and GitHub links in the `CONTACT` object whenever ready, and add project repository/live URLs or confirmed technologies inside `PROJECTS`.

## Replacing Your Photo

The optimised portrait used in the **About** section lives at:

- `public/images/chahat-portrait.jpg`

(Generated from the original photo kept in the workspace folder.)

## 3D Journey Overview

- **Home** — Floating geometric energy structure with illuminated edges & gyroscopic rings
- **About** — Neural network constellation, wireframe globe, code slabs & sound waves alongside Chahat's portrait
- **Projects** — Interactive **Nudge AI** Opportunity Graph & **MargSync** miniature 3D city transit grid
- **Experience** — Floating diagonal 3D timeline spine
- **MUN Chronicles** — Diplomatic 3D globe, UN-style conference ring & illuminated podium microphone
- **Achievements** — Floating glass credential monoliths
- **Skills** — Interactive 3D skill constellation synced with category filters
- **Contact** — Concentric glowing blue portal

Signature thin electric-blue branching lightning arcs trigger briefly when crossing section transitions. Respects `prefers-reduced-motion` and provides a graceful WebGL fallback.
