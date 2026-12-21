/* Apache-2.0. Memory sampling of the reviewed-CSV workflow. Run with node --expose-gc; EXTENDED_DATA and COPIES control workload. */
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

const hist=[];
function snap(label,collect=false){if(collect)global.gc();const m=process.memoryUsage();let n={label,...Object.fromEntries(Object.entries(m).map(([k,v])=>[k,+(v/1048576).toFixed(2)])),maxRSSMiB:+(process.resourceUsage().maxRSS/1024).toFixed(2)};hist.push(n);return n}
let peak={heapUsed:0,external:0,arrayBuffers:0,rss:0};
function poll(){let m=process.memoryUsage();for(let k in peak)peak[k]=Math.max(peak[k],m[k])}
const base=path.resolve(process.env.EXTENDED_DATA||path.join(root,'..','TestData','Extended-v1.0'));if(typeof global.gc!=='function')throw Error('Run with node --expose-gc');
(async()=>{
 snap('after Node/runtime/module load',true);
 let a=loadApp(template);snap('initialized app',true);
 const k=Number(process.env.COPIES||1),rep=arr=>Array.from({length:k},(_,i)=>arr.map(f=>relative(f,'copy'+String(i).padStart(3,'0')+'/'+f.webkitRelativePath))).flat();const s=rep(readTree(base,/\.(c|cpp|cs|h|hpp)$/i)),d=rep(readTree(base,/\.docx?$/i));const bytes={sources:s.reduce((n,f)=>n+f.size,0),designs:d.reduce((n,f)=>n+f.size,0),largestSource:Math.max(...s.map(f=>f.size)),largestDesign:Math.max(...d.map(f=>f.size))};selectTree(a,s,d);snap('selected files',true);
 let it=setInterval(poll,1);poll();let csv=await create(a);poll();clearInterval(it);let expeak={...peak};snap('after extraction, before GC');snap('after extraction, after GC',true);
 a=null;global.gc();a=loadApp(template);selectTree(a,s);snap('fresh app with sources',true);
 peak={heapUsed:0,external:0,arrayBuffers:0,rss:0};it=setInterval(poll,1);poll();let result=await runCsv(a,csv);poll();clearInterval(it);snap('after match and HTML export before GC');snap('after match and HTML export after GC',true);
 assert.equal(result.finalStage,'done');assert.equal(result.processedSources.length,s.length);
 assert.equal(result.chapterMap.chapters.length,C.parseVocabularyCsv(csv).length);
 const matchingPeak={...peak};a.downloads.length=0;snap('before ZIP export after releasing HTML download',true);
 const t=performance.now();assert(!a.ids.exportCSV.disabled);await a.ids.exportCSV.onclick();
 const archive=a.downloads.at(-1);assert(archive&&archive.type==='application/zip',a.ids.exportDocStatus.textContent);
 const zipMs=performance.now()-t;snap('after ZIP export before GC');snap('after ZIP export after GC',true);
 const archiveBytes=archive.size;let parsedZip=await Z.loadBlob(archive),expected=new Map;
 for(let row of result.chapterMap.chapters){if(!expected.has(row.file))expected.set(row.file,[]);expected.get(row.file).push(row)}
 let checkedRows=0;for(let [file,rs] of expected){let entry=parsedZip.file(file+'_Traceability.csv');assert(entry,file);let values=C.parseCsv(await entry.async('string'));assert.equal(values.length,rs.length+1);for(let j=0;j<rs.length;j++){assert.equal(values[j+1][0],j?'':file);assert.equal(values[j+1][1],file);assert.equal(values[j+1][3],rs[j].num);assert.equal(values[j+1][7],rs[j].tocPage);checkedRows++}}
 assert.equal(expected.size,d.length);assert.equal(checkedRows,result.chapterMap.chapters.length);snap('after validating every ZIP CSV',true);
 console.log(JSON.stringify({copies:k,documents:d.length,sources:s.length,bytes,unit:'MiB',checkpoints:hist,extractionSampledPeak:Object.fromEntries(Object.entries(expeak).map(([k,v])=>[k,+(v/1048576).toFixed(2)])),matchingSampledPeak:Object.fromEntries(Object.entries(matchingPeak).map(([k,v])=>[k,+(v/1048576).toFixed(2)])),processed:result.processedSources.length,rows:result.chapterMap.chapters.length,zip:{archiveBytes,zipMs:Math.round(zipMs),checkedFiles:expected.size,checkedRows},failed:0,note:'Simulated DOM and saved HTML output included. 1ms sampling may miss synchronous allocations; GC measurements indicate retained memory only.'},null,2));
})().catch(e=>{console.error(e);process.exit(1)})
