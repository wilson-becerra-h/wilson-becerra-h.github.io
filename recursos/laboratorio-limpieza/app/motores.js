// Ejecuta SQL (SQLite), Python (Pyodide + pandas) y R (webR) dentro del navegador. Nada sale del equipo.
const Motores = (() => {
  const aCSV = (cols, rows) => [cols, ...rows].map(r => r.map(v => '"' + String(v ?? '').replace(/"/g, '""') + '"').join(',')).join('\n') + '\n';
  const estado = { sql: 'apagado', py: 'apagado', r: 'apagado' };
  let avisar = () => {};
  const guion = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(Error('No se pudo descargar ' + src)); document.head.append(s); });

  // Los workers informan por aquí cuántos bytes van descargando
  try { const canal = new BroadcastChannel('lab-bytes'), suma = {}; canal.onmessage = e => { const { m, n } = e.data; suma[m] = (suma[m] || 0) + n; if (estado[m] === 'cargando') avisar(m, `Descargando: ${Math.min(99, Math.round(suma[m] / (m === 'py' ? 552440 : 190384)))} %`); }; } catch {}

  // ---------- SQL ----------
  let SQL;
  async function sql(code, d) {
    if (!SQL) SQL = (async () => { await guion('sql-wasm.js'); return initSqlJs({ locateFile: f => f }); })().catch(e => { SQL = null; throw e; });
    const S = await SQL; estado.sql = 'listo';
    const db = new S.Database();
    try {
      const q = c => '"' + c.replace(/"/g, '""') + '"';
      const crear = (nombre, d) => { const num = d.num || [];
      db.run(`CREATE TABLE ${nombre} (${d.cols.map(c => q(c) + (num.includes(c) ? ' REAL' : ' TEXT')).join(', ')})`);
      const ins = db.prepare(`INSERT INTO ${nombre} VALUES (${d.cols.map(() => '?').join(',')})`);
      for (const r of d.rows) ins.run(r.map((v, i) => v === '' && (d.nulls || num.includes(d.cols[i])) ? null : num.includes(d.cols[i]) ? +v : v));
      ins.free(); };
      crear('datos', d); if (d.otra) crear(d.otra.nombre, d.otra);
      let res = db.exec(code), u = res[res.length - 1];
      if (!u && /select/i.test(code)) { const st = db.prepare(code.trim().split(/;\s*(?=\S)/).pop()); u = { columns: st.getColumnNames(), values: [] }; st.free(); }
      return { ok: true, out: '', view: u && { cols: u.columns, rows: u.values.slice(0, 60), n: u.values.length } };
    } catch (e) { return { ok: false, error: e.message }; }
    finally { db.close(); }
  }

  // ---------- Python ----------
  let W, listoPy, espera = {}, serie = 0;
  function encenderPy() {
    if (listoPy) return listoPy;
    estado.py = 'cargando';
    listoPy = new Promise((ok, no) => {
      W = new Worker('py/worker.js', { type: 'module' });
      const mal = t => { estado.py = 'apagado'; listoPy = null; no(Error(t)); };
      W.onerror = e => mal(e.message || 'No se pudo iniciar Python');
      W.onmessage = ({ data: m }) => {
        if (m.type === 'step') avisar('py', m.text);
        if (m.type === 'ready') { estado.py = 'listo'; ok(); }
        if (m.type === 'fail') mal(m.text);
        if (m.type === 'result') { espera[m.id]?.(m.res); delete espera[m.id]; }
      };
    });
    return listoPy;
  }
  async function py(code, d) {
    await encenderPy();
    return new Promise(ok => { const id = ++serie; espera[id] = ok; W.postMessage({ id, code, csv: aCSV(d.cols, d.rows), num: d.num || [], nulls: !!d.nulls, otra: d.otra ? [d.otra.nombre, aCSV(d.otra.cols, d.otra.rows), d.otra.num || []] : null }); });
  }

  // ---------- R ----------
  let R, listoR, cortarR;
  const PREPARA = `
.json <- function(x) { x <- enc2utf8(x); x <- gsub("\\\\", "\\\\\\\\", x, fixed = TRUE); x <- gsub('"', '\\\\"', x, fixed = TRUE); x <- gsub("\\n", "\\\\n", x, fixed = TRUE); x <- gsub("\\r", "", x, fixed = TRUE); x <- gsub("\\t", "\\\\t", x, fixed = TRUE); paste0('"', x, '"') }
.celda <- function(v) { if (is.list(v)) v <- vapply(v, function(z) paste(format(z), collapse = ", "), ""); if (is.numeric(v) && !inherits(v, "Date")) ifelse(is.finite(v), format(round(v, 6), digits = 15, trim = TRUE, scientific = FALSE), "null") else if (is.logical(v)) ifelse(is.na(v), "null", tolower(as.character(v))) else { s <- as.character(v); ifelse(is.na(s), "null", .json(s)) } }
.tabla <- function(x) { if (is.atomic(x) && !is.null(names(x))) x <- data.frame(columna = names(x), valor = unname(x)); if (is.table(x) || is.matrix(x)) x <- as.data.frame(x); if (!is.data.frame(x)) return("null"); n <- nrow(x); h <- utils::head(x, 60); cs <- lapply(h, .celda); filas <- if (n) do.call(paste, c(unname(cs), sep = ",")) else character(0); paste0('{"cols":[', paste(.json(names(x)), collapse = ","), '],"rows":[', paste0("[", filas, "]", recycle0 = TRUE, collapse = ","), '],"n":', n, '}') }
.lab <- function(code, csv, num, nulls, otra, csv2, num2) {
  df <- utils::read.csv(text = csv, colClasses = "character", na.strings = if (nulls) "" else character(0), check.names = FALSE, encoding = "UTF-8")
  for (k in num) df[[k]] <- as.numeric(df[[k]])
  env <- new.env(parent = globalenv()); assign("df", df, env); if (nzchar(otra)) { x <- utils::read.csv(text = csv2, colClasses = "character", na.strings = character(0), check.names = FALSE, encoding = "UTF-8"); for (k in num2) x[[k]] <- as.numeric(x[[k]]); assign(otra, x, env) }; vista <- "null"; err <- NULL
  out <- utils::capture.output(tryCatch({ ex <- parse(text = code, encoding = "UTF-8"); for (i in seq_along(ex)) { v <- withVisible(eval(ex[[i]], env)); if (v$visible) { t <- .tabla(v$value); if (t == "null") print(v$value) else vista <- t } } }, error = function(e) err <<- conditionMessage(e)))
  paste0('{"ok":', if (is.null(err)) "true" else "false", ',"error":', if (is.null(err)) "null" else .json(err), ',"out":', .json(paste(out, collapse = "\\n")), ',"view":', vista, ',"df":', if (is.null(err)) .tabla(get("df", env)) else "null", '}')
}
invisible(NULL)`;
  function encenderR() {
    if (listoR) return listoR;
    estado.r = 'cargando'; avisar('r', 'Descargando R');
    listoR = (async () => {
      const { WebR, ChannelType } = await import('./r/webr.js');
      R = new WebR({ baseUrl: new URL('r/', location.href).href, channelType: ChannelType.PostMessage, interactive: false, createLazyFilesystem: false });
      await R.init(); avisar('r', 'Preparando R');
      await R.evalRVoid(PREPARA); estado.r = 'listo';
    })().catch(e => { estado.r = 'apagado'; listoR = null; throw e; });
    return listoR;
  }
  async function r(code, d) {
    await encenderR();
    const env = await new R.REnvironment({ code, csv: aCSV(d.cols, d.rows), num: d.num?.length ? d.num : [''], nulls: !!d.nulls, otra: d.otra?.nombre || '', csv2: d.otra ? aCSV(d.otra.cols, d.otra.rows) : '', num2: d.otra?.num?.length ? d.otra.num : [''] });
    try { return JSON.parse(await Promise.race([R.evalRString('.lab(code, csv, setdiff(num, ""), nulls, otra, csv2, setdiff(num2, ""))', { env }), new Promise((_, no) => cortarR = no)])); }
    catch (e) { return { ok: false, error: e.message || String(e) }; }
  }

  return {
    estado, aCSV, alAvisar(f) { avisar = f; },
    correr: (l, code, d) => ({ sql, py, r })[l](code.replace(/[“”]/g, '"').replace(/[‘’]/g, "'"), d),
    parar(l) {
      const fin = { ok: false, error: 'Detuviste la ejecución.' };
      if (l === 'py' && W) { W.terminate(); W = listoPy = null; estado.py = 'apagado'; for (const k in espera) espera[k](fin); espera = {}; }
      if (l === 'r' && R) { cortarR?.(Error(fin.error)); try { R.close(); } catch {} R = listoR = null; estado.r = 'apagado'; }
    },
  };
})();
