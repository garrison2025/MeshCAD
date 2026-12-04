// Local generated outputs only; never use this packer to accept untrusted archive paths.
export function boundedBundle(items,zipSync,encode,{maxBytes=66*1024*1024,maxEntries=201}={}){
 if(!Array.isArray(items)||!items.length||items.length>maxEntries)throw Error("Archive entry budget exceeded");
 const out=Object.create(null),names=new Set;let total=0;
 for(const item of items){
  if(!item||typeof item.name!=="string"||!/^[A-Za-z0-9._-]{1,160}$/.test(item.name)||item.name==="."||item.name===".."||names.has(item.name.toLowerCase()))throw Error("Invalid or duplicate archive output name");
  const data=typeof item.data==="string"?encode(item.data):item.data instanceof ArrayBuffer?new Uint8Array(item.data):item.data instanceof Uint8Array?item.data:null;
  if(!data)throw Error("Invalid archive output bytes");
  total+=data.byteLength;if(total>maxBytes)throw Error("Archive output budget exceeded; reduce the batch size");
  names.add(item.name.toLowerCase());out[item.name]=data;
 }
 return zipSync(out,{level:3});
}
