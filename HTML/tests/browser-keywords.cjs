/* Apache-2.0. Native-browser regression for global user-specified keywords. */
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright'),zip=require('./zip.js');
const root=path.resolve(__dirname,'..'),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'trace-global-'));
const fixtures=[
 {name:'a.c',mimeType:'text/plain',buffer:Buffer.from('static int one(){return 1;}\nint two(){return 2;}')},
 {name:'b.cpp',mimeType:'text/plain',buffer:Buffer.from('class Example{};\nvoid other(){throw 1;}\n')},
 {name:'c.cs',mimeType:'text/plain',buffer:Buffer.from('public class Example {\n  void Run(){return;}\n}')},
 {name:'d.h',mimeType:'text/plain',buffer:Buffer.from('#define TRACE_UNIQUE 1\n')}
];
const xml='<?xml version="1.0"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>TRACE_UNIQUE 受信チャネル</w:t></w:r></w:p><w:p><w:r><w:t>SECOND_TERM return</w:t></w:r></w:p></w:body></w:document>';
const docx={name:'synthetic.docx',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',buffer:Buffer.from(zip.write({'word/document.xml':xml}))};
const docs=[docx,{name:'BD_01_ReceiveChannel.doc',mimeType:'application/msword',buffer:fs.readFileSync(path.join(root,'testdata/doc/BD_01_ReceiveChannel.doc'))}];
async function openManual(page){
 await page.locator('details:has(#keywordInput):not([open]) > summary').first().click({timeout:2500}).catch(async e=>{if(!await page.locator('#keywordInput').isVisible())throw e});
}
const hit=rows=>rows.filter(x=>x.doc);
const parse=html=>JSON.parse(html.match(/<script type="application\/json" id="embedded">([^]*?)<\/script>/)[1]);
async function download(page,id,name){let next=page.waitForEvent('download');await page.locator('#'+id).click();let d=await next,p=path.join(tmp,name);await d.saveAs(p);return p}
async function snap(page,name){return parse(fs.readFileSync(await download(page,'exportHTML',name),'utf8'))}
async function waitDone(page){await page.waitForFunction(()=>document.querySelector('#bar').style.width==='100%'&&!document.querySelector('#exportHTML').disabled)}
function assertAll(state,words){assert.deepEqual(state.keywords.map(x=>x[0]),words);assert.equal(state.sources.length,4);for(let [i,s] of state.sources.entries()){assert.equal(s.kind,'whole');assert.equal(s.start,1);assert.equal(s.end,fixtures[i].buffer.toString().split('\n').length);assert.deepEqual(s.terms.map(x=>x[0]),words);assert(!('autoTerms' in s))}for(let r of hit(state.matches))assert(r.term.split('、').every(k=>words.includes(k)))}
(async()=>{
 let browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 let errors=[],requests=[],checks=[];
 try{
  let context=await browser.newContext({acceptDownloads:true});await context.route(/^https?:/,r=>{requests.push(r.request().url());return r.abort()});let page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
  await page.goto(pathToFileURL(path.join(root,'TraceabilityHTML.html')).href);await openManual(page);await page.locator('#lang').selectOption('en');
  assert.equal(await page.locator('#keywordInput').inputValue(),'');assert(await page.locator('#keywordInput').isEnabled());
  await page.locator('#sourceFiles').setInputFiles(fixtures);await page.locator('#docFiles').setInputFiles(docs);
  await page.locator('#run').click();await waitDone(page);
  let empty=await snap(page,'empty.html');assertAll(empty,[]);assert.equal(hit(empty.matches).length,0);assert.equal(empty.docNames.length,2);assert.equal(empty.matches.length,4);checks.push('blank keywords: zero hits, 4 whole files, DOC/DOCX indexed');
  await page.locator('#keywordInput').fill(' ＴＲＡＣＥ＿ＵＮＩＱＵＥ \ntrace_unique\n\n');
  assert(await page.locator('#exportHTML').isDisabled());await page.locator('#sourcePick').selectOption('b.cpp');assert((await page.locator('#keywordInput').inputValue()).includes('ＴＲＡＣＥ'));
  await page.locator('#lang').selectOption('ja');assert((await page.locator('#keywordInput').inputValue()).includes('ＴＲＡＣＥ'));await page.locator('#searchKeywords').click();await waitDone(page);
  let first=await snap(page,'first.html');assertAll(first,['trace_unique']);assert.equal(hit(first.matches).length,4);assert(hit(first.matches).every(x=>x.design==='synthetic.docx'));assert.equal(await page.locator('#rangePick option').count(),1);checks.push('one input normalized/deduplicated and applied to every file; no automatic keywords');
  await page.locator('#lang').selectOption('en');await page.locator('#keywordInput').fill('SECOND_TERM');await page.locator('#searchKeywords').click();await waitDone(page);
  let second=await snap(page,'second.html');assertAll(second,['second_term']);assert.equal(hit(second.matches).length,4);assert(hit(second.matches).every(x=>x.term==='second_term'));assert.deepEqual(second.index,first.index);checks.push('global replacement re-search, original document index preserved');
  let csv=fs.readFileSync(await download(page,'exportCSV','result.csv'),'utf8');assert(csv.includes('second_term')&&!csv.includes('trace_unique'));// Capture the workbook stream instead of asking for a native save dialog.
  await page.evaluate(()=>{window.showSaveFilePicker=async({suggestedName})=>({name:suggestedName,createWritable:async()=>{
   const chunks=[];return {write:async b=>chunks.push(b),close:async()=>{window.testWorkbook=await new Blob(chunks).arrayBuffer()},abort:async()=>{}}
  }})});
  await page.click('#exportXLSX');await page.waitForFunction(()=>window.testWorkbook);
  let xlsx=await zip.loadAsync(Uint8Array.from(await page.evaluate(()=>Array.from(new Uint8Array(window.testWorkbook)))));let sheet=await xlsx.file('xl/worksheets/sheet1.xml').async('string');assert(sheet.includes('second_term')&&!sheet.includes('trace_unique'));checks.push('CSV/XLSX exports reflect only active terms');
  let saved=await download(page,'exportHTML','reopen.html');await page.goto(pathToFileURL(saved).href);await openManual(page);assert.equal(await page.locator('#keywordInput').inputValue(),'second_term');assert.equal(await page.locator('#sourcePick option').count(),5);checks.push('saved HTML reload preserves global specified terms');
  await page.locator('#keywordInput').fill('temporary');await page.locator('#discardKeywords').click();assert.equal(await page.locator('#keywordInput').inputValue(),'second_term');
  await page.locator('#restoreKeywords').click();await waitDone(page);let cleared=await snap(page,'cleared.html');assertAll(cleared,[]);assert.equal(hit(cleared.matches).length,0);checks.push('discard and global clearing do not reintroduce automatic terms');
  await page.goto(pathToFileURL(path.join(root,'TraceabilityHTML.html')).href);await openManual(page);await page.locator('#keywordInput').fill('return');await page.locator('#sourceFiles').setInputFiles(fixtures);await page.locator('#docFiles').setInputFiles(docs);await page.locator('#run').click();await waitDone(page);let explicit=await snap(page,'explicit.html');assertAll(explicit,['return']);assert(hit(explicit.matches).length>=4);checks.push('explicitly typed keyword before generation is used, not auto-added');
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);checks.push('no browser errors or HTTP requests');
  let result={version:'0.4.18',environment:'Native Chromium via Playwright (Linux)',cases:checks.map(test=>({test,result:'PASS'})),total:checks.length,failed:0,windowsNativePicker:false};fs.writeFileSync(path.join(__dirname,'global-keyword-test-results.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2))
 }finally{await browser.close();fs.rmSync(tmp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exit(1)});
