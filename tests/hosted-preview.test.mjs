import test from 'node:test';
import assert from 'node:assert/strict';
import { checkHostedFile, checkPreviewHolds, hostedPath, previewOrigin } from '../scripts/verify-hosted-preview.mjs';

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

test('preview holds check all three SCAD pages, sitemap and ads.txt on the same origin',async()=>{
 const seen=[];
 assert.equal(await checkPreviewHolds(origin,async(url,opts)=>{
  assert.equal(url.origin,origin);assert.equal(opts.redirect,'manual');
  seen.push(url.pathname);return new Response(null,{status:404});
 }),6);
 assert.deepEqual(seen,['/__meshcad_hosted_preview_missing__/','/openscad-playground/','/openscad-viewer/','/scad-to-stl/','/sitemap.xml','/ads.txt']);
 await assert.rejects(()=>checkPreviewHolds(origin,async url=>new Response(null,{status:url.pathname==='/scad-to-stl/'?200:404})),/scad-to-stl/);
 await assert.rejects(()=>checkPreviewHolds(origin,async url=>new Response(null,{status:url.pathname==='/ads.txt'?302:404})),/ads\.txt/);
});

test('hosted restricted workers must have same-origin network and no nested worker scope',async()=>{
 const locked="default-src 'none'; script-src 'self' 'unsafe-eval'; connect-src 'self'; worker-src 'none'; object-src 'none'";
 const probe=(csp,path='cad-worker.js')=>checkHostedFile(origin,path,html,response(html,{headers:{...headers,'Content-Security-Policy':csp}}));
 for(const p of ['cad-worker.js','solid-worker.mjs','deposition-worker.mjs','rhino-worker.mjs'])await probe(locked,p);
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
