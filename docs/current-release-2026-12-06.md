# Current acceptance — 2026-12-06
This record supersedes historical statements about route counts, preview-only indexing and unverified domain/email. Original V2.2 scope and all historical records are retained; see data/release-gates.json for authoritative remaining commercial gates.

| Scope | Verified evidence |
|---|---|
| 64 active browser-local routes | Main 31a5315 full CI 47611088508; existing route fixtures and specialist tests |
| Public site | https://3dconvertlab.com ; owner-confirmed mailbox contact@3dconvertlab.com |
| Search-only release | 63 canonical tool URLs; GLB-to-glTF retained but held from independent indexing; four support pages held |
| HTTP index eligibility | 88/88 live checks including 63 tool pages and 14 UA simulations, 47604794037 |
| Deployment parity | 249/249 exact files on 31a5315, 47611128455 |
| IndexNow | 63 URLs POSTed, HTTP 202 received pending validation, 47610185594; not actual indexing |
| Native geometry | 46 independent STEP solids, one DXF; tested cases only, not manufacturing certification |
| SCAD | independent scoped source archive reproduces all three indexed HTML pages and runtime assets |
| Performance | actual homepage mobile 99, desktop 100, SEO 100 in 47603898121; not all-page or field data |
| Maintenance | GitHub once monthly, read-only; live HTTP parity passed; no paid service, no TinyFish |
| Ads | no live ads; commercial approved:false |
| Outstanding | www DNS, alternate-host 301, analytics CSP conflict, actual Search Console/Bing verification, physical phones/GPU, real hosted rollback, main ruleset, live advertising/CMP, account notification delivery |

## Internal-link correction
V2.2 §6.4 requires only qualified tool targets in indexed navigation. Share the same filter and graph/resource checks between the reserved-host offline SEO candidate and the actual search-only publishing path. Keep legal/support links and original direct tool functionality. No new route or keyword assignment. SCAD HTML must remain independently reproducible. The change is pending integrated CI and live verification until the corresponding runs succeed.

## Historical records
[Historical acceptance](current-acceptance.md), [original gate registry](../data/release-gates.json), [SEO authorization](search-indexing-authorization.md), [IndexNow](indexnow-initial.md), [indexed navigation](indexed-workflow-identity.md). Old snapshots are evidence of earlier states and must not override this current record.

## Performance follow-up
Partial live all-route Lighthouse audit 47611933035 reported mobile 3MF Viewer 75 (TBT 1137 ms), 3MF to STL 77 (TBT 981 ms), and 3D Viewer 86 (TBT 500 ms). These are lab observations, not proof that the entire difference comes from WebGL. All ordinary mesh routes currently eagerly allocate a WebGL renderer except the homepage. Reuse the already-qualified lazy initialization for every mesh workbench, preserving explicit controls, point-cloud and real-model loading. Existing dual-fixture route acceptance now asserts zero initial canvases and exactly one after loading. No added dependency or route. Repeat live mobile measurements after deployment; do not claim a measured improvement until then.

Complete baseline 47611933035: 128/128 reports; desktop 64/64 performance 100; mobile 57/64 >=90; 128/128 accessibility 100; 126/126 indexable SEO 100, held GLB-to-glTF intentional SEO 63; best practices 92 on all reports. Seven mobile outliers: 3MF Viewer 75, Image to STL 76, GLB Viewer 77, 3MF to STL 77, GLB to STL 78, GLB to OBJ 84, 3D Viewer 86. First lazy-init CI 47612420038 failed at disabled PLY point-cloud sample before WebGL existed. Keep sample and explicit viewer controls enabled until an initialization attempt actually fails; assert no initial canvas, successful point sample and exactly one canvas. Do not merge failed candidate.