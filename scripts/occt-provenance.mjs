import {readFile,writeFile,mkdir} from "node:fs/promises";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {archivedEvidenceOnly} from "./occt-source-built-runtime.mjs";
const pin=JSON.parse(await readFile("data/occt-runtime-pin.json","utf8"));
const manifest=JSON.parse(await readFile("dist/licenses/occt-import-js-SOURCE-BUILT/manifest.json","utf8"));
const evidence=[];
assert.equal(manifest.sourceKitSha256,pin.sourceKitSha256);
assert.equal(manifest.sourceAndNoticesEngineeringQualified,true);
for(const [name,expected] of Object.entries(pin.engine)){
 const data=await readFile("dist/vendor/occt/"+name);
 const sha256=createHash("sha256").update(data).digest("hex");
 assert.equal(sha256,expected,"Unqualified OCCT runtime: "+name);
 const entry=manifest.files.find(x=>x.path===name);
 assert.ok(entry);assert.equal(entry.bytes,data.length);assert.equal(entry.sha256,sha256);
 evidence.push({name,bytes:data.length,sha256,match:"exact-pinned-source-built-release"});
}
for(const f of manifest.files.filter(x=>!(x.path in pin.engine))){
 if(archivedEvidenceOnly.has(f.path)){await assert.rejects(readFile("dist/licenses/occt-import-js-SOURCE-BUILT/"+f.path),{code:"ENOENT"});continue;}
 const b=await readFile("dist/licenses/occt-import-js-SOURCE-BUILT/"+f.path);
 assert.equal(b.length,f.bytes);assert.equal(createHash("sha256").update(b).digest("hex"),f.sha256,f.path);
}
await mkdir("test-artifacts/licenses",{recursive:true});
await writeFile("test-artifacts/licenses/occt-provenance.json",JSON.stringify({wrapper:"https://github.com/kovacsv/occt-import-js/tree/c2148e54b456b571238d35cac037d304053d64b2",kernel:"https://github.com/Open-Cascade-SAS/OCCT/tree/d2abb6d844231cb8f29be6894440874a4700e4a5",kernelVersion:"7.6.1",sourceBuiltRelease:pin.releaseUrl,qualificationRun:pin.qualificationRun,evidence,exactDistributionMatch:true,sourceRebuildVerified:true,sourceAndNoticesEngineeringQualified:true,hostedByteVerification:"separate",independentLegalOpinion:false,distributionApproved:false},null,2));
console.log("OCCT provenance: exact source-built pair and every accompanying manifest file verified.");
if(process.argv.includes("--production"))throw Error("Commercial publication remains governed by release gates; engineering qualification is not legal clearance");
