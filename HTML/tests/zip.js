/* Local ZIP reader/writer - stored and DEFLATE entries; no external dependencies. */
(function(g){'use strict';
const enc=new TextEncoder(),dec=new TextDecoder(),u8=x=>x instanceof Uint8Array?x:new Uint8Array(x),view=x=>new DataView(x.buffer,x.byteOffset,x.byteLength);
let table=Uint32Array.from({length:256},(_,i)=>{let x=i;for(let j=0;j<8;j++)x=x&1?0xedb88320^(x>>>1):x>>>1;return x>>>0});
function crc(a){let x=0xffffffff;for(let b of a)x=table[(x^b)&255]^(x>>>8);return (x^0xffffffff)>>>0}
async function loadAsync(input){let a=u8(input),d=view(a),e=-1;for(let p=a.length-22;p>=Math.max(0,a.length-65557);p--)if(d.getUint32(p,true)===0x06054b50){e=p;break}if(e<0)throw Error('ZIP directory not found');let n=d.getUint16(e+10,true),p=d.getUint32(e+16,true),files=new Map;if(n===65535||p===0xffffffff)throw Error('ZIP64 not supported');for(let k=0;k<n;k++){if(p+46>a.length||d.getUint32(p,true)!==0x02014b50)throw Error('ZIP central directory invalid');let flags=d.getUint16(p+8,true),method=d.getUint16(p+10,true),check=d.getUint32(p+16,true),size=d.getUint32(p+20,true),raw=d.getUint32(p+24,true),nl=d.getUint16(p+28,true),ex=d.getUint16(p+30,true),co=d.getUint16(p+32,true),loc=d.getUint32(p+42,true),name=dec.decode(a.subarray(p+46,p+46+nl));p+=46+nl+ex+co;if(raw>128*1024*1024)throw Error('ZIP entry exceeds 128 MiB');files.set(name,{async:async kind=>{if(flags&1||![0,8].includes(method))throw Error('Unsupported encrypted/compressed ZIP entry');if(loc+30>a.length||d.getUint32(loc,true)!==0x04034b50)throw Error('Invalid ZIP local header');let start=loc+30+d.getUint16(loc+26,true)+d.getUint16(loc+28,true);if(start+size>a.length)throw Error('Truncated ZIP entry');let out=a.slice(start,start+size);if(method===8){let s=new Blob([out]).stream().pipeThrough(new DecompressionStream('deflate-raw'));out=new Uint8Array(await new Response(s).arrayBuffer())}if(out.length!==raw||crc(out)!==check)throw Error('ZIP CRC/length mismatch');return kind==='string'?dec.decode(out):out}})}return {file:n=>files.get(n)}}
// Blob-backed reader for batch use: the ZIP directory is small metadata;
// document.xml is decompressed incrementally without loading the archive.
async function loadBlob(blob){
 if(!blob||typeof blob.slice!=='function')throw Error('ZIP Blob required');
 const slice=async(a,b)=>new Uint8Array(await blob.slice(a,b).arrayBuffer());
 let tail=await slice(Math.max(0,blob.size-65557),blob.size),tv=view(tail),e=-1;
 for(let p=tail.length-22;p>=0;p--)if(tv.getUint32(p,true)===0x06054b50&&p+22+tv.getUint16(p+20,true)===tail.length){e=p;break}
 if(e<0)throw Error('ZIP directory not found');let n=tv.getUint16(e+10,true),at=tv.getUint32(e+16,true),length=tv.getUint32(e+12,true);
 if(n===65535||at===0xffffffff||at+length>blob.size)throw Error('ZIP64 or invalid ZIP directory');
 let a=await slice(at,at+length),d=view(a),p=0,files=new Map;
 for(let k=0;k<n;k++){if(p+46>a.length||d.getUint32(p,true)!==0x02014b50)throw Error('ZIP central directory invalid');
  let flags=d.getUint16(p+8,true),method=d.getUint16(p+10,true),check=d.getUint32(p+16,true),size=d.getUint32(p+20,true),raw=d.getUint32(p+24,true),nl=d.getUint16(p+28,true),ex=d.getUint16(p+30,true),co=d.getUint16(p+32,true),loc=d.getUint32(p+42,true);if(p+46+nl+ex+co>a.length)throw Error('Truncated directory');let name=dec.decode(a.subarray(p+46,p+46+nl));p+=46+nl+ex+co;
  async function* chunks(){if(flags&1||![0,8].includes(method))throw Error('Unsupported encrypted/compressed ZIP entry');let h=await slice(loc,loc+30),v=view(h);if(h.length!==30||v.getUint32(0,true)!==0x04034b50)throw Error('Invalid ZIP local header');let start=loc+30+v.getUint16(26,true)+v.getUint16(28,true);if(start+size>blob.size)throw Error('Truncated ZIP entry');let stream=blob.slice(start,start+size).stream();if(method===8)stream=stream.pipeThrough(new DecompressionStream('deflate-raw'));let reader=stream.getReader(),count=0,c=0xffffffff,done=false;
   try{while(true){let r=await reader.read();if(r.done){done=true;break}let b=u8(r.value);count+=b.length;if(count>raw)throw Error('ZIP length mismatch');for(let x of b)c=table[(c^x)&255]^(c>>>8);yield b}if(count!==raw||((c^0xffffffff)>>>0)!==check)throw Error('ZIP CRC/length mismatch')}finally{if(!done)await reader.cancel().catch(()=>{});reader.releaseLock()}
  }
  files.set(name,{chunks,async:async kind=>{if(raw>128*1024*1024)throw Error('ZIP metadata entry exceeds 128 MiB');let out=new Uint8Array(raw),off=0;for await(let b of chunks()){out.set(b,off);off+=b.length}return kind==='string'?dec.decode(out):out}})
 }
 return {file:n=>files.get(n)}
}
function write(files){let parts=[],central=[],off=0,csize=0,count=0;for(let [name,data] of Object.entries(files)){let n=enc.encode(name),a=typeof data==='string'?enc.encode(data):u8(data),check=crc(a),h=new Uint8Array(30+n.length),v=view(h);v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x800,true);v.setUint32(14,check,true);v.setUint32(18,a.length,true);v.setUint32(22,a.length,true);v.setUint16(26,n.length,true);h.set(n,30);parts.push(h,a);let c=new Uint8Array(46+n.length),d=view(c);d.setUint32(0,0x02014b50,true);d.setUint16(4,20,true);d.setUint16(6,20,true);d.setUint16(8,0x800,true);d.setUint32(16,check,true);d.setUint32(20,a.length,true);d.setUint32(24,a.length,true);d.setUint16(28,n.length,true);d.setUint32(42,off,true);c.set(n,46);central.push(c);off+=h.length+a.length;csize+=c.length;count++}let end=new Uint8Array(22),d=view(end);d.setUint32(0,0x06054b50,true);d.setUint16(8,count,true);d.setUint16(10,count,true);d.setUint32(12,csize,true);d.setUint32(16,off,true);let out=new Uint8Array(off+csize+end.length),p=0;for(let x of [...parts,...central,end]){out.set(x,p);p+=x.length}return out}
// Per-entry Blob snapshots avoid a second archive-sized contiguous array.
function writeBlob(entries){let parts=[],central=[],off=0,csize=0,count=0;for(let [name,data] of entries){let n=enc.encode(name),a=typeof data==='string'?enc.encode(data):u8(data),check=crc(a);if(n.length>65535||a.length>=0xffffffff||count>=65534||off+30+n.length+a.length>=0xffffffff)throw Error('ZIP32 size limit; select one document');let h=new Uint8Array(30+n.length),v=view(h);v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x800,true);v.setUint32(14,check,true);v.setUint32(18,a.length,true);v.setUint32(22,a.length,true);v.setUint16(26,n.length,true);h.set(n,30);parts.push(new Blob([h,a]));let c=new Uint8Array(46+n.length),d=view(c);d.setUint32(0,0x02014b50,true);d.setUint16(4,20,true);d.setUint16(6,20,true);d.setUint16(8,0x800,true);d.setUint32(16,check,true);d.setUint32(20,a.length,true);d.setUint32(24,a.length,true);d.setUint16(28,n.length,true);d.setUint32(42,off,true);c.set(n,46);central.push(c);off+=h.length+a.length;csize+=c.length;count++}let end=new Uint8Array(22),d=view(end);d.setUint32(0,0x06054b50,true);d.setUint16(8,count,true);d.setUint16(10,count,true);d.setUint32(12,csize,true);d.setUint32(16,off,true);if(off+csize+end.length>=0xffffffff)throw Error('ZIP32 size limit; select one document');return new Blob([...parts,...central,end],{type:'application/zip'})}
// Store entries with a ZIP data descriptor so neither sizes nor CRCs require
// buffering a whole worksheet. The central directory has one entry per sheet.
async function streamZip(writer,entries){
 const directory=[];let offset=0;
 async function write(a){if(offset+a.length>=0xffffffff)throw Error('ZIP32 size limit');await writer.write(a);offset+=a.length}
 for await(const [path,chunks] of entries){
  let n=enc.encode(path),start=offset,h=new Uint8Array(30+n.length),v=view(h);
  if(n.length>65535||directory.length>=65534)throw Error('ZIP32 entry limit');
  v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x808,true);v.setUint16(26,n.length,true);h.set(n,30);await write(h);
  let crc=0xffffffff,size=0;
  for await(let part of chunks){
   const a=typeof part==='string'?enc.encode(part):u8(part);
   for(const b of a)crc=table[(crc^b)&255]^(crc>>>8);
   size+=a.length;await write(a);
  }
  crc=(crc^0xffffffff)>>>0;
  const desc=new Uint8Array(16),d=view(desc);d.setUint32(0,0x08074b50,true);d.setUint32(4,crc,true);d.setUint32(8,size,true);d.setUint32(12,size,true);await write(desc);
  const c=new Uint8Array(46+n.length),q=view(c);
  q.setUint32(0,0x02014b50,true);q.setUint16(4,20,true);q.setUint16(6,20,true);q.setUint16(8,0x808,true);
  q.setUint32(16,crc,true);q.setUint32(20,size,true);q.setUint32(24,size,true);q.setUint16(28,n.length,true);q.setUint32(42,start,true);c.set(n,46);directory.push(c);
 }
 const start=offset;for(const part of directory)await write(part);
 const end=new Uint8Array(22),d=view(end);d.setUint32(0,0x06054b50,true);d.setUint16(8,directory.length,true);d.setUint16(10,directory.length,true);d.setUint32(12,offset-start,true);d.setUint32(16,start,true);await write(end);
}
g.TraceZip={streamZip,loadAsync,loadBlob,write,writeBlob,crc};if(typeof module!=='undefined')module.exports=g.TraceZip;
})(globalThis);
