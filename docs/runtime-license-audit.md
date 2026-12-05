# Runtime and release integrity

Build generates exact SHA-256 inventory of every copied vendor asset, package version, lockfile integrity and local notice links. This records actual distribution, not just dependency declarations. Build fails on an unclassified runtime package, missing notices or unclassified vendor asset. Build/test-only npm dependencies are separately recorded, not claimed to be distributed.

Commercial release remains blocked until exact corresponding LGPL source, native transitive notices, rebuild/replacement evidence and OpenSCAD GPL distribution requirements are independently verified. Upstream reference URLs alone do not establish corresponding-source compliance. This historical restriction was superseded by the exact source-built distribution and scoped verification documented below. No paid dependency or new route is introduced.

Workspace replacement clears previous model and export state before loading a supported new selection. A failed replacement cannot export stale geometry; an unsupported selection leaves the existing workspace explicitly unchanged.

## Native library notices — December 5
Manifold v3.5.5 publish_npm.yml pins Emscripten 5.0.2, disables parallel TBB, and uses the default Clipper2 cross-section backend (fallback commit 46f639177fe418f9689e8ddb74f08a870c71f5b4). The recipe, not an exact original npm link map, establishes this scope. Rhino3dm commit 1e0c80e6b9cf7ff3c1579d287e178b21634a2a6d uses emscripten/emsdk:3.1.30; CMake directly includes OpenNURBS 6c91d229ab561fe21c92ffdd97934c77ff945e0a, its zlib and UUID files, and links Draco 9036ecd96bfe9746046117607bc17366894ec8e1. Python-only bindings are not represented as WASM dependencies. Original upstream notice texts and exact source URLs are shipped in the two new NATIVE-NOTICES files and recorded by the actual runtime inventory. No version changes; no assertion of exact final linked archive membership or independent legal clearance. Earlier statements that OpenSCAD is unshipped are superseded by main 9407529 and hosted run 47479583750. OCCT and OpenSCAD technical gates are verified as of b17d759.

## Original upstream notice text verification — 2026-12-05
The 19 blocks in the two shipped notice bundles at main e36bcda were individually retrieved through GitHub's contents API at the references recorded in their Original source fields. Every returned UTF-8 source text matched its bundled block exactly (including whitespace and line endings as represented by the API). This is an upstream-text check, not a native link-map or hosted-byte check.

| Manifold block | Upstream Git blob |
|---|---|
| Manifold | 261eeb9e9f8b2b4b0d119366dda99c6fd7d35c64 |
| Clipper2 | 36b7cd93cdfbac762f5be4c6ce276df2ea6305c2 |
| SDK LICENSE | 70cabe388d27da221bd769c50b427a35354f4f1d |
| compiler-rt | 5a79a1b9d5cb0af9a779751f07033e44ca3b14d8 |
| musl | c1628e9ac84f927fe791124ec172fb61c760bb9b |
| libcxx | e159d283443f92ac78b964d2bccebe8f95d5d445 |
| libcxxabi | b75c0441bcd5be32b5a07e2a1ffc7e67b6d99f16 |
| libunwind | 1e3120621caeb62648745a42f7a9a25d1e2731ab |

| Rhino3dm block | Upstream Git blob |
|---|---|
| Rhino3dm | 4d7b1e70e8ce7bcc390badb322d5498804f54c5b |
| openNURBS | 101db5f8f5b99e27d7142bc1074c8159924e68de |
| UUID | 2f17068367d962ff5dc7a3c1bf213bc0bf6a383d |
| zlib header | 022817927ce3d6b1abe5ac57bff70e7de5291ae0 |
| Draco | 30109545483a9b9889532c2bd5254c6fee4eb121 |

The six Rhino3dm SDK blocks at its separately pinned Emscripten commit also matched the six SDK blob IDs above exactly. Result: 8/8 Manifold and 11/11 Rhino3dm original text matches. Exact final linked archive/member membership still requires original build/link records or independently reproducible equivalent runtime evidence; no such result is asserted here.

## Rights-holder permission and bounded recipe review
The pinned openNURBS LICENSE contains a copyright/disclaimer and zlib terms, but is not by itself the complete explicit openNURBS permission grant. McNeel's official https://developer.rhino3d.com/en/license/ (retrieved 2026-12-05) expressly covers openNURBS and rhino3dm under MIT; https://developer.rhino3d.com/guides/opennurbs/what-is-opennurbs/ confirms commercial use. Distribute the full additional SDK permission notice with the exact pinned upstream notices, not as a replacement.
Direct pinned recipe inspection: Rhino3dm src/CMakeLists.txt blob feb4284a8a70d048f145d4c88e1345f26dd38bd1 compiles bindings, OpenNURBS, zlib and UUID sources and links Draco for JS; Python-only nanobind and pybind11 are on a different branch. Manifold publish_npm.yml blob fe5d3122b725aade4589cd0d3aecf56ca51e8eea disables MANIFOLD_PAR; bindings/wasm/CMakeLists.txt blob 6e82f6b4975894e12878b1ed4ebe967206388e7f conditionally links TBB only when MANIFOLD_PAR is enabled. src/CMakeLists.txt blob 8e402e9117aeafc9c7ad2d9cbe714657fa0e2050 includes the selected Clipper2 backend and conditionally links Tracy. The package recipe is not a final link map. MIT/Apache-2.0 notices and grants are distinct from LGPL/GPL corresponding-source obligations; do not infer that exact linker membership is a universal requirement of every permissive license. Unidentified transitive component obligations must still be investigated; final native link coverage and legal review are not asserted complete. No runtime replacement or version change.

## Three.js embedded modules — December 5
Reviewed the 15-module r180 static closure: two build modules, eight directly selected addons, and five transitive addon modules. SVGLoader explicitly incorporates code from ppvg/svg-numbers (MIT); preserved its original LICENSE at commit e3e8e31127cdf432366cd9b99f812167b81c1093, blob ebf8fee9589cd165c332b202ded9c33b0f7c6a80. FBXLoader imports the bundled fflate.module.js, whose header identifies fflate 0.8.2 (MIT); preserved the original v0.8.2 LICENSE, blob e84f0d6caca033c62946025c0237a499459af698. This differs from separately distributed npm fflate 0.8.3, whose original license has a different copyright year. Both extra notices are mandatory build inputs and included in the runtime manifest with exact hashes. Reviewed source headers/import closure; not a claim that source code ancestry has been exhaustively independently audited. Competitor Online3DViewer publicly identifies Three.js, fflate, Rhino3dm and occt-import-js in its README and documents per-format libraries and import/export scope at https://3dviewer.net/info/index.html. This corroborates the architecture approach, not MeshCAD's license compliance. No dependency upgrade, route change or new service.

## Additional embedded attribution and maintenance
Pinned openNURBS source includes the RSA Data Security, Inc. MD5 Message-Digest Algorithm derivative notice (opennurbs_md5.cpp blob 4e4465916a5e4120be134c22d97853a02b99391d), public-domain SHA-1 attribution (opennurbs_sha1.cpp blob 0482a87d459853dd0a75fe4d0a02fe5dcd53b527), and zlib CRC attribution (opennurbs_crc.cpp blob d185d3dd971f3e56fa36bed5b6ee21442591ba17). Preserve exact source comments in a separate supplemental notice, conservatively without inferring final link membership. Existing monthly native-notice-check also verifies the two Three.js embedded original licenses against pinned upstream text, the three embedded source comments against pinned sources, and local exact-byte distribution/inventory of the official McNeel SDK grant. The official MIT grant is available at https://developer.rhino3d.com/en/license/ and was rechecked December 5. The additional notices do not change runtime binaries or introduce a new dependency. Exact final original upstream link membership remains unknown; no blanket legal clearance is claimed. Owner-approved competitor-based closeout does not waive any applicable attribution or redistribution obligation.
