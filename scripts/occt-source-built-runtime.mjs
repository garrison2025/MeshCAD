// Build-time-only loader for a reviewed public source-built OCCT runtime.
// No floating versions, no npm fallback, no network access from site visitors.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFile,writeFile,mkdir} from "node:fs/promises";
import {join,dirname} from "node:path";
import {unzipSync,strFromU8} from "fflate";
const sha=b=>createHash("sha256").update(b).digest("hex");
const max=25*1024*1024;
const engineNames=["occt-import-js.js","occt-import-js.wasm"];
export const archivedEvidenceOnly=new Set(["build-commands.txt","occt-link-inputs.rsp","recipe-verification.json","runtime-extraction-evidence.json"]);
export function verifyRuntimeArchive(bytes,pin){
 assert.ok(Number.isSafeInteger(pin.bytes)&&pin.bytes>0&&pin.bytes<=max);
 assert.equal(bytes.length,pin.bytes,"Runtime archive size mismatch");
 assert.match(pin.sha256,/^[0-9a-f]{64}$/);
 assert.equal(sha(bytes),pin.sha256,"Runtime archive checksum mismatch");
 const members=new Map();
 const files=unzipSync(new Uint8Array(bytes),{filter:f=>{
  assert.match(f.name,/^[A-Za-z0-9_.\/-]+$/,"Unsafe archive name");
  assert.ok(!f.name.startsWith("/")&&f.name.split("/").every(p=>p!==""&&p!=="."&&p!==".."),"Unsafe archive path");
  assert.ok(!members.has(f.name),"Duplicate archive member: "+f.name);
  members.set(f.name,f.originalSize);
  // These large compiler/link audit records remain available in the exact
  // public ZIP, whose entire SHA-256 is verified before opening it. They
  // are not site assets, so do not inflate or copy them into Pages.
  if(archivedEvidenceOnly.has(f.name))return false;
  assert.ok(f.originalSize<=max,"Site archive member too large: "+f.name);
  return true;
 }});
 const raw=files["manifest.json"];assert.ok(raw,"Missing runtime manifest");
 const m=JSON.parse(strFromU8(raw));
 assert.equal(m.engine,"occt-import-js");assert.equal(m.version,"0.0.23");assert.equal(m.kernel,"7.6.1");
 assert.equal(m.sourceKitSha256,pin.sourceKitSha256);
 assert.equal(m.sourcePathMatches,4775);assert.equal(m.runtimeRecipeMatches,332);assert.equal(m.linkedArchiveHashesMatched,10);
 assert.equal(m.fullRegressionPassed,true);assert.equal(m.independentReplacementPassed,true);
 assert.equal(m.sourceAndNoticesEngineeringQualified,true);
 assert.ok(Array.isArray(m.files)&&m.files.length<150,"Unexpected runtime file inventory");
 const seen=new Set();
 const notices=[];
 for(const r of m.files){
  assert.ok(!seen.has(r.path),"Duplicate manifest path");seen.add(r.path);
  assert.equal(members.get(r.path),r.bytes,"Archive member size: "+r.path);
  assert.match(r.sha256,/^[0-9a-f]{64}$/);
  if(archivedEvidenceOnly.has(r.path))continue;
  const b=files[r.path];assert.ok(b,"Missing archive member: "+r.path);
  assert.equal(b.length,r.bytes,r.path+" size");assert.equal(sha(b),r.sha256,r.path+" digest");
  if(r.path.startsWith("notices/"))notices.push(r.path);
 }
 assert.deepEqual([...members.keys()].sort(),[...seen,"manifest.json"].sort(),"Unexpected archive members");
 assert.equal(notices.length,36,"Unexpected original notice count");
 for(const n of engineNames){
  assert.ok(files[n],"Missing engine: "+n);
  assert.match(pin.engine[n],/^[0-9a-f]{64}$/);
  assert.equal(sha(files[n]),pin.engine[n],"Unexpected engine generation");
 }
 for(const n of ["wrapper-LICENSE.md","LICENSE_LGPL_21.txt","OCCT_LGPL_EXCEPTION.txt","README.txt"])assert.ok(files[n],"Missing required notice: "+n);
 return {files,manifest:m};
}
export async function installSourceBuiltOCCT(pin,{out="dist",archivePath,request=fetch}={}){
 const u=new URL(pin.url);
 assert.equal(u.origin,"https://github.com");
 assert.equal(u.pathname,"/garrison2025/MeshCAD/releases/download/occt-runtime-source-built-7.6.1-2026-12-05/occt-runtime-7.6.1-source-built.zip");
 let bytes;
 if(archivePath){bytes=await readFile(archivePath)}
 else{
  const r=await request(u,{signal:AbortSignal.timeout(120000)});
  assert.equal(r.status,200,"Pinned runtime unavailable; refusing npm fallback");
  assert.ok(r.body,"Empty response");
  const chunks=[];let n=0;
  for await(const chunk of r.body){n+=chunk.length;assert.ok(n<=pin.bytes,"Runtime download too large");chunks.push(chunk)}
  bytes=Buffer.concat(chunks);
 }
 const {files,manifest}=verifyRuntimeArchive(bytes,pin);
 const vendor=join(out,"vendor/occt");
 const license=join(out,"licenses/occt-import-js-SOURCE-BUILT");
 await mkdir(vendor,{recursive:true});await mkdir(license,{recursive:true});
 for(const name of engineNames)await writeFile(join(vendor,name),files[name]);
 for(const [name,b] of Object.entries(files)){
  if(engineNames.includes(name))continue;
  const p=join(license,name);await mkdir(dirname(p),{recursive:true});await writeFile(p,b);
 }
 return manifest;
}
