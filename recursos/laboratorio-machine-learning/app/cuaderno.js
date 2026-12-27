/* Visor de cuadernos: lee los .ipynb, pinta texto y fórmulas, y ejecuta las celdas de Python en el navegador. */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const FLU=[['Definir la pregunta','¿Predices un número, una clase, o buscas grupos? ¿Qué error te sale más caro?'],['Conocer los datos','Tamaño, valores faltantes, extremos y proporción de cada clase. Haz gráficos antes que modelos.'],['Separar la prueba','Aparta un 20 % y no lo mires. Es tu simulacro del mundo real.',1],['Preprocesar','Rellenar, escalar y codificar, dentro de un <code>Pipeline</code> para que solo aprenda del entrenamiento.'],['Entrenar algo simple','Un modelo básico marca la nota que los demás deben superar.'],['Validar y ajustar','Compara modelos e hiperparámetros con validación cruzada, sin tocar la prueba.',1],['Evaluar una vez','Usa la prueba con el modelo ya elegido. Si vuelves a ajustar después, deja de ser imparcial.',1],['Explicar y vigilar','Muestra qué variables pesan, documenta y revisa el rendimiento con datos nuevos.']];
const CHK=['Separé la prueba antes de escalar o rellenar','Fijé <code>random_state</code>','Comparé contra un modelo simple','Elegí la métrica según el coste de cada error','Revisé si las clases están desbalanceadas','Ajusté con validación cruzada y no con la prueba','Miré los errores uno por uno','Documenté datos, versión y decisiones'];
const FOLDS={"3": [0.968, 0.968, 0.989], "4": [0.972, 0.958, 0.972, 0.993], "5": [0.974, 0.947, 0.965, 0.991, 0.991], "6": [0.979, 0.968, 0.958, 0.968, 0.989, 0.989], "7": [0.988, 0.963, 0.963, 0.951, 0.988, 0.988, 1.0], "8": [0.986, 0.958, 0.958, 0.972, 0.958, 0.986, 0.986, 1.0], "9": [0.984, 0.969, 1.0, 0.968, 0.937, 0.984, 0.984, 0.984, 1.0], "10": [0.982, 0.982, 0.947, 0.947, 0.982, 0.947, 1.0, 0.982, 0.982, 1.0]};
const GUIA=[['lineal','Número','Muy fácil','No','Nada'],['polinomica','Número','Medio','Recomendable','degree'],['regularizacion','Número','Fácil','Sí','alpha'],['boosting','Número o clase','Difícil','No','learning_rate'],['logistica','Clase','Muy fácil','Sí','Umbral'],['knn','Número o clase','Fácil','Sí','n_neighbors'],['arbol','Número o clase','Muy fácil','No','max_depth'],['bosque','Número o clase','Medio','No','n_estimators'],['svm','Número o clase','Difícil','Sí','C y gamma'],['kmeans','Grupos','Fácil','Sí','n_clusters']];
const NAV=[['metodologia','Metodología'],...IDS.map(k=>[k,A[k].n]),['comparar','Comparar']];
const COLAB='https://colab.research.google.com/github/wilson-becerra-h/wilson-becerra-h.github.io/blob/main/recursos/laboratorio-machine-learning/notebooks/';
let hecho={},chk={};
try{hecho=JSON.parse(localStorage.getItem('labml-ok')||'{}');chk=JSON.parse(localStorage.getItem('labml-chk')||'{}')}catch(e){}
const guarda=()=>{try{localStorage.setItem('labml-ok',JSON.stringify(hecho));localStorage.setItem('labml-chk',JSON.stringify(chk))}catch(e){}};

/* ---------- Markdown con LaTeX ---------- */
function tex(t,d){try{return katex.renderToString(t,{displayMode:d,throwOnError:false,strict:false})}catch(e){return esc(t)}}
function enLinea(s){const g=[],mete=h=>`\u0001${g.push(h)-1}\u0001`;
 s=s.replace(/\$\$([\s\S]+?)\$\$/g,(_,t)=>mete(tex(t,true))).replace(/`([^`]+)`/g,(_,t)=>mete(`<code>${esc(t)}</code>`)).replace(/\$([^$\n]+)\$/g,(_,t)=>mete(tex(t,false)));
 s=esc(s).replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/\*([^*\s][^*]*)\*/g,'<em>$1</em>').replace(/\[([^\]]+)\]\(([^)\s]+)\)/g,'<a href="$2">$1</a>');
 return s.replace(/\u0001(\d+)\u0001/g,(_,i)=>g[i])}
function markdown(src){const L=src.split('\n'),o=[];let i=0;const lista=(re,tag)=>{const it=[];while(i<L.length&&L[i].trim()){if(re.test(L[i]))it.push(L[i].replace(re,''));else it[it.length-1]+='\n'+L[i].trim();i++}o.push(`<${tag}>${it.map(t=>`<li>${enLinea(t)}</li>`).join('')}</${tag}>`)};
 while(i<L.length){const l=L[i];if(!l.trim()){i++;continue}
  const h=l.match(/^(#{1,4}) (.*)/);if(h){const n=h[1].length+1;o.push(`<h${n}>${enLinea(h[2])}</h${n}>`);i++;continue}
  if(/^- /.test(l)){lista(/^- /,'ul');continue}if(/^\d+\. /.test(l)){lista(/^\d+\. /,'ol');continue}
  if(/^\|/.test(l)){const f=[];while(i<L.length&&/^\|/.test(L[i]))f.push(L[i++].trim().slice(1,-1).split('|').map(c=>c.trim()));o.push(`<table class="stack"><thead><tr>${f[0].map(c=>`<th>${enLinea(c)}</th>`).join('')}</tr></thead><tbody>${f.slice(2).map(r=>`<tr>${r.map((c,j)=>`<td data-l="${esc(f[0][j])}">${enLinea(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`);continue}
  const p=[];let mate=false;while(i<L.length&&(mate||L[i].trim()&&!/^(#{1,4} |\|)/.test(L[i])&&!(p.length&&/^(- |\d+\. )/.test(L[i])))){if((L[i].match(/\$\$/g)||[]).length%2)mate=!mate;p.push(L[i++])}
  const t=enLinea(p.join('\n'));o.push(/^\s*<span class="katex-display"/.test(t)?`<div class="fm">${t}</div>`:`<p>${t}</p>`)}
 return o.join('')}

/* ---------- simulador ---------- */
const E={};let S=null,id='',timer=null,P0=null;
const VIVE={polinomica:['Subir grado a grado',650],regularizacion:['Apretar el freno poco a poco',160],boosting:['Sumar árbol a árbol',110],bosque:['Añadir árbol a árbol',120],svm:['Subir C poco a poco',450],knn:['Preguntar vecino a vecino',350],arbol:['Construir pregunta a pregunta',900],kmeans:['Empezar con centros al azar',800],lineal:['Aprender desde cero',90],logistica:['Aprender desde cero',220]};
const CIERRA=['lineal','logistica','knn','arbol','kmeans'],CUADRO=['logistica','knn','arbol','bosque','svm','kmeans'];
const cls=()=>CUADRO.includes(id);
function para(){clearInterval(timer);timer=null;const b=$('#play');if(b)b.textContent=VIVE[id][0]}
function paso(){const M=A[id];if(S.fin_&&CIERRA.includes(id)){M.cero(S);S.fin_=0;return true}const m=M.paso(S);if(!m)S.fin_=1;return m}
function prep(k){id=k;S=E[k]||(E[k]=crea(k));S.fin_=1;P0=null}
function pinta(){const cv=$('#cv');if(!cv)return;const w=cv.clientWidth;if(!w)return;const M=A[id];P0=M.dibuja(S,cv,cls()?w+16:Math.round(lim(w*.8,320,460)));$('#say').textContent=M.say(S);
 $('#nums').innerHTML=M.nums(S).map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
 for(const c of M.ctl){if(c.o)$$(`[data-k="${c.k}"]`).forEach(b=>b.setAttribute('aria-pressed',b.dataset.v==S.p[c.k]));else{const e=$('#c-'+c.k);e.value=S.p[c.k];$('#o-'+c.k).textContent=typeof c.f=='function'?c.f(S.p[c.k]):fx(S.p[c.k],c.f??(c.s<1?1:0))}}
 M.pan.forEach((q,i)=>q.f(S,$('#pan'+i)))}
function rehaz(dat){const M=A[id];if(dat)M.datos(S);M.ajusta(S);entrena(id,S);S.fin_=1}
function edita(q){const M=A[id];if(q){M.ajusta(S,'q');return}M.ajusta(S);if(!M.listo||id=='kmeans')entrena(id,S);S.fin_=1}
function cambia(k,v){para();const M=A[id],c=M.ctl.find(c=>c.k==k);S.p[k]=v;if(k=='pon')return pinta();if(c.dat||c.tr)rehaz(c.dat);else{M.ajusta(S,true);if(id=='logistica')M.mide(S);S.fin_=c.man?0:S.fin_}pinta()}
function gestos(cv){let ag=null,ini=null,mov=0;const M=A[id],pos=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
 const cerca=(x,y,R)=>{if(!P0||!P0.X||!M.drag)return null;const L=id=='knn'?[S.q,...S.d]:S.d;let b=null,m=R*R;for(const p of L){const d=(P0.X(p.x)-x)**2+(P0.Y(p.y)-y)**2;if(d<m){m=d;b=p}}return b};
 cv.addEventListener('touchstart',e=>{if(e.touches.length==1&&cerca(...pos(e.touches[0]),16))e.preventDefault()},{passive:false});
 cv.addEventListener('pointerdown',e=>{const[x,y]=pos(e);ini=[x,y];mov=0;ag=cerca(x,y,e.pointerType=='touch'?16:11);if(ag){para();cv.setPointerCapture(e.pointerId)}});
 cv.addEventListener('pointermove',e=>{const[x,y]=pos(e);if(!ini){cv.style.cursor=cerca(x,y,11)?'grab':M.tap?'crosshair':'default';return}if(Math.hypot(x-ini[0],y-ini[1])>5)mov=1;if(ag&&mov&&P0.ix){const d=P0.dom;ag.x=lim(P0.ix(x),d[0],d[1]);ag.y=lim(P0.iy(y),d[2],d[3]);const q=ag===S.q;if(!cv.raf)cv.raf=requestAnimationFrame(()=>{cv.raf=0;edita(q);pinta()})}});
 cv.addEventListener('pointercancel',()=>{ini=ag=null});
 cv.addEventListener('pointerup',e=>{const[x,y]=pos(e);if(ini&&!mov&&!ag&&M.tap&&P0.ix){const d=P0.dom,a=P0.ix(x),b=P0.iy(y);if(a>=d[0]&&a<=d[1]&&b>=d[2]&&b<=d[3]&&S.d.length<220){para();M.tap(S,a,b);edita(id=='knn'&&S.p.pon=='q');pinta()}}ini=ag=null})}
const lista=a=>`<ul>${a.map(x=>`<li>${x}</li>`).join('')}</ul>`;
function htmlSim(k){const a=A[k];return`<div class="sim"><div class="lab${CUADRO.includes(k)?' cua':''}"><div class="stage"><div class="plotbox"><canvas id="cv" role="img" aria-label="Simulador de ${a.n}"></canvas></div><ul class="key">${a.key.map(([c,f,t])=>`<li><i class="${f}" style="background:var(--${c});border-color:var(--${c})"></i>${t}</li>`).join('')}</ul></div>
<div class="man"><p id="say" aria-live="polite"></p><dl class="nums" id="nums"></dl><div class="go"><button class="pri" id="play">${VIVE[k][0]}</button><button id="step">Un paso</button><button id="reset">Reiniciar</button></div>
${a.ctl.map(c=>c.o?`<div class="ct"><span class="lb">${c.l}</span><div class="seg" role="group" aria-label="${c.l}">${c.o.map(([v,t])=>`<button data-k="${c.k}" data-v="${v}">${t}</button>`).join('')}</div></div>`:`<div class="ct"><label for="c-${c.k}">${c.l}<output id="o-${c.k}"></output></label><input type="range" id="c-${c.k}" data-r="${c.k}" min="${c.a}" max="${c.b}" step="${c.s}"></div>`).join('')}</div></div>
<div class="pans${a.pan.length>1?' dos':''}">${a.pan.map((q,i)=>`<figure><h3>${q.t}</h3><div class="plotbox"><canvas id="pan${i}" role="img" aria-label="${q.t}"></canvas></div><figcaption>${q.d}</figcaption></figure>`).join('')}</div>
<h3>Tres experimentos</h3><div class="exp">${a.exp.map((e,j)=>`<div><h4>${e[0]}</h4><p>${e[1]}</p><button data-exp="${j}">Hacerlo en el gráfico</button></div>`).join('')}</div></div>`.replace('Tres experimentos',a.exp.length==3?'Tres experimentos':'Dos experimentos')}
const RES=()=>NB.cells.flatMap(c=>c.outputs||[]).map(o=>[].concat(o.text||'').join('')).join('').split('\n').map(l=>l.match(/^(.*?)\s+([\d.]+) ± ([\d.]+)/)).filter(Boolean).map(m=>[m[1],+m[2],+m[3]]).sort((a,b)=>b[1]-a[1]);
const LK={'Regresión logística':'logistica',KNN:'knn','Árbol':'arbol','Bosque aleatorio':'bosque','Gradient boosting':'boosting',SVM:'svm'};
const VISTA={
 flujo:()=>`<ol class="flow">${FLU.map(f=>`<li class="${f[2]?'key1':''}"><b>${f[0]}</b>${f[1]}</li>`).join('')}</ol>`,
 folds:()=>`<div class="cols"><div><div class="ct"><label for="kf">Número de partes<output id="okf"></output></label><input type="range" id="kf" min="3" max="10" value="5"></div><dl class="nums" id="nkf"></dl></div><div><div class="fold" id="fold"></div><p class="nota">Exactitud de una regresión logística con los datos de cáncer de mama.</p></div></div>`,
 lista:()=>`<h2>Antes de entregar</h2><div class="chk">${CHK.map((c,i)=>`<label><input type="checkbox" id="k${i}" ${chk[i]?'checked':''}><span>${c}</span></label>`).join('')}</div>`,
 barras(){const lo=.86,hi=1,q=v=>(lim(v,lo,hi)-lo)/(hi-lo)*100;return`<div class="bars">${RES().map((r,i)=>`<a class="${i?'':'best'}" href="#${LK[r[0]]}"><span>${r[0]}</span><b>${fx(r[1]*100,1)} %</b><span class="tr"><i style="left:${q(r[1]-r[2])}%;width:${q(r[1]+r[2])-q(r[1]-r[2])}%"></i><b style="left:${q(r[1])}%"></b></span></a>`).join('')}</div><div class="axis"><span>86 %</span><span>93 %</span><span>100 %</span></div>`},
 tabla:()=>{const h=['Algoritmo','Para','Se explica','Escalar','Empieza por ajustar'];return`<table class="stack"><thead><tr>${h.map(t=>`<th>${t}</th>`).join('')}</tr></thead><tbody>${GUIA.map(r=>`<tr><td data-l="${h[0]}"><a href="#${r[0]}">${A[r[0]].n}</a></td>${r.slice(1).map((c,i)=>`<td data-l="${h[i+1]}">${/_|alpha|degree/.test(c)?`<code>${c}</code>`:c}</td>`).join('')}</tr>`).join('')}</tbody></table>`}};
function folds(){const k=+$('#kf').value,v=FOLDS[k],m=mean(v);$('#okf').textContent=k;$('#fold').innerHTML=v.map((x,i)=>`<div>${v.map((_,j)=>`<i class="${i==j?'t':''}"></i>`).join('')}<b>${fx(x*100,1)}</b></div>`).join('');$('#nkf').innerHTML=`<div><dt>Promedio</dt><dd>${fx(m*100,1)} %</dd></div><div><dt>Peor ronda</dt><dd>${fx(Math.min(...v)*100,1)} %</dd></div><div><dt>Mejor ronda</dt><dd>${fx(Math.max(...v)*100,1)} %</dd></div>`}

/* ---------- Python ---------- */
let W=null,vivo=false,cola=[],ahora=null,hechas=new Set,cont=0,nuevoNS=true;
const estado=(t,c='')=>{const e=$('#est');if(e){e.textContent=t;e.className=c}};
let ultimo=['Python arranca al ejecutar la primera celda.',''];
const di=(t,c)=>{ultimo=[t,c||''];estado(t,c)};
function arranca(){if(W)return;vivo=false;di('Descargando Python. La primera vez tarda más.','oc');W=new Worker('app/worker.js',{type:'module'});
 W.onerror=e=>fallo(e.message||'no se pudo cargar');
 W.onmessage=({data:m})=>{if(m.type=='progress')di(m.t+'…','oc');else if(m.type=='ready'){vivo=true;sigue()}else if(m.type=='fail')fallo(m.err);else if(m.type=='done')acaba(m)}}
function fallo(t){W&&W.terminate();W=null;vivo=false;cola=[];ahora=null;botones();di('Python no ha podido arrancar: '+t+'. Puedes abrir el cuaderno en Colab.','mal')}
function mata(t){W&&W.terminate();W=null;vivo=false;cola=[];ahora=null;hechas.clear();nuevoNS=true;botones();di(t)}
const celdas=()=>$$('.cel.py');
function pide(i,todo){const C=celdas();for(let j=0;j<=i;j++)if((j==i||todo||!hechas.has(j))&&!cola.includes(j)&&(j!=ahora||j==i))cola.push(j);cola.sort((a,b)=>a-b);arranca();botones();sigue()}
function sigue(){if(!vivo||ahora!==null)return;if(!cola.length)return di('Python listo. Las variables se conservan entre celdas.','ok');ahora=cola.shift();const c=celdas()[ahora];cont++;c.num=cont;botones();di(`Ejecutando la celda ${ahora+1} de ${celdas().length}…`,'oc');W.postMessage({id:ahora,code:c.ed.getValue(),nuevo:nuevoNS,num:cont});nuevoNS=false}
function acaba(m){const i=m.id,c=celdas()[i];ahora=null;const r=m.err?[{output_type:'error',ename:'Error',evalue:m.err}]:m.res,mal=r.some(o=>o.output_type=='error');salidas(c,r);$('.n',c).textContent=c.num;$('.og',c)?.remove();mal?(hechas.delete(i),cola=[]):hechas.add(i);botones();sigue();if(mal)di(`La celda ${i+1} ha dado un error. Está explicado debajo de ella.`,'mal')}
function botones(){celdas().forEach((c,i)=>{const q=i===ahora?'eje':cola.includes(i)?'esp':'';c.classList.toggle('eje',q=='eje');c.classList.toggle('esp',q=='esp');if(q)$('.n',c).textContent=q=='eje'?'*':'…';else if($('.n',c).textContent=='…'||$('.n',c).textContent=='*')$('.n',c).textContent=c.num||' '});const o=ahora!==null||cola.length>0;const s=$('#stop');if(s)s.disabled=!o}
function limpiaTabla(h){const d=new DOMParser().parseFromString(h,'text/html'),t=d.querySelector('table');if(!t)return'';for(const e of t.querySelectorAll('*'))for(const a of[...e.attributes])if(!['colspan','rowspan'].includes(a.name))e.removeAttribute(a.name);t.querySelectorAll('script,style').forEach(e=>e.remove());return`<table>${t.innerHTML}</table>`}
function salidas(c,r){const u=x=>[].concat(x||'').join('');$('.sal',c).innerHTML=r.map(o=>{if(o.output_type=='stream')return`<pre>${esc(u(o.text))}</pre>`;if(o.output_type=='error')return`<pre class="err"><b>${esc(o.ename)}</b> ${esc(o.evalue)}</pre>`;const d=o.data||{};if(d['image/png'])return`<img alt="Gráfica de la celda" src="data:image/png;base64,${u(d['image/png']).replace(/[^\w+/=]/g,'')}">`;if(d['text/html'])return`<div class="tb">${limpiaTabla(u(d['text/html']))}</div>`;return`<pre>${esc(u(d['text/plain']))}</pre>`}).join('')}
/* controles escritos en el código, como en Colab:  x = 5  # @param {type:"slider", min:1, max:9, step:1} */
const PAR=/^(\w+)( *= *)(.+?)( *# *@param *)(\{.*\}|\[.*\]) *$/;
function params(cod){return cod.split('\n').map((l,i)=>[l.match(PAR),i]).filter(x=>x[0]).map(([m,i])=>{const o={i,n:m[1],v:m[3]};if(m[5][0]=='[')o.op=JSON.parse(m[5]);else for(const k of['min','max','step'])o[k]=+(m[5].match(new RegExp(k+' *: *([-\\d.]+)'))||[])[1];return o})}
function ctlPy(c){const P=params(c.src);if(!P.length)return'';return`<div class="ctl">${P.map(p=>p.op?`<div class="ct"><label>${p.n} <select data-par="${p.n}">${p.op.map(v=>`<option ${JSON.stringify(v)==p.v?'selected':''}>${esc(v)}</option>`).join('')}</select></label></div>`:`<div class="ct"><label><span>${p.n}</span><output>${p.v}</output></label><input type="range" aria-label="${p.n}" data-par="${p.n}" min="${p.min}" max="${p.max}" step="${p.step}" value="${p.v}"></div>`).join('')}</div>`}
function ponPar(c,n,v){const L=c.ed.getValue().split('\n'),i=L.findIndex(l=>{const m=l.match(PAR);return m&&m[1]==n});if(i<0)return;const m=L[i].match(PAR),ln=c.ed.getLine(i);c.ed.replaceRange(m[1]+m[2]+v+m[4]+m[5],{line:i,ch:0},{line:i,ch:ln.length})}

/* ---------- página ---------- */
let NB=null,pag='';const CACHE={};
function menu(){$('#nav').innerHTML=NAV.map(([k,n])=>`<a href="#${k}" class="${hecho[k]?'ok':''}" ${k==pag?'aria-current="page"':''}>${n}</a>`).join('');const c=$('#nav [aria-current]');if(c)$('#nav').scrollLeft=c.offsetLeft-$('#nav').clientWidth/2+c.offsetWidth/2}
const txt=c=>[].concat(c.source).join('');
function cierre(k){const i=NAV.findIndex(n=>n[0]==k),a=NAV[i-1],b=NAV[i+1],t=TEXTO[k];return(t?`<section class="cel txt"><h2>Cuándo usarlo</h2><div class="two"><div><h4>Úsalo cuando</h4>${lista(t.si)}</div><div><h4>Evítalo cuando</h4>${lista(t.no)}</div><div><h4>Qué se ajusta</h4>${lista(t.par)}</div></div><div class="warn"><p><b>Error frecuente.</b> ${t.ojo}</p></div></section>
<section class="cel txt"><h2>Comprueba si quedó claro</h2><p>${t.z[0]}</p><div class="quiz">${t.z[1].map((o,j)=>`<button data-z="${j}">${o}</button>`).join('')}</div><p id="why" aria-live="polite"></p></section>`:'')+`<div class="nx">${a?`<a href="#${a[0]}">Anterior: ${a[1]}</a>`:'<span></span>'}${b?`<a href="#${b[0]}">Siguiente: ${b[1]}</a>`:''}</div>`}
async function abre(ini){para0();const h=location.hash.slice(1),k=NAV.some(n=>n[0]==h)?h:'lineal';if(k==pag)return;pag=k;menu();if(ahora!==null)mata('Python se ha detenido al cambiar de cuaderno.');cola=[];hechas.clear();cont=0;nuevoNS=true;
 const M=$('main');let nb=CACHE[k];if(!nb){M.innerHTML='<p class="carga">Abriendo el cuaderno…</p>';try{const r=await fetch(`notebooks/${k}.ipynb`);if(!r.ok)throw Error(r.status);nb=CACHE[k]=await r.json()}catch(e){if(pag==k){M.innerHTML='<p class="carga">No se ha podido abrir el cuaderno. Revisa la conexión y <button id="otra">vuelve a intentarlo</button></p>'}return}}
 if(pag!=k)return;NB=nb;document.title=(NAV.find(n=>n[0]==k)[1])+' · Laboratorio de machine learning';
 M.innerHTML=`<div class="barra"><button id="todo" class="pri">Ejecutar todo</button><button id="stop" disabled>Detener</button><button id="borra">Reiniciar Python</button><a href="${COLAB+k}.ipynb" target="_blank" rel="noopener">Abrir en Colab</a><a href="notebooks/${k}.ipynb" download>Descargar</a><p id="est" role="status"></p></div>`+nb.cells.map((c,i)=>{const s=txt(c),q=c.metadata&&c.metadata.simulador;
  if(q)return`<section class="cel vis">${VISTA[q]?VISTA[q]():htmlSim(q)}</section>`;
  if(c.cell_type=='markdown')return`<section class="cel txt">${markdown(s)}</section>`;
  return`<section class="cel py" data-i="${i}"><div class="cab"><button class="run" aria-label="Ejecutar celda">▶</button><span class="n">${c.execution_count||' '}</span></div><div class="cu"><div class="ed"></div>${ctlPy({src:s})}<div class="sal"></div></div></section>`}).join('')+cierre(k);
 celdas().forEach(c=>{const d=nb.cells[+c.dataset.i];c.num=d.execution_count;c.ed=CodeMirror($('.ed',c),{value:txt(d),mode:'python',theme:'wb',lineWrapping:false,indentUnit:4,matchBrackets:true,autoCloseBrackets:true,viewportMargin:Infinity,inputStyle:'contenteditable',extraKeys:{'Shift-Enter':()=>pide(celdas().indexOf(c)),'Ctrl-Enter':()=>pide(celdas().indexOf(c)),'Cmd-Enter':()=>pide(celdas().indexOf(c)),Tab:m=>m.somethingSelected()?m.execCommand('indentMore'):m.replaceSelection('    '),Esc:m=>m.getInputField().blur()}});c.ed.getInputField().setAttribute('aria-label','Código de la celda');c.ed.on('change',()=>hechas.delete(celdas().indexOf(c)));salidas(c,d.outputs||[])});
 estado(...ultimo);
 ro.disconnect();if(A[k]){prep(k);gestos($('#cv'));pinta();ro.observe($('#cv'));ro.observe($('#pan0'))}else{S=null;if($('#kf'))folds()}
 if(!ini)scrollTo(0,0)}
const para0=()=>{clearInterval(timer);timer=null};
let anc='';const ro=new ResizeObserver(()=>{const w=$('#cv')&&$('#cv').clientWidth+'-'+$('#pan0').clientWidth;if(w&&w!=anc){anc=w;pinta()}});

document.addEventListener('input',e=>{const t=e.target,q=t.dataset;if(q.r)cambia(q.r,+t.value);else if(q.par&&t.type=='range')t.closest('.ct').querySelector('output').textContent=t.value;else if(t.id=='kf')folds();else if(/^k\d$/.test(t.id)){chk[t.id[1]]=t.checked;guarda()}});
document.addEventListener('change',e=>{const t=e.target;if(!t.dataset.par)return;const c=t.closest('.cel');ponPar(c,t.dataset.par,t.type=='range'?t.value:JSON.stringify(t.value));pide(celdas().indexOf(c))});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const q=b.dataset;
 if(b.className=='run')pide(celdas().indexOf(b.closest('.cel')));
 else if(b.id=='todo'){cola=[];hechas.clear();nuevoNS=true;pide(celdas().length-1,true)}
 else if(b.id=='stop')mata('Detenido. Python volverá a arrancar cuando ejecutes otra celda.');
 else if(b.id=='borra')mata('Python reiniciado. Las variables se han borrado.');
 else if(b.id=='otra'){pag='';abre()}
 else if(b.id=='step'){para();paso();pinta()}
 else if(b.id=='play'){if(timer)return para();A[id].cero(S);S.fin_=0;pinta();b.textContent='Pausa';timer=setInterval(()=>{const m=paso();pinta();if(!m)para()},VIVE[id][1])}
 else if(b.id=='reset'){para();E[id]=null;prep(id);pinta()}
 else if(q.k)cambia(q.k,q.v);
 else if(q.exp){para();E[id]=null;prep(id);const M=A[id];M.exp[q.exp][2](S);if(S.mano){M.ajusta(S,true);S.fin_=0}else rehaz(S.re);if(S.fijo){S.p[S.fijo[0]]=S.fijo[1];M.ajusta(S,true)}pinta();$('.vis').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
 else if(q.z){const z=TEXTO[pag].z,ok=+q.z==z[2];$$('[data-z]').forEach(o=>o.className='');b.className=ok?'good':'bad';$('#why').innerHTML=`<b>${ok?'Correcto.':'No es esa.'}</b> ${ok?z[3]:'Vuelve a intentarlo; el simulador de arriba te da la pista.'}`;if(ok){hecho[pag]=1;guarda();menu()}}});
addEventListener('hashchange',()=>abre());
colores();abre(1);document.fonts&&document.fonts.ready.then(()=>{if(S)pinta();celdas().forEach(c=>c.ed&&c.ed.refresh())});
