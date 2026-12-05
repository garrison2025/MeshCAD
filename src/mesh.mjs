import {inspectIntersections} from "./intersections.mjs";
// Mesh coordinates are millimetres internally. No network access.
export const MAX_TRIANGLES=250000;
export const sub=(a,b)=>a.map((v,i)=>v-b[i]);
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
export function validate(m){if(!Array.isArray(m)||!m.length||m.length>MAX_TRIANGLES)throw Error("Expected 1–250,000 triangles.");for(const t of m)if(t.length!==3||t.some(p=>p.length!==3||p.some(v=>!Number.isFinite(v)||Math.abs(v)>1e9)))throw Error("Invalid mesh coordinates.");return m}
export function readSTL(b){const d=new DataView(b);if(b.byteLength>=84){const n=d.getUint32(80,true);if(84+n*50===b.byteLength){if(n>MAX_TRIANGLES)throw Error("Triangle budget exceeded");return validate(Array.from({length:n},(_,i)=>Array.from({length:3},(_,j)=>Array.from({length:3},(_,k)=>d.getFloat32(96+i*50+j*12+k*4,true)))));}}const p=[];for(const a of new TextDecoder().decode(b).matchAll(/\bvertex\s+(\S+)\s+(\S+)\s+(\S+)/gi)){p.push(a.slice(1).map(Number));if(p.length>MAX_TRIANGLES*3)throw Error("Triangle budget exceeded");}if(p.length%3)throw Error("Incomplete STL");return validate(Array.from({length:p.length/3},(_,i)=>p.slice(i*3,i*3+3)))}
export function stats(m){let lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity],vol=0,area=0;for(const [a,b,c] of m){for(const p of [a,b,c])for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],p[i]);hi[i]=Math.max(hi[i],p[i]);}area+=Math.hypot(...cross(sub(b,a),sub(c,a)))/2;vol+=dot(a,cross(b,c))/6;}return {lo,hi,dimensions:hi.map((v,i)=>v-lo[i]),triangles:m.length,area,volume:Math.abs(vol),signedVolume:vol}}
const key=p=>p.map(x=>Object.is(x,-0)?0:x).join(",");
export function topology(m){const vertices=new Set,edges=new Map,adj=Array.from({length:m.length},()=>[]),faces=new Set;let degenerate=0,duplicate=0;for(let j=0;j<m.length;j++){const t=m[j],ks=t.map(key),fk=[...ks].sort().join("|");if(faces.has(fk))duplicate++;faces.add(fk);if(new Set(ks).size!==3||Math.hypot(...cross(sub(t[1],t[0]),sub(t[2],t[0])))<1e-12)degenerate++;for(let i=0;i<3;i++){const a=ks[i],b=ks[(i+1)%3];vertices.add(a);const e=a<b?a+"|"+b:b+"|"+a;const o=edges.get(e)||{count:0,dir:0,first:j};if(o.count){adj[j].push(o.first);adj[o.first].push(j)}o.count++;o.dir+=a<b?1:-1;edges.set(e,o)}}let open=0,nonmanifold=0,orientation=0;for(const e of edges.values()){if(e.count===1)open++;else if(e.count!==2)nonmanifold++;else if(e.dir!==0)orientation++}let components=0;const seen=new Set;for(let i=0;i<m.length;i++){if(seen.has(i))continue;components++;const stack=[i];seen.add(i);while(stack.length){for(const j of adj[stack.pop()])if(!seen.has(j)){seen.add(j);stack.push(j)}}}return {vertices:vertices.size,open,nonmanifold,orientation,degenerate,duplicate,components,closed:!open&&!nonmanifold&&!orientation&&!degenerate&&!duplicate,selfIntersection:"not tested"}}
export function clean(m,tol=0){if(!Number.isFinite(tol)||tol<0||tol>1)throw Error("Weld tolerance must be 0–1 mm");const seen=new Set;return validate(m.map(t=>t.map(p=>p.map(v=>tol?Math.round(v/tol)*tol:v))).filter(t=>{const k=t.map(key).sort().join("|");if(seen.has(k)||Math.hypot(...cross(sub(t[1],t[0]),sub(t[2],t[0])))<1e-12)return false;seen.add(k);return true}))}
export function transform(m,scale=1,axis="z",angle=0){if(!Number.isFinite(scale)||scale<=0||!Number.isFinite(angle))throw Error("Invalid transform");let a=angle*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return validate(m.map(t=>t.map(p=>{let [x,y,z]=p.map(v=>v*scale);return axis==="x"?[x,y*c-z*s,y*s+z*c]:axis==="y"?[x*c+z*s,y,-x*s+z*c]:[x*c-y*s,x*s+y*c,z]})))}
export function writeSTL(m,encoding="binary"){validate(m);if(encoding==="ascii"){const num=v=>Number(v.toPrecision(12)).toString();return "solid meshcad\n"+m.map(t=>{const n=cross(sub(t[1],t[0]),sub(t[2],t[0])),l=Math.hypot(...n)||1;return "  facet normal "+n.map(v=>num(v/l)).join(" ")+"\n    outer loop\n"+t.map(p=>"      vertex "+p.map(num).join(" ")).join("\n")+"\n    endloop\n  endfacet"}).join("\n")+"\nendsolid meshcad\n"}if(encoding!=="binary")throw Error("Invalid STL encoding");let b=new ArrayBuffer(84+50*m.length),d=new DataView(b);d.setUint32(80,m.length,true);m.forEach((t,i)=>{let n=cross(sub(t[1],t[0]),sub(t[2],t[0])),l=Math.hypot(...n)||1;[...n.map(v=>v/l),...t.flat()].forEach((v,k)=>d.setFloat32(84+i*50+k*4,v,true))});return b}
export function indexed(m){let v=[],ids=new Map,faces=[];for(const t of m)faces.push(t.map(p=>{let k=key(p);if(!ids.has(k)){ids.set(k,v.length);v.push(p)}return ids.get(k)}));return {vertices:v,faces}}
export function writeOBJ(m){validate(m);let {vertices,faces}=indexed(m);return "# MeshCAD geometry only; mm\n"+vertices.map(p=>"v "+p.join(" ")).concat(faces.map(f=>"f "+f.map(i=>i+1).join(" "))).join("\n")+"\n"}
export function cube(){const p=[[0,0,0],[20,0,0],[20,20,0],[0,20,0],[0,0,20],[20,0,20],[20,20,20],[0,20,20]];return [[0,2,1],[0,3,2],[4,5,6],[4,6,7],[0,1,5],[0,5,4],[1,2,6],[1,6,5],[2,3,7],[2,7,6],[3,0,4],[3,4,7]].map(t=>t.map(i=>p[i]))}
export function relief(data,w,h,width=60,height=4,base=1){if(w<2||h<2||w*h>16000||data.length!==w*h||![width,height,base].every(x=>Number.isFinite(x)&&x>0))throw Error("Invalid relief settings");const p=(x,y,top)=>[x*width/(w-1),y*width/(w-1),top?base+height*(1-data[y*w+x]/255):0];let ts=[];const quad=(a,b,c,d)=>ts.push([a,b,c],[a,c,d]);for(let y=0;y<h-1;y++)for(let x=0;x<w-1;x++){quad(p(x,y,true),p(x+1,y,true),p(x+1,y+1,true),p(x,y+1,true));quad(p(x,y,false),p(x,y+1,false),p(x+1,y+1,false),p(x+1,y,false))}for(let x=0;x<w-1;x++){quad(p(x,0,false),p(x+1,0,false),p(x+1,0,true),p(x,0,true));quad(p(x+1,h-1,false),p(x,h-1,false),p(x,h-1,true),p(x+1,h-1,true))}for(let y=0;y<h-1;y++){quad(p(0,y+1,false),p(0,y,false),p(0,y,true),p(0,y+1,true));quad(p(w-1,y,false),p(w-1,y+1,false),p(w-1,y+1,true),p(w-1,y,true))}return validate(ts)}
// Planar, single-shell B-rep. No recovered curves or features.
// Merge only connected, consistently oriented coplanar triangles, retaining
// every boundary vertex. Reject ambiguous loops rather than silently falling back.
export function stepPatches(m){const {vertices,faces}=indexed(validate(m)),normals=m.map(([a,b,c])=>{const n=cross(sub(b,a),sub(c,a)),l=Math.hypot(...n);if(l<1e-12)throw Error("Degenerate STEP face");return n.map(v=>v/l)}),edges=new Map,adj=faces.map(()=>[]);for(let i=0;i<faces.length;i++)for(let j=0;j<3;j++){const a=faces[i][j],b=faces[i][(j+1)%3],k=a<b?a+":"+b:b+":"+a;let e=edges.get(k);if(!e){e=[];edges.set(k,e)}e.push({i,a,b})}for(const e of edges.values())if(e.length===2){adj[e[0].i].push(e[1].i);adj[e[1].i].push(e[0].i)}const seen=new Set,patches=[];for(let i=0;i<m.length;i++){if(seen.has(i))continue;const n=normals[i],origin=m[i][0],ids=[],stack=[i];seen.add(i);while(stack.length){const j=stack.pop();ids.push(j);for(const k of adj[j])if(!seen.has(k)&&dot(n,normals[k])>1-1e-12&&m[k].every(p=>Math.abs(dot(sub(p,origin),n))<=1e-7)){seen.add(k);stack.push(k)}}const boundary=new Map;for(const j of ids)for(let k=0;k<3;k++){const a=faces[j][k],b=faces[j][(k+1)%3],key=a<b?a+":"+b:b+":"+a;if(boundary.has(key))boundary.delete(key);else boundary.set(key,[a,b])}const out=new Map,inc=new Set;for(const [a,b] of boundary.values()){if(out.has(a)||inc.has(b))throw Error("Ambiguous coplanar patch boundary");out.set(a,b);inc.add(b)}const loops=[],used=new Set;for(const a of out.keys()){if(used.has(a))continue;const loop=[];let p=a;while(!used.has(p)){if(!out.has(p))throw Error("Open coplanar patch boundary");used.add(p);loop.push(vertices[p]);p=out.get(p)}if(p!==a||loop.length<3)throw Error("Invalid coplanar patch loop");loops.push(loop)}if(!loops.length)throw Error("Missing coplanar patch boundary");const signed=p=>p.reduce((s,v,k)=>s+dot(cross(sub(v,origin),sub(p[(k+1)%p.length],origin)),n),0)/2;loops.sort((a,b)=>Math.abs(signed(b))-Math.abs(signed(a)));if(!(signed(loops[0])>0)||loops.slice(1).some(p=>signed(p)>=0))throw Error("Ambiguous outer or hole boundary orientation");patches.push({loops,normal:n})}return patches}
// Conservative cavity containment: all outer vertices must satisfy every
// outward face half-space, and each cavity vertex must have positive clearance.
// Closed edge topology and the global triangle contact scan remain mandatory.
// Reject nonconvex or numerically ambiguous shells rather than infer from bounds.
function stepConvexContains(outer,inner,s,budget){
 const verts=indexed(outer).vertices,inside=indexed(inner).vertices;
 const sign=Math.sign(s.signedVolume);
 const scale=Math.max(1,...s.lo.map(Math.abs),...s.hi.map(Math.abs),...s.dimensions);
 const tol=Math.max(1e-9,scale*Number.EPSILON*128),clearance=Math.max(1e-6,16*tol);
 if(!sign||Math.min(...s.dimensions)<=clearance*2)return false;
 for(const [a,b,c] of outer){
  const n=cross(sub(b,a),sub(c,a)),len=Math.hypot(...n);
  if(!Number.isFinite(len)||len<1e-12)return false;
  const normal=n.map(x=>sign*x/len);
  for(const p of verts){
   if(--budget.left<0)throw Error("STEP convex containment inspection incomplete; simplify the mesh");
   if(dot(sub(p,a),normal)>tol)return false;
  }
  for(const p of inside){
   if(--budget.left<0)throw Error("STEP convex containment inspection incomplete; simplify the mesh");
   if(dot(sub(p,a),normal)>=-clearance)return false;
  }
 }
 return true;
}
// Nonconvex fallback: prove cross-shell triangle separation with a positive
// projected gap, then classify connected inner shell vertices by solid angle.
// A missing separating axis, uncertain winding or exhausted budget is a refusal.
// This is a bounded floating-point check, not an exact geometry predicate.
function stepSeparatedContains(outer,inner,s,budget){
 const scale=Math.max(1,...s.lo.map(Math.abs),...s.hi.map(Math.abs),...s.dimensions);
 const clearance=Math.max(1e-6,scale*Number.EPSILON*2048);
 const spend=()=>{if(--budget.left<0)throw Error("STEP shell containment inspection incomplete; simplify the mesh")};
 const row=t=>{const edges=t.map((p,i)=>sub(t[(i+1)%3],p)),normal=cross(edges[0],edges[1]);return {t,edges,normal,lo:[0,1,2].map(k=>Math.min(...t.map(p=>p[k]))),hi:[0,1,2].map(k=>Math.max(...t.map(p=>p[k])))}};
 const A=outer.map(row),B=inner.map(row);
 for(const a of A)for(const b of B){
  spend();
  if([0,1,2].some(k=>a.hi[k]+clearance<b.lo[k]||b.hi[k]+clearance<a.lo[k]))continue;
  const origin=a.t[0],av=a.t.map(p=>sub(p,origin)),bv=b.t.map(p=>sub(p,origin));
  const axes=[a.normal,b.normal,...a.edges.flatMap(e=>b.edges.map(f=>cross(e,f))),...a.edges.map(e=>cross(a.normal,e)),...b.edges.map(e=>cross(b.normal,e))];
  let separated=false;
  for(const axis of axes){
   spend();
   const len=Math.hypot(...axis);if(!Number.isFinite(len)||len<1e-20)continue;
   const n=axis.map(v=>v/len),x=av.map(p=>dot(p,n)),y=bv.map(p=>dot(p,n));
   if(Math.max(...x)+clearance<Math.min(...y)||Math.max(...y)+clearance<Math.min(...x)){separated=true;break}
  }
  if(!separated)return false;
 }
 for(const p of indexed(inner).vertices){
  let sum=0,compensation=0;
  for(const t of outer){
   spend();
   const v=t.map(q=>sub(q,p)),l=v.map(q=>Math.hypot(...q));if(l.some(x=>x<=clearance))return false;
   const [a,b,c]=v.map((q,i)=>q.map(x=>x/l[i]));
   const omega=2*Math.atan2(dot(a,cross(b,c)),1+dot(a,b)+dot(b,c)+dot(c,a));
   if(!Number.isFinite(omega))return false;
   const y=omega-compensation,next=sum+y;compensation=(next-sum)-y;sum=next;
  }
  if(Math.abs(sum-Math.sign(s.signedVolume)*4*Math.PI)>1e-6)return false;
 }
 return true;
}
export function stepSolidParts(m){
 const q=topology(validate(m));if(!q.closed||q.components>64)throw Error("STEP needs closed consistently oriented nondegenerate mesh (1–64 shells)");
 if(q.components===1){if(stats(m).volume<1e-12)throw Error("STEP needs nonzero closed volume");return [{outer:m,voids:[]}]}
 const {faces}=indexed(m),parent=Int32Array.from({length:m.length},(_,i)=>i),edges=new Map;
 const root=x=>{while(parent[x]!==x){parent[x]=parent[parent[x]];x=parent[x]}return x};
 for(let i=0;i<faces.length;i++)for(let j=0;j<3;j++){const a=faces[i][j],b=faces[i][(j+1)%3],k=a<b?a+":"+b:b+":"+a;if(edges.has(k))parent[root(i)]=root(edges.get(k));else edges.set(k,i)}
 const groups=new Map;for(let i=0;i<m.length;i++){const k=root(i);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(m[i])}
 const parts=[...groups.values()],s=parts.map(stats),containers=parts.map(()=>[]),containmentBudget={left:2000000};
 if(parts.length!==q.components||s.some(v=>v.volume<1e-12))throw Error("STEP requires nonzero consistently wound closed shells");
 const contains=(a,b)=>[0,1,2].every(k=>a.lo[k]+1e-6<b.lo[k]&&a.hi[k]-1e-6>b.hi[k]);
 const disjoint=(a,b)=>[0,1,2].some(k=>a.hi[k]<b.lo[k]-1e-6||b.hi[k]<a.lo[k]-1e-6);
 for(let i=0;i<s.length;i++)for(let j=0;j<i;j++){
  if(disjoint(s[i],s[j]))continue;
  const out=contains(s[i],s[j])?i:contains(s[j],s[i])?j:-1,inside=out===i?j:i;
  if(out<0)throw Error("STEP rejects overlapping or nested shell bounds; split or repair before export");
  if(!stepConvexContains(parts[out],parts[inside],s[out],containmentBudget)&&!stepSeparatedContains(parts[out],parts[inside],s[out],containmentBudget))throw Error("STEP rejects nested shell bounds without verified containment and positive clearance");
  containers[inside].push(out);
 }
 // Only a strict containment chain qualifies. Each shell's direct parent is
 // contained by every other container. Reject ambiguous hierarchy or winding.
 const owners=containers.map((list,i)=>{
  if(!list.length)return -1;
  const nearest=list.filter(j=>list.every(k=>j===k||containers[j].includes(k)));
  if(nearest.length!==1)throw Error("STEP rejects ambiguous nested shell hierarchy");
  const p=nearest[0];
  if(Math.sign(s[p].signedVolume)===Math.sign(s[i].signedVolume))throw Error("STEP rejects nested shell hierarchy without alternating winding");
  return p;
 });
 const depth=containers.map(list=>list.length);
 const roots=parts.map((_,i)=>i).filter(i=>owners[i]===-1);
 if(!roots.length||roots.some(i=>Math.sign(s[i].signedVolume)!==Math.sign(s[roots[0]].signedVolume)))throw Error("STEP requires consistently wound separate closed shells; mixed winding needs repair");
 for(let i=0;i<parts.length;i++)if(owners[i]!==-1&&depth[owners[i]]!==depth[i]-1)throw Error("STEP rejects ambiguous nested shell depth");
 // Even depths are material solids; their immediate odd-depth children are
 // voids. An island in a void is a separate positive solid, not a void.
 return parts.flatMap((part,i)=>depth[i]%2===0?[{outer:part,voids:parts.filter((_,j)=>owners[j]===i)}]:[]);
}
export function writeSTEP(m,mode="original",inspectionBudget=2000000){validate(m);if(!["original","optimized"].includes(mode))throw Error("Unsupported STEP writing mode");if(!Number.isInteger(inspectionBudget)||inspectionBudget<1||inspectionBudget>2000000)throw Error("Invalid STEP inspection budget");if(m.length>20000)throw Error("STEP limit: 20,000 triangles");const parts=stepSolidParts(m);const contacts=inspectIntersections(m,{maxChecks:inspectionBudget,maxPairs:1});if(contacts.pairs.length)throw Error("STEP rejected unexpected triangle "+contacts.pairs[0][2]+"; repair the mesh first");if(contacts.truncated)throw Error("STEP contact inspection incomplete; simplify the mesh or split into eligible parts");let rows=[];const add=x=>{rows.push("#"+(rows.length+1)+"="+x+";");return "#"+rows.length};const f=x=>{let a=Number(x).toPrecision(12);return a.includes("e")?a.toUpperCase():a.includes(".")?a:a+"."};add("APPLICATION_PROTOCOL_DEFINITION('international standard','automotive_design',2000,#2)");const ac=add("APPLICATION_CONTEXT('core data for automotive mechanical design processes')"),pc=add("PRODUCT_CONTEXT('',"+ac+",'mechanical')"),p=add("PRODUCT('Mesh','Mesh','',("+pc+"))"),pf=add("PRODUCT_DEFINITION_FORMATION('','',"+p+")"),pdc=add("PRODUCT_DEFINITION_CONTEXT('part definition',"+ac+",'design')"),pd=add("PRODUCT_DEFINITION('design','',"+pf+","+pdc+")"),pds=add("PRODUCT_DEFINITION_SHAPE('','',"+pd+")");const mm=add("(LENGTH_UNIT() NAMED_UNIT(*) SI_UNIT(.MILLI.,.METRE.))"),rad=add("(NAMED_UNIT(*) PLANE_ANGLE_UNIT() SI_UNIT($,.RADIAN.))"),sr=add("(NAMED_UNIT(*) SI_UNIT($,.STERADIAN.) SOLID_ANGLE_UNIT())"),unc=add("UNCERTAINTY_MEASURE_WITH_UNIT(LENGTH_MEASURE(1.E-6),"+mm+",'distance_accuracy_value','')"),ctx=add("(GEOMETRIC_REPRESENTATION_CONTEXT(3) GLOBAL_UNCERTAINTY_ASSIGNED_CONTEXT(("+unc+")) GLOBAL_UNIT_ASSIGNED_CONTEXT(("+[mm,rad,sr].join(",")+")) REPRESENTATION_CONTEXT('','3D'))");const pts=new Map,verts=new Map,edges=new Map;const point=p=>{let k=key(p);if(!pts.has(k))pts.set(k,add("CARTESIAN_POINT('',("+p.map(f).join(",")+"))"));return pts.get(k)};const vertex=p=>{let k=key(p);if(!verts.has(k))verts.set(k,add("VERTEX_POINT('',"+point(p)+")"));return verts.get(k)};const dir=v=>{let l=Math.hypot(...v);return add("DIRECTION('',("+v.map(x=>f(x/l)).join(",")+"))")};const edge=(a,b)=>{let ka=key(a),kb=key(b),forward=ka<kb,k=forward?ka+"|"+kb:kb+"|"+ka;if(!edges.has(k)){let x=forward?a:b,y=forward?b:a,v=sub(y,x),d=dir(v),vec=add("VECTOR('',"+d+","+f(Math.hypot(...v))+")"),line=add("LINE('',"+point(x)+","+vec+")");edges.set(k,add("EDGE_CURVE('',"+vertex(x)+","+vertex(y)+","+line+",.T.)"))}return add("ORIENTED_EDGE('',*,*,"+edges.get(k)+","+(forward?".T.":".F.")+")")};if(!["original","optimized"].includes(mode))throw Error("Unknown STEP face mode");const makeShell=part=>{const m=stats(part).signedVolume<0?part.map(t=>[t[0],t[2],t[1]]):part;const patches=mode==="optimized"?stepPatches(m):m.map(t=>({loops:[t],normal:cross(sub(t[1],t[0]),sub(t[2],t[0]))}));const faces=patches.map(({loops,normal})=>{const bounds=loops.map((p,i)=>{const loop=add("EDGE_LOOP('',("+p.map((v,j)=>edge(v,p[(j+1)%p.length])).join(",")+"))");return add((i===0?"FACE_OUTER_BOUND":"FACE_BOUND")+"('',"+loop+",.T.)")}),[a,b]=loops[0],axis=add("AXIS2_PLACEMENT_3D('',"+[point(a),dir(normal),dir(sub(b,a))].join(",")+")"),plane=add("PLANE('',"+axis+")");return add("ADVANCED_FACE('',("+bounds.join(",")+"),"+plane+",.T.)")});return add("CLOSED_SHELL('',("+faces.join(",")+"))")};const solids=parts.map(({outer,voids},i)=>{const shell=makeShell(outer),name="'Mesh "+(i+1)+"'";if(!voids.length)return add("MANIFOLD_SOLID_BREP("+name+","+shell+")");const holes=voids.map(part=>add("ORIENTED_CLOSED_SHELL('',*,"+makeShell(part)+",.F.)"));return add("BREP_WITH_VOIDS("+name+","+shell+",("+holes.join(",")+"))")});const rep=add("ADVANCED_BREP_SHAPE_REPRESENTATION('',("+solids.join(",")+"),"+ctx+")");add("SHAPE_DEFINITION_REPRESENTATION("+pds+","+rep+")");return "ISO-10303-21;\nHEADER;\nFILE_DESCRIPTION(('Faceted B-rep; no feature recovery'),'2;1');\nFILE_NAME('mesh.step','2026-12-04T00:00:00',(''),(''),'MeshCAD','','');\nFILE_SCHEMA(('AUTOMOTIVE_DESIGN'));\nENDSEC;\nDATA;\n"+rows.join("\n")+"\nENDSEC;\nEND-ISO-10303-21;\n"}

// Original procedural samples: one closed annular flange with a faceted scalloped perimeter.
export function flange(segments=64){if(!Number.isInteger(segments)||segments<16||segments>128)throw Error("Invalid sample resolution");const ring=(i,inside,z)=>{let a=2*Math.PI*(i%segments)/segments,r=inside?8:20+2*Math.cos(8*a);return [r*Math.cos(a),r*Math.sin(a),z]};const out=[];const q=(a,b,c,d)=>out.push([a,b,c],[a,c,d]);for(let i=0;i<segments;i++){let j=i+1,ob=ring(i,false,0),ob2=ring(j,false,0),ot=ring(i,false,8),ot2=ring(j,false,8),ib=ring(i,true,0),ib2=ring(j,true,0),it=ring(i,true,8),it2=ring(j,true,8);q(ob,ob2,ot2,ot);q(ib2,ib,it,it2);q(ot,ot2,it2,it);q(ob2,ob,ib,ib2)}return validate(out)}
// Exact coordinate edge diagnostics; bounded display geometry, full counts stay in topology().
export function defectLines(m,limit=12000){let edges=new Map;for(const t of m)for(let i=0;i<3;i++){let a=t[i],b=t[(i+1)%3],ka=key(a),kb=key(b);if(ka===kb)continue;let k=ka<kb?ka+"|"+kb:kb+"|"+ka,o=edges.get(k)||{a,b,n:0,d:0};o.n++;o.d+=ka<kb?1:-1;edges.set(k,o)}const result={open:[],nonmanifold:[],orientation:[],truncated:false};for(const e of edges.values()){let k=e.n===1?"open":e.n!==2?"nonmanifold":e.d!==0?"orientation":null;if(k){if(result[k].length/6<limit)result[k].push(...e.a,...e.b);else result.truncated=true}}return result}
