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
