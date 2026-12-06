// Shared projection and audit for the existing qualified tool whitelist.
import assert from "node:assert/strict";
import {stat} from "node:fs/promises";
import {resolve,join,sep} from "node:path";
export const supportPages=new Set(["/about/","/privacy/","/terms/","/licenses/"]);
export function filterToolLinks(html,excluded){
 let removed=0;
 const content=html.replace(/<a\b[^>]*\bhref="([^"]+)"[^>]*>[\s\S]*?<\/a>/gi,(anchor,target)=>{
  if(excluded.has(target)){removed++;return "";}return anchor;
 });
 return {html:content,removed};
}
export async function auditToolLinks(html,{root,path,selected}){
 const targets=new Set();
 for(const m of html.matchAll(/href="(\/[^"#?]*)"/g)){
  const target=m[1];if(!target.endsWith("/"))continue;
  assert.ok(selected.has(target)||supportPages.has(target),path+" unqualified or broken local page link: "+target);
  if(selected.has(target))targets.add(target);
  else assert.ok((await stat(join(root,target.slice(1),"index.html"))).isFile());
 }
 for(const m of html.matchAll(/(?:href|src)="(\/[^"#?]*)"/g)){
  const target=m[1];if(target.endsWith("/"))continue;
  const file=resolve(root,"."+target);
  assert.ok(file.startsWith(resolve(root)+sep));
  assert.ok((await stat(file)).isFile(),path+" missing local resource "+target);
 }
 return targets;
}
export function verifyReachability(graph,selected){
 const reached=new Set(["/"]),pending=["/"];
 while(pending.length){for(const target of graph.get(pending.pop())||[])if(!reached.has(target)){reached.add(target);pending.push(target)}}
 assert.equal(reached.size,selected.size,"Unreachable canonical routes");
 for(const target of selected)if(target!=="/")assert.ok(graph.get("/").has(target),"Homepage lacks qualified tool link: "+target);
 return {reachable:reached.size,linkedToolEdges:[...graph.values()].reduce((n,v)=>n+v.size,0)};
}
