/* Apache-2.0. Run with node xlsx-filter.cjs (Node 22+). */
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../XLSX-Filter.html'),'utf8');
const {classify,criteria,fromFolder,transform,streamZip,loadBlob}=new Function('document',
 html.split('<script>')[1].split('</script>')[0]+'\nreturn {classify,criteria,fromFolder,transform,streamZip,loadBlob}')({getElementById(){return {}}});
const rule=criteria(true,'debug.c\np/同名.cpp');
assert.equal(classify('a.h\r\nb.H\r\nc.hpp\r\nd.h.bak\r\ne.c',rule).value,'c.hpp\nd.h.bak\ne.c');
assert.equal(classify('p\\同名.cpp\nq/同名.cpp\nC:\\src\\Debug.c',rule).value,'q/同名.cpp');
assert.equal(classify('debug.c\na.h',rule).value,'');
assert.equal(classify('x.h\nDebug.c',criteria(false,'debug.c')).value,'x.h');
assert.equal(classify('対応候補\nファイル',rule).header,true);
assert.deepEqual(['a.xlsx','B.XLSX','foo.xls','~$a.xlsx','b_除外後 (2).xlsx','b_除外後.xlsx'].filter(fromFolder),['a.xlsx','B.XLSX']);
const worksheet='xl/worksheets/sheet1.xml',other='xl/worksheets/sheet2.xml',sst='xl/sharedStrings.xml';
const neighbor=c=>'<c r="'+c+'2" t="s"><v>0</v></c>';
const row='<row r="2">'+neighbor('J')+neighbor('K')+neighbor('L')+'</row>';
const xml='<worksheet><sheetData><row r="1"><c r="K1" t="inlineStr"><is><t>対応候補ファイル</t></is></c></row>'+row+
 '<row r="3"><c r="K3" t="str"><f>A1</f><v>z.h</v></c></row></sheetData></worksheet>';
(async()=>{
 const inParts=[],outParts=[];
 await streamZip({write:b=>inParts.push(b)},[
  ['xl/workbook.xml',['<workbook/>']],[sst,['<sst><si><t>remove.h\nkeep.c</t></si></sst>']],
  [worksheet,[xml]],[other,[xml.replace('対応候補ファイル','説明')]]],false);
 const stats=await transform(new Blob(inParts),{write:b=>outParts.push(b)},rule);
 assert.deepEqual(stats,{sheets:1,read:2,changed:1,removed:1,review:1});
 const zip=await loadBlob(new Blob(outParts));
 assert.equal(await zip.get(worksheet).async('string'),xml.replace(neighbor('K'),'<c r="K2" t="inlineStr"><is><t xml:space="preserve">keep.c</t></is></c>'));
 assert.equal(await zip.get(other).async('string'),xml.replace('対応候補ファイル','説明'));
 assert.equal(await zip.get(sst).async('string'),'<sst><si><t>remove.h\nkeep.c</t></si></sst>');
 console.log('PASS K-only filtering, options, shared cells, formulas, unrelated sheet, folder exclusions');
})().catch(e=>{console.error(e);process.exitCode=1});
