// Python real (Pyodide + pandas) en un worker, para no bloquear la página.
import { loadPyodide } from './pyodide.mjs';
const canal = new BroadcastChannel('lab-bytes'), pedir = self.fetch.bind(self);
self.fetch = async (...a) => { // cuenta los bytes que llegan, para mostrar el avance
  const r = await pedir(...a); if (!r.body || !r.ok) return r;
  const paso = new TransformStream({ transform(c, x) { canal.postMessage({ m: 'py', n: c.byteLength }); x.enqueue(c); } });
  return new Response(r.body.pipeThrough(paso), { headers: r.headers });
};
let py;
const say = (type, data) => postMessage({ type, ...data });
// Python busca su biblioteca estándar en un .zip: se arma aquí, en memoria y sin comprimir, con los .py de stdlib.json
function zip(files) {
  const T = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 8; k--;) n = n & 1 ? 0xEDB88320 ^ n >>> 1 : n >>> 1; return n; });
  const enc = new TextEncoder(), out = [], dir = []; let at = 0, dirSize = 0;
  for (const [name, text] of files) {
    const n = enc.encode(name), d = enc.encode(text); let c = -1; for (const x of d) c = T[(c ^ x) & 255] ^ c >>> 8; c = (c ^ -1) >>> 0;
    const head = (central) => { const v = new DataView(new ArrayBuffer(central ? 46 : 30)), o = central ? 2 : 0;
      v.setUint32(0, central ? 0x02014b50 : 0x04034b50, true); if (central) v.setUint16(4, 20, true); v.setUint16(4 + o, 20, true); v.setUint16(6 + o, 0x800, true);
      v.setUint16(12 + o, 33, true); v.setUint32(14 + o, c, true); v.setUint32(18 + o, d.length, true); v.setUint32(22 + o, d.length, true); v.setUint16(26 + o, n.length, true);
      if (central) v.setUint32(42, at, true); return v; };
    dir.push(head(true), n); dirSize += 46 + n.length; out.push(head(false), n, d); at += 30 + n.length + d.length;
  }
  const end = new DataView(new ArrayBuffer(22)); end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, dirSize, true); end.setUint32(16, at, true);
  return new Blob([...out, ...dir, end]);
}
async function boot() {
  const indexURL = new URL('./', import.meta.url).href;
  const json = u => fetch(indexURL + u).then(r => { if (!r.ok) throw Error(u + ' ' + r.status); return r.json(); });
  const site = json('site.json'), mods = json('mods.json').then(list => { return Promise.all(list.map(async ([path, file]) => {
    const r = await fetch(indexURL + 'mod/' + file); if (!r.ok) throw Error(file + ' ' + r.status);
    const bytes = new Uint8Array(await r.arrayBuffer()); return [path, bytes]; })); });
  site.catch(() => {}); mods.catch(() => {});
  const stdLibURL = URL.createObjectURL(zip(await json('stdlib.json')));
  py = await loadPyodide({ indexURL, stdLibURL });
  const root = py.runPython('import site; site.getsitepackages()[0]'), made = new Set();
  const put = (path, data) => { const full = root + '/' + path, dir = full.slice(0, full.lastIndexOf('/')); if (!made.has(dir)) { py.FS.mkdirTree(dir); made.add(dir); } py.FS.writeFile(full, data); };
  for (const [p, t] of await site) put(p, t);
  for (const [p, b] of await mods) put(p, b);
  say('step', { text: 'Preparando pandas' });
  py.runPython(`
import ast, io, json, sys, traceback, warnings
import numpy as np, pandas as pd
warnings.filterwarnings("ignore")
pd.set_option("display.width", 200, "display.max_columns", 30)
def _cell(v):
    try:
        if v is None or pd.isna(v): return None
    except (TypeError, ValueError): pass
    if isinstance(v, (bool, np.bool_)): return bool(v)
    if isinstance(v, (int, np.integer)): return int(v)
    if isinstance(v, (float, np.floating)): return round(float(v), 6)
    if isinstance(v, pd.Timestamp): return v.strftime("%Y-%m-%d")
    return str(v)
def _table(x):
    if isinstance(x, pd.Series): x = x.to_frame(x.name if x.name is not None else "valor").reset_index() if x.index.name or x.index.dtype.kind not in "iu" else x.to_frame(x.name if x.name is not None else "valor")
    if isinstance(x, pd.DataFrame):
        return {"cols": [str(c) for c in x.columns], "rows": [[_cell(v) for v in r] for r in x.head(60).itertuples(index=False, name=None)], "types": [str(t) for t in x.dtypes], "n": len(x)}
    return None
def _run(code, csv, num, nulls, otra):
    ns = {"pd": pd, "np": np, "__name__": "__main__"}
    ns["df"] = pd.read_csv(io.StringIO(csv), dtype=str, keep_default_na=False)
    if nulls: ns["df"] = ns["df"].mask(ns["df"] == "")
    for c in num: ns["df"][c] = pd.to_numeric(ns["df"][c])
    if otra:
        ns[otra[0]] = pd.read_csv(io.StringIO(otra[1]), dtype=str, keep_default_na=False)
        for c in otra[2]: ns[otra[0]][c] = pd.to_numeric(ns[otra[0]][c])
    out, old = io.StringIO(), sys.stdout
    sys.stdout = out
    res = {"ok": False}
    try:
        tree = ast.parse(code)
        last = None
        if tree.body and isinstance(tree.body[-1], ast.Expr):
            last = ast.Expression(tree.body.pop().value)
        exec(compile(tree, "tu_codigo", "exec"), ns)
        val = eval(compile(last, "tu_codigo", "eval"), ns) if last else None
        if isinstance(val, pd.DataFrame) or isinstance(val, pd.Series): res["view"] = _table(val)
        elif val is not None: print(val)
        res["ok"] = True
        d = ns.get("df")
        res["df"] = _table(d)
    except BaseException as e:
        line = next((f.lineno for f in reversed(traceback.extract_tb(e.__traceback__)) if f.filename == "tu_codigo"), getattr(e, "lineno", None))
        res["error"] = type(e).__name__ + ": " + str(e)[:400]
        res["line"] = line
    finally:
        sys.stdout = old
    res["out"] = out.getvalue()[-4000:]
    return json.dumps(res, ensure_ascii=False, allow_nan=False)
`);
  say('ready');
}
const started = boot().catch(e => say('fail', { text: String(e) }));
onmessage = async ({ data: { id, code, csv, num, nulls, otra } }) => {
  await started;
  if (!py) return;
  let res;
  try { res = JSON.parse(py.globals.get('_run')(code, csv, num, nulls, otra)); }
  catch (e) { res = { ok: false, error: String(e).slice(-400) }; }
  say('result', { id, res });
};
