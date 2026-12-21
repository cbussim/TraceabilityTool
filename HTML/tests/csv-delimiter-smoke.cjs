/* Apache-2.0. Test literal pipe search in the actual CSV matching handlers (simulated DOM). */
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

async function main(){
 const checks=[];
 const check=(name)=>checks.push({name,status:'PASS'});
 const row={file:'design.docx',kind:'heading',number:'2.1',name:'通信処理',refNumber:'',refName:'',page:'3'};
 const terms=['RX_SEQ','A||B','C|D','E｜F','|','｜'];
 // Fullwidth folding is intentionally preserved: equivalent standalone pipes
 // deduplicate to the first spelling. Embedded pipes must remain intact.
 const expected=terms.slice(0,-1);
 for(const lang of ['ja','en']){
  const csv=C.vocabularyCsv([{...row,terms}],lang);
  assert.deepEqual(C.parseVocabularyCsv(csv),[{...row,terms:expected}]);
  check('round-trip '+lang+' CSV: embedded and standalone pipes, multiple lines');
 }
 const header=C.csvString([C.vocabHeaders.ja]);
 const quoted='"design.docx","見出し","2.1","通信処理","","","3","first\r\nA||B\rC|D\nE｜F\r\nlast"';
 // Real CRLF, CR and LF inside a quoted Excel CSV cell.
 const mixed=header+'\r\n'+quoted.replace(/\\r/g,'\r').replace(/\\n/g,'\n');
 assert.deepEqual(C.parseVocabularyCsv(mixed)[0].terms,['first','A||B','C|D','E｜F','last']);
 check('Excel-style mixed in-cell CRLF/CR/LF');
 const records=[{...row,terms:['A||B']},{...row,number:'2.2',terms:['C|D','E｜F']},{...row,number:'2.3',terms:['A','B']}];
 const app=loadApp(template),i=app.ids;
 const sources=[new File(['// A||B C|D E|F'],'exact.c'),new File(['// A B C D E F'],'separate.c')];
 await i.csvInputFile.handlers.change({target:{files:[new File([C.vocabularyCsv(records)],'SearchTerms.csv')],value:'x'}});
 i.sourceFiles.handlers.change({target:{files:sources,value:'x'}});assert(!i.csvRun.disabled);
 await i.csvRun.onclick();assert(!i.exportHTML.disabled);await i.exportHTML.onclick();
 const html=await app.downloads.at(-1).text();
 const data=JSON.parse(html.match(/<script type="application\/json" id="embedded">([^]*?)<\/script>/)[1]);
 assert.equal(data.finalStage,'done');
 assert.deepEqual(data.chapterMap.chapters.map(c=>c.links.map(l=>l.file)),[['exact.c'],['exact.c'],['exact.c','separate.c']]);
 assert.deepEqual(data.chapterMap.chapters[0].links[0].evidence.map(e=>e.value),['A||B']);
 assert.deepEqual(data.chapterMap.chapters[1].links[0].evidence.map(e=>e.value),['C|D','E｜F']);
 check('actual CSV matching: literal pipes, no false split matches, original heading retained');
 for(const f of ['core.js','app.js']){
  assert(template.includes(fs.readFileSync(path.join(__dirname,f),'utf8').trim()),'Standalone HTML must embed consistent '+f);
 }
 check('standalone HTML and test JavaScript agree');
 const report={version:'0.4.11',nativeBrowser:false,environment:'Node.js '+process.version+' simulated DOM and parser',total:checks.length,failed:0,cases:checks};
 fs.writeFileSync(path.join(__dirname,'csv-delimiter-test-results.json'),JSON.stringify(report,null,2)+'\n');
 console.log(JSON.stringify(report,null,2));
}
main().catch(e=>{console.error(e);process.exit(1)});
