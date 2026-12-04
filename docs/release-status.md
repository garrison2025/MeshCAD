# V2.2 implementation status

Engineering preview only. All 64 planned routes are retained as a registry, not as public placeholder pages. The full 547 keyword assignments remain in the private original plan. Public source includes route-level metadata and related-route targets only. Full per-keyword editorial content/FAQ verification, canonical/sitemap, independent intent SERPs, actual indexing and ads are unverified.

## Open gates
- A01 preset output-specific behavior beyond basic tolerance and units.
- A02 complex independent STEP solid validation, self-intersection, coplanar merge and controlled simplification.
- A03 materials, assembly hierarchy, sectioning, exact CAD measurement, point-cloud support and synchronized comparison.
- A04 region operations, Boolean, cut/cap, local remeshing.
- A05 self-intersection, hole repair, orientation repair and independent validation.
- A06 model splitting and colors.
- A07 geometry simplification implemented; error, topology, texture and encoded compression acceptance still pending.
- A08 SVG holes/complex paths, silhouette modeling and multi-color output, advanced image controls.
- A09 curved lithophanes, frames, lights and fixtures.
- A10 SCAD WASM and GPL compliance.
- A11 G-code viewer/reconstruction.
- A12 robust malformed archive/large file/companion file and cancellation tests.
- A13 explicit in-memory mesh handoff implemented; full multi-file session and advertising isolation remain open.
- A14 route-specific real input samples and read-back proof.
- A15–A22 production licenses, deployment, SEO/GEO, content, aliases, conditional keywords and advertisements.

## Mesh operations update
Actual translate, origin centering, mirror with winding preservation, Z-bed placement, edge-connected component STL ZIP, winding repair, and explicitly confirmed isolated triangular gap fill implemented. Complex hole filling, Boolean, self-intersection, local remesh, plane cut/cap and independent manufacturing validation remain open. Existing route scope unchanged.

## Solid engine candidate
Manifold 3.5.5 (Apache-2.0), local isolated worker, actual union/difference/intersection and axis-aligned capped cuts with positive/negative/both output. Closed positive mesh prerequisites, empty result rejection, STL read-back and split volume checks. No general self-intersection certification; complex or nested-shell validation remains open. Initial branch verification passed (14 tests and browser Boolean/cut regression). Exact resolved lock added; pinned-build verification is separate.

## Local drawing and scene previews
Linear G-code and ASCII DXF path inspection, layer filters and playback; static geometry-only Collada read and OBJ export. No arcs in G-code, no machine simulation, no DXF blocks/bulges, no DAE external textures or animation. DAE export remains specialist gated for full materials/UV support. OpenSCAD requires reproducible GPL corresponding source and a verified distributable WASM build. All pages remain noindex.

## Advanced mesh and lithophane candidate
Simple planar 3–128 edge loops only; topology check rejects invalid fills, does not establish lack of intersections. Region deletion/refinement by triangle centroid, local smoothing with boundary/region locking, not adaptive quality remeshing. Bounded crossing scan detects proper non-coplanar nonincident crossings; coplanar/grazing/adjacent intersections remain untested. Flat/arc/cylinder closed lithophanes and approximate backlight thumbnail; spheres, accessories and physical optical validation remain open.

## 3MF display color scope
Uniform per-face base-material/colorgroup display colors, viewer color attribute and optional export of preserved supported colors or palette by exact edge-connected component. Core base material display colors are not physical materials or slicer configuration; mixed vertex colors, textures, proprietary assignments, edit-time preservation and independent slicer validation remain open. Mirrored component winding corrected.

## STEP conversion modes candidate
Original faceted, optimized connected coplanar patches (outer and hole boundary loops), lightweight meshoptimizer preparation, explicit cleanup/winding repair. Local OCCT tessellation readback checks dimensions and relative volume against prepared geometry before file delivery. Single closed shell only; no formal CAD solid validity, curved surface recovery, global Hausdorff error, complex assemblies, or nested shell acceptance.

## SEO/GEO preview audit
Public editorial copy uses verified-scope, route-specific explanations and the two FAQ questions from each V2.2 route record. WebApplication JSON-LD contains no ratings or fabricated domain. Static CI checks unique titles/H1/descriptions, FAQs, active route links, aliases, noindex and no sitemap/canonical in preview. Full 547 private keyword ownership/slot audit, actual US SERP intent, complete independent samples, production domain/canonical/sitemap, crawlers, indexing, CMP and ad isolation remain gates. Private Semrush metrics are not published.

## Drawing conversion qualification
Dedicated DXF-to-STL closed XY profile extrusion (nested holes, explicit units), SVG-to-DXF sampled paths, PNG/JPG thresholded raster contours with island filtering. Actual DXF/STL downloads and internal readback. Binary DXF, bulges, ambiguous contours, exact curves, original CAD recovery and independent application acceptance remain outside tested scope.

## Native CAD qualification
Test-only native OCCT/OCP BRepCheck, solid/shell/face counts, dimensions, area and volume on generated original/optimized STEP for cube, holed flange, thin plate, inch-size, concave and reversed samples. Independent ezdxf read/audit of exported polylines. Native gate must pass; still not general self-intersection or multi-shell acceptance. No browser dependency or paid service added.

## FBX specialist qualification
Static binary FBX 7.4/7.5 bounded preflight and Three.js FBXLoader, original binary 7.4 mesh writer, explicit declared units and supported axis conventions, seven existing candidate routes. No ASCII, animation, skinning, textures, arbitrary hierarchy/axis, or complete target-application coverage. Independent Assimp fixture readback and Chromium roundtrip required before main.

## Engineering drawing/deposition candidates
STEP tessellation feature projection with hidden edges, strict interior planar section with contour classification, millimeter DXF. G-code constant rectangular bead approximation with explicit width/height, <=300 planar deposition segments, Manifold union and STL topology/readback. Not exact CAD, hidden-line removal, slicer reconstruction or a manufacturing guarantee. FBX FAQ answers aligned, bounded streamed zlib preflight.

## OpenNURBS 3DM candidate
rhino3dm 8.17.0 (MIT) local WASM, isolated worker timeout, original mesh objects and existing cached B-rep/extrusion display meshes only. Strict model unit and object/triangle budgets. No exact NURBS meshing, blocks, curves, point clouds or materials in this adapter. Lock and independent validation required before main.

## Conforming refinement and shade geometry
Length-driven conforming local split of eligible two-sided internal edges; fixed original region boundary and untouched outside faces, topology and area/volume invariance checks. Not full isotropic remeshing. Sphere with averaged pole and rim, wrapped seam, fixed polar opening; independent generic frame/spacer closed STL. No accessory fit or material/optical/electrical certification.

## Engineering viewer review candidate
Actual shared-edge component explosion and isolation; original geometry/export unchanged, not native assembly hierarchy. Separate point-only PLY mode with actual vertex positions and supported RGB colors, bounded point count and no mesh export or false solid metrics.

## Final geometry acceptance candidate
Bounded floating-point triangle contacts (coplanar area overlap, noncoplanar intersections and unexpected contacts), expected shared edge/vertex contacts ignored. Moderately warped simple projected boundary loops with added-face contact verification; additive fusion of separate individually closed shells using Manifold and output checks. Not exact intersection certification or general self-intersecting single-shell repair. No change to 64-route scope.

## Route fixture acceptance gate
All 61 public preview routes must accept a real local format-specific fixture (rather than only a shared synthetic mesh button), exercise fixed converter outputs with local readback, and pass a 390px overflow check. Independent OCCT creates an IGES box; existing native STEP, DXF and FBX readers remain separate. The JSON artifact records actual per-route results. This does not substitute for exhaustive real-world samples, browser/device coverage or production index approval.

## Pending acceptance: report, archive and independent STEP input
The contact report now records bounded scan results and invalidates them whenever the geometry report is refreshed. Archive parsing validates central/local metadata, actual streamed decompression, CRC and safe member names. Tests include dishonest expansion sizes and unsafe paths. Native OCCT writes curved-cylinder and separated-solid STEP fixtures for browser import checks. These are candidate changes; only CI results for the exact commit establish passing acceptance. No production release or license closure is implied.
