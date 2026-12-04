// Candidate local OpenSCAD input policy; no engine or user source is fetched by this module.
const MAX_BYTES=1024*1024,MAX_FILES=16;
export function validateScadInputs(entries,main="main.scad"){
 if(!Array.isArray(entries)||!entries.length||entries.length>MAX_FILES)throw Error("Choose 1–16 SCAD files");
 const map=new Map();let total=0;
 const safe=p=>typeof p==="string"&&p.length<=160&&/^[A-Za-z0-9_. /-]+\.scad$/i.test(p)&&p.split("/").every(v=>v&&v!=="."&&v!=="..");
 for(const {name,text} of entries){if(!safe(name)||typeof text!=="string"||map.has(name))throw Error("Unsafe or duplicate local SCAD path");total+=new TextEncoder().encode(text).length;if(total>MAX_BYTES)throw Error("SCAD source byte limit");map.set(name,text)}
 if(!map.has(main))throw Error("Main SCAD file missing");
 // Recognize comments, strings and literal include/use directives only. Dynamic import/surface are disabled.
 const deps=new Map();
 for(const [name,text] of map){const refs=[];const tokens=text.match(/\/\*[\s\S]*?\*\/|\/\/[^\r\n]*|"(?:\\.|[^"\\])*"|\b(?:include|use)\s*<[^>]*>|\b[A-Za-z_$][A-Za-z0-9_$]*\b|\S/g)||[];for(let i=0;i<tokens.length;i++){const t=tokens[i];if(t.startsWith("//")||t.startsWith("/*")||t.startsWith('"'))continue;const m=/^(include|use)\s*<([^>]*)>$/.exec(t);if(m){const dir=name.includes("/")?name.slice(0,name.lastIndexOf("/")+1):"",p=dir+m[2].trim();if(!safe(p)||!map.has(p))throw Error("Missing or unsafe local SCAD include: "+m[2]);refs.push(p)}else if(["import","surface","import_stl","import_dxf","include","use"].includes(t))throw Error("Unsupported SCAD external resource directive: "+t)}deps.set(name,refs)}
 const done=new Set(),visiting=new Set();function visit(p,depth){if(depth>12||visiting.has(p))throw Error("Recursive or deep SCAD include");if(done.has(p))return;visiting.add(p);for(const d of deps.get(p))visit(d,depth+1);visiting.delete(p);done.add(p)}
 for(const p of map.keys())visit(p,0);return {main,entries:[...map].map(([name,text])=>({name,text}))};
}
export function scalarParameters(text){const out=[];for(const line of text.split(/\r?\n/)){const m=/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(-?(?:\d+(?:\.\d*)?|\.\d+)|true|false)\s*;\s*(?:\/\/\s*\[(-?\d+(?:\.\d+)?):(-?\d+(?:\.\d+)?):(-?\d+(?:\.\d+)?)\])?\s*$/.exec(line);if(!m)continue;const value=m[2]==="true"?true:m[2]==="false"?false:Number(m[2]);if(typeof value==="number"&&!Number.isFinite(value))continue;const p={name:m[1],value};if(m[3]!==undefined){const [min,step,max]=m.slice(3).map(Number);if(step>0&&min<=value&&value<=max)Object.assign(p,{min,step,max})}if(!out.some(x=>x.name===p.name))out.push(p);if(out.length===64)break}return out}
