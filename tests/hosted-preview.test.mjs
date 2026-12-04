import test from 'node:test';
import assert from 'node:assert/strict';
import { checkHostedFile, hostedPath, previewOrigin } from '../scripts/verify-hosted-preview.mjs';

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
