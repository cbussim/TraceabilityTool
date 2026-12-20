const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.resolve(process.argv[3]||__dirname), app=path.resolve(process.argv[2]||'outputs/TraceabilityHTML-v0.2/tests');
require(path.join(app,'zip.js'));const C=require(path.join(app,'core.js'));
const dict=C.dict(fs.readFileSync(path.join(app,'Dictionary.tsv'),'utf8'));
const read=n=>JSON.parse(fs.readFileSync(path.join(root,n),'utf8'));
const walk=(p,dir=p)=>fs.readdirSync(p,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(p,e.name),dir):[path.relative(dir,path.join(p,e.name)).split(path.sep).join('/')]).sort();
const cases=read('cases.json'),expected=read('expectations.json'),edits=read('keyword_edit_cases.json');
const totals=[],results=[],editResults=[],sourceRows=[],matchRows=[];
const findTerm=(r,s,d,term)=>s.terms.some(([k])=>k===term)&&C.contains(C.norm(d.text),term);
const csv=(rows)=>'\ufeff'+rows.map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(',')).join('\r\n')+'\r\n';
(async()=>{
 for(let g of cases){
  let sf=walk(path.join(root,g.id,'source')),df=walk(path.join(root,g.id,'design')),ss=[],dd=[],errors=[];
  for(let n of sf)try{let data=fs.readFileSync(path.join(root,g.id,'source',n));ss.push(...C.sourceAnalyze(C.decodeSource(data),n,dict))}catch(e){errors.push({file:n,kind:'source',error:e.message})}
  for(let n of df)try{let data=fs.readFileSync(path.join(root,g.id,'design',n));dd.push(...(/\.docx$/i.test(n)?await C.docxIndex(data,n,TraceZip):C.docIndex(data,n)))}catch(e){errors.push({file:n,kind:'design',error:e.message})}
  ss.forEach((s,i)=>s.id='P'+String(i+1).padStart(6,'0'));dd.forEach((d,i)=>d.id='D'+String(i+1).padStart(6,'0'));
  let matches=C.match(ss,dd), sm=new Map(ss.map(s=>[s.id,s])),dm=new Map(dd.map(d=>[d.id,d]));
  const check=(m,e,sourceIds)=>{
    let d=dm.get(m.doc),s=sm.get(m.source);
    if(!sourceIds.includes(m.source))return false;
    if(e.design===null)return !d;
    if(!d||d.file!==e.design||e.term&&!findTerm(m,s,d,e.term))return false;
    if(e.type&&d.type!==e.type)return false;
    if(e.heading&&!d.headingPath.includes(e.heading))return false;
    if(e.table!==null&&e.table!==undefined&&d.tableNum!==e.table)return false;
    if(e.figure!==null&&e.figure!==undefined&&d.figureNum!==e.figure)return false;
    if(e.text&&!d.text.includes(e.text))return false;
    return true;
  };
  let marks=0,missingPositions=0;for(let m of matches.filter(m=>m.doc)){let s=sm.get(m.source),d=dm.get(m.doc);for(let [k] of s.terms)if(C.contains(C.norm(d.text),k)){marks++;if(!C.findTermRange(d.text,k))missingPositions++}}
  for(let s of ss)sourceRows.push([g.id,s.file,s.name,s.start,s.end,s.terms.map(x=>x[0]).join(' / ')]);
  for(let m of matches){let s=sm.get(m.source),d=dm.get(m.doc);matchRows.push([g.id,s.file,s.name,s.start+'-'+s.end,d?.file||'',d?.type||'',d?.headingPath||'',d?.tableNum||'',d?.tableName||'',d?.figureNum||'',d?.figureName||'',d?.text||'',m.term,m.score,m.status])}
  for(let e of expected.filter(e=>e.case===g.id)){let ids=ss.filter(s=>s.file===e.source&&s.name===e.function).map(s=>s.id);let found=matches.filter(m=>check(m,e,ids)),pass=ids.length>0&&!!found.length===e.present;
    results.push({...e,sourceRanges:ids.length,actualMatches:found.length,result:pass?'PASS':'DIFF',sample:found.slice(0,2).map(m=>({text:dm.get(m.doc)?.text||'',term:m.term,heading:dm.get(m.doc)?.headingPath||'',table:dm.get(m.doc)?.tableNum||'',figure:dm.get(m.doc)?.figureNum||''}))});
  }
  for(let e of edits.filter(e=>e.case===g.id)){
   let source=ss.find(s=>s.file===e.source&&s.name===e.function);assert(source,JSON.stringify(e));
   let initial=source.terms.map(x=>x[0]),terms=new Map(source.terms);
   if(e.operation==='replace')terms.clear();
   if(e.operation==='replace_one'){assert(terms.has(C.norm(e.terms[0])));terms.delete(C.norm(e.terms[0]));terms.set(C.norm(e.terms[1]),'concept')}
   else for(let k of e.terms){k=C.norm(k);if(e.operation==='delete')terms.delete(k);else terms.set(k,'concept')}
   let changed={...source,terms:[...terms]},old=matches.filter(m=>m.source===source.id),after=C.match([changed],dd),otherBefore=matches.filter(m=>m.source!==source.id),combined=[...otherBefore,...after];
   let has=(v)=>after.some(m=>{let d=dm.get(m.doc);return d?.file===v[0]&&d.type===v[2]&&C.contains(C.norm(d.text),C.norm(v[1]))});
   let requirements=e.required.map(v=>({target:v,ok:has(v)})),exclusions=e.forbidden.map(v=>({target:v,ok:!has(v)}));
   let unchanged=JSON.stringify(combined.filter(m=>m.source!==source.id))===JSON.stringify(otherBefore);
   let pass=requirements.every(x=>x.ok)&&exclusions.every(x=>x.ok)&&unchanged;
   editResults.push({...e,initial,edited:[...terms.keys()],beforeHits:old.filter(x=>x.doc).length,afterHits:after.filter(x=>x.doc).length,otherRowsPreserved:unchanged,requirements,exclusions,result:pass?'PASS':'DIFF',afterSamples:after.filter(x=>x.doc).slice(0,15).map(x=>({file:x.design,term:x.term,text:dm.get(x.doc).text}))})
  }
  if(g.id==='07_EditGeneratedKeywords'){
    let sourceText=Object.fromEntries(sf.map(n=>[n,C.decodeSource(fs.readFileSync(path.join(root,g.id,'source',n)))])),data={sources:ss,index:dd,matches,sourceText,sourceNames:sf,docNames:df,reviews:{},logEntries:['Actual v0.2 core result for 07_EditGeneratedKeywords. Keyword editing is not implemented in v0.2.'],elapsedMs:0,finalStage:'done',progressN:100,lang:'ja'};
    let template=fs.readFileSync(path.join(app,'..','TraceabilityHTML.html'),'utf8'),needle='<script type="application/json" id="embedded">null</script>';assert(template.includes(needle));
    fs.writeFileSync(path.join(root,'Example_07_Automatic_v0.2.html'),template.replace(needle,()=>'<script type="application/json" id="embedded">'+JSON.stringify(data).replace(/</g,'\\u003c')+'</script>'));
  }
  totals.push({case:g.id,sources:sf.length,documents:df.length,documentRead:df.length-errors.filter(x=>x.kind==='design').length,ranges:ss.length,index:dd.length,hits:matches.filter(x=>x.doc).length,unmatched:matches.filter(x=>!x.doc).length,marks,missingPositions,errors})
 }
 fs.writeFileSync(path.join(root,'ActualResults_v0.2.json'),JSON.stringify({totals,checks:results,editSimulation:editResults,note:'HTML v0.2 engine Node.js. Keyword edit is a direct core simulation; UI feature not implemented.'},null,2));
 fs.writeFileSync(path.join(root,'ActualMatches_v0.2.csv'),csv([['Case','Source','Range','Lines','Design','Type','Heading','Table number','Table title','Figure number','Figure title','Passage','Matched terms','Score','Status'],...matchRows]));
 fs.writeFileSync(path.join(root,'GeneratedKeywords_v0.2.csv'),csv([['Case','Source','Range','Start','End','Generated terms'],...sourceRows]));
 fs.writeFileSync(path.join(root,'ExpectedChecks_v0.2.csv'),csv([['Case','Category','Source','Range','Design','Term','Type','Heading','Table','Figure','Text','Expected present','Actual matches','Result','Reason'],...results.map(r=>[r.case,r.category,r.source,r.function,r.design,r.term,r.type,r.heading,r.table,r.figure,r.text,r.present,r.actualMatches,r.result,r.reason])]));
 fs.writeFileSync(path.join(root,'KeywordEditSimulation.csv'),csv([['Case','Source','Range','Operation','Original keywords','Edit','Edited keywords','Before hits','After hits','Other rows unchanged','Result','Reason'],...editResults.map(r=>[r.case,r.source,r.function,r.operation,r.initial.join(' / '),r.terms.join(' / '),r.edited.join(' / '),r.beforeHits,r.afterHits,r.otherRowsPreserved,r.result,r.reason])]));
 console.log(JSON.stringify(totals,null,2));console.log('DIFF',JSON.stringify(results.filter(x=>x.result==='DIFF'),null,2));console.log('EDIT',JSON.stringify(editResults.map(x=>({source:x.source,operation:x.operation,initial:x.initial,edited:x.edited,before:x.beforeHits,after:x.afterHits,result:x.result,requirements:x.requirements,exclusions:x.exclusions})),null,2));
})().catch(e=>{console.error(e);process.exit(1)})
