/* Apache-2.0. Run node tests/excel-continuation.cjs from HTML. */
const assert=require('node:assert/strict'),xlsx=require('./xlsx.js'),zip=require('./zip.js');
(async()=>{
 const chapters=Array.from({length:1000},(_,i)=>'設計書/受信.docx / '+i+' 受信制御');
 const reasons=chapters.map(v=>v+'：指定語の両側一致 FIFO_RECEIVE_CONTROL_CHANNEL');
 const text='x'.repeat(32766)+'😀'+'末尾'.repeat(20001);
 const list=['same.c','',chapters.join('\n'),reasons.join('\n'),'候補'];
 const single=['solo.c','',text,'single','候補'];
 const edge=['limit.c','','a'.repeat(32767),'limit','候補'];
 const parts=[];
 await xlsx.stream({async write(b){parts.push(b)}},[{
  name:'対応',widths:[32,42,56,60,16],header:['source','summary','chapters','reason','status'],count:3,
  parallel:[[2,3]],repeat:[0,4],rows:(async function*(){yield list;yield single;yield edge})()
 }],zip,()=>{});
 const z=await zip.loadBlob(new Blob(parts));
 const xml=await z.file('xl/worksheets/sheet1.xml').async('string');
 const rows=Array.from(xml.matchAll(/<row r="(\d+)">(.*?)<\/row>/gs),([,i,body])=>{
  const r={};
  for(const [,j,v] of body.matchAll(/<c r="([A-E])\d+" t="inlineStr"(?: s="\d+")?><is><t xml:space="preserve">([^<]*)<\/t>/g)){
   assert(v.length<=32767);assert(!v.includes('\uFFFD'));r[j]=v;
  }
  return r;
 });
 assert(xml.includes('autoFilter ref="A1:E'+rows.length+'"'));
 const group=name=>rows.filter(r=>r.A===name);
 const a=group('same.c');assert(a.length>1);
 for(const r of a)assert.equal(r.C.split('\n').length,r.D.split('\n').length);
 assert.equal(a.map(r=>r.C).join('\n'),list[2]);assert.equal(a.map(r=>r.D).join('\n'),list[3]);
 assert.equal(group('solo.c').map(r=>r.C).join(''),text);
 assert.equal(group('limit.c').length,1);assert.equal(group('limit.c')[0].C,edge[2]);
 console.log('PASS: 1,000 aligned links, long Unicode, exact boundary and filter range');
})().catch(e=>{console.error(e);process.exitCode=1});
