/* Apache-2.0. Run with node fourth-heading.cjs */
const C=require('./core.js'),Z=require('./zip.js'),assert=require('node:assert/strict');
const p=(s,style='',n=0)=>'<w:p><w:pPr>'+(style?'<w:pStyle w:val="'+style+'"/>':'')+(n?'<w:numPr><w:ilvl w:val="0"/><w:numId w:val="'+n+'"/></w:numPr>':'')+'</w:pPr><w:r><w:t>'+s+'</w:t></w:r></w:p>';
const num=(id,fmt,label)=>`<w:abstractNum w:abstractNumId="${id}"><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="${fmt}"/><w:lvlText w:val="${label}"/></w:lvl></w:abstractNum><w:num w:numId="${id}"><w:abstractNumId w:val="${id}"/></w:num>`;
const wrap=(s,tag)=>'<w:'+tag+' xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'+s+'</w:'+tag+'>';
const fixture=body=>Z.write({'word/document.xml':wrap('<w:body>'+body+'</w:body>','document'),'word/numbering.xml':wrap(num(1,'decimal','（%1）')+num(2,'lowerLetter','%1.')+num(3,'decimalEnclosedCircle','%1'),'numbering')});
const first=['3 通信','3.1 制御','3.1.1 受信'];
const body=first.map((s,i)=>p(s,'Heading'+(i+1))).join('')+p('（1）初期化')+p('① FIFO')+p('② DMA')+p('a. 開始')+p('b) 終了')+p('（1）を参照する。')+p('（１）FIFOを使用する 例')+p('図 3-1 構成')+p('（２）　処理','Heading4')+p('3.1.2 送信','Heading3')+p('初期化','',1)+p('状態','',2)+p('項目','',3)+p('表 3-2 状態')+p('開始','Heading4',1)+p('(3) 終了')+p('4 検査')+p('（1）リスト');
const expected=[['3','通信'],['3.1','制御'],['3.1.1','受信'],['（1）','初期化'],['（２）','処理'],['3.1.2','送信'],['（1）','初期化'],['（2）','開始'],['(3)','終了'],['4','検査']];
(async()=>{
 for(const depth of [0,3,4]){
  let toc='';
  for(const [i,[n,s]] of expected.entries()){
   const level=[1,2,3,4,4,3,4,4,4,1][i];
   if(level<=depth)toc+=p(n+' '+s+'...'+(10+i),'TOC'+level)
  }
  const data=fixture(toc+body),name='case.docx',file=new Blob([data]);
  const idx=await C.docxIndex(data,name,Z);
  assert.deepEqual(idx.filter(r=>r.type==='heading').map(r=>[r.headingNum,r.headingName]),expected);
  const result=await C.collectSpecialistTerms(file,name,Z);
  assert.deepEqual(result.records.map(r=>[r.number,r.name]),[...expected,['（1）','初期化'],['（1）','初期化']]);
  const chapters=[];
  for await(const ev of C.streamChapters(file,name,Z)){
   if(ev.kind==='plan')assert.deepEqual(ev.entries.map(r=>[r.num,r.name]),expected);
   if(ev.kind==='chapter')chapters.push(ev.rows.map(r=>r.text))
  }
  assert.equal(chapters.length,expected.length);
  assert.deepEqual(chapters[3].slice(1,5),['① FIFO','② DMA','a. 開始','b) 終了']);
  console.log('PASS TOC depth',depth,expected.length,'headings, 2 captions');
 }
})().catch(e=>{console.error(e);process.exitCode=1});
