// Python en segundo plano. El intérprete, pandas y matplotlib se comparten con ../laboratorio-eda;
// aquí se añaden NumPy completo, SciPy y scikit-learn (carpeta ruedas).
import {loadPyodide} from '../../laboratorio-eda/app/py/pyodide.mjs';
const base=new URL('../../laboratorio-eda/app/py/',import.meta.url).href,aqui=new URL('./',import.meta.url).href;
const RUEDAS=['numpy-2.4.6-cp314-cp314-pyemscripten_2026_0_wasm32.whl','joblib-1.5.3-py3-none-any.whl','threadpoolctl-3.6.0-py3-none-any.whl','scipy-1.18.0-cp314-cp314-pyemscripten_2026_0_wasm32.whl','scikit_learn-1.8.0-cp314-cp314-pyemscripten_2026_0_wasm32.whl'];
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
let corre;const di=t=>postMessage({type:'progress',t});
async function boot(){
 di('Descargando Python');
 const ruedas=Promise.all(RUEDAS.map(f=>pide(aqui+'ruedas/'+f,'arrayBuffer')));ruedas.catch(()=>{});
 const [std,libs]=await Promise.all(['stdlib.json','libs.json'].map(f=>pide(base+f,'json')));
 const py=await loadPyodide({indexURL:base,stdLibURL:URL.createObjectURL(zip(std))});
 di('Preparando pandas y matplotlib');
 const root=py.runPython('import site;site.getsitepackages()[0]')+'/',dirs=new Set;
 const put=(n,d)=>{const p=root+n,dir=p.slice(0,p.lastIndexOf('/'));if(!dirs.has(dir)){py.FS.mkdirTree(dir);dirs.add(dir)}py.FS.writeFile(p,d)};
 const mio=n=>!/^numpy[/-]/.test(n);// NumPy completo llega en su rueda
 for(const [n,t] of Object.entries(libs.txt))if(mio(n))put(n,t);
 for(const [n,t] of Object.entries(libs.b64))put(n,Uint8Array.from(atob(t),c=>c.charCodeAt(0)));
 await Promise.all(Object.entries(libs.nat).filter(([n])=>mio(n)).map(async([n,f])=>put(n,new Uint8Array(await pide(base+f,'arrayBuffer')))));
 di('Preparando scikit-learn');
 // pydoc (que usa SciPy) importa un paginador de consola que aquí no existe
 put('_pyrepl/__init__.py','');put('_pyrepl/pager.py','def _no(*a, **k): pass\nget_pager = pipe_pager = plain_pager = tempfile_pager = tty_pager = _no\ndef plain(t): return t\ndef __getattr__(n): return _no\n');
 for(const b of await ruedas)py.unpackArchive(b,'wheel',{extractDir:root});
 py.runPython(await pide(aqui+'motor.txt','text'));py.runPython('import sklearn');corre=py.globals.get('_corre');postMessage({type:'ready'})}
onmessage=e=>{const m=e.data;try{postMessage({type:'done',id:m.id,res:JSON.parse(corre(m.code,m.nuevo,m.num))})}catch(x){postMessage({type:'done',id:m.id,err:String(x.message||x)})}};
boot().catch(e=>postMessage({type:'fail',err:String(e.message||e)}));
