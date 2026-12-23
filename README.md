# MACEROV · Interactive Development Journey

Public showcase webpage for the MACEROV underwater robot (ROV/AUV) project. The page
walks through the vehicle's development journey as a scroll-driven 3D experience: the
hero and glance sections introduce the craft, then specs, propulsion, core, exploded-view,
and inspection sections reveal it stage by stage, alongside an evolution timeline
(v1–v4) showing how the design matured.

The 3D model is a single GLB asset rendered in real time; no build step or bundler is
required to run or publish the site.

## Tech

- [three.js](https://threejs.org/) (vendored ES modules, loaded via an import map)
- [Lenis](https://github.com/studio-freight/lenis) for smooth scrolling (vendored)
- Vanilla HTML/CSS/JS, Google Fonts (Inter, Space Grotesk, IBM Plex Mono)

## Repository layout

```
index.html      page structure and sections
styles.css      all styling and responsive layout
app.js          three.js scene, scroll choreography, section interactions
assets/         textures, evolution timeline images (webp), rov.glb model
vendor/         three.js modules and lenis.min.js
dist/           ready-to-publish copy of the site (deployed as-is)
serve.py        local preview server with correct MIME types
```

## Run locally

Python 3 required.

```
python serve.py
```

Open http://127.0.0.1:8080/ in a browser. The server sets the MIME types that ES
modules, GLB models, and WebP images need, so it is the recommended way to preview
locally instead of opening `index.html` directly from disk.

## Deployment

The site is static. The published copy lives on the `gh-pages` branch (contents of
`dist/` at the branch root), and GitHub Pages serves it from there. Any static host
(Netlify, Cloudflare Pages) works equally well; `dist/_headers` contains caching and
MIME header rules for those hosts.

After changing files in the working tree, refresh `dist/` to match, then republish the
`gh-pages` branch with the updated `dist/` contents.

## Credits

Built for the MACEROV team. CAD geometry exported from the team's STEP model
(`ROV_MAN_METAL_SHARP.step`, not stored in this repository because of its size).
