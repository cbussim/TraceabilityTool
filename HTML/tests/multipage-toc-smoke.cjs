/* Apache-2.0. Counted TOC pages with preserved heading numbers and printed page references. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const C=require('./core.js'),Z=require('./zip.js');
const pages=Number(process.env.TOC_PAGES||5),perPage=25,count=pages*perPage;assert(Number.isSafeInteger(pages)&&pages>=1);
const p=(text,style)=>'<w:p><w:pPr><w:pStyle w:val="'+style+'"/></w:pPr><w:r><w:t>'+text+'</w:t></w:r></w:p>';
const entry=(i)=>'<w:p><w:pPr><w:pStyle w:val="TOC1"/></w:pPr><w:hyperlink w:anchor="Heading'+i+'"><w:r><w:t>'+i+' 仕様項目'+i+'</w:t></w:r><w:r><w:tab/><w:t>'+(i+5)+'</w:t></w:r></w:hyperlink></w:p>';
let toc='',body='';
for(let j=0;j<pages;j++){
 if(j)toc+='<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
 for(let n=0;n<perPage;n++){const i=j*perPage+n+1;toc+=entry(i);body+=p(i+' 仕様項目'+i,'Heading1')+p('FIFOを使用して処理する。','Normal')}
}
const xml='<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+p('目次','TOCHeading')+'<w:sdt><w:sdtPr><w:docPartObj><w:docPartGallery w:val="Table of Contents"/></w:docPartObj></w:sdtPr><w:sdtContent>'+toc+'</w:sdtContent></w:sdt>'+body+'</w:body></w:document>';
(async()=>{
 const doc=new File([Z.write({'word/document.xml':xml})],'MultiPageTOC.docx');
 const result=await C.collectSpecialistTerms(doc,doc.name,Z,()=>{},5);
 assert.equal(result.records.length,count);
 const csv=C.vocabularyCsv(result.records),parsed=C.parseVocabularyCsv(csv);
 for(let i=1;i<=count;i++){const row=parsed[i-1];assert.equal(row.kind,'heading');assert.equal(row.number,String(i));assert.equal(row.name,'仕様項目'+i);assert.equal(row.page,String(i+5));assert(row.terms.includes('FIFO'))}
 // Every page transition (last/first entry) must retain both sequence and reference.
 const boundaries=Array.from({length:pages-1},(_,j)=>{const a=parsed[(j+1)*perPage-1],b=parsed[(j+1)*perPage];return {beforeHeading:a.number,beforeReference:a.page,afterHeading:b.number,afterReference:b.page}});
 const report={version:'0.4.12',synthetic:true,format:'DOCX TOC content control with '+(pages-1)+' explicit page breaks',tocPages:pages,expectedEntries:count,actualEntries:parsed.length,correctHeadingNumbers:count,correctPrintedPageReferences:count,bodyTechnicalNounRows:count,boundaries,maxRSSMiB:+(process.resourceUsage().maxRSS/1024).toFixed(2),failed:0,limitations:'Physical Word pagination is not computed; native Word and legacy DOC multi-page TOC are not verified.'};
 fs.writeFileSync(path.join(__dirname,pages===5?'multipage-toc-results.json':'multipage-toc-'+pages+'p-results.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
})().catch(e=>{console.error(e);process.exit(1)});
