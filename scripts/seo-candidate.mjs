// Offline metadata projection. Production packaging requires explicit release authorization; never writes to dist or deploys.
import {readFile,writeFile,mkdir,rm,cp,stat} from "node:fs/promises";
import {join,resolve,sep} from "node:path";import assert from "node:assert/strict";
import {previewRoutes} from "../src/capabilities.mjs";
import {validateProductionAuthorization} from "./production-authorization.mjs";
import {projectSearchIdentity} from "./search-identity.mjs";
import {site} from "./site-brand.mjs";
const production=process.argv.includes("--production");
const source=resolve("dist");
const routes=JSON.parse(await readFile("data/routes.json","utf8"));const selected=routes.filter(r=>previewRoutes.has(r.path)&&r.path!=="/glb-to-gltf/").map(r=>r.path);
assert.equal(selected.length,63);
const gates=JSON.parse(await readFile("data/release-gates.json","utf8"));
const approval=production?validateProductionAuthorization(gates,selected):null;
const host=approval?.origin||"https://meshcad.invalid",root=resolve(production?"release-dist":"test-artifacts/seo-candidate");assert.ok(!root.startsWith(source+sep)&&root!==source);await rm(root,{recursive:true,force:true});await mkdir(root,{recursive:true});await cp(source,root,{recursive:true});
const links=selected.map(p=>host+p);const xml='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+links.map(l=>'<url><loc>'+l+'</loc></url>').join("\n")+'\n</urlset>\n';
await writeFile(join(root,"sitemap.xml"),xml);await writeFile(join(root,"robots.txt"),"User-agent: *\nAllow: /\nSitemap: "+host+"/sitemap.xml\n");
const redirects=(await readFile("dist/_redirects","utf8")).trim().split("\n").filter(line=>selected.includes(line.split(/\s+/)[1]));for(const line of redirects){const [from,to,code]=line.split(/\s+/);assert.equal(code,"301");assert.ok(!selected.includes(from)&&selected.includes(to))}await writeFile(join(root,"_redirects"),redirects.join("\n")+"\n");
const evidence=[],selectedSet=new Set(selected),excludedSet=new Set(routes.map(r=>r.path).filter(p=>!selectedSet.has(p))),info=new Set(['/about/','/privacy/','/terms/','/licenses/']);
// Preserve noncanonical pages, worker assets, legal pages, and all runtime files in this offline candidate. Remove the blanket HTTP noindex only in the reserved-host test copy; retain explicit noindex on every excluded HTML page. Never deploy this fixture.
const header=await readFile(join(source,"_headers"),"utf8");const candidateHeader=header.replace("  X-Robots-Tag: noindex, follow\n","");assert.notEqual(candidateHeader,header);await writeFile(join(root,"_headers"),candidateHeader);
const graph=new Map();let removedUnqualifiedLinks=0;
for(const p of selected){const original=await readFile(join(source,p.slice(1),"index.html"),"utf8");assert.match(original,/<meta name="robots" content="noindex,follow">/);const canonical=host+p;let html=original.replace('<meta name="robots" content="noindex,follow">','<meta name="robots" content="index,follow"><link rel="canonical" href="'+canonical+'">');
// Remove whole
// generated tool anchors targeting unqualified tool routes, not arbitrary text.
html=html.replace(/<a\b[^>]*\bhref="([^"]+)"[^>]*>[\s\S]*?<\/a>/gi,(anchor,target)=>{
 if(excludedSet.has(target)){removedUnqualifiedLinks++;return "";}return anchor;
});
const targets=new Set();
for(const match of html.matchAll(/href="(\/[^"#?]*)"/g)){
 const target=match[1];if(!target.endsWith("/"))continue;
 assert.ok(selectedSet.has(target)||info.has(target),p+" unqualified or broken local page link: "+target);
 if(selectedSet.has(target))targets.add(target);
 else await stat(join(root,target.slice(1),"index.html"));
}
for(const match of html.matchAll(/(?:href|src)="(\/[^"#?]*)"/g)){const target=match[1];if(target.endsWith("/"))continue;const file=resolve(root,"."+target);assert.ok(file.startsWith(root+sep));assert.ok((await stat(file)).isFile(),p+" missing local resource "+target)}
graph.set(p,targets);
html=projectSearchIdentity(html,{origin:host,path:p,brand:site.brand});
if(production)html=html.replaceAll("3D Convert Lab · Engineering preview","3D Convert Lab").replace('<span class="preview-badge">ENGINEERING PREVIEW</span>',"");
assert.equal([...html.matchAll(/rel="canonical"/g)].length,1);assert.ok(xml.includes("<loc>"+canonical+"</loc>"));const ld=JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1]);assert.equal(ld["@type"],"WebApplication");assert.equal(ld.url,canonical);assert.equal(ld["@id"],canonical+"#application");assert.equal(ld.isPartOf["@id"],host+"/#website");assert.ok(!ld.aggregateRating);assert.ok(html.includes('property="og:url" content="'+canonical+'"'));await mkdir(join(root,p.slice(1)),{recursive:true});await writeFile(join(root,p.slice(1),"index.html"),html);evidence.push({path:p,canonical,metadata:true,conditionalReviewRequired:!production})}
const reached=new Set(["/"]),pending=["/"];while(pending.length){for(const target of graph.get(pending.pop())||[])if(!reached.has(target)){reached.add(target);pending.push(target);}}
assert.equal(reached.size,selected.length,"Unreachable provisional canonical tool routes");
for(const target of selected.filter(p=>p!=="/"))assert.ok(graph.get("/").has(target), "Homepage lacks provisional tool link: "+target);
for(const p of [...excludedSet,...info]){const f=join(root,p.slice(1),"index.html");if(excludedSet.has(p)&&!previewRoutes.has(p))continue;const html=await readFile(f,"utf8");assert.match(html,/<meta name="robots" content="noindex,follow">/);assert.ok(!html.includes('rel="canonical"'));}
assert.equal(new Set(links).size,links.length);assert.ok(!xml.includes("/glb-to-gltf/")&&xml.includes("/openscad-playground/")&&xml.includes("/scad-to-stl/"));await assert.rejects(stat(join(source,"sitemap.xml")),{code:"ENOENT"});assert.match(await readFile(join(source,"_headers"),"utf8"),/X-Robots-Tag: noindex, follow/);
if(production){
 for(const p of info){const file=join(root,p.slice(1),"index.html");let html=await readFile(file,"utf8");html=html.replaceAll("3D Convert Lab · Engineering preview","3D Convert Lab");if(p==="/about/"){html=html.replace("3D Convert Lab is a development preview of a free local 3D toolkit. This build is not production-certified.","3D Convert Lab is a free local 3D toolkit. Outputs are not manufacturing-certified.").replace(/<p id="site-contact">[^]*?<\/p>/,'<p id="site-contact">Contact: <a href="mailto:'+approval.contactEmail+'">'+approval.contactEmail+'</a></p>');if(!html.includes('id="site-contact"'))html=html.replace("<footer",'<p id="site-contact">Contact: <a href="mailto:'+approval.contactEmail+'">'+approval.contactEmail+'</a></p><footer');}if(p==="/terms/")html=html.replace("provided as a development preview without","provided without");await writeFile(file,html);}
 const error=join(root,"404.html");await writeFile(error,(await readFile(error,"utf8")).replace("This tool is not available in the preview.","This tool is not available.").replace("Only working preview routes are published.","Check the address or return to the workbench."));
}
if(production)await mkdir("test-artifacts",{recursive:true});
await writeFile(join(production?resolve("test-artifacts"):root,"evidence.json"),JSON.stringify({testOnly:!production,hostname:host,productionApproved:production,provisionalMetadataRoutes:evidence,excluded:["/glb-to-gltf/"],internalLinkProjection:{reachable:reached.size,removedUnqualifiedLinks,linkedToolEdges:[...graph.values()].reduce((n,v)=>n+v.size,0)},completeOfflineArtifact:true,limitations:production?"Approved ad-free offline package; no deployment, DNS, indexation, or actual advertising claim.":"Reserved-host offline candidate with actual runtime assets and preserved noncanonical pages; never deploy. Not an approved production whitelist, browser crawl, SERP or live index test."},null,2));console.log("SEO candidate: 63 provisional canonical URLs and sitemap entries; "+reached.size+" reachable tool routes, "+removedUnqualifiedLinks+" excluded tool links removed from fixture; aliases and preview non-index isolation verified.");
