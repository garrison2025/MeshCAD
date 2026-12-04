import test from "node:test";import assert from "node:assert/strict";import {cube,stats,topology,readSTL,writeSTL,writeOBJ,writeSTEP,clean,transform,relief} from "../src/mesh.mjs";
test("cube and binary STL round trip",()=>{const m=cube();assert.equal(stats(m).volume,8000);assert.equal(topology(m).closed,true);assert.deepEqual(readSTL(writeSTL(m)),m);assert.match(writeOBJ(m),/f 1 2 3/);assert.match(writeSTEP(m),/MANIFOLD_SOLID_BREP/)});
test("open mesh rejected by STEP",()=>assert.throws(()=>writeSTEP(cube().slice(1)),/closed/));
test("remove duplicate face",()=>{let m=cube();assert.equal(topology([...m,m[0]]).duplicate,1);assert.equal(clean([...m,m[0]]).length,12)});
test("transform and relief",()=>{assert.equal(stats(transform(cube(),2)).volume,64000);assert.equal(topology(relief([0,255,128,64],2,2)).closed,true)});
test("invalid STL rejected",()=>assert.throws(()=>readSTL(new ArrayBuffer(10))));
