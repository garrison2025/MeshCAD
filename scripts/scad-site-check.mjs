// Verify the exact independently scoped SCAD site output and corresponding source offer.
import assert from "node:assert/strict";
import {readFile,readdir,mkdir,writeFile,mkdtemp,rm,stat} from "node:fs/promises";
import {join,resolve,dirname} from "node:path";
import {tmpdir} from "node:os";
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
import {pathToFileURL} from "node:url";
import {unzipSync,strFromU8} from "fflate";
const hash=b=>createHash("sha256").update(b).digest("hex");
const json=async p=>JSON.parse(await readFile(p,"utf8"));
const decode=b=>JSON.parse(strFromU8(b));
function unzip(b){
 const seen=new Set();let total=0;
 return unzipSync(new Uint8Array(b),{filter:f=>{
  assert.ok(!f.name.startsWith("/")&&!f.name.includes("\\")&&!/[\x00-\x1f]/.test(f.name)&&f.name.split("/").every(p=>p&&p!=="."&&p!==".."));
  assert.ok(!seen.has(f.name));seen.add(f.name);total+=f.originalSize;
  assert.ok(total<=64*1024*1024&&f.originalSize<=25*1024*1024);return true;
 }});
}
async function walk(dir,prefix=""){const out=[];for(const e of await readdir(dir,{withFileTypes:true})){const n=prefix+e.name;if(e.isDirectory())out.push(...await walk(join(dir,e.name),n+"/"));else{assert.ok(e.isFile(),"Unexpected site asset");out.push(n)}}return out.sort()}
function same(b,r){assert.ok(b,r.path+" missing");assert.equal(b.length,r.bytes,r.path);assert.equal(hash(b),r.sha256,r.path)}
export async function verifyScadSite(root="dist"){
 const pin=await json("data/scad-runtime-pin.json"),m=await json(join(root,"scad-studio/distribution.json"));
 assert.equal(m.releaseId,pin.releaseId);assert.equal(m.qualificationRun,47477584285);assert.equal(m.publicSourceRebuildRun,47475565624);assert.equal(m.bitIdentical,true);assert.equal(m.engineeringQualified,true);assert.equal(m.originalNoticeFilesChecked,488);
 const routes=["/openscad-playground/","/openscad-viewer/","/scad-to-stl/"];assert.deepEqual(m.routes,routes);
 const paths=new Set();
 for(const f of m.files){assert.ok(f.path.startsWith("scad-studio/")&&!paths.has(f.path));paths.add(f.path);same(await readFile(join(root,f.path)),f)}
 assert.deepEqual(await walk(join(root,"scad-studio")),[...paths].map(n=>n.slice("scad-studio/".length)).concat("distribution.json").sort());
 for(const [n,h] of Object.entries(pin.engine))assert.equal(hash(await readFile(join(root,"scad-studio",n))),h,n);
 const source=unzip(await readFile(join(root,"scad-studio/source.zip"))),sm=decode(source["SOURCE-MANIFEST.json"]);
 assert.equal(sm.license,"GPL-3.0-only");assert.equal(sm.sourceOnly,true);assert.equal(sm.engineDistributed,false);assert.equal(sm.runtimeRelease,pin.releaseId);
 assert.deepEqual(Object.keys(source).sort(),sm.files.map(r=>r.path).concat("SOURCE-MANIFEST.json").sort());
 for(const r of sm.files){assert.ok(!/\.(wasm|o|a|so|dll|exe)$/i.test(r.path));same(source[r.path],r)}
 assert.deepEqual(decode(source["data/routes.json"]).map(x=>x.path),routes);
 assert.deepEqual(decode(source["data/scad-runtime-pin.json"]),pin);
 for(const n of ["scad-workbench.mjs","scad-sample.mjs","scad-workbench.css","scad-input.mjs","mesh.mjs","intersections.mjs","style.css"])assert.equal(hash(source["src/"+n]),hash(await readFile(join(root,"scad-studio",n))),n);
 assert.equal(hash(source["scripts/scad-candidate-worker.mjs"]),hash(await readFile(join(root,"scad-studio/worker.mjs"))));
 assert.equal(hash(source["COPYING"]),hash(await readFile(join(root,"scad-studio/COPYING"))));
 const notices=unzip(await readFile(join(root,"scad-studio/notices.zip"))),nm=decode(notices["manifest.json"]),verification=decode(notices["source-and-notice-verification.json"]);
 assert.equal(nm.sourceAndNoticesEngineeringQualified,true);assert.equal(verification.originalNoticeFilesChecked,488);
 const expected=nm.files.filter(r=>!(r.path in pin.engine));assert.deepEqual(Object.keys(notices).sort(),expected.map(r=>r.path).concat("manifest.json").sort());
 for(const r of expected)same(notices[r.path],r);
 for(const n of Object.keys(pin.engine))assert.equal(nm.files.find(r=>r.path===n).sha256,pin.engine[n]);
 for(const route of routes){const html=await readFile(join(root,route.slice(1),"index.html"),"utf8");for(const link of ["/scad-studio/source.zip","/scad-studio/notices.zip","/scad-studio/COPYING",pin.releaseUrl])assert.ok(html.includes('href="'+link+'"'),route+" source offer missing");assert.match(html,/noindex,follow/);assert.ok(!html.includes("NOT FOR DISTRIBUTION"))}
 console.log("SCAD site hashes, exact source archive and all original notice files verified.");
 return {source,manifest:m,routes};
}
async function independentRebuild(root){
 root=resolve(root);const {source,manifest,routes}=await verifyScadSite(root),temp=await mkdtemp(join(tmpdir(),"meshcad-scad-rebuild-"));
 try{
  for(const [n,b] of Object.entries(source)){const p=join(temp,n);await mkdir(dirname(p),{recursive:true});await writeFile(p,b)}
  execFileSync("npm",["ci","--ignore-scripts","--no-audit","--no-fund"],{cwd:temp,stdio:"inherit"});
  execFileSync(process.execPath,["scripts/scad-site-build.mjs","dist"],{cwd:temp,stdio:"inherit",env:{...process.env,MESHCAD_GLYPH_FIXTURE:join(root,"scad-studio/audit-font.ttf"),MESHCAD_GLYPH_NOTICE:join(root,"scad-studio/FONT-COPYRIGHT.txt")}});
  for(const f of manifest.files)same(await readFile(join(temp,"dist",f.path)),f);
  for(const route of routes){const n=join(route.slice(1),"index.html");assert.deepEqual(await readFile(join(temp,"dist",n)),await readFile(join(root,n)),route)}
  console.log("Independent extracted GPL source ZIP reproduced every scoped site asset and all three HTML pages byte-for-byte.");
  // The search candidate is generated before this test in CI. Reproduce its three
  // indexed pages using only the extracted corresponding-source archive.
  const searchRoot=resolve("search-dist");
  if(await stat(searchRoot).then(s=>s.isDirectory(),e=>{if(e.code==="ENOENT")return false;throw e})){
   execFileSync(process.execPath,["scripts/scad-search-projection.mjs","dist"],{cwd:temp,stdio:"inherit"});
   for(const route of routes){const n=join(route.slice(1),"index.html"),html=await readFile(join(searchRoot,n),"utf8");assert.match(html,/<meta name="robots" content="index,follow">/);assert.deepEqual(await readFile(join(temp,"dist",n)),await readFile(join(searchRoot,n)),route+" indexed HTML");}
   for(const f of manifest.files){same(await readFile(join(searchRoot,f.path)),f);same(await readFile(join(temp,"dist",f.path)),f)}
   console.log("Independent extracted GPL source ZIP reproduced all three indexed SCAD HTML pages byte-for-byte, with runtime assets unchanged.");
  }

 }finally{await rm(temp,{recursive:true,force:true})}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){if(process.argv.includes("--rebuild"))await independentRebuild("dist");else await verifyScadSite("dist")}
