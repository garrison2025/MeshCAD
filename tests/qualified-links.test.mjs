import test from "node:test";import assert from "node:assert/strict";
import {filterToolLinks,verifyReachability,auditToolLinks} from "../scripts/qualified-links.mjs";
import {mkdtemp,mkdir,writeFile,rm} from "node:fs/promises";import {tmpdir} from "node:os";import {join} from "node:path";
test("qualified link projection removes held anchors but preserves qualified links and output controls",()=>{
 const html='<a class="tool-link" href="/glb-to-gltf/"><span>Unpack GLB</span></a><a href="/gltf-to-glb/">Pack glTF</a><option value="gltf">glTF</option><a href="/privacy/">Privacy</a>';
 const out=filterToolLinks(html,new Set(["/glb-to-gltf/"]));
 assert.equal(out.removed,1);assert.equal(out.html,'<a href="/gltf-to-glb/">Pack glTF</a><option value="gltf">glTF</option><a href="/privacy/">Privacy</a>');
 assert.equal(filterToolLinks(out.html,new Set(["/glb-to-gltf/"])).removed,0);
});
test("all qualified tools must be reachable and directly linked on homepage",()=>{
 const selected=new Set(["/","/stl-viewer/","/glb-viewer/"]),graph=new Map([["/",new Set(selected)],["/stl-viewer/",new Set(["/"])],["/glb-viewer/",new Set(["/"])]]);
 assert.equal(verifyReachability(graph,selected).reachable,3);graph.get("/").delete("/glb-viewer/");assert.throws(()=>verifyReachability(graph,selected));
});
test("published graph rejects held and missing local resources",async()=>{
 const root=await mkdtemp(join(tmpdir(),"qualified-links-"));try{
 await mkdir(join(root,"privacy"));await writeFile(join(root,"privacy","index.html"),"");await writeFile(join(root,"icon.svg"),"");
 const selected=new Set(["/","/stl-viewer/"]),args={root,path:"/",selected};
 assert.deepEqual(await auditToolLinks('<a href="/stl-viewer/">STL</a><a href="/privacy/">Privacy</a><img src="/icon.svg">',args),new Set(["/stl-viewer/"]));
 await assert.rejects(auditToolLinks('<a href="/glb-to-gltf/">Held</a>',args));await assert.rejects(auditToolLinks('<img src="/missing.svg">',args));
 }finally{await rm(root,{recursive:true,force:true});}
});
