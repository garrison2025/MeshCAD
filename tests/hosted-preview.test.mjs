import test from 'node:test';
import assert from 'node:assert/strict';
import { auditHostedPreview, checkHostedFile, checkPreviewHolds, hostedPath, previewOrigin } from '../scripts/verify-hosted-preview.mjs';

const origin='https://preview.example';
const html=Buffer.from('<title>MeshCAD preview</title>');
const headers={'Content-Type':'text/html; charset=utf-8','X-Robots-Tag':'noindex, follow','Content-Security-Policy':"default-src 'self'; frame-ancestors 'none'"};
const response=(body=html,init={headers})=>async()=>new Response(body,init);

test('hosted preview audit uses canonical paths and same-origin HTTP 200',async()=>{
 assert.equal(previewOrigin(origin),origin);
 assert.equal(hostedPath('index.html'),'/');
 assert.equal(hostedPath('stl-viewer/index.html'),'/stl-viewer/');
 assert.throws(()=>hostedPath('../private'));
 for(const invalid of ['http://preview.example','https://user@preview.example','https://preview.example/path'])assert.throws(()=>previewOrigin(invalid));
 await checkHostedFile(origin,'stl-viewer/index.html',html,async (url,init)=>{
  assert.equal(url.href,origin+'/stl-viewer/');
  assert.equal(init.redirect,'manual');
  return new Response(html,{headers});
 });
});

test('hosts with wrong bytes, missing headers, redirects or wrong MIME fail closed',async()=>{
 const index=(r)=>checkHostedFile(origin,'index.html',html,r);
 await assert.rejects(()=>index(response(Buffer.alloc(html.length,65))),/differs/);
 await assert.rejects(()=>index(response(Buffer.alloc(html.length+1,65))),/exceeds/);
 await assert.rejects(()=>index(response(html,{headers:{...headers,'X-Robots-Tag':'index,follow'}})),/must be noindex/);
 await assert.rejects(()=>index(response(html,{headers:{...headers,'Content-Security-Policy':"default-src 'self'"}})),/prevent framing/);
 await assert.rejects(()=>index(response(null,{status:302,headers:{location:'https://elsewhere.example/'}})),/without redirect/);
 await assert.rejects(()=>checkHostedFile(origin,'engine.wasm',html,response()),/WASM MIME/);
});

test('preview holds check sitemap and ads.txt on the same origin',async()=>{
 const seen=[];
 assert.equal(await checkPreviewHolds(origin,async(url,opts)=>{
  assert.equal(url.origin,origin);assert.equal(opts.redirect,'manual');
  seen.push(url.pathname);return new Response(null,{status:404});
 }),3);
 assert.deepEqual(seen,['/__meshcad_hosted_preview_missing__/','/sitemap.xml','/ads.txt']);
 await assert.rejects(()=>checkPreviewHolds(origin,async url=>new Response(null,{status:url.pathname==='/sitemap.xml'?200:404})),/sitemap\.xml/);
 await assert.rejects(()=>checkPreviewHolds(origin,async url=>new Response(null,{status:url.pathname==='/ads.txt'?302:404})),/ads\.txt/);
});

test('hosted restricted workers must have same-origin network and no nested worker scope',async()=>{
 const locked="default-src 'none'; script-src 'self' 'unsafe-eval'; connect-src 'self'; worker-src 'none'; object-src 'none'";
 const probe=(csp,path='cad-worker.js')=>checkHostedFile(origin,path,html,response(html,{headers:{...headers,'Content-Security-Policy':csp}}));
 for(const p of ['cad-worker.js','solid-worker.mjs','deposition-worker.mjs','rhino-worker.mjs','scad-studio/worker.mjs'])await probe(locked,p);
 await assert.rejects(()=>probe(locked.replace("connect-src 'self'","connect-src 'self' https:")),/connect-src/);
 await assert.rejects(()=>probe(locked.replace("worker-src 'none'","worker-src 'self'")),/worker-src/);
 await assert.rejects(()=>probe(locked+"; connect-src 'self'"),/exactly once/);
});

test('standalone HTML accepts exactly one same-origin extensionless redirect and checks content',async()=>{
 const f='licenses/runtime-notice.html',seen=[];
 await checkHostedFile(origin,f,html,async url=>{seen.push(url.pathname);return url.pathname.endsWith('.html')?new Response(null,{status:308,headers:{location:'/licenses/runtime-notice'}}):new Response(html,{headers})});
 assert.deepEqual(seen,['/licenses/runtime-notice.html','/licenses/runtime-notice']);
 for(const location of ['https://elsewhere.example/licenses/runtime-notice','/licenses/wrong','/licenses/runtime-notice?x=1'])await assert.rejects(()=>checkHostedFile(origin,f,html,response(null,{status:308,headers:{location}})),/exact extensionless path/);
 await assert.rejects(()=>checkHostedFile(origin,f,html,response(null,{status:308,headers:{location:'/licenses/runtime-notice'}})),/without redirect/);
});

import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';

test('hosted audit preserves exact verified files and fails closed on three access blocks',async()=>{
 const root=await mkdtemp(join(tmpdir(),'meshcad-hosted-'));
 const files=['index.html','robots.txt','stl-viewer/index.html','samples/original.stl','samples/original.step','samples/original.glb','openscad-playground/index.html','openscad-viewer/index.html','scad-to-stl/index.html','scad-studio/source.zip','scad-studio/notices.zip','scad-studio/openscad.wasm'].sort();
 try{
  for(const file of files){await mkdir(dirname(join(root,file)),{recursive:true});await writeFile(join(root,file),html);}
  let calls=0;
  const r=await auditHostedPreview(origin,root,async()=>{calls++;return calls===1?new Response(html,{headers}):new Response(null,{status:403});});
  assert.equal(r.state,'FAIL_OR_INCOMPLETE_HTTP_PARITY');
  assert.equal(r.checkedFiles,1);assert.equal(r.attemptedFiles,4);
  assert.deepEqual(r.verifiedFiles,[files[0]]);
  assert.deepEqual(r.unattemptedFiles,files.slice(4));
  assert.equal(r.failures.length,3);assert.ok(r.failures.every(f=>f.status===403));
  assert.equal(r.stoppedForAccessBlocks,true);assert.equal(r.aliasVerified,false);
  assert.equal(calls,4);
  const paths=new Map(files.map(f=>[hostedPath(f),f]));
  const ok=await auditHostedPreview(origin,root,async url=>{
   const p=url.pathname;if(p==='/stp-viewer/')return new Response(null,{status:301,headers:{location:'/step-viewer/'}});
   if(!paths.has(p))return new Response(null,{status:404});
   return new Response(html,{headers:{...headers,'Content-Type':p.endsWith('.wasm')?'application/wasm':'text/html'}});
  });
  assert.equal(ok.state,'PASS_HTTP_PARITY');assert.equal(ok.checkedFiles,files.length);
  assert.equal(ok.checkedUnpublishedPaths,3);assert.equal(ok.aliasVerified,true);
 }finally{await rm(root,{recursive:true,force:true});}
});

test('approved production HTML permits indexing only for explicit canonical paths',async()=>{
 const open=Buffer.from('<meta name="robots" content="index,follow">');
 const closed=Buffer.from('<meta name="robots" content="noindex,follow">');
 const h={'Content-Type':'text/html','Content-Security-Policy':"frame-ancestors 'none'"};
 const run=(body,indexable,header)=>checkHostedFile(origin,'index.html',body,response(body,{headers:{...h,...header}}),{mode:'production',indexable});
 await run(open,true);await run(closed,false);
 await assert.rejects(()=>run(open,true,{'X-Robots-Tag':'noindex'}),/must be indexable/);
 await assert.rejects(()=>run(open,false),/unapproved HTML/);
 await assert.rejects(()=>run(closed,true),/must be indexable/);
});
