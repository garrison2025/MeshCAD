import test from "node:test";import assert from "node:assert/strict";import {cube,stats,topology,readSTL,writeSTL,writeOBJ,writeSTEP,clean,transform,relief} from "../src/mesh.mjs";
test("cube and binary STL round trip",()=>{const m=cube();assert.ok(Math.abs(stats(m).volume-8000)<1e-8);assert.equal(topology(m).closed,true);assert.deepEqual(readSTL(writeSTL(m)),m);assert.match(writeOBJ(m),/f 1 2 3/);assert.match(writeSTEP(m),/MANIFOLD_SOLID_BREP/)});
test("open mesh rejected by STEP",()=>assert.throws(()=>writeSTEP(cube().slice(1)),/closed/));
test("remove duplicate face",()=>{let m=cube();assert.equal(topology([...m,m[0]]).duplicate,1);assert.equal(clean([...m,m[0]]).length,12)});
test("transform and relief",()=>{assert.ok(Math.abs(stats(transform(cube(),2)).volume-64000)<1e-7);assert.equal(topology(relief([0,255,128,64],2,2)).closed,true)});
test("invalid STL rejected",()=>assert.throws(()=>readSTL(new ArrayBuffer(10))));

import {flange,defectLines} from "../src/mesh.mjs";
test("original flange is closed and edge overlays locate missing face",()=>{const f=flange();assert.equal(f.length,512);assert.equal(topology(f).closed,true);assert.ok(stats(f).signedVolume>0);assert.equal(defectLines(f).open.length,0);assert.equal(defectLines(cube().slice(1)).open.length,18)});
