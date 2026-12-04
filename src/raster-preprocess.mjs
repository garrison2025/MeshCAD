// Bounded local processing of retained grayscale raster samples.
export function prepareRaster(source,{resolution=90,gamma=1,smoothing=0,crop=0,invert=false}={}){
 const {gray,w,h}=source;
 if(!Number.isInteger(w)||!Number.isInteger(h)||w<2||h<2||w*h>14400||gray.length!==w*h||gray.some(v=>!Number.isFinite(v)||v<0||v>255))throw Error("Invalid retained raster");
 if(!Number.isInteger(resolution)||resolution<16||resolution>120||!Number.isFinite(gamma)||gamma<.2||gamma>4||!Number.isInteger(smoothing)||smoothing<0||smoothing>3||!Number.isFinite(crop)||crop<0||crop>40)throw Error("Invalid raster processing settings");
 const x0=Math.min(Math.floor(w*crop/100),Math.floor((w-2)/2)),y0=Math.min(Math.floor(h*crop/100),Math.floor((h-2)/2)),cw=w-2*x0,ch=h-2*y0,scale=Math.min(1,resolution/Math.max(cw,ch)),nw=Math.max(2,Math.round(cw*scale)),nh=Math.max(2,Math.round(ch*scale));
 const data=Array.from({length:nw*nh},(_,i)=>{const x=x0+(i%nw)*(cw-1)/(nw-1),y=y0+Math.floor(i/nw)*(ch-1)/(nh-1),a=Math.floor(x),b=Math.floor(y),fx=x-a,fy=y-b,at=(u,v)=>gray[Math.min(h-1,v)*w+Math.min(w-1,u)];const v=(1-fy)*((1-fx)*at(a,b)+fx*at(a+1,b))+fy*((1-fx)*at(a,b+1)+fx*at(a+1,b+1));return Math.round(255*Math.pow((invert?255-v:v)/255,gamma))});
 let out=data;for(let pass=0;pass<smoothing;pass++)out=out.map((v,i)=>{const x=i%nw,y=Math.floor(i/nw);let sum=0,count=0;for(let j=Math.max(0,y-1);j<=Math.min(nh-1,y+1);j++)for(let k=Math.max(0,x-1);k<=Math.min(nw-1,x+1);k++){sum+=out[j*nw+k];count++}return Math.round(sum/count)});
 return {gray:out,w:nw,h:nh};
}

// RGB comparison uses the retained, white-composited raster, never an external image service.
export function rasterColorKey(source,hex,tolerance){const {gray,w,h,rgb}=source;if(!/^#[0-9a-f]{6}$/i.test(hex)||!Number.isFinite(tolerance)||tolerance<0||tolerance>255||!Number.isInteger(w)||!Number.isInteger(h)||w<2||h<2||w*h>14400||gray.length!==w*h||gray.some(v=>!Number.isFinite(v)||v<0||v>255)||rgb&&(rgb.length!==w*h*3||rgb.some(v=>!Number.isFinite(v)||v<0||v>255)))throw Error("Invalid local color key");const bg=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));return {w,h,gray:gray.map((v,i)=>Math.max(...bg.map((c,j)=>Math.abs(c-(rgb?rgb[i*3+j]:v))))<=tolerance?255:0)}}
export function rasterCornerColor(source){const {gray,rgb}=source;const v=rgb?rgb.slice(0,3):[gray[0],gray[0],gray[0]];return "#"+Array.from(v,n=>Math.round(n).toString(16).padStart(2,"0")).join("")}
