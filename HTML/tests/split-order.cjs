/* Apache-2.0. Run with node split-order.cjs */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const html=fs.readFileSync(path.join(__dirname,'../CSVtoXLSX-Split.html'),'utf8');
const api=new Function('document','window',html.split('<script>')[1].split('</script>')[0]+
 '\nreturn {indexCSV,readCSV,fitEnd};')({getElementById:()=>({})},{addEventListener(){},showDirectoryPicker(){}});
(async()=>{
 const rows=Array.from({length:460},(_,i)=>[i%10===9?'表':'見出し',i%10?'1）':'3.'+(1+Math.floor(i/10)),String(i),'項目,\r\n'+i]);
 const file=new Blob(['\uFEFF区分,章番号,ID,見出し\r\n',...rows.map(r=>r.slice(0,3).join(',')+',"'+r[3]+'"\r\n')]);
 const {offsets}=await api.indexCSV(file,'utf-8',()=>{});
 assert.equal(offsets.length,461);
 for(const [capacity,expected] of [[1000,[460]],[106,[106,106,106,106,36]],[230,[230,230]]]){
  let sizes=[],out=[];
  for(let i=0;i<rows.length;){
   const j=await api.fitEnd(i,rows.length,async(a,b)=>({fits:b-a<=capacity,read:Math.min(capacity+1,b-a)}));
   assert(j>i&&j<=rows.length);
   sizes.push(j-i);
   for await(const rec of api.readCSV(file.slice(offsets[i],offsets[j]),'utf-8',()=>{},true))out.push(rec.row);
   i=j;
  }
  assert.deepEqual(out,rows);assert.deepEqual(sizes,expected);
 }
 assert.equal(await api.fitEnd(7,9,async()=>({fits:false,read:1})),7);
 console.log('PASS size-only splitting, repeated numbers, quoted newlines, figures and tables');
})().catch(e=>{console.error(e);process.exitCode=1});
