// Read-only HTTP acceptance. Never changes hosting, robots rules, ads, DNS or index settings.
import {readFile} from "node:fs/promises";import assert from "node:assert/strict";import {previewRoutes} from "../src/capabilities.mjs";
export async function verifyCanonicalHostRedirects(origin,alternates,{request=fetch,paths=["/","/stl-viewer/","/stl-to-step/?ref=seo-audit&mode=local"]}={}){
 const target=new URL(origin);assert.equal(target.href,target.origin+"/");assert.equal(target.protocol,"https:");
 const verified=[];
 for(const alternative of alternates){
  const alt=new URL(alternative);assert.equal(alt.protocol,"https:");assert.equal(alt.href,alt.origin+"/");assert.notEqual(alt.origin,target.origin);assert.ok(!alt.username&&!alt.password&&!alt.port);
  for(const path of paths){
   assert.ok(path.startsWith("/")&&!path.startsWith("//"));
   const source=new URL(path,alt.origin),expected=new URL(path,target.origin);
   const r=await request(source,{redirect:"manual",signal:AbortSignal.timeout(15000)});
   try{assert.equal(r.status,301,source.href+" must permanently redirect (301)");const location=r.headers.get("location");assert.ok(location,source.href+" missing Location");assert.equal(new URL(location,source).href,expected.href,source.href+" must preserve path and query in one hop");verified.push({source:source.href,target:expected.href,status:r.status});}finally{await r.body?.cancel()}
  }
 }
 return verified;
}
const robotsMeta=/<meta\s+name=["']robots["']\s+content=["']([^"']+)["']/i;
const canonical=/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i;
export async function inspectHosted(origin,{mode="preview",request=fetch,paths=[...previewRoutes],aliases=[],agents=["MeshCAD-Release-Audit/1.0","Googlebot","bingbot","OAI-SearchBot"],www=null}={}){
 const url=new URL(origin);assert.equal(url.protocol,"https:");assert.equal(url.href,url.origin+"/");assert.ok(!url.username&&!url.password&&!url.port);assert.ok(!["localhost","meshcad.invalid"].includes(url.hostname));assert.ok(["preview","production"].includes(mode));const expected=new Set(paths),results=[];
 const get=async(path,agent=agents[0],base=url.origin)=>request(base+path,{redirect:"manual",headers:{"user-agent":agent},signal:AbortSignal.timeout(15000)});
 for(const path of paths){const r=await get(path);assert.equal(r.status,200,path);const body=await r.text();assert.ok(/<h1(?:\s[^>]*)?>/i.test(body),path+" missing H1");assert.match(r.headers.get("content-type")||"",/text\/html/i);assert.match(r.headers.get("x-content-type-options")||"",/nosniff/i);const robots=robotsMeta.exec(body)?.[1]||"",xrobots=r.headers.get("x-robots-tag")||"";if(mode==="preview"){assert.match(robots,/noindex/i);assert.match(xrobots,/noindex/i);assert.ok(!canonical.test(body));assert.match(r.headers.get("content-security-policy")||"",/frame-ancestors 'none'/)}else{assert.ok(!/\b(?:noindex|none)\b/i.test(robots+" "+xrobots));assert.equal([...body.matchAll(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/gi)].length,1,path+" must have exactly one canonical");assert.equal(canonical.exec(body)?.[1],url.origin+path);assert.match(r.headers.get("content-security-policy")||"",/frame-ancestors 'none'/)}results.push({path,status:r.status})}
 const robots=await get("/robots.txt");assert.equal(robots.status,200);const rt=await robots.text();assert.ok(!/^\s*Disallow:\s*\/\s*$/mi.test(rt),"global crawler block");
 const sitemap=await get("/sitemap.xml");if(mode==="preview")assert.equal(sitemap.status,404,"preview sitemap should be absent");else{assert.ok(rt.split(/\r?\n/).some(l=>l.trim()===("Sitemap: "+url.origin+"/sitemap.xml")),"robots.txt missing canonical sitemap");assert.equal(sitemap.status,200);const sm=await sitemap.text();const listed=[...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map(x=>x[1]);assert.equal(new Set(listed).size,listed.length);assert.deepEqual([...listed].sort(),paths.map(p=>url.origin+p).sort());assert.ok(!expected.has("/glb-to-gltf/"),"conditional route not approved")}
 for(const [from,to] of aliases){const r=await get(from);assert.ok([301,308].includes(r.status),from+" not permanent");assert.equal(new URL(r.headers.get("location"),url.origin).href,url.origin+to)}
 const missing=await get("/meshcad-release-audit-not-found-679a/");assert.equal(missing.status,404,"soft 404");
 const access=[];for(const agent of agents){const r=await get("/",agent);assert.equal(r.status,200,agent);const text=await r.text();assert.ok(/<h1(?:\s[^>]*)?>/i.test(text),agent+" challenge");if(mode==="production")assert.ok(!/noindex/i.test((robotsMeta.exec(text)?.[1]||"")+" "+(r.headers.get("x-robots-tag")||"")));access.push({agent,status:r.status})}
 if(www){const w=new URL(www);assert.equal(w.protocol,"https:");assert.equal(w.origin,www);assert.equal(w.hostname,"www."+url.hostname);const r=await get("/",agents[0],www);assert.ok([301,308].includes(r.status));assert.equal(new URL(r.headers.get("location"),www).href,url.origin+"/")}
 return {origin:url.origin,mode,routes:results,agents:access,aliases:aliases.length,wwwChecked:!!www,actualIndexVerified:false,actualCrawlerIdentityVerified:false,advertisingVerified:false,hostedRollbackVerified:false}
}
if(process.argv[1]?.endsWith("hosted-acceptance.mjs")){const [origin,mode="preview",whitelist,www]=process.argv.slice(2);if(!origin)throw Error("Usage: node scripts/hosted-acceptance.mjs https://actual-domain preview|production [approved-paths.json] [https://www.actual-domain]");if(mode==="production"&&!whitelist)throw Error("Production requires an explicit approved path whitelist; a test candidate is not approval");const paths=whitelist?JSON.parse(await readFile(whitelist,"utf8")):[...previewRoutes];assert.ok(Array.isArray(paths)&&paths.length&&new Set(paths).size===paths.length&&paths.every(p=>previewRoutes.has(p)),"Invalid approved path whitelist");const aliases=(await readFile("dist/_redirects","utf8")).trim().split("\n").map(s=>s.split(/\s+/).slice(0,2)).filter(([,to])=>paths.includes(to));console.log(JSON.stringify(await inspectHosted(origin,{mode,paths,aliases,www}),null,2))}
