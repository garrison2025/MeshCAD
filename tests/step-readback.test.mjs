import test from "node:test";
import assert from "node:assert/strict";
import {cube,stats,topology} from "../src/mesh.mjs";
import {place} from "../src/mesh-operations.mjs";
import {verifyStepReadback,sampledStepDeviation} from "../src/step-readback.mjs";
const moved=x=>place(cube(),"translate","x",x);
test("STEP readback accepts identical separated shells in a different ordering",()=>{
  const a=[...moved(0),...moved(60),...moved(120)],b=[...moved(120),...moved(0),...moved(60)];
  const r=verifyStepReadback(a,b);assert.equal(r.components,3);assert.equal(r.maxComponentBoundsError,0)
});
test("STEP readback rejects a shifted middle shell despite identical aggregate extents and metrics",()=>{
  const a=[...moved(0),...moved(60),...moved(120)],b=[...moved(0),...moved(70),...moved(120)];
  assert.deepEqual(stats(a).dimensions,stats(b).dimensions);assert.ok(Math.abs(stats(a).volume-stats(b).volume)<1e-8);assert.equal(stats(a).area,stats(b).area);assert.equal(topology(b).components,3);
  assert.throws(()=>verifyStepReadback(a,b),/component mismatch/);
});
test("STEP readback rejects global translation and open output",()=>{
  assert.throws(()=>verifyStepReadback(cube(),moved(1)),/component mismatch/);
  assert.throws(()=>verifyStepReadback(cube(),cube().slice(1)),/closed component/);
});

test("sampled STEP surface deviation reports real bidirectional nearest-surface distances",()=>{const a=cube(),same=sampledStepDeviation(a,a),shift=sampledStepDeviation(a,moved(1));assert.ok(same.maxMm<1e-9);assert.ok(Math.abs(shift.maxMm-1)<1e-9);assert.equal(same.forward.samples,48);assert.equal(same.reverse.samples,48);assert.equal(same.unit,"mm");assert.equal(same.certifiedBound,false)});
