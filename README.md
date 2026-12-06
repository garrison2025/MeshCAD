# 3D Convert Lab (MeshCAD repository)

V2.2 development preview — browser-local 3D/CAD tools (64 active preview routes, 64 total candidates). **Not a finished production release.** No ads, account, database, paid conversion API or cloud file processing.

**Current capability and acceptance record:** [docs/current-acceptance.md](docs/current-acceptance.md). The older scope and redesign notes below are historical. [Machine-readable production gates](data/release-gates.json) remain blocked.

## Build
Node.js 22; `npm ci --ignore-scripts`, `npm test`, `npm run build`. Cloudflare Pages build command `npm run build`, output directory `dist`. Preview is noindex via HTML and headers; no production sitemap.

## Scope
64 candidate SEO routes in data/routes.json (public metadata only, no private Semrush evidence). Preview builds only actual implemented tasks listed in src/capabilities.mjs. Geometry-only adapters for STL/OBJ/3MF/GLB/glTF/mesh PLY, STEP/IGES tessellation, SVG filled-path extrusion, raster relief. Faceted STEP export including bounded separated closed solids, mesh cleanup and transform/undo, approximate measurements, batch ZIP, local report and PNG, meshoptimizer geometry simplification, explicit in-memory workflow switching. The path viewer supports bounded planar G2/G3 arcs; G-code-to-STL remains linear-only approximate deposition. No claims of full CAD feature recovery, manufacturing validity, general materials/animation compatibility, arbitrary point clouds, complete repair or proprietary format compatibility. See current acceptance for supported static formats, texture preservation, encoded compression, bounded Boolean operations, point-only PLY, G-code and FBX. Scoped OpenSCAD engineering distribution has been verified; production launch remains blocked. Unimplemented candidates are not generated. No production ads or third-party runtime dependencies.

## UI references (not copied)
Shapr3D adaptive selection/tool layout and modeling space (https://support.shapr3d.com/hc/en-us/articles/7873880676508-Shapr3D-modeling-space); Onshape compact toolbars and view navigation (https://cad.onshape.com/help/Content/View/view_navigation_and_the_view_cube.htm); PrintNexus local-first converter flow (https://printnexus.io/tools/stl-to-step). Original dark workspace, responsive tool catalog, geometry viewport and inspector.

## Release gates
All 44 primary product goals and chosen specialist routes need real formats, precise loss warnings, independent read-back, mobile and browser testing, accessibility, license compliance (including OCCT corresponding source/relinking), safety and no file exfiltration. Production indexing requires a verified domain, canonical/sitemap, genuine content, correct contacts, and functional acceptance. Ads require separate isolation and consent review. Monthly CI checks only; no untested automatic release. Full verification triggers on main and PRs to main; audit-only branches use their explicitly scoped workflows. [OCCT project source](https://github.com/garrison2025/MeshCAD/releases/tag/occt-project-source-7.6.1-2026-12-05) is publicly available, while engine audit pairs are retained unpublished. Final distribution remains blocked. Research status remains PENDING_NEW_ENTRANT_VALIDATION.

## Studio UI redesign (2026-12-04)
Task-specific conversion-first and viewport-first layouts; compact searchable tool library, real input/output format state, collapsed advanced settings, in-memory handoff, original animated CAD blueprint empty state, responsive drawer and light/dark themes. Design references: Shapr3D contextual tools (October 2026 update), Convert3D quickstart and PrintNexus tool catalog. The early redesign had 43 preview routes; current release registry has 64 preview routes in the unchanged 64-candidate registry. See the current acceptance record. No new runtime dependencies or advertising; preview remains noindex.

## Solid operations
Manifold 3.5.5 (Apache-2.0), browser-local dedicated worker. Closed, positively oriented STL operands, real union/difference/intersection and capped axis-aligned cuts. Empty/invalid output rejected; split volume and STL round-trip checks. This does not provide general self-intersection certification or independent manufacturing acceptance.

## Confirmed site identity
Brand: 3D Convert Lab. Intended canonical origin: https://3dconvertlab.com. Owner-provided contact: contact@3dconvertlab.com (owner verified delivery on 2026-12-06). Public apex preview observed on 2026-12-06; www DNS missing at audit time. 64 live tool paths, 245/245 exact public files and 12 format aliases verified in run 47591672106. No production indexing, host redirects or ads are authorized by this change. Original V2.2 route registry remains intact; public brand metadata is projected during build.

## Monthly SEO and hosted audit
The existing monthly GitHub workflow chooses preview or explicitly approved production from data/release-gates.json. Preview checks exact public files, held sitemap/ads paths and all format aliases. Authorized ad-free production checks exact release-dist files, the approved canonical whitelist, sitemap, robots, held non-indexable HTML, security headers and one-hop www/Pages.dev 301 redirects preserving path and query. These are HTTP checks, not actual search indexing or proof of crawler identity. Cloudflare Pages must publish release-dist only after explicit release approval; keep dist for preview until then. Never deploy test-artifacts/seo-candidate. The monthly task never changes hosting or index settings.
