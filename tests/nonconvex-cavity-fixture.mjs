import Module from "manifold-3d";
import {cube} from "../src/mesh.mjs";
import {place} from "../src/mesh-operations.mjs";
import {solidOperation} from "../src/solid.mjs";
export const reverse=m=>m.map(t=>[t[0],t[2],t[1]]);
export const innerBox=(offset)=>reverse(cube()).map(t=>t.map(p=>p.map((v,i)=>offset[i]+v*.2)));
export async function nonconvexCavityFixtures(){
 const outer=await solidOperation(Module,cube(),"union",[place(place(cube(),"translate","x",10),"translate","y",10)]);
 const bridge=reverse(cube()).map(t=>t.map(([x,y,z])=>[4+x*.5-y*.02,17+x*.5+y*.02,3+z*.2]));
 return {outer,valid:[...outer,...innerBox([2,2,2])],outside:[...outer,...innerBox([2,24,2])],touching:[...outer,...innerBox([10,24,2])],crossing:[...outer,...bridge]};
}
