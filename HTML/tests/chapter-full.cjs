/* Apache-2.0. Full standard 20-source/20-design-document chapter mapping check. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),C=require('./core.js'),Z=require('./zip.js');
const root=path.resolve(__dirname,'..'),src=path.join(root,'testdata/source'),docs=path.join(root,'testdata/doc'),docx=path.join(root,'testdata/docx'),rules=C.dict(fs.readFileSync(path.join(__dirname,'Dictionary.tsv'),'utf8'));
const names=(dir,re)=>fs.readdirSync(dir).filter(x=>re.test(x)).sort((a,b)=>a.localeCompare(b));
const sourceNames=names(src,/\.(?:c|cpp|cs|h|hpp)$/i),docNames=names(docs,/\.doc$/i);
const sources=sourceNames.map((f,i)=>({...C.wholeSource(C.decodeSource(fs.readFileSync(path.join(src,f))),f,rules,[]),id:'P'+String(i+1).padStart(6,'0')}));
assert.equal(sourceNames.length,20);assert.equal(docNames.length,20);assert(sources.every(s=>s.terms.length===0&&s.start===1&&s.end===s.code.split('\n').length));
function verify(name,index,docNames){
 let start=performance.now();index=index.map((d,i)=>({...d,id:'D'+String(i+1).padStart(6,'0')}));assert.equal(index.length,9920);
 let map=C.chapterTrace(sources,index,docNames,sourceNames,[],rules,{files:true,identifiers:true,comments:true,captions:true,literals:true}),chapters=map.chapters,reverse=map.reverse,sm=new Map(sources.map(s=>[s.id,s])),dm=new Map(index.map(d=>[d.id,d])),cm=new Map(chapters.map(c=>[c.id,c]));
 assert.equal(reverse.length,20);assert.equal(chapters.length,400);assert(chapters.every(c=>docNames.includes(c.file)));
 for(let f of docNames){let ch=chapters.filter(c=>c.file===f),headings=index.filter(d=>d.file===f&&d.type==='heading');assert.deepEqual(ch.map(c=>c.headingDoc),headings.map(d=>d.id));assert(ch.every(c=>c.origin==='bodyOrigin'))}
 let edges=0;for(let c of chapters){assert.equal(c.links.length,1,'expected one associated file: '+c.file+' '+c.label);assert(c.links[0].file.startsWith(c.file.slice(3,5)+'_'),'unexpected association '+c.file+' '+c.label)}
 for(let c of chapters)for(let link of c.links){edges++;assert.equal(sm.get(link.source)?.file,link.file);assert(link.evidence.length>0);for(let e of link.evidence){assert.equal(dm.get(e.doc)?.file,c.file);assert.equal(dm.get(e.doc)?.text,e.passage)}assert(reverse.find(r=>r.file===link.file)?.chapters.some(r=>r.chapter===c.id))}
 for(let r of reverse)for(let l of r.chapters)assert(cm.get(l.chapter)?.links.some(x=>x.file===r.file));
 assert.equal(C.match(sources,index).filter(r=>r.doc).length,0);
 return {format:name,sources:sourceNames.length,documents:docNames.length,indices:index.length,chapters:chapters.length,chapterCandidates:chapters.filter(c=>c.links.length).length,chapterUnresolved:chapters.filter(c=>!c.links.length).length,sourceCandidates:reverse.filter(r=>r.chapters.length).length,sourceUnresolved:reverse.filter(r=>!r.chapters.length).length,links:edges,expectedAssociations:400,expectedAssociationsVerified:true,suppressedNameOnly:chapters.reduce((n,c)=>n+c.suppressedNameOnly,0),reverseConsistency:true,allHeadingRowsPreserved:true,evidenceReferencesValid:true,automaticSearchTerms:0,elapsedMs:Math.round(performance.now()-start)}
}
(async()=>{let a=[],b=[],mixed=[],mixNames=[];for(let [i,f] of docNames.entries()){let doc=C.docIndex(fs.readFileSync(path.join(docs,f)),f),x=f+'x',dox=await C.docxIndex(fs.readFileSync(path.join(docx,x)),x,Z);a.push(...doc);b.push(...dox);mixed.push(...(i%2?dox:doc));mixNames.push(i%2?x:f)}
 let result={version:'0.4.11',fixture:'standard 20 sources and 20 design documents (400 pages; DOC, DOCX and mixed variants)',formats:[verify('DOC',a,docNames),verify('DOCX',b,docNames.map(x=>x+'x')),verify('Mixed DOC/DOCX',mixed,mixNames)]};
 fs.writeFileSync(path.join(__dirname,'chapter-full-results.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));
})().catch(e=>{console.error(e);process.exit(1)});
