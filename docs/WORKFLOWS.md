# Workflows — tomiweb.pro

## Build and verification

```sh
npm ci
npm run check
npm run build
python3 tools/build.py --check
python3 tools/check-links.py
npm run test:layout
npm run test:visual
npm run preview
```

`npm run dev` starts the Astro development server. The layout test uses
`/usr/bin/google-chrome` by default; set `CHROME_PATH` to another Chromium
executable if needed. It checks the homepage, projects, biography and contact
at 1440, 1024, 768, 390 and 320 pixels. The projects filter and CV selection
intentionally change page height while active; restoring the original selection
must restore section positions and document height.

`npm run test:visual` compares full-page screenshots at desktop (1440 px),
tablet (768 px), and mobile (390 px) sizes against `tests/golden/`. Every run
saves actual PNGs in `test-results/golden/`; failures also produce diff images
when dimensions match. Review intentional changes, then run
`npm run test:visual:update` to replace the reference PNGs. Both browser tests
honor `CHROME_PATH`.

`site/` is generated; do not hand-edit it. `python3 tools/build.py` remains a
compatibility wrapper for `npm run build`. Wrangler continues to serve `./site`.

## Editing

- Edit the route under `src/pages/`; shared document chrome lives in
  `src/layouts/Base.astro` and `src/components/`. The `title`, `description`,
  `nav`, and container props preserve the old page metadata and layout.
- The project index is now explicit markup in `src/pages/public/index.astro`.
  When adding a project, update its card, category counts and links there as
  well as its route and the curated homepage if appropriate.
- Update `static/sitemap.xml` when adding or removing an indexable route; keep
  `static/robots.txt` and `static/compatibility/` unchanged unless requested.
- The old HTML files outside `src/pages/` are historical references and do not
  feed the Astro build. Static CSS and the unchanged spatial and timeline
  scripts are served from `static/assets/`.
- Register interactive behavior in `src/scripts/app.js`. Preserve reduced-motion
  behavior, the existing CV print rules, and the standalone compatibility app.
- Keep the warm blonde theme, natural navigation labels, English copy, verified
  profile data, and existing privacy rules. The root `README.md` is frozen.

## StudyKing demo

Edit the demo in TomiWebPro/StudyKing on master under website/. The portfolio
page lives at src/pages/public/project/studyking/index.astro. Use npm run build
and npm run preview to see both. The build needs Git and network access.

The Sync StudyKing website action checks master every 15 minutes or on manual
dispatch. It updates studyking.lock (commit and website tree) only when that
directory changes. The push triggers Workers Builds. The Astro integration
builds the pinned website in a temporary directory, mounts it at
/public/studyking/ and records the tree in source.txt. CI checks the live tree
after allowing time for deployment. If it fails, check Workers Builds and
rerun the workflow after deployment.
