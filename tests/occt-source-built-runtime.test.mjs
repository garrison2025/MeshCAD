import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {zipSync,strToU8} from "fflate";
import {verifyRuntimeArchive} from "../scripts/occt-source-built-runtime.mjs";
const sha=b=>createHash("sha256").update(b).digest("hex");
function fixture(change=()=>{}){
 const files=Object.fromEntries(["occt-import-js.js","occt-import-js.wasm","wrapper-LICENSE.md","LICENSE_LGPL_21.txt","OCCT_LGPL_EXCEPTION.txt","README.txt",...Array.from({length:36},(_,i)=>"notices/upstream-"+i+"/LICENSE.txt")].map(n=>[n,strToU8("fixture:"+n)]));
 const sourceKitSha256="a".repeat(64);
 const m={engine:"occt-import-js",version:"0.0.23",kernel:"7.6.1",sourceKitSha256,sourcePathMatches:4775,runtimeRecipeMatches:332,linkedArchiveHashesMatched:10,fullRegressionPassed:true,independentReplacementPassed:true,sourceAndNoticesEngineeringQualified:true,files:Object.entries(files).map(([path,b])=>({path,bytes:b.length,sha256:sha(b)}))};
 const engine=Object.fromEntries(["occt-import-js.js","occt-import-js.wasm"].map(n=>[n,sha(files[n])]));
 change(files,m);
 files["manifest.json"]=strToU8(JSON.stringify(m));
 const bytes=zipSync(files);
 return {bytes,pin:{bytes:bytes.length,sha256:sha(bytes),sourceKitSha256,engine}};
}
test("source-built OCCT accepts an exact pinned archive and original notices",()=>{const {bytes,pin}=fixture();const result=verifyRuntimeArchive(bytes,pin);assert.equal(result.manifest.runtimeRecipeMatches,332)});
test("source-built OCCT rejects archive tampering and mismatched generation",()=>{const {bytes,pin}=fixture();assert.throws(()=>verifyRuntimeArchive(bytes,{...pin,sha256:"0".repeat(64)}),/checksum/);assert.throws(()=>verifyRuntimeArchive(bytes,{...pin,engine:{...pin.engine,"occt-import-js.wasm":"0".repeat(64)}}),/Unexpected engine generation/)});
test("source-built OCCT rejects missing notice, changed member and unsafe archive path",()=>{for(const change of [(f,m)=>{delete f["notices/upstream-0/LICENSE.txt"];m.files=m.files.filter(r=>r.path!=="notices/upstream-0/LICENSE.txt")},f=>{f["occt-import-js.js"]=strToU8("tampered")},f=>{f["../escape.txt"]=strToU8("unsafe")},(f,m)=>{m.fullRegressionPassed=false}]){const {bytes,pin}=fixture(change);assert.throws(()=>verifyRuntimeArchive(bytes,pin))}});

test("large build evidence remains inside the pinned release, not the Pages assets",()=>{const {bytes,pin}=fixture((f,m)=>{const b=strToU8("compiler evidence");f["build-commands.txt"]=b;m.files.push({path:"build-commands.txt",bytes:b.length,sha256:sha(b)})});const r=verifyRuntimeArchive(bytes,pin);assert.ok(r.manifest.files.some(x=>x.path==="build-commands.txt"));assert.equal(r.files["build-commands.txt"],undefined)});
