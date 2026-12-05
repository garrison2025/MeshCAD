import {readFile} from "node:fs/promises";import {createHash} from "node:crypto";import assert from "node:assert/strict";
const routes=JSON.parse(await readFile("data/routes.json","utf8"));const fields=routes.map(r=>[r.path,r.priority,r.title,r.h1,r.description,r.sections,r.faq,r.related]).sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);const actual=createHash("sha256").update(JSON.stringify(fields)).digest("hex");
assert.equal(fields.length,64);assert.equal(actual,"bd025dbc87443d3f59bdd3b879d5ba3a0ff236cbbc21e0c24db5bfb921d682ad","Registry differs from V2.2 original section 6.2. Review actual differences; do not simply replace the expected hash.");
console.log("64 route registry records match V2.2 section 6.2 (path, priority, title, H1, description, headings, FAQ questions, related links); not a 547-keyword deployment audit.");

// One-time exact main build comparison; never merge this audit branch.
const {auditHostedPreview}=await import("./verify-hosted-preview.mjs");
const {mkdir,writeFile}=await import("node:fs/promises");
const live=await auditHostedPreview("https://meshcad.pages.dev/","dist");
await mkdir("test-artifacts",{recursive:true});await writeFile("test-artifacts/live-parity-once.json",JSON.stringify(live,null,2));
console.log(JSON.stringify(live,null,2));assert.equal(live.state,"PASS_HTTP_PARITY");
