// File System Access test adapter for the simulated DOM.
module.exports=function(ctx,downloads,names=[]){
 const events=[],files=new Map(),dirs=new Set();
 function dir(path){
  return {name:path.split('/').pop(),async getDirectoryHandle(name,opts={}){
   const p=path+'/'+name;
   if(!opts.create&&!dirs.has(p))throw Object.assign(Error('Not found'),{name:'NotFoundError'});
   dirs.add(p);return dir(p);
  },async getFileHandle(name,opts={}){
   const p=path+'/'+name;
   if(!files.has(p)){
    if(!opts.create)throw Object.assign(Error('missing'),{name:'NotFoundError'});
    files.set(p,new File([],name));
   }
   return {name,getFile:async()=>files.get(p),async createWritable(){
   let parts=[];return {async write(data){events.push(['write',p,data.length]);parts.push(data)},async truncate(n){parts=[new Blob(parts).slice(0,n)]},async close(){events.push(['close',p]);files.set(p,new File(parts,name,{type:'text/csv;charset=utf-8'}))},async abort(){events.push(['abort',p]);parts=[]}};
  }}}};
 }
 ctx.testFS={events,files};
 ctx.showDirectoryPicker=async opts=>{events.push(['picker',opts.mode]);return dir('output')};
 const original=ctx.showSaveFilePicker;
 ctx.showSaveFilePicker=async opts=>{
  const name=opts.suggestedName;
  if(name==='TraceabilityInput.csv'&&original)return original(opts);
  let parts=[];return {name,async createWritable(){return {async write(data){events.push(['write',name,data.length]);parts.push(data)},async close(){downloads.push(new Blob(parts,{type:({'html':'text/html;charset=utf-8','zip':'application/zip','xlsx':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','csv':'text/csv;charset=utf-8'})[name.split('.').pop()]}));names.push(name)},async abort(){parts=[]}}}};
 };
};
