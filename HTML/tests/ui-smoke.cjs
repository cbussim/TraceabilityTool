const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');require('./zip.js');require('./core.js');require('./xlsx.js');
const root=path.resolve(__dirname,'..'),report=fs.readFileSync(path.join(root,'TraceabilityReport_Mixed.html'),'utf8');
class N{
 constructor(tag='div'){this.tagName=tag;this.children=[];this.dataset={};this.value='';this.attrs={};this.disabled=false;this.style={};this._text='';this.handlers={};this.classList={toggle:()=>{}};this.className='';this.parentElement=null;this.scrollTop=0}
 set textContent(t){this._text=String(t);this.children=[]}get textContent(){return this._text+this.children.map(x=>typeof x==='string'?x:x.textContent).join('')}
 append(...x){for(let a of x){if(a&&typeof a==='object')a.parentElement=this;this.children.push(a)}}
 replaceChildren(...x){this._text='';this.children=[];this.append(...x)}
 get firstChild(){return this.children[0]}setAttribute(n,v){this.attrs[n]=v}
 addEventListener(n,f){this.handlers[n]=f}
 click(){this.clicked=true}cloneNode(){return new N('html')}scrollIntoView(){}getBoundingClientRect(){return {top:0}}remove(){}
}
const template=fs.readFileSync(path.join(root,'TraceabilityHTML.html'),'utf8');assert(/id="sourceCompatFolder" webkitdirectory/.test(template));assert(/id="docCompatFolder" webkitdirectory/.test(template));assert(/<label for="query" data-t="filter" class="filter-label"><\/label><input type="search" id="query">/.test(template));
const ids={};for(let m of template.matchAll(/<([a-zA-Z]+)[^>]*\bid="([^"]+)"/g))ids[m[2]]=new N(m[1]);ids.bar.parentElement=new N;
ids.lang.value='ja';ids.query.value='';ids.status.value='';ids.embedded.textContent=report.match(/<script type="application\/json" id="embedded">([^]*?)<\/script>/)[1];ids.dictionaryData.textContent=report.match(/<script id="dictionaryData" type="application\/json">([^]*?)<\/script>/)[1];const trans=[...template.matchAll(/<([a-zA-Z]+)[^>]*data-t="([^"]+)"/g)].map(m=>{let x=new N(m[1]);x.dataset.t=m[2];return x});const tabs=[...report.matchAll(/<button data-tab="([^"]+)"/g)].map(m=>{let x=new N('button');x.dataset.tab=m[1];return x});global.document={documentElement:new N('html'),body:new N('body'),getElementById:k=>ids[k]||null,createElement:k=>new N(k),createTextNode:t=>String(t),querySelectorAll:q=>q==='[data-t]'?trans:q==='[data-tab]'?tabs:[]};global.confirm=()=>true;
vm.runInThisContext(fs.readFileSync(path.join(__dirname,'app.js'),'utf8'));
const all=(x,p)=>typeof x==='string'?[]:[...(p(x)?[x]:[]),...(x.children||[]).flatMap(y=>all(y,p))];
const marks=x=>all(x,y=>y.tagName==='mark').map(y=>y.textContent);
const rows=()=>ids.resultsTable.children[0].children[2].children;
const data=JSON.parse(ids.embedded.textContent),sm=new Map(data.sources.map(s=>[s.id,s])),dm=new Map(data.index.map(d=>[d.id,d]));
let totalTerms=0,notLocated=0;
for(let r of data.matches.filter(x=>x.doc)){let s=sm.get(r.source),d=dm.get(r.doc);let keys=s.terms.filter(([k])=>TraceCore.contains(TraceCore.norm(d.text),k)).map(([k])=>k);assert.equal(keys.join('、'),r.term);for(let k of keys){totalTerms++;let m=TraceCore.findTermRange(d.text,k);if(!m)notLocated++;else assert.equal(TraceCore.norm(d.text.slice(...m)),k)}}
assert.equal(notLocated,0);console.log('PASS: all '+totalTerms+' matched keyword instances have original text positions across 11,309 candidates');
assert(trans.some(x=>x.tagName==='label'&&x.dataset.t==='filter'&&x.textContent==='結果を絞り込む'));assert(ids.stats.textContent.includes('11,309'));assert.equal(rows().length,75);assert.equal(rows()[0].attrs['aria-current'],'true');assert.equal(rows().filter(r=>r.className==='current-trace').length,1);
for(let id of ['sourceFiles','docFiles']){ids[id+'Button'].onclick();assert(ids[id].clicked)}
assert(trans.some(x=>x.dataset.t==='selectFiles'&&x.textContent==='ファイルを選択'));assert(trans.some(x=>x.dataset.t==='selectFolder'&&x.textContent==='フォルダーを選択'));
assert.equal(ids.sourcePick.children.length,21);assert.equal(ids.docPick.children.length,21);
assert(ids.keywordView.textContent.includes('指定された検索語（全範囲共通）'));assert(ids.keywordView.textContent.includes('receive channel'));
assert(ids.matchView.textContent.includes('一致した検索語'));assert(marks(ids.matchView).length>=2);
ids.lang.value='en';ids.lang.onchange();assert(ids.stats.textContent.includes('Matching candidates'));assert(ids.resultsTable.textContent.includes('Manual review'));assert(ids.keywordView.textContent.includes('Specified keywords (all files)'));assert(trans.some(x=>x.dataset.t==='selectFiles'&&x.textContent==='Select files'));assert(trans.some(x=>x.dataset.t==='selectFolder'&&x.textContent==='Select folder'));assert(ids.sourceSelected.textContent.includes('No files selected'));
ids.query.value='rx1200';ids.query.oninput();assert(trans.some(x=>x.tagName==='label'&&x.dataset.t==='filter'&&x.textContent==='Filter results'));assert(ids.filtered.textContent.includes('/ 11,311'));assert(ids.resultsTable.textContent.toLowerCase().includes('rx1200'));
ids.query.value='';ids.query.oninput();ids.status.value='untitled';ids.status.onchange();assert(ids.filtered.textContent.startsWith('666 /'));
ids.status.value='';ids.status.onchange();let first=rows()[0];first.children[2].children[0].handlers.click();assert(ids.sourceInfo.textContent.includes('01_ReceiveChannel'));assert(ids.docInfo.textContent.includes('BD_01_ReceiveChannel'));assert(ids.docView.children.some(x=>x.className.includes('focus')&&marks(x).length));
assert(all(ids.keywordView,x=>x.className.includes('term-chip hit')).length===2);assert(marks(ids.matchView).includes('受信'));assert(marks(ids.matchView).includes('チャネル'));assert(marks(first.children[3]).includes('受信'));
let r=data.matches.find(r=>r.doc&&r.term==='rx1200'&&/ＲＸ１２００/.test(dm.get(r.doc).text));assert(r);let prevPage=Math.floor(data.matches.indexOf(r)/75);for(let i=0;i<prevPage;i++)ids.next.onclick();let rxrow=rows()[data.matches.indexOf(r)%75];rxrow.children[2].children[0].handlers.click();assert(ids.matchView.textContent.includes('rx1200'));assert(marks(ids.matchView).includes('ＲＸ１２００'));
let other=data.matches.find(r=>r.doc&&r.file!==data.matches[0].file&&r.design!==data.matches[0].design);assert(other);let n=Math.floor(data.matches.indexOf(other)/75);while(prevPage<n){ids.next.onclick();prevPage++}while(prevPage>n){ids.prev.onclick();prevPage--}rows()[data.matches.indexOf(other)%75].children[4].children[0].handlers.click();assert.equal(ids.sourceInfo.textContent,other.file);assert.equal(ids.docInfo.textContent,other.design);assert.equal(ids.rangePick.value,other.source);assert.equal(rows()[data.matches.indexOf(other)%75].attrs['aria-current'],'true');assert.equal(rows().filter(r=>r.className==='current-trace').length,1);
ids.docPick.value=data.docNames[0];ids.docPick.handlers.change();assert.equal(marks(ids.matchView).length,0);assert.equal(rows().filter(r=>r.className==='current-trace').length,0);
tabs.find(x=>x.dataset.tab==='index').onclick();assert(ids.filtered.textContent.startsWith('9,920 /'));tabs.find(x=>x.dataset.tab==='sources').onclick();assert(ids.filtered.textContent.startsWith('32 /'));
console.log('PASS: simulated DOM first match, all keywords, multiple marks, original fullwidth text, synchronized pair, manual selection reset, language, filter, tabs. Not native browser.');
(async()=>{
 const rootData=path.join(root,'testdata');
 const fileHandle=(dir,n)=>({kind:'file',name:n,getFile:async()=>new File([fs.readFileSync(path.join(dir,n))],n)});
 const dirHandle=(name,entries)=>({kind:'directory',name,async *values(){yield* entries}});
 const localDir=n=>dirHandle(n,fs.readdirSync(path.join(rootData,n)).map(f=>fileHandle(path.join(rootData,n),f)));
 let calls=[],nextHandle;
 global.showDirectoryPicker=async opts=>{calls.push(opts);if(nextHandle instanceof Error)throw nextHandle;return nextHandle};
 ids.clear.onclick();
 nextHandle=dirHandle('日本語',[
   dirHandle('下位',[{kind:'file',name:'試験.c',getFile:async()=>new File(['int main(){}'],'試験.c')}]),
   dirHandle('.git',[{kind:'file',name:'ignored.c',getFile:async()=>{throw Error('must skip .git')}}]),
   {kind:'file',name:'readme.txt',getFile:async()=>{throw Error('must filter extension')}},
   {kind:'file',name:'~$temp.c',getFile:async()=>{throw Error('must skip temporary file')}}
 ]);
 await ids.sourceFolderButton.onclick();
 assert(ids.sourceSelected.textContent.includes('日本語/下位/試験.c'));
 assert(!ids.sourceSelected.textContent.includes('ignored.c'));
 assert(!ids.sourceSelected.textContent.includes('readme.txt'));
 assert.deepEqual(calls[0],{id:'trace-source',mode:'read'});
 const preserved=ids.sourceSelected.textContent;
 nextHandle=Object.assign(new Error('cancel'),{name:'AbortError'});await ids.sourceFolderButton.onclick();assert.equal(ids.sourceSelected.textContent,preserved);assert(ids.folderNotice.hidden);
 nextHandle=dirHandle('partial',[{kind:'file',name:'good.c',getFile:async()=>new File(['x'],'good.c')},{kind:'file',name:'bad.c',getFile:async()=>{throw Object.assign(new Error('denied'),{name:'NotAllowedError'})}}]);
 await ids.sourceFolderButton.onclick();assert.equal(ids.sourceSelected.textContent,preserved);assert(ids.folderNotice.textContent.includes('permission'));assert(!ids.sourceFolderButton.disabled);
 nextHandle=dirHandle('empty',[]);await ids.sourceFolderButton.onclick();assert.equal(ids.sourceSelected.textContent,preserved);assert(ids.folderNotice.textContent.includes('No supported files'));
 delete global.showDirectoryPicker;await ids.sourceFolderButton.onclick();assert(ids.folderNotice.textContent.includes('unavailable'));assert.equal(ids.sourceSelected.textContent,preserved);
 const compatFile=(name,relative)=>{let f=new File(['x'],name);Object.defineProperty(f,'webkitRelativePath',{value:relative});return f};
 ids.sourceCompatFolder.webkitdirectory=true;
 await ids.sourceFolderButton.onclick();assert(ids.sourceCompatFolder.clicked);
 ids.sourceCompatFolder.files=[compatFile('互換.c','互換/下位/互換.c'),compatFile('ignored.c','互換/.git/ignored.c'),compatFile('~$temp.c','互換/~$temp.c'),compatFile('ignored.txt','互換/ignored.txt')];
 ids.sourceCompatFolder.handlers.change({target:ids.sourceCompatFolder});assert(ids.sourceSelected.textContent.includes('互換/下位/互換.c'));assert(!ids.sourceSelected.textContent.includes('ignored.c'));assert(!ids.sourceSelected.textContent.includes('~$temp.c'));assert(!ids.sourceSelected.textContent.includes('ignored.txt'));
 const compatPreserved=ids.sourceSelected.textContent;ids.sourceCompatFolder.files=[];ids.sourceCompatFolder.handlers.change({target:ids.sourceCompatFolder});assert.equal(ids.sourceSelected.textContent,compatPreserved);
 ids.docCompatFolder.webkitdirectory=true;ids.docCompatButton.onclick();assert(ids.docCompatFolder.clicked);
 ids.docCompatFolder.files=[compatFile('設計.docx','設計/設計.docx'),compatFile('ignored.c','設計/ignored.c')];ids.docCompatFolder.handlers.change({target:ids.docCompatFolder});assert(ids.docSelected.textContent.includes('設計/設計.docx'));assert(!ids.docSelected.textContent.includes('ignored.c'));
 global.showDirectoryPicker=async opts=>{calls.push(opts);return nextHandle};
 console.log('PASS: explicit compatible folder picker, nested paths, filtering and preservation (simulated DOM)');
 console.log('PASS: read-only picker, nested Japanese path, extension/temp/.git filter, cancel, permission failure atomicity, empty folder, unsupported browser without upload fallback');
 ids.clear.onclick();nextHandle=localDir('source');await ids.sourceFolderButton.onclick();nextHandle=localDir('mixed');await ids.docFolderButton.onclick();
 assert.deepEqual(calls.at(-1),{id:'trace-design',mode:'read'});
 assert(ids.sourceSelected.textContent.includes('Selected files: 20'));assert(ids.docSelected.textContent.includes('Selected files: 20'));
 assert(!ids.run.disabled);ids.keywordInput.value='RX1200';ids.keywordInput.oninput();await ids.run.onclick();assert.equal(ids.bar.style.width,'100%');assert.equal(ids.stage.textContent,'Complete');assert(trans.some(x=>x.tagName==='label'&&x.dataset.t==='filter'&&x.textContent==='Filter results'));assert(ids.stats.textContent.includes('20'));assert(ids.logs.textContent.includes('0 read errors'));assert(!ids.exportHTML.disabled);assert(marks(ids.matchView).length>=1);console.log('PASS: simulated DOM local folder selection, full mixed generation, 100%, 0 read errors, evidence panels');let captured=[];URL.createObjectURL=b=>{captured.push(b);return 'blob:test'};URL.revokeObjectURL=()=>{};require('./output-fixture.cjs')(global,captured);ids.exportCSV.onclick();await ids.exportXLSX.onclick();assert.equal(captured.length,2);let csv=await captured[0].text();assert(csv.includes('"Keywords"'));assert(csv.includes('"Original document text"'));assert(csv.includes('rx1200 → ＲＸ１２００'));assert(csv.trim().split('\r\n').length>20);let z=await TraceZip.loadAsync(await captured[1].arrayBuffer()),sheet=await z.file('xl/worksheets/sheet1.xml').async('string');assert(sheet.includes('Original document text'));assert(sheet.includes('rx1200 → ＲＸ１２００'));assert.equal((sheet.match(/<row[ >]/g)||[]).length,csv.trim().split('\r\n').length);console.log('PASS: CSV and XLSX exports include search terms and original spelling; whole-file user-keyword data rows')})().catch(e=>{console.error(e);process.exit(1)})
