// Datos de práctica INVENTADOS. Cada semilla da otra versión con la misma estructura y los mismos problemas.
function azar(s){s=(s*2654435761)>>>0;const u=()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
 const n=(m=0,d=1)=>m+d*Math.sqrt(-2*Math.log(1-u()))*Math.cos(2*Math.PI*u());
 return{u,n,int:(a,b)=>a+Math.floor(u()*(b-a+1)),de:a=>a[Math.floor(u()*a.length)],mezcla:a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(u()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}}}
const csv=(cab,filas)=>[cab.join(','),...filas.map(f=>f.map(x=>x==null?'':/[",]/.test(x)?'"'+x+'"':x).join(','))].join('\n')+'\n';
const f1=(x,min=0)=>Math.max(min,x).toFixed(1),dos=x=>String(x).padStart(2,'0');
function datosAire(s=1){const g=azar(s+100),est=[['Ávila','Ávila 1',40.66,-4.70,.7],['Burgos','Burgos 1',42.34,-3.70,1],['León','León 1',42.60,-5.57,1.1],['León','León 2',42.55,-6.59,.9],['Palencia','Palencia 1',42.01,-4.53,.8],['Salamanca','Salamanca 1',40.97,-5.66,.95],['Segovia','Segovia 1',40.95,-4.12,.8],['Soria','Soria 1',41.77,-2.47,.6],['Valladolid','Valladolid 1',41.65,-4.72,1.4],['Valladolid','Valladolid 2',41.63,-4.75,1.2],['Zamora','Zamora 1',41.50,-5.75,.75]];
 const filas=[],polvo=new Set;while(polvo.size<7)polvo.add(g.int(30,330));
 for(let d=0;d<365;d++){const D=new Date(Date.UTC(2023,0,1+d)),fe=dos(D.getUTCDate())+'/'+dos(D.getUTCMonth()+1)+'/2023',fin=[0,6].includes(D.getUTCDay()),inv=Math.cos(2*Math.PI*(d-10)/365),dia=g.n();
  for(const [p,e,la,lo,k] of est){const base=(18+8*inv+(fin?-4:2)+3*dia)*k;
   const no2=base+g.n(0,3.5),no=Math.exp(1.1+.055*no2+.25*inv+g.n(0,.42)),o3=58-22*inv-.35*no2+g.n(0,9),pm=(polvo.has(d)?g.n(62,12):0)+Math.exp(2.45+.022*no2+g.n(0,.38));
   const falta=q=>g.u()<q,averia=e==='Soria 1'&&d>=185&&d<237;
   filas.push([fe,p,e,falta(.05)?null:f1(no,.5),falta(.05)?null:f1(no2,1),averia||falta(.06)?null:f1(o3,2),falta(.1)?null:f1(pm,1),falta(.62)?null:f1(pm*.55+g.n(0,1.5),.5),falta(.15)?null:f1(Math.exp(1.1+g.n(0,.4)),.5),falta(.7)?null:f1(.3+no/60+g.n(0,.08),.1),la,lo])}}
 for(let i=0;i<5;i++)filas.splice(g.int(200,3800),0,[dos(g.int(1,28))+'/06/2023','Madrid','Madrid 1',f1(g.n(20,5)),f1(g.n(38,5)),f1(g.n(60,6)),f1(g.n(24,4)),null,f1(4),null,40.42,-3.70]);
 return csv(['Fecha','Provincia','Estacion','NO','NO2','O3','PM10','PM25','SO2','CO','Latitud','Longitud'],filas)}
function datosVentas(s=1){const g=azar(s+200),C=['Bogotá','Lima','Quito','Madrid'],K={Libros:22,Ropa:48,Hogar:75,Tecnología:420},filas=[];
 const su=c=>{const r=g.u();return r<.62?c:r<.74?c.toUpperCase():r<.86?c.toLowerCase():r<.93?' '+c:c+' '};
 for(let i=1;i<=300;i++){const k=g.de(['Libros','Libros','Libros','Ropa','Ropa','Hogar','Hogar','Tecnología']),pr=Math.max(3,K[k]*Math.exp(g.n(0,.35))*(k==='Tecnología'&&g.u()<.2?3:1)).toFixed(2),[a,b]=pr.split('.');
  filas.push([1000+i,dos(g.int(1,28))+'/'+dos(g.int(1,12))+'/2024',su(g.de(C)),k,a.replace(/\B(?=(\d{3})+$)/g,'.')+','+b,g.u()<.03?-1:i===150?500:1+Math.floor(-Math.log(1-g.u())*1.8),g.u()<.08?null:g.de(['Tarjeta','Tarjeta','Efectivo','Transferencia'])])}
 for(let i=0;i<12;i++){let j;do j=g.int(0,filas.length-1);while(filas[j][5]===500);filas.splice(g.int(0,filas.length),0,[...filas[j]])}
 return csv(['id','fecha','ciudad','categoria','precio','cantidad','pago'],filas)}
function datosAlumnos(s=1){const g=azar(s+300),F={Artes:[6,7.4],Ciencias:[12,6],Ingeniería:[18,4.6]},filas=[];
 for(let i=1;i<=240;i++){const f=g.de(['Artes','Ciencias','Ciencias','Ingeniería','Ingeniería']),[mh,b]=F[f],h=Math.max(1,g.n(mh,2)),m=g.de(['Clase','Taller']),as=Math.min(100,Math.max(35,g.n(80,11))),pre=Math.min(10,Math.max(1,b+g.n(0,.8)));
  const nota=Math.min(10,Math.max(0,b+.24*(h-mh)+.35*(pre-b)+(m==='Taller'?.45:0)+.015*(as-80)+g.n(0,.5))),es=g.u()*10;
  filas.push([i,f,m,g.de(['sí','no','no']),h.toFixed(1),g.n(6.9,.9).toFixed(1),as.toFixed(0),es.toFixed(1),Math.max(0,88-2.4*(es-5)**2+g.n(0,7)).toFixed(1),pre.toFixed(1),nota.toFixed(1),Math.round(Math.exp(g.n(7.2,.65)))])}
 return csv(['id','facultad','metodo','trabaja','horas','sueno','asistencia','estres','rendimiento','nota_previa','nota','ingreso'],filas)}
const archivos=s=>({'aire.csv':datosAire(s),'ventas.csv':datosVentas(s),'alumnos.csv':datosAlumnos(s)});
