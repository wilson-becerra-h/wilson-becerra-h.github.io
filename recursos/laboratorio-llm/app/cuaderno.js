// Celdas de código: editor sencillo con colores y Python en segundo plano
const cuaderno = (() => {
  let w, listo = false, roto = '', id = 0, activa = null;
  const avisar = t => activa?.estado(t);
  function abrir() {
    if (w) return; roto = ''; listo = false;
    const base = document.documentElement.dataset.py;
    try { w = new Worker(new URL('app/python.js?base=' + encodeURIComponent(base), document.baseURI), { type: 'module' }); } catch (e) { return caer(e.message); }
    w.onerror = e => caer(e.message || 'no se pudo cargar');
    w.onmessage = ({ data: d }) => {
      if (d.m === 'avance') avisar(d.t); else if (d.m === 'listo') { listo = true; avisar('Ejecutando…'); }
      else if (d.m === 'fallo') caer(d.t); else if (d.m === 'fin' && activa?.id === d.id) { const a = activa; activa = null; a.fin(d.ok, d.t); }
    };
  }
  function caer(t) { w?.terminate(); w = null; const a = activa; activa = null; a?.caer(t || ''); }
  function parar() { w?.terminate(); w = null; const a = activa; activa = null; a?.parada(); }
  const colorear = t => esc(t).replace(/(#[^\n]*)|(&quot;&quot;&quot;[\s\S]*?&quot;&quot;&quot;|[rf]?&quot;(?:(?!&quot;)[^\n\\]|\\.)*&quot;|[rf]?&#39;(?:(?!&#39;)[^\n\\]|\\.)*&#39;)|\b(import|from|as|def|return|for|in|if|elif|else|while|break|and|or|not|lambda|True|False|None|with)\b|\b(\d+(?:\.\d+)?)\b/g, (m, c, s, k, n) => c ? `<i class="cc">${c}</i>` : s ? `<i class="cs">${s}</i>` : k ? `<i class="ck">${k}</i>` : `<i class="cn">${n}</i>`);
  function poner(caja, clave) {
    const C = CELDAS[clave]; if (!C) return;
    const d = document.createElement('section'); d.className = 'fig'; d.setAttribute('aria-labelledby', 'cel-t');
    d.innerHTML = `<h2 id="cel-t">${C.t}</h2><p>${C.p}</p><div class="editor scroll"><div><pre aria-hidden="true"></pre><textarea id="cel-py" spellcheck="false" autocapitalize="off" autocorrect="off" wrap="off" aria-label="Código Python editable"></textarea></div></div><div class="botones"><button type="button" class="btn pri" data-b="run">Ejecutar</button><button type="button" class="btn" data-b="rest" hidden>Volver al original</button><button type="button" class="btn" data-b="copia">Copiar</button><span class="estado" role="status"></span></div><h3 class="tsal">Salida</h3><pre class="salida" tabindex="0" aria-label="Salida del programa"></pre><p class="nota">Python con NumPy dentro de tu navegador. La primera ejecución descarga unos megas y puede tardar. Ctrl + Intro también ejecuta.</p>`;
    caja.append(d);
    const ta = d.querySelector('textarea'), pre = d.querySelector('.editor pre'), sal = d.querySelector('.salida'), est = d.querySelector('.estado'), [run, rest, copia] = d.querySelectorAll('button');
    const pinta = () => { pre.innerHTML = colorear(ta.value) + '\n'; rest.hidden = ta.value === C.py; };
    ta.value = C.py; ta.oninput = pinta; sal.textContent = SALIDAS[clave]; pinta();
    const suelta = () => { run.textContent = 'Ejecutar'; };
    function lanzar() {
      if (activa) { const mia = activa.clave === clave && activa.d === d; parar(); if (mia) return; }
      run.textContent = 'Parar'; const yo = ++id; const t0 = performance.now();
      activa = { id: yo, clave, d, estado: t => est.textContent = t, fin: (ok, t) => { suelta(); sal.textContent = t || '(el programa no ha escrito nada)'; sal.classList.toggle('mal', !ok); est.textContent = ok ? `Ejecutado en ${num((performance.now() - t0) / 1000, 1)} s` : 'Hay un error en el código'; }, caer: t => { suelta(); est.textContent = 'Python no se ha podido cargar aquí. Abajo sigue la última salida.'; console.warn('Python:', t); }, parada: () => { suelta(); est.textContent = 'Parado'; } };
      est.textContent = listo ? 'Ejecutando…' : 'Cargando Python…'; abrir(); w?.postMessage({ id: yo, py: ta.value, pesos: C.pesos ? JSON.stringify({ voc: MINIGPT.voc, W: MINIGPT.W }) : '' });
    }
    run.onclick = lanzar; ta.onkeydown = e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); lanzar(); } };
    rest.onclick = () => { ta.value = C.py; pinta(); ta.focus(); };
    copia.onclick = async () => { try { await navigator.clipboard.writeText(ta.value); copia.textContent = 'Copiado'; } catch { ta.focus(); ta.select(); copia.textContent = 'Selecciona y copia'; } setTimeout(() => copia.textContent = 'Copiar', 1800); };
    vivos.push(() => { if (activa?.d === d) parar(); });
  }
  return { poner };
})();
