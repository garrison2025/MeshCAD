// GPL-3.0-only when distributed in the operator-authorized SCAD Studio source package.
// Builds the three independent SCAD pages and their exact corresponding application source.
// All runtime downloads occur during the build, not in a visitor's browser.
import assert from "node:assert/strict";
import {readFile,writeFile,mkdir,cp,mkdtemp,rm,stat} from "node:fs/promises";
import {join,resolve,dirname} from "node:path";
import {tmpdir} from "node:os";
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
import {pathToFileURL} from "node:url";
import {unzipSync,zipSync,strToU8,strFromU8} from "fflate";
import {routeGuides} from "../src/route-guides.mjs";
import {editorial} from "../src/editorial.mjs";
const relatedLabels={"/stl-viewer/":"STL Viewer & Dimensions","/stl-editor/":"Online STL Editor","/stl-repair/":"STL Repair & Mesh Fixer"};
const root=resolve("."),prefix="/scad-studio",routePaths=["/openscad-playground/","/openscad-viewer/","/scad-to-stl/"];
const hash=b=>createHash("sha256").update(b).digest("hex");
const json=async p=>JSON.parse(await readFile(p,"utf8"));
const pretty=x=>JSON.stringify(x,null,2)+"\n";
const safe=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const zip=files=>zipSync(Object.fromEntries(Object.keys(files).sort().map(n=>[n,files[n]])),{level:6,mtime:new Date(2020,0,1,0,0,0)});
async function get(url,digest,size,local){
 const u=new URL(url);assert.equal(u.origin,"https://github.com");assert.ok(u.pathname.startsWith("/garrison2025/MeshCAD/releases/download/"));
 let b;if(local)b=await readFile(local);else{
  const r=await fetch(u,{signal:AbortSignal.timeout(120000)});
  assert.equal(r.status,200,"Pinned SCAD input unavailable");assert.ok(r.body);
  const parts=[];let n=0;for await(const c of r.body){n+=c.length;assert.ok(n<=(size||25*1024*1024),"Unexpected download size");parts.push(c)}b=Buffer.concat(parts)
 }
 if(size)assert.equal(b.length,size,"Pinned input length mismatch");
 assert.equal(hash(b),digest,"Pinned input digest mismatch: "+u.pathname);
 return b
}
export function verifyScadRuntime(b,pin){
 assert.equal(b.length,pin.bytes);assert.equal(hash(b),pin.sha256);
 const names=new Set();let total=0;
 const files=unzipSync(new Uint8Array(b),{filter:f=>{
  assert.ok(!f.name.startsWith("/")&&!f.name.includes("\\")&&!/[\x00-\x1f]/.test(f.name)&&f.name.split("/").every(p=>p&&p!=="."&&p!==".."),"Unsafe runtime path");
  assert.ok(!names.has(f.name),"Duplicate runtime path");names.add(f.name);
  total+=f.originalSize;assert.ok(f.originalSize<=25*1024*1024&&total<=64*1024*1024);
  return true
 }});
 const m=JSON.parse(strFromU8(files["manifest.json"]));
 assert.equal(m.engine,"OpenSCAD");assert.equal(m.sourceCommit,"04834adb1ba3c9a6e4160747c91cbadbce9c37b3");
 assert.equal(m.recipeCommit,"dc2ff913b4193b1ebfef863da3f7e84f8fbc1e11");
 assert.equal(m.publicSourceRebuildRun,pin.publicSourceRebuildRun);assert.equal(m.bitIdentical,true);
 assert.equal(m.threeWorkbenchesAndFontPassed,true);assert.equal(m.sourceAndNoticesEngineeringQualified,true);
 const seen=new Set();
 for(const f of m.files){assert.ok(!seen.has(f.path));seen.add(f.path);assert.ok(files[f.path],"Missing runtime member: "+f.path);assert.equal(files[f.path].length,f.bytes);assert.equal(hash(files[f.path]),f.sha256)}
 assert.deepEqual([...names].sort(),[...seen,"manifest.json"].sort());
 for(const [n,d] of Object.entries(pin.engine))assert.equal(hash(files[n]),d,"Unexpected SCAD engine generation");
 const verification=JSON.parse(strFromU8(files["source-and-notice-verification.json"]));
 assert.equal(verification.originalNoticeFilesChecked,488);assert.equal(verification.linkedMembers,1205);assert.equal(verification.archiveCount,23);
 assert.equal(Object.keys(verification.generatedFiles).length,9);assert.equal(verification.bitIdenticalToPreviouslyQualifiedPair,true);
 assert.ok(Object.keys(files).filter(n=>n.startsWith("notices/")).length>=400);
 return {files,manifest:m,verification}
}
const fontBase="https://github.com/garrison2025/MeshCAD/releases/download/scad-dejavu-font-source-2.37-8/";
const importmap='{"imports":{"three":"/scad-studio/vendor/three/build/three.module.js","three/addons/":"/scad-studio/vendor/three/addons/"}}';
export const scadImportMapHash=createHash("sha256").update(importmap).digest("base64");
async function sourceArchive(routes,pin){
 // Copy only the authorized independent app and its necessary source/build files.
 const files={};
 for(const n of ["src/scad-workbench.mjs","src/scad-sample.mjs","src/scad-workbench.css","src/scad-input.mjs","src/mesh.mjs","src/intersections.mjs","src/style.css","scripts/scad-candidate-worker.mjs","scripts/scad-ui-build.mjs","scripts/scad-site-build.mjs","scripts/scad-ui-test.mjs","scripts/scad-search-projection.mjs","scripts/search-identity.mjs","LICENSE-SCAD-STUDIO.md","licenses/scad-studio-GPL-3.0-only.txt","data/scad-runtime-pin.json"])files[n]=new Uint8Array(await readFile(n));
 files["COPYING"]=files["licenses/scad-studio-GPL-3.0-only.txt"];
 files["THREE-LICENSE.txt"]=new Uint8Array(await readFile("node_modules/three/LICENSE"));
 files["FFLATE-LICENSE.txt"]=new Uint8Array(await readFile("node_modules/fflate/LICENSE"));
 files["data/routes.json"]=strToU8(pretty(routes));
 files["src/route-guides.mjs"]=strToU8("export const routeGuides="+JSON.stringify(Object.fromEntries(routes.map(r=>[r.path,routeGuides[r.path]])),null,2)+";\n");
 files["src/editorial.mjs"]=strToU8("export const editorial="+JSON.stringify(Object.fromEntries(routes.map(r=>[r.path,editorial[r.path]])),null,2)+";\n");
 const pkg={name:"meshcad-scad-studio",version:"0.1.0",private:true,type:"module",license:"GPL-3.0-only",scripts:{build:"node scripts/scad-site-build.mjs",test:"node scripts/scad-ui-test.mjs dist"},dependencies:{three:"0.180.0",fflate:"0.8.3"},devDependencies:{playwright:"1.56.1"}};
 const lock=await json("package-lock.json"),packages={"":{name:pkg.name,version:pkg.version,license:pkg.license,dependencies:pkg.dependencies,devDependencies:pkg.devDependencies}};
 for(const n of ["node_modules/three","node_modules/fflate","node_modules/playwright","node_modules/playwright-core","node_modules/fsevents"]){assert.ok(lock.packages[n],n);packages[n]=lock.packages[n]}
 files["package.json"]=strToU8(pretty(pkg));files["package-lock.json"]=strToU8(pretty({name:pkg.name,version:pkg.version,lockfileVersion:3,requires:true,packages}));
 files["README.md"]=strToU8([
 "# MeshCAD SCAD Studio — corresponding application source (GPLv3)",
 "This package contains the exact independent three-tool application source and scripts used by the site build. The operator's scoped grant is in LICENSE-SCAD-STUDIO.md; COPYING is GPLv3. Unrelated MeshCAD code is not relicensed. Original third-party terms are preserved.",
 "Use Node.js 22, run npm ci --ignore-scripts --no-audit --no-fund, then npm run build. The build downloads and verifies the exact OpenSCAD runtime and DejaVu font, produces dist with three tool pages, and generates its own corresponding application source archive. You may also supply MESHCAD_SCAD_RUNTIME_ARCHIVE, MESHCAD_GLYPH_FIXTURE and MESHCAD_GLYPH_NOTICE paths to the matching downloaded files. Run npx playwright install chromium and MESHCAD_GLYPH_FIXTURE=dist/scad-studio/audit-font.ttf npm test to exercise the three pages.",
 "To reproduce the indexed 3D Convert Lab public SCAD HTML exactly, first build normally, then run node scripts/scad-search-projection.mjs dist. This deterministic metadata-only step leaves the entire SCAD runtime and source archives unchanged. The main-site Cloudflare header rules are managed separately.",
 "Full engine source, generated inputs, linker evidence and original notices: "+pin.releaseUrl,
 "Project and recipe: https://github.com/garrison2025/MeshCAD/releases/tag/openscad-project-source-audit-2026-12-05",
 "Native dependencies: https://github.com/garrison2025/MeshCAD/releases/tag/openscad-native-dependency-source-audit-2026-12-05",
 "SDK source and build recipe: https://github.com/garrison2025/MeshCAD/releases/tag/scad-sdk-build-source-supplement-2026-12-05",
 "DejaVu font source: https://github.com/garrison2025/MeshCAD/releases/tag/scad-dejavu-font-source-2.37-8",
 "Three.js 0.180.0 source and MIT terms: https://github.com/mrdoob/three.js/tree/r180. fflate is a build-only dependency; its MIT license is included. The runtime package includes original upstream notices and GPLv3 text. No engine binary is included in this source archive. No restrictions additional to GPLv3 are imposed.",
 "The public engine source rebuild in run 47475565624 reproduced the exact JS/WASM hashes. Verify SOURCE-MANIFEST.json and data/scad-runtime-pin.json."
 ].join("\n\n")+"\n");
 const records=Object.keys(files).sort().map(path=>({path,bytes:files[path].length,sha256:hash(files[path])}));
 files["SOURCE-MANIFEST.json"]=strToU8(pretty({license:"GPL-3.0-only",sourceOnly:true,engineDistributed:false,scope:"Independent SCAD Studio application and necessary corresponding source only; third-party licenses retained",runtimeRelease:pin.releaseId,files:records}));
 return zip(files)
}
async function headers(out){
 const p=join(out,"_headers");let s;
 try{s=await readFile(p,"utf8")}catch(e){if(e.code!=="ENOENT")throw e;s="/*\n  X-Robots-Tag: noindex, follow\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: no-referrer\n  X-Frame-Options: DENY\n  Content-Security-Policy: default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' blob: data:; worker-src 'self' blob:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'\n"}
 assert.match(s,/script-src [^;]+;/);
 s=s.replace(/script-src ([^;]+);/,(whole,v)=>v.includes("'sha256-"+scadImportMapHash+"'")?whole:"script-src "+v+" 'sha256-"+scadImportMapHash+"';");
 s+="\n/scad-studio/worker.mjs\n  ! Content-Security-Policy\n  Content-Security-Policy: default-src 'none'; script-src 'self' 'unsafe-eval'; connect-src 'self'; worker-src 'none'; object-src 'none'\n";
 await writeFile(p,s)
}
export async function buildScadSite(out="dist"){
 out=resolve(out);const pin=await json("data/scad-runtime-pin.json"),all=await json("data/routes.json");
 const routes=routePaths.map(path=>all.find(r=>r.path===path));assert.ok(routes.every(r=>r&&editorial[r.path]?.length===3&&routeGuides[r.path]?.length===3));
 const runtime=await get(pin.url,pin.sha256,pin.bytes,process.env.MESHCAD_SCAD_RUNTIME_ARCHIVE);
 const {files,manifest,verification}=verifyScadRuntime(runtime,pin);
 const font=await get(fontBase+"DejaVuSans.ttf","ae7b7855e115a5966d8b1b3f80f254ccc117ec86f9965e202ee2940453837280",759720,process.env.MESHCAD_GLYPH_FIXTURE);
 const fontNotice=await get(fontBase+"FONT-COPYRIGHT.txt","63d3ba759d12804c5b31a9d5940d855c1820d1f5999e6b0872eb1c7ff045fbc9",null,process.env.MESHCAD_GLYPH_NOTICE);
 const temp=await mkdtemp(join(tmpdir(),"meshcad-scad-site-"));
 try{
  for(const n of Object.keys(pin.engine))await writeFile(join(temp,n),files[n]);
  await writeFile(join(temp,"input-font.ttf"),font);await writeFile(join(temp,"input-font-notice.txt"),fontNotice);
  execFileSync(process.execPath,["scripts/scad-ui-build.mjs",temp],{cwd:root,stdio:"inherit",env:{...process.env,MESHCAD_GLYPH_FIXTURE:join(temp,"input-font.ttf"),MESHCAD_GLYPH_NOTICE:join(temp,"input-font-notice.txt")}});
  const dir=join(out,"scad-studio");await mkdir(dir,{recursive:true});
  const deployed=["openscad.js","openscad.wasm","worker.mjs","scad-workbench.mjs","scad-sample.mjs","scad-workbench.css","scad-input.mjs","mesh.mjs","intersections.mjs","style.css","audit-font.ttf","FONT-COPYRIGHT.txt","icon.svg","vendor/three/build/three.module.js","vendor/three/build/three.core.js","vendor/three/addons/controls/OrbitControls.js"];
  await writeFile(join(temp,"icon.svg"),"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 48 48\" fill=\"none\"><path d=\"M24 3 43 14v20L24 45 5 34V14L24 3Z M5 14l19 11 19-11 M24 25v20 M24 3v22 M5 34l38-20 M43 34 5 14\" stroke=\"#63dfca\" stroke-width=\"1.7\" stroke-linejoin=\"round\"/></svg>");
  for(const n of deployed){const dest=join(dir,n);await mkdir(dirname(dest),{recursive:true});await cp(join(temp,n),dest)}
  for(const n of ["COPYING","README.txt"])await writeFile(join(dir,n),files[n]);
  await cp("LICENSE-SCAD-STUDIO.md",join(dir,"LICENSE-SCAD-STUDIO.md"));await cp("node_modules/three/LICENSE",join(dir,"THREE-LICENSE.txt"));
  const notices=Object.fromEntries(Object.entries(files).filter(([n])=>!(n in pin.engine)));
  await writeFile(join(dir,"notices.zip"),zip(notices));
  await writeFile(join(dir,"source.zip"),await sourceArchive(routes,pin));
  const links='<footer class="scad-note"><a href="/">3D Convert Lab tools</a> · <a href="'+prefix+'/COPYING">GPLv3</a> · <a href="'+prefix+'/source.zip">Application source ZIP</a> · <a href="'+prefix+'/notices.zip">Original third-party notices</a> · <a href="'+prefix+'/FONT-COPYRIGHT.txt">Font license</a> · <a href="'+safe(pin.releaseUrl)+'">Engine corresponding source and build materials</a></footer>';
  for(const r of routes){
   let html=await readFile(join(temp,r.path.slice(1),"index.html"),"utf8");
   html=html.replace("noindex,nofollow","noindex,follow").replace("INTERNAL QUALIFICATION · NOT FOR DISTRIBUTION","LOCAL SCAD STUDIO · GPLv3").replace("Engine distribution approval is pending.","The runtime is built from the public corresponding source. The included DejaVu Sans font is available for local text geometry.");
   for(const p of ["/style.css","/scad-workbench.css","/scad-workbench.mjs","/vendor/three/"])html=html.split('"'+p).join('"'+prefix+p);
   assert.ok(html.includes('<script type="importmap">'+importmap+'</script>'));
   const desc=editorial[r.path][0],ld=JSON.stringify({"@context":"https://schema.org","@type":"WebApplication",name:r.h1,description:desc,applicationCategory:"UtilitiesApplication",operatingSystem:"Web browser",isAccessibleForFree:true,offers:{"@type":"Offer",price:"0",priceCurrency:"USD"}}).replace(/</g,"\\u003c");
   html=html.replace("</head>",'<link rel="icon" href="/scad-studio/icon.svg" type="image/svg+xml"><meta name="description" content="'+safe(desc)+'"><script type="application/ld+json">'+ld+'</script></head>');
   // FAQ and related-link ownership is the original route registry, not invented routes.
   const faq='<h2>Frequently asked questions</h2>'+r.faq.map((q,i)=>'<details><summary>'+safe(q)+'</summary><p>'+safe(editorial[r.path][i+1])+'</p></details>').join("");
   const related='<h2>Related tools</h2><div class="related">'+r.related.map(p=>'<a href="'+safe(p)+'">'+safe(relatedLabels[p]||routes.find(x=>x.path===p)?.h1||p.replaceAll("/","").replaceAll("-"," "))+'</a>').join("")+'</div>';
   assert.ok(html.includes("</section></article></main></body></html>"));
   html=html.replace("</section></article></main></body></html>","</section>"+faq+related+"</article>"+links+"</main></body></html>");
   // Brand the three independent pages inside their own corresponding-source build.
   // The main-site projection must not mutate these pages afterward.
   html=html.replaceAll("MeshCAD / SCAD STUDIO","3D Convert Lab / SCAD STUDIO").replace(/(<title>[^<]*) \| MeshCAD(<\/title>)/g,"$1 | 3D Convert Lab$2");
   const title=html.match(/<title>([^<]+)<\/title>/)?.[1];
   assert.ok(title&&title.endsWith(" | 3D Convert Lab"));
   html=html.replace("</head>",'<meta property="og:site_name" content="3D Convert Lab"><meta property="og:title" content="'+title+'"><meta property="og:description" content="'+safe(desc)+'"></head>');
   await mkdir(join(out,r.path.slice(1)),{recursive:true});await writeFile(join(out,r.path.slice(1),"index.html"),html)
  }
  const records=[];for(const n of [...deployed,"COPYING","README.txt","LICENSE-SCAD-STUDIO.md","THREE-LICENSE.txt","notices.zip","source.zip"]){const b=await readFile(join(dir,n));assert.ok(b.length<=25*1024*1024);records.push({path:"scad-studio/"+n,bytes:b.length,sha256:hash(b)})}
  const result={schema:1,releaseId:pin.releaseId,releaseUrl:pin.releaseUrl,qualificationRun:pin.qualificationRun,publicSourceRebuildRun:pin.publicSourceRebuildRun,bitIdentical:true,engineeringQualified:true,independentLegalOpinion:false,originalNoticeFilesChecked:verification.originalNoticeFilesChecked,linkedMembers:verification.linkedMembers,sourceArchive:"/scad-studio/source.zip",noticeArchive:"/scad-studio/notices.zip",routes:routePaths,files:records};
  await writeFile(join(dir,"distribution.json"),pretty(result));
  await headers(out);
  console.log("SCAD site build: three independent routes, exact pinned runtime, GPL source and original notices emitted.")
 }finally{await rm(temp,{recursive:true,force:true})}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)await buildScadSite(process.argv[2]||"dist");
