// SPDX-License-Identifier: GPL-3.0-or-later
// Isolated OpenSCAD compilation program; communicates using plain STL mesh data.
import {render} from "./vendor/scad/openscad.mjs";
import {checkProject} from "./scad-safety.mjs";
self.onmessage=async e=>{try{const {source,files,defines}=e.data,extraFiles=checkProject(source,files,defines);const r=await render(source,{format:"stl",backend:"manifold",defines,extraFiles,wasmUrl:new URL("./vendor/scad/openscad-core.wasm",import.meta.url)});const raw=r.output instanceof Uint8Array?r.output:new TextEncoder().encode(String(r.output));if(!raw.length||raw.length>25*1024*1024)throw Error("SCAD output exceeds the preview byte budget");const bytes=raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength);self.postMessage({bytes,diagnostics:r.diagnostics,stderr:r.stderr?.slice(-30)},[bytes])}catch(e){self.postMessage({error:e?.message||String(e),diagnostics:e?.diagnostics,stderr:e?.stderr?.slice(-30)})}};
