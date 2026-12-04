# Current acceptance (2026-12-04)
Supersedes historical capability descriptions in release-status.md and early README sections; historical records retained for provenance.

## V2.2 acceptance snapshot

The last verified engineering build in this snapshot is [`e4d5cd5`](https://github.com/garrison2025/MeshCAD/commit/e4d5cd5402cc43646d85935bdceb87f84185d90b). Its [main verification run](https://github.com/garrison2025/MeshCAD/actions/runs/47360212102) passed all 77 unit tests, independent readback of 20 STEP solids and one DXF, and a 163-file local rollback. It generated 61 actual preview routes from 64 candidates. Ellipsoid and through-hole torus fixtures qualify bounded faceted edge collapse only; unrestricted curved remeshing and manufacturing suitability are not certified.

The [exact preview archive](https://github.com/garrison2025/MeshCAD/actions/runs/47360212102/artifacts/15854856084) is a temporary Actions artifact (expires 2026-12-11 at 15:05 UTC). Its observed SHA-256 is `1754c56767d4b91ed31f1faae538d4b588eca64a271d586dd8febc29eb29535d`. The archive passed a loopback HTTPS dress rehearsal with 160 HTTP files compared byte-for-byte, six true 404s, STEP alias and four Worker policy checks. The 163-file rollback and 160-file HTTP comparison are different checks. This rehearsal is not evidence of a Cloudflare deployment. Use a newer verified archive if the deployed revision differs or the artifact has expired.

Release stays blocked. No authorized, revision-matched preview origin has yet been verified; Android/iOS physical device checks are NOT_RUN, and neither paired engine source artifact is durable public distribution or licensing signoff.

- 61 static preview routes: actual local format fixtures, outputs/readback, responsive 390px, native STEP/IGES/DXF and FBX reader checks. No general manufacturing certificate. Run 47285919861 and later successful exact commits.
- Core static GLB/glTF source textures, UVs and nodes; local diffuse OBJ/MTL/PNG/JPEG conversion; source material viewport and Meshopt Float32 geometry-only encode/decode. Bounded texture/scene preflight. Run 47286867884.
- CAD source tessellated group hierarchy, connected part explode/isolate, PLY point view, geometry operations and bounded contact/repair. Exact CAD feature recovery, arbitrary native hierarchy export, general self-intersection repair not claimed.
- Three SCAD candidate workbenches pass true upstream WASM compile, parameter edit, file download, diagnostics, cancellation and 390px layout. Run 47287536103. Not in dist; corresponding source and distribution review remain blocked.
- Separate-origin advertising candidate passed browser probes and actual download in run 47287774941 (isolation step). No real advertising loaded; live deployment/CMP not accepted.
- Public preview is noindex, no canonical/sitemap and no ad scripts. A machine-readable release gate blocks production mode. Local static rollback and full artifact inventory are tested separately; no hosted rollback claim.
- V2.2 Markdown is the approved implementation basis. Private 547-row assignments and related independent US SERP evidence are separate audits, not a new global blocker for engineering preview. No production domain, mailbox or index verification. Market status PENDING_NEW_ENTRANT_VALIDATION.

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

Before a hosted run, verify the ZIP digest against its Actions metadata and use the extracted build from the deployed revision. Record the hostname, revision, artifact ID, observed digest, check time and verifier output separately. A passing remote run is HTTP parity evidence only. It does not certify a physical device, search indexing, advertising, or an actual Cloudflare rollback.

## Main verification update (2026-12-05, UTC+8)
Main revision [28a881c](https://github.com/garrison2025/MeshCAD/commit/28a881c218046e0e11bc7f96e1926b3d8a5d717d) passed [run 47419021893](https://github.com/garrison2025/MeshCAD/actions/runs/47419021893): 79/79 unit tests, 61 real input route fixtures and 390px overflow checks, 20 independent STEP solid checks, independent DXF/FBX and auxiliary outputs, 61 unique metadata sets, 183 guide sections, 122 FAQ questions and 60 reserved-host provisional canonicals. The Cloudflare check reported successful deployment at https://7ebd1804.meshcad.pages.dev/; byte-for-byte hosted parity is still NOT_RUN. Main CI reported fflate 0.8.2 moderate denial-of-service advisory GHSA-px8p-9vwx-vf98; the previous high-only threshold did not fail the job. The security candidate pins 0.8.3, explicitly rejects ZIP64 and malformed extra fields and raises the audit threshold to moderate. These candidate changes require an exact-commit passing regression before merge. No physical device, durable license distribution, search indexing or live ad approval is inferred.

## Hosted reproducibility audit (2026-12-05 UTC+8)
The exact main artifact 15885942393 from 28a881c passed SHA-256 verification in run 47439586327. Cloudflare returned a normal 308 for /licenses/runtime-notice.html; a strict single-hop same-origin extensionless verifier passed its unit tests in run 47439829418, then found unequal samples/manifest.json bytes. Run 47440024968 diagnosed exactly one differing sample manifest entry: original.3dm, both files 7916 bytes; the remote sample matched the remote manifest, but the tested artifact SHA differed. This is a reproducibility defect, not evidence of malicious content. The candidate pins the original generated sample from the verified artifact, tests geometry and checks cross-time-zone sample generation. Exact parity must be rerun after this candidate has passed and is deployed. No waiver for differing bytes, physical devices or production approval.

## Verified December 5 updates (UTC+8)
- PR #11 merged as fd8568a; run 47439420546 passed 82/82 tests and zero known runtime npm audit findings after fflate 0.8.3 and ZIP64 fail-closed regression.
- PR #12 merged as 4c74042; exact candidate 69e85b3 run 47440304388 passed 84/84 tests, sample manifest reproducibility across time zones and all 61 original route fixtures. Hosted audit [47441058622](https://github.com/garrison2025/MeshCAD/actions/runs/47441058622) matched all 160 static HTTP files, six expected 404s, alias and security headers at https://bce8b713.meshcad.pages.dev/ against artifact 15897046953 (sha256 05d10751c77e90a77312a0b95bd81d6459041403bbcef4046522d184c9b00f40). This is immutable candidate parity, not a later main deployment or rollback.
- PR #13 merged as 4c23afc, two complete regressions succeeded; bounded planar G-code G2/G3 viewer and failed-import clearing, linear-only reconstruction retained.
- PR #14 merged as 53ee686; [run 47441534449](https://github.com/garrison2025/MeshCAD/actions/runs/47441534449) passed 86 unit tests and independent native checks of 24 STEP files (including four additional files with two solids each), one DXF, 61 original route inputs and zero known runtime npm audit findings. Disjoint bounding boxes and consistent winding required; no cavity or general assembly reconstruction.
- Source audit inventories from 0ef7485 incorporated as evidence only. OpenSCAD linked-library list, pinned audit font, OCCT compiler-input inventory recorded; no binary switch, final license clearance, or durable public source distribution approved.
- All nine workflow action references pinned to official Node24 releases; full dev/runtime moderate audit and monthly read-only hosted parity added as candidates. Actual exact-head CI and the main alias check still require execution; notifications depend on repository account settings.
