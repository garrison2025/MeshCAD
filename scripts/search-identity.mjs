// Used only by isolated canonical candidate or explicitly approved production packaging.
import assert from "node:assert/strict";
export function projectSearchIdentity(html,{origin,path,brand}){
 const canonical=origin+path,website=origin+"/#website";
 assert.ok(html.includes('rel="canonical" href="'+canonical+'"'));
 assert.ok(!html.includes('property="og:url"'));
 const escape=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const script=obj=>'<script type="application/ld+json">'+JSON.stringify(obj).replace(/</g,"\\u003c")+'</script>';
 let emitted=0;
 html=html.replace(/<script type="application\/ld\+json">([^<]+)<\/script>/,(_,value)=>{
  const ld=JSON.parse(value);assert.equal(ld["@type"],"WebApplication");ld.url=canonical;ld["@id"]=canonical+"#application";ld.isPartOf={"@id":website};ld.inLanguage="en";emitted++;return script(ld);
 });
 assert.equal(emitted,1);
 const site=path==="/"?script({"@context":"https://schema.org","@type":"WebSite","@id":website,name:brand,url:origin+"/",inLanguage:"en"}):"";
 return html.replace("</head>",'<meta property="og:url" content="'+escape(canonical)+'">'+site+"</head>");
}
