import {validate,topology,stats} from "./mesh.mjs";
// Do not silently turn topology-changing reduction into a successful compression.
export function validateSimplification(before,after,estimate,maxError){
 validate(before);validate(after);
 if(!Number.isFinite(estimate)||estimate<0||estimate>maxError+Math.max(1e-7,maxError*1e-5))throw Error("Simplification estimated error exceeds requested budget");
 if(after.length>before.length)throw Error("Simplification increased face count");
 const a=topology(before),b=topology(after);
 if(a.components!==b.components)throw Error("Simplification would change connected component count");
 for(const k of ["nonmanifold","orientation","duplicate","degenerate"])if(b[k]>a[k])throw Error("Simplification would introduce "+k+" defects");
 if(a.closed&&!b.closed)throw Error("Simplification would damage closed edge topology");
 const x=stats(before),y=stats(after);
 if(a.closed&&(Math.sign(x.signedVolume)!==Math.sign(y.signedVolume)||y.volume<1e-12))throw Error("Simplification would invert or collapse closed mesh volume");
 return {mesh:after,error:estimate,components:b.components,areaDelta:Math.abs(y.area-x.area),volumeDelta:a.closed?Math.abs(y.volume-x.volume):null};
}
