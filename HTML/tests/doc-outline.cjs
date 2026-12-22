// Apache-2.0. Minimal binary Word records for extraction tests, not a Word template.
const A=require('node:assert/strict'),C=require('./core.js');
const put=(b,p,x)=>b.writeUInt32LE(x,p),short=(b,p,x)=>b.writeUInt16LE(x,p);
function fixture(mode='outline'){
 const h=Buffer.alloc(512),fat=Buffer.alloc(512,255),dir=Buffer.alloc(512),w=Buffer.alloc(4096),t=Buffer.alloc(4096),end=0xfffffffe;
 h.write('d0cf11e0a1b11ae1','hex');[62,3,65534,9,6].forEach((x,i)=>short(h,24+2*i,x));
 for(let [p,x] of [[44,1],[48,1],[56,4096],[60,end],[68,end]])put(h,p,x);h.fill(255,80);
 for(let i=0;i<18;i++)put(fat,4*i,i===0?end-1:[1,9,17].includes(i)?end:i+1);
 for(let [i,name] of ['Root Entry','WordDocument','1Table'].entries()){
  let p=128*i;dir.write(name,p,'utf16le');short(dir,p+64,2*name.length+2);dir[p+66]=i?2:5;dir[p+67]=1;
  dir.fill(255,p+68,p+80);if(i===0)put(dir,p+76,1);if(i===1)put(dir,p+68,2);
  put(dir,p+116,[end,2,10][i]);put(dir,p+120,i?4096:0)
 }
 for(let [p,x] of [[0,0xa5ec],[2,193],[10,0x204],[32,14],[62,22],[152,93]])short(w,p,x);
 function pair(i,p,l){put(w,154+8*i,p);put(w,158+8*i,l)}
 const list=i=>[11,70,1,0,10,38,i],out=i=>[64,38,i];
 const paras=[['機能',1,...list(0)],['制御',11,...list(1)],['3.2 別冊の受信仕様　参照',0],['MsgReceive',0],['詳細',0,...out(2),...list(2)],['抑止',1,...out(9)],['制御',11,...list(1)],['送信',1,...list(0)],['設定',11,...list(1)],['処理概要',0,...out(2)]];
 if(mode==='toc')paras.unshift(['目次',0],['4 機能\t7',0]);
 let cp=0,offset=1024,pg=w.subarray(3584),n=paras.length,k=510;
 pg[511]=n;
 for(let [i,[text,id,...props]] of paras.entries()){
  put(pg,i*4,offset);offset+=w.write(text+'\r',offset,'utf16le');cp+=text.length+1;
  let data=Buffer.from([id,0,...props]),odd=data.length%2;
  k-=data.length+2-odd;pg[4*(n+1)+13*i]=k/2;
  pg[k+1-odd]=(data.length+odd)/2;data.copy(pg,k+2-odd)
 }
 put(pg,n*4,offset);put(w,76,cp);put(w,24,1024);put(w,28,offset);
 pair(33,0,21);t[0]=2;put(t,1,16);put(t,9,cp);put(t,15,1024);
 pair(13,48,12);put(t,48,1024);put(t,52,offset);put(t,56,mode==='broken'?999:7);
 let p=100;short(t,p,18);short(t,p+2,12);short(t,p+4,10);p+=20;
 for(let i=0;i<12;i++){
  const nm=['Normal','見出し 1'][i]||'独自'+i,sz=16+2*nm.length;
  short(t,p,sz+8);p+=2;short(t,p,i<2?i:4094);short(t,p+2,1+16*(i===11?10:4095));short(t,p+4,1);
  short(t,p+10,nm.length);t.write(nm,p+12,'utf16le');let q=p+14+nm.length*2;
  short(t,q,i===10?5:2);short(t,q+2,i);if(i===10)t.set(out(1),q+4);p+=sz+8
 }
 pair(1,100,p-100);pair(73,1000,30);short(t,1000,1);put(t,1002,42);t.fill(255,1010,1028);
 p=1030;
 for(let i=0;i<9;i++){
  put(t,p,i?1:4);const text=Array.from({length:i+1},(_,j)=>String.fromCharCode(j)).join('.');
  short(t,p+28,text.length);p+=30+t.write(text,p+30,'utf16le')
 }
 pair(74,2000,24);put(t,2000,1);put(t,2004,42);
 if(mode==='split'){
  // First two characters of the heading in a separate physical piece.
  pair(33,0,33);put(t,1,28);put(t,9,2);put(t,13,cp);put(t,19,3000);put(t,27,1028);w.copy(w,3000,1024,1028)
 }
 return Buffer.concat([h,fat,dir,w,t])
}
module.exports=fixture;
if(require.main===module)(async()=>{
 const expected=[['4','機能'],['4.1','制御'],['4.1.1','詳細'],['4.2','制御'],['5','送信'],['5.1','設定'],['','処理概要']];
 for(const mode of ['outline','toc','split','broken']){
  let bytes=fixture(mode),name=mode+'.doc',idx=C.docIndex(bytes,name);
  const {records}=await C.collectSpecialistTerms(new Blob([bytes]),name,null,()=>{},5);
  const result=records.filter(x=>x.kind==='heading').map(x=>[x.number,x.name]);
  console.log(mode,JSON.stringify(result));
  A.deepEqual(result,mode==='broken'?[]:expected);
  if(mode!=='broken')A.deepEqual(idx.filter(x=>x.type==='heading').map(x=>[x.headingNum,x.headingName]),expected);
  if(mode==='toc')A.equal(String(records[0].page),'7')
 }
})().catch(e=>{console.error(e);process.exitCode=1});
