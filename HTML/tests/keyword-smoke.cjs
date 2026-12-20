/* Apache-2.0. Test actual app handlers in a simulated DOM. No native browser required. */
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),path=require('path');
const C=require('./core.js'),Z=require('./zip.js');require('./xlsx.js');
const root=path.resolve(__dirname,'..'),fixture=path.resolve(process.argv[2]||path.join(root,'../TraceabilityTestData-Extended-v1.0'));
const template=fs.readFileSync(path.join(root,'TraceabilityHTML.html'),'utf8');
const cases=JSON.parse(fs.readFileSync(path.join(fixture,'keyword_edit_cases.json'),'utf8'));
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
(async()=>{
 let app=loadApp(template),i=app.ids,edir=path.join(fixture,'07_EditGeneratedKeywords');
 await generate(app,path.join(edir,'source'),path.join(edir,'design'));
 i.lang.value='en';i.lang.onchange();assert(app.trans.some(n=>n.dataset.t==='reSearch'&&n.textContent==='Apply & search again'));
 let baseline=(await saved(app)).data, dm=new Map(baseline.index.map(x=>[x.id,x])), evidence=[];
 for(let e of cases){
  let s=baseline.sources.find(s=>s.file===e.source&&s.name===e.function);assert(s);select(app,s);
  assert.equal(i.keywordInput.value,s.terms.map(x=>x[0]).join('\n'));
  let keywords=new Set(s.terms.map(x=>x[0]));if(e.operation==='replace')keywords.clear();
  if(e.operation==='replace_one'){keywords.delete(C.norm(e.terms[0]));keywords.add(C.norm(e.terms[1]));}else for(let k of e.terms){if(e.operation==='delete')keywords.delete(C.norm(k));else keywords.add(C.norm(k))}
  edit(app,[...keywords].join('\n'));assert(i.exportHTML.disabled);await i.searchKeywords.onclick();
  const {html,data}=await saved(app),changed=data.sources.find(x=>x.id===s.id),rows=data.matches.filter(x=>x.source===s.id);
  assert.deepEqual(changed.terms.map(x=>x[0]),[...keywords]);assert.deepEqual(changed.autoTerms,s.terms);
  assert.deepEqual(data.matches.filter(x=>x.source!==s.id),baseline.matches.filter(x=>x.source!==s.id));assert.deepEqual(data.index,baseline.index);
  assert.deepEqual(rows,C.match([changed],baseline.index));
  const has=t=>rows.some(r=>{let d=dm.get(r.doc);return d?.file===t[0]&&d.type===t[2]&&C.contains(C.norm(d.text),C.norm(t[1]))&&changed.terms.some(x=>x[0]===C.norm(t[1]))});
  assert(e.required.every(has));assert(e.forbidden.every(t=>!has(t)));
  if(hits(rows)){assert(markCount(i.matchView)>0);assert(markCount(i.docView)>0)}else assert(i.matchView.textContent.includes('No match'));
  assert(i.keywordStatus.textContent.includes('Re-search complete'));
  evidence.push({source:e.source,range:e.function,operation:e.operation,before:hits(baseline.matches.filter(x=>x.source===s.id)),after:hits(rows),otherRowsPreserved:true,result:'PASS'});
  if(e.source==="checksum.c")fs.writeFileSync(path.join(root,"Example_KeywordEdit.html"),html);
  if(evidence.length===1){
   let csv=await (await exportBlob(app,'exportCSV')).text();assert(csv.includes(e.terms[0]));assert(csv.includes('Original document text'));
   let x=await Z.loadAsync(await (await exportBlob(app,'exportXLSX')).arrayBuffer());assert((await x.file('xl/worksheets/sheet1.xml').async('string')).includes(e.terms[0]));
   let reopened=loadApp(html);select(reopened,s);assert.equal(reopened.ids.keywordInput.value,[...keywords].join('\n'));assert(!reopened.ids.restoreKeywords.disabled);
  }
  await i.restoreKeywords.onclick();let restored=(await saved(app)).data;assert.deepEqual(restored.matches,baseline.matches);assert.deepEqual(restored.sources,baseline.sources);
 }
 let s=baseline.sources.find(x=>x.terms.length>0),other=baseline.sources.find(x=>x.id!==s.id);
 select(app,s);edit(app,' Ｄａｔａ   Ｔｒａｎｓｆｅｒ  \nData Transfer\n\n');select(app,other);i.lang.value='ja';i.lang.onchange();assert(i.exportHTML.disabled);select(app,s);assert(i.keywordInput.value.includes('Ｄａｔａ'));
 await i.searchKeywords.onclick();assert.deepEqual((await saved(app)).data.sources.find(x=>x.id===s.id).terms.map(x=>x[0]),['data transfer']);
 edit(app,'');await i.searchKeywords.onclick();let empty=(await saved(app)).data;assert.deepEqual(empty.sources.find(x=>x.id===s.id).terms,[]);assert.deepEqual(empty.matches.filter(x=>x.source===s.id).map(x=>x.status),['unmatched']);
 edit(app,'temporary');i.discardKeywords.onclick();assert.equal(i.keywordInput.value,'');assert(!i.exportHTML.disabled);
 // Cancellation must not change the applied terms and rows.
 edit(app,'cancel test');let promise=i.searchKeywords.onclick();i.cancel.onclick();await promise;assert(i.exportHTML.disabled);i.discardKeywords.onclick();assert.deepEqual((await saved(app)).data.matches,empty.matches);
 await i.restoreKeywords.onclick();assert.deepEqual((await saved(app)).data.matches,baseline.matches);
 // Original 400 pages through actual input-selection/run handlers.
 app=loadApp(template);i=app.ids;i.lang.value='en';i.lang.onchange();await generate(app,path.join(root,'testdata/source'),path.join(root,'testdata/mixed'));let full=(await saved(app)).data;
 assert.equal(full.sources.length,32);assert.equal(full.index.length,9920);assert.equal(full.matches.length,11311);assert.equal(hits(full.matches),11309);assert(i.logs.textContent.includes('0 read errors'));
 let source=full.sources.find(x=>x.terms.length>0);select(app,source);edit(app,'RX1200');await i.searchKeywords.onclick();let changed=(await saved(app)).data;
 assert.deepEqual(changed.matches.filter(x=>x.source!==source.id),full.matches.filter(x=>x.source!==source.id));assert(hits(changed.matches)<hits(full.matches));
 await i.restoreKeywords.onclick();assert.deepEqual((await saved(app)).data.matches,full.matches);
 let results={nativeBrowser:false,environment:'Node.js simulated DOM, production event handlers',editCases:evidence,additional:{draftPersistence:true,normalizationDedupPhrase:true,emptyKeywords:true,discard:true,cancelAtomic:true,restore:true,bilingual:true,htmlSaveReload:true,csvXlsx:true},full400:{sources:20,documents:20,ranges:32,index:9920,hits:11309,unmatched:2,otherRowsPreserved:true,restoreEqual:true}};
 fs.writeFileSync(path.join(__dirname,'keyword-test-results.json'),JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));
})().catch(e=>{console.error(e);process.exit(1)});
