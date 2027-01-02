// Python (Pyodide) y R (webR) dentro del navegador. Se usan las copias que la web ya tiene para el laboratorio de EDA,
// así no se pide nada a otros servidores. Cada motor se descarga solo la primera vez que se pulsa «Ejecutar».
const MOT = new URL('../../laboratorio-eda/app/', document.baseURI).href;
// Pyodide pide su biblioteca estándar como un .zip: se arma aquí a partir de stdlib.json (texto).
function armarBiblioteca(d) {
  const T = Uint32Array.from({length: 256}, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n }), E = new TextEncoder();
  const crc = b => { let c = -1; for (let i = 0; i < b.length; i++) c = T[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0 };
  const P = [], C = []; let pos = 0, n = 0, tam = 0;
  const cab = (firma, campos) => { const b = new DataView(new ArrayBuffer(4 + campos.reduce((s, [w]) => s + w, 0))); b.setUint32(0, firma, true); let o = 4; for (const [w, v] of campos) { w == 4 ? b.setUint32(o, v, true) : b.setUint16(o, v, true); o += w } return new Uint8Array(b.buffer) };
  for (const [nom, txt] of Object.entries(d)) { const N = E.encode(nom), b = E.encode(txt), c = crc(b), com = [[2, 20], [2, 2048], [2, 0], [2, 0], [2, 33], [4, c], [4, b.length], [4, b.length], [2, N.length], [2, 0]];
    const L = cab(0x04034b50, com), D = cab(0x02014b50, [[2, 20], ...com, [2, 0], [2, 0], [2, 0], [4, 0], [4, pos]]); P.push(L, N, b); C.push(D, N); pos += L.length + N.length + b.length; tam += D.length + N.length; n++ }
  return new Blob([...P, ...C, cab(0x06054b50, [[2, 0], [2, 0], [2, n], [2, n], [4, tam], [4, pos], [2, 0]])]);
}
let motPy, motR, tope = Infinity;
const abrePy = () => motPy ||= (async () => { const u = MOT + 'py/', [d, m] = await Promise.all([fetch(u + 'stdlib.json').then(r => { if (!r.ok) throw Error(r.status); return r.json() }), import(u + 'pyodide.mjs')]), z = URL.createObjectURL(armarBiblioteca(d)), p = await m.loadPyodide({indexURL: u, stdLibURL: z}); URL.revokeObjectURL(z);
  // corta los bucles infinitos: pasado el tope, Python recibe una interrupción
  p.setInterruptBuffer({get 0() { if (Date.now() < tope) return 0; tope = Infinity; return 2 }, set 0(v) {}}); p.setStdin({error: true}); return p })().catch(e => { motPy = null; throw e });
const abreR = () => motR ||= (async () => { const {WebR} = await import(MOT + 'r/webr.js'), R = new WebR({baseUrl: MOT + 'r/', channelType: 3, interactive: false}); await R.init(); return R })().catch(e => { motR = null; throw e });
const SEG = 40, tarde = `Detenido: llevaba más de ${SEG} segundos. Baja el número de repeticiones.`;
// Los dos devuelven el texto que saldría en la consola.
async function correPy(cod) { const p = await abrePy(), L = []; p.setStdout({batched: x => L.length < 1000 && L.push(x)}); tope = Date.now() + SEG * 1000;
  try { const g = p.globals.get('dict')(); await p.runPythonAsync(cod, {globals: g}); g.destroy(); return L.join('\n') || 'Terminó sin imprimir nada. Usa print() para ver algo.' }
  catch (e) { const f = String(e.message).trim().split('\n').filter(x => !/^[\s~^]*$/.test(x)).slice(-2).join('\n'); return [...L.slice(-100), /KeyboardInterrupt/.test(f) ? tarde : 'Error: ' + f].join('\n') }
  finally { tope = Infinity } }
async function correR(cod) { const R = await abreR(), s = await new R.Shelter(); let reloj;
  const va = (async () => { const r = await s.captureR(cod, {env: await new s.REnvironment({}), withAutoprint: true, captureStreams: true, captureConditions: false, captureGraphics: false, throwJsException: false});
    return r.output.filter(x => x.type == 'stdout' || x.type == 'stderr').slice(0, 1000).map(x => x.data).join('\n') || 'Terminó sin imprimir nada. Escribe el nombre de un objeto para verlo.' })();
  const fin = new Promise(ok => reloj = setTimeout(() => { motR = null; try { R.close() } catch {} ok(tarde) }, SEG * 1000));
  try { return await Promise.race([va, fin]) } catch (e) { return 'Error: ' + (e.message || e) } finally { clearTimeout(reloj); if (motR) s.purge() } }
