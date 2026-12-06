// GPL-3.0-only in the independent SCAD corresponding-source build package.
import assert from "node:assert/strict";
import {readFile,writeFile} from "node:fs/promises";
import {join,resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {projectSearchIdentity} from "./search-identity.mjs";
export function projectIndexablePage(html,{origin,path,brand}){
 assert.match(html,/<meta name="robots" content="noindex,follow">/);
 assert.ok(!html.includes('rel="canonical"'));
 html=html.replace('<meta name="robots" content="noindex,follow">','<meta name="robots" content="index,follow"><link rel="canonical" href="'+origin+path+'">');
 html=projectSearchIdentity(html,{origin,path,brand});
 assert.equal([...html.matchAll(/rel="canonical"/g)].length,1);
 assert.ok(!/<meta name="robots" content="noindex/.test(html));
 return html;
}
export async function projectScadSearchPages(root){
 for(const path of ["/openscad-playground/","/openscad-viewer/","/scad-to-stl/"]){
  const file=join(root,path.slice(1),"index.html");
  await writeFile(file,projectIndexablePage(await readFile(file,"utf8"),{origin:"https://3dconvertlab.com",path,brand:"3D Convert Lab"}));
 }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 assert.ok(process.argv[2],"Pass the independently rebuilt output directory");
 await projectScadSearchPages(process.argv[2]);
}
