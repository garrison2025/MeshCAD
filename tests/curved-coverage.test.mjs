import test from 'node:test';
import assert from 'node:assert/strict';
import {ellipsoid,torus} from './curved-coverage-fixtures.mjs';
import {indexed,topology,stats,writeSTEP} from '../src/mesh.mjs';
import {curvedEdgeCollapse} from '../src/mesh-advanced.mjs';
import {inspectIntersections} from '../src/intersections.mjs';

function euler(mesh){
 const {vertices,faces}=indexed(mesh),edges=new Set;
 for(const f of faces)for(let i=0;i<3;i++){
  const a=f[i],b=f[(i+1)%3];
  edges.add(Math.min(a,b)+':'+Math.max(a,b));
 }
 return vertices.length-edges.size+faces.length;
}
for(const [name,shape,center,target,budget,chi] of [
 ['offset ellipsoid',ellipsoid,[31,-8,5],6,2,2],
 ['closed torus with a through-hole',torus,[0,0,0],5,5,0]
])test('Bounded curved collapse preserves topology for '+name,()=>{
 const source=shape(),base=stats(source),result=curvedEdgeCollapse(source,center,100,target,budget,2);
 assert.ok(result.collapsed>0);
 assert.equal(result.mesh.length,source.length-2*result.collapsed);
 assert.ok(result.displacementBound<=budget&&result.areaRelative<=.02&&result.volumeRelative<=.02);
 assert.equal(euler(source),chi);assert.equal(euler(result.mesh),chi);
 const top=topology(result.mesh),contact=inspectIntersections(result.mesh);
 assert.ok(top.closed);assert.equal(top.components,1);
 assert.ok(!contact.truncated&&contact.pairs.length===0);
 assert.ok(stats(result.mesh).dimensions.every((v,i)=>Math.abs(v-base.dimensions[i])<=2*result.displacementBound+1e-7));
 for(const mode of ['original','optimized'])assert.match(writeSTEP(result.mesh,mode),/ISO-10303-21/);
});

test('a local torus collapse preserves all faces crossing or outside the selected region',()=>{
 const source=torus(),center=[19,3,0],radius=6;
 const outside=p=>Math.hypot(...p.map((v,i)=>v-center[i]))>radius;
 const protectedFaces=source.filter(t=>t.some(outside)).map(t=>JSON.stringify(t));
 assert.equal(protectedFaces.length,1002);
 const result=curvedEdgeCollapse(source,center,radius,5,5,2);
 const finalFaces=new Set(result.mesh.map(t=>JSON.stringify(t)));
 assert.ok(result.collapsed>0);
 assert.equal(protectedFaces.filter(face=>!finalFaces.has(face)).length,0);
 assert.ok(topology(result.mesh).closed);
 assert.equal(euler(result.mesh),0);
});
