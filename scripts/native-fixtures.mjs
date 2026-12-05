import {planarRemesh,curvedEdgeCollapse} from "../src/mesh-advanced.mjs";
import {mkdir,writeFile} from "node:fs/promises";import assert from "node:assert/strict";import Module from "manifold-3d";import {cube,flange,stats,topology,writeSTEP} from "../src/mesh.mjs";import {place} from "../src/mesh-operations.mjs";import {solidOperation} from "../src/solid.mjs";import {writeDXF,dxfProfiles} from "../src/outlines.mjs";import {dxfSample} from "../src/paths.mjs";
const dir="test-artifacts/native";await mkdir(dir,{recursive:true});const c=cube(),thin=c.map(t=>t.map(([x,y,z])=>[x,y,z*.005])),inch=c.map(t=>t.map(p=>p.map(v=>v*25.4))),concave=await solidOperation(Module,c,"union",[place(place(c,"translate","x",10),"translate","y",10)]),reversed=c.map(t=>[t[0],t[2],t[1]]),cases={cube:c,flange:flange(),thin,inch,concave,reversed,separateSolids:[...c,...place(flange(32),"translate","x",80)],separateReversed:[...reversed,...place(reversed,"translate","x",40)]};const rows=[];const t=c[0],p=t[0].map((v,i)=>(v+t[1][i]+t[2][i])/3),split=[[t[0],t[1],p],[t[1],t[2],p],[t[2],t[0],p],...c.slice(1)];cases.planarRemeshed=planarRemesh(split,[10,10,10],100,30,1).mesh;const {sphere}=await import("../tests/sphere-fixture.mjs");cases.curvedRemeshed=curvedEdgeCollapse(sphere(),[0,0,0],100,5,2,1).mesh;
const {ellipsoid,torus}=await import("../tests/curved-coverage-fixtures.mjs");
cases.ellipsoidRemeshed=curvedEdgeCollapse(ellipsoid(),[31,-8,5],100,6,2,2).mesh;
cases.torusRemeshed=curvedEdgeCollapse(torus(),[0,0,0],100,5,5,2).mesh;
const cavity=c.map(t=>[t[0],t[2],t[1]].map(p=>p.map(v=>5+v/2)));
cases.boxWithVoid=[...c,...cavity];cases.reversedBoxWithVoid=cases.boxWithVoid.map(t=>[t[0],t[2],t[1]]);cases.boxWithTwoVoids=[...c,...c.map(t=>[t[0],t[2],t[1]].map(p=>p.map(v=>2+v/5))),...c.map(t=>[t[0],t[2],t[1]].map(p=>p.map(v=>12+v/5)))];
const tetraPoints=[[0,0,0],[20,0,0],[0,20,0],[0,0,20]],tetra=[[0,2,1],[0,1,3],[0,3,2],[1,2,3]].map(f=>f.map(i=>tetraPoints[i]));
cases.tetraWithVoid=[...tetra,...reversed.map(t=>t.map(p=>p.map(v=>2+v/10)))];
cases.rotatedBoxWithVoid=cases.boxWithVoid.map(t=>t.map(([x,y,z])=>[(x-y)*Math.SQRT1_2,(x+y)*Math.SQRT1_2,z]));
cases.reversedTetraWithVoid=cases.tetraWithVoid.map(t=>[t[0],t[2],t[1]]);
const innerVoid=reversed.map(t=>t.map(p=>p.map(v=>2+v*.8))),island=c.map(t=>t.map(p=>p.map(v=>6+v*.4))),islandVoid=reversed.map(t=>t.map(p=>p.map(v=>8+v*.2)));
cases.nestedIsland=[...c,...innerVoid,...island];
cases.nestedIslandVoid=[...islandVoid,...island,...c,...innerVoid];
cases.nestedReversed=cases.nestedIslandVoid.map(t=>[t[0],t[2],t[1]]);
const {nonconvexCavityFixtures}=await import("../tests/nonconvex-cavity-fixture.mjs");const concaveCases=await nonconvexCavityFixtures();
cases.concaveWithVoid=concaveCases.valid;cases.reversedConcaveWithVoid=concaveCases.valid.map(t=>[t[0],t[2],t[1]]);
for(const invalid of [concaveCases.outside,concaveCases.touching,concaveCases.crossing])for(const mode of ["original","optimized"])assert.throws(()=>writeSTEP(invalid,mode),/nested shell|unexpected triangle/);
for(const [name,m] of Object.entries(cases)){assert.ok(topology(m).closed);for(const mode of ["original","optimized"]){const data=writeSTEP(m,mode),file=name+"-"+mode+".step";await writeFile(dir+"/"+file,data);rows.push({file,mode,expected:stats(m),solids:name.startsWith("nested")?2:/WithVoid|WithTwoVoids/.test(name)?1:topology(m).components,shells:topology(m).components,faces:(data.match(/=ADVANCED_FACE\(/g)||[]).length})}}
for(const m of [c.slice(1),[...c,...place(c,"translate","x",10)],[...c,c[0]]])for(const mode of ["original","optimized"])assert.throws(()=>writeSTEP(m,mode),/closed|shell|triangle/);const d=writeDXF([{points:[[0,0],[40,0],[40,30],[0,30]],closed:true},{points:[[10,10],[20,10],[20,20],[10,20]],closed:true},{points:[[50,0],[60,20]],closed:false}]);await writeFile(dir+"/outline.dxf",d);await writeFile(dir+"/manifest.json",JSON.stringify(rows,null,2));console.log("Native CAD fixtures: "+rows.length+" STEP files, 3 rejected invalid/overlapping-shell inputs and one editable DXF file.");

import {writeFBX} from "../src/fbx.mjs";await writeFile(dir+"/cube.fbx",writeFBX(cube()));
