/* Minimal XLSX writer: inline strings, numeric score, autofilter, frozen first row. */
(function(g){'use strict';
const esc=s=>String(s??'').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'').slice(0,32767).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
function col(i){let s='';for(i++;i>0;i=Math.floor((i-1)/26))s=String.fromCharCode(65+(i-1)%26)+s;return s}
function makeXlsx(rows,extraSheets=[]){let files={},sheets=[],rels=[],types=[],sheetIndex=0;
for(let sheet of [...(rows?[{name:'Traceability',rows}]:[]),...extraSheets]){let rows=sheet.rows,count=Math.max(1,Math.ceil((rows.length-1)/1048575));
for(let p=0;p<count;p++){let n=++sheetIndex,suffix=p?'_'+(p+1):'',name=sheet.name.slice(0,31-suffix.length)+suffix;let sub=[rows[0],...rows.slice(1+p*1048575,1+(p+1)*1048575)],styled=Array.isArray(sheet.widths),cols=styled?'<cols>'+sheet.widths.map((w,i)=>'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+w+'" customWidth="1"/>').join('')+'</cols>':'',last=col(rows[0].length-1)+sub.length;let xml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>'+cols+'<sheetData>';
for(let [i,row] of sub.entries()){xml+='<row r="'+(i+1)+'">';for(let [j,val] of row.entries()){let ref=col(j)+(i+1),style=styled?' s="'+(i===0?2:1)+'"':'';if(styled&&(val===''||val==null))xml+='<c r="'+ref+'"'+style+'/>';else xml+='<c r="'+ref+'" t="inlineStr"'+style+'><is><t xml:space="preserve">'+esc(val)+'</t></is></c>'}xml+='</row>'}xml+='</sheetData><autoFilter ref="A1:'+last+'"/></worksheet>';files['xl/worksheets/sheet'+n+'.xml']=xml;sheets.push('<sheet name="'+esc(name)+'" sheetId="'+n+'" r:id="rId'+n+'"/>');rels.push('<Relationship Id="rId'+n+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet'+n+'.xml"/>');types.push('<Override PartName="/xl/worksheets/sheet'+n+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>')}}
if(extraSheets.some(x=>Array.isArray(x.widths))){types.push('<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>');rels.push('<Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>');files['xl/styles.xml']='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>'}
files['[Content_Types].xml']='<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'+types.join('')+'</Types>';
files['_rels/.rels']='<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>';
files['xl/workbook.xml']='<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>'+sheets.join('')+'</sheets></workbook>';
files['xl/_rels/workbook.xml.rels']='<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+rels.join('')+'</Relationships>';return TraceZip.write(files)}
// Row-wise export, with inline strings. Workbook metadata is proportional to
// sheet count; the dimensions and auto-filter are finalized after each sheet.
// Preserve the original columns. Only oversized records use continuation rows.
// Parallel lists (such as chapters and evidence) share their line breaks.
function* excelRows(row,sheet){
 const limit=32767, values=row.map(x=>String(x??''));
 if(values.every(x=>x.length<=limit)){yield row;return}
 const groups=sheet.parallel||[],parts=new Map;
 for(const group of groups){
  if(!group.some(j=>values[j]?.length>limit))continue;
  const cols=group.map(j=>values[j].split('\n'));
  if(!cols.every(c=>c.length===cols[0].length))continue;
  let lengths=group.map(()=>0),start=0;
  group.forEach(j=>parts.set(j,[]));
  function flush(end){
   const pieces=cols.map(c=>splitCell(c.slice(start,end).join('\n')));
   const size=Math.max(...pieces.map(a=>a.length));
   group.forEach((j,k)=>{for(let i=0;i<size;i++)parts.get(j).push(pieces[k][i]||'')});
   lengths.fill(0);start=end;
  }
  for(let i=0;i<cols[0].length;i++){
   if(i>start&&(i-start>=253||cols.some((c,k)=>lengths[k]+1+c[i].length>limit)))flush(i);
   cols.forEach((c,k)=>lengths[k]+=c[i].length+(i>start?1:0));
  }
  flush(cols[0].length);
 }
 function splitCell(s){
  const chunks=[];let i=0;
  while(s.length-i>limit){
   let end=i+limit,nl=s.lastIndexOf('\n',end-1);
   if(nl>i)end=nl+1;
   else if(/[\uD800-\uDBFF]/.test(s[end-1]))end--;
   chunks.push(s.slice(i,end));i=end;
  }
  chunks.push(s.slice(i));return chunks;
 }
 values.forEach((x,j)=>{if(!parts.has(j)&&x.length>limit)parts.set(j,splitCell(x))});
 const n=Math.max(...Array.from(parts.values(),x=>x.length));
 for(let i=0;i<n;i++)yield row.map((v,j)=>parts.has(j)?(parts.get(j)[i]??''):
   (!i||sheet.repeat?.includes(j)?v:''));
}
async function* expanded(sheet){
 let count=0;
 for await(const row of sheet.rows){count++;yield* excelRows(row,sheet)}
 if(count!==sheet.count)throw Error('Worksheet record count mismatch: '+sheet.name);
}
async function streamXlsx(writer,sheets,zip,check){
 async function* entries(){
  const filenames=[],rels=[],types=[];
  for(const sheet of sheets){
   const it=expanded(sheet);let next=await it.next(),part=0;
   do{
    const n=filenames.length+1,suffix=part?'_'+(part+1):'',name=sheet.name.slice(0,31-suffix.length)+suffix;
    let emitted=0;
    filenames.push('<sheet name="'+esc(name)+'" sheetId="'+n+'" r:id="rId'+n+'"/>');
    rels.push('<Relationship Id="rId'+n+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet'+n+'.xml"/>');
    types.push('<Override PartName="/xl/worksheets/sheet'+n+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>');
    async function* xml(){
     const cols=sheet.widths?'<cols>'+sheet.widths.map((w,j)=>'<col min="'+(j+1)+'" max="'+(j+1)+'" width="'+w+'" customWidth="1"'+(sheet.hiddenColumns?.includes(j+1)?' hidden="1"':'')+'/>').join('')+'</cols>':'';
     yield '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>'+cols+'<sheetData>';
     for(let i=0;i<=1048575&&(!i||!next.done);i++){
      check();const row=i?next.value:sheet.header;
      if(!row)throw Error('Missing worksheet row');
      const depth=i&&sheet.depth?sheet.depth(row):0;
      let s='<row r="'+(i+1)+'">';
      for(let [j,v] of row.entries()){
       if(v==null||v===''){s+='<c r="'+col(j)+(i+1)+'" s="'+(i?1:2)+'"/>';continue}
       if(String(v??'').length>32767)throw Error('Excel cell limit: '+name+' '+col(j)+(i+1)+' (32767)');
       const style=!i?2:depth===1&&(j===sheet.headingColumn||j===sheet.headingColumn-1)?3:
        depth>1&&j===sheet.headingColumn?depth+2:1;
       s+='<c r="'+col(j)+(i+1)+'" t="inlineStr"'+(sheet.widths?' s="'+style+'"':'')+'><is><t xml:space="preserve">'+esc(v)+'</t></is></c>';
      }
      yield s+'</row>';
      if(i){emitted++;next=await it.next()}
     }
     yield '</sheetData><autoFilter ref="A1:'+col(sheet.header.length-1)+(emitted+1)+'"/></worksheet>';
    }
    yield ['xl/worksheets/sheet'+n+'.xml',xml()];
    part++;
   }while(!next.done);
  }
  const files={},extraSheets=sheets;
  const sheetNames=filenames;
  if(extraSheets.some(x=>Array.isArray(x.widths))){types.push('<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>');rels.push('<Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>');files['xl/styles.xml']='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE3EFF8"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="12"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFill="1" applyFont="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="left" indent="1" vertical="top" wrapText="1"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="left" indent="2" vertical="top" wrapText="1"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="left" indent="3" vertical="top" wrapText="1"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="left" indent="4" vertical="top" wrapText="1"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="left" indent="5" vertical="top" wrapText="1"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="left" indent="6" vertical="top" wrapText="1"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="left" indent="7" vertical="top" wrapText="1"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="left" indent="8" vertical="top" wrapText="1"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>'}
files['[Content_Types].xml']='<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'+types.join('')+'</Types>';
files['_rels/.rels']='<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>';
files['xl/workbook.xml']='<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>'+sheetNames.join('')+'</sheets></workbook>';
files['xl/_rels/workbook.xml.rels']='<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+rels.join('')+'</Relationships>';
  for(const [name,s] of Object.entries(files))yield [name,[s]];
 }
 await zip.streamZip(writer,entries());
}
makeXlsx.stream=streamXlsx;
g.makeXlsx=makeXlsx;if(typeof module!=='undefined')module.exports=makeXlsx;
})(globalThis);
