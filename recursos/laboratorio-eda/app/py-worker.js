// Intérprete de Python (Pyodide) en segundo plano: así un bucle infinito no congela la página.
import {loadPyodide} from './py/pyodide.mjs';
const base=new URL('./py/',import.meta.url).href;
const crcT=Uint32Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xEDB88320^(n>>>1):n>>>1;return n>>>0});
const crc=b=>{let c=~0;for(const x of b)c=crcT[(c^x)&255]^(c>>>8);return ~c>>>0};
// Python espera su biblioteca estándar como un único paquete; se arma aquí a partir de los archivos de texto.
function zip(files){const te=new TextEncoder,parts=[],dir=[];let off=0,n=0;
 for(const [name,t] of Object.entries(files)){const nb=te.encode(name),d=te.encode(t),c=crc(d);
  const h=(sig,extra)=>{const v=new DataView(new ArrayBuffer(extra?46:30));let p=0;const u2=x=>{v.setUint16(p,x,true);p+=2},u4=x=>{v.setUint32(p,x,true);p+=4};
   u4(sig);if(extra)u2(20);u2(20);u2(0x800);u2(0);u2(0);u2(0x5821);u4(c);u4(d.length);u4(d.length);u2(nb.length);u2(0);if(extra){u2(0);u2(0);u2(0);u4(0);u4(off)}return new Uint8Array(v.buffer)};
  dir.push(h(0x02014b50,true),nb);parts.push(h(0x04034b50,false),nb,d);off+=30+nb.length+d.length;n++}
 const ds=dir.reduce((a,b)=>a+b.length,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,n,true);e.setUint16(10,n,true);e.setUint32(12,ds,true);e.setUint32(16,off,true);
 return new Blob([...parts,...dir,e.buffer])}
let py,put,sns=false;
async function boot(){
 const say=t=>postMessage({type:'progress',t});
 say('Descargando Python');
 const [std,libs]=await Promise.all(['stdlib.json','libs.json'].map(f=>fetch(base+f).then(r=>{if(!r.ok)throw Error(f+' '+r.status);return r.json()})));
 const stdLibURL=URL.createObjectURL(zip(std));
 py=await loadPyodide({indexURL:base,stdLibURL});
 say('Preparando pandas y matplotlib');
 const root=py.runPython('import site;site.getsitepackages()[0]')+'/',dirs=new Set;
 put=(n,d)=>{const p=root+n,dir=p.slice(0,p.lastIndexOf('/'));if(!dirs.has(dir)){py.FS.mkdirTree(dir);dirs.add(dir)}py.FS.writeFile(p,d)};
 for(const [n,t] of Object.entries(libs.txt))put(n,t);
 for(const [n,t] of Object.entries(libs.b64))put(n,Uint8Array.from(atob(t),c=>c.charCodeAt(0)));
 await Promise.all(Object.entries(libs.nat).map(async([n,f])=>{const r=await fetch(base+f);if(!r.ok)throw Error(f);put(n,new Uint8Array(await r.arrayBuffer()))}));
 py.runPython((await (await fetch(new URL('./motor_py.txt',import.meta.url))).text()));
 postMessage({type:'ready'});
}
onmessage=async e=>{const m=e.data;try{
 if(m.files)for(const [n,t] of Object.entries(m.files))py.FS.writeFile(n,t);
 if(!sns&&/\bseaborn\b/.test(m.job.code||'')){postMessage({type:'progress',t:'Cargando seaborn'});const r=await fetch(base+'seaborn.json');if(!r.ok)throw Error('No se pudo cargar seaborn');for(const [n,t] of Object.entries(await r.json()))put(n,t);py.runPython('import importlib;importlib.invalidate_caches()');sns=true}
 const f=py.globals.get('_lab_corre');const res=f(JSON.stringify(m.job));f.destroy();postMessage({type:'done',id:m.id,res:JSON.parse(res)})
}catch(x){postMessage({type:'done',id:m.id,err:String(x.message||x)})}};
boot().catch(e=>postMessage({type:'fail',err:String(e.message||e)}));
