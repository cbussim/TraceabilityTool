/* Traceability HTML v0.1; original implementation; Apache-2.0 */
(function(g){
'use strict';
const U8=x=>x instanceof Uint8Array?x:new Uint8Array(x), D=x=>new DataView(x.buffer,x.byteOffset,x.byteLength);
const dec=(a,enc='utf-8')=>new TextDecoder(enc).decode(a), norm=s=>String(s).replace(/[\uFF01-\uFF5E]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248)).replace(/\u0007/g,'').replace(/[\s\u3000]+/g,' ').trim().toLowerCase();
const clean=s=>String(s).replace(/\u0007/g,'').replace(/[\s\u3000]+/g,' ').trim();
function cfb(input){
 const a=U8(input),v=D(a),u=(o)=>v.getUint32(o,true),sec=1<<v.getUint16(30,true),mini=1<<v.getUint16(32,true);
 if(![208,207,17,224,161,177,26,225].every((x,i)=>a[i]===x)||![512,4096].includes(sec)||mini!==64)throw Error('Unsupported compound file');
 const END=0xfffffffe, FREE=0xffffffff, sectors=Math.floor(a.length/sec)-1, S=i=>{if(i>=sectors)throw Error('Invalid CFB sector');return a.subarray((i+1)*sec,(i+2)*sec)};
 let fatIds=[];for(let i=0;i<109;i++){let x=u(76+4*i);if(x!==FREE)fatIds.push(x)}
 let di=u(68);for(let i=0;i<u(72)&&di!==END&&di!==FREE;i++){let x=D(S(di));for(let j=0;j<sec/4-1;j++){let z=x.getUint32(j*4,true);if(z!==FREE)fatIds.push(z)}di=x.getUint32(sec-4,true)}
 let fat=[];for(const i of fatIds.slice(0,u(44))){let x=D(S(i));for(let j=0;j<sec;j+=4)fat.push(x.getUint32(j,true))}
 function chain(start,get,tab,limit=sectors+1){let parts=[],seen=new Set(),i=start;while(i!==END&&i!==FREE){if(i>=tab.length||seen.has(i)||seen.size>=limit)throw Error('Broken CFB chain');seen.add(i);parts.push(get(i));i=tab[i]}let out=new Uint8Array(parts.reduce((n,p)=>n+p.length,0)),off=0;for(let p of parts){out.set(p,off);off+=p.length}return out}
 const big=i=>chain(i,S,fat),dir=big(u(48)),dv=D(dir),entries={};let root=null;
 for(let i=0;i+128<=dir.length;i+=128){let n=dv.getUint16(i+64,true),t=dir[i+66];if(!t||n<2||n>64)continue;let name=dec(dir.subarray(i,i+n-2),'utf-16le');let size=dv.getUint32(i+120,true)+(sec===4096?dv.getUint32(i+124,true)*2**32:0);let r={start:dv.getUint32(i+116,true),size,t};if(t===5)root=r;else if(t===2)entries[name]=r}
 if(!root)throw Error('No CFB root');let ms=root.size?big(root.start).subarray(0,root.size):new Uint8Array(),mf=[],mfraw=u(64)?big(u(60)):new Uint8Array();let mv=D(mfraw);for(let i=0;i+4<=mfraw.length;i+=4)mf.push(mv.getUint32(i,true));
 return name=>{let r=entries[name];if(!r)throw Error('Missing '+name);if(!r.size)return new Uint8Array();return (r.size<u(56)?chain(r.start,i=>ms.subarray(i*mini,(i+1)*mini),mf,mf.length+1):big(r.start)).subarray(0,r.size)}
}
function docText(bytes){
 const get=cfb(bytes),w=get('WordDocument'),v=D(w),flags=v.getUint16(10,true);
 if(v.getUint16(0,true)!==0xa5ec||flags&0x0100||flags&0x8000)throw Error('Encrypted or unsupported DOC');
 const tab=get(flags&0x0200?'1Table':'0Table'),t=D(tab),csw=v.getUint16(32,true),lwpos=34+2*csw,cslw=v.getUint16(lwpos,true),lw=lwpos+2,ccp=v.getUint32(lw+12,true),fcpos=lw+4*cslw+2,clx=v.getUint32(fcpos+33*8,true),lcb=v.getUint32(fcpos+33*8+4,true);
 if(!lcb||clx+lcb>tab.length)throw Error('DOC piece table not found');let p=clx;
 while(p<clx+lcb&&tab[p]===1)p+=3+t.getUint16(p+1,true);
 if(tab[p]!==2)throw Error('DOC piece table invalid');let len=t.getUint32(p+1,true),n=(len-4)/12,b=p+5;if(!Number.isInteger(n)||n<1||b+len>tab.length)throw Error('DOC piece count invalid');
 let text='';for(let i=0;i<n;i++){let cp=t.getUint32(b+i*4,true),end=Math.min(ccp,t.getUint32(b+(i+1)*4,true));if(cp>=ccp)break;let cnt=end-cp,fc=t.getUint32(b+4*(n+1)+i*8+2,true),compressed=!!(fc&0x40000000);fc&=0x3fffffff;if(compressed)fc/=2;let endoff=fc+cnt*(compressed?1:2);if(endoff>w.length||cnt<0)throw Error('DOC piece range invalid');text+=dec(w.subarray(fc,endoff),compressed?'windows-1252':'utf-16le')}
 return text;
}
function decodeSource(bytes){let a=U8(bytes);if(a[0]===255&&a[1]===254)return dec(a,'utf-16le');if(a[0]===254&&a[1]===255)return dec(a,'utf-16be');try{return new TextDecoder('utf-8',{fatal:true}).decode(a)}catch{return dec(a,'shift_jis')}}
function xml(s){ // small non-validating XML parser, ignores DTDs, preserves text
 const root={n:'#',a:{},c:[]},stack=[root],entity=x=>x.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi,(_,k)=>k[0]==='#'?String.fromCodePoint(k[1]==='x'?parseInt(k.slice(2),16):+k.slice(1)):({amp:'&',lt:'<',gt:'>',quot:'"',apos:"'"}[k]||''));
 const re=/<\?[^]*?\?>|<!--[^]*?-->|<![^>]*>|<\/?[\w:.-]+(?:\s+(?:[^"'<>]|"[^"]*"|'[^']*')*)?\s*\/?>|[^<]+/g;
 for(const m of s.matchAll(re)){let x=m[0];if(x.startsWith('<?')||x.startsWith('<!'))continue;if(x.startsWith('</')){if(stack.length>1)stack.pop();continue}if(x.startsWith('<')){let name=x.match(/^<([\w:.-]+)/)[1],a={};for(const z of x.matchAll(/([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g))a[z[1].split(':').pop()]=entity(z[2]??z[3]);let node={n:name.split(':').pop(),a,c:[]};stack.at(-1).c.push(node);if(!x.endsWith('/>'))stack.push(node)}else if(x)stack.at(-1).c.push(entity(x))}
 return root;
}
const kids=(n,k)=>n?.c.filter(x=>typeof x==='object'&&x.n===k)||[],child=(n,k)=>kids(n,k)[0],walk=(n,k)=>{let r=[];for(let c of n?.c||[])if(typeof c==='object'){if(c.n===k)r.push(c);r.push(...walk(c,k))}return r},txt=n=>n?.c.map(c=>typeof c==='string'?c:txt(c)).join('')||'';
function ptextRaw(p){let r='';function f(n){if(n.n==='t')r+=txt(n);else if(n.n==='tab')r+='\t';else if(n.n==='br')r+=' ';else if(n.n!=='drawing'&&n.n!=='pict'&&n.n!=='instrText')for(let c of n.c)if(typeof c==='object')f(c)}f(p);return r}
function ptext(p){return clean(ptextRaw(p))}
function heading(t,level=0){let m=t.match(/^([０-９0-9]+(?:[.．][０-９0-9]+)*[.)．]?)\s+(.+)$/);if(m&&(level||t.length<=100))return {level:level||norm(m[1]).replace(/[.)]$/,'').split('.').length,num:m[1],name:m[2]};m=t.match(/^(第[0-9０-９一二三四五六七八九十]+[章节節])\s*(.+)$/);if(m)return {level:level||1,num:m[1],name:m[2]};return level?{level,num:'',name:t}:null}
function caption(t){let m=norm(t).match(/^(表|図|table|figure|fig\.)\s*([0-9]+(?:[.\-－–―][0-9a-z]+)*[a-z]?)\s*[:：.．)）\-－]?\s*/);if(!m)return null;let name=t.slice(m[0].length).trim();if(/^(を|に|の|へ|は|が|参照)/.test(name))return null;let kind=/^(表|table)$/.test(m[1])?'table':'figure';return {kind,num:(kind==='table'?'表':'図')+m[2],name}}
// Preserve visible TOC labels and page references separately from body headings.
const tocTitle=t=>/^(?:目\s*次|table of contents|contents)$/i.test(clean(t));
function tocEntry(raw,level=0,explicit=false){
 let label=String(raw).trim(),page='',m=label.match(/(?:\t+|\.{2,}|…+|·{2,}|・{2,})\s*([0-9０-９]+|[ivxlcdm]+)\s*$/i);
 if(m){page=m[1];label=label.slice(0,m.index).trim()}else if(!explicit)return null;
 label=clean(label);if(!label||tocTitle(label))return null;
 let h=heading(label,level);return {label,num:h?.num||'',name:h?.name||label,level:h?.level||level||1,page};
}
function markToc(blocks){let scanning=false,title=null;for(let b of blocks){if(b.type==='table'){scanning=false;title=null;continue}if(tocTitle(b.text)){title=b;scanning=true;continue}
 let entry=tocEntry(b.raw??b.text,b.tocLevel||0,!!(b.tocLevel||b.tocField));if(entry&&(scanning||b.tocLevel||b.tocField)){if(title)title.tocTitle=true;b.toc=entry;continue}scanning=false;title=null}
}
// Use the original heading number, never invent a new sequence.
// A cached TOC can recover missing numbers only for unambiguous body headings.
function resolveHeadings(blocks,legacy=false){
 let toc=blocks.filter(b=>b.toc).map(b=>b.toc),actual=[],bodyStack=[],tocStack=[];
 const key=(stack,level,name)=>{stack.length=level;stack[level-1]=norm(name);return stack.filter(Boolean).join('\x1f')};
 const normNum=n=>norm(n||'').replace(/[.)]+$/,'');
 let names=new Map,legacyTitles=new Set(legacy?toc.map(t=>norm(t.name)):[]);
 for(let b of blocks){if(b.type==='table'||b.toc||b.tocTitle||caption(b.text))continue;let h=heading(b.text,b.level||0);if(h&&h.level>=1&&h.level<=9){if(b.numLabel)h={...h,num:b.numLabel,name:b.text};b.h=h}
  if(legacyTitles.size){let n=norm(b.text);if(legacyTitles.has(n)){if(!names.has(n))names.set(n,[]);names.get(n).push(b)}}}
 // Binary DOC lacks the outline-style information in our text extractor.
 // Recover a heading only if its TOC title and exact body paragraph are both unique.
 if(legacy){let counts=new Map;for(let t of toc){let n=norm(t.name);counts.set(n,(counts.get(n)||0)+1)}
  for(let t of toc){let n=norm(t.name),bs=names.get(n)||[];if(t.num&&counts.get(n)===1&&bs.length===1&&!bs[0].h&&t.level>=1&&t.level<=9)bs[0].h={name:bs[0].text,num:t.num,level:t.level}}}
 for(let b of blocks)if(b.h)actual.push({h:b.h,path:key(bodyStack,b.h.level,b.h.name)});
 let proposals=new Map;
 for(let t of toc){let path=key(tocStack,Math.max(1,Math.min(9,t.level||1)),t.name);if(!t.num)continue;
  let candidates=actual.filter(a=>norm(a.h.name)===norm(t.name)&&(!a.h.num||normNum(a.h.num)===normNum(t.num))),exact=candidates.filter(a=>a.h.num&&normNum(a.h.num)===normNum(t.num)),samePath=candidates.filter(a=>a.path===path),found=exact.length===1?exact[0]:samePath.length===1?samePath[0]:candidates.length===1?candidates[0]:null;
  if(found&&!found.h.num){let ns=proposals.get(found)||new Set;ns.add(t.num);proposals.set(found,ns)}}
 for(let [a,ns] of proposals)if(ns.size===1)a.h.num=[...ns][0];
}
function paragraphsToIndex(blocks,file,legacy=false){markToc(blocks);resolveHeadings(blocks,legacy);let stack=[],idx=[],seq=0,tableNum=0;let head=()=>{let h=stack.filter(Boolean),a=h.at(-1)||{};return {headingNum:a.num||'',headingName:a.name||'',headingPath:h.map(x=>[x.num,x.name].filter(Boolean).join(' ')).join(' > ')}};
 function add(text,type,loc,cap=null,extra={}){if(!text)return;idx.push({id:'D'+String(++seq).padStart(6,'0'),file,text,type,loc,...head(),tableNum:cap?.kind==='table'?cap.num:'',tableName:cap?.kind==='table'?cap.name:'',figureNum:cap?.kind==='figure'?cap.num:'',figureName:cap?.kind==='figure'?cap.name:'',...extra})}
 for(let i=0;i<blocks.length;i++){let b=blocks[i];if(b.type==='table'){tableNum++;let prev=caption(blocks[i-1]?.text||''),next=caption(blocks[i+1]?.text||''),inner=caption(b.cells[0]?.text||'');let candidates=[prev,next,inner].filter(c=>c?.kind==='table');let cap=candidates.length&&candidates.every(c=>c.num===candidates[0].num&&c.name===candidates[0].name)?candidates[0]:null;for(let c of b.cells)add(c.text,'cell','table#'+tableNum+' row='+c.row+' col='+c.col,cap,{page:b.page||'',positionStatus:cap?'caption candidate':'caption unavailable; heading retained'});continue}
 if(b.tocTitle){add(b.text,'tocTitle',b.loc||('paragraph '+(i+1)));continue}if(b.toc){add(b.toc.label,'toc',b.loc||('paragraph '+(i+1)),null,{tocNum:b.toc.num,tocName:b.toc.name,tocLevel:b.toc.level,tocPage:b.toc.page});continue}let cap=caption(b.text),h=b.h;if(h){stack.length=h.level;stack[h.level-1]=h}add(b.text,cap?(cap.kind==='table'?'tableCaption':'figureCaption'):h?'heading':'body',b.loc||('paragraph '+(i+1)),cap,{page:b.page||'',positionStatus:h&&!h.num?'heading number unavailable':'',...(h?{headingLevel:h.level}:{})})}
 return idx;
}
// OOXML numbering is separate from paragraph text. Track each concrete numId
// in document order, including ordinary numbered paragraphs and table cells.
function wordNumbering(root,styleMap){
 const val=(n,k)=>child(n,k)?.a.val,integer=(x,fallback)=>x===undefined?fallback:/^\d+$/.test(x)&&Number.isSafeInteger(+x)?+x:null;
 const abstract=new Map(walk(root,'abstractNum').map(a=>[a.a.abstractNumId,a])),nums=new Map(walk(root,'num').map(n=>[n.a.numId,n])),lists=new Map,counters=new Map;
 function getList(id,seen=new Set){if(lists.has(id))return lists.get(id);if(seen.has(id))return null;seen.add(id);let n=nums.get(id),a=abstract.get(val(n,'abstractNumId'));if(!a)return null;
  let levels=new Map,link=val(a,'numStyleLink');if(link){let linked=styleMap[link]?.numId,base=linked&&getList(linked,seen);if(!base)return null;for(let [i,l] of base)levels.set(i,{...l})}
  function level(l,base={}){return {start:integer(val(l,'start'),base.start??0),format:val(l,'numFmt')??base.format??'decimal',text:val(l,'lvlText')??base.text,style:val(l,'pStyle')??base.style,restart:integer(val(l,'lvlRestart'),base.restart),legal:child(l,'isLgl')? !['0','false','off'].includes(val(l,'isLgl')):base.legal}}
  for(let l of kids(a,'lvl')){let i=integer(l.a.ilvl,null);if(i!==null&&i<=8)levels.set(i,level(l,levels.get(i)))}
  for(let o of kids(n,'lvlOverride')){let i=integer(o.a.ilvl,null);if(i===null||i>8)continue;let l=child(o,'lvl'),v=l?level(l,levels.get(i)):{...levels.get(i)};v.start=child(o,'startOverride')?integer(val(o,'startOverride'),null):levels.get(i)?.start;levels.set(i,v)}
  lists.set(id,levels);return levels
 }
 function format(n,f){if(n===null||n===undefined||!Number.isSafeInteger(n)||n<0)return null;
  if(f==='decimal')return String(n);if(f==='decimalZero')return String(n).padStart(2,'0');if(f==='decimalFullWidth')return String(n).replace(/\d/g,c=>String.fromCharCode(c.charCodeAt(0)+65248));
  if(f==='upperLetter'||f==='lowerLetter'){if(n<1||n>26)return null;return String.fromCharCode((f==='upperLetter'?65:97)+n-1)}
  if(f==='upperRoman'||f==='lowerRoman'){if(n<1||n>3999)return null;let out='';for(let [v,t] of [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']])while(n>=v){out+=t;n-=v}return f==='lowerRoman'?out.toLowerCase():out}
  return null
 }
 return (p,st)=>{let pr=child(child(p,'pPr'),'numPr'),id=val(pr,'numId')??st.numId;if(id===undefined||id==='0')return '';let levels=getList(id);if(!levels)return '';
  let direct=integer(val(pr,'ilvl'),undefined),linkedId=st.ids.find(id=>[...levels.values()].some(l=>l.style===id)),linked=linkedId?[...levels].filter(([,l])=>l.style===linkedId):[];let i=direct??(linked.length===1?linked[0][0]:st.ilvl??0),l=levels.get(i);if(!l||l.start===null||l.start===undefined)return '';
  let c=counters.get(id)||new Map;counters.set(id,c);c.set(i,c.has(i)?c.get(i)+1:l.start);
  for(let [j,v] of levels)if(j>i){let restart=v.restart===undefined?j:v.restart;if(restart!==0&&restart!==null&&restart<=j&&i<restart)c.delete(j)}
  if(!l.text||!/%[1-9]/.test(l.text)||['bullet','none'].includes(l.format))return '';
  let valid=true,label=l.text.replace(/%([1-9])/g,(_,n)=>{let j=+n-1,v=levels.get(j);if(!v||j>i){valid=false;return ''}let x=format(c.get(j)??v.start,l.legal?'decimal':v.format);if(x===null){valid=false;return ''}return x});
  return valid?label.trim():''
 }
}
async function docxIndex(bytes,file,ziplib){
 let z=await ziplib.loadAsync(bytes),read=async n=>z.file(n)?xml(await z.file(n).async('string')):null,root=await read('word/document.xml');if(!root)throw Error('Missing document.xml');
 let styles=await read('word/styles.xml'),styleMap={};for(let s of walk(styles,'style')){let pr=child(s,'pPr'),o=child(pr,'outlineLvl'),nm=child(s,'name')?.a.val||'',id=s.a.styleId,np=child(pr,'numPr');let h=(nm+' '+id).match(/(?:heading|見出し)[ _-]*([1-9])/i),toc=(nm+' '+id).match(/(?:toc|目次)[ _-]*([1-9])/i);styleMap[id]={level:o?+o.a.val+1:h?+h[1]:0,toc:toc?+toc[1]:0,parent:child(s,'basedOn')?.a.val,numId:child(np,'numId')?.a.val,ilvl:child(np,'ilvl')?+child(np,'ilvl').a.val:undefined}}
 function style(p){let pr=child(p,'pPr'),o=child(pr,'outlineLvl'),id=child(pr,'pStyle')?.a.val,level=o?+o.a.val+1:0,toc=0,numId,ilvl,ids=[];for(let n=0;id&&n<20;n++){ids.push(id);let m=String(id).match(/^(?:toc|目次)[ _-]*([1-9])$/i);if(m)toc=+m[1];let s=styleMap[id];if(!s)break;level||=s.level;toc||=s.toc;numId??=s.numId;ilvl??=s.ilvl;id=s.parent}return {level,toc,numId,ilvl,ids}}
 let number=wordNumbering(await read('word/numbering.xml'),styleMap),body=walk(root,'body')[0],blocks=[];
 function visit(b,withinToc=false){if(b.n==='p'){let raw=ptextRaw(b),text=clean(raw),st=style(b),numLabel=number(b,st);if(text)blocks.push({text,raw,level:st.level,tocLevel:st.toc,tocField:withinToc,numLabel})}
 else if(b.n==='tbl'){let cells=[];kids(b,'tr').forEach((r,ri)=>kids(r,'tc').forEach((c,ci)=>{for(let p of walk(c,'p'))number(p,style(p));let t=kids(c,'p').map(ptext).filter(Boolean).join(' ');if(t)cells.push({text:t,row:ri+1,col:ci+1})}));blocks.push({type:'table',cells})}
 else if(b.n==='sdt'){let props=child(b,'sdtPr'),gallery=walk(props,'docPartGallery').map(x=>x.a.val||'').join(' '),content=child(b,'sdtContent');for(let c of content?.c||[])if(typeof c==='object')visit(c,withinToc||/table of contents|目次/i.test(gallery))}
 else if(b.n==='customXml')for(let c of b.c||[])if(typeof c==='object')visit(c,withinToc)}
 for(let b of body?.c||[])if(typeof b==='object')visit(b);
 return paragraphsToIndex(blocks,file);
}
function docIndex(bytes,file){
 let raw=docText(bytes),blocks=[],cells=[],row=1,col=1,page=1,part='',table=false,fields=[],partToc=false,partStart=0;
 function flushTable(){if(cells.length)blocks.push({type:'table',cells,page:''});cells=[];row=1;col=1;table=false}
 function flushPart(i){let text=clean(part);if(text)blocks.push({text,raw:part,loc:'character '+partStart,page:'',tocField:partToc});part='';partToc=false;partStart=i+1}
 for(let i=0;i<raw.length;i++){let c=raw[i];
  if(c==='\x13'){fields.push({code:'',result:false,toc:false});continue}
  if(c==='\x14'&&fields.length){let f=fields.at(-1);f.toc=/^\s*TOC(?:\s|$)/i.test(f.code);f.result=true;continue}
  if(c==='\x15'&&fields.length){fields.pop();continue}
  if(fields.some(f=>!f.result)){fields.at(-1).code+=c;continue}
  if(fields.some(f=>f.toc))partToc=true;
  if(c==='\x07'){table=true;let t=clean(part);if(t){cells.push({text:t,row,col});col++}else if(col>1){row++;col=1}part='';partToc=false;partStart=i+1;continue}
  if(c==='\r'){if(raw[i+1]==='\x07')continue;if(table)flushTable();flushPart(i);continue}
  if(c==='\x0c'){if(table)flushTable();flushPart(i);page++;continue}
  if(c==='\x13'||c==='\x14'||c==='\x15'||c==='\x01'||c==='\x08')continue;part+=c
 }
 if(table)flushTable();flushPart(raw.length);
 return paragraphsToIndex(blocks,file,true);
}
const stop=new Set('int void char bool short long float double unsigned signed const static extern inline auto struct class union enum namespace template typename typedef return break continue switch case default while for if else do new delete sizeof nullptr null true false public private protected include define pragma endif ifdef ifndef uint std this using throw try catch main size value result temp tmp ptr index num len test get set is has to from with and or not the of'.split(' '));
function dict(text){let out=new Map;for(let s of text.split(/\r?\n/)){if(!s||s.startsWith('#'))continue;let a=s.split('\t');if(a.length===3)out.set(a[0].trim().toLowerCase(),[a[1].split('|'),a[2].toLowerCase()])}return out}
function sourceAnalyze(text,file,rules,generateTerms=true){text=text.replace(/\r\n?/g,'\n');let masked=text.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g,m=>m.replace(/[^\n]/g,' ')).replace(/^[ \t]*#[^\n]*/gm,m=>m.replace(/[^\n]/g,' ')),rows=[],last=0,prev=0,depth=0,active=null;
 function add(a,b,name,kind){let raw=text.slice(a,b),code=masked.slice(a,b);if(!/[\w一-龯ァ-ヶ]/.test(raw)||kind==='scope'&&!/[\w]/.test(code)&&!/#\s*(define|include|pragma|if)/.test(raw))return;let map=new Map,actions=new Set,concepts=new Set;
  const put=(s,k)=>{if(!generateTerms)return;s=norm(s);if(s.length>=2&&!stop.has(s)&&(!map.has(s)||map.get(s)==='generic'&&k!=='generic'))map.set(s,k)};
  function phrases(s,k){let words;for(let m of norm(s).matchAll(/[a-z][a-z0-9]*(?: +[a-z][a-z0-9]*)+/g)){words=m[0].split(' ');for(let i=0;i<words.length;i++){if(words[i].length<2||stop.has(words[i]))continue;for(let j=i+1;j<words.length&&j<=i+4;j++)if(words[j].length>=2&&!stop.has(words[j])){let p=words.slice(i,j+1).join(' ');if(p.length<=80)put(p,k)}}}}
  function ident(s){for(let m of s.matchAll(/[A-Za-z_][A-Za-z_0-9]*/g)){let x=m[0],t=x.replace(/([A-Z]+)([A-Z][a-z])/g,'$1 $2').replace(/([a-z0-9])([A-Z])/g,'$1 $2');if(x.length>=5)put(x,'identifier');phrases(t.replace(/_/g,' '),'identifier');for(let w of t.replace(/[_0-9]+/g,' ').toLowerCase().split(' ')){let rr=rules.get(w);if(rr){rr[0].forEach(v=>put(v,rr[1]));if(rr[1]==='action')actions.add(rr[0][0]);if(rr[1]==='concept')concepts.add(rr[0][0])}else if(w.length>=4)put(w,'identifier')}}}
  ident(code);if(kind==='scope')ident(raw);for(let [,rr] of rules)for(let j of rr[0])if(raw.includes(j))put(j,rr[1]);for(let x of raw.matchAll(/[一-龯々〆ヵヶ]{2,}|[ァ-ヶー]{3,}/g))if(x[0].length<=20&&!/^(処理|機能|情報|場合|対象|実行|使用|設定|本処理|本機能|以下|以上|記録|定義|テスト|コメント)$/.test(x[0]))put(x[0],'comment');
  for(let m of raw.matchAll(/\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\\n])*"/g)){let s=m[0];if(s[0]==='"'){s=s.slice(1,-1);if(s.length>=2&&s.length<=64&&!/[\\|~、]/.test(s))put(s,'comment')}phrases(s,'comment')}
  let flags=[];if(/\b(if|switch)\b/.test(code))flags.push('branch');if(/\b(for|while|do)\b/.test(code))flags.push('loop');if(/\breturn\b/.test(code))flags.push('return');
  let calls=[],writes=[],conditions=[];if(kind==='function'){let body=code.slice(code.indexOf('{')+1);let unique=(a,x,max)=>{if(a.length<max&&!a.includes(x))a.push(x)};for(let m of body.matchAll(/([A-Za-z_][A-Za-z0-9_:]*)\s*\(/g))if(!/^(if|for|while|switch|sizeof|alignof|return|catch|static_cast|dynamic_cast|reinterpret_cast|const_cast)$/i.test(m[1]))unique(calls,m[1],20);for(let m of body.matchAll(/([A-Za-z_][A-Za-z0-9_]*(\s*(\.|->)\s*[A-Za-z_][A-Za-z0-9_]*)*)\s*(\+=|-=|\*=|\/=|=[^=])/g))unique(writes,clean(m[1]),20);for(let m of body.matchAll(/\b(?:if|switch)\s*\(([^\r\n{}]{1,120})/g))unique(conditions,clean(m[1].split(')')[0]),10)}
  const line=i=>text.slice(0,i).split('\n').length;rows.push({id:'P'+String(rows.length+1).padStart(6,'0'),file,name,kind,start:line(a),end:line(Math.max(a,b-1)),actions:[...actions],concepts:[...concepts],flags,calls,writes,conditions,terms:[...map],excerpt:clean(raw).slice(0,800),code:raw});
 }
 for(let m of masked.matchAll(/[{};]/g)){let p=m.index,c=m[0];if(c==='{'){if(!active){let sig=masked.slice(prev,p).trim(),q=sig.match(/([A-Za-z_~][A-Za-z0-9_:~]*)\s*\([^{};]*\)\s*(?:(?:const|volatile|noexcept|override|final|mutable)\s*)*$/);if(q&&!/^(if|for|while|switch|catch|return)$/.test(q[1])){let fn=prev;while(/\s/.test(masked[fn]||'')&&fn<p)fn++;if(fn>last)add(last,fn,'file scope','scope');active={name:q[1],a:fn,depth}}}depth++;prev=p+1}else if(c==='}'){depth=Math.max(0,depth-1);if(active&&depth===active.depth){add(active.a,p+1,active.name,'function');active=null;last=p+1}prev=p+1}else prev=p+1}if(last<text.length)add(last,text.length,'file scope','scope');return rows
}
// User-entered terms are the sole source of searchable keywords.
function manualKeywords(text){let terms=new Map;for(let line of String(text).split(/\r\n?|\n/)){let k=norm(line);if(k&&!terms.has(k))terms.set(k,'concept')}return [...terms]}
function wholeSource(text,file,rules,terms=[]){text=text.replace(/\r\n?/g,'\n');let parts=sourceAnalyze(text,file,rules,false),collect=key=>[...new Set(parts.flatMap(p=>p[key]||[]))];return {id:'',file,name:'whole file',kind:'whole',start:1,end:text.split('\n').length,actions:collect('actions'),concepts:collect('concepts'),flags:collect('flags'),calls:collect('calls'),writes:collect('writes'),conditions:collect('conditions'),terms:terms.map(x=>[...x]),excerpt:clean(text).slice(0,800),code:text}}
function contains(t,k){let p=t.indexOf(k);if(!/^[a-z0-9_ ]+$/i.test(k))return p>=0;for(;p>=0;p=t.indexOf(k,p+1))if(!/[a-z0-9_]/i.test(t[p-1]||'')&&!/[a-z0-9_]/i.test(t[p+k.length]||''))return true;return false}
function findTermRange(raw,term){let fold='',pos=[];raw=String(raw);term=norm(term);if(!term)return null;for(let i=0;i<raw.length;i++){let c=raw[i];if(c==='\x07')continue;let f=c.replace(/[\uFF01-\uFF5E]/g,z=>String.fromCharCode(z.charCodeAt(0)-65248)).toLowerCase();if(/\s/.test(f)){if(fold.endsWith(' ')||!fold)continue;f=' '}for(let k of f){fold+=k;pos.push(i)}}let ascii=/^[a-z0-9_ ]+$/i.test(term);for(let p=fold.indexOf(term);p>=0;p=fold.indexOf(term,p+1)){if(ascii&&(/[a-z0-9_]/i.test(fold[p-1]||'')||/[a-z0-9_]/i.test(fold[p+term.length]||'')))continue;let a=pos[p],b=pos[p+term.length-1]+1;if(norm(raw.slice(a,b))===term)return [a,b]}return null}
function match(sources,index){let cache=index.filter(d=>d.type!=='toc'&&d.type!=='tocTitle').map(d=>[d,norm(d.text)]),out=[];for(let s of sources){let hits=0;for(let [d,t] of cache){let keys=s.terms.filter(([k])=>contains(t,k));if(!keys.length)continue;hits++;let score=keys.reduce((n,[,k])=>n+({identifier:3,comment:3,concept:3,action:2}[k]||1),0);out.push({source:s.id,doc:d.id,file:s.file,design:d.file,term:keys.map(x=>x[0]).join('、'),target:keys.map(x=>x[0]).sort((a,b)=>b.length-a.length)[0],score,status:keys.some(([,k])=>k!=='generic')?'candidate':'generic'})}if(!hits)out.push({source:s.id,doc:'',file:s.file,design:'',term:'',target:'',score:0,status:'unmatched'})}return out}
// Separate traceability candidate engine. It does NOT generate the user's search keywords.
const mapStop=new Set([...stop,...'namespace alignas alignof atomic thread_local constexpr consteval constinit noexcept override final mutable volatile explicit virtual friend operator concept requires register restrict union delegate event abstract async await partial yield params readonly unchecked checked interface internal sealed string object decimal dynamic var byte sbyte ushort ulong stackalloc fixed unsafe lock goto finally typeof default null nullref define include endif endifif static_cast dynamic_cast reinterpret_cast const_cast decltype typeid typename typedef noreturn bool true false return struct class public private protected main program method function procedure handler process execute executeall run init setup start stop reset update create destroy dispose handle data buffer error status module system sample test value address pointer count length result input output index flag send receive'.split(' ')]);
const baseName=f=>String(f).replace(/\\/g,'/').split('/').at(-1);
const foldedPath=f=>norm(f).replace(/\\/g,'/');
const splitName=s=>String(s).replace(/([A-Z]+)([A-Z][a-z])/g,'$1 $2').replace(/([a-z0-9])([A-Z])/g,'$1 $2').replace(/[^A-Za-z0-9]+/g,' ').toLowerCase().split(' ').filter(Boolean);
function hasFilename(hay,needle,baseOnly=false){let p=hay.indexOf(needle);for(;p>=0;p=hay.indexOf(needle,p+1)){if((!baseOnly||hay[p-1]!=='/')&&!/[a-z0-9_.-]/i.test(hay[p-1]||'')&&!/[a-z0-9_.-]/i.test(hay[p+needle.length]||''))return true}return false}
// Non-generic, literal source labels/comments are strong additional clues when unique.
function mappingLiteral(value){let k=norm(value);if(k.length<4||k.length>96||mapStop.has(k)||/^(?:初期化|異常処理|処理|設計|データ|戻り値|設定|判定|エラー|コメント|テスト|変数|定数|正常|情報|未設定|不明)$/.test(k)||/^[\d\s.,:+\-]+$/.test(k))return '';
 if(/[一-龯々ァ-ヶーぁ-ん\uFF66-\uFF9F]/.test(k))return k;
 if(/^[a-z][a-z0-9_]*$/i.test(k))return /[0-9_]/.test(k)||/[a-z][A-Z]/.test(value)?k:'';
 return /[a-z]{2}/i.test(k)&&(/[0-9_@#:/+|~()[\]-]/.test(k)||/\s+[a-z]/i.test(k))?k:'';
}
function sourceMappingInfo(s,rules){
 let raw=String(s.code||''),masked=raw.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g,m=>m.replace(/[^\n]/g,' ')),lines=masked.split('\n'),tokens=new Map,functions=new Map,literals=new Map,comments=[];
 for(let [n,line] of lines.entries())for(let m of line.matchAll(/[A-Za-z_][A-Za-z_0-9]*/g)){let k=norm(m[0]);if(k.length>=4&&!mapStop.has(k)&&!tokens.has(k)&&(/[A-Z]/.test(m[0].slice(1))||/[0-9_]/.test(m[0])))tokens.set(k,{value:m[0],line:n+1})}
 for(let part of sourceAnalyze(raw,s.file,new Map,false))if(part.kind==='function'){
  let name=part.name.split('::').at(-1),k=norm(name);if(k.length>=4&&!mapStop.has(k))functions.set(k,{value:name,line:part.start});
 }
 for(let m of raw.matchAll(/\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\\n])*"/g)){
  let line=raw.slice(0,m.index).split('\n').length,comment=m[0].startsWith('/');
  if(comment)comments.push({text:norm(m[0]),line});
  let values=comment?m[0].replace(/^\/\/|^\/\*|\*\/$/g,'').split(/\r?\n|\s+\/\s+/).map(x=>x.replace(/^\s*\*\s*/, '').trim()):[m[0].slice(1,-1)];
  for(let value of values){if(value.includes('\\'))continue;let k=mappingLiteral(value);if(k&&(!literals.has(k)||!comment))literals.set(k,{value,line,kind:comment?'commentTextEvidence':'literalEvidence'})}
 }
 // Require two separate dictionary terms from a file/function name, not a single generic match.
 let names=[{value:baseName(s.file).replace(/\.[^.]+$/,''),line:0},...functions.values()],signatures=[];
 for(let n of names){let components=[...new Set(splitName(n.value))],terms=components.map(k=>({key:k,rule:rules.get(k)})).filter(x=>x.rule&&x.rule[0].some(v=>norm(v).length>=2));
  for(let i=0;i<terms.length;i++)for(let j=i+1;j<terms.length;j++){let a=terms[i],b=terms[j];if(a.rule[1]!=='concept'&&b.rule[1]!=='concept')continue;let key=[a.key,b.key].sort().join('|');if(!signatures.some(x=>x.key===key))signatures.push({key,name:n.value,line:n.line,parts:[a.rule[0].map(norm),b.rule[0].map(norm)]})}
 }
 return {source:s,full:foldedPath(s.file),base:foldedPath(baseName(s.file)),tokens,functions,literals,comments,signatures};
}
function createChapterMapper(sourceNames,keywords=[],rules=new Map,evidenceLimit=Infinity){
 // Mapping-only supplemental vocabulary; never inserted into the manual search list.
 let added=dict('channel\tチャネル|チャンネル\tconcept\nconfigure\t設定|構成\taction\nconfiguration\t設定|構成\tconcept\ndevice\t装置|デバイス\tconcept\ndiagnostic\t診断\tconcept\nsensor\tセンサ|センサー\tconcept\ncontrol\t制御\tconcept\ntimer\tタイマ|タイマー\tconcept\ncommunication\t通信\tconcept\nnetwork\tネットワーク\tconcept');
 rules=new Map([...added,...rules]);let infos=[],bySource=new Map,symbolOwners=new Map,signatureOwners=new Map,baseOwners=new Map,keywordOwners=new Map,literalOwners=new Map;
 const own=(map,key,info)=>{let a=map.get(key)||new Set;a.add(info.source.file);map.set(key,a)};
 function addSource(s){let i=sourceMappingInfo(s,rules),raw=String(s.code||'');i.source={id:s.id,file:s.file};i.keywordLines=new Map;
  if(keywords.length){let full=norm(raw),lines=raw.split('\n');for(let [k] of keywords)if(k&&contains(full,k)){own(keywordOwners,k,i);i.keywordLines.set(k,lines.findIndex(x=>contains(norm(x),k))+1)}}
  infos.push(i);bySource.set(s.file,i);own(baseOwners,i.base,i);for(let k of new Set([...i.tokens.keys(),...i.functions.keys()]))own(symbolOwners,k,i);for(let k of i.literals.keys())own(literalOwners,k,i);for(let k of new Set([...i.tokens.keys(),...i.functions.keys()]))own(literalOwners,k,i);for(let sig of i.signatures)own(signatureOwners,sig.key,i)
 }
 const unique=(map,key)=>map.get(key)?.size===1?[...map.get(key)][0]:'';
 let chapters=[],sourceLinks=new Map(sourceNames.map(f=>[f,[]]));
 function mapDocument(file,rows){
  let actual=[],prefix=[],current=null,bodyStack=[];
  const headingNumber=n=>norm(n||'').replace(/[.)]+$/,'');
  const headingPathKey=(stack,level,name)=>{level=Math.max(1,Math.min(9,Number.isFinite(level)?Math.trunc(level):1));stack.length=level;stack[level-1]=norm(name);return stack.filter(Boolean).join('\x1f')};
  for(let d of rows){if(d.type==='toc'||d.type==='tocTitle')continue;if(d.type==='heading'){let level=d.headingLevel||headingNumber(d.headingNum).split('.').length||1;current={heading:d,path:headingPathKey(bodyStack,level,d.headingName||d.text),rows:[]};actual.push(current)}if(current)current.rows.push(d);else prefix.push(d)}
  let toc=rows.filter(d=>d.type==='toc'),entries=[];
  if(toc.length){
   // Match a TOC item to a unique body heading by exact normalized number/title,
   // or unique title when OOXML numbering exists only in the TOC.
   let tocStack=[];for(let d of toc){let num=headingNumber(d.tocNum),name=norm(d.tocName||d.text),path=headingPathKey(tocStack,d.tocLevel||1,name),byName=actual.filter(a=>norm(a.heading.headingName||a.heading.text)===name),compatible=byName.filter(a=>!num||!a.heading.headingNum||headingNumber(a.heading.headingNum)===num),exact=compatible.filter(a=>num&&headingNumber(a.heading.headingNum)===num),byPath=compatible.filter(a=>a.path===path),body=exact.length===1?exact[0]:byPath.length===1?byPath[0]:compatible.length===1?compatible[0]:null;
    entries.push({num:d.tocNum||'',name:d.tocName||d.text,label:d.text,level:d.tocLevel||1,origin:'tocOrigin',tocPage:d.tocPage||'',headingDoc:d.id,bodyDoc:body?.heading.id||'',rows:body?.rows||[],reason:body?'':'unresolvedHeading'})
   }
  }else if(actual.length)for(let a of actual){let d=a.heading;entries.push({num:d.headingNum||'',name:d.headingName||d.text,label:d.text,level:d.headingLevel||1,origin:'bodyOrigin',tocPage:'',headingDoc:d.id,bodyDoc:d.id,rows:a.rows,reason:''})}
  else entries.push({num:'',name:'',label:'',level:0,origin:rows.length?'wholeDocOrigin':'unreadableOrigin',tocPage:'',headingDoc:prefix[0]?.id||'',bodyDoc:prefix[0]?.id||'',rows:prefix,reason:rows.length?'noHeading':'unreadable'});
  for(let e of entries){
   let chapter={id:'C'+String(chapters.length+1).padStart(6,'0'),file,num:e.num,name:e.name,label:e.label,level:e.level,origin:e.origin,tocPage:e.tocPage,headingDoc:e.headingDoc,bodyDoc:e.bodyDoc,reason:e.reason,links:[]},edges=new Map;
   function add(info,kind,value,d,line=0,sourceValue=''){if(!info||!d||!value)return;let f=info.source.file,edge=edges.get(f);if(!edge){edge={source:info.source.id,file:f,evidence:[]};edges.set(f,edge)}
    let k=kind+'|'+norm(value)+'|'+norm(sourceValue);if(edge.evidence.some(x=>x.key===k))return;let item={key:k,kind,value,sourceValue,doc:d.id,location:d.loc||'',passage:d.text.length>evidenceLimit?d.text.slice(0,evidenceLimit)+'…':d.text,sourceLine:line};edge.evidence.push(item);
   }
   for(let d of e.rows){let text=norm(d.text),paths=foldedPath(d.text);
    if(/\.(?:c|cpp|cs|h|hpp)(?![a-z0-9_])/i.test(paths)){
     for(let i of infos){if(i.full!==i.base&&hasFilename(paths,i.full))add(i,'filePathEvidence',i.source.file,d);else if(unique(baseOwners,i.base)===i.source.file&&hasFilename(paths,i.base,true))add(i,'fileNameEvidence',baseName(i.source.file),d)}
    }
    for(let m of text.matchAll(/[a-z_][a-z_0-9]*/g)){let k=m[0],owner=unique(symbolOwners,k),i=bySource.get(owner);if(!i)continue;let fn=i.functions.get(k),token=i.tokens.get(k);if(fn)add(i,'functionEvidence',fn.value,d,fn.line,fn.value);else if(token)add(i,'identifierEvidence',token.value,d,token.line,token.value)}
    for(let i of infos)for(let [k,lit] of i.literals){if(unique(literalOwners,k)===i.source.file&&contains(text,k))add(i,lit.kind,lit.value,d,lit.line,lit.value)}
    for(let [k] of keywords){let i=bySource.get(unique(keywordOwners,k));if(i&&contains(text,k)){let line=i.keywordLines.get(k)||0;add(i,'specifiedEvidence',k,d,line,k)}}
    for(let i of infos)for(let sig of i.signatures){if(unique(signatureOwners,sig.key)!==i.source.file)continue;let matched=sig.parts.map(p=>p.find(k=>contains(text,k)));if(matched.every(Boolean)&&matched[0]!==matched[1])add(i,'nameConceptEvidence',matched.join(' + '),d,sig.line,sig.name)}
   }
   // The heading phrase itself may be copied verbatim into implementation comments.
   let title=norm(e.name||'');if(e.rows.length&&title.length>=4&&!/^(?:概要|目的|機能概要|設計概要|overview|purpose|design|summary|introduction|その他)$/i.test(title)){
    for(let i of infos){let c=i.comments.find(x=>contains(x.text,title));if(c)add(i,'commentEvidence',e.name,e.rows[0],c.line,e.name)}
   }
   let priority={filePathEvidence:0,fileNameEvidence:1,functionEvidence:2,identifierEvidence:3,literalEvidence:4,commentTextEvidence:5,commentEvidence:6,specifiedEvidence:7,nameConceptEvidence:8};
   // Prefer direct textual evidence. When it exists, a different file with
   // only generic translated-name overlap is not assigned to that chapter.
   let candidates=[...edges.values()],strong=candidates.some(x=>x.evidence.some(e=>e.kind!=='nameConceptEvidence'));
   chapter.suppressedNameOnly=strong?candidates.filter(x=>x.evidence.every(e=>e.kind==='nameConceptEvidence')).length:0;
   chapter.links=candidates.filter(x=>!strong||x.evidence.some(e=>e.kind!=='nameConceptEvidence')).sort((a,b)=>a.file.localeCompare(b.file)).map(edge=>({...edge,confidence:edge.evidence.every(e=>e.kind==='nameConceptEvidence')?'nameOnly':'direct',evidence:edge.evidence.sort((a,b)=>priority[a.kind]-priority[b.kind]).slice(0,5).map(({key,...ev})=>ev)}));
   for(let link of chapter.links)sourceLinks.get(link.file)?.push({chapter:chapter.id,file:chapter.file,num:chapter.num,name:chapter.name,label:chapter.label,origin:chapter.origin,headingDoc:chapter.headingDoc,confidence:link.confidence,evidence:link.evidence});
   chapters.push(chapter)
  }
 }
 function finish(){let reverse=sourceNames.map(file=>({file,source:bySource.get(file)?.source.id||'',readable:bySource.has(file),chapters:sourceLinks.get(file)||[]}));
 return {chapters,reverse}}
 return {addSource,mapDocument,finish};
}
function chapterTrace(sources,index,docNames,sourceNames,keywords=[],rules=new Map){let mapper=createChapterMapper(sourceNames,keywords,rules);for(let s of sources)mapper.addSource(s);for(let file of docNames)mapper.mapDocument(file,index.filter(d=>d.file===file));return mapper.finish()}

const api={createChapterMapper,chapterTrace,docText,docIndex,docxIndex,sourceAnalyze,wholeSource,manualKeywords,decodeSource,dict,norm,match,caption,heading,contains,findTermRange};if(typeof module!=='undefined')module.exports=api;g.TraceCore=api;
})(globalThis);
