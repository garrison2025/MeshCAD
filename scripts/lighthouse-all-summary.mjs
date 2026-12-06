import {readFile,readdir,writeFile} from "node:fs/promises";
const dir="test-artifacts/lighthouse",reports=[];
for(const file of (await readdir(dir)).filter(x=>x.endsWith(".json")).sort()){
 const lhr=JSON.parse(await readFile(dir+"/"+file,"utf8")),a=lhr.audits||{};
 reports.push({file,url:lhr.finalDisplayedUrl??lhr.finalUrl,version:lhr.lighthouseVersion,runtimeError:lhr.runtimeError??null,scores:Object.fromEntries(Object.entries(lhr.categories||{}).map(([k,v])=>[k,v.score])),LCPms:a["largest-contentful-paint"]?.numericValue,CLS:a["cumulative-layout-shift"]?.numericValue,TBTms:a["total-blocking-time"]?.numericValue,issues:Object.values(a).filter(x=>x.score!==null&&x.score<1).map(x=>({id:x.id,score:x.score,title:x.title,displayValue:x.displayValue??null}))});
}
const result={shard:Number(process.env.SHARD),labOnly:true,actualINPMeasured:false,fieldCrUXMeasured:false,expectedHeldRoute:"/glb-to-gltf/",reports};
console.log(JSON.stringify(result,null,2));await writeFile(dir+"/summary.json",JSON.stringify(result,null,2));
if(reports.length!==16||reports.some(x=>x.runtimeError||Object.keys(x.scores).length!==4))process.exitCode=1;
