// Assert that the complete original upstream notice blocks remain in the served
// inventory. Online source comparison is a separate, read-only monthly check.
import {readFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
const names={"manifold-3d-NATIVE-NOTICES.txt":8,"rhino3dm-NATIVE-NOTICES.txt":11};
const inventory=JSON.parse(await readFile("dist/licenses/runtime-manifest.json","utf8"));
for(const [name,count] of Object.entries(names)){
 const file="licenses/"+name;
 const bytes=await readFile(file);
 assert.deepEqual(await readFile("dist/"+file),bytes,file+" must be copied verbatim");
 const text=bytes.toString("utf8");
 const blocks=[...text.matchAll(/^===== (.+) =====\nOriginal source: (https:\/\/raw\.githubusercontent\.com\/[^\n]+)\n\n([\s\S]*?)\n===== END \1 =====$/gm)];
 assert.equal(blocks.length,count,file);
 for(const [,component,url,original] of blocks){
  assert.ok(original.length>200,component);
  if(process.argv.includes("--upstream")){
   const response=await fetch(url,{signal:AbortSignal.timeout(30000)});assert.equal(response.status,200,url);
   assert.equal(await response.text(),original,url+" original notice changed");
  }
 }
 const runtime=inventory.runtime.find(r=>name.startsWith(r.name+"-"));
 const row=runtime.notices.find(n=>n.path===file);
 assert.equal(row.bytes,bytes.length);assert.equal(row.sha256,createHash("sha256").update(bytes).digest("hex"));
 console.log("Native original notices verified:",name,blocks.length,process.argv.includes("--upstream")?"including upstream content":"local distribution");
}

const extras=[
 ["three-svg-numbers-LICENSE.txt","https://raw.githubusercontent.com/ppvg/svg-numbers/e3e8e31127cdf432366cd9b99f812167b81c1093/LICENSE"],
 ["three-fflate-0.8.2-LICENSE.txt","https://raw.githubusercontent.com/101arrowz/fflate/v0.8.2/LICENSE"],
 ["rhino3dm-OPENNURBS-EMBEDDED-NOTICES.txt",null],
 ["rhino3dm-OFFICIAL-SDK-GRANT.txt",null]
];
for(const [name,url] of extras){
 const path="licenses/"+name,bytes=await readFile(path);
 assert.deepEqual(await readFile("dist/"+path),bytes);
 const row=inventory.runtime.find(r=>name.startsWith(r.name+"-")).notices.find(n=>n.path===path);
 assert.equal(row.bytes,bytes.length);assert.equal(row.sha256,createHash("sha256").update(bytes).digest("hex"));
 if(name.includes("EMBEDDED-NOTICES")){
  const blocks=[...bytes.toString("utf8").matchAll(/^===== (.+) =====\nOriginal source: (https:\/\/raw\.githubusercontent\.com\/[^\n]+)\n\n([\s\S]*?)\n===== END \1 =====$/gm)];
  assert.equal(blocks.length,3);
  for(const [,component,source,original] of blocks){
   assert.ok(original.length>150,component);
   if(process.argv.includes("--upstream")){
    const res=await fetch(source,{signal:AbortSignal.timeout(30000)});assert.equal(res.status,200,source);assert.ok((await res.text()).includes(original),source+" embedded attribution changed");
   }
  }
 }else if(url&&process.argv.includes("--upstream")){
  const res=await fetch(url,{signal:AbortSignal.timeout(30000)});assert.equal(res.status,200,url);assert.deepEqual(Buffer.from(await res.arrayBuffer()),bytes);
 }
 console.log("Supplemental license verified:",name, url||name.includes("EMBEDDED-NOTICES")?(process.argv.includes("--upstream")?"including upstream source":"local distribution"):"local distribution (rights-holder web notice)");
}
