const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const fmt=v=>Math.abs(v)>=1000?Math.round(v).toLocaleString('es'):String(+(+v).toFixed(3));
function ticks(a,b,n){const s=(b-a)/n,p=10**Math.floor(Math.log10(s)),k=[1,2,2.5,5,10].find(m=>m*p>=s*.999)*p,o=[];for(let v=Math.ceil(a/k-1e-9)*k;v<=b+k*1e-6;v+=k)o.push(+v.toFixed(8));return o}
function partir(t,max){const o=[''];for(const w of String(t).split(' ')){const l=o.length-1;if((o[l]+' '+w).trim().length>max&&o[l])o.push(w);else o[l]=(o[l]+' '+w).trim()}return o}
const RO=new ResizeObserver(es=>es.forEach(e=>e.target._d&&e.target._d()));
// Dibuja una gráfica a partir de {title,x,y,m:[marcas]}
function grafica(s){
 const f=document.createElement('figure'),nom=s.m.filter(m=>m.n),leg=new Map(nom.map(m=>[m.n,m]));
 f.innerHTML=(s.title?`<figcaption>${esc(s.title)}</figcaption>`:'')+(leg.size>1?`<div class="leg">${[...leg.values()].map(m=>`<span><i style="background:var(--c${m.c})"></i>${esc(m.n.replace('Estandar','Estándar'))}</span>`).join('')}</div>`:'')+`<svg role="img" aria-label="${esc(s.title||'Gráfica')}"></svg>`;
 const tb=[];s.m.forEach(m=>{if(m.k=='bar')m.d.forEach(d=>tb.push([s.x.cat?s.x.cat[d[0]]:d[0],m.n||'',fmt(d[1])]))});
 if(tb.length>1&&tb.length<41)f.insertAdjacentHTML('beforeend',`<details><summary>Ver en tabla</summary><table><tbody>${tb.map(r=>`<tr>${r.filter((v,i)=>i!=1||leg.size>1).map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></details>`);
 const g=$('svg',f);let W=0;
 g._d=()=>{const w=g.clientWidth;if(w&&w!=W){W=w;dib(g,s,w)}};RO.observe(g);return f}
function dib(g,s,W){
 const X=s.x||{},Y=s.y||{},yl=Y.l&&!Y.hide?18:0,H0=(s.h||Math.max(250,Math.min(340,W*.6)))+yl,hit=[];let o='';
 const val=ax=>{const v=[];s.m.forEach(m=>{const d=m.d||[];
  if(ax=='x'){if(m.k=='hist')d.forEach(q=>v.push(q[0],q[1]));else if(m.k=='errx')d.forEach(q=>v.push(q[1],q[2]));else if(m.k=='vl')v.push(m.x);else d.forEach(q=>v.push(q[0]))}
  else{if(m.k=='hist')d.forEach(q=>v.push(q[2]));else if(m.k=='area'||m.k=='err')d.forEach(q=>v.push(q[1],q[2]));else if(m.k=='box')d.forEach(q=>v.push(q[1],q[5],...q[6]));else if(m.k=='hl')v.push(m.y);else if(m.k!='errx'&&m.k!='vl')d.forEach(q=>v.push(q[1]))}});return v};
 const esc2=(A,v)=>{if(A.cat)return[-.5,A.cat.length-.5];let a=Math.min(...v),b=Math.max(...v);const p=(b-a||1)*.06;const z=A===Y&&s.m.some(m=>m.k=='bar'||m.k=='hist'),q=z&&s.m.some(m=>m.lab)?p*2:p;if(z){a=Math.min(a,0);b=Math.max(b,0)}a=A.min??(z&&a==0?0:a-q);b=A.max??(z&&b==0?0:b+q);return[a,b]};
 const [x0,x1]=esc2(X,val('x')),[y0,y1]=esc2(Y,val('y'));
 const top=(s.m.some(m=>m.k=='vl'&&m.t)?34:14)+yl,yc=Y.cat&&Y.cat.some(Boolean),lc=yc?Math.min(W*.36,Math.max(...Y.cat.map(t=>t.length))*7+12):0,
  L=Y.hide?6:Y.cat?(yc?lc:8):46,nx=X.cat?X.cat.length:0,cw=(W-L-10)/(nx||1),lin=nx?X.cat.map(t=>partir(t,Math.max(6,cw/7.6))):[],mxl=Math.max(1,...lin.map(l=>l.length)),salta=nx>12&&cw<20?Math.ceil(20/cw):1,gira=nx&&nx<=12&&Math.max(...lin.flat().map(t=>t.length))*6.9>cw,B=(X.l?24:4)+8+(gira?Math.max(...X.cat.map(t=>String(t).length))*4.5+12:mxl*16),H=H0+(gira?B-60:0),
  px=v=>L+(v-x0)/(x1-x0)*(W-L-10),py=v=>H-B-(v-y0)/(y1-y0)*(H-B-top),py2=v=>Y.cat?py(v):py(Math.max(y0,Math.min(y1,v)));
 g.setAttribute('viewBox',`0 0 ${W} ${H}`);g.style.height=H+'px';
 if(!Y.cat&&!Y.hide)ticks(y0,y1,5).forEach(t=>{o+=`<line x1="${L}" x2="${W-10}" y1="${py(t)}" y2="${py(t)}" stroke="var(--line)"/><text x="${L-7}" y="${py(t)+4}" text-anchor="end">${fmt(t)}</text>`});
 if(yc)Y.cat.forEach((t,i)=>partir(t,Math.floor((lc-8)/6.6)).forEach((r,j,a)=>o+=`<text x="${L-10}" y="${py(i)+4+(j-(a.length-1)/2)*15}" text-anchor="end">${esc(r)}</text>`));
 o+=`<line x1="${L}" x2="${W-10}" y1="${H-B}" y2="${H-B}" stroke="var(--mut)"/>`;
 if(gira)X.cat.forEach((t,i)=>o+=`<text transform="translate(${px(i)+5},${H-B+14}) rotate(-40)" text-anchor="end">${esc(t)}</text>`);
 else if(X.cat)X.cat.forEach((t,i)=>{if(i%salta==0)lin[i].forEach((r,j)=>o+=`<text x="${px(i)}" y="${H-B+18+j*15}" text-anchor="middle">${esc(r)}</text>`)});
 else ticks(x0,x1,W<420?5:8).forEach(t=>o+=`<text x="${px(t)}" y="${H-B+18}" text-anchor="middle">${fmt(t)}</text>`);
 if(X.l)o+=`<text x="${(L+W-10)/2}" y="${H-4}" text-anchor="middle">${esc(X.l)}</text>`;
 if(Y.l&&!Y.hide)o+=`<text x="2" y="11">${esc(Y.l)}</text>`;
 const bars=s.m.filter(m=>m.k=='bar'&&!m.stack);
 // Etiquetas de valor: el mismo formato para todas las barras, o ninguna si no caben
 const lb=s.m.filter(m=>m.lab).flatMap(m=>m.d.map(q=>q[1])),nb=Math.max(1,bars.length),sitio=nb>1?Math.min(cw*.76,nb*64)/nb:cw-2,
  eti=[fmt,v=>v.toFixed(2),v=>v.toFixed(1)].find((h,i)=>lb.every(v=>h(v).length*7.4<=sitio)&&(i<2||Math.max(...lb.map(Math.abs))>=2));
 // Con barras, el nombre de la línea de referencia va arriba a la derecha para no tapar valores
 const hls=s.m.filter(m=>m.k=='hl'&&m.t).map(m=>m.t).join(' y '),arr=bars.length&&hls&&yl&&(hls.length+4)*7.4+Y.l.length*7<W-10;
 if(arr)o+=`<path d="M${W-16-hls.length*7.4-22},7h20" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="5 4"/><text class="v" x="${W-10}" y="11" text-anchor="end">${esc(hls)}</text>`;
 s.m.forEach(m=>{const c=`var(--c${m.c||0})`,d=m.d||[],nm=m.n?m.n+': ':'';
  if(m.k=='bar'){const k=m.stack?1:bars.length,i=m.stack?0:bars.indexOf(m),tw=Math.min(cw*.76,k*64),bw=tw/k-(k>1?2:0);d.forEach(q=>{const x=px(q[0])-tw/2+i*tw/k,y=py(q[1]),b=py(Math.max(0,y0));o+=`<rect x="${x}" y="${Math.min(y,b)}" width="${Math.max(1,bw)}" height="${Math.abs(b-y)}" fill="${c}"/>`;const t=m.lab&&eti?eti(q[1]).replace(/^-(0\.?0*)$/,'$1'):'';if(t)o+=`<text class="v" x="${x+bw/2}" y="${q[1]<0?y+15:y-5}" text-anchor="middle">${t}</text>`;hit.push([x+bw/2,(y+b)/2,nm+(X.cat?X.cat[q[0]]+', ':'')+fmt(q[1]),bw/2+4,Math.abs(b-y)/2+8])})}
  if(m.k=='hist')d.forEach(q=>{const a=px(q[0]),b=px(q[1]),y=py(q[2]);o+=`<rect x="${a+1}" y="${y}" width="${Math.max(1,b-a-2)}" height="${H-B-y}" fill="${c}"/>`;hit.push([(a+b)/2,(y+H-B)/2,`${fmt(q[0])} a ${fmt(q[1])}: ${q[2]}`,(b-a)/2,(H-B-y)/2+8])});
  if(m.k=='area'){o+=`<path d="M${d.map(q=>px(q[0])+','+py2(q[2])).join('L')}L${d.slice().reverse().map(q=>px(q[0])+','+py2(q[1])).join('L')}Z" fill="${c}" opacity="${m.o||.85}"/>`}
  if(m.k=='line'){const P=d.map(q=>[px(q[0]),py2(q[1])]);o+=`<path d="M${P.map((q,i)=>m.step&&i?`H${q[0]}V${q[1]}`:(i?'L':'')+q[0]+','+q[1]).join('')}" fill="none" stroke="${c}" stroke-width="${m.thin?1.2:2.5}" ${m.dash?'stroke-dasharray="6 5"':''} stroke-linejoin="round"/>`;if(m.dot)P.forEach(q=>o+=`<circle cx="${q[0]}" cy="${q[1]}" r="5" fill="${c}" stroke="var(--bg)" stroke-width="2"/>`);if(!m.thin)d.forEach((q,i)=>hit.push([P[i][0],P[i][1],nm+(X.cat?X.cat[q[0]]??'':fmt(q[0]))+' → '+fmt(q[1]),18,18]))}
  if(m.k=='pt')d.forEach(q=>{o+=`<circle cx="${px(q[0])}" cy="${py2(q[1])}" r="${d.length>150?3.4:4.5}" fill="${c}" fill-opacity=".55"/>`;hit.push([px(q[0]),py2(q[1]),nm+fmt(q[0])+' ; '+fmt(q[1]),10,10])});
  if(m.k=='err')d.forEach(q=>{const x=px(q[0]);o+=`<path d="M${x-7},${py(q[1])}h14M${x-7},${py(q[2])}h14M${x},${py(q[1])}V${py(q[2])}" stroke="${c}" stroke-width="2.5" fill="none"/><circle cx="${x}" cy="${py(q[3])}" r="6" fill="${c}"/>`;hit.push([x,py(q[3]),`${fmt(q[3])} [${fmt(q[1])}, ${fmt(q[2])}]`,20,40])});
  if(m.k=='errx')d.forEach(q=>{const y=py(q[0]),e=q[3]??(q[1]+q[2])/2,a=px(Math.max(x0,q[1])),b=px(Math.min(x1,q[2]));o+=`<path d="M${a},${y}H${b}" stroke="${c}" stroke-width="2.5"/><circle cx="${px(e)}" cy="${y}" r="${Y.cat&&Y.cat.length>12?3.5:6}" fill="${c}"/>`;hit.push([px(e),y,(yc?Y.cat[q[0]]+': ':'')+`${fmt(e)} [${fmt(q[1])}, ${fmt(q[2])}]`,Math.max(20,(b-a)/2),8])});
  if(m.k=='box')d.forEach(q=>{const x=px(q[0]),w=Math.min(cw*.5,90);o+=`<path d="M${x},${py(q[1])}V${py(q[5])}" stroke="var(--ink)" stroke-width="1.5"/><rect x="${x-w/2}" y="${py(q[4])}" width="${w}" height="${py(q[2])-py(q[4])}" fill="${c}"/><path d="M${x-w/2},${py(q[3])}h${w}" stroke="var(--ink)" stroke-width="3"/>`+q[6].map(v=>`<circle cx="${x}" cy="${py(v)}" r="4" fill="none" stroke="var(--ink)" stroke-width="1.5"/>`).join('');hit.push([x,py(q[3]),`Mediana ${fmt(q[3])}; Q1 ${fmt(q[2])}; Q3 ${fmt(q[4])}`,w/2,60])});
  if(m.k=='vl'){const x=px(m.x),r=x>W*.72;o+=`<path d="M${x},${yl+(m.low?28:16)}V${H-B}" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="5 4"/><text class="v" x="${x+(m.t&&x<L+34?-4:0)}" y="${yl+(m.low?26:12)}" text-anchor="${r?'end':x<L+60?'start':'middle'}">${esc(m.t||'')}</text>`}
  if(m.k=='hl'){o+=`<path d="M${L},${py(m.y)}H${W-10}" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="5 4"/><text class="v" x="${W-12}" y="${py(m.y)-6}" text-anchor="end">${esc(arr?'':m.t||'')}</text>`}});
 g.innerHTML=o;const tip=$('#tip');
 g.onpointermove=g.onpointerdown=e=>{const b=g.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;let q=null,m=1e9;for(const h of hit){const dx=Math.abs(h[0]-x),dy=Math.abs(h[1]-y);if(dx<=h[3]&&dy<=h[4]&&dx+dy<m){m=dx+dy;q=h}}
  tip.hidden=!q;if(q){tip.textContent=q[2];const w=tip.offsetWidth;tip.style.left=Math.max(6,Math.min(innerWidth-w-6,e.clientX-w/2))+'px';tip.style.top=Math.max(4,e.clientY-46)+'px'}};
 g.onpointerleave=()=>tip.hidden=true}
