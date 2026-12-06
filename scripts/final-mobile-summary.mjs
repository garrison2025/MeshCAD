import {readFile,writeFile} from "node:fs/promises";
import assert from "node:assert/strict";
const dir="test-artifacts/lighthouse",reports=[];
for(let i=1;i<=3;i++){
 const lhr=JSON.parse(await readFile(dir+"/"+i+".json","utf8"));assert.ok(!lhr.runtimeError);assert.equal(lhr.lighthouseVersion,"13.7.0");const a=lhr.audits;
 reports.push({url:lhr.finalDisplayedUrl??lhr.finalUrl,scores:Object.fromEntries(Object.entries(lhr.categories).map(([k,v])=>[k,v.score])),LCPms:a["largest-contentful-paint"].numericValue,TBTms:a["total-blocking-time"].numericValue,CLS:a["cumulative-layout-shift"].numericValue,consoleIssues:a["errors-in-console"]?.details?.items??[],inspectorIssues:a["inspector-issues"]?.details?.items??[]});
}
const median=a=>[...a].sort((x,y)=>x-y)[1];
const result={tool:process.env.TOOL,labOnly:true,actualINPMeasured:false,medianPerformance:median(reports.map(r=>r.scores.performance)),medianTBTms:median(reports.map(r=>r.TBTms)),medianLCPms:median(reports.map(r=>r.LCPms)),medianCLS:median(reports.map(r=>r.CLS)),reports};
console.log(JSON.stringify(result,null,2));await writeFile(dir+"/summary.json",JSON.stringify(result,null,2));
assert.ok(result.medianPerformance>=0.90,"Mobile performance target not reached");
assert.ok(reports.every(r=>r.scores.seo===1&&r.scores.accessibility===1),"SEO/accessibility regression");
