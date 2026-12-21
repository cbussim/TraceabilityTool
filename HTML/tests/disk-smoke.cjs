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

const os=require('os');
const rootOut=fs.mkdtempSync(path.join(os.tmpdir(),'trace-15-'));
const measurements=[];
function sample(stage){
 global.gc();let m=process.memoryUsage();
 const v={stage,heapMiB:+(m.heapUsed/1048576).toFixed(2),rssMiB:+(m.rss/1048576).toFixed(2)};
 measurements.push(v);console.log(v);
}
async function measure(label,files,records,expected){
 const folder=path.join(rootOut,label);fs.mkdirSync(folder);
 let hitWrites=0,xlsxWrites=0,closed=[],last=0;
 function dir(root){
  return {name:path.basename(root),async getDirectoryHandle(name,opts={}){
   const dest=path.join(root,name);if(opts.create)fs.mkdirSync(dest,{recursive:true});
   if(!fs.existsSync(dest))throw Object.assign(Error('missing'),{name:'NotFoundError'});return dir(dest);
  },async getFileHandle(name,opts={}){
   const p=path.join(root,name);
   if(!fs.existsSync(p)){
    if(!opts.create)throw Object.assign(Error('missing'),{name:'NotFoundError'});
    fs.closeSync(fs.openSync(p,'wx'));
   }
   return {name,getFile:()=>fs.openAsBlob(p),async createWritable(){
    const fd=fs.openSync(p,'w');
    return {async write(data){
      fs.writeFileSync(fd,data);
      if(name==='Matches.csv'){
       hitWrites++;
       if(hitWrites%10000===1)sample(label+' '+(hitWrites-1)+' hits');
      }
      if(name.endsWith('.xlsx'))xlsxWrites++;
     },async close(){fs.closeSync(fd);closed.push(p)},async abort(){fs.closeSync(fd)},async truncate(n){fs.ftruncateSync(fd,n)}};
   }}
  }};
 }
 let app=loadApp(template),{ctx,ids}=app;
 ctx.showDirectoryPicker=async o=>{assert.equal(o.mode,'readwrite');return dir(folder)};
 ctx.showSaveFilePicker=async o=>dir(folder).getFileHandle(o.suggestedName,{create:true});
 ids.sourceCompatFolder.handlers.change({target:{files,value:'x'}});
 await ids.csvInputFile.handlers.change({target:{files:[new File([C.vocabularyCsv(records)],'review.csv')],value:'x'}});
 sample(label+' input');const start=performance.now();await ids.csvRun.onclick();
 console.log(ids.stage.textContent,ids.resultSaveStatus.textContent,ids.stats.textContent);
 assert.equal(ids.stage.textContent,'完了');assert.equal(hitWrites,expected+1);assert.deepEqual(closed.map(p=>path.relative(folder,p)),['Matches.csv','同名.docx_Traceability.csv','同名.docx_2_Traceability.csv']);
 for(const p of closed)assert(ids.resultSaveStatus.textContent.includes(path.basename(p)));assert.equal(app.downloads.length,0);
 sample(label+' after CSV');let csvMs=Math.round(performance.now()-start);
 const excelStart=performance.now();await ids.exportXLSX.onclick();
 console.log(ids.exportDocStatus.textContent);assert(ids.exportDocStatus.textContent.includes('保存完了'));assert(xlsxWrites>records.length+files.length);
 let xlsxMs=Math.round(performance.now()-excelStart);
 sample(label+' after Excel');
 let total=0,checked=0;
 for(const p of closed.filter(x=>x.endsWith('_Traceability.csv'))){
  const f=fs.readFileSync(p,'utf8');const [header,...actual]=C.parseCsv(f);
  assert.deepEqual(header.slice(0,2),['設計書（表示用）','設計書']);
  assert(actual.every((r,i)=>r.length===13&&r[1]===actual[0][1]&&r[0]===(i?'':r[1])&&r[1]));
  assert.equal(actual.length,250);
  for(let r of actual){
   const paths=r[9].split('\n');
   if(label==='fixture'){let j=Number(r[8].split(/\r?\n/).find(x=>/^TRACE_\d+$/.test(x)).slice(6))-1;assert.equal(paths.length,1);assert(r[9].includes('module'+String(j%65).padStart(3,'0')+'/'));assert.equal(Number(r[7]),j%250+11)}
   else{assert.equal(paths.length,files.length);assert.equal(new Set(paths).size,files.length)}
   checked++;total+=paths.length;
  }
 }
 assert.equal(checked,500);assert.equal(total,expected);
 console.log({label,total,checked,csvMs,xlsxMs,hitWrites,xlsxWrites});
 return {label,sources:files.length,rows:checked,hits:total,csvMs,xlsxMs,hitWritesIncludingHeader:hitWrites,xlsxWrites,output:closed.map(p=>({name:path.relative(folder,p),bytes:fs.statSync(p).size}))}
}
(async()=>{
 console.log(rootOut);
 const base=process.argv[2];
 const input=process.argv[3]||path.join(base,'TraceabilityInput.csv');
 let a=C.parseVocabularyCsv(fs.readFileSync(input,'utf8'));
 const files=readTree(path.join(base,'Source'),/\.c$/i);assert.equal(files.length,65);
 const tests=[];
 const b=a.map((r,i)=>({...r,file:(i<250?'A':'B')+'/同名.docx',name:'項目'+i,terms:['MATCH_ALL']}));
 tests.push(await measure('dense',Array.from({length:120},(_,i)=>relative('// MATCH_ALL\n','s'+i+'.c')),b,60000));
 tests.push(await measure('fixture',files,a,500));
 console.log('PASS',rootOut);
 fs.writeFileSync(path.join(__dirname,'disk-results.json'),JSON.stringify({test:'Node.js simulated DOM and picker, actual file writes and disk-backed reads, GC samples, not browser peak memory',tests,measurements},null,2)+'\n');
})().catch(e=>{console.error(e);process.exitCode=1});
