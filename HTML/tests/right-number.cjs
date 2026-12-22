/* Apache-2.0. Regression for right-parenthesis items in Word and CSV. */
const assert=require('node:assert/strict'),C=require('./core.js'),Z=require('./zip.js');
const ns='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const p=(s,style='',list=false)=>'<w:p><w:pPr>'+(style?'<w:pStyle w:val="'+style+'"/>':'')+(list?'<w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr>':'')+'</w:pPr><w:r><w:t>'+s+'</w:t></w:r></w:p>';
const toc=p('3 通信...2','TOC1')+p('3.1 初期化...2','TOC2')+p('3.1.1 準備...3','TOC3');
const start=p('3 通信','Heading1')+p('3.1 初期化','Heading2')+p('3.1.1 準備','Heading3');
const titles=['電源','状態を確認する。','起動','送信','終了'];
const fixture=(source,fmt='decimal',end='）')=>Z.write({
 'word/document.xml':'<w:document xmlns:w="'+ns+'"><w:body>'+source+'</w:body></w:document>',
 'word/numbering.xml':'<w:numbering xmlns:w="'+ns+'"><w:abstractNum w:abstractNumId="1"><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="'+fmt+'"/><w:lvlText w:val="%1'+end+'"/></w:lvl></w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="1"/></w:num></w:numbering>'
});
async function test(tag,data,numbers){
 const file='right.docx',b=new Blob([data]),r=await C.collectSpecialistTerms(b,file,Z);
 const items=r.records.filter(x=>x.kind==='heading').slice(3).map(x=>[x.number,x.name]);
 console.log(tag,items.map(x=>x[0]).join(' '));
 const expected=numbers.map((n,i)=>[n,titles[i]]);
 assert.deepEqual(items,expected);
 const idx=await C.docxIndex(data,file,Z);
 assert.deepEqual(idx.filter(x=>x.type==='heading').slice(3).map(x=>[x.headingNum,x.headingName]),expected);
 let c=0;
 for await(const ev of C.streamChapters(b,file,Z)){
  if(ev.kind==='chapter')c++;
  if(ev.kind==='plan')assert.deepEqual(ev.entries.slice(3).map(x=>[x.num,x.name]),expected)
 }
 assert.equal(c,8);
}
(async()=>{
 for(const end of ['）',')']){
  const nums=titles.map((_,i)=>String(i+1)+end);
  const spelled=titles.map((s,i)=>nums[i]+['','　',' ','\t',''][i]+s);
  const body=spelled.map((s,i)=>p(s,i===2?'Heading4':'')+p('① FIFO')+p('a) DMA')).join('');
  await test('only item 3 styled',fixture(start+titles.map((t,i)=>p(t,i===2?'Heading4':'',true)).join(''),'decimal',end),nums);
  await test('typed',fixture(toc+start+body),nums);
  await test('no TOC',fixture(start+body),nums);
  await test('partial TOC',fixture(toc+p(spelled[2]+'...4','TOC4')+start+body),nums);
  await test('manual breaks',fixture(toc+start+p(spelled.join('</w:t><w:br/><w:t>'))),nums);
  await test('Word list',fixture(toc+start+titles.map(t=>p(t,'',true)).join(''),'decimal',end),nums);
  await test('wide digits',fixture(toc+start+titles.map(t=>p(t,'',true)).join(''),'decimalFullWidth',end),nums.map((_,i)=>String.fromCharCode(0xff11+i)+end));
 }
 assert.deepEqual(C.heading('１２）再起動'),{level:4,num:'１２）',name:'再起動'});
 console.log('PASS all right-parenthesis cases')
})().catch(e=>{console.error(e);process.exitCode=1})
