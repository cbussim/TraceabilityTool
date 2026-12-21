/* Apache-2.0. Test actual app handlers in a simulated DOM. No native browser required. */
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
 require('./output-fixture.cjs')(ctx,downloads);
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'app.js'),'utf8'),ctx);
 return {ids,trans,tabs,downloads};
}
function localFiles(dir){return fs.readdirSync(dir).filter(n=>/\.(c|h|cpp|hpp|cs|docx?)$/i.test(n)).map(n=>new File([fs.readFileSync(path.join(dir,n))],n))}
async function generate(app,s,d){let i=app.ids;i.sourceFiles.handlers.change({target:{files:localFiles(s),value:'x'}});i.docFiles.handlers.change({target:{files:localFiles(d),value:'x'}});await i.run.onclick();assert.equal(i.bar.style.width,'100%');assert(!i.exportHTML.disabled)}
function select(app,s){let i=app.ids;i.sourcePick.value=s.file;i.sourcePick.handlers.change();i.rangePick.value=s.id;i.rangePick.handlers.change()}
function edit(app,text){app.ids.keywordInput.value=text;app.ids.keywordInput.oninput()}
async function exportBlob(app,btn){assert(!app.ids[btn].disabled);await app.ids[btn].onclick();return app.downloads.at(-1)}
async function saved(app){let html=await (await exportBlob(app,'exportHTML')).text();return {html,data:JSON.parse(html.match(/<script type="application\/json" id="embedded">([^]*?)<\/script>/)[1])}}
const hits=x=>x.filter(r=>r.doc).length;
const src=[
 new File(['static int one(){return 1;}\nint two(){return 2;}'],'a.c'),
 new File(['class Example{};\nvoid other(){throw 1;}\n'],'b.cpp'),
 new File(['public class Example {\n void Run(){return;}\n}'],'c.cs'),
 new File(['#define TRACE_UNIQUE 1\n'],'d.h')
];
const expectedLines=[2,3,3,2];
const xml='<?xml version="1.0"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>TRACE_UNIQUE 受信チャネル</w:t></w:r></w:p><w:p><w:r><w:t>SECOND_TERM return</w:t></w:r></w:p></w:body></w:document>';
const docs=[new File([Z.write({'word/document.xml':xml})],'synthetic.docx'),new File([fs.readFileSync(path.join(root,'testdata/doc/BD_01_ReceiveChannel.doc'))],'BD_01_ReceiveChannel.doc')];
async function loadAndRun(app){let i=app.ids;i.sourceFiles.handlers.change({target:{files:src,value:'x'}});i.docFiles.handlers.change({target:{files:docs,value:'x'}});await i.run.onclick();assert.equal(i.bar.style.width,'100%');assert(!i.exportHTML.disabled)}
function assertAll(state,words){assert.deepEqual(state.keywords.map(x=>x[0]),words);assert.equal(state.sources.length,4);for(let [i,s] of state.sources.entries()){assert.equal(s.kind,'whole');assert.equal(s.start,1);assert.equal(s.end,expectedLines[i]);assert.deepEqual(s.terms.map(x=>x[0]),words);assert(!('autoTerms' in s))}for(let r of state.matches.filter(x=>x.doc))assert(r.term.split('、').every(k=>words.includes(k)))}
(async()=>{
 let app=loadApp(template),i=app.ids,evidence=[];
 const pass=test=>{evidence.push({test,result:'PASS'});console.log('PASS: '+test)};
 assert.equal(i.keywordInput.value,'');assert(!i.keywordInput.disabled);await loadAndRun(app);
 let empty=(await saved(app)).data;assertAll(empty,[]);assert.equal(hits(empty.matches),0);assert.equal(empty.docNames.length,2);assert.equal(empty.matches.length,4);pass('blank input yields no automatic keywords; four complete files and mixed DOC/DOCX indexed');
 edit(app,' ＴＲＡＣＥ＿ＵＮＩＱＵＥ \ntrace_unique\n\n');assert(i.exportHTML.disabled);select(app,empty.sources[1]);assert(i.keywordInput.value.includes('ＴＲＡＣＥ'));
 i.lang.value='en';i.lang.onchange();assert(i.keywordInput.value.includes('ＴＲＡＣＥ'));assert(app.trans.some(x=>x.dataset.t==='reSearch'&&x.textContent==='Apply & re-search all files'));
 await i.searchKeywords.onclick();let first=(await saved(app)).data;assertAll(first,['trace_unique']);assert.equal(hits(first.matches),4);assert(first.matches.every(x=>x.design==='synthetic.docx'));assert.equal(i.rangePick.children.length,1);assert(i.rangePick.disabled);pass('normalized single input shared across every selected file and range; draft persists on view/language changes');
 assert(markCount(i.matchView)>0);assert(markCount(i.docView)>0);pass('paired preview and original spelling highlighted');
 edit(app,'SECOND_TERM');await i.searchKeywords.onclick();let secondSave=await saved(app),second=secondSave.data;assertAll(second,['second_term']);assert.equal(hits(second.matches),4);assert(second.matches.every(x=>x.term==='second_term'));assert.deepEqual(second.index,first.index);pass('replacement searches all files using existing index with no automatic or prior terms');
 let csv=await (await exportBlob(app,'exportCSV')).text();assert(csv.includes('second_term')&&!csv.includes('trace_unique'));let xlsx=await Z.loadAsync(await (await exportBlob(app,'exportXLSX')).arrayBuffer());let sheet=await xlsx.file('xl/worksheets/sheet1.xml').async('string');assert(sheet.includes('second_term')&&!sheet.includes('trace_unique'));pass('CSV and XLSX contain only the current search terms');
 let reopened=loadApp(secondSave.html);assert.equal(reopened.ids.keywordInput.value,'second_term');assert.equal(reopened.ids.sourcePick.children.length,5);pass('HTML export and re-open preserve shared keywords');
 edit(app,'temporary');i.discardKeywords.onclick();assert.equal(i.keywordInput.value,'second_term');assert(!i.exportHTML.disabled);
 edit(app,'cancel test');let pending=i.searchKeywords.onclick();i.cancel.onclick();await pending;assert(i.exportHTML.disabled);i.discardKeywords.onclick();let retained=(await saved(app)).data;assert.deepEqual(retained.matches,second.matches);assert.deepEqual(retained.chapterMap,second.chapterMap);pass('discard and interrupted global re-search leave applied results unchanged');
 await i.restoreKeywords.onclick();let cleared=(await saved(app)).data;assertAll(cleared,[]);assert.equal(hits(cleared.matches),0);pass('clear all terms does not restore automatically generated words');
 app=loadApp(template);i=app.ids;edit(app,'return');await loadAndRun(app);let explicit=(await saved(app)).data;assertAll(explicit,['return']);assert(hits(explicit.matches)>=4);pass('explicit user entry before generation is respected even if it is a language word');
 const result={version:'0.4.11',environment:'Node.js v'+process.versions.node+' simulated DOM using production handlers; actual DOC and generated DOCX',nativeBrowser:false,nativeBrowserLimitation:'Chromium executable unavailable in test environment',cases:evidence,total:evidence.length,failed:0};
 fs.writeFileSync(path.join(__dirname,'global-keyword-test-results.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));
})().catch(e=>{console.error(e);process.exit(1)});
