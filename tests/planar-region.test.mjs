import test from 'node:test';
import assert from 'node:assert/strict';
import {planarRemesh} from '../src/mesh-advanced.mjs';
import {stats,topology} from '../src/mesh.mjs';

test('planar collapse changes only faces wholly inside the selected region',()=>{
 const source=[];
 for(let y=0;y<8;y++)for(let x=0;x<8;x++){
  const a=[x,y,0],b=[x+1,y,0],c=[x+1,y+1,0],d=[x,y+1,0];
  source.push([a,b,c],[a,c,d]);
 }
 const center=[4,4,0],radius=1.8;
 const protectedFaces=source.filter(t=>t.some(p=>Math.hypot(p[0]-4,p[1]-4,p[2])>radius)).map(t=>JSON.stringify(t));
 assert.equal(protectedFaces.length,120);
 const result=planarRemesh(source,center,radius,2,2);
 const faces=new Set(result.mesh.map(t=>JSON.stringify(t))),base=stats(source),actual=stats(result.mesh);
 assert.ok(result.collapsed>0);
 assert.equal(protectedFaces.filter(f=>!faces.has(f)).length,0);
 assert.equal(actual.area,base.area);
 assert.deepEqual(actual.dimensions,base.dimensions);
 assert.deepEqual([topology(result.mesh).open,topology(result.mesh).components],[topology(source).open,1]);
});
