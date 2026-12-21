/* Apache-2.0. Test chapter and reverse mapping through actual app handlers in a simulated DOM. No native browser required. */
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),path=require('path');
const C=require('./core.js'),Z=require('./zip.js');require('./xlsx.js');
const root=path.resolve(__dirname,'..');
const template=fs.readFileSync(path.join(root,'TraceabilityHTML.html'),'utf8');
class N{
 constructor(tag='div'){this.tagName=tag;this.children=[];this.dataset={};this.value='';this.attrs={};this.disabled=false;this.style={};this._text='';this.handlers={};this.classList={toggle:()=>{}};this.className='';this.parentElement=null;this.scrollTop=0}
 set textContent(t){this._text=String(t);this.children=[]}get textContent(){return this._text+this.children.map(x=>typeof x==='string'?x:x.textContent).join('')}
 append(...x){for(let a of x){if(a&&typeof a==='object')a.parentElement=this;this.children.push(a)}}replaceChildren(...x){this._text='';this.children=[];this.append(...x)}
 get firstChild(){return this.children[0]}setAttribute(n,v){this.attrs[n]=v}addEventListener(n,f){this.handlers[n]=f}
 click(){this.clicked=true}scrollIntoView(){}getBoundingClientRect(){return {top:0}}remove(){}
}
const markCount=x=>typeof x==='string'?0:(x.tagName==='mark'?1:0)+x.children.reduce((n,y)=>n+markCount(y),0);
function loadApp(html){
 const ids={};for(let m of html.matchAll(/<([a-zA-Z]+)[^>]*\bid="([^"]+)"/g))ids[m[2]]=new N(m[1]);ids.bar.parentElement=new N;
 ids.lang.value='ja';ids.query.value='';ids.status.value='';
 const embed=/<script type="application\/json" id="embedded">([^]*?)<\/script>/,dict=/<script id="dictionaryData" type="application\/json">([^]*?)<\/script>/;
 ids.embedded.textContent=html.match(embed)[1];ids.dictionaryData.textContent=html.match(dict)[1];
 const trans=[...html.matchAll(/<([a-zA-Z]+)[^>]*data-t="([^"]+)"/g)].map(m=>{let x=new N(m[1]);x.dataset.t=m[2];return x});
 const tabs=[...html.matchAll(/<button data-tab="([^"]+)"/g)].map(m=>{let x=new N('button');x.dataset.tab=m[1];return x});
 const original=new N('html');original.cloneNode=()=>({cloneNode(){let parts={'#embedded':new N,'#dictionaryData':new N};return {querySelector:q=>parts[q],get outerHTML(){return html.replace(embed,()=>'<script type="application/json" id="embedded">'+parts['#embedded'].textContent+'</script>').replace(dict,()=>'<script id="dictionaryData" type="application/json">'+parts['#dictionaryData'].textContent+'</script>')}}}});
 let downloads=[];let ctx={TraceCore:C,TraceZip:Z,makeXlsx:global.makeXlsx,console,Map,Set,Blob,File,TextEncoder,TextDecoder,performance,setTimeout,clearTimeout,setInterval,clearInterval,confirm:()=>true,URL:{createObjectURL:b=>{downloads.push(b);return 'blob:test'},revokeObjectURL:()=>{}},document:{documentElement:original,body:new N('body'),getElementById:k=>ids[k]||null,createElement:k=>new N(k),createTextNode:t=>String(t),querySelectorAll:q=>q==='[data-t]'?trans:q==='[data-tab]'?tabs:[]}};
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'app.js'),'utf8'),ctx);
 return {ids,trans,tabs,downloads};
}
function localFiles(dir){return fs.readdirSync(dir).filter(n=>/\.(c|h|cpp|hpp|cs|docx?)$/i.test(n)).map(n=>new File([fs.readFileSync(path.join(dir,n))],n))}
async function generate(app,s,d){let i=app.ids;i.sourceFiles.handlers.change({target:{files:localFiles(s),value:'x'}});i.docFiles.handlers.change({target:{files:localFiles(d),value:'x'}});await i.run.onclick();assert.equal(i.bar.style.width,'100%');assert(!i.exportHTML.disabled)}
function select(app,s){let i=app.ids;i.sourcePick.value=s.file;i.sourcePick.handlers.change();i.rangePick.value=s.id;i.rangePick.handlers.change()}
function edit(app,text){app.ids.keywordInput.value=text;app.ids.keywordInput.oninput()}
async function exportBlob(app,btn){assert(!app.ids[btn].disabled);app.ids[btn].onclick();return app.downloads.at(-1)}
async function saved(app){let html=await (await exportBlob(app,'exportHTML')).text();return {html,data:JSON.parse(html.match(/<script type="application\/json" id="embedded">([^]*?)<\/script>/)[1])}}
const hits=x=>x.filter(r=>r.doc).length;
const src=[
 new File(['// 受信チャネル\nvoid ReceiveChannel(){int RX_SEQUENCE=0;}'],'receive.c'),
 new File(['void ConfigureDevice(){int CFG_MAGIC=1;}'],'config.cpp'),
 new File(['// 起動診断処理\nvoid StartDiagnostic(){}'],'startup.cs'),
 new File(['int CommonSymbol=1;'],'util.c'),
 new File(['int CommonSymbol=2;'],'util.c'),
 new File(['int orphan=0;'],'orphan.h'),
 new File(['void SensorError(){}'],'sensor_error.c')
];
Object.defineProperty(src[3],'webkitRelativePath',{value:'src1/util.c'});Object.defineProperty(src[4],'webkitRelativePath',{value:'src2/util.c'});
const p=(text,style='',page='')=>'<w:p>'+(style?'<w:pPr><w:pStyle w:val="'+style+'"/></w:pPr>':'')+'<w:r><w:t>'+text+'</w:t></w:r>'+(page?'<w:r><w:tab/><w:t>'+page+'</w:t></w:r>':'')+'</w:p>';
const toc=p('目次','TOCHeading')+p('1 受信チャネル','TOC1','3')+p('1.1 設定処理','TOC2','4')+p('2 起動診断処理','TOC1','8')+p('3 同名ファイル','TOC1','11')+p('4 パス参照','TOC1','12')+p('5 センサー異常','TOC1','13')+p('6 確認事項','TOC1','14')+p('7 目次のみ','TOC1','15');
const body=p('受信チャネル','Heading1')+p('ReceiveChannel と receive.c により受信する。')+p('設定処理','Heading2')+p('CFG_MAGIC を設定する。')+p('2 起動診断処理','Heading1')+p('初期化を行う。')+p('3 同名ファイル','Heading1')+p('util.c とCommonSymbolが記載されている。')+p('4 パス参照','Heading1')+p('src1/util.c の責務。')+p('5 センサー異常','Heading1')+p('異常の仕様。')+p('6 確認事項','Heading1')+p('記載のみで特定の識別語なし。')+p('8 本文のみ','Heading1')+p('orphan.h');
const xml='<?xml version="1.0"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:sdt><w:sdtPr><w:docPartObj><w:docPartGallery w:val="Table of Contents"/></w:docPartObj></w:sdtPr><w:sdtContent>'+toc+'</w:sdtContent></w:sdt>'+body+'</w:body></w:document>';
const styles='<?xml version="1.0"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:style w:styleId="Heading1"><w:name w:val="Heading 1"/></w:style><w:style w:styleId="Heading2"><w:name w:val="Heading 2"/></w:style><w:style w:styleId="TOC1"><w:name w:val="toc 1"/></w:style><w:style w:styleId="TOC2"><w:name w:val="toc 2"/></w:style></w:styles>';
const docx=Z.write({'word/document.xml':xml,'word/styles.xml':styles});
const docs=[new File([docx],'DesignTOC.docx'),new File([fs.readFileSync(path.join(root,'testdata/doc/BD_01_ReceiveChannel.doc'))],'LegacyDesign.doc'),new File(['invalid'],'Unreadable.docx')];
const find=(rows,n)=>rows.find(c=>c.num===n);
const files=c=>c.links.map(x=>x.file);
const evidence=c=>c.links.flatMap(x=>x.evidence.map(e=>e.kind));
(async()=>{
 let app=loadApp(template),i=app.ids,checks=[];
 const pass=test=>{checks.push({test,result:'PASS'});console.log('PASS: '+test)};
 i.sourceFiles.handlers.change({target:{files:src,value:'x'}});i.docFiles.handlers.change({target:{files:docs,value:'x'}});await i.run.onclick();assert.equal(i.bar.style.width,'100%');assert(!i.exportHTML.disabled);
 let save=await saved(app),state=save.data,all=state.chapterMap.chapters,chap=all.filter(c=>c.file==='DesignTOC.docx');
 assert.deepEqual(state.keywords,[]);assert(state.sources.every(s=>s.terms.length===0));assert.equal(hits(state.matches),0);
 assert.deepEqual(chap.map(c=>c.num),['1','1.1','2','3','4','5','6','7']);assert.deepEqual(chap.map(c=>c.tocPage),['3','4','8','11','12','13','14','15']);assert(chap.every(c=>c.origin==='tocOrigin'));assert.equal(chap[0].name,'受信チャネル');assert(!chap.some(c=>c.num==='8'));pass('DOCX structured TOC copied in order, page numbers separated, body-only headings not substituted; keyword matching untouched');
 assert.deepEqual(files(find(chap,'1')),['receive.c']);assert(evidence(find(chap,'1')).includes('fileNameEvidence'));assert(evidence(find(chap,'1')).includes('functionEvidence'));assert(evidence(find(chap,'1')).includes('nameConceptEvidence'));assert.equal(find(chap,'1').bodyDoc,state.index.find(d=>d.file==='DesignTOC.docx'&&d.type==='heading'&&d.text==='受信チャネル').id);pass('unique file name, function and name/design terms; unnumbered body resolved to numbered TOC');
 assert.deepEqual(files(find(chap,'1.1')),['config.cpp']);assert(evidence(find(chap,'1.1')).includes('identifierEvidence'));assert.deepEqual(files(find(chap,'2')),['startup.cs']);assert(evidence(find(chap,'2')).includes('commentEvidence'));pass('subchapter-specific identifier and comment evidence');
 assert.deepEqual(files(find(chap,'3')),[]);assert.deepEqual(files(find(chap,'4')),['src1/util.c']);assert(evidence(find(chap,'4')).includes('filePathEvidence'));assert.deepEqual(files(find(chap,'5')),['sensor_error.c']);assert.equal(find(chap,'5').links[0].confidence,'nameOnly');assert.deepEqual(files(find(chap,'6')),[]);assert.equal(find(chap,'7').reason,'unresolvedHeading');assert.deepEqual(files(find(chap,'7')),[]);pass('ambiguous basenames and shared identifiers do not assign; exact path resolves; unknown and TOC-only chapters retained');
 assert(all.some(c=>c.file==='LegacyDesign.doc'&&c.origin==='bodyOrigin'));assert(all.some(c=>c.file==='Unreadable.docx'&&c.origin==='unreadableOrigin'));assert(state.chapterMap.reverse.length===7);let reverse=state.chapterMap.reverse.find(r=>r.file==='orphan.h');assert.equal(reverse.chapters.length,0);assert(state.chapterMap.reverse.find(r=>r.file==='src1/util.c').chapters.some(c=>c.num==='4'));pass('DOC fallback, unreadable document, every selected source including unlinked source and reverse links');
 let tabs=app.tabs;tabs.find(x=>x.dataset.tab==='chapters').onclick();assert(i.resultsTable.textContent.includes('設計書'));assert(!i.resultsTable.textContent.includes('対応不明'));assert(i.resultsTable.textContent.includes('受信チャネル'));assert(i.resultsTable.textContent.includes('receive.c'));
 const walk=(x,p)=>typeof x==='string'?[]:[...(p(x)?[x]:[]),...(x.children||[]).flatMap(y=>walk(y,p))];let b=walk(i.resultsTable,x=>x.tagName==='button'&&x.textContent.includes('ファイル名の記載')&&x.textContent.includes('receive.c'))[0];assert(b);b.handlers.click();assert.equal(i.sourceInfo.textContent,'receive.c');assert.equal(i.docInfo.textContent,'DesignTOC.docx');assert(i.matchView.textContent.includes('ファイル名の記載'));assert(markCount(i.docView)>0);pass('chapter tab links open paired source/design evidence previews');
 let csv=await (await exportBlob(app,'exportCSV')).text();assert(csv.includes('章番号')&&csv.includes('receive.c'));assert(csv.split('\r\n').some(line=>line.includes('"DesignTOC.docx","6","確認事項"')&&line.endsWith(',"","",""')));
 tabs.find(x=>x.dataset.tab==='reverse').onclick();assert(i.resultsTable.textContent.includes('orphan.h'));assert(i.resultsTable.textContent.includes('対応候補の設計章'));let reverseCSV=await (await exportBlob(app,'exportCSV')).text();assert(reverseCSV.includes('"orphan.h","","",""')&&reverseCSV.includes('対応候補の設計章'));pass('both tab tables and CSV exports include unresolved rows');
 let xlsx=await Z.loadAsync(await (await exportBlob(app,'exportXLSX')).arrayBuffer());let wb=await xlsx.file('xl/workbook.xml').async('string'),sheet2=await xlsx.file('xl/worksheets/sheet2.xml').async('string'),sheet3=await xlsx.file('xl/worksheets/sheet3.xml').async('string');assert(wb.includes('設計書→実装ファイル')&&wb.includes('実装ファイル→設計書'));assert(sheet2.includes('receive.c'));assert(sheet3.includes('orphan.h'));pass('XLSX contains original traceability sheet plus two bidirectional mapping sheets');
 let reopened=loadApp(save.html);reopened.tabs.find(x=>x.dataset.tab==='chapters').onclick();assert(reopened.ids.resultsTable.textContent.includes('受信チャネル'));let restored=(await saved(reopened)).data;assert.deepEqual(restored.chapterMap,state.chapterMap);pass('saved standalone HTML retains both correspondence lists');
 i.lang.value='en';i.lang.onchange();assert(i.resultsTable.textContent.includes('Candidate design chapters'));assert(!i.resultsTable.textContent.includes('Unresolved'));edit(app,'RX_SEQUENCE');await i.searchKeywords.onclick();let next=(await saved(app)).data;assert.deepEqual(next.keywords.map(x=>x[0]),['rx_sequence']);assert(next.sources.every(s=>s.terms.length===1));assert(next.chapterMap.chapters.some(c=>c.num==='1'));pass('English language and global user search continue working with chapter mapping');
 // Duplicate unnumbered body headings can be resolved using their distinct parent paths.
 const duplicateXml='<?xml version="1.0"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+p('1 起動','TOC1','1')+p('1.1 概要','TOC2','2')+p('2 設定','TOC1','3')+p('2.1 概要','TOC2','4')+p('起動','Heading1')+p('概要','Heading2')+p('startup.cs')+p('設定','Heading1')+p('概要','Heading2')+p('config.cpp')+'</w:body></w:document>';
 let duplicateIndex=await C.docxIndex(Z.write({'word/document.xml':duplicateXml,'word/styles.xml':styles}),'Duplicate.docx',Z);duplicateIndex.forEach((d,j)=>d.id='DD'+j);let duplicateMap=C.chapterTrace(state.sources,duplicateIndex,['Duplicate.docx'],state.sourceNames,[],new Map);
 assert.deepEqual(files(find(duplicateMap.chapters,'1.1')),['startup.cs']);assert.deepEqual(files(find(duplicateMap.chapters,'2.1')),['config.cpp']);pass('repeated unnumbered headings are resolved using the TOC/body parent hierarchy');
 // Check blank cells in both HTML tables, CSV and the corresponding real XLSX worksheet cells.
 tabs.find(x=>x.dataset.tab==='chapters').onclick();let chapterRow=i.resultsTable.children[0].children[2].children.find(tr=>tr.children[0].textContent==='DesignTOC.docx'&&tr.children[1].textContent==='6');assert(chapterRow);assert.deepEqual(chapterRow.children.slice(-3).map(td=>td.textContent),['','','']);
 tabs.find(x=>x.dataset.tab==='reverse').onclick();let sourceRow=i.resultsTable.children[0].children[2].children.find(tr=>tr.children[0].textContent==='orphan.h');assert(sourceRow);assert.deepEqual(sourceRow.children.slice(1).map(td=>td.textContent),['','','']);
 let chapterRowNum=state.chapterMap.chapters.findIndex(c=>c.file==='DesignTOC.docx'&&c.num==='6')+2,sourceRowNum=state.chapterMap.reverse.findIndex(r=>r.file==='orphan.h')+2;
 for(let col of ['F','G','H'])assert(sheet2.includes('<c r="'+col+chapterRowNum+'" s="1"/>'));for(let col of ['B','C','D'])assert(sheet3.includes('<c r="'+col+sourceRowNum+'" s="1"/>'));pass('no candidate: preserve chapter/file labels and blank all mapping, evidence, status cells in UI, CSV and XLSX');
 let report={version:'0.4.5',nativeBrowser:false,environment:'Node.js v'+process.versions.node+' production handlers in simulated DOM',cases:checks,total:checks.length,failed:0};fs.writeFileSync(path.join(__dirname,'chapter-test-results.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
})().catch(e=>{console.error(e);process.exit(1)});
