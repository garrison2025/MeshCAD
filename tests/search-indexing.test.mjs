import test from "node:test";import assert from "node:assert/strict";import {readFile} from "node:fs/promises";import {validateSearchPolicy} from "../scripts/search-indexing.mjs";
const policy=JSON.parse(await readFile("data/search-indexing.json","utf8")),routes=JSON.parse(await readFile("data/routes.json","utf8"));
test("owner-authorized indexing whitelist excludes all held pages and has no commercial approval",()=>{assert.equal(validateSearchPolicy(policy,routes).indexRoutes.length,63);for(const p of policy.heldRoutes)assert.ok(!policy.indexRoutes.includes(p));for(const bad of [{...policy,indexRoutes:[...policy.indexRoutes,"/glb-to-gltf/"]},{...policy,origin:"https://meshcad.pages.dev"},{...policy,enabled:false}])assert.throws(()=>validateSearchPolicy(bad,routes));});

import {projectIndexablePage} from "../scripts/scad-search-projection.mjs";
test("SCAD search projection uses exact canonical URL and keeps original body unchanged",()=>{
 for(const path of ["/openscad-playground/","/openscad-viewer/","/scad-to-stl/"]){
  const body='<body><a href="/scad-studio/source.zip">Source</a></body>',html='<head><meta name="robots" content="noindex,follow"><script type="application/ld+json">{"@type":"WebApplication","name":"SCAD"}</script></head>'+body;
  const out=projectIndexablePage(html,{origin:policy.origin,path,brand:"3D Convert Lab"});
  assert.ok(out.endsWith(body));assert.ok(out.includes('rel="canonical" href="'+policy.origin+path+'"'));assert.ok(policy.indexRoutes.includes(path));assert.throws(()=>projectIndexablePage(out,{origin:policy.origin,path,brand:"3D Convert Lab"}));
 }
});
