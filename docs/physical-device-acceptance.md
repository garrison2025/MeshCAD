# Physical-device acceptance — evidence required
Automated Windows/macOS browser runs and touch emulation are useful but do not establish physical phone/tablet compatibility. No access to a user's physical devices is assumed. On a served preview of the exact commit (or later accepted deployment), test Chrome/Edge on Windows, Safari on macOS/iPhone, Chrome on Android; record actual OS/browser/device model (no serial or account data), preview commit and date. Use original sample only. Verify: open STL Viewer, select actual sample STL, rotate by finger/mouse, pinch zoom on touch screen, pan, orthographic switch, two-point measurement, Save PNG, actual STL download and reimport 20×20×20 mm, clear, no horizontal overflow or lost buttons; separately load STEP and textured GLB. Record pass/fail for each operation and screenshots of model and reimport. Observe device temperature/crash/recovery with the large sample, never certify from emulation. Store explicit evidence privately if screenshots contain personal data. Use a real served preview, not file://. Gate remains blocked until evidence exists.

## Exact preview and test record

Start with [main preview run 47335043933](https://github.com/garrison2025/MeshCAD/actions/runs/47335043933) at `d364c7220d70f31d440b703a399104522c7de13d`. Its `meshcad-preview` artifact (ID `15841672347`) is the tested static package. A downloaded ZIP is not a hosted deployment. Use an authorized HTTPS preview exposing the identical package; note its URL and revision in the record before testing. Do not expose a local server to the internet as a workaround.

| Check | Existing preview route and fixture | Expected evidence |
|---|---|---|
| Touch, dimensions and output | `/stl-viewer/`; `/samples/original.stl` | Open the fixture; rotate, zoom, pan and switch projection. Download the output and reimport it: bounds 20 × 20 × 20 mm. Save a PNG, then clear and verify export is disabled. |
| Native CAD view | `/step-viewer/`; `/samples/original.step` | Import, wait for geometry, rotate, and record if there is an error or reproducible stall. A rendered view is not a native manufacturing certificate. |
| Local GLB view | `/glb-viewer/`; `/samples/original.glb` | Open, rotate, test background/resume and clear. Separately record whether a known textured original fixture displays textures; a geometry-only sample is not evidence for texture rendering. |
| Layout & recovery | All three routes | At normal phone zoom, no horizontal overflow or inaccessible controls. Record OS/browser model, high-memory failure or crash recovery only if actually exercised. |

For each device, record timestamp and timezone, preview hostname and commit, OS and browser versions, fixture path, and `PASS`, `FAIL` or `NOT_RUN` for each operation. Do not record serials, account identifiers, private file names or unrelated screenshots. The default is `NOT_RUN`; neither desktop CI nor mobile emulation changes it.
