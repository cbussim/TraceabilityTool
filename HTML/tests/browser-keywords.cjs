/* Apache-2.0. Native Chromium browser regression, no network. 
   node tests/browser-keywords.cjs <path to extended test data>
   Requires Playwright and local Chromium; set CHROMIUM if needed. */
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const {chromium}=require('playwright');const C=require('./core.js'), Z=require('./zip.js');
const root=path.resolve(__dirname,'..'), fixture=path.resolve(process.argv[2]||path.join(root,'../TraceabilityTestData-Extended-v1.0'));
const editDir=path.join(fixture,'07_EditGeneratedKeywords'), cases=JSON.parse(fs.readFileSync(path.join(fixture,'keyword_edit_cases.json'),'utf8'));
const work=fs.mkdtempSync(path.join(os.tmpdir(),'trace-browser-'));
const files=dir=>fs.readdirSync(dir).filter(n=>/\.(c|h|cpp|hpp|cs|docx?)$/i.test(n)).map(n=>path.join(dir,n));
const eq=(a,b)=>assert.deepEqual(a,b), hits=rows=>rows.filter(x=>x.doc).length;
const parseReport=text=>JSON.parse(text.match(/<script type="application\/json" id="embedded">([^]*?)<\/script>/)[1]);
async function save(page,button,name){
 const next=page.waitForEvent('download');await page.locator('#'+button).click();let d=await next;let p=path.join(work,name);await d.saveAs(p);return p;
}
async function snapshot(page,name){return parseReport(fs.readFileSync(await save(page,'exportHTML',name),'utf8'))}
async function select(page,s){await page.locator('#sourcePick').selectOption(s.file);await page.locator('#rangePick').selectOption(s.id)}
async function generate(page,sources,docs){await page.locator('#sourceFiles').setInputFiles(files(sources));await page.locator('#docFiles').setInputFiles(files(docs));await page.locator('#run').click();await page.waitForFunction(()=>document.querySelector('#bar').style.width==='100%'&&!document.querySelector('#exportHTML').disabled,{},{timeout:60000});}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const errors=[],requests=[];try{
 const context=await browser.newContext({acceptDownloads:true});await context.route(/^https?:/,route=>{requests.push(route.request().url());return route.abort()});
 const p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
 const app='file://'+path.join(root,'TraceabilityHTML.html');
 await p.goto(app);await p.locator('#lang').selectOption('en');
 assert.equal(await p.locator('#sourceFilesButton').innerText(),'Select files');
 assert.equal(await p.locator('#searchKeywords').innerText(),'Apply & search again');
 await generate(p,path.join(editDir,'source'),path.join(editDir,'design'));
 const baseline=await snapshot(p,'baseline.html'), index=new Map(baseline.index.map(x=>[x.id,x]));
 assert.equal(baseline.sourceNames.length,5);assert.equal(baseline.docNames.length,2);
 let evidence=[];
 for(let e of cases){
   const s=baseline.sources.find(s=>s.file===e.source&&s.name===e.function);assert(s);
   await select(p,s);const raw=await p.locator('#keywordInput').inputValue();eq(raw,s.terms.map(x=>x[0]).join('\n'));
   let terms=new Set(s.terms.map(x=>x[0]));if(e.operation==='replace')terms.clear();
   if(e.operation==='replace_one'){terms.delete(C.norm(e.terms[0]));terms.add(C.norm(e.terms[1]));}else for(let k of e.terms){if(e.operation==='delete')terms.delete(C.norm(k));else terms.add(C.norm(k))}
   await p.locator('#keywordInput').fill([...terms].join('\n'));
   assert(await p.locator('#exportHTML').isDisabled());await p.locator('#searchKeywords').click();
   await p.waitForFunction(()=>!document.getElementById('exportHTML').disabled);
   const edited=await snapshot(p,'case-'+evidence.length+'.html'), newSource=edited.sources.find(x=>x.id===s.id), rows=edited.matches.filter(x=>x.source===s.id);
   eq(newSource.terms.map(x=>x[0]),[...terms]);eq(newSource.autoTerms,s.terms);
   eq(edited.matches.filter(x=>x.source!==s.id),baseline.matches.filter(x=>x.source!==s.id));eq(edited.index,baseline.index);
   eq(rows,C.match([newSource],baseline.index));
   const matches=t=>rows.some(r=>{let d=index.get(r.doc);return d?.file===t[0]&&d.type===t[2]&&C.contains(C.norm(d.text),C.norm(t[1]))&&newSource.terms.some(x=>x[0]===C.norm(t[1]))});
   assert(e.required.every(matches));assert(e.forbidden.every(t=>!matches(t)));
   if(hits(rows)){assert(await p.locator('#matchView mark').count()>0);assert(await p.locator('#docView .focus mark').count()>0);}
   else assert((await p.locator('#matchView').innerText()).includes('No match'));
   evidence.push({source:e.source,range:e.function,operation:e.operation,before:hits(baseline.matches.filter(x=>x.source===s.id)),after:hits(rows),otherRowsPreserved:true,requirements:e.required,exclusions:e.forbidden,result:'PASS'});
   assert((await p.locator('#keywordStatus').innerText()).includes('Re-search complete'));
   let csv=fs.readFileSync(await save(p,'exportCSV','case-'+evidence.length+'.csv'),'utf8');assert(csv.includes('Original document text'));
   if(evidence.length===1){
     const xls=await Z.loadAsync(fs.readFileSync(await save(p,'exportXLSX','case.xlsx')));assert((await xls.file('xl/worksheets/sheet1.xml').async('string')).includes(e.terms[0]));
     const restoredPage=await context.newPage();restoredPage.on('pageerror',e=>errors.push(e.message));await restoredPage.goto('file://'+path.join(work,'case-0.html'));await select(restoredPage,s);eq(await restoredPage.locator('#keywordInput').inputValue(),[...terms].join('\n'));assert(!await restoredPage.locator('#restoreKeywords').isDisabled());await restoredPage.close();
   }
   await p.locator('#restoreKeywords').click();await p.waitForFunction(()=>!document.getElementById('exportHTML').disabled);
   const restored=await snapshot(p,'restore-'+evidence.length+'.html');eq(restored.matches,baseline.matches);eq(restored.sources,baseline.sources);
 }
 // Drafts survive switching source ranges and languages; empty input is valid.
 const s=baseline.sources.find(x=>x.terms.length>0), other=baseline.sources.find(x=>x.id!==s.id);
 await select(p,s);await p.locator('#keywordInput').fill('  Ｄａｔａ   Ｔｒａｎｓｆｅｒ  \nData Transfer\n\n');
 await select(p,other);await p.locator('#lang').selectOption('ja');assert(await p.locator('#exportHTML').isDisabled());await select(p,s);
 assert((await p.locator('#keywordInput').inputValue()).includes('Ｄａｔａ'));
 await p.locator('#searchKeywords').click();await p.waitForFunction(()=>!document.getElementById('exportHTML').disabled);
 let normalized=await snapshot(p,'normalized.html');eq(normalized.sources.find(x=>x.id===s.id).terms.map(x=>x[0]),['data transfer']);
 await p.locator('#keywordInput').fill('');await p.locator('#searchKeywords').click();await p.waitForFunction(()=>!document.getElementById('exportHTML').disabled);
 let empty=await snapshot(p,'empty.html');eq(empty.sources.find(x=>x.id===s.id).terms,[]);eq(empty.matches.filter(x=>x.source===s.id).map(x=>x.status),['unmatched']);
 await p.locator('#keywordInput').fill('temporary');await p.locator('#discardKeywords').click();eq(await p.locator('#keywordInput').inputValue(),'');assert(!await p.locator('#exportHTML').isDisabled());
 await p.locator('#restoreKeywords').click();await p.waitForFunction(()=>!document.getElementById('exportHTML').disabled);
 eq((await snapshot(p,'restored.html')).matches,baseline.matches);
 // Actual 400-page input and generation in the browser.
 await p.goto(app);await p.locator('#lang').selectOption('en');await generate(p,path.join(root,'testdata/source'),path.join(root,'testdata/mixed'));
 const full=await snapshot(p,'full.html');eq(full.sources.length,32);eq(full.index.length,9920);eq(full.matches.length,11311);eq(hits(full.matches),11309);
 assert((await p.locator('#logs').innerText()).includes('0 read errors'));
 const fullSource=full.sources.find(x=>x.terms.length>0);await select(p,fullSource);await p.locator('#keywordInput').fill('RX1200');await p.locator('#searchKeywords').click();await p.waitForFunction(()=>!document.getElementById('exportHTML').disabled);
 let updated=await snapshot(p,'full-edited.html');eq(updated.matches.filter(x=>x.source!==fullSource.id),full.matches.filter(x=>x.source!==fullSource.id));assert(hits(updated.matches)<hits(full.matches));
 await p.locator('#restoreKeywords').click();await p.waitForFunction(()=>!document.getElementById('exportHTML').disabled);eq((await snapshot(p,'full-restored.html')).matches,full.matches);
 eq(requests,[]);eq(errors,[]);
 const result={browser:await browser.version(),nativeBrowser:true,networkRequests:requests.length,pageErrors:errors,editCases:evidence,additional:{draftPersistence:true,normalizationDedupPhrase:true,emptyKeywords:true,discard:true,restore:true,bilingual:true,htmlSaveReload:true,csvXlsx:true},full400:{sources:20,documents:20,ranges:32,index:9920,hits:11309,unmatched:2,otherRowsPreserved:true,restoreEqual:true}};
 fs.writeFileSync(path.join(__dirname,'browser-test-results.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));
 }finally{await browser.close();fs.rmSync(work,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exit(1)});
