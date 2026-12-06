import {readFile,writeFile} from "node:fs/promises";
import {join} from "node:path";
export const site=JSON.parse(await readFile(new URL("../data/site.json",import.meta.url),"utf8"));
const escape=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export function brandPage(html,path){
 html=html.replaceAll("MeshCAD Workbench · Engineering preview",site.brand+" · Engineering preview").replaceAll("MeshCAD<small>Workbench</small>","3D Convert Lab<small>Workbench</small>").replaceAll("MeshCAD<small>WORKBENCH</small>","3D Convert Lab<small>WORKBENCH</small>").replaceAll("MeshCAD / SCAD STUDIO","3D Convert Lab / SCAD STUDIO").replaceAll(">MeshCAD tools<",">3D Convert Lab tools<").replaceAll("MeshCAD is a development preview",site.brand+" is a development preview").replace(/(<title>[^<]*) \| MeshCAD(<\/title>)/g,"$1 | "+site.brand+"$2");
 if(path==="/"){html=html.replace(/<title>[^<]+<\/title>/,"<title>"+escape(site.homeTitle)+"</title>").replace(/<h1>[^<]+<\/h1>/,"<h1>"+escape(site.homeH1)+"</h1>").replace(/<script type="application\/ld\+json">([^<]+)<\/script>/,(_,s)=>{const ld=JSON.parse(s);ld.name=site.homeH1;return '<script type="application/ld+json">'+JSON.stringify(ld).replace(/</g,"\\u003c")+"</script>"});}
 if(path==="/about/"&&site.mailboxDelivery==="owner-verified")html=html.replace("<footer",'<p id="site-contact">Contact: <a href="mailto:'+escape(site.contactEmail)+'">'+escape(site.contactEmail)+'</a></p><footer');
 const title=html.match(/<title>([^<]+)<\/title>/)?.[1];const desc=html.match(/<meta name="description" content="([^"]+)">/)?.[1];
 if(title&&html.includes("</head>"))html=html.replace("</head>",'<meta property="og:site_name" content="'+escape(site.brand)+'"><meta property="og:title" content="'+title+'">'+(desc?'<meta property="og:description" content="'+desc+'">':"")+'</head>');
 return html;
}
export async function applyBrand(out,routes){for(const path of [...routes,"/about/","/privacy/","/terms/","/licenses/","/404.html"]){const file=join(out,path==="/404.html"?"404.html":path.slice(1)+"index.html");await writeFile(file,brandPage(await readFile(file,"utf8"),path));}}
