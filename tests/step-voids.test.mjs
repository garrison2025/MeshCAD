import test from "node:test";import assert from "node:assert/strict";import {cube,writeSTEP,stats,topology,flange} from "../src/mesh.mjs";
const outer=cube(),reverse=m=>m.map(t=>[t[0],t[2],t[1]]),scale=(m,k,o)=>m.map(t=>t.map(p=>p.map(v=>o+k*v)));
test("strict rectangular outer shell supports oppositely wound bounded cavity",()=>{const cavity=scale(reverse(outer),.5,5),m=[...outer,...cavity];assert.equal(topology(m).components,2);assert.ok(Math.abs(stats(m).volume-7000)<1e-6);for(const mode of ["original","optimized"]){for(const x of [m,reverse(m)]){const s=writeSTEP(x,mode);assert.equal((s.match(/BREP_WITH_VOIDS\(/g)||[]).length,1);assert.equal((s.match(/ORIENTED_CLOSED_SHELL\(/g)||[]).length,1)}}});
test("two strictly separated internal cavities are preserved; ambiguous nesting is refused",()=>{const a=scale(reverse(outer),.2,2),b=scale(reverse(outer),.2,12);for(const mode of ["original","optimized"]){assert.equal((writeSTEP([...outer,...a,...b],mode).match(/ORIENTED_CLOSED_SHELL\(/g)||[]).length,2);assert.throws(()=>writeSTEP([...outer,...scale(outer,.5,5)],mode),/nested shell/);assert.throws(()=>writeSTEP([...outer,...scale(reverse(outer),.5,0)],mode),/overlapping or nested/);assert.throws(()=>writeSTEP([...outer,...a,...scale(reverse(outer),.2,3)],mode),/overlapping or nested/);assert.throws(()=>writeSTEP([...outer,...scale(reverse(outer),.8,2),...scale(reverse(outer),.2,6)],mode),/nested shell/);assert.throws(()=>writeSTEP([...flange(),...scale(reverse(outer),.1,0)],mode),/nested shell|overlapping/)}});

const tetraPoints=[[0,0,0],[20,0,0],[0,20,0],[0,0,20]];
const tetra=[[0,2,1],[0,1,3],[0,3,2],[1,2,3]].map(f=>f.map(i=>tetraPoints[i]));
const rotate=m=>m.map(t=>t.map(([x,y,z])=>[(x-y)*Math.SQRT1_2,(x+y)*Math.SQRT1_2,z]));
test("convex non-box cavities use face clearance rather than only bounds",()=>{
 const cavity=scale(reverse(outer),.1,2),outside=scale(reverse(outer),.1,12),touching=scale(reverse(outer),.1,14/3);
 const fixtures=[[...tetra,...cavity],rotate([...outer,...scale(reverse(outer),.5,5)])];
 for(const mode of ["original","optimized"]){
  for(const m of fixtures)for(const input of [m,reverse(m)]){
   assert.equal(topology(input).closed,true);assert.match(writeSTEP(input,mode),/BREP_WITH_VOIDS\(/);
  }
  assert.throws(()=>writeSTEP([...tetra,...outside],mode),/nested shell/);
  assert.throws(()=>writeSTEP([...tetra,...touching],mode),/nested shell/);
 }
});

test("nested convex shells alternate solid, cavity, island, cavity independent of input order",()=>{
 const a=scale(reverse(outer),.8,2),b=scale(outer,.4,6),c=scale(reverse(outer),.2,8);
 for(const mode of ["original","optimized"]){
  for(const m of [[...outer,...a,...b],[...c,...b,...outer,...a],reverse([...outer,...a,...b,...c])]){
   const data=writeSTEP(m,mode);
   assert.equal((data.match(/(?:BREP_WITH_VOIDS|MANIFOLD_SOLID_BREP)\(/g)||[]).length,2);
   assert.equal((data.match(/ORIENTED_CLOSED_SHELL\(/g)||[]).length,topology(m).components-2);
  }
  assert.throws(()=>writeSTEP([...outer,...a,...reverse(b)],mode),/nested shell/);
  assert.throws(()=>writeSTEP([...outer,...a,...b,...reverse(c)],mode),/nested shell/);
 }
});

import {nonconvexCavityFixtures} from "./nonconvex-cavity-fixture.mjs";
test("nonconvex shells require both positive separation and interior winding",async()=>{
 const f=await nonconvexCavityFixtures();
 for(const mode of ["original","optimized"]){
  for(const m of [f.valid,reverse(f.valid)]){assert.equal(topology(m).closed,true);assert.match(writeSTEP(m,mode),/BREP_WITH_VOIDS\(/);}
  for(const m of [f.outside,f.touching,f.crossing]){assert.equal(topology(m).closed,true);assert.throws(()=>writeSTEP(m,mode),/nested shell|unexpected triangle/);}
 }
});
