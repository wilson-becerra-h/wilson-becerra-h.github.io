{
const $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
const NOM = { sql: 'SQL', py: 'Python', r: 'R', pq: 'Power Query' }, LEN = ['sql', 'py', 'r', 'pq'];
const PESO = { sql: '', py: 'La primera vez, Python se descarga con pandas: unos 12 MB y varios segundos. Mejor con wifi.', r: 'La primera vez, R se descarga: unos 13 MB y varios segundos. Mejor con wifi.' };

// ---------- lo que se recuerda en este navegador ----------
const LLAVE = 'lab-limpieza-v1';
let M = { hechas: {}, cod: {}, len: 'sql', lec: 0, ind: {}, pasos: {}, prog: 'bi', ch: 'todas', li: 'py', cli: {}, pega: null, fe: { len: 'todos', tema: '', nivel: 0, pend: false } };
try { M = { ...M, ...JSON.parse(localStorage.getItem(LLAVE) || '{}') }; } catch {}
const guardar = () => { try { localStorage.setItem(LLAVE, JSON.stringify(M)); } catch {} };
const copiar = async (t, el, msg) => { try { await navigator.clipboard.writeText(t); el.textContent = msg; } catch { el.textContent = 'El navegador no dejó copiar. Selecciona el texto y cópialo a mano.'; } };

// ---------- tablas ----------
const celda = v => { if (v === null || v === undefined) return '<span class="nulo">nulo</span>'; if (v === '') return '<span class="nulo">vacío</span>'; const s = typeof v === 'number' ? String(v).replace('.', ',') : typeof v === 'boolean' ? (v ? 'verdadero' : 'falso') : String(v), p = m => '<span class="pt">' + '•'.repeat(m.length) + '</span>'; const [, a, b, c] = s.match(/^(\s*)([^]*?)(\s*)$/); return p(a) + esc(b) + p(c); };
const tabla = (cols, rows, clase = () => '') => `<table><thead><tr>${cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map((r, i) => `<tr>${r.map((v, j) => `<td class="${typeof v === 'number' ? 'n ' : ''}${clase(i, j, v)}">${celda(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const pestanas = (id, ops, sel, alElegir) => { const e = $(id); e.innerHTML = ops.map(([k, t]) => `<button role="tab" id="${id}-${k}" data-k="${k}" aria-selected="${k === sel}" tabindex="${k === sel ? 0 : -1}">${t}</button>`).join('');
  e.onclick = ev => { const b = ev.target.closest('button'); if (b) alElegir(b.dataset.k); };
  e.onkeydown = ev => { const d = { ArrowRight: 1, ArrowLeft: -1 }[ev.key]; if (!d) return; const i = ops.findIndex(o => o[0] === document.activeElement.dataset.k), k = ops[(i + d + ops.length) % ops.length][0]; alElegir(k); $(`${id}-${k}`)?.focus(); }; };

// ---------- inicio: la tabla que se limpia al tocar ----------
const PROB = [['esp', 'Espacios sobrantes', 'TRIM · .str.strip() · trimws()'], ['cat', 'Una ciudad, varios nombres', 'CASE · .replace() · mapa[clave]'], ['num', 'Números escritos como texto', 'CAST · pd.to_numeric() · as.numeric()'], ['fec', 'Fechas en distinto orden', 'substr · pd.to_datetime() · as.Date()'], ['nul', 'Vacíos falsos', 'NULLIF · pd.NA · NA'], ['dup', 'Filas repetidas', 'DISTINCT · .drop_duplicates() · duplicated()']];
const DC = ['cliente', 'ciudad', 'fecha', 'monto', 'correo'];
const DEMO = [
  [['  Ana Gómez', 'Ana Gómez', 'esp'], ['bogota', 'Bogotá', 'cat'], ['15/09/2026', '2026-09-15', 'fec'], ['$ 1.250,50', 1250.5, 'num'], ['ana@mail.com']],
  [['Luis Vega ', 'Luis Vega', 'esp'], ['BOGOTA', 'Bogotá', 'cat'], ['2026-09-18'], ['980,00', 980, 'num'], ['N/A', null, 'nul']],
  [['Marta Cano'], ['Medellín'], ['20-09-2026', '2026-09-20', 'fec'], ['1.100,00', 1100, 'num'], ['marta@mail.com']],
  [['Marta Cano'], ['Medellín'], ['20-09-2026', '2026-09-20', 'fec'], ['1.100,00', 1100, 'num'], ['marta@mail.com']],
  [['Diego Mora'], ['medellin', 'Medellín', 'cat'], ['2026-09-22'], ['$ 870,25', 870.25, 'num'], ['-', null, 'nul']],
  [['Elena Paz  ', 'Elena Paz', 'esp'], ['Cali'], ['25/09/2026', '2026-09-25', 'fec'], ['1.020,00', 1020, 'num'], ['s/d', null, 'nul']]];
const hecho = new Set();
function demo() {
  const filas = DEMO.map((r, i) => [r, i]).filter(([, i]) => !(i === 3 && hecho.has('dup')));
  const cuenta = k => k === 'dup' ? 1 : DEMO.flat().filter(c => c[2] === k).length;
  const quedan = PROB.reduce((s, [k]) => s + (hecho.has(k) ? 0 : cuenta(k)), 0);
  $('sucias').textContent = quedan; $('sucias-t').textContent = quedan ? (quedan === 1 ? 'error por limpiar' : 'errores por limpiar') : 'errores: tabla limpia'; $('sucias').parentNode.classList.toggle('cero', !quedan);
  $('demo').innerHTML = tabla(DC, filas.map(([r]) => r.map(c => c[2] && hecho.has(c[2]) ? c[1] : c[0])), (i, j) => { const [r, n] = filas[i], c = r[j]; return n === 3 && !hecho.has('dup') ? 'mal' : !c[2] ? '' : hecho.has(c[2]) ? 'nuevo' : 'mal'; });
  $('tiras').innerHTML = PROB.map(([k, t]) => `<button id="p-${k}" data-k="${k}" aria-pressed="${hecho.has(k)}"><b>${cuenta(k)}</b><span>${t}</span><i>${hecho.has(k) ? 'Limpio' : 'Limpiar'}</i></button>`).join('');
}
$('tiras').onclick = e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k, p = PROB.find(x => x[0] === k); hecho.has(k) ? hecho.delete(k) : hecho.add(k); demo(); $('p-' + k).focus();
  $('demo-cod').innerHTML = hecho.has(k) ? `${p[1]}. En SQL, Python y R se arregla con: <code>${esc(p[2])}</code>` : 'Datos de ejemplo inventados.'; };
const lista = (i, l) => !!M.hechas[i + '-' + l];
function ruta() {
  $('ruta').innerHTML = LECCIONES.map((l, i) => `<a href="#leccion-${i + 1}"><strong>${l.t}</strong>${LEN.map(k => `<span class="${lista(i, k) ? 'si' : ''}">${NOM[k]}${lista(i, k) ? ': lista' : ''}</span>`).join('')}</a>`).join('');
  const he = EJERCICIOS.filter(e => M.hechas[e.clave]).length; $('mas-n').textContent = he ? `Llevas ${he} resueltos.` : '';
  $('seguir').textContent = Object.keys(M.hechas).some(k => k[1] === '-' && k[0] !== 'e' || k[2] === '-') ? 'Seguir donde ibas' : 'Empezar'; $('seguir').href = '#leccion-' + (M.lec + 1);
}

// ---------- lecciones ----------
let EX = null; // índice del ejercicio abierto; null en las lecciones
const L = () => EX === null ? LECCIONES[M.lec] : EJERCICIOS[EX], LN = () => EX === null ? M.len : L().len, X = () => L()[LN()], clave = () => EX === null ? M.lec + '-' + M.len : L().clave;
const filtrados = (pend = M.fe.pend) => EJERCICIOS.map((e, i) => i).filter(i => { const e = EJERCICIOS[i], f = M.fe; return (f.len === 'todos' || e.len === f.len) && (!f.tema || e.tema === f.tema) && (!f.nivel || e.nivel === f.nivel) && !(pend && M.hechas[e.clave]); });
const vecinos = () => { let v = filtrados(false); if (!v.includes(EX)) v = EJERCICIOS.map((e, i) => i); return v; };
function ejercicios() {
  const f = M.fe; pestanas('tabs-ej', [['todos', 'Todos'], ...['sql', 'py', 'r'].map(k => [k, NOM[k]])], f.len, k => { f.len = k; guardar(); ejercicios(); });
  $('f-tema').innerHTML = '<option value="">Todos los temas</option>' + Object.keys(BANCO).map(t => `<option ${t === f.tema ? 'selected' : ''}>${t}</option>`).join(''); $('f-nivel').value = f.nivel; $('f-pend').checked = f.pend;
  const todos = filtrados(false), v = filtrados(), h = todos.filter(i => M.hechas[EJERCICIOS[i].clave]).length;
  $('ej-n').textContent = `${h} de ${todos.length} resueltos`; $('ej-p').max = todos.length || 1; $('ej-p').value = h;
  $('ej').innerHTML = Object.keys(BANCO).map(t => { const g = v.filter(i => EJERCICIOS[i].tema === t); return g.length ? `<h2>${t}</h2><div class="ejs">${g.map(i => { const e = EJERCICIOS[i], ok = M.hechas[e.clave]; return `<a href="#ejercicio-${i + 1}" class="${ok ? 'ok' : ''}"><span>${esc(e.t)}</span><small>${NOM[e.len]}, ${e.nivel === 1 ? 'básico' : 'intermedio'}${ok ? '. Resuelto' : ''}</small></a>`; }).join('')}</div>` : ''; }).join('') || '<p>No queda ninguno con estos filtros. Prueba con otro tema o lenguaje.</p>';
}
$('f-tema').onchange = e => { M.fe.tema = e.target.value; guardar(); ejercicios(); }; $('f-nivel').onchange = e => { M.fe.nivel = +e.target.value; guardar(); ejercicios(); }; $('f-pend').onchange = e => { M.fe.pend = e.target.checked; guardar(); ejercicios(); };
$('ver-pista').onclick = () => { $('l-nota').hidden = false; $('l-nota').scrollIntoView({ block: 'nearest' }); };
const solucion = x => { let n = 0; return x.sol || x.code.replace(/____/g, () => x.fill[n++]); };
let pila = [], corriendo = null;
const alto = e => { e.style.height = 'auto'; e.style.height = Math.min(e.scrollHeight + 4, 560) + 'px'; };
const poner = (t, recordar = true) => { if (recordar) pila.push($('ed').value); $('ed').value = t; M.cod[clave()] = t; guardar(); alto($('ed')); $('deshacer').disabled = !pila.length; };
const decir = (id, clase, html) => { $(id).className = clase; $(id).innerHTML = html; };
function leccion() {
  const l = L(), x = X(), k = LN(), pq = k === 'pq', ej = EX !== null, vs = ej && vecinos();
  $('l-t').textContent = l.t; $('l-d').textContent = l.d; $('l-nota').textContent = l.nota;
  $('tabs').hidden = ej; $('ver-pista').hidden = !ej; $('l-nota').hidden = ej; $('piezas-t').hidden = ej; $('l-t').classList.toggle('chico', ej);
  $('otra-t').innerHTML = l.otra ? `<h3>Segunda tabla: ${l.otra.nombre}</h3><div class="scroll">${tabla(l.otra.cols, l.otra.rows)}</div>` : '';
  if (ej) {
    $('lista').innerHTML = `<li><a href="#ejercicios">Volver a la lista</a></li>` + vs.map(i => `<li><a href="#ejercicio-${i + 1}" ${i === EX ? 'aria-current="page"' : ''}>${esc(EJERCICIOS[i].t)}<small>${M.hechas[EJERCICIOS[i].clave] ? 'Listo' : ''}</small></a></li>`).join('');
    $('salto').innerHTML = '<option value="lista">Volver a la lista</option>' + vs.map((i, n) => `<option value="${i}" ${i === EX ? 'selected' : ''}>${n + 1} de ${vs.length}</option>`).join('');
    $('ant').disabled = vs[0] === EX; $('sig').disabled = vs[vs.length - 1] === EX;
  } else {
  $('lista').innerHTML = LECCIONES.map((q, i) => { const n = LEN.filter(k => lista(i, k)).length; return `<li><a href="#leccion-${i + 1}" ${i === M.lec ? 'aria-current="page"' : ''}>${q.t}<small>${n ? n + ' de 4' : ''}</small></a></li>`; }).join('');
  $('salto').innerHTML = LECCIONES.map((q, i) => `<option value="${i}" ${i === M.lec ? 'selected' : ''}>${q.t}</option>`).join('');
  $('ant').disabled = !M.lec; $('sig').disabled = M.lec === LECCIONES.length - 1; }
  pestanas('tabs', LEN.map(k => [k, k === 'pq' ? 'Power BI y Excel' : NOM[k]]), M.len, k => { M.len = k; guardar(); leccion(); });
  $('tabla-t').textContent = pq ? 'Tabla para practicar' : `${l.otra ? 'Primera tabla' : 'Tabla de partida'}: ${k === 'sql' ? 'datos' : 'df'}`;
  const num = l.num || [];
  $('antes').innerHTML = tabla(l.cols, l.rows.map(r => r.map((v, j) => v === '' && (l.nulls || num.includes(l.cols[j])) ? null : num.includes(l.cols[j]) ? +v : v)));
  $('taller').hidden = pq; $('guia').hidden = !pq; $('copiar-tabla').hidden = !pq; $('copiar-tabla').textContent = 'Copiar tabla para Excel';
  if (pq) {
    $('guia').innerHTML = `<h3>Hazlo en tu Power Query</h3><p class="mini">Copia la tabla, pégala en Excel, selecciónala y usa Datos › De una tabla o rango. En Power BI: Inicio › Especificar datos, y pega.</p><ol>${x.pasos.map(p => `<li>${esc(p)}</li>`).join('')}</ol><h3>El mismo paso en código M</h3><pre class="cod">${esc(x.m)}</pre><div class="acc"><button class="boton" id="hecho-pq">${lista(M.lec, 'pq') ? 'Marcada como hecha' : 'Ya lo hice'}</button></div>`;
    $('hecho-pq').onclick = () => { lista(M.lec, 'pq') ? delete M.hechas[clave()] : M.hechas[clave()] = 1; guardar(); leccion(); };
    return;
  }
  $('l-pide').textContent = x.pide; $('metas').innerHTML = (l.metas || []).map(m => `<li>${esc(m)}</li>`).join('');
  pila = []; $('ed').value = M.cod[clave()] ?? x.code; $('deshacer').disabled = true; alto($('ed'));
  const f = [...new Set([...x.fill, ...x.extra])]; if (!l.reto) f.sort((a, b) => a.length - b.length || (a < b ? -1 : 1));
  $('fichas').innerHTML = f.map(t => `<button data-t="${esc(t)}">${esc(t)}</button>`).join('');
  $('piezas').innerHTML = (x.piezas || []).map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('');
  $('peso').textContent = Motores.estado[k] === 'listo' ? '' : PESO[k];
  decir('estado', '', ''); $('despues').innerHTML = '';
}
$('fichas').onclick = e => { const b = e.target.closest('button'); if (!b) return; const ed = $('ed'), v = ed.value, h = v.indexOf('____'), a = h >= 0 ? h : ed.selectionStart, z = h >= 0 ? h + 4 : ed.selectionEnd; poner(v.slice(0, a) + b.dataset.t + v.slice(z)); if (h < 0) { ed.focus(); ed.selectionStart = ed.selectionEnd = a + b.dataset.t.length; } };
let previo = ''; $('ed').onfocus = () => previo = $('ed').value;
$('ed').oninput = () => { if (pila[pila.length - 1] !== previo) pila.push(previo); previo = $('ed').value; M.cod[clave()] = previo; guardar(); alto($('ed')); $('deshacer').disabled = false; };
$('deshacer').onclick = () => { if (pila.length) { poner(pila.pop(), false); previo = $('ed').value; } };
$('reiniciar').onclick = () => { poner(X().code); decir('estado', '', ''); $('despues').innerHTML = ''; };
$('solucion').onclick = () => { poner(solucion(X())); decir('estado', '', 'Esta es una solución. Léela, ejecútala y luego intenta escribirla de nuevo con Reiniciar.'); };
$('copiar-tabla').onclick = () => copiar([L().cols, ...L().rows].map(r => r.join('\t')).join('\n'), $('copiar-tabla'), 'Copiada');
const mover = d => { if (EX === null) return location.hash = 'leccion-' + (M.lec + 1 + d); const v = vecinos(); location.hash = 'ejercicio-' + (v[v.indexOf(EX) + d] + 1); };
$('ant').onclick = () => mover(-1); $('sig').onclick = () => mover(1); $('salto').onchange = e => location.hash = e.target.value === 'lista' ? 'ejercicios' : (EX === null ? 'leccion-' : 'ejercicio-') + (+e.target.value + 1);

// Traduce los errores más comunes a una pista en español
function pista(e, l) {
  const R = [[/no such column: (\S+)/, 'No existe la columna $1. Revisa el nombre; los textos van entre comillas simples.'], [/no such table: (\S+)/, 'No existe la tabla $1. Aquí la tabla se llama datos.'], [/no such function: (\S+)/, 'SQLite no tiene la función $1. Prueba con otra ficha.'], [/near "([^"]*)": syntax error/, 'SQL no entendió lo que hay cerca de “$1”. Mira si falta una coma, un paréntesis o una palabra justo antes.'], [/incomplete input/, 'La consulta quedó a medias. Puede faltar un paréntesis o END.'],
    [/KeyError: (.+)/, 'No existe la columna $1. Revisa mayúsculas y comillas.'], [/NameError: name '(\w+)'/, 'Python no conoce “$1”. Si es un texto, ponlo entre comillas; si es un nombre, créalo antes.'], [/no attribute '(\w+)'/, '“$1” no existe en este objeto. Revisa cómo está escrito o prueba con otra ficha.'], [/SyntaxError/, 'Hay algo mal escrito. Revisa paréntesis, comillas y el signo =: uno guarda, dos comparan.'], [/IndentationError/, 'Sobran o faltan espacios al inicio de la línea.'], [/unconverted data|doesn't match format|does not match format/, 'La fecha no tiene ese formato. Mira qué va primero: el día o el mes.'], [/Unable to parse string/, 'Todavía hay símbolos o letras en el número.'],
    [/could not find function "([^"]+)"/, 'R no conoce la función $1. Revisa cómo está escrita.'], [/object '([^']+)' not found/, 'R no conoce “$1”. Si es un texto, ponlo entre comillas; si es un nombre, créalo antes.'], [/undefined columns/, 'Esa columna no existe, o falta la coma dentro de los corchetes: df[filas, ].'], [/unexpected|<text>/, 'Hay algo mal escrito. Revisa paréntesis, comillas y comas.']];
  const x = R.find(([r]) => r.test(e)); return x ? e.match(x[0])[0].replace(x[0], x[1]) : 'Revisa el código cerca de lo que dice el mensaje.';
}
const errorHTML = (res, l) => `<strong>Hay un error${res.line ? ' en la línea ' + res.line : ''}</strong>${esc(pista(res.error || '', l))}\n<span class="mini">Mensaje original: ${esc((res.error || '').slice(0, 300))}</span>`;
const igual = (a, b) => (a ?? null) === (b ?? null) || typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) < 1e-4;
const dice = v => v === null || v === undefined ? 'un nulo' : v === '' ? 'un texto vacío' : typeof v === 'number' ? 'el número ' + String(v).replace('.', ',') : `“${v}”`;
function comparar(t, b, orden) {
  if (!t) return 'El código corrió, pero no mostró ninguna tabla.';
  if (t.cols.length !== b.cols.length) return `Tu resultado tiene ${t.cols.length} columnas y se esperan ${b.cols.length}: ${b.cols.join(', ')}.`;
  const m = t.cols.findIndex((c, i) => c.toLowerCase() !== b.cols[i].toLowerCase()); if (m >= 0) return `La columna ${m + 1} se llama “${t.cols[m]}” y debería llamarse “${b.cols[m]}”.`;
  if (t.n !== b.n) return `Tu resultado tiene ${t.n} filas y se esperan ${b.n}.`;
  for (let i = 0; i < b.rows.length; i++) for (let j = 0; j < b.cols.length; j++) { const x = t.rows[i][j], y = b.rows[i][j]; if (igual(x, y)) continue;
    if (typeof x === 'string' && typeof y === 'number' && +x === y) return `La columna ${b.cols[j]} todavía es texto. Conviértela en número.`;
    return `Casi. En la fila ${i + 1}, columna ${b.cols[j]}, tienes ${dice(x)} y se espera ${dice(y)}.${orden ? ' Revisa también el orden.' : ''}`; }
  return '';
}
async function correr() {
  const l = L(), x = X(), k = LN(), c = clave(), code = $('ed').value;
  const faltan = (code.match(/____/g) || []).length; if (faltan) { decir('estado', 'mal', faltan === 1 ? 'Falta completar un espacio ____. Toca una ficha o escribe la palabra.' : `Faltan ${faltan} espacios ____. Toca una ficha o escribe la palabra.`); return; }
  if (corriendo) return; corriendo = k; $('correr').disabled = true; $('parar').hidden = k === 'sql'; decir('estado', '', Motores.estado[k] === 'listo' || k === 'sql' ? 'Ejecutando…' : `Encendiendo ${NOM[k]}…`);
  let res, bien; try { res = await Motores.correr(k, code, l); if (res.ok) bien = await Motores.correr(k, solucion(x), l); } catch (e) { res = { ok: false, carga: true, error: e.message }; }
  corriendo = null; $('correr').disabled = false; $('parar').hidden = true;
  if (c !== clave()) return;
  if (res.ok) $('peso').textContent = '';
  if (!res.ok) { $('despues').innerHTML = ''; decir('estado', 'mal', res.carga ? `<strong>No se pudo encender ${NOM[k]}</strong>Revisa tu conexión y vuelve a tocar Ejecutar.\n<span class="mini">${esc(res.error)}</span>` : /^Detuviste/.test(res.error) ? res.error : errorHTML(res, k)); return; }
  const v = res.view || res.df, b = bien.view || bien.df, falla = !bien.view && bien.out ? (res.out.trim() === bien.out.trim() ? '' : `Tu código muestra “${res.out.trim().slice(0, 80) || (res.view ? 'una tabla' : 'nada')}” y se espera “${bien.out.trim().slice(0, 80)}”.`) : comparar(v, b, l.orden);
  const pos = v ? v.cols.map(q => l.cols.indexOf(q)) : [], mismas = v && v.rows.length === l.rows.length && !l.orden;
  $('despues').innerHTML = (res.out ? `<pre class="cod">${esc(res.out)}</pre>` : '') + (v && (res.view || !res.out) ? '<h3>Tu resultado</h3>' + tabla(v.cols, v.rows, (i, j, w) => mismas && l.cols[0] === v.cols[0] && String(l.rows[i][0]) === String(v.rows[i][0]) && (pos[j] < 0 || String(w ?? '') !== l.rows[i][pos[j]] || w === null && l.rows[i][pos[j]] !== '') ? 'nuevo' : '') : '');
  if (falla) { decir('estado', 'mal', esc(falla)); return; }
  M.hechas[c] = 1; guardar();
  if (EX !== null) {
    const v = vecinos(), n = v.length, i = v.indexOf(EX), sig = [...v.slice(i + 1), ...v.slice(0, i)].find(q => !M.hechas[EJERCICIOS[q].clave]), h = v.filter(q => M.hechas[EJERCICIOS[q].clave]).length;
    decir('estado', 'bien', `<strong>Correcto</strong>${esc(l.nota)}\nLlevas ${h} de ${n} en esta lista.\n<a class="boton" href="${sig === undefined ? '#ejercicios' : '#ejercicio-' + (sig + 1)}">${sig === undefined ? 'Volver a la lista' : 'Siguiente ejercicio'}</a>`); return;
  }
  const otra = ['sql', 'py', 'r'].find(q => !lista(M.lec, q)), ult = M.lec === LECCIONES.length - 1;
  decir('estado', 'bien', `<strong>Correcto</strong>${otra ? `Ahora resuelve el mismo problema en ${NOM[otra]}, o pasa a la siguiente lección.` : 'Ya resolviste esta lección en los tres lenguajes.'}\n${otra ? `<button class="boton" id="otra">Hacerlo en ${NOM[otra]}</button> ` : ''}<a class="boton" href="${ult ? '#power-bi' : '#leccion-' + (M.lec + 2)}">${ult ? 'Ir al reto de Power BI' : 'Siguiente lección'}</a>`);
  if (otra) $('otra').onclick = () => { M.len = otra; guardar(); leccion(); $('l-t').scrollIntoView(); };
}
$('correr').onclick = correr; $('parar').onclick = () => Motores.parar(LN());
$('ed').onkeydown = e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); correr(); } };
Motores.alAvisar((k, t) => { if (corriendo === k) decir(enLibre ? 'estado-li' : 'estado', '', `Encendiendo ${NOM[k]}. ${esc(t)}`); });

// ---------- reto de Power BI y Excel ----------
const PASOS = [
  ['Carga el archivo', { bi: 'Inicio › Obtener datos › Texto o CSV. Luego elige Transformar datos.', xl: 'Datos › De texto/CSV. Luego elige Transformar datos.' }],
  ['Nombra la consulta “ventas” y borra “Tipo cambiado”', 'Ese paso automático adivina los tipos y puede dañar montos y fechas.'],
  ['Usa la primera fila como encabezado', 'Solo si las columnas salen como Column1, Column2. Inicio › Usar la primera fila como encabezado.'],
  ['Mira la calidad de las columnas', 'Vista › Calidad de columnas y Distribución de columnas. Aquí respondes el primer indicador.'],
  ['Quita las filas en blanco', 'Inicio › Quitar filas › Quitar filas en blanco.'],
  ['Recorta los textos', 'Selecciona todas las columnas › Transformar › Formato › Recortar.'],
  ['Quita duplicados', 'Clic derecho en id_pedido › Quitar duplicados.'],
  ['Unifica ciudad y estado', 'Pásalas a minúsculas y usa Reemplazar los valores: quita “ d.c.”, cambia “b/quilla” y “entreg.”, y agrega las tildes. Termina con Poner En Mayúsculas Cada Palabra.'],
  ['Convierte los vacíos falsos del correo', 'Reemplaza N/A, el guion y “sin dato” por null, con “Coincidir con el contenido de toda la celda”. Reemplaza también la celda vacía.'],
  ['Convierte el monto en número', 'Reemplaza “$” y “COP” por nada, recorta y usa Cambiar tipo › Usar la configuración regional: Número decimal, Español (Colombia).'],
  ['Convierte la fecha', 'Cambiar tipo › Usar la configuración regional: Fecha, Español (Colombia). Después, Reemplazar errores por null.'],
  ['Cierra y calcula', { bi: 'Inicio › Cerrar y aplicar. Crea las medidas y los gráficos.', xl: 'Inicio › Cerrar y cargar. Usa una tabla dinámica o fórmulas.' }]];
const leer = t => { t = t.replace(/[$%\s]|COP/gi, ''); if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(t)) t = t.replace(/\./g, '').replace(',', '.'); else if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(t)) t = t.replace(/,/g, ''); else t = t.replace(',', '.'); return t === '' ? NaN : +t; };
function juzgar(q, t) {
  if (q.op) return t === q.r ? [1, 'Correcto.'] : [0, 'No es esa. Revisa que solo salgan cuatro ciudades y que filtraste los entregados.'];
  let n = leer(t); if (Number.isNaN(n)) return [0, 'Escribe solo el número.'];
  if (q.pct && n > 0 && n < 1) n *= 100;
  if (Math.abs(n - q.r) <= (q.tol || 0.5)) return [1, 'Correcto.'];
  const e = Object.keys(q.err).find(k => Math.abs(n - k) <= 1 && (q.r > 1000 || n === +k)); return [0, e ? q.err[e] : 'Todavía no. Abre la ayuda y revisa los pasos anteriores.'];
}
function power() {
  pestanas('tabs-pq', [['bi', 'Power BI'], ['xl', 'Excel']], M.prog, k => { M.prog = k; guardar(); power(); });
  $('pasos').innerHTML = PASOS.map(([t, d], i) => `<div class="paso"><input type="checkbox" id="paso-${i}" ${M.pasos[i] ? 'checked' : ''}><div><label for="paso-${i}">${esc(t)}</label><p>${esc(d[M.prog] || d)}</p></div></div>`).join('');
  $('inds').innerHTML = INDICADORES.map(q => `<div class="ind"><label for="i-${q.id}">${esc(q.t)}</label><form data-q="${q.id}">${q.op ? `<select id="i-${q.id}"><option value="">Elige una ciudad</option>${q.op.map(o => `<option ${M.ind[q.id]?.v === o ? 'selected' : ''}>${o}</option>`).join('')}</select>` : `<input id="i-${q.id}" inputmode="decimal" autocomplete="off" placeholder="${q.pct ? 'Porcentaje' : q.pesos ? 'Pesos' : 'Número'}" value="${esc(M.ind[q.id]?.v || '')}">`}<button class="sec">Revisar</button></form><p class="r" id="r-${q.id}" role="status"></p><details id="d-${q.id}"><summary>Ver ayuda</summary><p>${esc(q.ayuda)}</p><pre class="cod scroll">${esc(M.prog === 'bi' ? q.dax : q.xl)}</pre></details></div>`).join('');
  INDICADORES.forEach(q => M.ind[q.id]?.v && marcar(q)); cuentaInd();
}
const marcar = q => { const [ok, t] = juzgar(q, M.ind[q.id].v); M.ind[q.id].ok = ok; $('r-' + q.id).textContent = t; $('r-' + q.id).className = ok ? 'r' : 'r no'; };
const cuentaInd = () => $('ind-n').textContent = INDICADORES.filter(q => M.ind[q.id]?.ok).length + ' de ' + INDICADORES.length;
$('inds').onsubmit = e => { e.preventDefault(); const q = INDICADORES.find(x => x.id === e.target.dataset.q); M.ind[q.id] = { v: $('i-' + q.id).value.trim() }; marcar(q); cuentaInd(); guardar(); };
$('pasos').onchange = e => { M.pasos[e.target.id.slice(5)] = e.target.checked; guardar(); };
let csv; const traer = () => csv ||= fetch('datos/ventas_sucias_2026.csv').then(r => { if (!r.ok) throw Error(r.status); return r.text(); }).catch(e => { csv = null; throw e; });
$('copiar-csv').onclick = async () => { try { const t = await traer(); await copiar(leerCSV(t).map(r => r.join('\t')).join('\n'), $('csv-msg'), 'Datos copiados. Antes de pegar en Excel, pon las columnas en formato Texto para que no cambie nada.'); } catch { $('csv-msg').textContent = 'No se pudo leer el archivo. Revisa tu conexión.'; } };

// ---------- chuleta ----------
const CH = [['sql', 'SQL'], ['py', 'Python'], ['r', 'R'], ['pq', 'Power Query'], ['xl', 'Excel']], llano = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function chuleta() {
  pestanas('tabs-ch', [['todas', 'Todas'], ...CH], M.ch, k => { M.ch = k; guardar(); chuleta(); });
  const q = llano($('buscar').value.trim()), f = CHULETA.filter(r => !q || llano(r.join(' ')).includes(q));
  $('ch').innerHTML = f.map(r => `<div class="ch"><h3>${r[0]}</h3><div>${CH.map(([k, t], i) => M.ch === 'todas' || M.ch === k ? `<button>${M.ch === 'todas' ? `<small>${t}</small>` : ''}<span>${esc(r[i + 1])}</span></button>` : '').join('')}</div></div>`).join('') || '<p>No hay nada con esa palabra. Prueba con “fecha”, “nulo” o “duplicados”.</p>';
}
$('buscar').oninput = chuleta; $('ch').onclick = e => { const b = e.target.closest('button'); if (b) copiar(b.querySelector('span').textContent, $('ch-msg'), 'Copiado: ' + b.querySelector('span').textContent); };

// ---------- datos propios ----------
function leerCSV(t) {
  t = t.replace(/^\ufeff/, '').replace(/\r\n?/g, '\n'); const l1 = t.split('\n')[0], sep = ['\t', ';', ',', '|'].map(s => [s, l1.split(s).length]).sort((a, b) => b[1] - a[1])[0][0];
  const f = []; let r = [], c = '', q = false;
  for (let i = 0; i < t.length; i++) { const x = t[i]; if (q) { if (x === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += x; } else if (x === '"' && !c) q = true; else if (x === sep) { r.push(c); c = ''; } else if (x === '\n') { r.push(c); f.push(r); r = []; c = ''; } else c += x; }
  if (c || r.length) { r.push(c); f.push(r); } return f;
}
const INI = { sql: 'SELECT *\nFROM datos\nLIMIT 20;', py: 'df = df.drop_duplicates()\ndf', r: 'df <- df[!duplicated(df), ]\ndf' }, EJ = 'nombre;ciudad;monto\n  Ana Gómez;bogota;$ 1.250,50\nLuis Vega;Cali;980,00\nLuis Vega;Cali;980,00\nMarta Cano;N/A;1.100,00\n';
let D = { cols: [], rows: [] }, enLibre = false, ultimo = null;
function diagnostico() {
  const f = leerCSV($('pega').value).filter((r, i) => i || r.some(Boolean)), n = f[0]?.length || 0, vistos = {};
  const cols = (f[0] || []).map((c, i) => { c = c.trim() || 'columna_' + (i + 1); const k = c.toLowerCase(); vistos[k] = (vistos[k] || 0) + 1; return vistos[k] > 1 ? c + '_' + vistos[k] : c; });
  D = { cols, rows: f.slice(1).map(r => Array.from({ length: n }, (_, i) => r[i] ?? '')) };
  if (!D.rows.length) { $('diag').innerHTML = '<p>Pega una tabla con encabezados y al menos una fila.</p>'; return; }
  const rep = D.rows.length - new Set(D.rows.map(r => JSON.stringify(r))).size, falso = /^\s*(n\/?a|-|s\/d|null|sin dato|nan)\s*$/i;
  const info = D.cols.map((c, j) => { const v = D.rows.map(r => r[j]), con = v.filter(x => x.trim()), g = {}; con.forEach(x => (g[llano(x.trim())] ||= new Set()).add(x.trim())); return [c, v.length - con.length, v.filter(x => falso.test(x)).length, v.filter(x => x !== x.trim()).length, Object.values(g).filter(s => s.size > 1).length]; });
  $('diag').innerHTML = `<p style="margin:8px 0 14px">${D.rows.length} filas, ${n} columnas y ${rep} ${rep === 1 ? 'fila idéntica repetida' : 'filas idénticas repetidas'}.</p><div class="stack scroll">${tabla(['Columna', 'Vacías', 'Vacíos falsos', 'Con espacios', 'Mal unificadas'], info, (i, j, v) => j && v ? 'mal' : '')}</div><p class="mini" style="margin-top:10px">“Mal unificadas” cuenta los valores que solo cambian en tildes o mayúsculas.</p>`;
}
function libre() {
  pestanas('tabs-li', ['sql', 'py', 'r'].map(k => [k, NOM[k]]), M.li, k => { M.li = k; guardar(); libre(); });
  $('ed-li').value = M.cli[M.li] ?? INI[M.li]; decir('estado-li', '', `La tabla se llama ${M.li === 'sql' ? 'datos' : 'df'} y todas las columnas llegan como texto. ${Motores.estado[M.li] === 'listo' ? '' : PESO[M.li]}`); $('sal-li').innerHTML = ''; $('copiar-li').hidden = true;
}
const pegar = t => { $('pega').value = t; M.pega = t.length < 2e5 ? t : null; guardar(); diagnostico(); };
$('pega').oninput = () => { clearTimeout(pegar.t); pegar.t = setTimeout(() => pegar($('pega').value), 300); };
$('archivo').onchange = async e => { const a = e.target.files[0]; if (!a) return; const b = await a.arrayBuffer(); let t; try { t = new TextDecoder('utf-8', { fatal: true }).decode(b); } catch { t = new TextDecoder('windows-1252').decode(b); } pegar(t); e.target.value = ''; };
$('ejemplo').onclick = async () => { try { pegar(await traer()); } catch { $('diag').textContent = 'No se pudo leer el archivo. Revisa tu conexión.'; } };
$('ed-li').oninput = () => { M.cli[M.li] = $('ed-li').value; guardar(); };
$('correr-li').onclick = async () => {
  if (corriendo) return; const k = M.li; diagnostico(); if (!D.rows.length) return; corriendo = k; $('correr-li').disabled = true; $('parar-li').hidden = k === 'sql'; decir('estado-li', '', 'Ejecutando…');
  let res; try { res = await Motores.correr(k, $('ed-li').value, D); } catch (e) { res = { ok: false, carga: true, error: e.message }; }
  corriendo = null; $('correr-li').disabled = false; $('parar-li').hidden = true; if (k !== M.li) return;
  if (!res.ok) { $('sal-li').innerHTML = ''; decir('estado-li', 'mal', res.carga ? 'No se pudo encender ' + NOM[k] + '. Revisa tu conexión e inténtalo de nuevo.' : errorHTML(res, k)); return; }
  const v = ultimo = res.view || res.df; decir('estado-li', '', v ? `${v.n} filas y ${v.cols.length} columnas.${v.n > 60 ? ' Se muestran las primeras 60.' : ''}` : 'El código corrió sin errores.');
  $('sal-li').innerHTML = (res.out ? `<pre class="cod">${esc(res.out)}</pre>` : '') + (v ? tabla(v.cols, v.rows) : ''); $('copiar-li').hidden = !v; $('copiar-li').textContent = v?.n > 60 ? 'Copiar estas 60 filas' : 'Copiar resultado';
};
$('parar-li').onclick = () => Motores.parar(M.li);
$('copiar-li').onclick = () => ultimo && copiar([ultimo.cols, ...ultimo.rows].map(r => r.map(x => x ?? '').join('\t')).join('\n'), $('copiar-li'), 'Copiado');

// ---------- navegación ----------
function ir() {
  let h = location.hash.slice(1) || 'inicio'; const m = h.match(/^leccion-(\d+)$/);
  if (m && LECCIONES[m[1] - 1]) { M.lec = m[1] - 1; guardar(); h = 'lecciones'; }
  const x = h.match(/^ejercicio-(\d+)$/); EX = x && EJERCICIOS[x[1] - 1] ? x[1] - 1 : null; if (EX !== null) h = 'lecciones';
  if (!$('v-' + h)) h = 'inicio'; enLibre = h === 'libre';
  for (const s of document.querySelectorAll('main>section')) s.hidden = s.id !== 'v-' + h;
  for (const a of $('menu').children) a.hash === (EX !== null ? '#ejercicios' : '#' + h) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  ({ inicio() { demo(); ruta(); }, lecciones: leccion, ejercicios, 'power-bi': power, chuleta, libre() { libre(); if (!$('pega').value) $('pega').value = M.pega ?? EJ; diagnostico(); } })[h]();
  scrollTo(0, 0);
}
addEventListener('hashchange', ir); ir();
}
