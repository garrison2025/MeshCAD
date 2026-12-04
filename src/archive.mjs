// Bounded, CRC-verified ZIP extraction for local 3MF packages. No filesystem access.
const decoder=new TextDecoder("utf-8",{fatal:true});
const crcTable=Uint32Array.from({length:256},(_,n)=>{for(let i=0;i<8;i++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0});
function crc32(bytes){let c=0xffffffff;for(const b of bytes)c=crcTable[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0}
export function readBoundedZip(buf,Inflate,{maxBytes=50*1024*1024,maxEntries=200}={}){
 const a=new Uint8Array(buf),d=new DataView(a.buffer,a.byteOffset,a.byteLength),u16=p=>d.getUint16(p,true),u32=p=>d.getUint32(p,true);
 let e=-1;for(let i=a.length-22;i>=Math.max(0,a.length-65557);i--)if(u32(i)===0x06054b50&&i+22+u16(i+20)===a.length){e=i;break}
 if(e<0||u16(e+4)||u16(e+6)||u16(e+8)!==u16(e+10))throw Error("Invalid or multi-disk ZIP directory");
 const count=u16(e+10),start=u32(e+16),size=u32(e+12);
 if(count>maxEntries||start+size!==e)throw Error("Invalid or oversized ZIP directory");
 // The bounded browser importer supports ZIP32 only. Reject ZIP64 sentinels
 // and malformed extra-field records before creating an inflater or output.
 function extras(from,to){for(let q=from;q<to;){if(q+4>to)throw Error("Malformed ZIP extra field");const tag=u16(q),len=u16(q+2);q+=4;if(tag===1)throw Error("ZIP64 is unsupported");if(q+len>to)throw Error("Malformed ZIP extra field");q+=len;}}
 const entries=[],names=new Set(),ranges=[];let p=start,total=0;
 for(let i=0;i<count;i++){
  if(p+46>e||u32(p)!==0x02014b50)throw Error("Invalid ZIP directory entry");
  const flags=u16(p+8),method=u16(p+10),crc=u32(p+16),compressed=u32(p+20),unpacked=u32(p+24),n=u16(p+28),x=u16(p+30),comment=u16(p+32),local=u32(p+42),end=p+46+n+x+comment;
  if(end>e||!n||u16(p+34)||(flags&~0x080e)||![0,8].includes(method))throw Error("Unsupported ZIP entry");
  if(compressed===0xffffffff||unpacked===0xffffffff)throw Error("ZIP64 is unsupported");
  extras(p+46+n,p+46+n+x);
  const name=decoder.decode(a.subarray(p+46,p+46+n));
  if(!name||name.startsWith("/")||/[\\:\x00-\x1f]/.test(name)||name.split("/").some((v,i,all)=>v==="."||v===".."||(!v&&i!==all.length-1))||names.has(name))throw Error("Unsafe or duplicate archive path");
  names.add(name);total+=unpacked;if(total>maxBytes)throw Error("Archive expansion limit");
  if(local+30>start||u32(local)!==0x04034b50||u16(local+6)!==flags||u16(local+8)!==method)throw Error("Invalid ZIP local header");
  const ln=u16(local+26),lx=u16(local+28),data=local+30+ln+lx;
  if(data+compressed>start||ln!==n||decoder.decode(a.subarray(local+30,local+30+ln))!==name)throw Error("ZIP local header mismatch");
  extras(local+30+ln,data);
  if(u32(local+18)===0xffffffff||u32(local+22)===0xffffffff)throw Error("ZIP64 is unsupported");
  if(!(flags&8)&&(u32(local+14)!==crc||u32(local+18)!==compressed||u32(local+22)!==unpacked))throw Error("ZIP size or CRC mismatch");
  if(method===0&&compressed!==unpacked)throw Error("ZIP stored size mismatch");
  ranges.push([local,data+compressed]);entries.push({name,method,crc,compressed,unpacked,data});p=end;
 }
 if(p!==e)throw Error("ZIP directory length mismatch");ranges.sort((a,b)=>a[0]-b[0]);for(let i=1;i<ranges.length;i++)if(ranges[i][0]<ranges[i-1][1])throw Error("Overlapping ZIP entries");
 const files=Object.create(null);
 for(const {name,method,crc,compressed,unpacked,data} of entries){
  const out=new Uint8Array(unpacked),input=a.subarray(data,data+compressed);
  if(method===0)out.set(input);else{
   let offset=0;const z=new Inflate(chunk=>{if(offset+chunk.length>out.length)throw Error("Actual ZIP expansion exceeds declared size");out.set(chunk,offset);offset+=chunk.length});
   for(let i=0;i<input.length;i+=1024)z.push(input.subarray(i,i+1024),i+1024>=input.length);
   if(!input.length||offset!==unpacked)throw Error("Actual ZIP size mismatch");
  }
  if(crc32(out)!==crc)throw Error("ZIP CRC mismatch");files[name]=out;
 }
 return files;
}
