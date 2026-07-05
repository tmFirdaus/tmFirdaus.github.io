# Trosdi — 3D Portfolio Website

An interactive developer portfolio with a Three.js 3D hero (mouse-reactive particle
galaxy + floating wireframe geometry), scroll-triggered animations, 3D-tilting
project cards, and a typing effect. Pure HTML/CSS/JS — **no build tools required**.

## Run it

Just double-click `index.html`, or host the folder anywhere
(GitHub Pages, Netlify, Vercel, Cloudflare Pages).

## Customize — search for `EDIT ME`

All the placeholders are marked with `EDIT ME` comments:

| What | Where |
|---|---|
| Your name & page title | `index.html` — `<title>`, `.hero-name`, `.nav-logo`, footer |
| Rotating roles under your name | `script.js` — the `roles` array in `initTyping` |
| About-me story | `index.html` — `#about` section |
| Stats (years, projects…) | `index.html` — the `data-count` attributes on `.stat-number` |
| Skill chips | `index.html` — `#skills` section, each `<li>` is one chip |
| Projects | `index.html` — `#projects` section, duplicate a `.project-card` per project |
| Email & social links | `index.html` — `#contact` section |
| Accent colors | `style.css` — the `--accent*` variables in `:root` |

## Structure

```
portfolio/
├── index.html   # content & sections
├── style.css    # dark theme, layout, animations
└── script.js    # Three.js scene + all interactions
```

## Deploy to GitHub Pages (quickest)

1. Create a repo named `<your-username>.github.io`
2. Push these three files to it
3. Your site is live at `https://<your-username>.github.io`

## Credits / tech

- [Three.js](https://threejs.org/) (r128, loaded from CDN) for the 3D scene
- Google Fonts: Space Grotesk, Inter, JetBrains Mono
- Respects `prefers-reduced-motion` and pauses 3D rendering when scrolled away
