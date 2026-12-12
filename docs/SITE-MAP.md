# Site map — tomiweb.pro

Astro writes `site/`, the Cloudflare static-assets directory. Each page lives at
`src/pages/<path>/index.astro` (the homepage is `src/pages/index.astro` and the
404 is `src/pages/404.astro`). Routes keep their trailing slashes.

- `src/layouts/Base.astro` supplies document metadata, shared chrome and scripts;
  `src/components/` contains the shared header and footer.
- `src/pages/public/` contains the projects index, 15 project pages, and the
  connections index and person pages.
- `src/pages/private/` contains the personal hub, biography and CV, blog and
  its four entries, and contact page.
- `src/scripts/app.js` registers Alpine behavior in `src/scripts/areas/`.
- `static/assets/` holds the unchanged CSS and spatial/timeline scripts.
  `static/compatibility/` is the standalone application copied verbatim.
  `static/robots.txt` and `static/sitemap.xml` are copied verbatim.
- `src/_partials/`, `src/assets/`, `src/compatibility/`, and the old HTML pages
  outside `src/pages/` are retained as the pre-migration source reference; Astro
  does not build them. Edit the Astro pages and `static/` for the live site.
- `tools/build.py` invokes Astro and can compare a clean build with `--check`;
  `tools/check-links.py` checks the generated output. `tests/no-shift.mjs` runs
  browser layout and interaction checks.
- `wrangler.jsonc` serves `./site` with trailing-slash and 404 handling.

The wiki anchors and links remain unchanged, including `#overview`, `#education`,
`#cognithor-origin`, `#stealthscale-origin`, `#compal-taiwan`,
`#studyking-origin`, `#ects-origin`, `#pchess-origin`, `#niqe-origin`,
`#activelearn-origin`, `#pixelquest-origin`, `#hardware`, `#homelab`, and
`#cv-builder`.
