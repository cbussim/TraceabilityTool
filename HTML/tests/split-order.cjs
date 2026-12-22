/* Apache-2.0. Run with node split-order.cjs */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const html=fs.readFileSync(path.join(__dirname,'../CSVtoXLSX-Split.html'),'utf8');
const api=new Function('document','window',html.split('<script>')[1].split('</script>')[0]+
 '\nreturn {indexCSV, refine, collectSpans, records};')({getElementById:()=>({})},{addEventListener(){},showDirectoryPicker(){}});
async function test(input,sizes){
 const lines=input.map(([kind,n],i)=>[kind,n,String(i),'項目,\r\n'+i]);
 const file=new Blob(['\uFEFF区分,章番号,ID,見出し\r\n',...lines.map(r=>r.slice(0,3).join(',')+',"'+r[3]+'"\r\n')]);
 const {groups,chapter}=await api.indexCSV(file,'utf-8',()=>{});
 const output=[];
 for(const g of groups){
  const span=api.collectSpans([g]),a=[];
  for await(const r of api.records(file,'utf-8',span))a.push(r.row);
  output.push(a);
  for(const level of [1,2,3]){
   const sub=await api.refine(file,'utf-8',span,chapter,level,g.label);
   const b=[];
   for(const part of sub)for await(const r of api.records(file,'utf-8',api.collectSpans([part])))b.push(r.row);
   assert.deepEqual(b,a);
  }
 }
 assert.deepEqual(output.flat(),lines);
 assert.deepEqual(output.map(a=>a.length),sizes);
}
const headings=(...ns)=>ns.map(n=>['見出し',n]);
(async()=>{
 await test([...headings('3','3.1','3.1.1','1）','2）','3.2','3.1','3.10'),['図','3.1'],['表','3.2']],[5,1,1,1,1,1]);
 await test([...headings('3.1','3.1.1'),...Array.from({length:48},()=>headings('1）','2）','3）','4）','5）')).flat()],[242]);
 await test(headings('3.1','3.1.1','3.1.2','3.1.1','3.1.2'),[5]);
 console.log('PASS CSV row order across sections, repeated labels and trailing captions');
})().catch(e=>{console.error(e);process.exitCode=1});
