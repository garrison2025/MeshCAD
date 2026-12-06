import {readFile,mkdir,writeFile} from "node:fs/promises";
const p=JSON.parse(await readFile("data/search-indexing.json","utf8")),origin=p.origin,alternate="https://meshcad.pages.dev";
const results=[],agents=["MeshCAD-Release-Audit/1.0","Googlebot","bingbot","OAI-SearchBot","ChatGPT-User","PerplexityBot","Claude-SearchBot"];
const check=async(label,url,fn,agent=agents[0])=>{
 try{const r=await fetch(url,{redirect:"manual",headers:{"user-agent":agent},signal:AbortSignal.timeout(15000)});const text=await r.text(),header=r.headers.get("x-robots-tag")||"",robots=text.match(/<meta\s+name="robots"\s+content="([^"]+)"/i)?.[1]||"",canon=[...text.matchAll(/<link\s+rel="canonical"\s+href="([^"]+)"/gi)].map(m=>m[1]);const data={label,url,status:r.status,header,robots,canon,location:r.headers.get("location"),agent};data.pass=fn(data,text);results.push(data);}
 catch(e){results.push({label,url,agent,pass:false,error:String(e.message||e)});}
};
const blocked=s=>/\b(?:noindex|none)\b/i.test(s);
const open=(x,t,path)=>x.status===200&&!blocked(x.header+" "+x.robots)&&x.canon.length===1&&x.canon[0]===origin+path&&/<h1(?:\s[^>]*)?>/i.test(t);
for(const path of p.indexRoutes)await check("eligible",origin+path,(x,t)=>open(x,t,path));
for(const path of [...p.heldRoutes,"/about/","/privacy/","/terms/","/licenses/"])await check("held",origin+path,x=>x.status===200&&blocked(x.header+" "+x.robots));
await check("sitemap",origin+"/sitemap.xml",(x,t)=>{const loc=[...t.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);return x.status===200&&!blocked(x.header)&&loc.length===p.indexRoutes.length&&new Set(loc).size===loc.length&&p.indexRoutes.every(path=>loc.includes(origin+path))});
await check("robots",origin+"/robots.txt",(x,t)=>x.status===200&&!blocked(x.header)&&!/^Disallow:\s*\/\s*$/mi.test(t)&&t.includes("Sitemap: "+origin+"/sitemap.xml"));
for(const agent of agents)for(const path of ["/","/stl-to-step/"])await check("crawler-simulation",origin+path,(x,t)=>open(x,t,path),agent);
for(const path of ["/","/stl-to-step/?audit=1"])await check("alternate-host",alternate+path,x=>x.status===200&&blocked(x.header)||[301,308].includes(x.status)&&x.location===origin+path);
await check("missing",origin+"/meshcad-audit-missing-679a/",x=>x.status===404);
await check("ads-held",origin+"/ads.txt",x=>x.status===404);
const report={origin,actualIndexVerified:false,actualCrawlerIdentityVerified:false,groups:Object.fromEntries([...new Set(results.map(x=>x.label))].map(label=>[label,{passed:results.filter(x=>x.label===label&&x.pass).length,total:results.filter(x=>x.label===label).length}])),failures:results.filter(x=>!x.pass),results};
await mkdir("test-artifacts",{recursive:true});await writeFile("test-artifacts/live-search-eligibility.json",JSON.stringify(report,null,2));console.log(JSON.stringify({...report,results:undefined},null,2));if(report.failures.length)process.exitCode=1;
