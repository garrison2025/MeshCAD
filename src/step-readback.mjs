import {validate,stats,topology} from "./mesh.mjs";
import {components} from "./mesh-operations.mjs";
// Compare each spatially separated shell, not just aggregate volume or extents.
// This is tessellated readback, not an analytic B-rep validity certificate.
export function verifyStepReadback(expected,actual){
  validate(expected);validate(actual);
  const a=stats(expected),b=stats(actual),p=topology(expected),q=topology(actual);
  const delta=(x,y)=>Math.max(...x.map((v,i)=>Math.abs(v-y[i])));
  const relative=(x,y)=>Math.abs(x-y)/Math.max(Math.abs(x),1e-12);
  const dimensionError=delta(a.dimensions,b.dimensions),volumeError=relative(a.volume,b.volume),areaError=relative(a.area,b.area);
  if(!p.closed||!q.closed||p.components!==q.components||p.components>64||dimensionError>.01||volumeError>.001||areaError>.001)
    throw Error("STEP readback requires the same closed component count, dimensions <= 0.01 mm and area/volume error <= 0.1%");
  const left=components(expected).map(stats),right=components(actual).map(stats);
  const scores=left.map(x=>right.map(y=>({bounds:Math.max(delta(x.lo,y.lo),delta(x.hi,y.hi)),dimensions:delta(x.dimensions,y.dimensions),area:relative(x.area,y.area),volume:relative(x.volume,y.volume)})));
  const allowed=v=>v.bounds<=.01&&v.dimensions<=.01&&v.area<=.001&&v.volume<=.001;
  // Bipartite matching permits reordering while rejecting lost, moved or altered shells.
  const owners=new Array(right.length).fill(-1);
  function match(i,seen){for(let j=0;j<right.length;j++){if(seen.has(j)||!allowed(scores[i][j]))continue;seen.add(j);if(owners[j]<0||match(owners[j],seen)){owners[j]=i;return true}}return false}
  for(let i=0;i<left.length;i++)if(!match(i,new Set()))throw Error("STEP readback component mismatch: placement, dimensions, area or volume differ beyond tolerance");
  const paired=owners.map((i,j)=>scores[i][j]),max=k=>Math.max(...paired.map(x=>x[k]));
  return {dimensionError,volumeError,areaError,components:q.components,maxComponentBoundsError:max("bounds"),maxComponentDimensionError:max("dimensions"),maxComponentAreaError:max("area"),maxComponentVolumeError:max("volume")};
}

// Deterministic sampled bidirectional point-to-triangle distances, in mm.
// This is not a certified Hausdorff bound. Keep the comparison work bounded
// independently of model density, and run it in the local mesh worker.
const minus=(a,b)=>a.map((v,i)=>v-b[i]);
const dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0);
const norm2=a=>dot(a,a);
function segmentDistance2(p,a,b){
 const u=minus(b,a),v=minus(p,a),d=norm2(u),t=d?Math.max(0,Math.min(1,dot(u,v)/d)):0;
 return norm2(v.map((x,i)=>x-t*u[i]));
}
function triangleDistance2(p,[a,b,c]){
 const u=minus(b,a),v=minus(c,a),w=minus(p,a),uu=dot(u,u),uv=dot(u,v),vv=dot(v,v),uw=dot(u,w),vw=dot(v,w),det=uu*vv-uv*uv;
 if(det>Number.EPSILON*uu*vv){
  const s=(uw*vv-vw*uv)/det,t=(vw*uu-uw*uv)/det;
  if(s>=0&&t>=0&&s+t<=1)return norm2(w.map((x,i)=>x-s*u[i]-t*v[i]));
 }
 return Math.min(segmentDistance2(p,a,b),segmentDistance2(p,b,c),segmentDistance2(p,c,a));
}
export function sampledStepDeviation(source,target){
 validate(source);validate(target);
 const budget=1000000;
 function oneWay(from,to){
  const count=Math.min(64,from.length,Math.floor(budget/(4*to.length)));
  if(count<1)return {samples:0,maxMm:null};
  let max2=0;
  for(let i=0;i<count;i++){
   const tri=from[Math.floor(i*from.length/count)];
   const centroid=tri[0].map((_,k)=>(tri[0][k]+tri[1][k]+tri[2][k])/3);
   for(const p of [...tri,centroid]){
    let best=Infinity;
    for(const t of to){best=Math.min(best,triangleDistance2(p,t));if(best===0)break;}
    if(!Number.isFinite(best))throw Error("STEP sampled deviation is numerically invalid");
    max2=Math.max(max2,best);
   }
  }
  return {samples:count*4,maxMm:Math.sqrt(max2)};
 }
 const forward=oneWay(source,target),reverse=oneWay(target,source);
 return {method:"Evenly spaced triangle indices; three vertices and centroid per selected face; nearest triangle distance in both directions",unit:"mm",forward,reverse,maxMm:forward.maxMm===null||reverse.maxMm===null?null:Math.max(forward.maxMm,reverse.maxMm),certifiedBound:false,maxPairEvaluations:budget*2};
}
