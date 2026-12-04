import {rasterLoops,scalePaths,classify} from "./outlines.mjs";
// Millimeter geometry specification. SVG is generated from bounded numeric contours only.
const path=points=>"M"+points.map(p=>p.map(v=>Number(v.toFixed(7))).join(" ")).join("L")+"Z";
const svg=groups=>'<svg xmlns="http://www.w3.org/2000/svg">'+groups.map(g=>'<path fill-rule="evenodd" d="'+g.map(path).join(" ")+'"/>').join("")+'</svg>';
export function logoPlan(gray,w,h,{mode="silhouette",width=60,threshold=128,margin=3,hole=4,minPixels=3,minHolePixels=0}={}){
 if(!["silhouette","plaque","keychain"].includes(mode)||!Number.isFinite(width)||width<1||width>1000||!Number.isFinite(margin)||margin<1||margin>30||!Number.isFinite(hole)||hole<1||hole>20)throw Error("Invalid logo profile settings");
 const loops=rasterLoops(gray,w,h,threshold,minPixels,minHolePixels);const scaled=scalePaths(loops.map(points=>({points,closed:true})),width).map(p=>p.points);const groups=classify(scaled);if(!groups.length)throw Error("No closed dark logo contours");
 const points=scaled.flat(),height=Math.max(...points.map(p=>p[1]));if(!(height>0))throw Error("Logo height must be positive");
 const artSVG=svg(groups.map(g=>[g.outer,...g.holes]));
 if(mode==="silhouette")return {artSVG,artWidth:width,artHeight:height,plateSVG:null};
 const reserve=mode==="keychain"?hole+2*margin:0,W=width+2*margin+reserve,H=Math.max(height+2*margin,mode==="keychain"?hole+2*margin:0),c=Math.min(margin,W/4,H/4);
 const outline=[[c,0],[W-c,0],[W,c],[W,H-c],[W-c,H],[c,H],[0,H-c],[0,c]];
 const holes=mode==="keychain"?[Array.from({length:48},(_,i)=>[margin+hole/2+hole/2*Math.cos(-i*Math.PI/24),H/2+hole/2*Math.sin(-i*Math.PI/24)])]:[];
 return {artSVG,artWidth:width,artHeight:height,plateSVG:svg([[outline,...holes]]),plateWidth:W,plateHeight:H,offset:[margin+reserve,(H-height)/2],holeDiameter:mode==="keychain"?hole:0};
}
