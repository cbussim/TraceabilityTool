/* Apache-2.0. Large-input end-to-end stress test. Run with node --expose-gc. */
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
 let downloads=[];let ctx={TraceCore:C,TraceZip:Z,makeXlsx:global.makeXlsx,console,Map,Set,Blob,File,TextEncoder,TextDecoder,performance,setTimeout,clearTimeout,setInterval,clearInterval,confirm:()=>true,URL:{createObjectURL:b=>{downloads.push(b);return 'blob:test'},revokeObjectURL:()=>{}},document:{documentElement:original,body:new N('body'),getElementById:k=>ids[k]||null,createElement:k=>new N(k),createTextNode:t=>String(t),querySelectorAll:q=>q==='[data-t]'?trans:q==='[data-tab]'?tabs:[]}};
 const saveEvents=[];
 ctx.showSaveFilePicker=async options=>{saveEvents.push({type:'picker',name:options.suggestedName});let parts=[];return {name:options.suggestedName,createWritable:async()=>({write:async data=>{parts.push(data);saveEvents.push({type:'write',size:data.length});},close:async()=>{downloads.push(new Blob(parts,{type:'text/csv;charset=utf-8'}));saveEvents.push({type:'close'});},abort:async()=>{saveEvents.push({type:'abort'});parts=[]}})}};
 require('./output-fixture.cjs')(ctx,downloads);
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'app.js'),'utf8'),ctx);
 return {ids,trans,tabs,downloads,saveEvents,ctx};
}

const saved=async(a,id)=>{assert(!a.ids[id].disabled);await a.ids[id].onclick();return await a.downloads.at(-1).text()};
const create=async(a)=>{let before=a.downloads.length;await a.ids.extractSpecialist.onclick();assert.equal(a.downloads.length,before+1,a.ids.specialistStatus.textContent);return a.downloads.at(-1).text()};
function relative(content,file){let f=new File([content],file.split('/').at(-1));Object.defineProperty(f,'webkitRelativePath',{value:file});return f}
function readTree(dir,re){return fs.readdirSync(dir,{recursive:true,withFileTypes:true}).filter(f=>f.isFile()&&re.test(f.name)).map(f=>{let p=path.join(f.parentPath,f.name);return relative(fs.readFileSync(p),path.basename(dir)+'/'+path.relative(dir,p).split(path.sep).join('/'))})}
function selectTree(a,s,docs){a.ids.sourceCompatFolder.handlers.change({target:{files:s,value:'x'}});if(docs)a.ids.docCompatFolder.handlers.change({target:{files:docs,value:'x'}})}
function checkDisplay(csv){const rows=C.parseVocabularyCsv(csv);assert(csv.replace(/^\uFEFF/,'').startsWith('"設計書（表示用）","設計書",'));assert.equal(csv.replace(/^\uFEFF/,''),C.vocabularyCsv(rows).replace(/^\uFEFF/,''));return rows}
async function runCsv(a,csv){await a.ids.csvInputFile.handlers.change({target:{files:[new File([csv],'SearchTerms.csv')],value:'x'}});assert(!a.ids.csvRun.disabled);await a.ids.csvRun.onclick();const html=await saved(a,'exportHTML');return JSON.parse(html.match(/<script type="application\/json" id="embedded">([^]*?)<\/script>/)[1])}

const MiB=1024*1024;
const para=(txt,style='Normal')=>'<w:p><w:pPr><w:pStyle w:val="'+style+'"/></w:pPr><w:r><w:t>'+txt+'</w:t></w:r></w:p>';
const marker=n=>'TRACE_'+String(n).padStart(5,'0');
const samples=[];
function phase(name){global.gc();let m=process.memoryUsage();console.error(name);samples.push({name,heapUsedMiB:+(m.heapUsed/MiB).toFixed(2),rssMiB:+(m.rss/MiB).toFixed(2),maxRSSMiB:+(process.resourceUsage().maxRSS/1024).toFixed(2)});}
// Each 50-entry chapter spans two TOC pages. Section titles repeat.
function hierarchy(n){
 const pos=(n-1)%50,chapter=String(Math.floor((n-1)/50)+1);
 if(!pos)return [chapter,'通信制御'];
 if(pos===3)return [chapter+'.1.1.1','割込み処理'];
 const offset=pos-(pos>3?2:1),section=Math.floor(offset/4)+1,item=offset%4;
 return [chapter+'.'+section+(item?'.'+item:''),['設定','受信','送信','異常処理'][item]];
}
function makeDoc(file,pages,start){
 let toc='',body='',count=pages*25;
 // Data after the fifth line must not contaminate extraction, even for large sections.
 const filler='通常の記載。'.repeat(2400);
 for(let j=0;j<pages;j++){
  if(j)toc+='<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
  for(let k=0;k<25;k++){let i=j*25+k+1,n=start+i;
   const [number,title]=hierarchy(n),level=number.split('.').length,text=number+' '+title;
   toc+='<w:p><w:pPr><w:pStyle w:val="TOC'+level+'"/></w:pPr><w:r><w:t>'+text+'</w:t></w:r><w:r><w:tab/><w:t>'+(i+pages)+'</w:t></w:r></w:p>';
   body+=para(text,'Heading'+level)+para('（１）FIFOを使用する '+marker(n))+para('電圧監視')+para('セマフォ')+para('GPIO')+para('DMA')+para('デッドロック '+filler);
  }
 }
 let xml='<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+para('目次','TOCHeading')+'<w:sdt><w:sdtPr><w:docPartObj><w:docPartGallery w:val="Table of Contents"/></w:docPartObj></w:sdtPr><w:sdtContent>'+toc+'</w:sdtContent></w:sdt>'+body+'</w:body></w:document>';
 return relative(Z.write({'word/document.xml':xml}),file);
}
(async()=>{
 assert(typeof global.gc==='function');phase('runtime initialized');
 const docs=[makeDoc('Design/10pages/同名.docx',10,0),makeDoc('Design/10pages-second/同名.docx',10,250)];
 const sourceCount=65,totalRows=500,sourceNames=[],sources=[];
 const padding=new Blob(['static int padding_value;\n'.repeat(Math.ceil(MiB/26))]);
 const largePadding=new Blob(Array(8).fill(padding));
 for(let j=0;j<sourceCount;j++){
  let file='Source/module'+String(j).padStart(3,'0')+'/a/b/c/d/e/f/同名.c',ids=[];
  for(let n=j+1;n<=totalRows;n+=sourceCount)ids.push(marker(n));
  let f=new File(['// 機能概要：通信処理を行う\n',j===0?largePadding:padding,'\n'+ids.map(x=>'// '+x).join('\n')],file.split('/').at(-1));
  Object.defineProperty(f,'webkitRelativePath',{value:file});sources.push(f);sourceNames.push(file);
 }
 let bytes={sourceTotal:sources.reduce((n,f)=>n+f.size,0),designTotal:docs.reduce((n,f)=>n+f.size,0),largestSource:Math.max(...sources.map(f=>f.size)),largestDesign:Math.max(...docs.map(f=>f.size))};
 let a=loadApp(template);selectTree(a,sources,docs);phase('selected all inputs');let t=performance.now();
 let csv=await create(a),extractMs=performance.now()-t,records=checkDisplay(csv);const generated=a.downloads.at(-1);assert.equal(records.length,totalRows);assert(!a.ids.logs.textContent.includes('ERROR TERM'));
 for(let [j,r] of records.entries()){
  let n=j%250+1,pg=10,idx=docs.findIndex(d=>d.webkitRelativePath===r.file)*250+n;
  assert.deepEqual([r.number,r.name],hierarchy(idx));assert.equal(r.page,String(n+pg));
  for(let term of ['FIFO','電圧監視','セマフォ','GPIO','DMA'])assert(r.terms.includes(term),term+' '+j);
  assert(!r.terms.includes('デッドロック'));
  // Check the identifier in the generated file without changing any terms.
  assert(r.terms.includes(marker(idx)));
 }
 if(process.env.SAVE_FIXTURE){
  const dest=process.env.SAVE_FIXTURE;fs.mkdirSync(dest,{recursive:true});
  for(const f of [...docs,...sources]){
   const p=path.join(dest,f.webkitRelativePath);fs.mkdirSync(path.dirname(p),{recursive:true});
   fs.writeFileSync(p,new Uint8Array(await f.arrayBuffer()),{flag:'wx'});
  }
  fs.writeFileSync(path.join(dest,'TraceabilityInput.csv'),new Uint8Array(await generated.arrayBuffer()),{flag:'wx'});
 }
 phase('after CSV extraction');a=null;global.gc();a=loadApp(template);selectTree(a,sources);t=performance.now();
 console.error('matching 500 chapters against 65 source files');let result=await runCsv(a,generated),matchMs=performance.now()-t;assert.equal(result.finalStage,'done');assert.equal(result.processedSources.length,sourceCount);assert.equal(result.chapterMap.chapters.length,totalRows);
 assert.equal(result.index.length,0);assert.deepEqual(result.sourceText,{});
 for(let [j,r] of result.chapterMap.chapters.entries()){assert.equal(r.links.length,1,'row '+j);assert.equal(r.links[0].file,sourceNames[(docs.findIndex(d=>d.webkitRelativePath===records[j].file)*250+j%250)%sourceCount]);assert.equal(r.tocPage,records[j].page);assert.equal(r.num,records[j].number)}
 phase('after matching and HTML export');a.downloads.length=0;
 t=performance.now();await a.ids.exportCSV.onclick();const zipMs=performance.now()-t,archive=a.downloads.at(-1);assert.equal(archive.type,'application/zip');let z=await Z.loadBlob(archive);
 let n=0;for(let [j,f] of docs.entries()){let entry=z.file(f.webkitRelativePath+'_Traceability.csv');assert(entry);let rows=C.parseCsv(await entry.async('string'));assert.equal(rows.length,250+1);assert(rows.slice(1).every((r,i)=>r[1]===f.webkitRelativePath&&r[0]===(i?'':r[1])));for(const [i,row] of rows.slice(1).entries()){
   const ix=j*250+i;assert.deepEqual(row.slice(3,5),hierarchy(ix+1));assert.equal(row[7],String(i+11));assert.equal(row[9],sourceNames[ix%65]);
  }
  n+=rows.length-1}assert.equal(n,totalRows);
 await a.ids.exportXLSX.onclick();
 const book=await Z.loadBlob(a.downloads.at(-1)),sheet=await book.file('xl/worksheets/sheet1.xml').async('string');
 assert(sheet.includes('hidden="1"'));
 for(let i=0;i<totalRows;i++){
  const num=records[i].number,depth=num.split('.').length;
  assert(sheet.includes('<c r="D'+(i+2)+'" t="inlineStr" s="'+(depth===1?3:1)+'"><is><t xml:space="preserve">'+num+'</t>'));
  assert(sheet.includes('<c r="E'+(i+2)+'" t="inlineStr" s="'+(depth+2)+'">'));
 }
 if(process.env.SAVE_FIXTURE)fs.writeFileSync(path.join(process.env.SAVE_FIXTURE,'Example.xlsx'),new Uint8Array(await a.downloads.at(-1).arrayBuffer()),{flag:'wx'});

 phase('after ZIP export and validation');
 let out={version:'0.4.18',synthetic:true,nativeBrowser:false,environment:'Node.js production handlers in simulated DOM; fixture blobs retained by test harness',tocPages:[10,10],sourceFiles:sourceCount,documents:docs.length,rows:totalRows,correctMatches:totalRows,hierarchyLevels:4,verifiedChapterStringsInCsvAndXlsx:totalRows,bytes,elapsedMs:{extract:Math.round(extractMs),matchAndHTML:Math.round(matchMs),zip:Math.round(zipMs)},zipBytes:archive.size,memory:samples,failed:0,limitations:'Synthetic DOCX uses explicit page breaks, not physical Word page layout. Unedited generated CSV contains one unique identifier per chapter among repeated technical terms; worst-case many-to-many matching not represented.'};
 fs.writeFileSync(path.join(__dirname,'large-input-test-results.json'),JSON.stringify(out,null,2)+'\n');console.log(JSON.stringify(out,null,2));
})().catch(e=>{console.error(e);process.exit(1)});
