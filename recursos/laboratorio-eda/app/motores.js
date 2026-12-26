// Los dos motores comparten la misma interfaz: listo(), corre({code,pre,sol,o}) → {out,err,figs,msg}, para()
const BASE=new URL('./',document.baseURI).href;
function motorPy(aviso){let w,prom,n=0,pend=new Map,datos=null,cargada=null;
 const abre=()=>prom||(prom=new Promise((ok,mal)=>{w=new Worker(BASE+'py-worker.js',{type:'module'});
  w.onerror=e=>{prom=null;mal(Error(e.message||'No se pudo iniciar Python'))};
  w.onmessage=({data:m})=>{if(m.type==='progress')aviso(m.t);else if(m.type==='ready')ok();else if(m.type==='fail'){prom=null;mal(Error(m.err))}else{const p=pend.get(m.id);pend.delete(m.id);p&&(m.err?p[1](Error(m.err)):p[0](m.res))}}}));
 const pide=x=>new Promise((a,b)=>{pend.set(++n,[a,b]);w.postMessage({id:n,...x})});
 return{datos(f,v){datos=f;this.v=v},async corre(j){await abre();if(cargada!==this.v){await pide({files:datos,job:{carga:1}});cargada=this.v}return pide({job:j})},abre,
  para(){w&&w.terminate();for(const p of pend.values())p[1](Error('Detenido'));pend.clear();prom=null;cargada=null}}}
function motorR(aviso){let R,prom,datos=null,cargada=null,corta=null;
 const abre=()=>prom||(prom=(async()=>{aviso('Descargando R');const {WebR}=await import(BASE+'r/webr.js');R=new WebR({baseUrl:BASE+'r/',channelType:3,interactive:false});await R.init();aviso('Preparando R');
   // R necesita al menos la zona horaria UTC para trabajar con fechas
   await R.evalRVoid('dir.create("/tmp/zoneinfo");Sys.setenv(TZDIR="/tmp/zoneinfo")');
   {const u=Uint8Array.from(atob('VFppZjIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAQAAAAAAABVVEMAVFppZjIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAQAAAAAAABVVEMAClVUQzAK'),c=>c.charCodeAt(0));for(const z of ['UTC','GMT'])await R.FS.writeFile('/tmp/zoneinfo/'+z,u)}
   await R.evalRVoid('Sys.setenv(TZ="UTC");suppressWarnings({as.Date("01/01/2023","%d/%m/%Y");format(as.Date("2023-01-01"),"%m");format(Sys.time())})');
   await R.evalRVoid(await (await fetch(BASE+'motor_r.txt')).text());// webR vuelve al dispositivo anterior tras cada captura: debe existir uno
   await R.evalRVoid('options(device=function(...) webr::canvas(width=640,height=420,capture=TRUE)); webr::canvas(width=640,height=420,capture=TRUE)')})().catch(e=>{prom=null;throw e}));
 const img=async b=>{const c=document.createElement('canvas');c.width=b.width;c.height=b.height;c.getContext('2d').drawImage(b,0,0);return c.toDataURL('image/png').split(',')[1]};
 const q=JSON.stringify;
 const va=async j=>{const s=await new R.Shelter();try{
   const r=await s.captureR('.lab$corre('+q(j.code)+','+q(j.pre||'')+')',{withAutoprint:false,captureStreams:true,captureConditions:false,captureGraphics:{width:640,height:420,bg:'white',capture:true}});
   const out=r.output.filter(x=>x.type==='stdout'||x.type==='stderr').map(x=>x.data).join('\n').slice(0,12000),err=await r.result.toString(),figs=await Promise.all(r.images.map(img));let msg='',val;
   if(j.sol&&!err){const op='list('+Object.entries(j.o||{}).map(([k,v])=>k+'='+v).join(',')+')';
    const t=await s.captureR('.lab$revisa('+q(j.sol)+','+q(j.pre||'')+','+op+')',{withAutoprint:false,captureConditions:false,captureGraphics:{width:640,height:420,capture:true}});msg=await t.result.toString();
    if(j.prueba)val=await (await s.evalR('local({solucion<-'+q(j.sol)+';previo<-'+q(j.pre||'')+';'+j.prueba+'})')).toJs()}
   return{out,err,figs,msg,val}}finally{s.purge()}};
 return{datos(f,v){datos=f;this.v=v},abre,async corre(j){await abre();const fin=new Promise((_,b)=>corta=()=>b(Error('Detenido')));
   if(cargada!==this.v){for(const [n,t] of Object.entries(datos))await R.FS.writeFile('/home/web_user/'+n,new TextEncoder().encode(t));await R.evalRVoid('setwd("/home/web_user");.lab$carga()');cargada=this.v}
   return Promise.race([va(j),fin])},
  para(){try{R&&R.close()}catch{}corta&&corta();prom=null;cargada=null}}}
