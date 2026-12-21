/* Apache-2.0. Regression for vocabulary extraction and CSV workflow using production handlers in a simulated DOM. */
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
 ids.lang.value='ja';ids.query.value='';ids.status.value='';ids.bodyLineCount.value=html.match(/id="bodyLineCount"[^>]*value="([^"]+)"/)[1];ids.sourceCompatFolder.webkitdirectory=true;ids.docCompatFolder.webkitdirectory=true;
 const embed=/<script type="application\/json" id="embedded">([^]*?)<\/script>/,dict=/<script id="dictionaryData" type="application\/json">([^]*?)<\/script>/;
 ids.embedded.textContent=html.match(embed)[1];ids.dictionaryData.textContent=html.match(dict)[1];
 const trans=[...html.matchAll(/<([a-zA-Z]+)[^>]*data-t="([^"]+)"/g)].map(m=>{let x=new N(m[1]);x.dataset.t=m[2];return x});
 const tabs=[...html.matchAll(/<button data-tab="([^"]+)"/g)].map(m=>{let x=new N('button');x.dataset.tab=m[1];return x});
 const original=new N('html');original.cloneNode=()=>({cloneNode(){let parts={'#embedded':new N,'#dictionaryData':new N};return {querySelector:q=>parts[q],get outerHTML(){return html.replace(embed,()=>'<script type="application/json" id="embedded">'+parts['#embedded'].textContent+'</script>').replace(dict,()=>'<script id="dictionaryData" type="application/json">'+parts['#dictionaryData'].textContent+'</script>')}}}});
 let downloads=[],downloadNames=[];let ctx={TraceCore:C,TraceZip:Z,makeXlsx:global.makeXlsx,console,Map,Set,Blob,File,TextEncoder,TextDecoder,performance,setTimeout,clearTimeout,setInterval,clearInterval,confirm:()=>true,URL:{createObjectURL:b=>{downloads.push(b);return 'blob:test'},revokeObjectURL:()=>{}},document:{documentElement:original,body:new N('body'),getElementById:k=>ids[k]||null,createElement:k=>{let n=new N(k);if(k==='a')n.click=()=>downloadNames.push(n.download);return n},createTextNode:t=>String(t),querySelectorAll:q=>q==='[data-t]'?trans:q==='[data-tab]'?tabs:[]}};
 const saveEvents=[];
 ctx.showSaveFilePicker=async options=>{saveEvents.push({type:'picker',name:options.suggestedName});let parts=[];return {name:options.suggestedName,getFile:async()=>new File(parts,options.suggestedName),createWritable:async()=>({write:async data=>{parts.push(data);saveEvents.push({type:'write',size:data.length});},close:async()=>{downloads.push(new Blob(parts,{type:'text/csv;charset=utf-8'}));saveEvents.push({type:'close'});downloadNames.push(options.suggestedName);},abort:async()=>{saveEvents.push({type:'abort'});parts=[]}})}};
 require('./output-fixture.cjs')(ctx,downloads,downloadNames);
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'app.js'),'utf8'),ctx);
 return {ids,trans,tabs,downloads,downloadNames,saveEvents,ctx};
}

const heading=(s)=>'<w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>'+s+'</w:t></w:r></w:p>';
const toc=(s,p)=>'<w:p><w:pPr><w:pStyle w:val="TOC1"/></w:pPr><w:r><w:t>'+s+'</w:t></w:r><w:r><w:tab/><w:t>'+p+'</w:t></w:r></w:p>';
const p=(s)=>'<w:p><w:r><w:t>'+s+'</w:t></w:r></w:p>';
const xml='<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+toc('1 概要','12')+toc('2 仕様','27')+toc('3 確認','42')+heading('1 概要')+p('（１）電圧監視を行う')+p('（２）FIFOを使用する')+p('担当者と予定、会議')+p('セマフォを使用')+p('割込みハンドラを登録')+p('デッドロックの説明')+heading('2 仕様')+'<w:p><w:r><w:t>GPIO</w:t><w:br/><w:t>DMA</w:t><w:br/><w:t>ネットワーク</w:t></w:r></w:p>'+heading('3 確認')+p('クロック信号')+'</w:body></w:document>';
const fixture=new File([Z.write({'word/document.xml':xml})],'scope.docx');
const report={version:'0.4.18',environment:'Node.js '+process.version+'; production handlers in simulated DOM; native Chromium unavailable',nativeBrowser:false,windowsNativePicker:false,cases:[],corpora:[]};
const pass=(name)=>{report.cases.push({name,status:'PASS'});console.log('PASS',name)};
const saved=async(a,id)=>{assert(!a.ids[id].disabled);await a.ids[id].onclick();return await a.downloads.at(-1).text()};
const create=async(a)=>{let before=a.downloads.length;await a.ids.extractSpecialist.onclick();assert.equal(a.downloads.length,before+1,a.ids.specialistStatus.textContent);return a.downloads.at(-1).text()};
function relative(content,file){let f=new File([content],file.split('/').at(-1));Object.defineProperty(f,'webkitRelativePath',{value:file});return f}
function readTree(dir,re){return fs.readdirSync(dir,{recursive:true,withFileTypes:true}).filter(f=>f.isFile()&&re.test(f.name)).map(f=>{let p=path.join(f.parentPath,f.name);return relative(fs.readFileSync(p),path.basename(dir)+'/'+path.relative(dir,p).split(path.sep).join('/'))})}
function selectTree(a,s,docs){a.ids.sourceCompatFolder.handlers.change({target:{files:s,value:'x'}});if(docs)a.ids.docCompatFolder.handlers.change({target:{files:docs,value:'x'}})}
function checkDisplay(csv){const rows=C.parseVocabularyCsv(csv);assert(csv.replace(/^\uFEFF/,'').startsWith('"設計書（表示用）","設計書",'));assert.equal(csv.replace(/^\uFEFF/,''),C.vocabularyCsv(rows).replace(/^\uFEFF/,''));return rows}
async function runCsv(a,csv){await a.ids.csvInputFile.handlers.change({target:{files:[new File([csv],'SearchTerms.csv')],value:'x'}});assert(!a.ids.csvRun.disabled);await a.ids.csvRun.onclick();const html=await saved(a,'exportHTML');return JSON.parse(html.match(/<script type="application\/json" id="embedded">([^]*?)<\/script>/)[1])}
(async()=>{
 // Reopen exactly what the UI saved. No column edits, reference CSV or generated IDs.
 {
  const b=loadApp(template),u=b.ids;
  const cell=text=>'<w:tc>'+p(text)+'</w:tc>';
  const body=heading('1 条件')+p('配管圧力補正を行う。')+p('ＰＵＭＰ－Ｋ７ を参照する。')+
   heading('2 設定')+p('Flow   Rate Limit を設定する。')+
   heading('3 定義')+p('表 3-1 入力')+'<w:tbl><w:tr>'+cell('入力')+cell('Ｍ／Ｓ＋４')+'</w:tr><w:tr>'+cell('Heat')+cell('Loss')+'</w:tr></w:tbl>'+
   heading('4 その他')+p('会議の予定を記す。');
  const doc=relative(Z.write({'word/document.xml':'<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+body+'</w:body></w:document>'}),'design/spec.docx');
  const files=[relative('// 配管圧力補正を行う','a.c'),relative('const char *code="PUMP-K7";','b.c'),relative('// flow rate limit','c.h'),relative('// M/S+4','d.cpp'),relative('// Heat Loss XPUMP-K7 PUMP-K71 M/S+40 rate limit','unrelated.c')];
  selectTree(b,files,[doc]);await u.extractSpecialist.onclick();
  const original=b.downloads.at(-1),rows=C.parseVocabularyCsv(await original.text());
  assert.equal(rows.length,5);assert(rows[0].terms.includes('配管圧力補正'));assert(!rows.some(r=>r.terms.includes('Heat Loss')));
  await u.useSavedCsv.onclick();await u.csvRun.onclick();assert.equal(u.stage.textContent,'完了');
  const hits=C.parseCsv(await b.ctx.testFS.files.get('output/Matches.csv').text()).slice(1);
  assert.deepEqual(hits.map(r=>[r[0],r[5]]).sort(),[['1','a.c'],['1','b.c'],['2','c.h'],['3','d.cpp'],['5','d.cpp']]);
  pass('unedited CSV: Japanese compound, punctuation boundaries, English phrase, isolated table cells, no-hit control');
 }
 let a=loadApp(template),i=a.ids;assert.equal(i.bodyLineCount.value,'5');i.docFiles.handlers.change({target:{files:[fixture],value:'x'}});
 const csv5=await create(a);let rows=checkDisplay(csv5),row=n=>rows.find(r=>r.number===String(n));assert.equal(rows.length,3);assert.deepEqual(rows.map(r=>r.page),['12','27','42']);
 for(const t of ['電圧監視','FIFO','セマフォ','割込みハンドラ'])assert(row(1).terms.includes(t),t);
 for(const t of ['担当者','予定','会議','デッドロック','GPIO','DMA','ネットワーク','クロック信号'])assert(!row(1).terms.includes(t),t);
 for(const t of ['GPIO','DMA','ネットワーク'])assert(row(2).terms.includes(t),t);assert(!row(2).terms.includes('クロック信号'));assert(row(3).terms.includes('クロック信号'));assert.equal(a.downloadNames.at(-1),'TraceabilityInput.csv');assert.deepEqual(a.saveEvents.map(x=>x.type),['picker','write','write','write','write','close']);pass('default 5 logical lines; numbered bullets; hard breaks; next heading boundary; technical nouns; TOC pages; A/B columns');
 assert.equal(i.useSavedCsv.hidden,false);await i.useSavedCsv.onclick();assert(i.csvStatus.textContent.includes('TraceabilityInput.csv'));
 pass('saved file handle reopens the exact CSV without a second file picker');
 i.bodyLineCount.value='2';i.bodyLineCount.onchange();assert(i.useSavedCsv.hidden);assert(!i.csvStatus.textContent);assert(!i.vocabularySave);rows=C.parseVocabularyCsv(await create(a));assert(row(1).terms.includes('FIFO'));assert(!row(1).terms.includes('セマフォ'));assert(!row(2).terms.includes('ネットワーク'));
 i.bodyLineCount.value='6';i.bodyLineCount.onchange();rows=C.parseVocabularyCsv(await create(a));assert(row(1).terms.includes('デッドロック'));
 i.bodyLineCount.value='0';i.bodyLineCount.onchange();rows=C.parseVocabularyCsv(await create(a));assert(!row(1).terms.includes('FIFO'));assert(!row(2).terms.includes('GPIO'));pass('2/6/0 lines, stale CSV invalidated after setting change');
 rows=C.parseVocabularyCsv(csv5);rows[0].terms=['A||B'];rows[1].terms=['GPIO'];rows[2].terms=[];let edited=C.vocabularyCsv(rows).replace('"scope.docx","scope.docx"','"任意表示","scope.docx"');
 let cancelledPicker=loadApp(template);cancelledPicker.ids.docFiles.handlers.change({target:{files:[fixture],value:'x'}});cancelledPicker.ctx.showSaveFilePicker=async()=>{throw Object.assign(Error('cancelled'),{name:'AbortError'})};await cancelledPicker.ids.extractSpecialist.onclick();assert.equal(cancelledPicker.downloads.length,0);assert(cancelledPicker.ids.specialistStatus.textContent.includes('中止'));
 let failedWriter=loadApp(template),aborted=false;failedWriter.ids.docFiles.handlers.change({target:{files:[fixture],value:'x'}});failedWriter.ctx.showSaveFilePicker=async()=>({name:'TraceabilityInput.csv',createWritable:async()=>({write:async()=>{throw Error('disk full')},close:async()=>{throw Error('must not close')},abort:async()=>{aborted=true}})});await failedWriter.ids.extractSpecialist.onclick();assert(aborted);assert(failedWriter.ids.specialistStatus.textContent.includes('失敗'));assert.equal(failedWriter.downloads.length,0);
 let stoppedWriter=loadApp(template),pieces=[];stoppedWriter.ids.docFiles.handlers.change({target:{files:[fixture],value:'x'}});stoppedWriter.ctx.showSaveFilePicker=async()=>({name:'TraceabilityInput.csv',createWritable:async()=>({write:async data=>{pieces.push(data);if(pieces.length===2)stoppedWriter.ids.cancel.onclick()},close:async()=>stoppedWriter.downloads.push(new Blob(pieces)),abort:async()=>{throw Error('must close partial')}})});await stoppedWriter.ids.extractSpecialist.onclick();assert(stoppedWriter.ids.specialistStatus.textContent.includes('途中まで'));assert.equal(C.parseVocabularyCsv(await stoppedWriter.downloads[0].text()).length,1);pass('save picker cancellation, disk write failure, and partial output on stop');
 let file1='deep/a/b/c/d/e/受信/same.c',file2='deep/z/別系統/same.c';a=loadApp(template);selectTree(a,[relative('// FIFO 電圧監視 A||B',file1),relative('// GPIO DMA A B',file2)]);
 let state=await runCsv(a,edited);assert.equal(state.processedSources.length,2);assert.deepEqual(state.docNames,['scope.docx']);assert.deepEqual(state.chapterMap.chapters.map(r=>r.links.length),[1,1,0]);assert.equal(state.chapterMap.chapters[0].links[0].file,file1);assert.equal(state.chapterMap.chapters[1].links[0].file,file2);pass('reviewed CSV without documents; display column ignored; literal pipe; deep folders and duplicate filenames');
 assert(!a.ids.exportCSV.disabled);await a.ids.exportCSV.onclick();assert.equal(a.downloadNames.at(-1),'scope.docx_Traceability.csv');assert.equal(C.parseCsv(await a.downloads.at(-1).text()).length,4);pass('single-document result saves directly with original extension');
 {
  const u=loadApp(template);selectTree(u,[relative('// FIFO',file1)]);
  const csv=C.vocabularyCsv(['A','B'].map(d=>({...rows[0],file:d+'/設計.docx',terms:['FIFO']})));
  await runCsv(u,csv);const files=u.ctx.testFS.files,first=new Map(files);
  assert.deepEqual([...files.keys()],['output/Matches.csv','output/設計.docx_Traceability.csv','output/設計.docx_2_Traceability.csv']);
  await runCsv(u,csv);
  assert.equal(files.size,6);for(const [p,f] of first)assert.equal(files.get(p),f);
  for(const n of ['Matches_2.csv','設計.docx_3_Traceability.csv','設計.docx_4_Traceability.csv']){
   assert(files.has('output/'+n));assert(u.ids.resultSaveStatus.textContent.includes(n));
  }
  pass('Direct output, duplicate names and existing files preserved on second run');
 }
 let custom=[...['deep/A/設計.docx','deep/B/設計.docx','deep/B/設計.doc','deep/B/設計.DOCX','../unsafe/設計.docx'].map((file,j)=>({...rows[0],file,number:String(j+1),terms:j===0?['A||B']:[]})),{...rows[1],file:'deep/A/設計.docx'}];
 a=loadApp(template);selectTree(a,[relative('// A||B GPIO',file1)]);await runCsv(a,C.vocabularyCsv(custom));
 assert.equal(a.ids.exportDoc.value,'');assert(!a.ids.exportDoc.hidden);await a.ids.exportCSV.onclick();assert.equal(a.downloadNames.at(-1),'Traceability.zip');let multi=await Z.loadAsync(await a.downloads.at(-1).arrayBuffer());
 for(let [file,zipPath] of [['deep/A/設計.docx','deep/A/設計.docx_Traceability.csv'],['deep/B/設計.docx','deep/B/設計.docx_Traceability.csv'],['deep/B/設計.doc','deep/B/設計.doc_Traceability.csv'],['deep/B/設計.DOCX','deep/B/設計.DOCX_2_Traceability.csv'],['../unsafe/設計.docx','_/unsafe/設計.docx_Traceability.csv']]){let entry=multi.file(zipPath);assert(entry,zipPath);let r=C.parseCsv(await entry.async('string'));assert.equal(r.length,custom.filter(x=>x.file===file).length+1);assert(r.slice(1).every((x,i)=>x[1]===file&&x[0]===(i?'':file)));}
 assert(!multi.file('../unsafe/設計.docx_Traceability.csv'));a.ids.exportDoc.value='deep/B/設計.doc';await a.ids.exportCSV.onclick();assert.equal(a.downloadNames.at(-1),'設計.doc_Traceability.csv');assert(C.parseCsv(await a.downloads.at(-1).text()).slice(1).every(r=>r[1]==='deep/B/設計.doc'));a.tabs.find(x=>x.dataset.tab==='reverse').onclick();assert(a.ids.exportDoc.hidden);await a.ids.exportCSV.onclick();assert.equal(a.downloadNames.at(-1),'Traceability.csv');pass('document-specific ZIP/CSV: duplicate basenames, DOC/DOCX, case collision, path traversal, unmatched rows, individual selection, unchanged reverse');
 for(const [label,sourceFolder,docFolder,srcCount,docCount,expectedErrors] of [
  ['standard mixed',path.join(root,'testdata','source'),path.join(root,'testdata','mixed'),20,20,0],
  ['Extended-v1.0',process.env.EXTENDED_DATA||path.join(root,'..','TestData','Extended-v1.0'),process.env.EXTENDED_DATA||path.join(root,'..','TestData','Extended-v1.0'),33,19,2]
 ]){
  const s=readTree(sourceFolder,/\.(c|cpp|cs|h|hpp)$/i),d=readTree(docFolder,/\.docx?$/i);assert.deepEqual([s.length,d.length],[srcCount,docCount]);a=loadApp(template);selectTree(a,s,d);
  let t=Date.now(),csv=await create(a),extractMs=Date.now()-t,records=checkDisplay(csv),status=a.ids.specialistStatus.textContent;
  let errLines=a.ids.logs.textContent.split('\n').filter(x=>x.includes('ERROR TERM '));assert.equal(errLines.length,expectedErrors);assert.equal(new Set(records.map(r=>r.file)).size,docCount);
  // Fresh app: only source files + generated CSV, without reading the designs.
  a=loadApp(template);selectTree(a,s);t=Date.now();let result=await runCsv(a,csv),matchMs=Date.now()-t;
  assert.equal(result.processedSources.length,srcCount);assert.equal(result.sourceManifest.length,srcCount);assert.equal(result.chapterMap.chapters.length,records.length);assert.deepEqual(result.csvRecords,records);assert.equal(result.chapterMap.reverse.length,srcCount);assert(result.chapterMap.reverse.every(r=>r.readable));assert.equal(result.finalStage,'done');
  assert(result.chapterMap.chapters.every((r,j)=>r.file===records[j].file&&r.tocPage===records[j].page));
  let matchRows=result.chapterMap.chapters.filter(r=>r.links.length).length,linkCount=result.chapterMap.chapters.reduce((n,r)=>n+r.links.length,0);
  await a.ids.exportCSV.onclick();assert.equal(a.downloadNames.at(-1),'Traceability.zip');let resultZip=await Z.loadAsync(await a.downloads.at(-1).arrayBuffer());for(let file of new Set(records.map(r=>r.file))){let entry=resultZip.file(file+'_Traceability.csv');assert(entry,file);let docCsv=await entry.async('string');let rowCount=records.filter(r=>r.file===file).length;assert.equal(C.parseCsv(docCsv).length,rowCount+1);assert(C.parseCsv(docCsv).slice(1).every((r,i)=>r[1]===file&&r[0]===(i?'':file)));}assert(!a.ids.exportXLSX.disabled);await a.ids.exportXLSX.onclick();const workbook=await Z.loadAsync(await a.downloads.at(-1).arrayBuffer());const sheetXml=await workbook.file('xl/worksheets/sheet1.xml').async('string');assert(/<col min="2" max="2" [^>]*hidden="1"/.test(sheetXml));assert(sheetXml.includes('設計書（表示用）'));
  report.corpora.push({name:label,sources:srcCount,designs:docCount,expectedReadErrors:expectedErrors,actualReadErrors:errLines,rows:records.length,uniqueTerms:new Set(records.flatMap(r=>r.terms)).size,rowsWithCandidates:matchRows,links:linkCount,extractMs,matchMs,status,maxRSSKiB:process.resourceUsage().maxRSS});
  pass(label+': CSV generation, clean reimport, complete source scan, HTML/CSV/XLSX export');
 }
 report.total=report.cases.length;report.failed=0;report.maxRSSKiB=process.resourceUsage().maxRSS;fs.writeFileSync(path.join(__dirname,'vocabulary-test-results.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
})().catch(e=>{console.error(e);process.exit(1)});
