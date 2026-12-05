// Creates a standalone source-only SCAD Studio distribution. No engine binary is copied.
import {readFile,writeFile,mkdir,cp,readdir,stat} from "node:fs/promises";
import {resolve,dirname,join,relative,sep} from "node:path";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
const [destination,licensePath,revision]=process.argv.slice(2);
assert.ok(destination&&licensePath&&/^[0-9a-f]{40}$/.test(revision||""),"Usage: prepare-scad-source-release.mjs <new empty directory> <verified GPLv3 text> <source commit>");
const root=resolve("."),out=resolve(destination);
assert.ok(out!==root&&!out.startsWith(root+sep),"Source package must be outside repository");
await mkdir(out,{recursive:true});
assert.equal((await readdir(out)).length,0,"Use an empty destination");
const paths=["src/scad-workbench.mjs","src/scad-workbench.css","src/scad-input.mjs","src/mesh.mjs","src/intersections.mjs","src/style.css","scripts/scad-candidate-worker.mjs","scripts/scad-candidate.mjs","scripts/scad-ui-test.mjs","LICENSE-SCAD-STUDIO.md"];
for(const f of paths){await mkdir(dirname(join(out,f)),{recursive:true});await cp(f,join(out,f))}
const text=await readFile(licensePath,"utf8");
assert.match(text,/GNU GENERAL PUBLIC LICENSE/);assert.match(text,/Version 3, 29 June 2007/);assert.match(text,/END OF TERMS AND CONDITIONS/);assert.ok(text.length>30000);
await writeFile(join(out,"COPYING"),text);
await cp("node_modules/three/LICENSE",join(out,"THREE-LICENSE.txt"));
const only=new Set(["/openscad-viewer/","/openscad-playground/","/scad-to-stl/"]);
const routes=JSON.parse(await readFile("data/routes.json","utf8")).filter(x=>only.has(x.path)).map(x=>({...x,related:x.related.filter(p=>only.has(p))}));
assert.equal(routes.length,3);await mkdir(join(out,"data"),{recursive:true});await writeFile(join(out,"data/routes.json"),JSON.stringify(routes,null,2)+"\n");
const {routeGuides}=await import("../src/route-guides.mjs");
await writeFile(join(out,"src/route-guides.mjs"),"export const routeGuides="+JSON.stringify(Object.fromEntries(routes.map(x=>[x.path,routeGuides[x.path]])),null,2)+";\n");
const pkg={name:"meshcad-scad-studio",version:"0.1.0",private:true,type:"module",license:"GPL-3.0-only",scripts:{"build:candidate":"node scripts/scad-ui-build.mjs","test:engine":"node scripts/scad-candidate.mjs","test:ui":"node scripts/scad-ui-test.mjs"},dependencies:{three:"0.180.0"},devDependencies:{playwright:"1.56.1"}};
const lock=JSON.parse(await readFile("package-lock.json","utf8"));
const allow=["node_modules/three","node_modules/playwright","node_modules/playwright-core","node_modules/fsevents"];
const packages={"":{name:pkg.name,version:pkg.version,license:pkg.license,dependencies:pkg.dependencies,devDependencies:pkg.devDependencies}};
for(const name of allow){assert.ok(lock.packages[name],name);packages[name]=lock.packages[name]}
await writeFile(join(out,"package.json"),JSON.stringify(pkg,null,2)+"\n");await writeFile(join(out,"package-lock.json"),JSON.stringify({name:pkg.name,version:pkg.version,lockfileVersion:3,requires:true,packages},null,2)+"\n");
let build=await readFile("scripts/scad-ui-build.mjs","utf8");
const marker="for(const r of routes){";
assert.ok(build.includes(marker));
build=build.replace(marker,'for(const file of ["COPYING","LICENSE-SCAD-STUDIO.md","THREE-LICENSE.txt","THIRD-PARTY-NOTICES.md"])await cp(file,join(dir,file));\n'+marker);
build=build.replace("</section></article></main></body></html>","</section></article><footer class=\"scad-note\"><a href=\"/COPYING\">GPLv3</a> · <a href=\"/LICENSE-SCAD-STUDIO.md\">License scope</a> · <a href=\"/THIRD-PARTY-NOTICES.md\">Third-party notices and source</a></footer></main></body></html>");
assert.ok(build.includes('href="/COPYING"'));
await writeFile(join(out,"scripts/scad-ui-build.mjs"),build);
await writeFile(join(out,"THIRD-PARTY-NOTICES.md"),[
"# SCAD Studio third-party notices",
"OpenSCAD: upstream GPL-2.0-or-later; the proposed independent combined work uses GPLv3. Engine source commit 04834adb1ba3c9a6e4160747c91cbadbce9c37b3. Upstream source: https://github.com/openscad/openscad . WASM build recipe: https://github.com/openscad/openscad-wasm/tree/dc2ff913b4193b1ebfef863da3f7e84f8fbc1e11 .",
"Three.js 0.180.0: MIT, exact license in THREE-LICENSE.txt. Source: https://github.com/mrdoob/three.js/tree/r180 . The pinned npm package is identified by package-lock.json.",
"Playwright and optional fsevents are test-only, not part of the served application. Retain their upstream licenses if redistributed.",
"Font fixture: DejaVu Sans 2.37-8, applicable Bitstream Vera and Debian packaging notices are in https://github.com/garrison2025/MeshCAD/releases/tag/scad-dejavu-font-source-2.37-8 .",
"Source archives for upstream project/dependencies: https://github.com/garrison2025/MeshCAD/releases/tag/openscad-project-source-audit-2026-12-05 and https://github.com/garrison2025/MeshCAD/releases/tag/openscad-native-dependency-source-audit-2026-12-05 . These are partial upstream materials, not a claim that complete corresponding source for a distributed executable has been verified.",
"No OpenSCAD executable or WASM is distributed in this application source-only package. Complete native/SDK notices, generated inputs and exact binary corresponding source remain a separate release gate."
].join("\n\n")+"\n");
await writeFile(join(out,"README.md"),[
"# MeshCAD SCAD Studio — independent GPLv3 source",
"Source revision: "+revision,
"Operator-authorized source-only package for the three SCAD workbenches. Read COPYING, LICENSE-SCAD-STUDIO.md and THIRD-PARTY-NOTICES.md. No repository-wide license grant. No engine binary is included.",
"Use Node.js 22. Run npm ci --ignore-scripts --no-audit --no-fund. To build a local candidate, supply a compatible, lawfully obtained pair openscad.js and openscad.wasm in an empty directory outside this source tree. Run node scripts/scad-ui-build.mjs /absolute/path/to/candidate. Use the included test harness with npx playwright install chromium and node scripts/scad-ui-test.mjs /absolute/path/to/candidate. The build is an internal candidate, not cleared for public binary distribution.",
"To exercise the pinned font, extract the font and copyright files from the verified DejaVu release and set MESHCAD_GLYPH_FIXTURE and MESHCAD_GLYPH_NOTICE to their paths. The build verifies both hashes.",
"The source package contains actual build inputs for the isolated browser interface and test harness; the native engine's separate complete corresponding-source audit is unfinished. Verify SOURCE-MANIFEST.json before editing or building."
].join("\n\n")+"\n");
async function walk(d){const e=await readdir(d,{withFileTypes:true});return (await Promise.all(e.map(x=>x.isDirectory()?walk(join(d,x.name)):join(d,x.name)))).flat()}
const files=(await walk(out)).sort();const records=[];
for(const p of files){const path=relative(out,p).split(sep).join("/");assert.ok(!/\.(wasm|o|a|so|dll|exe)$/i.test(path)&&!/(^|\/)node_modules\//.test(path));const b=await readFile(p);records.push({path,bytes:b.length,sha256:createHash("sha256").update(b).digest("hex")})}
await writeFile(join(out,"SOURCE-MANIFEST.json"),JSON.stringify({revision,license:"GPL-3.0-only",sourceOnly:true,engineDistributed:false,scope:"Operator's independent application source copies only; third-party terms retained",files:records},null,2)+"\n");
console.log("SCAD_STUDIO_SOURCE_PACKAGE",JSON.stringify({revision,files:records.length,routes:routes.length,sourceOnly:true}));
