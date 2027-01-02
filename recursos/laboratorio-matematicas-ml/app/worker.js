// Python en segundo plano, solo con NumPy. El intérprete y la rueda se comparten con los laboratorios de EDA y de machine learning.
import {loadPyodide} from '../../laboratorio-eda/app/py/pyodide.mjs';
const base=new URL('../../laboratorio-eda/app/py/',import.meta.url).href,ruedas=new URL('../../laboratorio-machine-learning/app/ruedas/',import.meta.url).href;
const crcT=Uint32Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xEDB88320^(n>>>1):n>>>1;return n>>>0});
const crc=b=>{let c=~0;for(const x of b)c=crcT[(c^x)&255]^(c>>>8);return ~c>>>0};
// La biblioteca estándar viene como archivos de texto: se arma aquí el paquete que Python espera.
function zip(files){const te=new TextEncoder,parts=[],dir=[];let off=0,n=0;
 for(const [name,t] of Object.entries(files)){const nb=te.encode(name),d=te.encode(t),c=crc(d);
  const h=(sig,extra)=>{const v=new DataView(new ArrayBuffer(extra?46:30));let p=0;const u2=x=>{v.setUint16(p,x,true);p+=2},u4=x=>{v.setUint32(p,x,true);p+=4};
   u4(sig);if(extra)u2(20);u2(20);u2(0x800);u2(0);u2(0);u2(0x5821);u4(c);u4(d.length);u4(d.length);u2(nb.length);u2(0);if(extra){u2(0);u2(0);u2(0);u4(0);u4(off)}return new Uint8Array(v.buffer)};
  dir.push(h(0x02014b50,true),nb);parts.push(h(0x04034b50,false),nb,d);off+=30+nb.length+d.length;n++}
 const ds=dir.reduce((a,b)=>a+b.length,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,n,true);e.setUint16(10,n,true);e.setUint32(12,ds,true);e.setUint32(16,off,true);
 return new Blob([...parts,...dir,e.buffer])}
const pide=async(u,como)=>{const r=await fetch(u);if(!r.ok)throw Error(u.split('/').pop()+' '+r.status);return r[como]()};
const di=t=>postMessage({type:'progress',t});let py;
async function boot(){
 di('Descargando Python');
 const np=pide(ruedas+'numpy-2.4.6-cp314-cp314-pyemscripten_2026_0_wasm32.whl','arrayBuffer');np.catch(()=>{});
 const std=await pide(base+'stdlib.json','json');
 py=await loadPyodide({indexURL:base,stdLibURL:URL.createObjectURL(zip(std))});
 di('Preparando NumPy');
 py.unpackArchive(await np,'wheel',{extractDir:py.runPython('import site;site.getsitepackages()[0]')});
 py.runPython('import numpy');postMessage({type:'ready'})}
onmessage=({data:m})=>{const s=[];py.setStdout({batched:t=>s.push(t)});py.setStderr({batched:t=>s.push(t)});const ns=py.toPy({});
 try{py.runPython(m.code,{globals:ns});postMessage({type:'done',out:s.join('\n')})}
 catch(x){const t=String(x.message||x).trim().split('\n'),i=t.findIndex(l=>l.includes('<exec>'));postMessage({type:'done',out:s.join('\n'),err:(i>=0?t.slice(i):t.slice(-1)).join('\n').replace(/File "<exec>", /g,'')})}finally{ns.destroy()}};
boot().catch(e=>postMessage({type:'fail',err:String(e.message||e)}));
