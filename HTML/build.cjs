// Licensed under Apache-2.0. Rebuild the standalone app with Node.js.
const fs=require('node:fs'),path=require('node:path');const src=path.join(__dirname,'tests');let html=fs.readFileSync(path.join(src,'app.html'),'utf8');
const safe=x=>JSON.stringify(x).replace(/</g,'\\u003c');
html=html.replace('__DICTIONARY__',()=>safe(fs.readFileSync(path.join(src,'Dictionary.tsv'),'utf8').replace(/^\ufeff/,'')));
for(let [key,name] of [['__ZIP__','zip.js'],['__CORE__','core.js'],['__XLSX__','xlsx.js'],['__APP__','app.js']]){
 const s=fs.readFileSync(path.join(src,name),'utf8');if(/<\/script/i.test(s))throw Error('Unexpected closing script in '+name);html=html.replace(key,()=>s);
}
const dst=process.argv[2]||path.join(__dirname,'TraceabilityHTML.html');fs.writeFileSync(dst,html);console.log(dst);
