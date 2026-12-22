/* Apache-2.0. Regression for Word outlines and references to other books. */
const assert=require('node:assert/strict'),C=require('./core.js'),Z=require('./zip.js');
const start='<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>';
const p=(text,pr='')=>'<w:p><w:pPr>'+pr+'</w:pPr><w:r><w:t>'+text+'</w:t></w:r></w:p>';
const style=id=>'<w:pStyle w:val="'+id+'"/>';
const outline=n=>'<w:outlineLvl w:val="'+n+'"/>';
const num=n=>'<w:numPr><w:ilvl w:val="'+n+'"/><w:numId w:val="7"/></w:numPr>';
const levels=[0,1,2].map(i=>'<w:lvl w:ilvl="'+i+'"><w:start w:val="'+(i?1:4)+'"/><w:numFmt w:val="decimal"/><w:lvlText w:val="'+['%1','%1.%2','%1.%2.%3'][i]+'"/><w:pPr>'+outline(i)+'</w:pPr></w:lvl>').join('');
const fixture=body=>Z.write({
 'word/document.xml':start+body+'</w:body></w:document>',
 'word/styles.xml':'<w:styles><w:style w:styleId="基準"><w:pPr>'+outline(1)+'</w:pPr></w:style><w:style w:styleId="独自"><w:basedOn w:val="基準"/></w:style></w:styles>',
 'word/numbering.xml':'<w:numbering><w:abstractNum w:abstractNumId="1">'+levels+'</w:abstractNum><w:num w:numId="7"><w:abstractNumId w:val="1"/></w:num></w:numbering>'
});
const ref=p('3.2 別冊の受信仕様　参照')+p('３．２ 別冊を参照のこと。');
const body=p('機能',num(0))+p('制御',num(1))+ref+p('MsgReceive')+p('表4-1 入力')+p('詳細',num(2))+p('（1）電源')+p('1）投入')+p('2）確認');
const expected=[['4','機能'],['4.1','制御'],['4.1.1','詳細'],['（1）','電源'],['1）','投入'],['2）','確認']];
async function check(key,xml,exp){
 const doc=fixture(xml),name=key+'.docx',file=new Blob([doc]);
 const idx=await C.docxIndex(doc,name,Z);
 const streamed=[];
 await C.collectSpecialistTerms(file,name,Z,()=>{},5,r=>streamed.push(r));
 const csv=C.parseVocabularyCsv(C.vocabularyCsv(streamed));
 const heads=csv.filter(r=>r.kind==='heading');
 console.log(key,heads.map(r=>r.number+' '+r.name).join(' | '));
 assert.deepEqual(heads.map(r=>[r.number,r.name]),exp);
 assert.deepEqual(idx.filter(r=>r.type==='heading').map(r=>[r.headingNum,r.headingName]),exp);
 for(const r of idx.filter(r=>r.text.includes('別冊')))assert.equal(r.type,'body');
 return csv;
}
(async()=>{
 for(const [key,toc] of [['outline',''],['partial',p('4 機能...12',style('TOC1'))],['stale',p('3.2 別の目次...9',style('TOC2'))]]){
  const csv=await check(key,toc+body,expected);
  assert(csv[1].terms.includes('MsgReceive'));
  assert.deepEqual([csv.at(-1).number,csv.at(-1).name,csv.at(-1).refNumber],['4.1','制御','表4-1']);
  assert.equal(csv[0].page,key==='partial'?'12':'');
 }
 await check('mixed',p('1 概要',outline(0))+ref+p('1.1 古い名称')+p('1.1 パス参照',style('独自'))+p('1.2 手入力')+p('2 標準 参照',style('Heading1')),[['1','概要'],['1.1','パス参照'],['1.2','手入力'],['2','標準 参照']]);
 await check('manual',p('2.1 開始')+ref+p('2.2 メモリ参照'),[['2.1','開始'],['2.2','メモリ参照']]);
})().catch(e=>{console.error(e);process.exitCode=1});
