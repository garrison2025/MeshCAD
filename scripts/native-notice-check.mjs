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
