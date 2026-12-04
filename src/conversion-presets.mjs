// Settings only: presets never modify a model or silently override a fixed route output.
export const presets=Object.freeze({
 print:{linear:.1,angular:.35,encoding:"binary",target:"stl",ratio:85,error:.03},
 cad:{linear:.025,angular:.15,encoding:"ascii",target:"step",ratio:100,error:.01},
 game:{linear:.2,angular:.5,encoding:"binary",target:"glb",ratio:50,error:.15},
 web:{linear:.3,angular:.7,encoding:"binary",target:"glb",ratio:35,error:.3}
});
export function conversionPreset(name,{fixed=false,current="stl"}={}){if(name==="custom")return null;const p=presets[name];if(!p)throw Error("Unknown conversion preset");return {...p,target:fixed?current:p.target}}
