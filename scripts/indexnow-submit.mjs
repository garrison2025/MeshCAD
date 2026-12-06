import assert from "node:assert/strict";
import {readFile,mkdir,writeFile} from "node:fs/promises";
import {pathToFileURL} from "node:url";
import {setTimeout as delay} from "node:timers/promises";
export function submissionPayload(config,policy,sitemap){
 assert.equal(config.origin,"https://3dconvertlab.com");assert.equal(config.origin,policy.origin);assert.equal(config.endpoint,"https://api.indexnow.org/indexnow");assert.match(config.key,/^[a-f0-9]{32}$/);
 assert.equal(policy.enabled,true);assert.equal(policy.indexRoutes.length,63);
 const urls=policy.indexRoutes.map(path=>{assert.match(path,/^\/(?:[a-z0-9-]+\/)?$/);return config.origin+path;});
 const actual=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(x=>x[1]);
 assert.equal(new Set(actual).size,63);assert.deepEqual([...actual].sort(),[...urls].sort());
 assert.ok(!policy.heldRoutes.some(path=>urls.includes(config.origin+path)));
 return {host:new URL(config.origin).hostname,key:config.key,keyLocation:config.origin+"/"+config.key+".txt",urlList:urls};
}
async function get(url){const r=await fetch(url,{redirect:"error",signal:AbortSignal.timeout(10000)});return {status:r.status,text:await r.text()};}
async function main(){
 const config=JSON.parse(await readFile("data/indexnow.json","utf8")),policy=JSON.parse(await readFile("data/search-indexing.json","utf8"));
 assert.equal(config.origin,policy.origin);assert.match(config.key,/^[a-f0-9]{32}$/);
 // Only wait for actual deployment readiness. Never retry POST automatically.
 let ready=false;
 for(let attempt=0;attempt<18;attempt++){
  try{const k=await get(config.origin+"/"+config.key+".txt");if(k.status===200&&k.text.trim()===config.key){ready=true;break;}}catch(e){console.log("Key check failed:",e.message)}
  if(attempt<17)await delay(10000);
 }
 assert.ok(ready,"Public verification file is not deployed; nothing submitted");
 const sitemap=await get(config.origin+"/sitemap.xml");assert.equal(sitemap.status,200);
 const body=submissionPayload(config,policy,sitemap.text);
 assert.ok(process.argv.includes("--submit"),"Explicit --submit required; no notification sent");
 let report={origin:config.origin,endpoint:config.endpoint,urlCount:body.urlList.length,actualIndexVerified:false,requestSent:false};
 await mkdir("test-artifacts",{recursive:true});
 try{
  const response=await fetch(config.endpoint,{method:"POST",headers:{"Content-Type":"application/json; charset=utf-8"},body:JSON.stringify(body),redirect:"error",signal:AbortSignal.timeout(30000)});
  report={...report,requestSent:true,status:response.status,response:(await response.text()).slice(0,1500),state:response.status===200?"accepted":response.status===202?"received-key-validation-pending":"not-accepted"};
  if(![200,202].includes(response.status))process.exitCode=1;
 }catch(e){report={...report,state:"transport-error-delivery-unknown",error:e.message};process.exitCode=1;}
 await writeFile("test-artifacts/indexnow-receipt.json",JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await main();
