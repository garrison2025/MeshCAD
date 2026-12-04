// Static glTF 2.0 package conversion without re-tessellation or remote resources.
const LIMIT=50*1024*1024,enc=new TextEncoder(),dec=new TextDecoder("utf-8",{fatal:true});
const align=n=>Math.ceil(n/4)*4;
function checked(n,label){if(!Number.isSafeInteger(n)||n<0||n>LIMIT)throw Error("Invalid "+label);return n}
function decodeData(uri){const m=/^data:([^;,]*);base64,([A-Za-z0-9+/]*={0,2})$/.exec(uri);if(!m||m[2].length>Math.ceil(LIMIT/3)*4)throw Error("Unsupported or oversized embedded resource");const raw=atob(m[2]),a=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)a[i]=raw.charCodeAt(i);return {mime:m[1],bytes:a}}
function encodeData(bytes,mime){let chunks=[];for(let i=0;i<bytes.length;i+=8192)chunks.push(String.fromCharCode(...bytes.subarray(i,i+8192)));return "data:"+mime+";base64,"+btoa(chunks.join(""))}
export function parsePackage(buf,format){if(format==="gltf")return {json:JSON.parse(dec.decode(buf)),bin:null};const a=new Uint8Array(buf),d=new DataView(buf);if(a.length<20||d.getUint32(0,true)!==0x46546c67||d.getUint32(4,true)!==2||d.getUint32(8,true)!==a.length)throw Error("Invalid GLB container");let p=12,json=null,bin=null;while(p<a.length){if(p+8>a.length)throw Error("Truncated GLB chunk");const n=d.getUint32(p,true),type=d.getUint32(p+4,true);if(n%4||p+8+n>a.length)throw Error("Invalid GLB chunk");const v=a.subarray(p+8,p+8+n);if(type===0x4e4f534a&&!json&&p===12)json=JSON.parse(dec.decode(v));else if(type===0x004e4942&&json&&!bin)bin=v;else throw Error("Unsupported GLB chunk");p+=8+n}if(!json)throw Error("Missing GLB JSON");return {json,bin}}
function safeName(uri){let s=decodeURIComponent(uri);if(!s||/[:\\?#\x00-\x1f]/.test(s)||s.startsWith("/")||s.split("/").some(v=>!v||v==="."||v===".."))throw Error("Unsafe local glTF resource");return s}
function imageMime(bytes){if(bytes.length>=8&&[137,80,78,71,13,10,26,10].every((v,i)=>bytes[i]===v))return "image/png";if(bytes.length>=3&&bytes[0]===255&&bytes[1]===216&&bytes[2]===255)return "image/jpeg";throw Error("Only PNG/JPEG glTF textures are supported")}
export function textureDimensions(bytes){
 const mime=imageMime(bytes),d=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);let width=0,height=0;
 if(mime==="image/png"){if(bytes.length<33||d.getUint32(8)!==13||d.getUint32(12)!==0x49484452)throw Error("Invalid PNG texture header");width=d.getUint32(16);height=d.getUint32(20)}
 else{let p=2;while(p<bytes.length){if(bytes[p++]!==255)throw Error("Invalid JPEG marker");while(p<bytes.length&&bytes[p]===255)p++;const marker=bytes[p++];if(marker===0xda||marker===0xd9)break;if(marker===0x01||marker>=0xd0&&marker<=0xd7)continue;if(p+2>bytes.length)throw Error("Truncated JPEG segment");const n=d.getUint16(p);if(n<2||p+n>bytes.length)throw Error("Invalid JPEG segment");if([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(marker)){if(n<8)throw Error("Invalid JPEG frame");height=d.getUint16(p+3);width=d.getUint16(p+5);break}p+=n}}
 if(!width||!height||width>4096||height>4096||width*height>16777216)throw Error("Texture dimensions exceed 4096 pixel budget or invalid header");return {mime,width,height,pixels:width*height}
}
function validateSceneBudget(j){
 const limits={nodes:4096,scenes:64,meshes:4096,accessors:4096,bufferViews:4096,buffers:64,images:64,textures:128,materials:256};for(const [key,max] of Object.entries(limits))if(j[key]!==undefined&&(!Array.isArray(j[key])||j[key].length>max))throw Error("glTF "+key+" budget exceeded");
 for(const a of j.accessors||[]){if(!Number.isSafeInteger(a.count)||a.count<1||a.count>750000||a.sparse&&(!Number.isSafeInteger(a.sparse.count)||a.sparse.count<1||a.sparse.count>a.count))throw Error("glTF accessor count budget exceeded")}
 const nodes=j.nodes||[],parent=new Int32Array(nodes.length).fill(-1),active=new Set(),heights=new Map();
 const valid=i=>Number.isInteger(i)&&i>=0&&i<nodes.length;
 for(let i=0;i<nodes.length;i++){const node=nodes[i];if(!node||typeof node!=="object"||Array.isArray(node))throw Error("Invalid glTF node");const children=node.children??[];if(!Array.isArray(children)||new Set(children).size!==children.length)throw Error("Invalid glTF child nodes");for(const child of children){if(!valid(child))throw Error("Invalid glTF child index");if(parent[child]!==-1)throw Error("glTF node has multiple parents");parent[child]=i}}
 function visit(i,depth=0){if(active.has(i)||depth>64)throw Error("Invalid, recursive or oversized glTF node graph");if(heights.has(i))return heights.get(i);active.add(i);let h=0;for(const child of nodes[i].children??[])h=Math.max(h,1+visit(child,depth+1));active.delete(i);if(h>64)throw Error("Invalid, recursive or oversized glTF node graph");heights.set(i,h);return h}for(let i=0;i<nodes.length;i++)visit(i);
 for(const scene of j.scenes||[]){const roots=scene?.nodes??[];if(!Array.isArray(roots)||new Set(roots).size!==roots.length)throw Error("Invalid glTF scene roots");for(const root of roots)if(!valid(root)||parent[root]!==-1)throw Error("Invalid glTF scene root")}
 if(j.scene!==undefined&&(!Number.isInteger(j.scene)||j.scene<0||j.scene>=(j.scenes||[]).length))throw Error("Invalid glTF default scene");

}
export async function collectPackage(buf,format,files=[]){
 const {json,bin}=parsePackage(buf,format);
 if(json.asset?.version!=="2.0"||json.skins?.length||json.animations?.length||json.extensionsRequired?.length||json.extensionsUsed?.length)throw Error("Only core static glTF 2.0 packages are preserved");
 validateSceneBudget(json);const map=new Map();for(const f of files){const name=safeName((f.webkitRelativePath||f.name).replace(/\\/g,"/"));if(map.has(name)&&map.get(name)!==f)throw Error("Ambiguous local companion: "+name);map.set(name,f)}
 let total=0;
 const add=bytes=>{total+=bytes.byteLength;if(total>LIMIT)throw Error("glTF resource budget exceeded");return bytes};
 async function resolve(uri){if(uri.startsWith("data:"))return decodeData(uri).bytes;const f=map.get(safeName(uri));if(!f)throw Error("Missing local companion: "+uri);if(f.size>LIMIT-total)throw Error("glTF resource budget exceeded");return new Uint8Array(await f.arrayBuffer())}
 const buffers=[];for(const [i,b] of (json.buffers||[]).entries()){const n=checked(b.byteLength,"buffer length");let data;if(b.uri)data=await resolve(b.uri);else if(i===0&&bin&&bin.length>=n&&bin.length<=n+3)data=bin.subarray(0,n);else throw Error("Missing glTF buffer");if(data.length!==n)throw Error("glTF buffer length mismatch");buffers.push(add(data))}
 for(const v of json.bufferViews||[]){const a=buffers[v.buffer],start=checked(v.byteOffset||0,"buffer offset"),len=checked(v.byteLength,"view length");if(!a||start+len>a.length)throw Error("glTF buffer view outside resource")}
 const images=[];let pixels=0;for(const image of json.images||[]){let data=null;if(image.uri){data=add(await resolve(image.uri));}else{const v=json.bufferViews?.[image.bufferView];if(!v)throw Error("Missing glTF image view");data=buffers[v.buffer].subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength)}const info=textureDimensions(data),mime=info.mime;pixels+=info.pixels;if(pixels>33554432)throw Error("Total glTF decoded texture pixel budget exceeded");if(image.mimeType&&image.mimeType!==mime)throw Error("glTF image MIME mismatch");images.push({bytes:data,mime})}
 return {json,buffers,images};
}
export function exportPackage(pkg,format){
 const j=structuredClone(pkg.json);
 if(format==="gltf"){j.buffers=(j.buffers||[]).map((b,i)=>({...b,uri:encodeData(pkg.buffers[i],"application/octet-stream")}));for(const [i,image] of (j.images||[]).entries()){delete image.bufferView;delete image.mimeType;image.uri=encodeData(pkg.images[i].bytes,pkg.images[i].mime)}return JSON.stringify(j)}
 if(format!=="glb")throw Error("Unsupported glTF package output");
 const parts=[],offsets=[];let size=0;
 const append=bytes=>{const at=size;parts.push([at,bytes]);size+=align(bytes.length);if(size>LIMIT)throw Error("GLB output budget exceeded");return at};
 for(const a of pkg.buffers)offsets.push(append(a));
 for(const v of j.bufferViews||[]){v.byteOffset=(v.byteOffset||0)+offsets[v.buffer];v.buffer=0}
 for(const [i,image] of (j.images||[]).entries()){if(image.uri){const x=pkg.images[i];j.bufferViews||=[];image.bufferView=j.bufferViews.length;j.bufferViews.push({buffer:0,byteOffset:append(x.bytes),byteLength:x.bytes.length});delete image.uri;image.mimeType=x.mime}}
 j.buffers=[{byteLength:size}];const json=enc.encode(JSON.stringify(j)),jsonLen=align(json.length),total=12+8+jsonLen+8+size;if(total>LIMIT)throw Error("GLB output budget exceeded");const out=new Uint8Array(total),d=new DataView(out.buffer);
 d.setUint32(0,0x46546c67,true);d.setUint32(4,2,true);d.setUint32(8,total,true);d.setUint32(12,jsonLen,true);d.setUint32(16,0x4e4f534a,true);out.fill(32,20,20+jsonLen);out.set(json,20);const bin=20+jsonLen;d.setUint32(bin,size,true);d.setUint32(bin+4,0x004e4942,true);for(const [offset,a] of parts)out.set(a,bin+8+offset);return out.buffer;
}
