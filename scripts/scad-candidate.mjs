import {readFile,writeFile,cp,mkdir,stat} from "node:fs/promises";import {createServer} from "node:http";import {createHash} from "node:crypto";import {resolve,join} from "node:path";import assert from "node:assert/strict";import {chromium} from "playwright";import {validateScadInputs} from "../src/scad-input.mjs";import {readSTL,stats,topology} from "../src/mesh.mjs";
const dir=resolve(process.argv[2]||"scad-candidate"),glyphAudit=process.argv.includes("--glyph-audit"),fixture=glyphAudit&&process.env.MESHCAD_GLYPH_FIXTURE?await readFile(process.env.MESHCAD_GLYPH_FIXTURE):null;for(const file of ["openscad.js","openscad.wasm"]){const s=await stat(join(dir,file));assert.ok(s.size>0&&s.size<256*1024*1024)}
await cp("scripts/scad-candidate-worker.mjs",join(dir,"worker.mjs"));await cp("src/scad-input.mjs",join(dir,"scad-input.mjs"));await writeFile(join(dir,"index.html"),"<!doctype html><title>Test only</title>");
const server=createServer(async(req,res)=>{try{const name=req.url==="/"?"/index.html":req.url;if(name==="/audit-font.ttf"&&fixture){res.setHeader("Content-Type","font/ttf");res.end(fixture);return}if(!["/index.html","/worker.mjs","/scad-input.mjs","/openscad.js","/openscad.wasm"].includes(name)){res.writeHead(404);res.end();return}res.setHeader("Content-Type",name.endsWith(".wasm")?"application/wasm":name.endsWith(".html")?"text/html":"text/javascript");res.end(await readFile(dir+name))}catch{res.writeHead(500);res.end()}});await new Promise(r=>server.listen(0,"127.0.0.1",r));
const browser=await chromium.launch({headless:true});try{const page=await browser.newPage();const base="http://127.0.0.1:"+server.address().port;await page.route("**/*",route=>route.request().url().startsWith(base+"/")?route.continue():route.abort());await page.goto(base);
 const compile=async(entries,timeout=45000)=>page.evaluate(({input,timeout,auditGlyphFixture})=>new Promise(resolve=>{const w=new Worker("/worker.mjs",{type:"module"});const timer=setTimeout(()=>{w.terminate();resolve({error:"timeout"})},timeout);w.onmessage=e=>{clearTimeout(timer);w.terminate();resolve({...e.data,bytes:e.data.bytes?[...e.data.bytes]:null})};w.onerror=e=>{clearTimeout(timer);w.terminate();resolve({error:e.message})};w.postMessage({...input,auditGlyphFixture})}),{input:validateScadInputs(entries),timeout,auditGlyphFixture:Boolean(fixture)});
 const metadata=[];for(const probe of ["--version","--info"]){const r=await page.evaluate(probe=>new Promise(resolve=>{const w=new Worker("/worker.mjs",{type:"module"}),timer=setTimeout(()=>{w.terminate();resolve({probe,error:"timeout"})},15000);w.onmessage=e=>{clearTimeout(timer);w.terminate();resolve(e.data)};w.onerror=e=>{clearTimeout(timer);w.terminate();resolve({probe,error:e.message})};w.postMessage({probe})}),probe);metadata.push(r);console.log("Engine metadata "+probe+": "+JSON.stringify(r))}
 if(glyphAudit){
  await mkdir("test-artifacts/scad",{recursive:true});
  const evidence={scope:"Existing alternate WASM, ASCII I and O only; conditional audit fixture; no distribution approval",githubSha:process.env.GITHUB_SHA??null,assets:{},metadata,cases:[],fontFixture:fixture?{family:"DejaVu Sans",bytes:fixture.length,sha256:createHash("sha256").update(fixture).digest("hex")}:null,distributionApproved:false};
  for(const p of ["openscad.js","openscad.wasm"]){const bytes=await readFile(join(dir,p));evidence.assets[p]={bytes:bytes.length,sha256:createHash("sha256").update(bytes).digest("hex")}}
  for(const [glyph,expectedEuler] of [["I",2],["O",0]]){
   const r=await compile([{name:"main.scad",text:"linear_extrude(height=3) text("+JSON.stringify(glyph)+",size=14);"}]);
   const item={glyph,diagnostics:r.diagnostics??[],result:"NOT_PASSED"};
   try{
    assert.ok(r.bytes,r.error||"No STL bytes");
    const bytes=Uint8Array.from(r.bytes),mesh=readSTL(bytes.buffer),geometry=stats(mesh),topo=topology(mesh);
    const euler=topo.vertices-mesh.length/2;
    Object.assign(item,{geometry,topology:topo,euler,stlSha256:createHash("sha256").update(bytes).digest("hex")});
    assert.ok(geometry.dimensions[0]>0&&geometry.dimensions[1]>0&&Math.abs(geometry.dimensions[2]-3)<1e-4&&geometry.volume>0,"Glyph has no verified 3-mm solid");
    assert.ok(topo.closed&&topo.components===1,"Glyph is not one closed consistently oriented shell");
    assert.equal(euler,expectedEuler,"Unexpected glyph topology (O needs a through-hole)");
    assert.ok(!item.diagnostics.some(x=>/fontconfig error|no fonts|could not (?:find|load).*font|failed to load.*font/i.test(x)),"Font configuration reported an error");
    item.result="PASS";
   }catch(e){item.error=String(e?.message||e)}
   evidence.cases.push(item);
  }
  evidence.state=evidence.cases.every(x=>x.result==="PASS")?"PASS":"FAIL";
  await writeFile("test-artifacts/scad/glyph-results.json",JSON.stringify(evidence,null,2));
  console.log("Bounded default-font glyph audit: "+JSON.stringify(evidence.cases.map(({glyph,result,error})=>({glyph,result,error}))));
  assert.equal(evidence.state,"PASS","Default-font geometry not qualified");
 }else{
 const cases=[];for(const width of [10,20]){const r=await compile([{name:"main.scad",text:"width="+width+"; include <part.scad>\npart(width);"},{name:"part.scad",text:"module part(w){difference(){cube([w,10,10]);translate([2,2,-1])cube([3,3,12]);}}"}]);assert.ok(r.bytes,JSON.stringify(r));const m=readSTL(new Uint8Array(r.bytes).buffer),s=stats(m);assert.ok(topology(m).closed);assert.ok(Math.abs(s.volume-(width*100-90))<.001);assert.deepEqual(s.dimensions,[width,10,10]);cases.push({width,stats:s,diagnostics:r.diagnostics})}
 const bad=await compile([{name:"main.scad",text:"cube( ;"}]);assert.ok(bad.error);assert.match(bad.diagnostics?.join("\n")||bad.error,/line|syntax|parser/i);
 const interrupted=await compile([{name:"main.scad",text:"for(i=[0:1000000]) translate([i,0,0]) cube(1);"}],100);assert.equal(interrupted.error,"timeout");
 await mkdir("test-artifacts/scad",{recursive:true});const engine=Object.fromEntries(await Promise.all(["openscad.js","openscad.wasm"].map(async p=>[p,{bytes:(await stat(join(dir,p))).size,sha256:createHash("sha256").update(await readFile(join(dir,p))).digest("hex")}])));await writeFile("test-artifacts/scad/candidate-results.json",JSON.stringify({engine,metadata,cases,syntax:bad.diagnostics,timeout:true,distributionApproved:false},null,2));console.log("Candidate real OpenSCAD compile, local include, geometry variation, syntax diagnostics and worker termination passed; distribution not approved.");
 }
}finally{await browser.close();server.close()}
