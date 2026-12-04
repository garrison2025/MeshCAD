import {loadMesh,ext} from "./formats.mjs";
import {validate} from "./mesh.mjs";
self.onmessage=async ({data})=>{try{const {file,opts}=data;if(!(file instanceof File)||file.size>25*1024*1024||!["obj","ply","fbx"].includes(ext(file.name)))throw Error("Unsupported isolated import");if(file.size>12*1024*1024&&ext(file.name)==="obj")throw Error("Geometry-only OBJ worker input limit is 12 MiB");const m=validate(await loadMesh(file,[],opts));postMessage({value:m})}catch(e){postMessage({error:e.message||"Isolated import failed"})}};
