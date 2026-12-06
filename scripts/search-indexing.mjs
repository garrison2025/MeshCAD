// Explicit owner-authorized search visibility; does not certify commercial release.
import assert from "node:assert/strict";
import {readFile,writeFile,readdir,rm,cp,mkdir,stat} from "node:fs/promises";
import {resolve,join,sep} from "node:path";
import {pathToFileURL} from "node:url";
import {site} from "./site-brand.mjs";
import {projectIndexablePage} from "./scad-search-projection.mjs";
import {filterToolLinks,auditToolLinks,verifyReachability} from "./qualified-links.mjs";
import {previewRoutes} from "../src/capabilities.mjs";
export function validateSearchPolicy(p,routes){
 assert.equal(p.schema,1);assert.equal(p.enabled,true);assert.match(p.ownerAuthorizedOn,/^\d{4}-\d{2}-\d{2}$/);assert.equal(p.origin,site.origin);assert.equal(p.branch,"main");
 const active=routes.filter(r=>previewRoutes.has(r.path)).map(r=>r.path);
 assert.equal(active.length,64);assert.equal(p.indexRoutes.length,63);assert.equal(p.heldRoutes.length,1);
 assert.deepEqual([...p.heldRoutes].sort(),["/glb-to-gltf/"]);
 assert.deepEqual([...p.indexRoutes,...p.heldRoutes].sort(),[...active].sort());
 assert.ok(p.indexRoutes.includes("/"));return p;
}
export async function buildIndexable(source,destination,policy){
 const src=resolve(source),out=resolve(destination);
 assert.notEqual(src,out);assert.ok(!out.startsWith(src+sep)&&!src.startsWith(out+sep));
 const routes=JSON.parse(await readFile("data/routes.json","utf8"));
 const p=validateSearchPolicy(policy,routes);await rm(out,{recursive:true,force:true});await cp(src,out,{recursive:true});
 const approved=new Set(p.indexRoutes),excluded=new Set(p.heldRoutes),graph=new Map();let removed=0;
 for(const path of approved){
  const file=join(out,path.slice(1),"index.html");let html=await readFile(file,"utf8");
  html=projectIndexablePage(html,{origin:p.origin,path,brand:site.brand});
  const projection=filterToolLinks(html,excluded);html=projection.html;removed+=projection.removed;
  // Independently rebuilt SCAD pages must keep exactly the same bytes.
  if(["/openscad-playground/","/openscad-viewer/","/scad-to-stl/"].includes(path))assert.equal(projection.removed,0,"SCAD body projection must remain independent");
  graph.set(path,await auditToolLinks(html,{root:out,path,selected:approved}));
  await writeFile(file,html);
 }
 const links=verifyReachability(graph,approved);console.log("Published tool graph:",JSON.stringify({...links,removedUnqualifiedLinks:removed}));
 // SCAD HTML is projected using the same script supplied in its corresponding-source archive.
 // Keep explicit meta noindex on all held and supporting HTML, and header noindex on non-HTML assets.
 const header=await readFile(join(src,"_headers"),"utf8");
 assert.match(header,/  X-Robots-Tag: noindex, follow/);
 // Cloudflare Pages supports header detachment for a matching path.
 // Keep global noindex for all assets and only detach it for exact approved custom-domain tool paths and crawl discovery documents.
 const rules=[...p.indexRoutes,"/sitemap.xml","/robots.txt"].map(path=>p.origin+path+"\n  ! X-Robots-Tag\n").join("\n");
 await writeFile(join(out,"_headers"),header.trimEnd()+"\n\n"+rules);
 const notice=JSON.parse(await readFile("data/indexnow.json","utf8"));
 assert.equal(notice.origin,p.origin);assert.match(notice.key,/^[a-f0-9]{32}$/);
 await writeFile(join(out,notice.key+".txt"),notice.key);
 const urls=p.indexRoutes.map(path=>p.origin+path);
 await writeFile(join(out,"sitemap.xml"),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(url=>"<url><loc>"+url+"</loc></url>").join("\n")+"\n</urlset>\n");
 await writeFile(join(out,"robots.txt"),"User-agent: *\nAllow: /\nSitemap: "+p.origin+"/sitemap.xml\n");
 for(const path of p.heldRoutes){const f=join(path.slice(1),"index.html");assert.deepEqual(await readFile(join(out,f)),await readFile(join(src,f)));assert.match(await readFile(join(out,f),"utf8"),/noindex,follow/);}
 await assert.rejects(stat(join(out,"ads.txt")),{code:"ENOENT"});
 console.log("Owner-authorized search release: "+urls.length+" canonical tool pages; one held; no ads; commercial release gates unchanged.");
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const p=JSON.parse(await readFile("data/search-indexing.json","utf8"));
 if(process.argv.includes("--candidate")){await buildIndexable("dist","search-dist",p);}
 else if(p.enabled&&process.env.CF_PAGES==="1"&&process.env.CF_PAGES_BRANCH===p.branch){
  await buildIndexable("dist","search-dist",p);
  await rm("dist",{recursive:true,force:true});await cp("search-dist","dist",{recursive:true});
  await rm("search-dist",{recursive:true,force:true});
 }else console.log("Default preview build preserved; no public indexing projection on non-production branch.");
}
