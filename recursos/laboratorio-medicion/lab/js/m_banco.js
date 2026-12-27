/* Banco de preguntas, simulacro, código e inicio */
(function () {
const L = LAB, $ = L.$, f = L.f;
const TEMAS = { tds: 'TDS', roc: 'ROC', mds: 'MDS', tct: 'TCT', tri: 'TRI' }, TIPOS = { vf: 'Verdadero o falso', opc: 'Elección múltiple', hueco: 'Completar', abierta: 'Problema o desarrollo' };
const stars = n => '★'.repeat(n);
const res = () => L.store.get().res || {};
const mark = (id, r) => { const s = L.store.get(); s.res = s.res || {}; s.res[id] = { r, t: Date.now() }; L.store.set(s); };

/* ---------- render de una pregunta ---------- */
function qHTML(q, opt = {}) {
  const pre = opt.pre || 'q' + q.id;
  let body = `<div class="qh"><span class="pill ${q.tema}">${TEMAS[q.tema]}</span><span class="pill">${TIPOS[q.tipo]}</span><span class="pill">${L.esc(q.bloque)}</span>${q.nivel ? `<span class="pill" style="color:var(--yel)">${stars(q.nivel)}</span>` : ''}${q.tag ? `<span class="pill">${L.esc(q.tag)}</span>` : ''}<span class="note" style="float:right">${L.esc(q.fuente)} · nº ${q.id}</span></div>`;
  if (q.instr && q.tipo !== 'vf' && q.instr.replace(/<[^>]+>/g, '').trim().length > 2) body += `<div class="note qi">${q.instr}</div>`;
  body += `<div class="qq">${q.q}</div>`;
  if (q.tipo === 'vf') body += `<div class="btns"><button type="button" data-ans="V" data-p="${pre}">Verdadero</button><button type="button" data-ans="F" data-p="${pre}">Falso</button></div>`;
  if (q.tipo === 'opc') body += `<div class="qo">${q.opts.map((o, i) => `<button type="button" class="opt" data-ans="${i}" data-p="${pre}"><b>${'abcdefgh'[i]})</b> ${o.replace(/^<p>|<\/p>$/g, '')}</button>`).join('')}</div>`;
  if (q.tipo === 'hueco' || q.tipo === 'abierta') body += `<div class="btns"><button type="button" class="pri" data-show="${pre}">Ver la solución</button></div>`;
  body += `<div class="qfb" id="${pre}_fb" aria-live="polite"></div><div class="qs" id="${pre}_s" hidden>${q.tipo === 'hueco' && q.full ? `<div class="note">Con los huecos rellenos:</div><div class="qq">${q.full}</div>` : ''}${q.sol && q.sol.replace(/<[^>]+>/g, '').trim() ? `<div class="say"><b class="t">Solución:</b> ${q.sol}</div>` : ''}${q.tipo === 'hueco' || q.tipo === 'abierta' ? `<p class="note">¿Cómo te ha salido?</p><div class="btns"><button type="button" data-self="ok" data-p="${pre}">Bien</button><button type="button" data-self="reg" data-p="${pre}">A medias</button><button type="button" data-self="mal" data-p="${pre}">Mal</button></div>` : ''}</div>`;
  return `<article class="qc" id="${pre}" data-id="${q.id}">${body}</article>`;
}
function wire(root, getQ, onRes, o = {}) {
  root.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const pre = b.dataset.p || b.dataset.show; if (!pre) return; const art = $(pre); if (!art) return; const q = getQ(+art.dataset.id);
    if (b.dataset.show) { $(pre + '_s').hidden = false; L.mathIn($(pre + '_s')); return; }
    if (b.dataset.self) { mark(q.id, b.dataset.self); L.qsa('[data-self]', art).forEach(x => x.setAttribute('aria-pressed', x === b)); onRes && onRes(q, b.dataset.self); return; }
    if (b.dataset.ans !== undefined) { if (o.noAns || art.dataset.done) return; art.dataset.done = 1;
      let ok; if (q.tipo === 'vf') ok = (b.dataset.ans === 'V') === q.ok; else ok = q.ok.includes(+b.dataset.ans);
      if (q.tipo === 'vf') L.qsa('[data-ans]', art).forEach(x => { if ((x.dataset.ans === 'V') === q.ok) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
      else L.qsa('[data-ans]', art).forEach(x => { if (q.ok.includes(+x.dataset.ans)) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
      $(pre + '_fb').innerHTML = ok ? '<b class="g">¡Correcto!</b>' : `<b class="p">Incorrecto.</b> ${q.tipo === 'vf' ? 'Es ' + (q.ok ? 'verdadero' : 'falso') + '.' : ''}`;
      $(pre + '_s').hidden = false; L.mathIn($(pre + '_s')); mark(q.id, ok ? 'ok' : 'mal'); onRes && onRes(q, ok ? 'ok' : 'mal'); }
  });
}
const css = document.createElement('style');
css.textContent = `@media(min-width:861px){#pf_box{position:sticky;top:70px}}.qc{background:var(--pan);border-radius:16px;padding:16px 18px;margin:12px 0}.qh{margin-bottom:8px}.qq{font-size:17px;margin:6px 0}.qq p{max-width:none}.qi{margin:4px 0 6px}.qo{display:grid;gap:8px;margin:10px 0}.opt{text-align:left;border-radius:12px;display:block;width:100%;height:auto;line-height:1.45}.opt p{display:inline;margin:0}button.right{background:#1f6b4f!important;border-color:var(--mint)!important;color:#fff}button.wrong{background:#7a2236!important;border-color:var(--pink)!important;color:#fff}.qfig{background:#fff;border-radius:10px;max-width:min(100%,680px);display:block;margin:10px 0;padding:4px}.hueco{display:inline-block;min-width:70px;border-bottom:2px solid var(--yel);color:transparent}mark{background:#5c4a14;color:#ffe29a;padding:0 4px;border-radius:4px}.qc table{width:auto;max-width:100%;display:block;overflow-x:auto}.qc pre{white-space:pre;overflow-x:auto}`;
document.head.append(css);

/* ---------- BANCO ---------- */
L.reg('practica', async function () {
  const B = await L.load('banco'); L.banco = B; const byId = Object.fromEntries(B.map(q => [q.id, q]));
  const fuentes = [...new Set(B.map(q => q.fuente))];
  $('pr_body').innerHTML = `<div class="grid"><div class="ctl" id="pf_box"><details id="pf_det"><summary style="cursor:pointer;font-weight:600;color:var(--sky);min-height:32px">Filtros</summary>
<label>Temas</label><div class="btns" id="pf_t">${Object.entries(TEMAS).map(([k, v]) => `<button type="button" data-v="${k}" aria-pressed="true">${v}</button>`).join('')}</div>
<label>Tipo</label><div class="btns" id="pf_y">${Object.entries(TIPOS).map(([k, v]) => `<button type="button" data-v="${k}" aria-pressed="true">${v}</button>`).join('')}</div>
<label>Nivel</label><div class="btns" id="pf_n">${[1, 2, 3].map(n => `<button type="button" data-v="${n}" aria-pressed="true">${stars(n)}</button>`).join('')}</div>
<label for="pf_f">Examen de origen</label><select id="pf_f"><option value="">Todos</option>${fuentes.map(x => `<option>${L.esc(x)}</option>`).join('')}</select>
<label for="pf_q">Buscar</label><input type="search" id="pf_q" placeholder="p. ej., Youden, alfa, isoMDS">
<label for="pf_e">Estado</label><select id="pf_e"><option value="">Todas</option><option value="new">Sin hacer</option><option value="mal">Falladas o a medias</option><option value="ok">Acertadas</option></select>
<label for="pf_o">Orden</label><select id="pf_o"><option value="seq">Como en los exámenes</option><option value="rnd">Aleatorio</option></select>
<p class="note" id="pf_c" style="margin-top:10px"></p>
<div class="btns"><button type="button" id="pf_reset">Borrar mi progreso</button></div>
</details></div><div>
<div class="read" id="pr_stats"></div>
<div class="btns"><button type="button" id="pn_prev">← Anterior</button><button type="button" id="pn_rnd">Al azar</button><button type="button" class="pri" id="pn_next">Siguiente →</button><span class="note" id="pn_pos" style="align-self:center"></span></div>
<div id="pr_q"></div>
<details><summary style="cursor:pointer;color:var(--sky);margin-top:8px">Ver la lista de preguntas filtradas</summary><div id="pr_list" style="margin-top:8px"></div></details>
</div></div>`;
  if (innerWidth > 860) $('pf_det').open = true;
  ['pf_t', 'pf_y', 'pf_n'].forEach(g => $(g).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); filt(); }));
  ['pf_f', 'pf_q', 'pf_e', 'pf_o'].forEach(id => $(id).addEventListener('input', filt));
  let list = [], pos = 0;
  const on = g => L.qsa(`#${g} button[aria-pressed=true]`).map(b => b.dataset.v);
  function filt() {
    const T = on('pf_t'), Y = on('pf_y'), N = on('pf_n').map(Number), F = $('pf_f').value, Q = $('pf_q').value.toLowerCase().trim(), E = $('pf_e').value, R = res();
    list = B.filter(q => T.includes(q.tema) && Y.includes(q.tipo) && N.includes(Math.min(3, Math.max(1, q.nivel || 1))) && (!F || q.fuente === F) && (!Q || (q.q + q.sol + q.bloque).toLowerCase().includes(Q)) && (!E || (E === 'new' ? !R[q.id] : E === 'ok' ? R[q.id]?.r === 'ok' : R[q.id] && R[q.id].r !== 'ok')));
    if ($('pf_o').value === 'rnd') list.sort(() => Math.random() - .5);
    pos = 0; $('pf_c').textContent = `${list.length} preguntas con estos filtros.`; show(); listado(); stats();
  }
  function show() { if (!list.length) { $('pr_q').innerHTML = '<p>No hay preguntas con estos filtros.</p>'; $('pn_pos').textContent = ''; return; } pos = (pos + list.length) % list.length; $('pr_q').innerHTML = qHTML(list[pos]); $('pn_pos').textContent = `${pos + 1} de ${list.length}`; L.mathIn($('pr_q')); }
  function listado() { const R = res(); $('pr_list').innerHTML = `<div class="scroll"><table><tbody>${list.slice(0, 400).map((q, i) => `<tr data-i="${i}" style="cursor:pointer"><td>${q.id}</td><td><span class="pill ${q.tema}">${TEMAS[q.tema]}</span></td><td>${L.esc(q.q.replace(/<[^>]+>/g, ' ').replace(/\\\(|\\\)/g, '').slice(0, 110))}…</td><td>${R[q.id] ? (R[q.id].r === 'ok' ? '<span class="g">✓</span>' : '<span class="p">✗</span>') : ''}</td></tr>`).join('')}</tbody></table></div>`; L.qsa('#pr_list tr').forEach(tr => tr.onclick = () => { pos = +tr.dataset.i; show(); L.jump('pr_q'); }); }
  function stats() { const R = res(); $('pr_stats').innerHTML = Object.entries(TEMAS).map(([k, v]) => { const qs = B.filter(q => q.tema === k), d = qs.filter(q => R[q.id]), ok = d.filter(q => R[q.id].r === 'ok'); return `<div><small>${v}: hechas / acertadas</small><b>${d.length} / ${ok.length}</b><small>de ${qs.length}</small></div>`; }).join(''); }
  $('pn_prev').onclick = () => { pos--; show(); }; $('pn_next').onclick = () => { pos++; show(); }; $('pn_rnd').onclick = () => { pos = Math.floor(Math.random() * list.length); show(); };
  addEventListener('keydown', e => { if ($('practica').hidden || /input|select|textarea/i.test(document.activeElement?.tagName)) return; if (e.key === 'ArrowRight') { pos++; show(); } if (e.key === 'ArrowLeft') { pos--; show(); } });
  $('pf_reset').onclick = () => { if ($('pf_reset').dataset.c) { const s = L.store.get(); s.res = {}; L.store.set(s); $('pf_reset').textContent = 'Progreso borrado'; delete $('pf_reset').dataset.c; filt(); } else { $('pf_reset').dataset.c = 1; $('pf_reset').textContent = 'Pulsa otra vez para confirmar'; } };
  wire($('pr_q'), id => byId[id], () => { stats(); });
  filt();
});

/* ---------- SIMULACRO ---------- */
L.reg('simulacro', async function () {
  const B = await L.load('banco'); const byId = Object.fromEntries(B.map(q => [q.id, q]));
  $('si_body').innerHTML = `<div class="ctl" style="max-width:720px"><label>Temas</label><div class="btns" id="sf_t">${Object.entries(TEMAS).map(([k, v]) => `<button type="button" data-v="${k}" aria-pressed="true">${v}</button>`).join('')}</div>
${L.sl('sf_n', 'Número de preguntas', 10, 60, 5, 20, 0)}${L.sl('sf_m', 'Minutos', 10, 120, 5, 40, 0)}
${L.sl('sf_a', 'Proporción de preguntas autocorregibles (V/F y elección múltiple)', 0, 1, 0.1, 0.5, 1)}
<div class="btns"><button type="button" class="pri" id="sf_go">Empezar el simulacro</button></div></div>
<div id="si_run"></div>`;
  L.show('sf_n', 'sf_m', 'sf_a'); L.bind(['sf_n', 'sf_m', 'sf_a'], () => L.show('sf_n', 'sf_m', 'sf_a'));
  $('sf_t').addEventListener('click', e => { const b = e.target.closest('button'); if (b) b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); });
  let timer = null;
  $('sf_go').onclick = () => {
    const T = L.qsa('#sf_t button[aria-pressed=true]').map(b => b.dataset.v); if (!T.length) return; const n = L.v('sf_n'), m = L.v('sf_m'), pa = L.v('sf_a');
    const pool = B.filter(q => T.includes(q.tema)), auto = pool.filter(q => q.tipo === 'vf' || q.tipo === 'opc').sort(() => Math.random() - .5), other = pool.filter(q => q.tipo !== 'vf' && q.tipo !== 'opc').sort(() => Math.random() - .5);
    const na = Math.min(auto.length, Math.round(n * pa)), sel = [...auto.slice(0, na), ...other.slice(0, n - na)].sort((a, b) => a.tema.localeCompare(b.tema) || a.id - b.id);
    const ans = {}; let end = Date.now() + m * 60000;
    $('si_run').innerHTML = `<div class="read" style="position:sticky;top:60px;z-index:4;background:var(--bg);padding:6px 0"><div><small>Tiempo restante</small><b id="sr_t"></b></div><div><small>Respondidas</small><b id="sr_n">0 / ${sel.length}</b></div><div><button type="button" class="pri" id="sr_end">Entregar y corregir</button></div></div><div id="sr_q">${sel.map((q, i) => qHTML(q, { pre: 'sim' + i })).join('')}</div><div id="sr_res"></div>`;
    L.qsa('#sr_q .qs').forEach(x => x.dataset.lock = 1); L.qsa('#sr_q [data-show]').forEach(b => b.hidden = true);
    L.mathIn($('sr_q'));
    $('sr_q').addEventListener('click', e => { const b = e.target.closest('button[data-ans]'); if (!b || $('sr_q').dataset.fin) return; const art = b.closest('article'); L.qsa('[data-ans]', art).forEach(x => x.classList.toggle('on', x === b)); ans[art.id] = b.dataset.ans; $('sr_n').textContent = `${Object.keys(ans).length} / ${sel.length}`; });
    const fin = () => { clearInterval(timer); $('sr_q').dataset.fin = 1; let ok = 0, tot = 0;
      sel.forEach((q, i) => { const pre = 'sim' + i, a = ans[pre]; $(pre + '_s').hidden = false; L.mathIn($(pre + '_s'));
        if (q.tipo === 'vf' || q.tipo === 'opc') { tot++; const good = q.tipo === 'vf' ? (a === 'V') === q.ok : a !== undefined && q.ok.includes(+a); if (good) ok++;
          L.qsa('[data-ans]', $(pre)).forEach(x => { x.classList.remove('on'); const right = q.tipo === 'vf' ? (x.dataset.ans === 'V') === q.ok : q.ok.includes(+x.dataset.ans); if (right) x.classList.add('right'); else if (x.dataset.ans === a) x.classList.add('wrong'); });
          $(pre + '_fb').innerHTML = a === undefined ? '<b class="p">Sin responder.</b>' : good ? '<b class="g">Correcta</b>' : '<b class="p">Incorrecta</b>'; mark(q.id, good ? 'ok' : 'mal'); } });
      const nota = tot ? 10 * ok / tot : NaN;
      $('sr_res').innerHTML = `<div class="say"><b class="t">Resultado:</b> ${ok} de ${tot} preguntas autocorregibles bien (${tot ? f(nota, 1) + ' sobre 10' : '—'}). Revisa las ${sel.length - tot} preguntas abiertas con su solución y puntúate en cada una.</div>`;
      $('sr_end').disabled = true; $('sr_end').textContent = 'Corregido'; L.jump('si_run'); };
    $('sr_end').onclick = fin;
    wire($('sr_q'), id => byId[id], null, { noAns: true });
    clearInterval(timer); timer = setInterval(() => { const r = Math.max(0, end - Date.now()), mm = Math.floor(r / 60000), ss = Math.floor(r / 1000) % 60; if ($('sr_t')) $('sr_t').textContent = `${mm}:${String(ss).padStart(2, '0')}`; if (r <= 0) fin(); }, 1000);
    L.jump('si_run');
  };
});

/* ---------- CÓDIGO ---------- */
const GLOS = { 'pnorm': 'Área acumulada bajo la normal: de Z a probabilidad.', 'dnorm': 'Altura de la densidad normal en un punto.', 'qnorm': 'Inversa de pnorm: de probabilidad a Z.', 'seq': 'Secuencia de números.', 'cbind': 'Une objetos por columnas.', 'rbind': 'Une objetos por filas.', 'round': 'Redondea.', 'abline': 'Añade una recta vertical (v=) u horizontal (h=) al gráfico.', 'legend': 'Añade una leyenda al gráfico.', 'prediction': 'ROCR: prepara las puntuaciones (primero) y las etiquetas reales (después).', 'performance': 'ROCR: calcula medidas como "tpr", "fpr", "prec", "sens", "spec" o "auc". La primera va al eje Y.', 'read.table': 'Lee un archivo de texto con datos.', 'as.dist': 'Convierte una matriz en objeto de distancias.', 'dist': 'Calcula distancias (euclídeas por defecto) entre las filas.', 'isoMDS': 'MASS: MDS no métrico. Devuelve $points y $stress (en %).', 'cmdscale': 'MDS métrico o clásico de R base.', 'eigen': 'Autovalores ($values) y autovectores ($vectors).', 'image': 'Mapa de calor de una matriz.', 'qgraph': 'Dibuja una red (paquete qgraph).', 'read.spss': 'foreign: lee un archivo de SPSS.', 'score': 'CTT: corrige las respuestas con la clave; $score y $scored.', 'reliability': 'CTT: alfa, alfa si se elimina, medias y pBis de los ítems.', 'itemAnalysis': 'CTT: análisis de ítems con banderas hardFlag y pBisFlag.', 'distractorAnalysis': 'CTT: funcionamiento de cada opción de respuesta.', 'spearman.brown': 'CTT: fiabilidad alargada ("n") o longitud necesaria ("r").', 'plot.distractors': 'Función del profesor: % que elige cada opción en los grupos bajo, medio y alto.', 'response.frequencies': 'psych: proporción de cada respuesta por ítem.', 'fa.parallel': 'psych: análisis paralelo para decidir el número de factores.', 'fa': 'psych: análisis factorial exploratorio (cor = "tet" para tetracóricas).', 'rasch': 'ltm: modelo de Rasch / ML1P.', 'ltm': 'ltm: modelo ML2P (fórmula datos ~ z1).', 'tpm': 'ltm: modelo de tres parámetros (ML3P).', 'grm': 'ltm: modelo de respuesta graduada.', 'item.fit': 'ltm: ajuste de cada ítem (Q1 de Yen), con B réplicas de Monte Carlo.', 'anova': 'Compara modelos anidados con la razón de verosimilitudes.', 'factor.scores': 'ltm: estima θ (z1) y su error típico (se.z1).', 'information': 'ltm: información del test en un rango de θ.', 'margins': 'ltm: residuos de pares de ítems (independencia local).', 'coef': 'Coeficientes del modelo (Dffclt, Dscrmn, Gussng).', 'apply': 'Aplica una función por filas (1) o columnas (2).', 'rowSums': 'Suma por filas.', 'cor': 'Correlación de Pearson.', 'table': 'Tabla de frecuencias.', 'lapply': 'Aplica una función a cada elemento de una lista.', 'attach': 'Permite usar los nombres de las variables sin $.', 'barplot': 'Gráfico de barras.', 'plot': 'Gráfico básico.', 'lines': 'Añade líneas a un gráfico.', 'text': 'Añade texto en unas coordenadas.', 'segments': 'Dibuja segmentos.', 'optimize': 'Busca el máximo o mínimo de una función en un intervalo.', 'roc': 'pROC: curva ROC.', 'roc.test': 'pROC: test de DeLong para comparar dos AUC.', 'library': 'Carga un paquete.', 'which': 'Posiciones que cumplen una condición.', 'colnames': 'Nombres de las columnas.', 'head': 'Primeras filas.', 'exp': 'Exponencial.', 'log': 'Logaritmo neperiano.', 'sqrt': 'Raíz cuadrada.', 'ifelse': 'Condicional vectorizado.', 'recode': 'Recodifica valores.', 'descript': 'ltm: descriptivos de los ítems.', 'cor.plot': 'psych: dibuja una matriz de correlaciones.', 'sd': 'Desviación típica.', 'mean': 'Media.', 'rev': 'Invierte el orden.', 't': 'Traspone una matriz.', 'paste0': 'Concatena texto sin separador.', 'set.seed': 'Fija la semilla de los números aleatorios.' };
L.reg('codigo', async function () {
  const S = await L.load('codigo');
  $('co_body').innerHTML = `<div class="grid"><div class="ctl"><label>Scripts del profesor</label><div id="cs_p"></div><label style="margin-top:14px">Versiones comentadas (diapositivas + guía + código)</label><div id="cs_c"></div>
<label for="cs_q" style="margin-top:14px">Buscar en el script</label><input type="search" id="cs_q" placeholder="p. ej., performance"><p class="note" id="cs_n"></p></div><div>
<div class="say" id="cs_g"><b class="t">Glosario:</b> pulsa una función subrayada del código para ver qué hace.</div>
<div class="btns"><button type="button" id="cs_copy">Copiar el script</button><span class="note" id="cs_t" style="align-self:center"></span></div>
<pre class="codigo" id="cs_v" style="max-height:75vh;overflow:auto;font-size:13.5px"></pre></div></div>`;
  const btn = (o, i) => `<button type="button" data-i="${i}" style="display:block;width:100%;text-align:left;margin:5px 0;border-radius:10px"><span class="pill ${o.tema === 'r' ? '' : o.tema}">${o.tema.toUpperCase()}</span> <code>${L.esc(o.nombre)}</code></button>`;
  $('cs_p').innerHTML = S.map((o, i) => o.origen === 'profesor' ? btn(o, i) : '').join(''); $('cs_c').innerHTML = S.map((o, i) => o.origen !== 'profesor' ? btn(o, i) : '').join('');
  let cur = 1;
  const fnRe = new RegExp('\\b(' + Object.keys(GLOS).sort((a, b) => b.length - a.length).map(k => k.replace('.', '\\.')).join('|') + ')(?=\\s*\\()', 'g');
  function view() { const o = S[cur], q = $('cs_q').value.trim(); let hits = 0;
    $('cs_v').innerHTML = o.codigo.split('\n').map((ln, i) => { let h = L.esc(ln); const cm = h.indexOf('#'); let code = cm >= 0 ? h.slice(0, cm) : h, com = cm >= 0 ? h.slice(cm) : '';
      code = code.replace(fnRe, m => `<button type="button" class="fn" data-fn="${m}">${m}</button>`); let line = code + (com ? `<span class="cm">${com}</span>` : '');
      if (q && ln.toLowerCase().includes(q.toLowerCase())) { hits++; line = `<span class="hit">${line}</span>`; }
      return `<span class="ln">${String(i + 1).padStart(3, ' ')}</span> ${line}`; }).join('\n');
    $('cs_t').textContent = `${o.nombre} · ${o.origen === 'profesor' ? 'código del profesor, tal cual' : 'versión comentada'} · ${o.codigo.split('\n').length} líneas`; $('cs_n').textContent = q ? `${hits} líneas contienen «${q}».` : '';
    L.qsa('#cs_p button, #cs_c button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === cur)); }
  $('co_body').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.i !== undefined) { cur = +b.dataset.i; view(); } if (b.dataset.fn) $('cs_g').innerHTML = `<b class="t"><code>${b.dataset.fn}()</code>:</b> ${GLOS[b.dataset.fn]}`; });
  $('cs_q').oninput = view; $('cs_copy').onclick = () => L.copy($('cs_copy'), S[cur].codigo);
  const st = document.createElement('style'); st.textContent = '#cs_v .ln{color:#4f6f93;user-select:none}#cs_v .cm{color:#8fb5a6}#cs_v .hit{background:#4a3a14}#cs_v button.fn{all:unset;color:#8fd3ff;text-decoration:underline dotted;cursor:pointer}#cs_v button.fn:focus-visible{outline:2px solid var(--sky)}'; document.head.append(st);
  view();
});

/* ---------- INICIO: progreso ---------- */
async function prog() {
  const R = res(); $('st_done').textContent = Object.keys(R).length;
  try { const B = await L.load('banco'); $('st_q').textContent = B.length;
    $('hprog').innerHTML = Object.entries(TEMAS).map(([k, v]) => { const qs = B.filter(q => q.tema === k), d = qs.filter(q => R[q.id]).length, ok = qs.filter(q => R[q.id]?.r === 'ok').length; return `<div style="margin:10px 0"><div style="display:flex;justify-content:space-between;gap:10px"><b>${v}</b><span class="note">${d} de ${qs.length} hechas · ${ok} acertadas</span></div><div style="background:var(--pan);border-radius:999px;height:12px;overflow:hidden;margin-top:4px"><div style="width:${100 * d / qs.length}%;height:100%;background:linear-gradient(90deg,var(--mint) ${d ? 100 * ok / d : 0}%,var(--pink) 0)"></div></div></div>`; }).join(''); } catch (e) { }
}
L.reg('inicio', prog);
addEventListener('hashchange', () => { if (location.hash === '#inicio' || !location.hash) prog(); });
})();
