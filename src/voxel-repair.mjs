import {validate,stats,topology,writeSTL,readSTL} from "./mesh.mjs";
import {inspectIntersections} from "./intersections.mjs";
// Approximate nonzero-winding occupancy reconstruction, not an exact surface repair.
export function voxelRepair(m,resolution=24){
 validate(m);if(!Number.isInteger(resolution)||resolution<12||resolution>40||m.length>20000)throw Error("Reconstruction budget: 12–40 cells across longest axis, at most 20,000 triangles");
 if(!topology(m).closed)throw Error("Reconstruction requires closed, consistently oriented edge topology; clean and orient first");
 const before=stats(m),h=Math.max(...before.dimensions)/resolution;if(!Number.isFinite(h)||h<=1e-7)throw Error("Invalid reconstruction scale");
 const n=before.dimensions.map(v=>Math.max(1,Math.ceil(v/h))+2),lo=before.lo.map(v=>v-h),[nx,ny,nz]=n,rows=Array.from({length:ny*nz},()=>[]);let checks=0;
 // A slight deterministic offset avoids rays exactly on projected mesh edges.
 const jitterY=.000173,jitterZ=.000317;
 for(const [a,b,c] of m){const u=b.map((v,i)=>v-a[i]),v=c.map((x,i)=>x-a[i]),det=u[1]*v[2]-u[2]*v[1];if(Math.abs(det)<h*h*1e-12)continue;
 const min=[1,2].map(k=>Math.max(0,Math.floor((Math.min(a[k],b[k],c[k])-lo[k])/h)-1)),max=[1,2].map(k=>Math.min(n[k]-1,Math.ceil((Math.max(a[k],b[k],c[k])-lo[k])/h)+1));
 for(let j=min[0];j<=max[0];j++)for(let k=min[1];k<=max[1];k++){if(++checks>4000000)throw Error("Reconstruction ray budget exceeded");const y=lo[1]+(j+.5+jitterY)*h-a[1],z=lo[2]+(k+.5+jitterZ)*h-a[2],s=(y*v[2]-z*v[1])/det,t=(u[1]*z-u[2]*y)/det;if(s<0||t<0||s+t>=1)continue;rows[j+ny*k].push([a[0]+s*u[0]+t*v[0],Math.sign(det)])}}
 const cells=new Uint8Array(nx*ny*nz),idx=(i,j,k)=>i+nx*(j+ny*k),inside=(i,j,k)=>i>=0&&j>=0&&k>=0&&i<nx&&j<ny&&k<nz&&cells[idx(i,j,k)];
 for(let j=0;j<ny;j++)for(let k=0;k<nz;k++){const row=rows[j+ny*k].sort((a,b)=>a[0]-b[0]);let p=0,w=0;for(let i=0;i<nx;i++){const x=lo[0]+(i+.5)*h;while(p<row.length&&row[p][0]<x)w+=row[p++][1];if(w)cells[idx(i,j,k)]=1}while(p<row.length)w+=row[p++][1];if(w)throw Error("Ambiguous winding ray; source unchanged")}
 const out=[],point=(i,j,k)=>[lo[0]+i*h,lo[1]+j*h,lo[2]+k*h],quad=(a,b,c,d)=>{out.push([a,b,c],[a,c,d]);if(out.length>30000)throw Error("Reconstructed surface exceeds 30,000 triangles")};
 for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)if(inside(i,j,k)){const p=(a,b,c)=>point(i+a,j+b,k+c);if(!inside(i-1,j,k))quad(p(0,0,0),p(0,0,1),p(0,1,1),p(0,1,0));if(!inside(i+1,j,k))quad(p(1,0,0),p(1,1,0),p(1,1,1),p(1,0,1));if(!inside(i,j-1,k))quad(p(0,0,0),p(1,0,0),p(1,0,1),p(0,0,1));if(!inside(i,j+1,k))quad(p(0,1,0),p(0,1,1),p(1,1,1),p(1,1,0));if(!inside(i,j,k-1))quad(p(0,0,0),p(0,1,0),p(1,1,0),p(1,0,0));if(!inside(i,j,k+1))quad(p(0,0,1),p(1,0,1),p(1,1,1),p(0,1,1))}
 validate(out);const read=readSTL(writeSTL(out)),q=topology(read),after=stats(read);if(!q.closed||after.signedVolume<=0)throw Error("Reconstruction is non-manifold or empty; source unchanged");
 const contacts=inspectIntersections(read);if(contacts.truncated||contacts.pairs.length)throw Error("Reconstruction contact validation incomplete or failed; source unchanged");
 return {mesh:read,cellSize:h,before,after,checks,method:"Nonzero winding voxel surface reconstruction; sampled resolution, not a guaranteed geometric error bound; features and cavities may be lost"};
}
