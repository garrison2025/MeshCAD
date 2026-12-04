// Restricted XML 1.0 element/attribute reader for the 3MF package subset.
// No DTD, custom entities, external resources, general DOM or executable content.
const XML="http://www.w3.org/XML/1998/namespace",XMLNS="http://www.w3.org/2000/xmlns/";
const name="[A-Za-z_][A-Za-z0-9_.-]*(?::[A-Za-z_][A-Za-z0-9_.-]*)?";
const start=new RegExp("<("+name+")","y"),end=new RegExp("</("+name+")\\s*>","y"),attribute=new RegExp("\\s+("+name+")\\s*=\\s*(?:\"([^\"]*)\"|'([^']*)')","y");
const validCode=n=>n===9||n===10||n===13||n>=32&&n<=0xd7ff||n>=0xe000&&n<=0xfffd||n>=0x10000&&n<=0x10ffff;
function decoded(s){if(s.includes("<"))throw Error("Invalid XML attribute");return s.replace(/&([^;]*);|&/g,(_,x)=>{const known={amp:"&",lt:"<",gt:">",quot:'"',apos:"'"};if(Object.hasOwn(known,x))return known[x];if(!/^#(?:[0-9]+|x[0-9a-fA-F]+)$/.test(x||""))throw Error("Unsupported XML entity");const n=x[1]==="x"?parseInt(x.slice(2),16):Number(x.slice(1));if(!validCode(n))throw Error("Invalid XML character reference");return String.fromCodePoint(n)})}
function qname(s){const i=s.indexOf(":");return i<0?["",s]:[s.slice(0,i),s.slice(i+1)]}
class Element {
 constructor(tag,uri,attrs){this.tagName=tag;this.localName=qname(tag)[1];this.namespaceURI=uri;this.attrs=attrs;this.children=[]}
 getAttribute(key){return this.attrs.get(key)??null}
 hasAttribute(key){return this.attrs.has(key)}
 get attributes(){return [...this.attrs].map(([name,value])=>({name,localName:qname(name)[1],value}))}
}
export function parse3MFXML(source,{maxNodes=800000,maxDepth=64,retainText=false}={}){
 if(typeof source!=="string"||source.length>50*1024*1024||/<!DOCTYPE|<!ENTITY/i.test(source)||/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/.test(source))throw Error("Unsafe or oversized 3MF XML");
 const text=source.replace(/^\uFEFF/,"").replace(/\r\n?/g,"\n");
 let pos=0,root=null,nodes=0;const stack=[];const base=new Map([["xml",XML],["",""]]);const whitespace=/\s*/y;
 if(text.startsWith("<?xml ")){const i=text.indexOf("?>");if(i<0||!/^<\?xml\s+version\s*=\s*(['"])1\.0\1(?:\s+encoding\s*=\s*(['"])UTF-8\2)?(?:\s+standalone\s*=\s*(['"])(?:yes|no)\3)?\s*\?>$/i.test(text.slice(0,i+2)))throw Error("Unsupported XML declaration");pos=i+2}
 while(pos<text.length){
  if(text[pos]!=="<"){const i=text.indexOf("<",pos),stop=i<0?text.length:i,raw=text.slice(pos,stop);if(!stack.length&&raw.trim())throw Error("Text outside XML root");if(raw.includes("]]>"))throw Error("Invalid XML text");const value=decoded(raw);if(retainText&&stack.length)stack.at(-1).node.content.push(value);pos=stop;continue}
  if(text.startsWith("<!--",pos)){const i=text.indexOf("-->",pos+4);if(i<0||text.slice(pos+4,i).includes("--"))throw Error("Invalid XML comment");pos=i+3;continue}
  if(text.startsWith("<![CDATA[",pos)){const i=text.indexOf("]]>",pos+9);if(!stack.length||i<0)throw Error("Invalid XML CDATA");if(retainText)stack.at(-1).node.content.push(text.slice(pos+9,i));pos=i+3;continue}
  if(text.startsWith("</",pos)){end.lastIndex=pos;const m=end.exec(text);if(!m||!stack.length||stack.pop().node.tagName!==m[1])throw Error("Mismatched XML closing tag");pos=end.lastIndex;continue}
  start.lastIndex=pos;const tag=start.exec(text);if(!tag)throw Error("Unsupported XML markup");pos=start.lastIndex;const attrs=new Map();
  while(true){attribute.lastIndex=pos;const a=attribute.exec(text);if(!a)break;if(attrs.has(a[1])||attrs.size>=64)throw Error("Duplicate or excessive XML attributes");attrs.set(a[1],decoded((a[2]??a[3]).replace(/[\t\n]/g," ")));pos=attribute.lastIndex}
  whitespace.lastIndex=pos;whitespace.exec(text);pos=whitespace.lastIndex;const closed=text.startsWith("/>",pos);if(!closed&&text[pos]!==">")throw Error("Malformed XML element");pos+=closed?2:1;
  if(++nodes>maxNodes||stack.length>=maxDepth)throw Error("3MF XML node/depth budget exceeded");
  let ns=stack.at(-1)?.ns||base;if([...attrs.keys()].some(k=>k==="xmlns"||k.startsWith("xmlns:"))){ns=new Map(ns);for(const [k,v] of attrs){if(k==="xmlns"){if(v===XML||v===XMLNS)throw Error("Invalid default namespace");ns.set("",v)}else if(k.startsWith("xmlns:")){const p=k.slice(6);if(!v||p==="xmlns"||p==="xml"&&v!==XML||p!=="xml"&&v===XML||v===XMLNS)throw Error("Invalid XML namespace");ns.set(p,v)}}}
  const [prefix]=qname(tag[1]);if(!ns.has(prefix)||prefix==="xmlns")throw Error("Unbound XML namespace");const expanded=new Set();
  for(const k of attrs.keys()){if(k==="xmlns"||k.startsWith("xmlns:"))continue;const [p,local]=qname(k);if(p&&!ns.has(p))throw Error("Unbound XML attribute namespace");const key=(p?ns.get(p):"")+"|"+local;if(expanded.has(key))throw Error("Duplicate expanded XML attribute");expanded.add(key)}
  const node=new Element(tag[1],ns.get(prefix),attrs);if(retainText)node.content=[];if(stack.length){stack.at(-1).node.children.push(node);if(retainText)stack.at(-1).node.content.push(node)}else{if(root)throw Error("Multiple XML roots");root=node}if(!closed)stack.push({node,ns});
 }
 if(!root||stack.length)throw Error("Incomplete XML document");return {documentElement:root}
}
