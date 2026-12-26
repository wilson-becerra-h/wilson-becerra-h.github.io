/* Abrir un CSV o un Excel en el analizador. Todo se lee aquí, en el navegador: no se envía nada.
   El archivo solo vive en memoria. Las variables elegidas se escriben en el cuadro de datos. */
const ARCH = (() => {
  let A = null; // {nombre, hojas:[{n, filas}], h, coma, falta, D, el:{modo: elección}}
  const MAXB = 15e6, MAXF = 10000, FALTA = /^(|na|n\/a|nan|null|-|–|\.|#.*[!?a]|sin dato|s\/d)$/i;
  const fallo = m => Object.assign(new Error(m), { claro: true });

  // ---- Excel (.xlsx): un zip con XML dentro ----
  async function abrirZip(buf) {
    const d = new DataView(buf), u = new Uint8Array(buf), td = new TextDecoder(); let p = u.length - 22;
    while (p >= 0 && d.getUint32(p, true) !== 0x06054b50) p--;
    if (p < 0) throw fallo('El archivo está dañado o incompleto. Vuelve a descargarlo o guárdalo de nuevo.');
    const dir = new Map(); let q = d.getUint32(p + 16, true);
    for (let i = d.getUint16(p + 10, true); i > 0; i--) { const n = d.getUint16(q + 28, true); dir.set(td.decode(u.subarray(q + 46, q + 46 + n)), { m: d.getUint16(q + 10, true), t: d.getUint32(q + 20, true), o: d.getUint32(q + 42, true) }); q += 46 + n + d.getUint16(q + 30, true) + d.getUint16(q + 32, true); }
    return async nombre => {
      const e = dir.get(nombre); if (!e) return null; const i = e.o + 30 + d.getUint16(e.o + 26, true) + d.getUint16(e.o + 28, true), b = u.subarray(i, i + e.t);
      const txt = e.m === 0 ? td.decode(b) : await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
      return new DOMParser().parseFromString(txt, 'application/xml');
    };
  }
  const tag = (x, n) => x ? [...x.getElementsByTagNameNS('*', n)] : [];
  // texto de una celda sin las guías fonéticas (rPh)
  const texto = x => tag(x, 't').filter(t => t.parentNode.localName !== 'rPh').map(t => t.textContent).join('');
  const numCol = r => { let n = 0; for (const c of r) { const k = c.charCodeAt(0) - 64; if (k < 1 || k > 26) break; n = n * 26 + k; } return n - 1; };
  const letra = j => { let s = ''; for (j++; j > 0; j = Math.floor((j - 1) / 26)) s = String.fromCharCode(65 + (j - 1) % 26) + s; return s; };
  async function leerXlsx(buf) {
    if (typeof DecompressionStream === 'undefined') throw fallo('Este navegador es antiguo y no puede abrir Excel. Actualízalo o guarda la hoja como CSV.');
    const z = await abrirZip(buf), libro = await z('xl/workbook.xml'); if (!libro) throw fallo('Ese archivo no es un libro de Excel. Guárdalo como .xlsx o .csv.');
    const rel = new Map(tag(await z('xl/_rels/workbook.xml.rels'), 'Relationship').map(r => [r.getAttribute('Id'), r.getAttribute('Target')]));
    const com = tag(await z('xl/sharedStrings.xml'), 'si').map(texto), est = await z('xl/styles.xml');
    const fmt = new Map(tag(est, 'numFmt').map(n => [n.getAttribute('numFmtId'), n.getAttribute('formatCode') || '']));
    const fecha = tag(tag(est, 'cellXfs')[0], 'xf').map(x => { const id = x.getAttribute('numFmtId'), c = fmt.get(id); return c !== undefined ? !/general|est[aá]ndar/i.test(c) && /[dmyhs]/i.test(c.replace(/"[^"]*"|\[[^\]]*\]|\\./g, '')) : (id >= 14 && id <= 22) || (id >= 27 && id <= 36) || (id >= 45 && id <= 47) || (id >= 50 && id <= 58); });
    const base = tag(libro, 'workbookPr')[0]?.getAttribute('date1904') === '1' ? Date.UTC(1904, 0, 1) : Date.UTC(1899, 11, 30), hojas = [];
    for (const s of tag(libro, 'sheet')) {
      const id = s.getAttribute('r:id') || [...s.attributes].find(a => a.localName === 'id')?.value, t = rel.get(id); if (!t || !/worksheets\//.test(t)) continue;
      const x = await z(t[0] === '/' ? t.slice(1) : 'xl/' + t), filas = [];
      for (const r of tag(x, 'row')) {
        const F = []; let j = -1;
        for (const c of r.children) {
          if (c.localName !== 'c') continue; const ref = c.getAttribute('r'); j = ref ? numCol(ref) : j + 1; const tp = c.getAttribute('t'), v = [...c.children].find(k => k.localName === 'v')?.textContent ?? '';
          F[j] = tp === 's' ? com[+v] ?? '' : tp === 'inlineStr' ? texto(c) : tp === 'str' || tp === 'd' ? v : tp === 'b' ? (v === '1' ? 'Verdadero' : 'Falso') : tp === 'e' || v === '' ? '' : fecha[+c.getAttribute('s') || 0] && c.hasAttribute('s') ? new Date(base + v * 864e5).toISOString().slice(0, 10) : +v;
        }
        filas.push(Array.from(F, v => v ?? ''));
      }
      if (filas.some(F => F.some(v => v !== ''))) hojas.push({ n: s.getAttribute('name'), filas });
    }
    return hojas;
  }

  // ---- CSV y texto ----
  function decodifica(buf) {
    const u = new Uint8Array(buf); if (u[0] === 255 && u[1] === 254) return new TextDecoder('utf-16le').decode(buf); if (u[0] === 254 && u[1] === 255) return new TextDecoder('utf-16be').decode(buf);
    try { return new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch (e) { return new TextDecoder('windows-1252').decode(buf); }
  }
  function partir(t, sep) {
    const R = []; let F = [], c = '', q = false;
    for (let i = 0; i < t.length; i++) {
      const k = t[i];
      if (q) { if (k === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += k; }
      else if (k === '"' && !c.trim()) { q = true; c = ''; } else if (k === sep) { F.push(c); c = ''; } else if (k === '\n' || k === '\r') { if (k === '\r' && t[i + 1] === '\n') i++; F.push(c); R.push(F); F = []; c = ''; } else c += k;
    }
    if (c || F.length) { F.push(c); R.push(F); } return R;
  }
  function leerCsv(buf) {
    let t = decodifica(buf); if (t.includes('\0')) throw fallo('Ese archivo no es un CSV ni un Excel. Guarda tus datos como .xlsx o .csv.');
    const m = /^sep=(.)\r?\n/i.exec(t); let sep = m && m[1]; if (m) t = t.slice(m[0].length);
    if (!sep) { let mejor = -1; const ini = t.slice(0, 60000); for (const s of ['\t', ';', ',', '|']) { const n = partir(ini, s).slice(0, 40).map(r => r.length).filter(k => k > 1), k = S.sorted(n)[n.length >> 1] || 0, p = n.filter(v => v === k).length * (k > 1 ? 1 + k / 1000 : 0); if (p > mejor) { mejor = p; sep = s; } } }
    return [{ n: '', filas: partir(t, sep), sep }];
  }

  // ---- de las filas a variables con tipo ----
  const limpia = v => typeof v === 'number' ? v : String(v ?? '').replace(/\s+/g, ' ').trim();
  const MIL = { ',': /^[-+]?[1-9]\d{0,2}(,\d{3})+$/, '.': /^[-+]?[1-9]\d{0,2}(\.\d{3})+$/ };
  function aNum(v, c) { // c: {coma: el archivo usa coma decimal, punto: usa punto decimal, sep}
    if (typeof v === 'number') return v; let s = v.replace(/−/g, '-').replace(/\s*[%€$]$/, '').replace(/^\$\s*/, ''); const a = s.lastIndexOf(','), b = s.lastIndexOf('.');
    if (a >= 0 && b >= 0) s = a > b ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
    else if (a >= 0) { if (MIL[','].test(s) && (s.indexOf(',') !== a || (!c.coma && (c.punto || c.sep === ',')))) { s = s.replace(/,/g, ''); c.mil = v; } else s = s.replace(',', '.'); }
    else if (b >= 0 && MIL['.'].test(s) && (s.indexOf('.') !== b || c.coma)) { s = s.replace(/\./g, ''); c.mil = v; }
    return /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s) ? +s : NaN;
  }
  function analiza(hoja, codigos) {
    let F = hoja.filas.map(r => r.map(limpia)); const lleno = r => r.filter(v => v !== '').length, ancho = Math.max(0, ...F.map(lleno));
    // salta títulos encima de la tabla: la cabecera es la primera fila con casi todas las casillas
    const i0 = F.findIndex(r => lleno(r) >= Math.max(1, Math.ceil(ancho * .6))); if (i0 < 0) return { error: 'La hoja está vacía.' };
    F = F.slice(i0).filter(lleno); const c = { sep: hoja.sep }; F.forEach(r => r.forEach(v => { if (typeof v === 'string') { if (/^[-+]?\d+,(\d{1,2}|\d{4,})$/.test(v)) c.coma = true; if (/^[-+]?\d+\.(\d{1,2}|\d{4,})$/.test(v)) c.punto = true; } }));
    const p = F[0].filter(v => v !== ''), nt = v => v !== '' && isNaN(aNum(v, {})), cab = F.length > 1 && (p.every(nt) || F[0].some((v, j) => { if (!nt(v)) return false; const q = F.slice(1, 60).map(r => r[j] ?? '').filter(x => x !== ''); return q.length && q.filter(x => !nt(x)).length > q.length / 2; })), nc = Math.max(...F.map(r => r.length)), B = F.slice(cab ? 1 : 0), largo = B.length > MAXF; if (largo) B.length = MAXF;
    if (!B.length) return { error: 'Solo encuentro la fila de títulos, sin datos debajo.' };
    const cod = new Set(codigos.split(/[;\s]+/).filter(Boolean).map(numero)), usado = new Map(), cols = [];
    for (let j = 0; j < nc; j++) {
      let v = B.map(r => r[j] ?? ''); const tit = cab ? F[0][j] ?? '' : ''; if (v.every(x => x === '')) continue;
      let nom = String(tit === '' ? `Columna ${letra(j)}` : tit); const k = (usado.get(nom) || 0) + 1; usado.set(nom, k); if (k > 1) nom += ` (${k})`;
      v = v.map(x => typeof x === 'string' && FALTA.test(x) ? '' : x); let num = v.map(x => x === '' ? NaN : aNum(x, c)); num = num.map((x, i) => cod.has(x) ? (v[i] = '', NaN) : x);
      const hay = v.filter(x => x !== '').length, nn = num.filter(x => !isNaN(x)).length, esN = nn > 0 && nn >= hay * .8, m = new Map();
      // categorías: «Mujer» y «mujer» son la misma
      const cat = v.map(x => { if (x === '') return null; const s = String(x), q = s.toLowerCase(); if (!m.has(q)) m.set(q, s); return m.get(q); }), dis = [...m.values()]; if (esN) dis.sort((a, b) => aNum(a, c) - aNum(b, c));
      const uni = new Set(num.filter(x => !isNaN(x))), id = /^(id|n[º°.]?|núm(ero)?|num|código|codigo|folio|caso|participante|sujeto|encuestad[oa]|dni|cédula|cedula|tel[eé]fono|celular|edad|años)(?![a-záéíóúñ])/i.test(nom) || (esN && nn > 5 && uni.size === nn && num.every((x, i) => i === 0 || x === num[i - 1] + 1));
      cols.push({ j, nom, v, num, cat, dis, esN, id, hay, unido: new Set(v.filter(x => x !== '').map(String)).size > dis.length, raros: esN ? v.filter((x, i) => x !== '' && isNaN(num[i])) : [], uni: uni.size, max: Math.max(...uni) });
    }
    return { cols, n: B.length, largo, mil: c.mil, nums: cols.filter(q => q.esN), cats: cols.filter(q => q.dis.length > 1 && q.dis.length <= 10).sort((a, b) => a.esN - b.esN) };
  }

  // ---- elección inicial y texto para el cuadro ----
  const filas = n => `${n} ${n === 1 ? 'fila' : 'filas'}`;
  const col = j => A.D.cols.find(q => q.j === +j);
  function inicial(m) {
    const { nums, cats } = A.D, bien = [...nums].sort((a, b) => a.id - b.id || (a.uni <= 5) - (b.uni <= 5)), g = cats.filter(q => q.dis.length <= 8), par = nums.filter(q => /antes|despu|pre|post|inicial|final|momento|medida|seguimiento/i.test(q.nom)), dos = (par.length > 1 ? par : bien).slice(0, 2).map(q => q.j).sort((a, b) => a - b);
    if (m === 'ind') { const gr = g.find(q => !q.id), x = bien.find(q => q !== gr); return gr && x ? { x: x.j, g: gr.j, c: dos } : { x: bien[0]?.j, g: '*', c: dos }; }
    if (m === 'rel') return { c: dos }; if (m === 'cor') { const [a, b] = bien.slice(0, 2).map(q => q.j).sort((a, b) => a - b); return { x: a, y: b }; } if (m === 'una') return { x: bien[0]?.j };
    const t = cats.filter(q => !q.id); return { x: t[0]?.j, y: t[1]?.j };
  }
  const etq = s => { s = String(s).replace(/[:;\t\r\n]+/g, ' ').trim(); return /[^\d\s.,+-]/.test(s) ? s : ''; };
  const nCol = q => etq(q.nom) || `Variable ${q.nom}`, nCat = (q, s) => etq(s) || `${nCol(q)} ${s}`;
  const nT = x => { if (isNaN(x)) return 'NA'; const s = String(+x.toPrecision(12)); return s.includes('e') ? x.toFixed(12).replace(/\.?0+$/, '') : s; }, linea = (n, v) => `${n}: ${v.map(nT).join(' ')}`;
  function escribe(m) { // devuelve {t, av} o {error}
    const e = A.el[m], D = A.D, av = [], usa = [];
    const sal = { t: '' };
    if (m === 'tab') {
      if (D.cats.length < 2) return { error: 'Para una tabla de frecuencias hacen falta dos variables con entre 2 y 10 categorías, como sexo o carrera.' }; const a = col(e.x), b = col(e.y); if (a === b) return { error: 'Elige dos variables distintas.' };
      const t = a.dis.map(() => b.dis.map(() => 0)); let n = 0; D.cols[0].v.forEach((_, i) => { if (a.cat[i] !== null && b.cat[i] !== null) { t[a.dis.indexOf(a.cat[i])][b.dis.indexOf(b.cat[i])]++; n++; } }); if (n < D.n) av.push(`No he contado ${filas(D.n - n)} sin dato en alguna de las dos variables.`);
      [a, b].forEach(q => q.unido && av.push(`En «${q.nom}» he unido categorías que solo cambiaban en mayúsculas.`));
      return { t: '\t' + b.dis.map(s => nCat(b, s)).join('\t') + '\n' + a.dis.map((s, i) => nCat(a, s) + '\t' + t[i].join('\t')).join('\n'), av };
    }
    if (!D.nums.length) return { error: 'No encuentro ninguna columna de números. Revisa que elegiste la hoja correcta.' };
    if (m === 'ind' && e.g !== '*') {
      const x = col(e.x), g = col(e.g); if (x === g) return { error: 'La variable que comparas y la que forma los grupos deben ser distintas.' }; usa.push(x);
      const L = g.dis.map(d => [d, x.num.filter((v, i) => g.cat[i] === d && !isNaN(v))]), vac = L.filter(l => !l[1].length).map(l => l[0]), n = L.reduce((s, l) => s + l[1].length, 0); if (n < D.n) av.push(`No he usado ${filas(D.n - n)} sin dato en alguna de las dos variables.`); if (vac.length) av.push(`Sin datos: ${vac.join(', ')}.`);
      if (g.unido) av.push(`En «${g.nom}» he unido categorías que solo cambiaban en mayúsculas.`); sal.t = L.filter(l => l[1].length).map(([d, v]) => linea(nCat(g, d), v)).join('\n');
    } else if (m === 'ind' || m === 'rel') {
      const c = e.c.map(col); if (c.length < 2 || c.length > 8) return { error: 'Marca entre 2 y 8 columnas.' }; usa.push(...c); sal.t = c.map(q => linea(nCol(q), m === 'ind' ? q.num.filter(v => !isNaN(v)) : q.num)).join('\n');
    } else if (m === 'cor') { if (D.nums.length < 2) return { error: 'Para relacionar dos variables hacen falta dos columnas de números.' }; if (e.x === e.y) return { error: 'Elige dos variables distintas.' }; const c = [col(e.x), col(e.y)]; usa.push(...c); sal.t = c.map(q => linea(nCol(q), q.num)).join('\n'); }
    else { const q = col(e.x); usa.push(q); sal.t = linea(nCol(q), q.num.filter(v => !isNaN(v))); if (q.hay < D.n) av.push(`No he usado ${filas(D.n - q.hay)} sin dato.`); }
    usa.forEach(q => { if (q.raros.length) av.push(`En «${q.nom}» no son números y se han dejado fuera: ${[...new Set(q.raros)].slice(0, 4).map(s => `«${s}»`).join(', ')}.`); if ([99, 999, 9999].includes(q.max) && Math.max(...q.num.filter(v => !isNaN(v) && v !== q.max)) < q.max * .6) av.push(`«${q.nom}» tiene el valor ${q.max}. Si significa «sin respuesta», escríbelo en «Código de dato perdido».`); });
    if (D.mil) av.push(`He leído «${D.mil}» como ${nT(aNum(D.mil, { coma: D.mil.includes('.'), sep: ',' }))}, con separador de miles.`);
    return { t: sal.t, av };
  }

  // ---- panel ----
  // reconoce el texto que escribió el archivo, también tras recargar la página
  const firma = t => t.length + '|' + t.slice(0, 40) + '|' + t.slice(-40), propio = (m, t) => st.v['d-fi-' + m] === firma(t);
  const ops = (l, v) => l.map(q => `<option value="${q.j ?? q[0]}"${String(q.j ?? q[0]) === String(v) ? ' selected' : ''}>${esc(q.nom ?? q[1])}</option>`).join('');
  const lista = (id, t, l, v) => `<label class="cp" for="${id}">${t}<select id="${id}">${ops(l, v)}</select></label>`;
  const marca = (t, l, v) => `<fieldset class="marcas"><legend>${t}</legend>${l.map(q => `<label><input type="checkbox" name="a-c" value="${q.j}"${v.includes(q.j) ? ' checked' : ''}><span>${esc(q.nom)}</span></label>`).join('')}</fieldset>`;
  function pinta(r, m) {
    const p = $('#a-p', r), b = $('[data-do="sube"]', r); b.textContent = A ? 'Abrir otro archivo' : 'Abrir CSV o Excel'; if (!A) { p.innerHTML = ''; return; }
    const D = A.D; let h = `<p><b>${esc(A.nombre)}</b>${D.error ? '' : `<br>${filas(D.n)} y ${D.cols.length} ${D.cols.length === 1 ? 'columna' : 'columnas'}`}</p>`;
    if (A.hojas.length > 1) h += lista('a-h', 'Hoja', A.hojas.map((q, i) => [i, q.n]), A.h);
    if (D.error) { p.innerHTML = h + `<p class="av">${D.error}</p>`; return; }
    const e = A.el[m] ||= inicial(m);
    if (m === 'tab') { if (D.cats.length > 1) h += lista('a-x', 'Variable de las filas', D.cats, e.x) + lista('a-y', 'Variable de las columnas', D.cats, e.y); }
    else if (D.nums.length) {
      if (m === 'ind') h += (e.g === '*' ? '' : lista('a-x', 'Variable que comparas', D.nums, e.x)) + lista('a-g', 'Variable que forma los grupos', [...D.cats.filter(q => q.dis.length <= 8), ['*', 'Cada grupo está en su propia columna']], e.g) + (e.g === '*' ? marca('Columnas de los grupos', D.nums, e.c) : '');
      if (m === 'rel') h += marca('Columnas con las medidas de las mismas personas', D.nums, e.c);
      if (m === 'cor') h += lista('a-x', 'Primera variable', D.nums, e.x) + lista('a-y', 'Segunda variable', D.nums, e.y); if (m === 'una') h += lista('a-x', 'Variable', D.nums, e.x);
    }
    h += `<label class="cp" for="a-f">Código de dato perdido, si usaste alguno<input id="a-f" type="text" inputmode="numeric" autocomplete="off" placeholder="Por ejemplo, 99" value="${esc(A.falta)}"></label><div id="a-n" aria-live="polite"></div>`
      + `<details><summary>Ver las primeras filas</summary>${tabla(D.cols.map(q => esc(q.nom)), D.cols[0].v.slice(0, 6).map((_, i) => D.cols.map(q => esc(typeof q.v[i] === 'number' ? nT(q.v[i]) : q.v[i]))), '')}</details>`;
    p.innerHTML = h;
  }
  function aplica(r, m) {
    if (!A || A.D.error) return; const o = escribe(m), n = $('#a-n', r), av = [...(o.av || [])]; if (A.D.largo) av.push(`Solo he leído las primeras ${MAXF} filas.`);
    n.innerHTML = o.error ? `<p class="av">${o.error}</p>` : av.map(t => `<p class="nota">${esc(t)}</p>`).join(''); const c = $('#d-x', r); c.value = o.error ? '' : o.t; st.v['d-fi-' + m] = firma(c.value);
  }
  function relee() { A.D = analiza(A.hojas[A.h], A.falta); }
  async function abre(r, archivo) {
    const m = V('d-m'), e = $('#a-e', r); e.innerHTML = '<p class="nota">Leyendo el archivo…</p>';
    try {
      if (archivo.size > MAXB) throw fallo('El archivo pesa más de 15 MB. Deja solo las columnas que vas a analizar y prueba de nuevo.'); if (!archivo.size) throw fallo('El archivo está vacío.');
      const buf = await archivo.arrayBuffer(), u = new Uint8Array(buf), n = archivo.name; let H;
      if (u[0] === 0xD0 && u[1] === 0xCF) throw fallo('Es un Excel antiguo (.xls) o tiene contraseña. Ábrelo en Excel y guárdalo como .xlsx sin contraseña.');
      if (u[0] === 0x50 && u[1] === 0x4B) { if (/\.ods$/i.test(n)) throw fallo('Es una hoja de LibreOffice (.ods). Guárdala como .xlsx o .csv.'); H = await leerXlsx(buf); }
      else if (/\.(sav|pdf|docx?|jasp|omv|rdata|rds)$/i.test(n) || (u[0] === 0x25 && u[1] === 0x50)) throw fallo('Ese tipo de archivo no se puede abrir aquí. Exporta tus datos a .xlsx o .csv.'); else H = leerCsv(buf);
      if (!H.length) throw fallo('El libro no tiene ninguna hoja con datos.');
      const tam = H.map(q => q.filas.reduce((k, F) => k + F.filter(v => v !== '').length, 0)), B = { nombre: n, hojas: H, h: tam.indexOf(Math.max(...tam)), falta: '', el: {} }; B.D = analiza(H[B.h], ''); A = B; e.innerHTML = '';
    } catch (x) { if (!x.claro) console.error(x); e.innerHTML = `<p class="av">${x.claro ? x.message : 'No he podido leer ese archivo. Prueba a guardarlo de nuevo como .xlsx o .csv.'}</p>`; return; }
    if (!r.isConnected) return; const m2 = V('d-m') || m; pinta(r, m2); aplica(r, m2); HERR['lab-datos'].up(r);
  }
  function conecta(r) {
    const f = $('#a-i', r), p = $('#a-p', r); f.onchange = () => { const a = f.files[0]; f.value = ''; if (a) abre(r, a); };
    r.ondragover = e => { if ([...e.dataTransfer.types].includes('Files')) e.preventDefault(); }; r.ondrop = e => { const a = e.dataTransfer.files[0]; if (a) { e.preventDefault(); abre(r, a); } };
    let pend; // el panel se gestiona aquí, no en el oyente general
    p.oninput = e => { e.stopPropagation(); if (e.target.id === 'a-f') { clearTimeout(pend); pend = setTimeout(() => r.isConnected && elige(e.target), 500); } };
    p.onchange = e => { if (e.target.id !== 'a-f') elige(e.target); };
    const elige = t => {
      const m = V('d-m'), id = t.id; if (id === 'a-h') { A.h = +t.value; A.el = {}; relee(); } else if (id === 'a-f') { A.falta = t.value; relee(); } else { const q = A.el[m] ||= inicial(m); if (t.name === 'a-c') q.c = $$('[name="a-c"]:checked', p).map(c => +c.value); else if (id === 'a-g') { q.g = t.value === '*' ? '*' : +t.value; if (q.g !== '*' && q.x === undefined) q.x = A.D.nums[0].j; } else q[id.slice(2)] = +t.value; }
      if (id === 'a-f' && !A.D.error) for (const k in A.el) { const q = A.el[k]; if ([q.x, q.y, ...(q.c || []), q.g === '*' ? undefined : q.g].some(j => j !== undefined && !col(j))) delete A.el[k]; }
      if (id === 'a-h' || id === 'a-f' || id === 'a-g') { const foco = document.activeElement === t; pinta(r, m); const n = $('#' + id, p); if (foco && n) { n.focus({ preventScroll: true }); if (id === 'a-f') n.setSelectionRange(99, 99); } } aplica(r, m); HERR['lab-datos'].up(r);
    };
    pinta(r, V('d-m')); if (A && !A.D.error && propio(V('d-m'), $('#d-x', r).value)) aplica(r, V('d-m'));
  }
  // al cambiar de análisis se usan los datos del archivo, salvo que ya hubiera otros escritos a mano
  function cambia(r, m) { pinta(r, m); if (!A) return; const c = $('#d-x', r).value; if (!c.trim() || c === EJE[m] || propio(m, c)) aplica(r, m); }
  return { conecta, cambia, cierra(r) { A = null; $('#a-e', r).innerHTML = ''; pinta(r, V('d-m')); },
    html: `<div class="btns">${btn('sube', 'Abrir CSV o Excel')}</div><input type="file" id="a-i" hidden aria-label="Archivo CSV o Excel"><div id="a-e" aria-live="polite"></div><div id="a-p"></div>` };
})();
