# Current acceptance (2026-12-04)
Supersedes historical capability descriptions in release-status.md and early README sections; historical records retained for provenance.

- 61 static preview routes: actual local format fixtures, outputs/readback, responsive 390px, native STEP/IGES/DXF and FBX reader checks. No general manufacturing certificate. Run 47285919861 and later successful exact commits.
- Core static GLB/glTF source textures, UVs and nodes; local diffuse OBJ/MTL/PNG/JPEG conversion; source material viewport and Meshopt Float32 geometry-only encode/decode. Bounded texture/scene preflight. Run 47286867884.
- CAD source tessellated group hierarchy, connected part explode/isolate, PLY point view, geometry operations and bounded contact/repair. Exact CAD feature recovery, arbitrary native hierarchy export, general self-intersection repair not claimed.
- Three SCAD candidate workbenches pass true upstream WASM compile, parameter edit, file download, diagnostics, cancellation and 390px layout. Run 47287536103. Not in dist; corresponding source and distribution review remain blocked.
- Separate-origin advertising candidate passed browser probes and actual download in run 47287774941 (isolation step). No real advertising loaded; live deployment/CMP not accepted.
- Public preview is noindex, no canonical/sitemap and no ad scripts. A machine-readable release gate blocks production mode. Local static rollback and full artifact inventory are tested separately; no hosted rollback claim.
- Private 547 keyword assignment CSV and independent US SERP evidence missing. No production domain, mailbox or index verification. Market status PENDING_NEW_ENTRANT_VALIDATION.

## Latest independently verified results
- Run 47289558838: 48 unit tests, viewport texture pixels, approximate voxel reconstruction and undo, 503-file rollback. OCCT WASM exact Git blob, JS matches after CRLF normalization.
- Run 47290949908: used Three.js dependency closure (15 modules), 132-file rollback, full preview regression. Reduction of 371 files (73.8% by file count, not a byte-size or speed claim).
- Run 47291254995: original upstream OCCT JS/WASM substituted at the same paths, unchanged adapter, two successful STEP readbacks. Pinned source rebuild still separate.
- Run 47291912443: SCAD local multi-file editor maintains independent compile entry, edits companion and verifies changed STL dimensions; worker input checks repeated. Three SCAD pages remain internal only.

Current production blockers are authoritative in data/release-gates.json. A candidate test passing is not distribution approval. Monthly GitHub checks do not automatically upgrade packages or enable production.

## New license and geometry acceptance evidence
Run 47291255162: exact OCCT wrapper/kernel source retrieved, rebuilt with Emscripten 3.1.69 on Linux and substituted into the unchanged worker. Two actual STEP geometry readbacks passed. Original binary and rebuilt binary hashes differ; bit-identical reproduction is not claimed. Source and replacement notice plus OCCT LGPL exception are prepared for preview distribution; final distribution/legal review remains blocked. Run 47294324522: 53/53 unit tests and preview regression; run 47294324534: SCAD customizer and local compile tests. A new single-shell folded-vertex reconstruction fixture is included for separate qualification, not a general self-intersection repair guarantee.

- Run 47295444638: true single closed folded shell (one connected component with proper triangle crossings) approximately reconstructed, closed output and no detected crossings, 54/54 unit tests and full preview regression. Approximate only; no general accuracy guarantee.
- OpenSCAD source commit and six direct gitlinks are recorded in data/scad-source-evidence.json. The independent checkout workflow verifies these exact source trees and GPL COPYING; this is not complete corresponding-source acceptance.

## Hosted preview checks
The checked-in tool compares deployed files byte-for-byte with the verified preview artifact, then checks all three held SCAD routes, the deliberate absence of the sitemap and ads.txt, actual 404 handling, the STEP alias, and four worker security policies. The run must use the approved HTTPS preview hostname and the artifact built from the same deployed revision:

```sh
node scripts/verify-hosted-preview.mjs https://approved-preview-host.example dist
```

A passing remote run is HTTP parity evidence only. It does not certify a physical device, search indexing, advertising, or an actual Cloudflare rollback.
