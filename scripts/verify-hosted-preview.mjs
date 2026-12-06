import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const HELD_PREVIEW_PATHS=['/sitemap.xml','/ads.txt'];
const RESTRICTED_WORKERS=new Set(['cad-worker.js','solid-worker.mjs','deposition-worker.mjs','rhino-worker.mjs','scad-studio/worker.mjs']);
const sha=(buffer)=>createHash('sha256').update(buffer).digest('hex');
export function previewOrigin(s){
 const u=new URL(s);
 assert.ok(u.protocol==='https:'&&!u.username&&!u.password&&u.pathname==='/'&&!u.search&&!u.hash,'Supply the approved HTTPS preview origin only');
 return u.origin;
}

export function hostedPath(file){
 const parts=file.split('/');
 assert.ok(parts.every(x=>/^[A-Za-z0-9_.-]+$/.test(x)&&x!=='.'&&x!=='..'),'Unexpected build path');
 return parts.at(-1)==='index.html'?'/'+parts.slice(0,-1).map(encodeURIComponent).join('/')+(parts.length>1?'/':''):'/'+parts.map(encodeURIComponent).join('/');
}

async function responseDigest(response,length){
 const h=createHash('sha256'),reader=response.body?.getReader();
 assert.ok(reader,'Deployment response has no body');
 let n=0;
 try{
  while(true){const {value,done}=await reader.read();if(done)break;n+=value.length;if(n>length)throw Error('Response exceeds expected size');h.update(value);}
 }finally{await reader.cancel();}
 assert.equal(n,length,'Deployment response has different length');
 return h.digest('hex');
}

function requireDirective(csp,name,expected,label){
 const directives=csp.split(';').map(value=>value.trim().split(/\s+/)).filter(parts=>parts[0]?.toLowerCase()===name);
 assert.equal(directives.length,1,label+' must declare '+name+' exactly once');
 assert.deepEqual(directives[0].slice(1),expected,label+' has incorrect '+name);
}

export async function checkHostedFile(origin,file,bytes,request=fetch,{mode='preview',indexable=false}={}){
 assert.ok(['preview','production'].includes(mode));
 const path=hostedPath(file),url=new URL(path,origin),isPage=file.endsWith('.html');
 const options={redirect:'manual',signal:AbortSignal.timeout(15000),headers:{'cache-control':'no-cache'}};
 let r=await request(url,options);
 // Cloudflare Pages canonicalizes standalone .html files to extensionless paths.
 // Permit exactly one same-origin permanent redirect to that known path.
 if(isPage&&!file.endsWith('index.html')&&[301,308].includes(r.status)){
  try{
   const location=r.headers.get('location');
   assert.ok(location,path+' must provide redirect Location');
   assert.equal(new URL(location,url).href,new URL(path.slice(0,-5),origin).href,path+' must redirect to its exact extensionless path');
  }finally{await r.body?.cancel();}
  r=await request(new URL(path.slice(0,-5),origin),{...options,signal:AbortSignal.timeout(15000)});
 }
 try{
  if(r.status!==200){const e=Error(path+' must return HTTP 200 without redirect (HTTP '+r.status+')');e.httpStatus=r.status;throw e;}
  if(isPage){
   assert.match(r.headers.get('content-type')||'',/^text\/html\b/i,path+' must be HTML');
   const header=r.headers.get('x-robots-tag')||'';
   if(mode==='preview')assert.match(header,/\bnoindex\b/i,path+' must be noindex');
   else {
    const meta=bytes.toString('utf8').match(/<meta\s+name=["']robots["']\s+content=["']([^"']+)["']/i)?.[1]||'';
    if(indexable){assert.ok(!/\b(?:noindex|none)\b/i.test(header+' '+meta),path+' must be indexable');assert.match(meta,/\bindex\b/i,path+' lacks explicit index directive');}
    else assert.match(header+' '+meta,/\b(?:noindex|none)\b/i,path+' unapproved HTML must remain noindex');
   }
   assert.match(r.headers.get('content-security-policy')||'',/\bframe-ancestors\s+'none'/i,path+' must prevent framing');
  }
  if(RESTRICTED_WORKERS.has(file)){
   const csp=r.headers.get('content-security-policy')||'';
   requireDirective(csp,'default-src',["'none'"],path);
   requireDirective(csp,'connect-src',["'self'"],path);
   requireDirective(csp,'worker-src',["'none'"],path);
   requireDirective(csp,'object-src',["'none'"],path);
  }
  if(file.endsWith('.wasm'))assert.match(r.headers.get('content-type')||'',/^application\/wasm\b/i,path+' must use WASM MIME type');
  assert.equal(await responseDigest(r,bytes.length),sha(bytes),path+' differs from tested static build');
 }finally{if(r.body&&!r.body.locked)await r.body.cancel();}
 return path;
}

export async function listHostedFiles(root,prefix=''){
 const result=[];
 for(const e of await readdir(join(root,prefix),{withFileTypes:true})){
  const relative=prefix?prefix+'/'+e.name:e.name;
  if(e.isDirectory())result.push(...await listHostedFiles(root,relative));
  else if(e.isFile()&&!['_headers','_redirects','404.html'].includes(relative))result.push(relative);
  else if(e.isSymbolicLink())throw Error('Symbolic link in build: '+relative);
 }
 return result.sort();
}

export async function checkPreviewHolds(origin,request=fetch){
 const missingPaths=['/__meshcad_hosted_preview_missing__/',...HELD_PREVIEW_PATHS];
 for(const path of missingPaths){
  const r=await request(new URL(path,origin),{redirect:'manual',signal:AbortSignal.timeout(15000)});
  try{assert.equal(r.status,404,path+' must stay unpublished and return HTTP 404');}
  finally{await r.body?.cancel();}
 }
 return missingPaths.length;
}

// Keep positive evidence even when an external service denies later requests.
export async function auditHostedPreview(origin,root='dist',request=fetch){
 origin=previewOrigin(origin);
 const entries=await listHostedFiles(root);
 for(const required of ['index.html','robots.txt','stl-viewer/index.html','samples/original.stl','samples/original.step','samples/original.glb','openscad-playground/index.html','openscad-viewer/index.html','scad-to-stl/index.html','scad-studio/source.zip','scad-studio/notices.zip','scad-studio/openscad.wasm'])assert.ok(entries.includes(required),'Missing local preview fixture: '+required);
 const verifiedFiles=[],failures=[];
 let consecutiveAccessBlocks=0,attemptedFiles=0,checkedUnpublishedPaths=0,aliasVerified=false;
 for(const file of entries){
  const bytes=await readFile(join(root,file));
  attemptedFiles++;
  try{await checkHostedFile(origin,file,bytes,request);verifiedFiles.push(file);consecutiveAccessBlocks=0;}
  catch(e){
   const status=Number.isInteger(e.httpStatus)?e.httpStatus:null;
   failures.push({file,status,error:String(e.message||e).slice(0,500)});
   consecutiveAccessBlocks=[401,403,429,503].includes(status)||e instanceof TypeError||['TimeoutError','AbortError'].includes(e.name)?consecutiveAccessBlocks+1:0;
   if(consecutiveAccessBlocks>=3)break;
  }
 }
 // Avoid hammering an access-blocked service; an incomplete check is never PASS.
 if(consecutiveAccessBlocks<3){
  try{checkedUnpublishedPaths=await checkPreviewHolds(origin,request);}
  catch(e){failures.push({file:'preview holds',status:null,error:String(e.message||e).slice(0,500)});}
  try{
   const alias=await request(new URL('/stp-viewer/',origin),{redirect:'manual',signal:AbortSignal.timeout(15000)});
   try{
    assert.ok([301,308].includes(alias.status),'STEP alias must return a permanent redirect');
    const location=alias.headers.get('location');
    assert.ok(location,'STEP alias must include Location');
    assert.equal(new URL(location,origin).href,new URL('/step-viewer/',origin).href);
    aliasVerified=true;
   }finally{await alias.body?.cancel();}
  }catch(e){failures.push({file:'STEP alias',status:null,error:String(e.message||e).slice(0,500)});}
 }
 const complete=verifiedFiles.length===entries.length&&checkedUnpublishedPaths===3&&aliasVerified&&!failures.length;
 return {state:complete?'PASS_HTTP_PARITY':'FAIL_OR_INCOMPLETE_HTTP_PARITY',origin,totalFiles:entries.length,attemptedFiles,checkedFiles:verifiedFiles.length,verifiedFiles,unattemptedFiles:entries.slice(attemptedFiles),failures,checkedUnpublishedPaths,aliasVerified,stoppedForAccessBlocks:consecutiveAccessBlocks>=3,notCovered:['physical devices','hosted rollback','advertising','indexing']};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [origin,root='dist']=process.argv.slice(2);
 assert.ok(origin,'Usage: node scripts/verify-hosted-preview.mjs https://approved-preview-host.example [dist]');
 const report=await auditHostedPreview(origin,root);
 console.log(JSON.stringify(report,null,2));
 if(report.state!=='PASS_HTTP_PARITY')process.exitCode=1;
}
