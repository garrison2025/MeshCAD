import {readFile,writeFile} from "node:fs/promises";
const dir="test-artifacts/lighthouse",reports=[];
for(const name of ["home-mobile-1","home-mobile-2","home-mobile-3","home-desktop"]){
 const r=JSON.parse(await readFile(dir+"/"+name+".json","utf8")),a=r.audits;
 if(r.runtimeError)throw Error(JSON.stringify(r.runtimeError));
 reports.push({name,scores:Object.fromEntries(Object.entries(r.categories).map(([k,v])=>[k,v.score*100])),lcp:a["largest-contentful-paint"].numericValue,cls:a["cumulative-layout-shift"].numericValue,tbt:a["total-blocking-time"].numericValue,issues:Object.values(a).filter(x=>x.score!==null&&x.score<1).map(x=>({id:x.id,displayValue:x.displayValue??null,score:x.score}))});
}
const median=arr=>[...arr].sort((a,b)=>a-b)[1],mobile=reports.slice(0,3);
const result={laboratoryOnly:true,actualINPMeasured:false,priorRuns:[47596108294,47602154169],medianMobile:{performance:median(mobile.map(r=>r.scores.performance)),lcp:median(mobile.map(r=>r.lcp)),cls:median(mobile.map(r=>r.cls)),tbt:median(mobile.map(r=>r.tbt))},reports};
await writeFile(dir+"/summary.json",JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));
