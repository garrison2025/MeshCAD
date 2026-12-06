// Single read-only monthly audit: follow the explicit release registry, never deploy.
import {readFile,mkdir,writeFile} from "node:fs/promises";
import {join} from "node:path";
import assert from "node:assert/strict";
import {previewRoutes} from "../src/capabilities.mjs";
import {validateProductionAuthorization} from "./production-authorization.mjs";
import {site} from "./site-brand.mjs";
import {auditHostedPreview,checkHostedFile,listHostedFiles,hostedPath} from "./verify-hosted-preview.mjs";
import {inspectHosted,verifyCanonicalHostRedirects} from "./hosted-acceptance.mjs";
import {buildIndexable,validateSearchPolicy} from "./search-indexing.mjs";
const gates=JSON.parse(await readFile("data/release-gates.json","utf8")),routes=JSON.parse(await readFile("data/routes.json","utf8"));
const paths=routes.filter(r=>previewRoutes.has(r.path)).map(r=>r.path),origin=site.origin;
await mkdir("test-artifacts",{recursive:true});
const production=gates.approved===true;
const policy=JSON.parse(await readFile("data/search-indexing.json","utf8")),indexOnly=!production&&policy.enabled===true;
if(indexOnly)await buildIndexable("dist","search-dist",policy);
let report={mode:production||indexOnly?"production":"preview",indexOnly,origin,actualIndexVerified:false,actualCrawlerIdentityVerified:false,hostedRollbackVerified:false};
try{
 const selected=production?validateProductionAuthorization(gates,paths.filter(p=>p!=="/glb-to-gltf/")).indexRoutes:indexOnly?validateSearchPolicy(policy,routes).indexRoutes:paths;
 if(production)assert.equal(gates.production.origin,origin);
 const root=production?"release-dist":indexOnly?"search-dist":"dist";
 const aliases=(await readFile(join(root,"_redirects"),"utf8")).trim().split("\n").map(s=>s.split(/\s+/).slice(0,2)).filter(([,to])=>selected.includes(to));
 if(production||indexOnly){
  const files=await listHostedFiles(root),approved=new Set(selected),verified=[],failures=[];
  for(const file of files){
   try{await checkHostedFile(origin,file,await readFile(join(root,file)),fetch,{mode:"production",indexable:approved.has(hostedPath(file))});verified.push(file);}
   catch(e){failures.push({file,error:String(e.message||e).slice(0,500)});if(failures.length>=3)break;}
  }
  report.parity={totalFiles:files.length,checkedFiles:verified.length,failures,state:verified.length===files.length&&!failures.length?"PASS_HTTP_PARITY":"FAIL_OR_INCOMPLETE_HTTP_PARITY"};
  assert.equal(report.parity.state,"PASS_HTTP_PARITY");
 }else{
  assert.equal(gates.mode,"engineering-preview");assert.equal(gates.approved,false);
  report.parity=await auditHostedPreview(origin,root);
  assert.equal(report.parity.state,"PASS_HTTP_PARITY");
 }
 report.search=await inspectHosted(origin+"/",{mode:report.mode,paths:selected,aliases});
 if(production){
  report.hostRedirects=await verifyCanonicalHostRedirects(origin,["https://www."+new URL(origin).hostname,"https://meshcad.pages.dev"]);
  const ads=await fetch(origin+"/ads.txt",{redirect:"manual",signal:AbortSignal.timeout(15000)});try{assert.equal(ads.status,404,"Ad-free release must not publish ads.txt");}finally{await ads.body?.cancel();}
 }else report.hostRedirects="Not asserted until host redirects are configured; dashboard authorization still required";
 report.state="PASS";
}catch(e){report.state="FAIL_OR_INCOMPLETE";report.error=String(e.message||e).slice(0,1000);process.exitCode=1;}
await writeFile("test-artifacts/live-parity.json",JSON.stringify(report,null,2));
console.log(JSON.stringify(report,null,2));
