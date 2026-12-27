// NumPy en segundo plano (Pyodide). El intérprete se comparte con el laboratorio de limpieza.
const BASE = new URL(new URL(import.meta.url).searchParams.get('base'), import.meta.url).href;
const di = (m, x) => postMessage({ m, ...x });
const pide = async (u, como) => { const r = await fetch(BASE + u); if (!r.ok) throw Error(u + ' ' + r.status); return r[como](); };
// La biblioteca estándar viene en un .json: aquí se arma en memoria el .zip que Python espera
function zip(files) {
  const T = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 8; k--;) n = n & 1 ? 0xEDB88320 ^ n >>> 1 : n >>> 1; return n; }), enc = new TextEncoder(), out = [], dir = []; let at = 0, tam = 0;
  for (const [name, text] of files) {
    const n = enc.encode(name), d = enc.encode(text); let c = -1; for (const x of d) c = T[(c ^ x) & 255] ^ c >>> 8; c = (c ^ -1) >>> 0;
    const cab = z => { const v = new DataView(new ArrayBuffer(z ? 46 : 30)), o = z ? 2 : 0; v.setUint32(0, z ? 0x02014b50 : 0x04034b50, true); if (z) v.setUint16(4, 20, true); v.setUint16(4 + o, 20, true); v.setUint16(6 + o, 0x800, true); v.setUint16(12 + o, 33, true); v.setUint32(14 + o, c, true); v.setUint32(18 + o, d.length, true); v.setUint32(22 + o, d.length, true); v.setUint16(26 + o, n.length, true); if (z) v.setUint32(42, at, true); return v; };
    dir.push(cab(1), n); tam += 46 + n.length; out.push(cab(0), n, d); at += 30 + n.length + d.length;
  }
  const fin = new DataView(new ArrayBuffer(22)); fin.setUint32(0, 0x06054b50, true); fin.setUint16(8, files.length, true); fin.setUint16(10, files.length, true); fin.setUint32(12, tam, true); fin.setUint32(16, at, true);
  return new Blob([...out, ...dir, fin]);
}
let correr;
async function arrancar() {
  di('avance', { t: 'Descargando Python, solo la primera vez…' });
  const { loadPyodide } = await import(BASE + 'pyodide.mjs');
  const np = n => n.startsWith('numpy/'), site = pide('site.json', 'json'), mods = pide('mods.json', 'json').then(l => Promise.all(l.filter(([n]) => np(n)).map(async ([n, f]) => [n, new Uint8Array(await pide('mod/' + f, 'arrayBuffer'))])));
  site.catch(() => {}); mods.catch(() => {});
  const py = await loadPyodide({ indexURL: BASE, stdLibURL: URL.createObjectURL(zip(await pide('stdlib.json', 'json'))) });
  di('avance', { t: 'Preparando NumPy…' });
  const raiz = py.runPython('import site; site.getsitepackages()[0]') + '/', hechas = new Set();
  for (const [n, d] of [...(await site).filter(([n]) => np(n)), ...await mods]) { const p = raiz + n, dir = p.slice(0, p.lastIndexOf('/')); if (!hechas.has(dir)) { py.FS.mkdirTree(dir); hechas.add(dir); } py.FS.writeFile(p, d); }
  py.runPython(`
import base64, io, json, sys, traceback
import numpy as np
_g = {}
def _datos(t):
    d = json.loads(t)
    _g.update({k: (np.frombuffer(base64.b64decode(v["b"]), "<i2") * v["e"]).reshape(v["f"]) if isinstance(v, dict) and "b" in v else v for k, v in d.items()})
def _correr(codigo, nombres):
    ns = {"__name__": "__main__", **{k: _g[k] for k in json.loads(nombres)}}; sal, antes = io.StringIO(), sys.stdout; sys.stdout = sys.stderr = sal; ok = True
    try: exec(compile(codigo, "tu_codigo", "exec"), ns)
    except BaseException as e:
        ok = False; l = [f.lineno for f in traceback.extract_tb(e.__traceback__) if f.filename == "tu_codigo"]; l = l[-1] if l else getattr(e, "lineno", None)
        print(f"{type(e).__name__}{f' en la línea {l}' if l else ''}: {e}")
    finally: sys.stdout, sys.stderr = antes, sys.__stderr__
    return json.dumps([ok, sal.getvalue()[:20000]])
`);
  correr = py.globals.get('_correr'); return py;
}
const listo = arrancar(); listo.then(() => di('listo'), e => di('fallo', { t: String(e.message || e) }));
onmessage = async e => { const py = await listo.catch(() => 0); if (!py) return; if (e.data.datos) py.globals.get('_datos')(e.data.datos); const [ok, t] = JSON.parse(correr(e.data.py, e.data.nombres)); di('fin', { id: e.data.id, ok, t }); };
