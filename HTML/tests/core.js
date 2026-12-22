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
// MS-DOC: only the paragraph mark determines the paragraph properties.
// Map its logical position through the current CLX piece into the PAPX FKP.
// Keep the lookup lazy so a large document does not need a paragraph map.
function binaryParagraphs(w,tab,fib,clxBase,pieces,ccp){
 const v=D(w),t=D(tab),u=p=>t.getUint16(p,true),d=p=>t.getUint32(p,true);
 function pair(i){
  const p=fib+i*8;if(i>=v.getUint16(fib-2,true)||p+8>w.length)return null;
  const off=v.getUint32(p,true),len=v.getUint32(p+4,true);
  return len&&off+len<=tab.length?[off,off+len]:null
 }
 const bte=pair(13);if(!bte)return null;
 const [start,end]=bte,count=(end-start-4)/8;
 if(!Number.isInteger(count)||count<1)return null;
 // Decode only paragraph properties. Skip unrelated operands by their SPRA.
 function properties(a,p,limit){
  const val={},view=D(a);
  while(p+2<=limit){
   const op=view.getUint16(p,true);p+=2;
   let n=[1,1,2,4,2,2,0,3][op>>>13];
   if(!n){
    if(p>=limit)break;
    if(op===0xd608||op===0xd606){if(p+2>limit)break;n=1+view.getUint16(p,true)}
    else n=1+a[p]
   }
   if(p+n>limit)break;
   if(op===0x2640&&a[p]<=9)val.level=a[p]===9?0:a[p]+1;
   if(op===0x260a&&a[p]<9)val.ilvl=a[p];
   if(op===0x460b){let id=view.getUint16(p,true);val.numId=id===2047?'0':String(id>0xf801?0x10000-id:id)}
   if(op===0x4600)val.style=view.getUint16(p,true);
   p+=n
  }
  return val
 }
 const styles=[],cache=new Map;
 function readStyles([a,z]){
  if(a+6>z)return;
  const total=u(a+2),base=u(a+4);if(base<10||u(a)<4)return;
  let p=a+2+u(a);
  for(let i=0;i<total&&p+2<=z;i++){
   let len=u(p);p+=2;const q=p;p+=len;
   if(p>z)break;if(len<base+2||(u(q+2)&15)!==1)continue;
   const sti=u(q)&4095,st={parent:u(q+2)>>>4};
   styles[i]=st;
   if(sti>=1&&sti<=9)st.level=sti;
   if(sti>=19&&sti<=27)st.tocLevel=sti-18;
   const name=q+base,upx=name+4+2*u(name);
   if(upx>p)continue;
   const label=norm(dec(tab.subarray(name+2,upx-2),'utf-16le')).match(/^(heading|見出し|toc|目次)[ _-]*([1-9])$/);
   if(label)st[/^(toc|目次)$/.test(label[1])?'tocLevel':'level']=+label[2];
   if((u(q+4)&15)&&upx+2<=p&&u(upx)>=2&&upx+2+u(upx)<=p)
    Object.assign(st,properties(tab,upx+4,upx+2+u(upx)))
  }
 }
 if(pair(1))readStyles(pair(1));
 function style(id){
  if(cache.has(id))return cache.get(id);
  const chain=[],seen=new Set;
  for(let i=id;styles[i]&&!seen.has(i)&&chain.length<64;i=styles[i].parent){seen.add(i);chain.unshift(styles[i])}
  const st=Object.assign({},...chain);cache.set(id,st);return st
 }
 // Convert binary list definitions to the same level model as DOCX.
 function readLists([a,z],[b,y]){
  if(a+2>z||b+4>y)return;
  const n=u(a),m=d(b);let p=a+2+28*n,q=b+4+16*m;
  if(!n||!m||p>z||q>y||n>0x7fe||m>0x7fe)return;
  const node=(n,a={},c=[])=>({n,a,c}),val=(n,v)=>node(n,{val:String(v)}),nodes=[];
  const formats={0:'decimal',1:'upperRoman',2:'lowerRoman',3:'upperLetter',4:'lowerLetter',14:'decimalFullWidth',22:'decimalZero',23:'bullet'};
  function level(pos,limit,i,styleId){
   if(pos+30>limit)return null;
   const x=pos+28+tab[pos+25]+tab[pos+24];if(x+2>limit)return null;
   const next=x+2+2*u(x);if(next>limit)return null;
   const text=dec(tab.subarray(x+2,next),'utf-16le').replace(/[\x00-\x08]/g,k=>'%'+(k.charCodeAt(0)+1));
   const c=[val('start',d(pos)),val('numFmt',formats[tab[pos+4]]||'none'),val('lvlText',text)];
   if(styleId<4095)c.push(val('pStyle',styleId));
   const props=properties(tab,pos+28,pos+28+tab[pos+25]);
   if(props.level)c.push(node('pPr',{},[val('outlineLvl',props.level-1)]));
   if(tab[pos+5]&4)c.push(node('isLgl'));
   if(tab[pos+5]&8)c.push(val('lvlRestart',0));
   return [node('lvl',{ilvl:String(i)},c),next]
  }
  for(let j=0;j<n;j++){
   const f=a+2+j*28,levels=[];
   for(let i=0;i<(tab[f+26]&1?1:9);i++){
    let l=level(p,tab.length,i,u(f+8+2*i));if(!l)return;
    levels.push(l[0]);p=l[1]
   }
   nodes.push(node('abstractNum',{abstractNumId:String(d(f))},levels))
  }
  for(let j=0;j<m;j++){
   const f=b+4+j*16,c=[val('abstractNumId',d(f))];q+=4;
   for(let k=0;k<tab[f+12];k++){
    if(q+8>y)return;
    const flags=tab[q+4],i=flags&15,ov=[];const value=d(q);q+=8;
    if(flags&32){let l=level(q,y,i);if(!l)return;ov.push(l[0]);q=l[1];if(flags&16)ov.push(val('startOverride',l[0].c[0].a.val))}
    else if(flags&16)ov.push(val('startOverride',value));
    c.push(node('lvlOverride',{ilvl:String(i)},ov))
   }
   nodes.push(node('num',{numId:String(j+1)},c))
  }
  return wordNumbering(node('numbering',{},nodes),{})
 }
 let number;
 function find(view,base,n,value){
  let lo=0,hi=n;
  if(value<view.getUint32(base,true)||value>=view.getUint32(base+4*n,true))return -1;
  while(lo+1<hi){const mid=Math.floor((lo+hi)/2);if(view.getUint32(base+4*mid,true)<=value)lo=mid;else hi=mid}
  return lo
 }
 return cp=>{
  const i=find(t,clxBase,pieces,Math.min(cp,ccp-1));if(i<0)return;
  const raw=d(clxBase+4*(pieces+1)+i*8+2),offset=raw&0x3fffffff,delta=Math.min(cp,ccp-1)-d(clxBase+4*i);
  const fc=raw&0x40000000?offset/2+delta:offset+2*delta;
  const page=find(t,start,count,fc);if(page<0)return;
  const base=(d(start+4*(count+1+page))&0x3fffff)*512,n=w[base+511];
  if(!n||n>29)return;
  const run=find(v,base,n,fc);if(run<0)return;
  let p=base+2*w[base+4*(n+1)+13*run];
  if(p<base+4+17*n||p>=base+511)return;
  const cb=w[p++],size=cb?2*cb-1:2*w[p++];
  if(size<2||p+size>base+511)return;
  const direct=properties(w,p+2,p+size),id=direct.style??v.getUint16(p,true);
  const st={...style(id),...direct,ids:direct.ilvl===undefined?[String(id)]:[]};
  let numLabel='';
  if(st.numId&&st.numId!=='0'){
   if(number===undefined)number=(pair(73)&&pair(74)&&readLists(pair(73),pair(74)))||null;
   if(number)numLabel=number({c:[]},st)
  }
  if(!st.level&&!st.tocLevel&&!numLabel)return;
  return {level:st.level||0,tocLevel:st.tocLevel||0,numLabel,listItem:!st.level&&!!numLabel}
 }
}
function* docTextChunks(bytes,paragraphs){
 const get=cfb(bytes),w=get('WordDocument'),v=D(w),flags=v.getUint16(10,true);
 if(v.getUint16(0,true)!==0xa5ec||flags&0x0100||flags&0x8000)throw Error('Encrypted or unsupported DOC');
 const tab=get(flags&0x0200?'1Table':'0Table'),t=D(tab),csw=v.getUint16(32,true),lwpos=34+2*csw,cslw=v.getUint16(lwpos,true),lw=lwpos+2,ccp=v.getUint32(lw+12,true),fcpos=lw+4*cslw+2,clx=v.getUint32(fcpos+33*8,true),lcb=v.getUint32(fcpos+33*8+4,true);
 if(!lcb||clx+lcb>tab.length)throw Error('DOC piece table not found');let p=clx;
 while(p<clx+lcb&&tab[p]===1)p+=3+t.getUint16(p+1,true);
 if(tab[p]!==2)throw Error('DOC piece table invalid');let len=t.getUint32(p+1,true),n=(len-4)/12,b=p+5;if(!Number.isInteger(n)||n<1||b+len>tab.length)throw Error('DOC piece count invalid');
 if(paragraphs)paragraphs.at=binaryParagraphs(w,tab,fcpos,b,n,ccp);
 for(let i=0;i<n;i++){let cp=t.getUint32(b+i*4,true),end=Math.min(ccp,t.getUint32(b+(i+1)*4,true));if(cp>=ccp)break;let cnt=end-cp,fc=t.getUint32(b+4*(n+1)+i*8+2,true),compressed=!!(fc&0x40000000);fc&=0x3fffffff;if(compressed)fc/=2;let endoff=fc+cnt*(compressed?1:2);if(endoff>w.length||cnt<0)throw Error('DOC piece range invalid');let decoder=new TextDecoder(compressed?'windows-1252':'utf-16le');for(let off=fc;off<endoff;off+=65536){let chunk=decoder.decode(w.subarray(off,Math.min(endoff,off+65536)),{stream:true});if(chunk)yield chunk}let rest=decoder.decode();if(rest)yield rest}
}
function docText(bytes){return [...docTextChunks(bytes)].join('')}
function decodeSource(bytes){let a=U8(bytes);if(a[0]===255&&a[1]===254)return dec(a,'utf-16le');if(a[0]===254&&a[1]===255)return dec(a,'utf-16be');try{return new TextDecoder('utf-8',{fatal:true}).decode(a)}catch{return dec(a,'shift_jis')}}
function xml(s){ // small non-validating XML parser, ignores DTDs, preserves text
 const root={n:'#',a:{},c:[]},stack=[root],entity=x=>x.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi,(_,k)=>k[0]==='#'?String.fromCodePoint(k[1]==='x'?parseInt(k.slice(2),16):+k.slice(1)):({amp:'&',lt:'<',gt:'>',quot:'"',apos:"'"}[k]||''));
 const re=/<\?[^]*?\?>|<!--[^]*?-->|<![^>]*>|<\/?[\w:.-]+(?:\s+(?:[^"'<>]|"[^"]*"|'[^']*')*)?\s*\/?>|[^<]+/g;
 for(const m of s.matchAll(re)){let x=m[0];if(x.startsWith('<?')||x.startsWith('<!'))continue;if(x.startsWith('</')){if(stack.length>1)stack.pop();continue}if(x.startsWith('<')){let name=x.match(/^<([\w:.-]+)/)[1],a={};for(const z of x.matchAll(/([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g))a[z[1].split(':').pop()]=entity(z[2]??z[3]);let node={n:name.split(':').pop(),a,c:[]};stack.at(-1).c.push(node);if(!x.endsWith('/>'))stack.push(node)}else if(x)stack.at(-1).c.push(entity(x))}
 return root;
}
const kids=(n,k)=>n?.c.filter(x=>typeof x==='object'&&x.n===k)||[],child=(n,k)=>kids(n,k)[0],walk=(n,k)=>{let r=[];for(let c of n?.c||[])if(typeof c==='object'){if(c.n===k)r.push(c);r.push(...walk(c,k))}return r},txt=n=>n?.c.map(c=>typeof c==='string'?c:txt(c)).join('')||'';
function ptextRaw(p,logicalLines=false){let r='';function f(n){if(n.n==='t')r+=txt(n);else if(n.n==='tab')r+='\t';else if(n.n==='br'||n.n==='cr')r+=logicalLines?'\n':' ';else if(n.n!=='drawing'&&n.n!=='pict'&&n.n!=='instrText')for(let c of n.c)if(typeof c==='object')f(c)}f(p);return r}
function ptext(p){return clean(ptextRaw(p))}
// Keep the exact width of parentheses and digits in fourth-level labels.
// A closing parenthesis is part of the printed number, even without a space.
const rightNumber=n=>/^[０-９0-9]+[）)]$/.test(n||'');
function rightHeading(t){
 const m=t.match(/^([０-９0-9]+[）)])\s*(.*)$/);
 return m?{level:4,num:m[1],name:m[2]}:null;
}
const fourthNumber=n=>rightNumber(n)||/^(?:（[０-９0-9]+）|\([０-９0-9]+\))$/.test(n||'');
function heading(t,level=0){
 const right=rightHeading(t);if(right)return right;
 if(!level||level===4){
  const p=t.match(/^(（[０-９0-9]+）|\([０-９0-9]+\))\s*(\S.*)$/);
  if(p)return {level:4,num:p[1],name:p[2]};
 }
 let m=t.match(/^([０-９0-9]+(?:[.．][０-９0-9]+)*[.)．]?)\s+(.+)$/);if(m&&(level||t.length<=100))return {level:level||norm(m[1]).replace(/[.)]$/,'').split('.').length,num:m[1],name:m[2]};m=t.match(/^(第[0-9０-９一二三四五六七八九十]+[章节節])\s*(.+)$/);if(m)return {level:level||1,num:m[1],name:m[2]};return level?{level,num:'',name:t}:null}
function caption(t){let m=norm(t).match(/^(表|図|table|figure|fig\.)\s*([0-9]+(?:[.\-－–―][0-9a-z]+)*[a-z]?)\s*[:：.．)）\-－]?\s*/);if(!m)return null;let name=t.slice(m[0].length).trim();if(/^(を|に|の|へ|は|が|参照)/.test(name))return null;let kind=/^(表|table)$/.test(m[1])?'table':'figure';return {kind,num:(kind==='table'?'表':'図')+m[2],name}}
// Preserve visible TOC labels and page references separately from body headings.
const tocTitle=t=>/^(?:目\s*次|table of contents|contents)$/i.test(clean(t));
function tocEntry(raw,level=0,explicit=false){
 let label=String(raw).trim(),page='',m=label.match(/(?:\t+|\.{2,}|…+|·{2,}|・{2,})\s*([0-9０-９]+|[ivxlcdm]+)\s*$/i);
 if(m){page=m[1];label=label.slice(0,m.index).trim()}else if(!explicit)return null;
 label=clean(label);if(!label||tocTitle(label))return null;
 let h=heading(label,level);return {label,num:h?.num||'',name:h?.name??label,level:h?.level||level||1,page};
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
 // Resolve collisions within this document before building paths or attaching
 // captions. Repeated list labels (1), 1) have local scope, not chapter scope.
 const explicitNumbers=new Set;
 for(const b of blocks){
  if(!b.level||b.toc||b.tocTitle||b.type==='table')continue;
  const h=blockHeading(b);
  if(h?.num&&!fourthNumber(h.num))explicitNumbers.add(normNum(h.num));
 }
 let underThird=false,names=new Map,legacyTitles=new Set(legacy?toc.map(t=>norm(t.name)):[]);
 for(let b of blocks){if(b.type==='table'||b.toc||b.tocTitle||caption(b.text))continue;
  const h=blockHeading(b,underThird);
  if(h&&!b.level&&h.num&&!fourthNumber(h.num)&&explicitNumbers.has(normNum(h.num)))continue;
  if(h){b.h=h;if(h.level<=4)underThird=h.level===3||(underThird&&h.level===4&&fourthNumber(h.num))}
  if(b.listItem)continue;
  if(legacyTitles.size){let n=norm(b.text);if(legacyTitles.has(n)){if(!names.has(n))names.set(n,[]);names.get(n).push(b)}}}
 // Some binary DOC paragraphs have no usable paragraph properties.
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
// Keep explicit soft breaks between numbered items. Do not split arbitrary
// wrapped paragraphs or convert table contents into outline headings.
function numberedLines(b){
 const raw=b.bodyRaw??b.raw;
 if(b.type==='table'||b.tocLevel||b.tocField||!raw||!/[\n\v]/.test(raw))return [b];
 const lines=raw.split(/[\n\v]/);
 if(!lines.some(x=>rightHeading(clean(x)))&&!rightNumber(b.numLabel))return [b];
 let first=true,result=[];
 for(const line of lines){
  const text=clean(line);if(!text)continue;
  result.push({...b,raw:line,bodyRaw:line,text,...(first?{}:{level:0,listItem:false,numLabel:''})});
  first=false
 }
 return result;
}
function paragraphsToIndex(blocks,file,legacy=false){blocks=blocks.flatMap(numberedLines);markToc(blocks);resolveHeadings(blocks,legacy);let stack=[],idx=[],seq=0,tableNum=0;let head=()=>{let h=stack.filter(Boolean),a=h.at(-1)||{};return {headingNum:a.num||'',headingName:a.name||'',headingPath:h.map(x=>[x.num,x.name].filter(Boolean).join(' ')).join(' > ')}};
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
  function level(l,base={}){return {outline:integer(val(child(l,'pPr'),'outlineLvl'),base.outline),start:integer(val(l,'start'),base.start??0),format:val(l,'numFmt')??base.format??'decimal',text:val(l,'lvlText')??base.text,style:val(l,'pStyle')??base.style,restart:integer(val(l,'lvlRestart'),base.restart),legal:child(l,'isLgl')? !['0','false','off'].includes(val(l,'isLgl')):base.legal}}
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
  let direct=integer(val(pr,'ilvl'),undefined),linkedId=st.ids.find(id=>[...levels.values()].some(l=>l.style===id)),linked=linkedId?[...levels].filter(([,l])=>l.style===linkedId):[];let i=direct??(linked.length===1?linked[0][0]:st.ilvl??0),l=levels.get(i);if(!l)return '';
  // Word may store the paragraph outline on the numbering level itself.
  if(!st.level&&Number.isInteger(l.outline)&&l.outline>=0&&l.outline<=8)st.level=l.outline+1;
  if(l.start===null||l.start===undefined)return '';
  let c=counters.get(id)||new Map;counters.set(id,c);c.set(i,c.has(i)?c.get(i)+1:l.start);
  for(let [j,v] of levels)if(j>i){let restart=v.restart===undefined?j:v.restart;if(restart!==0&&restart!==null&&restart<=j&&i<restart)c.delete(j)}
  if(!l.text||!/%[1-9]/.test(l.text)||['bullet','none'].includes(l.format))return '';
  let valid=true,label=l.text.replace(/%([1-9])/g,(_,n)=>{let j=+n-1,v=levels.get(j);if(!v||j>i){valid=false;return ''}let x=format(c.get(j)??v.start,l.legal?'decimal':v.format);if(x===null){valid=false;return ''}return x});
  return valid?label.trim():''
 }
}
async function docxProperties(read){
 let styles=await read('word/styles.xml'),styleMap={};for(let s of walk(styles,'style')){let pr=child(s,'pPr'),o=child(pr,'outlineLvl'),nm=child(s,'name')?.a.val||'',id=s.a.styleId,np=child(pr,'numPr');let h=norm(nm+' '+id).match(/(?:heading|見出し)[ _-]*([1-9])/i),toc=(nm+' '+id).match(/(?:toc|目次)[ _-]*([1-9])/i);styleMap[id]={level:o?+o.a.val+1:h?+h[1]:0,toc:toc?+toc[1]:0,parent:child(s,'basedOn')?.a.val,numId:child(np,'numId')?.a.val,ilvl:child(np,'ilvl')?+child(np,'ilvl').a.val:undefined}}
 function style(p){let pr=child(p,'pPr'),o=child(pr,'outlineLvl'),id=child(pr,'pStyle')?.a.val,level=o?+o.a.val+1:0,toc=0,numId,ilvl,ids=[];for(let n=0;id&&n<20;n++){ids.push(id);let m=String(id).match(/^(?:toc|目次)[ _-]*([1-9])$/i);if(m)toc=+m[1];let s=styleMap[id];if(!s){const h=String(id).match(/^(?:heading|見出し)[ _-]*([1-9])$/i);if(h)level||=+h[1];break}level||=s.level;toc||=s.toc;numId??=s.numId;ilvl??=s.ilvl;id=s.parent}return {level,toc,numId,ilvl,ids}}
 return {style,number:wordNumbering(await read('word/numbering.xml'),styleMap)}
}
async function docxIndex(bytes,file,ziplib){
 let z=await ziplib.loadAsync(bytes),read=async n=>z.file(n)?xml(await z.file(n).async('string')):null,root=await read('word/document.xml');if(!root)throw Error('Missing document.xml');
 let {style,number}=await docxProperties(read),body=walk(root,'body')[0],blocks=[];
 function visit(b,withinToc=false){if(b.n==='p'){let raw=ptextRaw(b),text=clean(raw),st=style(b),numLabel=number(b,st);if(text)blocks.push({text,raw,bodyRaw:ptextRaw(b,true),level:st.level,tocLevel:st.toc,tocField:withinToc,numLabel,listItem:!st.level&&!!(child(child(b,'pPr'),'numPr')||st.numId)})}
 else if(b.n==='tbl'){let cells=[];kids(b,'tr').forEach((r,ri)=>kids(r,'tc').forEach((c,ci)=>{for(let p of walk(c,'p'))number(p,style(p));let t=kids(c,'p').map(ptext).filter(Boolean).join(' ');if(t)cells.push({text:t,row:ri+1,col:ci+1})}));blocks.push({type:'table',cells})}
 else if(b.n==='sdt'){let props=child(b,'sdtPr'),gallery=walk(props,'docPartGallery').map(x=>x.a.val||'').join(' '),content=child(b,'sdtContent');for(let c of content?.c||[])if(typeof c==='object')visit(c,withinToc||/table of contents|目次/i.test(gallery))}
 else if(b.n==='customXml')for(let c of b.c||[])if(typeof c==='object')visit(c,withinToc)}
 for(let b of body?.c||[])if(typeof b==='object')visit(b);
 return paragraphsToIndex(blocks,file);
}
function docIndex(bytes,file){return paragraphsToIndex([...legacyBlocks(bytes)],file,true)}
// Tokenize XML across decompression chunk boundaries, without constructing a
// document-wide XML tree. Only one paragraph or table row is materialized.
async function* xmlChunkTokens(chunks){
 let decoder=new TextDecoder(),buffer='';
 function* take(final=false){while(buffer.length){if(buffer[0]!=='<'){let p=buffer.indexOf('<');if(p<0){yield buffer;buffer='';break}yield buffer.slice(0,p);buffer=buffer.slice(p);continue}
   let end=-1;if(buffer.startsWith('<!--')){let i=buffer.indexOf('-->');if(i>=0)end=i+3}else if(buffer.startsWith('<?')){let i=buffer.indexOf('?>');if(i>=0)end=i+2}else if(buffer.startsWith('<![CDATA[')){let i=buffer.indexOf(']]>');if(i>=0)end=i+3}else{let quote='';for(let i=1;i<buffer.length;i++){let c=buffer[i];if(quote){if(c===quote)quote=''}else if(c==='"'||c==="'")quote=c;else if(c==='>'){end=i+1;break}}}
   if(end<0){if(final)throw Error('Truncated document XML');break}yield buffer.slice(0,end);buffer=buffer.slice(end)
  }}
 for await(let bytes of chunks){buffer+=decoder.decode(bytes,{stream:true});yield* take()}buffer+=decoder.decode();yield* take(true)
}
async function* docxBlocks(blob,ziplib){
 let z=await ziplib.loadBlob(blob),entry=z.file('word/document.xml');if(!entry)throw Error('Missing document.xml');let read=async n=>z.file(n)?xml(await z.file(n).async('string')):null,{style,number}=await docxProperties(read),path=[],sdt=[],capture=null,table=null,tableNum=0,seenBody=false;
 function block(c){let node=xml(c.parts.join('')).c.find(x=>typeof x==='object');if(!node)return null;
  if(c.name==='p'){let raw=ptextRaw(node),text=clean(raw),st=style(node),numLabel=number(node,st);return text?{text,raw,bodyRaw:ptextRaw(node,true),level:st.level,tocLevel:st.toc,tocField:c.toc,numLabel,listItem:!st.level&&!!(child(child(node,'pPr'),'numPr')||st.numId)}:null}
  let cells=[];kids(node,'tc').forEach((cell,ci)=>{for(let p of walk(cell,'p'))number(p,style(p));let parts=walk(cell,'p').map(ptext).filter(Boolean),text=kids(cell,'p').map(ptext).filter(Boolean).join(' ');if(parts.length)cells.push({text,parts,row:c.row,col:ci+1})});return {type:'table',tableOrdinal:c.table,cells}
 }
 for await(let token of xmlChunkTokens(entry.chunks())){
  let close=token.match(/^<\/([\w:.-]+)\s*>$/),open=!close&&token.match(/^<([\w:.-]+)(?:\s|\/?>)/),self=open&&token.endsWith('/>'),name=(close||open)?.[1].split(':').pop(),parent=path.at(-1),inBody=path.includes('body');
  if(capture)capture.parts.push(token);
  if(open&&!capture){
   if(name==='body')seenBody=true;
   if(inBody&&name==='sdt'&&['body','sdtContent','customXml'].includes(parent))sdt.push({depth:path.length,toc:false});
   if(name==='docPartGallery'&&sdt.length&&/table of contents|目次/i.test(token))sdt.at(-1).toc=true;
   if(inBody&&name==='tbl'&&!table&&['body','sdtContent','customXml'].includes(parent))table={depth:path.length,ordinal:++tableNum,row:0};
   if(inBody&&name==='p'&&!table&&['body','sdtContent','customXml'].includes(parent))capture={name,depth:path.length,parts:[token],toc:sdt.some(x=>x.toc)};
   else if(table&&name==='tr'&&parent==='tbl'&&path.length===table.depth+1)capture={name,depth:path.length,parts:[token],table:table.ordinal,row:++table.row};
  }
  if(open&&!self)path.push(name);
  if(close){if(path.at(-1)!==name)throw Error('Unbalanced document XML');path.pop()}
  if(capture&&((close&&name===capture.name&&path.length===capture.depth)||(self&&name===capture.name&&path.length===capture.depth))){let c=capture;capture=null;let b=block(c);if(b)yield b}
  if(!capture&&table&&((close&&name==='tbl'&&path.length===table.depth)||(self&&name==='tbl'&&path.length===table.depth))){if(!table.row)yield {type:'table',tableOrdinal:table.ordinal,cells:[]};table=null}
  if(!capture&&sdt.length&&((close&&name==='sdt'&&path.length===sdt.at(-1).depth)||(self&&name==='sdt'&&path.length===sdt.at(-1).depth)))sdt.pop()
 }
 if(path.length||capture||!seenBody)throw Error('Missing or incomplete DOCX body')
}
// Legacy DOC streams decoded text from piece-table chunks. The packed CFB
// container and its binary streams still require one file's byte buffers.
function* legacyBlocks(bytes){
 const paragraphs={};
 let cells=[],row=1,col=1,part='',table=false,fields=[],partToc=false,partStart=0,pos=0,prevCR=false,tableOrdinal=0;
 function* flushTable(){if(cells.length)yield {type:'table',cells,tableOrdinal:++tableOrdinal,page:''};cells=[];row=1;col=1;table=false}
 function* flushPart(i){let text=clean(part);if(text)yield {text,raw:part,loc:'character '+partStart,page:'',tocField:partToc,...paragraphs.at?.(i)};part='';partToc=false;partStart=i+1}
 function* process(c,i){
  if(prevCR){prevCR=false;if(c!=='\x07'){if(table)yield* flushTable();yield* flushPart(i-1)}}
  if(c==='\x13'){fields.push({code:'',result:false,toc:false});return}
  if(c==='\x14'&&fields.length){let f=fields.at(-1);f.toc=/^\s*TOC(?:\s|$)/i.test(f.code);f.result=true;return}
  if(c==='\x15'&&fields.length){fields.pop();return}
  if(fields.some(f=>!f.result)){fields.at(-1).code+=c;return}
  if(fields.some(f=>f.toc))partToc=true;
  if(c==='\x07'){table=true;let t=clean(part);if(t){cells.push({text:t,row,col});col++}else if(col>1){row++;col=1}part='';partToc=false;partStart=i+1;return}
  if(c==='\r'){prevCR=true;return}
  if(c==='\x0c'){if(table)yield* flushTable();yield* flushPart(i);return}
  if(!['\x13','\x14','\x15','\x01','\x08'].includes(c))part+=c
 }
 for(let chunk of docTextChunks(bytes,paragraphs))for(let i=0;i<chunk.length;i++)yield* process(chunk[i],pos++);
 if(prevCR){if(table)yield* flushTable();yield* flushPart(pos-1)}else{if(table)yield* flushTable();yield* flushPart(pos)}
}
async function* taggedDocumentBlocks(blob,file,ziplib){
 let blocks=/\.docx$/i.test(file)?docxBlocks(blob,ziplib):legacyBlocks(new Uint8Array(await blob.arrayBuffer())),scanning=false,pending=null,ordinal=0;
 for await(const block of blocks)for(let b of numberedLines(block)){b.ordinal=++ordinal;
  if(b.type==='table'){if(pending){yield pending;pending=null}scanning=false;yield b;continue}
  if(tocTitle(b.text)){if(pending)yield pending;pending=b;scanning=true;continue}
  let entry=tocEntry(b.raw??b.text,b.tocLevel||0,!!(b.tocLevel||b.tocField));
  if(entry&&(scanning||b.tocLevel||b.tocField)){if(pending){pending.tocTitle=true;yield pending;pending=null}b.toc=entry;yield b;continue}
  if(pending){yield pending;pending=null}scanning=false;yield b
 }
 if(pending)yield pending
}
// Cross-references are body content, even when the target is in another book.
// A real Word heading takes precedence. Keep titles such as メモリ参照.
function chapterReference(t){
 if(!t.includes('参照'))return false;
 const line=norm(t);
 return /^(?:[0-9]+(?:\.[0-9]+)*\.? |第[0-9一二三四五六七八九十]+[章节節])/.test(line)
  && /(?: |を *|[(「『【] *|[」』】)] *)参照(?:のこと|すること|する|ください|してください|願います|されたい|の事)?[。.!！)」』】 ]*$/.test(line);
}
function blockHeading(b,underThird=false){
 if(b.type==='table'||b.toc||b.tocTitle||caption(b.text))return null;
 if(!b.level&&chapterReference(b.text))return null;
 // Unstyled numeric lists are eligible only below a third-level heading.
 // Circled and lettered sub-lists remain body paragraphs.
 // Both ordinary Word numbering and manually typed labels are common.
 if(rightNumber(b.numLabel))return {level:4,num:b.numLabel,name:b.text};
 const right=rightHeading(b.text);if(right)return right;
 const autoFourth=fourthNumber(b.numLabel);
 if(b.listItem&&!(underThird&&autoFourth))return null;
 let h=!b.level&&underThird&&autoFourth?{level:4,num:b.numLabel,name:b.text}:heading(b.text,b.level||0);
 if(!h||h.level<1||h.level>9)return null;
 if(!b.level&&fourthNumber(h.num)&&(!underThird||b.text.length>100||/[。！？]|(?:する|行う|した|します|である|です|される|となる|してください)(?:\s|$)/.test(h.name)))return null;
 return b.numLabel?{...h,num:b.numLabel,name:b.text}:h
}
function documentRow(file,b,head,id,extra={}){let cap=caption(b.text||'');return {id,file,text:b.text||'',type:b.toc?'toc':b.tocTitle?'tocTitle':b.type==='cell'?'cell':cap?(cap.kind==='table'?'tableCaption':'figureCaption'):b.h?'heading':'body',loc:b.loc||('paragraph '+b.ordinal),headingNum:head?.num||'',headingName:head?.name||'',headingPath:[head?.num,head?.name].filter(Boolean).join(' '),tableNum:cap?.kind==='table'?cap.num:'',tableName:cap?.kind==='table'?cap.name:'',figureNum:cap?.kind==='figure'?cap.num:'',figureName:cap?.kind==='figure'?cap.name:'',...(b.h?{headingLevel:b.h.level}:{}),...extra}}
// The first pass keeps only TOC entries and heading metadata. A second pass
// yields each chapter in body order; the plan preserves the original TOC order.
// Legacy TOC-only headings need a metadata-only exact-title pass first.
async function scanDocumentPlan(blob,file,ziplib,prefix='D',check=()=>{},wantCaptions=false){
 let legacy=/\.doc$/i.test(file),meta=[],first=null,total=0,captionRows=[],underThird=false;
 for await(let b of taggedDocumentBlocks(blob,file,ziplib)){if(b.ordinal%512===0){await new Promise(r=>setTimeout(r,0));check()}total=Math.max(total,b.ordinal);if(!first&&!b.toc&&!b.tocTitle&&(b.text||b.cells?.[0]?.text))first={ordinal:b.ordinal,text:(b.text||b.cells[0].text).slice(0,800),loc:b.loc};const h=blockHeading(b,underThird);if(h&&h.level<=4)underThird=h.level===3||(underThird&&h.level===4&&fourthNumber(h.num));if(b.toc||b.tocTitle||h)meta.push(b);if(wantCaptions&&!b.toc&&!b.tocTitle){for(let text of b.type==='table'?b.cells.map(c=>c.text):[b.text]){let cap=caption(text||'');if(cap)captionRows.push({ordinal:b.ordinal,...cap})}}}
 if(legacy&&meta.some(b=>b.toc)){let titles=new Set(meta.filter(b=>b.toc?.num).map(b=>norm(b.toc.name))),seen=new Set(meta.map(b=>b.ordinal)),counts=new Map;
  for await(let b of taggedDocumentBlocks(blob,file,ziplib)){if(b.ordinal%512===0){await new Promise(r=>setTimeout(r,0));check()}if(b.type!=='table'&&!b.toc&&!b.tocTitle&&titles.has(norm(b.text))){let key=norm(b.text),n=counts.get(key)||0;counts.set(key,n+1);if(n<2&&!seen.has(b.ordinal))meta.push(b)}}
  meta.sort((a,b)=>a.ordinal-b.ordinal)
 }
 resolveHeadings(meta,legacy);
 let headings=new Map(meta.filter(b=>b.h).map(b=>[b.ordinal,b.h])),metaRows=[],id=b=>prefix+':'+b.ordinal;
 for(let b of meta){if(b.toc)metaRows.push(documentRow(file,{...b,text:b.toc.label},null,id(b),{tocNum:b.toc.num,tocName:b.toc.name,tocLevel:b.toc.level,tocPage:b.toc.page}));else if(b.h)metaRows.push(documentRow(file,b,b.h,id(b)))}
 if(!metaRows.length&&first)metaRows.push(documentRow(file,first,null,id(first)));
 let plan=documentEntries(metaRows).map(({rows,...e})=>e);
 // In the matching CSV, use the document's outline in body order. A partial
 // or outdated table of contents must not hide explicit Word headings.
 if(wantCaptions&&meta.some(b=>b.toc)&&meta.some(b=>b.h&&b.level)){
  const pages=new Map(plan.filter(e=>e.bodyDoc&&e.tocPage).map(e=>[e.bodyDoc,e.tocPage]));
  plan=documentEntries(metaRows.filter(r=>r.type==='heading')).map(({rows,...e})=>({...e,tocPage:pages.get(e.bodyDoc)||''}));
 }
 return {plan,headings,total,id,captionRows}
}
async function* streamChapters(blob,file,ziplib,prefix='D',check=()=>{}){
 let {plan,headings,total,id}=await scanDocumentPlan(blob,file,ziplib,prefix,check);
 let byBody=new Map;
 for(let [i,e] of plan.entries())if(e.bodyDoc||e.origin==='wholeDocOrigin'){let key=e.origin==='wholeDocOrigin'?'':e.bodyDoc,arr=byBody.get(key)||[];arr.push(i);byBody.set(key,arr)}
 yield {kind:'plan',entries:plan,totalBlocks:total};
 let current='',indices=byBody.get('')||[],rows=[],head=null,ordinal=0;
 for await(let b of taggedDocumentBlocks(blob,file,ziplib)){if(b.ordinal%512===0){await new Promise(r=>setTimeout(r,0));check()}ordinal=b.ordinal;if(b.toc||b.tocTitle)continue;
  if(headings.has(b.ordinal)){if(indices.length&&rows.length){yield {kind:'chapter',indices,rows,ordinal:b.ordinal};rows=[]}head=headings.get(b.ordinal);b.h=head;current=id(b);indices=byBody.get(current)||[]}
  if(!indices.length)continue;
  if(b.type==='table'){for(let [i,c] of b.cells.entries())rows.push(documentRow(file,{...b,type:'cell',text:c.text,loc:'table#'+b.tableOrdinal+' row='+c.row+' col='+c.col},head,id(b)+':'+i))}
  else rows.push(documentRow(file,b,head,id(b)))
 }
 if(indices.length&&rows.length)yield {kind:'chapter',indices,rows,ordinal:total||ordinal}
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
function contains(t,k,strictCode=false){let p=t.indexOf(k);if(!/^[a-z0-9_ ]+$/i.test(k)&&!(strictCode&&/^[a-z][a-z0-9_.+#:@|/\-]*[a-z0-9]$/i.test(k)))return p>=0;for(;p>=0;p=t.indexOf(k,p+1))if(!/[a-z0-9_]/i.test(t[p-1]||'')&&!/[a-z0-9_]/i.test(t[p+k.length]||''))return true;return false}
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
// Extract a file-level description verbatim from a leading comment or an
// explicit file documentation block. Never synthesize a description from code.
function sourceOverview(raw){
 raw=String(raw||'');let previous=0,header=true,leading=[];
 const meaningful=line=>line&&!/^[-\w.]+\.(?:c|cpp|h|hpp|cs)$/i.test(line)&&!/^(?:[-=*#~_]+|\s*@(?:file|author|date|version|copyright|license|since|param|return|see)\b.*|\\(?:file|author|date|version|copyright|license)\b.*|(?:copyright|all rights reserved|spdx-license-identifier|license|licensed under|著作権|版権|更新履歴|変更履歴|改訂履歴|作成者|作成日|更新日|日付|バージョン|version|author|date|file(?:name)?|ファイル名)\s*[:： ].*)$/i.test(line);
 for(let m of raw.matchAll(/\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g)){
  let between=raw.slice(previous,m.index);if(/\S/.test(between.replace(/^\s*#\s*(?:include|pragma)\b[^\n]*$/gm,'')))header=false;previous=m.index+m[0].length;
  if(!m[0].startsWith('/')){header=false;continue}
  let line=raw.slice(0,m.index).split('\n').length,block=m[0].replace(/^\/\*+!?|\*\/$|^\/\/{1,}!?/g,'').split(/\r?\n/).map(x=>x.replace(/^\s*\*+\s?/,'').trim()),fileTag=block.some(x=>/^[@\\]file\b|^ファイル名\s*[:：]/i.test(x));
  let explicit=block.findIndex(x=>/^[@\\]brief\b|^(?:ファイル概要|処理概要|機能概要|概要|説明|目的|機能|description|purpose|summary)\s*[:：]/i.test(x));
  if((header||fileTag)&&explicit>=0){let first=block[explicit].replace(/^[@\\]brief\s*[:：]?\s*|^(?:ファイル概要|処理概要|機能概要|概要|説明|目的|機能|description|purpose|summary)\s*[:：]\s*/i,''),rest=[];for(let x of block.slice(explicit+1)){if(!x||!meaningful(x)||/^[@\\]|^(?:履歴|変更|改訂)[:：]/.test(x))break;rest.push(x)}let text=[first,...rest].filter(Boolean).join('\n');if(text)return {text:text.length>800?text.slice(0,800)+'…':text,line:line+explicit}}
  if(header&&!block.some(x=>/copyright|spdx-license|licensed under|all rights reserved|apache license|mit license|著作権|改訂履歴|変更履歴/i.test(x))){let text=block.filter(meaningful).filter(x=>!/^[@\\]|^<\/?(?:summary|remarks)>$/.test(x)).join('\n');if(text)leading.push({text,line})}
 }
 let text=leading.slice(0,3).map(x=>x.text).join('\n');return {text:text.length>800?text.slice(0,800)+'…':text,line:leading[0]?.line||0}
}
// Generic action nouns alone are not analysis evidence. Entire distinctive
// labels/comments can still match, and explicit file/symbol names are retained.
const genericLabelWords=new Set('monitor monitoring search receive reception receiving send sending transmit transmission status processing process control management configure configuration setup read write check test default result system overview description general operation function flow chart diagram table figure data input output information display record start stop error'.split(' '));
function distinctiveLabel(value){let words=splitName(value);if(/^[a-z0-9_ .:/-]+$/i.test(norm(value))&&words.length&&words.every(w=>mapStop.has(w)||genericLabelWords.has(w)))return false;let k=norm(value).replace(/[\s:：.。・_\-]/g,'');return k.length>=4&&!mapStop.has(norm(value))&&!/^(?:(?:送受信|受信|送信|監視|検索|通信|設定|処理|制御|管理|更新|記録|表示|入力|出力|確認|初期化|終了|開始|停止|異常|正常|エラー|機能|構成|動作|システム|データ|情報|結果|概要|目的|設計|全体|説明|一覧|手順|フロー|図|表|例|その他|詳細|方法|条件|状態|共通|パラメータ|インターフェース|テスト|装置|ソフトウェア|プログラム))+$/u.test(k)&&!/^(?:overview|purpose|design|summary|introduction|description|processing|monitoring|configuration|dataflow|blockdiagram|flowchart|general|details|function|interface|system|module|status)$/i.test(k)}
// Candidate vocabulary only. Full distinctive title phrases and technical
// acronyms/identifiers/katakana compounds are retained without dictionary
// expansion. The user must approve/edit before any candidate can affect mapping.
function specialistTerms(label){
 label=clean(label).replace(/^[（(\[【]+|[）)\]】]+$/g,'');let terms=new Map;
 function add(v,rank){v=clean(v).replace(/^[・:：\-]+|[・:：\-]+$/g,'');if(v.length<2||v.length>80||!distinctiveLabel(v)&&!(/^[A-Z][A-Z0-9]{1,15}$/.test(v)&&!mapStop.has(norm(v))))return;let k=norm(v),old=terms.get(k);if(!old||rank<old.rank)terms.set(k,{term:v,rank})}
 // Preserve identifiers, acronyms, protocol names and technical compounds.
 for(let m of label.matchAll(/[A-Za-z][A-Za-z0-9_]*(?:[+./-][A-Za-z0-9_+.-]+)*/g)){let v=m[0];if(/[A-Z0-9_]/.test(v.slice(1))||/[+./-]/.test(v))add(v,0)}
 for(let m of label.matchAll(/[ァ-ヺー]{3,}/g))add(m[0],1);
 // Strip generic title suffixes, but preserve the complete specialized name.
 let phrase=label.replace(/(?:について|の概要|の詳細|の説明|機能概要|処理概要|構成図|一覧表|フロー図|の構成|の一覧|の仕様|の動作|の説明)+$/u,'').trim();add(phrase,2);
 if(phrase!==label&&label.length<=48)add(label,3);
 return [...terms.values()]
}
// Offline domain noun recognition, longest matching technical noun/compound.
// This is a curated lexicon, not a general morphological/POS analyzer.
const domainNouns = [
 '航跡情報','航跡番号','目標情報','受信識別子','受信時刻','到着時刻','シーケンス番号','制御レジスタ','データバッファ','受信バッファ','送信バッファ','バッファ上限','チャネル上限','受信タイムアウト','送信タイムアウト','受信割込み','送信割込み',
 '電圧','電流','抵抗','容量','静電容量','インダクタンス','インピーダンス','導通','絶縁','接地','電源','電源電圧','電源回路','直流','交流','周波数','波形','振幅','位相','ノイズ','雑音','信号','信号処理','デジタル信号','アナログ信号','クロック','クロック信号','発振器','発振回路','パルス','パルス幅','立上り','立ち上がり','立下り','立ち下がり','デューティ比','論理回路','論理ゲート','フリップフロップ','トランジスタ','ダイオード','コンデンサ','コンデンサー','コイル','半導体','集積回路','増幅器','フィルタ','フィルター','変調','復調','アンテナ','受信機','送信機','受信回路','送信回路','センサ','センサー','アクチュエータ','モータ','モーター','リレー','スイッチ','基板','プリント基板','コネクタ','コネクター','端子','配線','ケーブル','電流検出','電圧監視','電流センサ','電圧センサ','熱電対','温度センサ','マイクロコントローラ','マイコン','プロセッサ','メモリ','メモリー','レジスタ','レジスター','バッファ','バッファー','キャッシュ','バス','バス占有','バスサイクル','データバス','アドレスバス','割込み','割り込み','割込みハンドラ','割込み優先度','タイマ','タイマー','カウンタ','カウンター','ウォッチドッグ','アドレス','ビット','バイト','ワード','ビット割付','ビットマスク','チェックサム','通信プロトコル','通信','通信処理','パケット','フレーム','ヘッダ','ペイロード','受信チャネル','送信チャネル','チャネル','チャンネル','モノパルス','モードS','レーダ','レーダー','トリガ','トリガー','変換器','A/D変換','D/A変換','ADC','DAC','GPIO','IRQ','DMA','PWM','UART','SPI','I2C','I²C','CAN','LIN','RS-232','RS-485','USB','Ethernet','TCP/IP','UDP','TCP','IPアドレス','MACアドレス','FIFO','LIFO','FPGA','ASIC','CPU','MPU','MCU','RAM','ROM','SRAM','SDRAM','MRAM','DRAM','EEPROM','PLC','RTOS','FreeRTOS','ATCRBS','SSR','Mode-S','RXTRACK',
 'ソフトウェア','ファームウェア','ドライバ','ドライバー','デバイスドライバ','カーネル','スケジューラ','タスク','スレッド','プロセス','セマフォ','ミューテックス','排他制御','デッドロック','キュー','メッセージキュー','コールバック','ハンドラ','イベント','イベント通知','タイムアウト','例外','例外処理','エラーコード','戻り値','引数','関数','メソッド','クラス','オブジェクト','インスタンス','インターフェース','インタフェース','API','ライブラリ','モジュール','コンポーネント','変数','定数','構造体','列挙型','ポインタ','ポインター','配列','リスト','ハッシュテーブル','データ構造','アルゴリズム','ステートマシン','状態遷移','状態遷移表','状態遷移図','マッピング','再構築','シリアライズ','デシリアライズ','コンパイラ','リンカ','デバッガ','スタック','ヒープ','メモリマップ','スタックオーバーフロー','バッファオーバーフロー','ログ','ログファイル','実行ログ','トレース','ブレークポイント','ソースコード','ヘッダファイル','オブジェクトファイル','実行ファイル','ビルド','テストケース','単体試験','結合試験','回帰試験','プロトコル','ネットワーク','ソケット','サーバ','クライアント','データベース','ファイルシステム','チェックポイント','ハンドシェイク',
 'voltage','current','resistance','capacitance','impedance','circuit','oscillator','clock','pulse','frequency','amplitude','phase','signal','filter','sensor','actuator','relay','connector','transistor','diode','capacitor','inductor','microcontroller','processor','memory','register','buffer','cache','bus','address','interrupt','interrupt handler','timer','counter','watchdog','packet','frame','header','payload','protocol','channel','firmware','software','driver','kernel','scheduler','task','thread','process','semaphore','mutex','deadlock','queue','callback','handler','timeout','exception','function','method','class','object','interface','module','pointer','array','algorithm','state machine','state transition','compiler','linker','debugger','stack','heap','socket','database','file system','source code','test case','checkpoint','handshake','checksum'
];
const domainNormalized=[...new Set(domainNouns.map(norm))].sort((a,b)=>b.length-a.length||a.localeCompare(b));
const domainPattern=new RegExp(domainNormalized.map(s=>{
 let esc=s.replace(/[.*+?^\${}()|[\]\\]/g,'\\$&');
 return (/^[a-z0-9_]/.test(s)?'(?<![a-z0-9_])':'')+esc+(/[a-z0-9_]$/.test(s)?'(?![a-z0-9_])':'')
}).join('|'),'g');
// Keep named identifiers and literal phrases intact, including punctuation.
// Width folding is limited to ASCII and half-width kana.
function csvNorm(s){return norm(String(s).replace(/[｡-ﾟ]+/g,x=>x.normalize('NFKC')))}
const namedTechnical=/(?:識別語|識別子|関数名|変数名|定数名|レジスタ名|信号名|メッセージ名|コマンド名|イベント名|タスク名|エラーコード|キーワード|\b(?:identifier|signal name|function name|keyword)\b)\s*(?:は|を|が|[:：=]|is)?\s*[「『“"‘'`]([^」』”"’'`\r\n]{2,96})[」』”"’'`]/gi;
function programmingNames(text){
 const tokens=[];
 for(const [word] of text.matchAll(/[A-Za-z_][A-Za-z0-9_]*/g)){
  if(word.length<3||word.length>128||word.startsWith('__'))continue;
  if(/[a-zA-Z0-9]_[a-zA-Z0-9]/.test(word)||/[a-z][A-Z]/.test(word)||/^[A-Z]{2,}[0-9]/.test(word))tokens.push(word);
 }
 return tokens;
}
// Search the whole token before considering its components. Avoid generating
// an English phrase from adjacent table cells or from an identifier's parts.
const weakEnglish=new Set([...genericLabelWords,...mapStop,'and','the','for','from','with','by','this','that','are','was','will','shall','can','must','is','of','to','in','on','a','an']);
function technicalNouns(text){
 const found=new Map;
 function keep(v){v=clean(v);if(v.length>=2&&v.length<=128)found.set(csvNorm(v),v)}
 let value=String(text).replace(/[\uFF01-\uFF5E]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248)).replace(/[｡-ﾟ]+/g,v=>v.normalize('NFKC'));
 // Preserve punctuation within identifiers, but do not emit their short pieces.
 value=value.replace(/(?<![A-Za-z0-9_])[A-Za-z][A-Za-z0-9_]*(?:[./+#:@|\-]+[A-Za-z0-9_]+)+/g,word=>{
  if(word.length<3||word.length>128)return ' ';
  if(/[0-9A-Z_]/.test(word)||/\.[a-z]{1,5}$/i.test(word)){keep(word);return ' '}
  return word;
 });
 value=value.replace(/(?<![A-Za-z0-9_])[a-zA-Z]+(?:[ \t\u3000]+[a-zA-Z]+)+/g,(phrase,i,s)=>{
  if(/[a-z0-9_]/i.test(s[i-1]||'')||/[a-z0-9_]/i.test(s[i+phrase.length]||''))return phrase;
  const words=phrase.split(/\s+/);
  if(words.length>6||words.every(w=>weakEnglish.has(w.toLowerCase()))||words.every(w=>/^[A-Z]+$/.test(w)&&domainNormalized.includes(w.toLowerCase())))return phrase;
  if(words.some(w=>/^(?:is|are|shall|should|must|will|was|the|and|or|a|an|to|for|with|from|can|has)$/i.test(w)))return phrase;
  if(words.some(w=>/[a-z][A-Z]/.test(w)))return phrase;
  keep(phrase);return ' ';
 });
 for(const word of programmingNames(value))keep(word);
 // Unlisted Japanese compounds in labels and noun positions. Do not add
 // arbitrary prose or short standalone action words.
 value=value.replace(/(?<![一-龯々ァ-ヺー])[一-龯々ァ-ヺー]{4,32}(?=を|が|は|に|の|[、。，\s]|$)/gu,word=>{
  if(domainNormalized.includes(word)||!distinctiveLabel(word)||!/(?:制御|検出|監視|保護|遮断|補正|演算|識別子|識別番号|変換|通知|周期|閾値|信号|電圧|電流|温度|時間|速度|符号|状態|遷移|範囲|領域|回路|チャネル|バッファ|レジスタ|カウンタ|フレーム|パケット|タイマ|モード|エラー|コード|フラグ|テーブル|データ|ポート|キュー|センサ|ハンドラ|割込み|タイムアウト)$/.test(word))return word;
  keep(word);return ' ';
 });
 let normalized=value.toLowerCase(),prior=null;
 for(let m of normalized.matchAll(domainPattern)){
  let start=m.index,end=start+m[0].length;
  if(prior&&prior.end===start&&/[一-龯ァ-ヺー]$/.test(prior.text)&&/^[一-龯ァ-ヺー]/.test(m[0]))prior={start:prior.start,end,text:value.slice(prior.start,end)};
  else {if(prior)keep(prior.text);prior={start,end,text:value.slice(start,end)}}
 }
 if(prior)keep(prior.text);
 return [...found.values()];
}
function* vocabularyLines(block){
 if(block.type!=='table'){
  for(const line of String(block.bodyRaw??block.raw??block.text??'').split(/\r\n?|\n|\x0b/))if(line.trim())yield [line];
  return;
 }
 let row,parts=[];
 for(const cell of block.cells){
  if(parts.length&&row!==cell.row){yield parts;parts=[]}
  row=cell.row;
  for(const text of cell.parts||[cell.text])if(text.trim())parts.push(text);
 }
 if(parts.length)yield parts;
}
function bodyLineLimit(value=5){let n=Number(value);return value===''||!Number.isFinite(n)?5:Math.max(0,Math.min(100,Math.trunc(n)))}

async function collectSpecialistTerms(blob,file,ziplib,check=()=>{},bodyLines=5,onRecord=null){
 let {plan,headings,captionRows,id}=await scanDocumentPlan(blob,file,ziplib,'V',check,true),pending=new Map,ready=new Set,records=[],results=new Map,titles=0,next=0;
 // Retain only explicitly named terms until related captions are emitted.
 const declared=new Map,tableTerms=new Map;
 const tableCaptions=new Set(captionRows.filter(c=>c.kind==='table').map(c=>c.ordinal));
 function add(record,label){
  if(label)titles++;
  record.terms=specialistTerms(label||'').map(t=>t.term);
  return record;
 }
 function init(i){let rec=pending.get(i);if(!rec){let e=plan[i];rec=add({file,kind:e.origin==='wholeDocOrigin'||e.origin==='unreadableOrigin'?'document':'heading',number:e.num,name:e.name,refNumber:'',refName:'',page:e.tocPage||''},e.name||'');pending.set(i,rec)}return rec}
 async function emit(rec){
  check();
  const unique=new Map;
  for(const term of rec.terms){const k=csvNorm(term);if(k&&!unique.has(k))unique.set(k,term)}
  rec.terms=[...unique.values()];
  for(const [k,term] of unique){
   const existing=results.get(k);
   if(existing)existing.count++;else results.set(k,{term,rank:declared.has(k)?0:2,count:1});
  }
  if(onRecord)await onRecord(rec);else records.push(rec)}
 async function flush(){while(ready.has(next)){let rec=init(next);await emit(rec);ready.delete(next);pending.delete(next);next++}}
 let limit=bodyLineLimit(bodyLines),byBody=new Map;
 for(let [i,e] of plan.entries()){if(limit&&e.bodyDoc&&e.origin!=='wholeDocOrigin'&&e.origin!=='unreadableOrigin'){let arr=byBody.get(e.bodyDoc)||[];arr.push(i);byBody.set(e.bodyDoc,arr)}else ready.add(i)}
 await flush();
 // Finalize a chapter when its body window is exhausted or the next heading
 // begins. Emit in original TOC order; only unresolved/out-of-order rows wait.
 if(limit&&byBody.size){let indices=[],used=0,tableOrdinal=null,captionOrdinal=null;
  async function finish(){for(let i of indices)ready.add(i);indices=[];await flush()}
  for await(let b of taggedDocumentBlocks(blob,file,ziplib)){
   if(b.ordinal%512===0){await new Promise(r=>setTimeout(r,0));check()}if(b.toc||b.tocTitle)continue;
   if(headings.has(b.ordinal)){if(indices.length)await finish();indices=byBody.get(id(b))||[];used=0;continue}
   if(!indices.length||used>=limit)continue;
   if(b.type==='table'&&tableOrdinal!==b.tableOrdinal){
    tableOrdinal=b.tableOrdinal;
    captionOrdinal=tableCaptions.has(b.ordinal-1)?b.ordinal-1:null;
   }
   for(const parts of vocabularyLines(b)){
    if(used>=limit)break;
    used++;
    for(const line of parts){
     if(caption(line.trim()))continue;
     const names=[];
     const rest=line.replace(namedTechnical,(match,term)=>{
      term=term.trim();
      if(term.length<2||/^[=+@-]/.test(term))return match;
      names.push(term);declared.set(csvNorm(term),term);return ' ';
     });
     const terms=[...names,...technicalNouns(rest)];
     if(b.type==='table'&&captionOrdinal!=null&&terms.length){
      let bag=tableTerms.get(captionOrdinal);
      if(!bag)tableTerms.set(captionOrdinal,bag=new Set);
      for(const term of terms)bag.add(term);
     }
     for(const i of indices){
      const rec=init(i);
      for(const term of terms)if(!rec.terms.includes(term))rec.terms.push(term);
     }
    }
   }
   if(used>=limit)await finish();
  }
  if(indices.length)await finish();
 }
 // Any unresolved body references retain the metadata-only TOC row.
 for(let i=next;i<plan.length;i++)ready.add(i);await flush();
 // Figures/tables are emitted after TOC rows, in body order.
 let h=[...headings.entries()].sort((a,b)=>a[0]-b[0]),hi=0,head=null,seen=new Set;
 for(let c of captionRows){while(hi<h.length&&h[hi][0]<=c.ordinal)head=h[hi++][1];let k=[c.kind,c.num,norm(c.name),head?.num||'',head?.name||''].join('\x1f');if(seen.has(k))continue;seen.add(k);const rec=add({file,kind:c.kind,number:head?.num||'',name:head?.name||'',refNumber:c.num,refName:c.name,page:''},c.name);
  const label=csvNorm(c.name),names=[];
  for(const [key,term] of declared)if(contains(label,key))names.push(term);
  // A caption must contain the named term itself. Do not infer by proximity.
  if(names.length)rec.terms=names;
  else if(c.kind==='table'&&tableTerms.has(c.ordinal))rec.terms.push(...tableTerms.get(c.ordinal));
  await emit(rec);
 }
 return {titles,terms:[...results.values()],records}
}
const vocabHeaders={ja:['設計書','区分','見出し番号','見出し','図表番号','図表名','目次記載ページ','照合キーワード'],en:['Design document','Record type','Heading no.','Heading','Figure/table no.','Figure/table title','TOC page','Matching keywords']};
const vocabKinds={ja:{heading:'見出し',figure:'図',table:'表',document:'文書'},en:{heading:'Heading',figure:'Figure',table:'Table',document:'Document'}};
function csvString(rows){return '\ufeff'+rows.map(r=>r.map(v=>{let s=String(v??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}).join(',')).join('\r\n')}
function vocabularyCsvHeader(lang='ja'){let l=lang==='en'?'en':'ja';return csvString([[l==='ja'?'設計書（表示用）':'Design document (display)',...vocabHeaders[l]]])}
function vocabularyCsvRow(r,lang='ja',previous=null){let l=lang==='en'?'en':'ja';return '\r\n'+csvString([[r.file===previous?'':r.file,r.file,vocabKinds[l][r.kind],r.number,r.name,r.refNumber,r.refName,r.page,r.terms.join('\n')]]).slice(1)}
function vocabularyCsv(records,lang='ja'){let previous=null;return vocabularyCsvHeader(lang)+records.map(r=>{let line=vocabularyCsvRow(r,lang,previous);previous=r.file;return line}).join('')}
function parseCsv(text){text=String(text).replace(/^\ufeff/,'');let rows=[],row=[],field='',quoted=false,closed=false;function endField(){row.push(field);field='';closed=false}function endRow(){endField();if(row.some(x=>x!==''))rows.push(row);row=[]}
 for(let i=0;i<text.length;i++){let c=text[i];if(quoted){if(c==='"'){if(text[i+1]==='"'){field+='"';i++}else{quoted=false;closed=true}}else field+=c;continue}if(c==='"'&&!field&&!closed){quoted=true;continue}if(c===','){endField();continue}if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;endRow();continue}if(closed)throw Error('Invalid CSV quoted field');field+=c}
 if(quoted)throw Error('Unclosed CSV quote');if(field||row.length||closed)endRow();return rows
}
function parseVocabularyCsv(text){let rows=parseCsv(text);if(!rows.length)throw Error('Empty vocabulary CSV');let headers=rows.shift().map(x=>x.trim());for(let [old,current] of [['専門語','照合キーワード'],['検索語','照合キーワード'],['Technical terms','Matching keywords'],['Search terms','Matching keywords']])if(!headers.includes(current))headers=headers.map(x=>x===old?current:x);let lang=['ja','en'].find(l=>vocabHeaders[l].every(x=>headers.includes(x)));if(!lang)throw Error('Invalid vocabulary CSV header');
 let at=vocabHeaders[lang].map(x=>headers.indexOf(x)),kindMap=new Map(Object.entries(vocabKinds[lang]).map(([k,v])=>[v,k]));return rows.map((row,i)=>{let a=at.map(j=>row[j]??''),kind=kindMap.get(a[1].trim());if(!a[0].trim()||!kind)throw Error('Invalid vocabulary CSV record '+(i+2));let terms=new Map;for(let s of a[7].split(/\r\n?|\n/)){let v=s.trim(),k=norm(v);if(k&&!terms.has(k))terms.set(k,v)}return {file:a[0],kind,number:a[2],name:a[3],refNumber:a[4],refName:a[5],page:a[6],terms:[...terms.values()]}})
}
function preparedSize(i){let n=1024;for(let map of [i.tokens,i.functions,i.literals,i.keywordLines])for(let [k,v] of map)n+=128+2*(k.length+String(v?.value??v).length);for(let c of i.comments)n+=80+2*c.text.length;for(let s of i.signatures)n+=256+2*JSON.stringify(s).length;return n+2*(i.overview?.text.length||0)}
function sourceMappingInfo(s,rules,options=null){
 let raw=String(s.code||''),masked=raw.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g,m=>m.replace(/[^\n]/g,' ')),lines=masked.split('\n'),tokens=new Map,functions=new Map,literals=new Map,comments=[];
 if(!options||options.identifiers)for(let [n,line] of lines.entries())for(let m of line.matchAll(/[A-Za-z_][A-Za-z_0-9]*/g)){let k=norm(m[0]);if(k.length>=4&&!mapStop.has(k)&&!tokens.has(k)&&(/[A-Z]/.test(m[0].slice(1))||/[0-9_]/.test(m[0])))tokens.set(k,{value:m[0],line:n+1})}
 if(!options||options.identifiers)for(let part of sourceAnalyze(raw,s.file,new Map,false))if(part.kind==='function'){
  let name=part.name.split('::').at(-1),k=norm(name);if(k.length>=4&&!mapStop.has(k))functions.set(k,{value:name,line:part.start});
 }
 for(let m of raw.matchAll(/\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\\n])*"/g)){
  let line=raw.slice(0,m.index).split('\n').length,comment=m[0].startsWith('/');
  if(comment&&(!options||options.comments||options.captions))comments.push({text:norm(m[0]),line});
  let values=comment?m[0].replace(/^\/\/|^\/\*|\*\/$/g,'').split(/\r?\n|\s+\/\s+/).map(x=>x.replace(/^\s*\*\s*/, '').trim()):[m[0].slice(1,-1)];
  if(!options||(comment?options.comments:options.literals))for(let value of values){if(value.includes('\\'))continue;let k=mappingLiteral(value);if(k&&(!literals.has(k)||!comment))literals.set(k,{value,line,kind:comment?'commentTextEvidence':'literalEvidence'})}
 }
 // Require two separate dictionary terms from a file/function name, not a single generic match.
 let names=[{value:baseName(s.file).replace(/\.[^.]+$/,''),line:0},...functions.values()],signatures=[];
 for(let n of options?[]:names){let components=[...new Set(splitName(n.value))],terms=components.map(k=>({key:k,rule:rules.get(k)})).filter(x=>x.rule&&x.rule[0].some(v=>norm(v).length>=2));
  for(let i=0;i<terms.length;i++)for(let j=i+1;j<terms.length;j++){let a=terms[i],b=terms[j];if(a.rule[1]!=='concept'&&b.rule[1]!=='concept')continue;let key=[a.key,b.key].sort().join('|');if(!signatures.some(x=>x.key===key))signatures.push({key,name:n.value,line:n.line,parts:[a.rule[0].map(norm),b.rule[0].map(norm)]})}
 }
 return {source:s,overview:sourceOverview(raw),full:foldedPath(s.file),base:foldedPath(baseName(s.file)),tokens,functions,literals,comments,signatures};
}
function documentEntries(rows){
  let actual=[],prefix=[],current=null,bodyStack=[];
  const headingNumber=n=>norm(n||'').replace(/[.)]+$/,'');
  const headingPathKey=(stack,level,name)=>{level=Math.max(1,Math.min(9,Number.isFinite(level)?Math.trunc(level):1));stack.length=level;stack[level-1]=norm(name);return stack.filter(Boolean).join('\x1f')};
  for(let d of rows){if(d.type==='toc'||d.type==='tocTitle')continue;if(d.type==='heading'){let level=d.headingLevel||headingNumber(d.headingNum).split('.').length||1;current={heading:d,path:headingPathKey(bodyStack,level,d.headingName||d.text),rows:[]};actual.push(current)}if(current)current.rows.push(d);else prefix.push(d)}
  let toc=rows.filter(d=>d.type==='toc'),entries=[];
  if(toc.length){
   // Match a TOC item to a unique body heading by exact normalized number/title,
   // or unique title when OOXML numbering exists only in the TOC.
   let tocStack=[];for(let d of toc){let num=headingNumber(d.tocNum),name=norm(d.tocName||d.text),path=headingPathKey(tocStack,d.tocLevel||1,name),byName=actual.filter(a=>norm(a.heading.headingName||a.heading.text)===name),compatible=byName.filter(a=>!num||!a.heading.headingNum||headingNumber(a.heading.headingNum)===num),exact=compatible.filter(a=>num&&headingNumber(a.heading.headingNum)===num),byPath=compatible.filter(a=>a.path===path),body=exact.length===1?exact[0]:byPath.length===1?byPath[0]:compatible.length===1?compatible[0]:null;
    const bodyLabel=body?.heading.headingNum;
    const keepFourth=body?.heading.headingLevel===4&&fourthNumber(bodyLabel);
    entries.push({num:keepFourth?bodyLabel:d.tocNum||'',name:d.tocName??d.text,label:d.text,level:keepFourth?4:d.tocLevel||1,origin:'tocOrigin',tocPage:d.tocPage||'',headingDoc:d.id,bodyDoc:body?.heading.id||'',rows:body?.rows||[],reason:body?'':'unresolvedHeading'})
   }
   // Word often shows only levels 1–3 in its TOC. Insert missing level 4
   // after its preceding mapped heading. Repeated labels use distinct body IDs.
   const mapped=new Map(entries.filter(e=>e.bodyDoc).map(e=>[e.bodyDoc,e]));
   const after=new Map;let anchor=null;
   for(const a of actual){
    const d=a.heading;
    if(mapped.has(d.id)){anchor=mapped.get(d.id);continue}
    if(d.headingLevel!==4||!fourthNumber(d.headingNum))continue;
    if(!after.has(anchor))after.set(anchor,[]);
    after.get(anchor).push({num:d.headingNum,name:d.headingName,label:d.text,level:4,
     origin:'bodyOrigin',tocPage:'',headingDoc:d.id,bodyDoc:d.id,rows:a.rows,reason:''});
   }
   if(after.size)entries=[...(after.get(null)||[]),...entries.flatMap(e=>[e,...(after.get(e)||[])])];
  }else if(actual.length)for(let a of actual){let d=a.heading;entries.push({num:d.headingNum||'',name:rightNumber(d.headingNum)?d.headingName:d.headingName||d.text,label:d.text,level:d.headingLevel||1,origin:'bodyOrigin',tocPage:'',headingDoc:d.id,bodyDoc:d.id,rows:a.rows,reason:''})}
  else entries.push({num:'',name:'',label:'',level:0,origin:rows.length?'wholeDocOrigin':'unreadableOrigin',tocPage:'',headingDoc:prefix[0]?.id||'',bodyDoc:prefix[0]?.id||'',rows:prefix,reason:rows.length?'noHeading':'unreadable'});
 return entries
}
function createChapterMapper(sourceNames,keywords=[],rules=new Map,evidenceLimit=Infinity,options=null){
 // Mapping-only supplemental vocabulary; never inserted into the manual search list.
 let added=dict('channel\tチャネル|チャンネル\tconcept\nconfigure\t設定|構成\taction\nconfiguration\t設定|構成\tconcept\ndevice\t装置|デバイス\tconcept\ndiagnostic\t診断\tconcept\nsensor\tセンサ|センサー\tconcept\ncontrol\t制御\tconcept\ntimer\tタイマ|タイマー\tconcept\ncommunication\t通信\tconcept\nnetwork\tネットワーク\tconcept');
 rules=new Map([...added,...rules]);let infos=[],bySource=new Map,symbolOwners=new Map,signatureOwners=new Map,baseOwners=new Map,keywordOwners=new Map,literalOwners=new Map;
 const own=(map,key,info)=>{let a=map.get(key)||new Set;a.add(info.source.file);map.set(key,a)};
 function prepareSource(s){let i=sourceMappingInfo(s,rules,options),raw=String(s.code||'');i.source={id:s.id,file:s.file};i.keywordLines=new Map;
  if((!options||options.approved)&&keywords.length){let full=norm(raw),lines=raw.split('\n');for(let [k] of keywords)if(k&&contains(full,k))i.keywordLines.set(k,lines.findIndex(x=>contains(norm(x),k))+1)}
  return i
 }
 function addPreparedSource(i){
  for(let k of i.keywordLines.keys())own(keywordOwners,k,i);
  infos.push(i);bySource.set(i.source.file,i);own(baseOwners,i.base,i);for(let k of new Set([...i.tokens.keys(),...i.functions.keys()]))own(symbolOwners,k,i);for(let k of i.literals.keys())own(literalOwners,k,i);for(let k of new Set([...i.tokens.keys(),...i.functions.keys()]))own(literalOwners,k,i);for(let sig of i.signatures)own(signatureOwners,sig.key,i)
 }
 function addSource(s){let i=prepareSource(s);addPreparedSource(i);return i}
 const enabled=kind=>!options||({filePathEvidence:options.files,fileNameEvidence:options.files,functionEvidence:options.identifiers,identifierEvidence:options.identifiers,literalEvidence:options.literals,commentTextEvidence:options.comments,commentEvidence:options.comments,figureNameEvidence:options.captions,tableNameEvidence:options.captions,specifiedEvidence:options.approved}[kind]===true);
 const unique=(map,key)=>map.get(key)?.size===1?[...map.get(key)][0]:'';
 let chapters=[],sourceLinks=new Map(sourceNames.map(f=>[f,[]]));
 function mapDocument(file,rows){mapEntries(file,documentEntries(rows))}
 function mapEntries(file,entries){
  for(let e of entries){
   let chapter={id:'C'+String(chapters.length+1).padStart(6,'0'),file,num:e.num,name:e.name,label:e.label,level:e.level,origin:e.origin,tocPage:e.tocPage,headingDoc:e.headingDoc,bodyDoc:e.bodyDoc,reason:e.reason,links:[]},edges=new Map;
   let priority={filePathEvidence:0,fileNameEvidence:1,functionEvidence:2,identifierEvidence:3,literalEvidence:4,figureNameEvidence:5,tableNameEvidence:5,commentTextEvidence:6,commentEvidence:7,specifiedEvidence:8,nameConceptEvidence:9};
   function add(info,kind,value,d,line=0,sourceValue=''){if(!info||!d||!value||!enabled(kind))return;if(options&&['commentTextEvidence','commentEvidence','literalEvidence'].includes(kind)&&!distinctiveLabel(value))return;let f=info.source.file,edge=edges.get(f);if(!edge){edge={source:info.source.id,file:f,overview:info.overview.text,overviewLine:info.overview.line,evidence:[]};edges.set(f,edge)}
    let k=kind+'|'+norm(value)+'|'+norm(sourceValue);if(edge.evidence.some(x=>x.key===k))return;let item={key:k,kind,value,sourceValue,doc:d.id,location:d.loc||'',passage:d.text.length>evidenceLimit?d.text.slice(0,evidenceLimit)+'…':d.text,sourceLine:line};edge.evidence.push(item);if(options&&edge.evidence.length>5){edge.evidence.sort((a,b)=>priority[a.kind]-priority[b.kind]);edge.evidence.length=5}
   }
   for(let d of e.rows){let text=norm(d.text),paths=foldedPath(d.text);
    if((!options||options.files)&&/\.(?:c|cpp|cs|h|hpp)(?![a-z0-9_])/i.test(paths)){
     for(let i of infos){if(i.full!==i.base&&hasFilename(paths,i.full))add(i,'filePathEvidence',i.source.file,d);else if(unique(baseOwners,i.base)===i.source.file&&hasFilename(paths,i.base,true))add(i,'fileNameEvidence',baseName(i.source.file),d)}
    }
    if(!options||options.identifiers)for(let m of text.matchAll(/[a-z_][a-z_0-9]*/g)){let k=m[0],owner=unique(symbolOwners,k),i=bySource.get(owner);if(!i)continue;let fn=i.functions.get(k),token=i.tokens.get(k);if(fn)add(i,'functionEvidence',fn.value,d,fn.line,fn.value);else if(token)add(i,'identifierEvidence',token.value,d,token.line,token.value)}
    for(let i of infos)for(let [k,lit] of i.literals){if(unique(literalOwners,k)===i.source.file&&contains(text,k))add(i,lit.kind,lit.value,d,lit.line,lit.value)}
    if(!options||options.approved)for(let [k] of keywords){let i=bySource.get(unique(keywordOwners,k));if(i&&contains(text,k)){let line=i.keywordLines.get(k)||0;add(i,'specifiedEvidence',k,d,line,k)}}
    if(!options)for(let i of infos)for(let sig of i.signatures){if(unique(signatureOwners,sig.key)!==i.source.file)continue;let matched=sig.parts.map(p=>p.find(k=>contains(text,k)));if(matched.every(Boolean)&&matched[0]!==matched[1])add(i,'nameConceptEvidence',matched.join(' + '),d,sig.line,sig.name)}
    if(!options||options.captions){let cap=caption(d.text);if(cap&&distinctiveLabel(cap.name)){let k=norm(cap.name);for(let i of infos){let c=i.comments.find(x=>contains(x.text,k));if(c)add(i,cap.kind==='figure'?'figureNameEvidence':'tableNameEvidence',[cap.num,cap.name].join(' '),d,c.line,cap.name)}}}
   }
   // The heading phrase itself may be copied verbatim into implementation comments.
   let title=norm(e.name||'');if((!options||options.comments)&&e.rows.length&&title.length>=4&&!/^(?:概要|目的|機能概要|設計概要|overview|purpose|design|summary|introduction|その他)$/i.test(title)){
    for(let i of infos){let c=i.comments.find(x=>contains(x.text,title));if(c)add(i,'commentEvidence',e.name,e.rows[0],c.line,e.name)}
   }
   // Prefer direct textual evidence. When it exists, a different file with
   // only generic translated-name overlap is not assigned to that chapter.
   let candidates=[...edges.values()],strong=candidates.some(x=>x.evidence.some(e=>e.kind!=='nameConceptEvidence'));
   chapter.suppressedNameOnly=strong?candidates.filter(x=>x.evidence.every(e=>e.kind==='nameConceptEvidence')).length:0;
   chapter.links=candidates.filter(x=>!strong||x.evidence.some(e=>e.kind!=='nameConceptEvidence')).sort((a,b)=>a.file.localeCompare(b.file)).map(edge=>({...edge,confidence:edge.evidence.every(e=>e.kind==='nameConceptEvidence')?'nameOnly':'direct',evidence:edge.evidence.sort((a,b)=>priority[a.kind]-priority[b.kind]).slice(0,5).map(({key,...ev})=>ev)}));
   for(let link of chapter.links)sourceLinks.get(link.file)?.push({chapter:chapter.id,file:chapter.file,num:chapter.num,name:chapter.name,label:chapter.label,origin:chapter.origin,headingDoc:chapter.headingDoc,confidence:link.confidence,overview:link.overview,overviewLine:link.overviewLine,evidence:link.evidence});
   chapters.push(chapter)
  }
 }
 function finish(){let reverse=sourceNames.map(file=>({file,source:bySource.get(file)?.source.id||'',readable:bySource.has(file),overview:bySource.get(file)?.overview.text||'',overviewLine:bySource.get(file)?.overview.line||0,chapters:sourceLinks.get(file)||[]}));
 return {chapters,reverse}}
 return {addSource,prepareSource,addPreparedSource,mapDocument,mapEntries,finish};
}
function chapterTrace(sources,index,docNames,sourceNames,keywords=[],rules=new Map,options=null){let mapper=createChapterMapper(sourceNames,keywords,rules,Infinity,options);for(let s of sources)mapper.addSource(s);for(let file of docNames)mapper.mapDocument(file,index.filter(d=>d.file===file));return mapper.finish()}

const api={csvNorm,vocabHeaders,vocabKinds,vocabularyCsvHeader,vocabularyCsvRow,vocabularyCsv,parseVocabularyCsv,parseCsv,csvString,collectSpecialistTerms,specialistTerms,technicalNouns,bodyLineLimit,preparedSize,sourceOverview,streamChapters,createChapterMapper,chapterTrace,docText,docIndex,docxIndex,sourceAnalyze,wholeSource,manualKeywords,decodeSource,dict,norm,match,caption,heading,contains,findTermRange};if(typeof module!=='undefined')module.exports=api;g.TraceCore=api;
})(globalThis);
