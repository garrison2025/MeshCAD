import {sphere} from './sphere-fixture.mjs';

export function ellipsoid(){
 return sphere().map(t=>t.map(([x,y,z])=>[x*1.4+31,y*.8-8,z*.65+5]));
}

export function torus(){
 const nu=32,nv=16,p=Array.from({length:nu},(_,i)=>Array.from({length:nv},(_,j)=>{
  const u=2*Math.PI*i/nu,v=2*Math.PI*j/nv;
  return [(20+5*Math.cos(v))*Math.cos(u),(20+5*Math.cos(v))*Math.sin(u),5*Math.sin(v)];
 })),mesh=[];
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){
  const ni=(i+1)%nu,nj=(j+1)%nv;
  const a=p[i][j],b=p[ni][j],c=p[ni][nj],d=p[i][nj];
  mesh.push([a,b,c],[a,c,d]);
 }
 return mesh;
}
