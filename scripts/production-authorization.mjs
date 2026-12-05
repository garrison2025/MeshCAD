// Explicit release authorization. A normal build always remains an engineering preview.
export function validateProductionAuthorization(g, expectedRoutes) {
 if(g.schema!==1||g.mode!=="production-approved"||g.approved!==true)throw Error("Production release BLOCKED: explicit approval absent");
 const required=["scad-distribution","occt-distribution","geometry-coverage","keyword-ownership","device-acceptance","domain","advertising","search","cloudflare-rollback","market-evidence"];
 const gates=new Map(g.gates.map(x=>[x.id,x]));
 if(gates.size!==g.gates.length||required.some(id=>!gates.has(id)))throw Error("Production release BLOCKED: incomplete gate registry");
 for(const [id,gate] of gates){
  const accepted=gate.status==="verified"||(["market-evidence","keyword-ownership"].includes(id)&&gate.status==="benchmark-reviewed")||(id==="advertising"&&gate.status==="deferred-no-ads");
  if(!accepted||typeof gate.reason!=="string"||!gate.reason.trim())throw Error("Production release BLOCKED: "+id);
 }
 const p=g.production;
 if(!p||typeof p.origin!=="string"||typeof p.contactEmail!=="string"||typeof p.approvedAt!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(p.approvedAt))throw Error("Production release BLOCKED: missing production configuration");
 const u=new URL(p.origin),host=u.hostname;
 if(u.protocol!=="https:"||p.origin!==u.origin||u.port||u.username||u.password||!/^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?\.[a-z]{2,63}$/.test(host)||host.includes("..")||/(?:^|\.)(?:localhost|invalid|test|example|local|pages\.dev|example\.com|example\.net|example\.org)$/.test(host)||host.startsWith("www."))throw Error("Production release BLOCKED: use verified canonical HTTPS custom domain");
 const email=p.contactEmail;
 if(!/^[a-z0-9._+%-]+@[a-z0-9.-]+$/i.test(email)||email.split("@")[1].toLowerCase()!==host)throw Error("Production release BLOCKED: matching verified contact mailbox required");
 if(!Array.isArray(p.indexRoutes)||new Set(p.indexRoutes).size!==expectedRoutes.length||p.indexRoutes.length!==expectedRoutes.length||expectedRoutes.some(r=>!p.indexRoutes.includes(r)))throw Error("Production release BLOCKED: explicit canonical route whitelist differs from qualified candidate");
 if(p.advertising!=="none")throw Error("Production package supports ad-free release only; live ad integration needs separately reviewed provider configuration");
 return {origin:u.origin,contactEmail:email,approvedAt:p.approvedAt,indexRoutes:[...expectedRoutes]};
}
