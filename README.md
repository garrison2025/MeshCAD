# MeshCAD Workbench

V2.2 development preview — browser-local 3D/CAD tools. **Not a finished production release.** No ads, account, database, paid conversion API or cloud file processing.

## Build
Node.js 22; `npm ci --ignore-scripts`, `npm test`, `npm run build`. Cloudflare Pages build command `npm run build`, output directory `dist`. Preview is noindex via HTML and headers; no production sitemap.

## Scope
64 candidate SEO routes in data/routes.json (public metadata only, no private Semrush evidence). Preview builds only actual implemented tasks listed in src/capabilities.mjs. Geometry-only adapters for STL/OBJ/3MF/GLB/glTF/mesh PLY, STEP/IGES tessellation, SVG filled-path extrusion, raster relief. Planar STEP export, basic mesh cleanup and transform/undo, approximate measurements, batch ZIP, local report and PNG, meshoptimizer geometry simplification, explicit in-memory workflow switching. No claims of full CAD feature recovery, manufacturing validity, materials, animation, point clouds, full repair, Boolean operations, texture/encoded compression, OpenSCAD, G-code, FBX or complex proprietary formats. Unimplemented candidates are not generated. No production ads or third-party runtime dependencies.

## UI references (not copied)
Shapr3D adaptive selection/tool layout and modeling space (https://support.shapr3d.com/hc/en-us/articles/7873880676508-Shapr3D-modeling-space); Onshape compact toolbars and view navigation (https://cad.onshape.com/help/Content/View/view_navigation_and_the_view_cube.htm); PrintNexus local-first converter flow (https://printnexus.io/tools/stl-to-step). Original dark workspace, responsive tool catalog, geometry viewport and inspector.

## Release gates
All 44 primary product goals and chosen specialist routes need real formats, precise loss warnings, independent read-back, mobile and browser testing, accessibility, license compliance (including OCCT corresponding source/relinking), safety and no file exfiltration. Production indexing requires a verified domain, canonical/sitemap, genuine content, correct contacts, and functional acceptance. Ads require separate isolation and consent review. Monthly CI checks only; no untested automatic release. Research status remains PENDING_NEW_ENTRANT_VALIDATION.
