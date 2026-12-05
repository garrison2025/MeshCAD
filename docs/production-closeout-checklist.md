# Production closeout checklist — 2026-12-06

Scope: keep 64 engineering-preview routes and 63 provisional canonical routes, 547 keyword assignments, browser-local processing, existing free GitHub + Cloudflare Pages infrastructure and monthly GitHub verification. No new services or dependencies.

## Current evidence
- PR #66 full regression passed (47579647593); main 4637bc4 full regression passed (47580740411).
- Hosted homepage contains the new format matrix and report/favorite controls; this is structural evidence, not hosted interaction or full asset parity.
- Exact browser 512-face flange STEP download, geometry readback and report; dual-photo lithophane STL; 196,608-face mesh; 122 route cases all covered by the integrated tests. General CAD geometry and arbitrary complex inputs are not certified.
- Final audit adds independent native OCCT checking of the exact browser flange output against independently parsed source STL. Record its actual run result before declaring success.
- One-time PR audit checks exact hosted preview bytes, original upstream notices and a synthetic offline release package. It never deploys, enables indexing, or alters the committed release registry.

## Pre-domain acceptance
1. Check the audit PR's full integrated CI and actual artifacts, including precision-flange/independent-native-results.json and live-parity.json. Never substitute a fixture result for an actual hosted match.
2. On physical Android Chrome and iPhone Safari, load an original STL, orbit/pinch/fit, download and reopen an output; verify file picker, reports, responsive layout and failure recovery. Repeat a supported STEP and two-photo lithophane on devices with sufficient memory. Record OS, browser, memory-limit behavior, WebGL status and results, not personal identifiers. Desktop and touch emulation are supplementary evidence.
3. In the Cloudflare Pages dashboard, record the current successful deployment and its immediately prior compatible preview revision. Exercise rollback only with the owner's authorized dashboard access and a safe preview verification window. Restore the intended revision and confirm hosted parity. A local artifact-rollback exercise is not a live dashboard rollback.
4. Inspect the full production package in offline mode. The synthetic hostname is never a DNS target or a canonical URL on the preview. Keep release approval false until actual blockers are resolved.

## Domain-dependent launch
- Bind the verified canonical HTTPS hostname and matching real contact mailbox; confirm inbound delivery. Configure aliases and redirects.
- Provide production authorization only after real acceptance evidence. Build the explicitly authorized production package; verify canonical, sitemap (63 URLs), excluded-route noindex, headers, redirects, actual HTTP responses and crawler access. Submit to the search platform only after correct domain ownership and live indexability. No ranking/index guarantee.
- Ad-free launch is supported by a separately recorded deferred-no-ads decision. Do not insert provider IDs, unreviewed scripts or ads.txt placeholders; only integrate a configured, reviewed provider with applicable consent and isolation requirements.
- Keep preview noindex and prevent advertising/canonical/sitemap leakage until release is approved.

## Limits
No physical phone or GPU validation, verified custom domain/email, provider approval, actual Cloudflare dashboard rollback, live production indexing, or formal legal opinion is implied by this checklist. Record evidence truthfully. No unrestricted CAD or exact parametric recovery promise. Preserve the existing production gate checks.
