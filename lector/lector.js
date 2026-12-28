/* Lector de PDF de Mi espacio.
 *
 *   import { abrir, precargar } from './lector.js';
 *   abrir({ en, datos, nombre, sub, guardado, alGuardar, alCerrar });
 *
 * en: elemento donde se pinta · datos: Uint8Array del PDF (el lector se lo queda) o función async que lo da;
 *   recibe pon(texto) para contar cómo va y puede fallar con { aviso: 'texto para la pantalla' }.
 * guardado: false enseña el botón «Guardar», que llama a alGuardar(pon); si devuelve true, el botón desaparece.
 *
 * Para que vaya ligero:
 *  - pdf.js lee y dibuja en segundo plano (dos workers); aquí solo se mueven las hojas.
 *  - Solo existen las hojas que se ven y las de al lado. El resto son números en una lista.
 *  - Una hoja nunca pasa de TOPE píxeles. Con mucho zoom se dibuja aparte solo el trozo que se ve.
 */
const BASE = new URL('./pdfjs/', import.meta.url).href;
const ICO = {
  atras: '<path d="m15 18-6-6 6-6"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>', sube: '<path d="m18 15-6-6-6 6"/>', baja: '<path d="m6 9 6 6 6-6"/>',
  lupa: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/>', luna: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z"/>',
  pags: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/>',
  mas: '<path d="M12 5v14M5 12h14"/>', menos: '<path d="M5 12h14"/>', guardar: '<path d="M12 4v11m0 0 4.5-4.5M12 15l-4.5-4.5M5 19.5h14"/>'
};
const ico = n => `<svg class="li" viewBox="0 0 24 24" aria-hidden="true">${ICO[n]}</svg>`;
const tactil = matchMedia('(pointer:coarse)').matches;
const TOPE = tactil ? 4.5e6 : 9e6;      // píxeles por hoja
const HUECO = 12, ARRIBA = 74, ZMAX = 6;
const MINI_ANCHO = 200, MINIS = 160;    // miniaturas que se recuerdan
const lim = (v, a, b) => Math.min(b, Math.max(a, v));
const plano = s => { let o = ''; for (const c of s) { const p = c.normalize('NFD')[0].toLowerCase(); o += p.length === c.length ? p : c; } return o; };
const leeLS = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const ponLS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

let lib = null;
export function precargar(){
  return lib ||= import(BASE + 'pdf.min.js').then(m => {
    m.GlobalWorkerOptions.workerSrc = BASE + 'pdf.worker.min.js';
    m.GlobalWorkerOptions.rendererSrc = BASE + 'pdf.renderer.min.js';
    return m;
  }).catch(e => { lib = null; throw e; });
}

export function abrir({ en, datos, nombre = 'Documento', sub = '', guardado = true, alGuardar, alCerrar }){
  const el = document.createElement('section');
  el.className = 'lec'; el.tabIndex = -1; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Lector de PDF');
  el.innerHTML = `
    <div class="lec-scr" tabindex="0" aria-label="Páginas del documento"><div class="lec-doc"></div></div>
    <div class="lec-msg" role="status"><div>Abriendo…</div></div>
    <div class="lec-top"><button type="button" class="lec-rb" data-a="cerrar" aria-label="Volver">${ico('atras')}</button><div class="lec-tt"><b></b><span></span></div><div class="lec-sp"></div><button type="button" class="lec-save" data-a="guardar">${ico('guardar')}Guardar</button></div>
    <div class="lec-find" role="search"><form>${ico('lupa')}<input type="text" inputmode="search" enterkeyhint="search" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Buscar en el PDF" aria-label="Buscar en el PDF"><span class="lec-c" aria-live="polite"></span><button type="button" data-a="ant" aria-label="Resultado anterior">${ico('sube')}</button><button type="button" data-a="sig" aria-label="Resultado siguiente">${ico('baja')}</button></form><button type="button" class="lec-rb" data-a="nobusca" aria-label="Cerrar la búsqueda">${ico('x')}</button></div>
    <div class="lec-bot" hidden><button type="button" class="lec-n" data-a="pags" aria-label="Ver todas las páginas">${ico('pags')}<b style="font-weight:500"></b><span></span></button><button type="button" class="lec-soloanch" data-a="menos" aria-label="Alejar">${ico('menos')}</button><button type="button" class="lec-soloanch lec-z" data-a="ajustar" aria-label="Volver al tamaño normal">100%</button><button type="button" class="lec-soloanch" data-a="mas" aria-label="Acercar">${ico('mas')}</button><button type="button" data-a="busca" aria-label="Buscar">${ico('lupa')}</button><button type="button" data-a="noche" aria-label="Papel oscuro" aria-pressed="false">${ico('luna')}</button></div>
    <div class="lec-velo" data-a="nopags"></div>
    <div class="lec-sheet" role="dialog" aria-label="Páginas"><div class="lec-sh"><b></b><input type="range" min="1" step="1" aria-label="Ir a la página"><button type="button" class="lec-rb" data-a="nopags" aria-label="Cerrar">${ico('x')}</button></div><div class="lec-gr"><div class="lec-gi"></div></div></div>`;
  const $ = s => el.querySelector(s);
  const scr = $('.lec-scr'), doc = $('.lec-doc'), msg = $('.lec-msg'), gr = $('.lec-gr'), gi = $('.lec-gi'), barra = $('.lec-sh input'), inp = $('.lec-find input');
  $('.lec-tt b').textContent = nombre; $('.lec-tt span').textContent = sub; $('.lec-tt span').hidden = !sub;
  $('.lec-save').hidden = guardado;
  const antes = document.activeElement;
  en.append(el);
  el.getBoundingClientRect(); el.classList.add('on');

  let pdfjs, tarea, pdf, vivo = true, huella = '';
  let N = 0, dims = [], tops = [], altoBase = 0, W = 0, H = 0, fit = 0, z = 1, izq = 0;
  const vista = new Map();        // hojas montadas: índice → { div, lienzo, … }
  const minis = new Map();        // índice → canvas pequeño (las usadas hace menos, primero)
  let actual = 0, gesto = null, vel = 0, ultY = 0, ultT = 0;
  const reloj = {};
  const luego = (k, f, ms) => { clearTimeout(reloj[k]); reloj[k] = setTimeout(() => { if (vivo) f(); }, ms); };

  /* ---------- medidas ---------- */
  function medir(){
    W = scr.clientWidth; H = scr.clientHeight;
    fit = Math.max(120, Math.min(W - (W < 700 ? 16 : 64), 940));
    let y = ARRIBA; tops.length = N;
    for (let i = 0; i < N; i++) { tops[i] = y; y += alto(i) + HUECO; }
    altoBase = y - HUECO + H - $('.lec-bot').offsetTop + 14;
  }
  const alto = i => fit * dims[i].h / dims[i].w;
  const enY = y => { let a = 0, b = N - 1; while (a < b) { const m = (a + b + 1) >> 1; if (tops[m] <= y) a = m; else b = m - 1; } return a; };
  function colocar(){
    izq = Math.max(0, (W - W * z) / 2);
    doc.style.width = W * z + 'px'; doc.style.height = altoBase * z + 'px'; doc.style.marginLeft = izq + 'px';
    for (const [i, v] of vista) ponHoja(i, v);
  }
  function ponHoja(i, v){
    const s = v.div.style, w = fit * z;
    s.left = (W - fit) / 2 * z + 'px'; s.top = tops[i] * z + 'px'; s.width = w + 'px'; s.height = alto(i) * z + 'px';
    s.setProperty('--total-scale-factor', w / dims[i].w);
  }
  // Punto de lectura: hoja y altura dentro de ella, para no perder el sitio al cambiar medidas.
  function ancla(){ const y = (scr.scrollTop + 90) / z, i = enY(y); return { i, f: (y - tops[i]) / alto(i) }; }
  function aAncla(a){ scr.scrollTop = (tops[a.i] + a.f * alto(a.i)) * z - 90; }
  function ir(i, f = 0, suave = false){
    i = lim(i, 0, N - 1);
    const top = (tops[i] + f * alto(i)) * z - (f ? H * .35 : el.classList.contains('solo') ? 14 : 70);
    scr.scrollTo({ top, behavior: suave && Math.abs(top - scr.scrollTop) < H * 2 && !matchMedia('(prefers-reduced-motion:reduce)').matches ? 'smooth' : 'instant' });
  }

  /* ---------- montar y dibujar hojas ---------- */
  function mirar(){
    if (!N) return;
    const a = scr.scrollTop / z, b = (scr.scrollTop + H) / z, extra = H / z * (tactil ? .9 : 1.1);
    const v0 = enY(a), v1 = enY(b), d0 = enY(a - extra), d1 = enY(b + extra);
    for (const [i, v] of vista) if (i < d0 - 1 || i > d1 + 1) soltar(i, v);
    for (let i = d0; i <= d1; i++) if (!vista.has(i)) montar(i);
    for (const [i, v] of vista) v.ve = i >= v0 && i <= v1;
    const m = enY(a + H / z * .45);
    if (m !== actual) { actual = m; pagina(); }
    turno();
  }
  function montar(i){
    const div = document.createElement('div'), v = { div, lienzo: null, esc: 0, tarea: null, capas: false };
    div.className = 'lec-pg'; div.setAttribute('role', 'img'); div.setAttribute('aria-label', 'Página ' + (i + 1));
    const m = minis.get(i);
    if (m) { const c = document.createElement('canvas'); c.width = m.width; c.height = m.height; c.getContext('2d').drawImage(m, 0, 0); div.append(c); v.lienzo = c; }
    else { const n = document.createElement('span'); n.className = 'lec-num'; n.textContent = i + 1; div.append(n); }
    vista.set(i, v); ponHoja(i, v); doc.append(div);
  }
  const vaciar = c => { if (c) { c.width = c.height = 0; c.remove(); } };
  function soltar(i, v){
    v.fuera = true; v.tarea?.cancel(); v.tDet?.cancel(); v.tl?.cancel();
    vaciar(v.lienzo); vaciarDet(v); v.div.remove(); vista.delete(i);
    if (v.pag) { try { v.pag.cleanup(); } catch {} }
  }
  const vaciarDet = v => { vaciar(v.det); v.det = null; v.detR = null; };
  const dpr = () => Math.min(devicePixelRatio || 1, 3);
  // Nitidez que le toca a una hoja. Las que aún no se ven, con zoom, se quedan en un tercio.
  const quiere = (i, ve = true) => { const a = fit * z * alto(i) * z; return Math.min(dpr(), Math.sqrt((ve ? TOPE : TOPE / 3) / a)) * z; };
  const vale = (i, v) => { if (!v.esc) return false; const q = v.esc / quiere(i, v.ve); return v.ve ? Math.abs(q - 1) < .02 : q > .98; };
  let ocupado = 0;
  // Una hoja cada vez, primero la que se está viendo. Si se desliza muy deprisa, espera a que frene.
  function turno(){
    if (!vivo || gesto || ocupado) return;
    if (Math.abs(vel) > 4.5) { luego('freno', () => { vel = 0; turno(); }, 90); return; }
    const cen = (scr.scrollTop + H * .45) / z;
    let mejor = -1, d = Infinity;
    for (const [i, v] of vista) {
      if (v.error || vale(i, v)) continue;
      const x = Math.abs(tops[i] + alto(i) / 2 - cen) + (v.ve ? 0 : 1e5);
      if (x < d) { d = x; mejor = i; }
    }
    if (mejor >= 0) dibujar(mejor); else luego('quieto', reposo, 120);
  }
  async function dibujar(i){
    const v = vista.get(i), q = quiere(i, v.ve), d = dims[i]; ocupado++;
    let c = null;
    try {
      v.pag ||= await pdf.getPage(i + 1);
      if (v.fuera || !vivo) return;
      const vp = v.pag.getViewport({ scale: fit * q / d.w });
      c = document.createElement('canvas'); c.width = Math.max(1, Math.round(vp.width)); c.height = Math.max(1, Math.round(vp.height));
      v.tarea = v.pag.render({ canvas: c, viewport: vp });
      await v.tarea.promise;
      if (v.fuera || !vivo) return;
      const viejo = v.lienzo; v.lienzo = c; v.esc = q; v.d = d; c = null;
      v.div.querySelector('.lec-num')?.remove(); v.div.prepend(v.lienzo); vaciar(viejo);
      if (!minis.has(i)) recordar(i, v.lienzo);
      if (!medidas.primera) { medidas.primera = performance.now() - medidas.t0; msg.hidden = true; }
    } catch (e) {
      if (vivo && !v.fuera && e?.name !== 'RenderingCancelledException') { v.error = true; console.warn('Página ' + (i + 1), e); }
    } finally {
      vaciar(c); v.tarea = null; ocupado--;
      if (vivo) turno();
    }
  }
  function recordar(i, de){
    const m = document.createElement('canvas'); m.width = MINI_ANCHO; m.height = Math.max(1, Math.round(MINI_ANCHO * dims[i].h / dims[i].w));
    const x = m.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(de, 0, 0, m.width, m.height);
    guardaMini(i, m);
  }
  function guardaMini(i, m){
    minis.delete(i); minis.set(i, m);
    if (minis.size > MINIS) { const [k, c] = minis.entries().next().value; c.width = c.height = 0; minis.delete(k); }
  }
  /* Cuando se queda quieto: texto seleccionable, enlaces y, con mucho zoom, el trozo nítido. */
  async function reposo(){
    if (gesto || !vivo) return;
    for (const [i, v] of [...vista]) {
      if (!v.ve || v.fuera || !v.esc) continue;
      if (!v.capas) { v.capas = true; await capas(i, v).catch(e => { if (vivo && !v.fuera) console.warn('Texto de la página ' + (i + 1), e); }); }
      if (!vivo || gesto) return;
      detalle(i, v);
    }
  }
  async function capas(i, v){
    const vp = v.pag.getViewport({ scale: 1 }), [tc, an] = await Promise.all([v.pag.getTextContent(), v.pag.getAnnotations()]);
    if (v.fuera || !vivo) return;
    const t = document.createElement('div'); t.className = 'textLayer';
    v.tl = new pdfjs.TextLayer({ textContentSource: tc, container: t, viewport: vp });
    await v.tl.render();
    if (v.fuera || !vivo) return;
    v.div.append(t); v.div.setAttribute('role', 'group');
    for (const a of an) {
      if (a.subtype !== 'Link' || !(a.url || a.dest)) continue;
      const r = [...vp.convertToViewportPoint(a.rect[0], a.rect[1]), ...vp.convertToViewportPoint(a.rect[2], a.rect[3])], x = Math.min(r[0], r[2]), y = Math.min(r[1], r[3]);
      const k = document.createElement('a'); k.className = 'lec-lk';
      k.style.cssText = `left:${x / vp.width * 100}%;top:${y / vp.height * 100}%;width:${Math.abs(r[2] - r[0]) / vp.width * 100}%;height:${Math.abs(r[3] - r[1]) / vp.height * 100}%`;
      if (a.url) { if (!/^(https?|mailto):/i.test(a.url)) continue; k.href = a.url; k.target = '_blank'; k.rel = 'noopener noreferrer'; k.setAttribute('aria-label', a.url); }
      else { k.href = '#'; k.setAttribute('aria-label', 'Ir a esa parte del documento'); k.addEventListener('click', e => { e.preventDefault(); aDestino(a.dest); }); }
      v.div.append(k);
    }
    marcar(i, v);
  }
  async function aDestino(d){
    try {
      if (typeof d === 'string') d = await pdf.getDestination(d);
      if (!d) return;
      const i = typeof d[0] === 'number' ? d[0] : await pdf.getPageIndex(d[0]);
      if (vivo) ir(i);
    } catch {}
  }
  async function detalle(i, v){
    const r = dpr() * z;
    if (quiere(i) > r * .97) { vaciarDet(v); return; }
    // trozo visible de la hoja, en píxeles de pantalla, con un margen
    const hx = (W - fit) / 2 * z + izq - scr.scrollLeft, hy = tops[i] * z - scr.scrollTop, w = fit * z, h = alto(i) * z, mg = 60;
    const x0 = lim(-hx - mg, 0, w), y0 = lim(-hy - mg, 0, h), x1 = lim(W - hx + mg, 0, w), y1 = lim(H - hy + mg, 0, h);
    if (x1 - x0 < 2 || y1 - y0 < 2) return;
    const d = v.detR;
    if (d && d.z === z && d.x0 <= Math.max(0, -hx) + 1 && d.y0 <= Math.max(0, -hy) + 1 && d.x1 >= Math.min(w, W - hx) - 1 && d.y1 >= Math.min(h, H - hy) - 1) return;
    v.tDet?.cancel();
    const p = Math.min(dpr(), Math.sqrt(TOPE / ((x1 - x0) * (y1 - y0)))), c = document.createElement('canvas');
    c.width = Math.round((x1 - x0) * p); c.height = Math.round((y1 - y0) * p);
    const zz = z, t = v.pag.render({ canvas: c, viewport: v.pag.getViewport({ scale: w * p / dims[i].w }), transform: [1, 0, 0, 1, -x0 * p, -y0 * p] });
    v.tDet = t;
    try {
      await t.promise;
      if (v.fuera || !vivo || zz !== z) { vaciar(c); return; }
      vaciar(v.det); v.det = c; v.detR = { z, x0, y0, x1, y1 };
      c.style.cssText = `left:${x0 / w * 100}%;top:${y0 / h * 100}%;width:${(x1 - x0) / w * 100}%;height:${(y1 - y0) / h * 100}%`;
      v.lienzo.after(c);
    } catch { vaciar(c); } finally { if (v.tDet === t) v.tDet = null; }
  }

  /* ---------- barra de páginas ---------- */
  function pagina(){
    $('.lec-n b').textContent = actual + 1; $('.lec-n span').textContent = 'de ' + N;
    if (el.classList.contains('pags')) { if (document.activeElement !== barra) barra.value = actual + 1; $('.lec-sh b').textContent = `Página ${actual + 1}`; marcaMini(); }
    luego('pos', () => {
      if (!huella) return;
      const l = leeLS('lector.pos', []).filter(x => x[0] !== huella), a = ancla(); l.push([huella, a.i, +a.f.toFixed(3)]);
      ponLS('lector.pos', l.slice(-60));
    }, 400);
  }
  /* ---------- hoja con las miniaturas (también solo existen las que se ven) ---------- */
  const thv = new Map(); let G = null, tMini = null;
  function medirMini(){
    const w = gr.clientWidth - 36, col = Math.max(3, Math.floor(w / 130)), hue = 14, cw = (w - hue * (col - 1)) / col;
    const r = Math.max(...dims.slice(0, 400).map(d => d.h / d.w)), ch = cw * Math.min(r, 1.6) + 34;
    G = { col, cw, ch, hue }; gi.style.height = Math.ceil(N / col) * ch + 20 + 'px';
  }
  function mirarMini(){
    if (!G || !el.classList.contains('pags')) return;
    const f0 = Math.max(0, Math.floor(gr.scrollTop / G.ch) - 1), f1 = Math.floor((gr.scrollTop + gr.clientHeight) / G.ch) + 1;
    const a = f0 * G.col, b = Math.min(N - 1, (f1 + 1) * G.col - 1);
    for (const [i, t] of thv) if (i < a || i > b) { const c = t.querySelector('canvas'); vaciar(c); t.remove(); thv.delete(i); }
    for (let i = a; i <= b; i++) if (!thv.has(i)) {
      const t = document.createElement('button'); t.type = 'button'; t.className = 'lec-th'; t.dataset.i = i; t.setAttribute('aria-label', 'Página ' + (i + 1));
      t.style.cssText = `width:${G.cw}px;left:${18 + (i % G.col) * (G.cw + G.hue)}px;top:${6 + Math.floor(i / G.col) * G.ch}px`;
      const p = document.createElement('i'); p.style.height = Math.min(G.cw * dims[i].h / dims[i].w, G.ch - 34) + 'px';
      t.append(p, String(i + 1)); gi.append(t); thv.set(i, t); if (minis.has(i)) copiaMini(i, t);
    }
    marcaMini(); pintaMini();
  }
  function copiaMini(i, t){ const m = minis.get(i), c = document.createElement('canvas'); c.width = m.width; c.height = m.height; c.getContext('2d').drawImage(m, 0, 0); t.firstChild.append(c); }
  const marcaMini = () => { for (const [i, t] of thv) t.classList.toggle('on', i === actual); };
  async function pintaMini(){
    if (tMini || !vivo) return;
    const i = [...thv.keys()].sort((a, b) => a - b).find(k => !thv.get(k).querySelector('canvas') && !thv.get(k).mal);
    if (i === undefined || !el.classList.contains('pags')) return;
    const c = document.createElement('canvas');
    try {
      tMini = true; const p = await pdf.getPage(i + 1);
      if (!vivo) return;
      const vp = p.getViewport({ scale: MINI_ANCHO / dims[i].w }); c.width = MINI_ANCHO; c.height = Math.max(1, Math.round(vp.height));
      await p.render({ canvas: c, viewport: vp }).promise;
      if (!vista.has(i)) try { p.cleanup(); } catch {}
      if (!vivo) return;
      guardaMini(i, c); const t = thv.get(i); if (t && !t.querySelector('canvas')) copiaMini(i, t);
    } catch { const t = thv.get(i); if (t) t.mal = true; } finally { tMini = null; if (vivo) setTimeout(pintaMini); }
  }
  function pags(si){
    el.classList.toggle('pags', si);
    if (si) { medirMini(); barra.max = N; barra.value = actual + 1; $('.lec-sh b').textContent = `Página ${actual + 1}`; gr.scrollTop = Math.max(0, Math.floor(actual / G.col) * G.ch - 60); mirarMini(); $('.lec-sheet .lec-rb').focus({ preventScroll: true }); }
    else { for (const [i, t] of thv) { vaciar(t.querySelector('canvas')); t.remove(); thv.delete(i); } $('.lec-n').focus({ preventScroll: true }); }
  }
  gr.addEventListener('scroll', () => requestAnimationFrame(mirarMini), { passive: true });
  gi.addEventListener('click', e => { const t = e.target.closest('.lec-th'); if (t) { ir(+t.dataset.i); pags(false); } });
  barra.addEventListener('input', () => { ir(barra.value - 1); $('.lec-sh b').textContent = `Página ${barra.value}`; });
  barra.addEventListener('change', () => { gr.scrollTop = Math.max(0, Math.floor((barra.value - 1) / G.col) * G.ch - 60); });

  /* ---------- zoom ---------- */
  const zmin = () => W < 700 ? 1 : .5;
  function zoom(nz, fx = W / 2, fy = H / 2){
    nz = lim(nz, zmin(), ZMAX); if (Math.abs(nz - 1) < .03) nz = 1;
    if (nz === z) return;
    const px = (scr.scrollLeft + fx - izq) / z, py = (scr.scrollTop + fy) / z;
    z = nz; colocar(); scr.scrollLeft = px * z + izq - fx; scr.scrollTop = py * z - fy;
    $('.lec-z').textContent = Math.round(z * 100) + '%'; vel = 0; mirar();
  }
  const dedos = e => { const [a, b] = e.touches, r = scr.getBoundingClientRect(); return { x: (a.clientX + b.clientX) / 2 - r.left, y: (a.clientY + b.clientY) / 2 - r.top, d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) }; };
  scr.addEventListener('touchstart', e => {
    if (e.touches.length !== 2 || !N) return;
    const p = dedos(e); gesto = { ...p, k: 1, px: scr.scrollLeft + p.x - izq, py: scr.scrollTop + p.y, fx: p.x, fy: p.y };
    clearTimeout(reloj.toque); toque = null; if (e.cancelable) e.preventDefault();
  }, { passive: false });
  scr.addEventListener('touchmove', e => {
    if (!gesto || e.touches.length < 2) return;
    if (e.cancelable) e.preventDefault();
    const p = dedos(e); gesto.k = lim(z * p.d / gesto.d, zmin() * .8, ZMAX * 1.15) / z; gesto.fx = p.x; gesto.fy = p.y;
    gesto.raf ||= requestAnimationFrame(() => { if (!gesto) return; gesto.raf = 0; doc.style.transform = `translate(${gesto.fx + scr.scrollLeft - izq - gesto.k * gesto.px}px,${gesto.fy + scr.scrollTop - gesto.k * gesto.py}px) scale(${gesto.k})`; });
  }, { passive: false });
  const finGesto = e => {
    if (!gesto || e.touches.length > 1) return;
    const g = gesto; gesto = null; cancelAnimationFrame(g.raf); doc.style.transform = '';
    const px = g.px / z, py = g.py / z; let nz = lim(z * g.k, zmin(), ZMAX); if (Math.abs(nz - 1) < .06) nz = 1;
    z = nz; colocar(); scr.scrollLeft = px * z + izq - g.fx; scr.scrollTop = py * z - g.fy;
    $('.lec-z').textContent = Math.round(z * 100) + '%'; finToque = performance.now(); vel = 0; mirar();
  };
  scr.addEventListener('touchend', finGesto); scr.addEventListener('touchcancel', finGesto);
  el.addEventListener('gesturestart', e => e.preventDefault());
  el.addEventListener('wheel', e => {
    if (!(e.ctrlKey || e.metaKey) || !N) return;
    e.preventDefault(); const r = scr.getBoundingClientRect();
    zoom(z * Math.exp(-lim(e.deltaY, -60, 60) * (e.deltaMode ? .05 : .006)), e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });

  /* ---------- toques: uno esconde las barras, dos acercan ---------- */
  let toque = null, finToque = 0, baja = null;
  scr.addEventListener('pointerdown', e => { baja = e.isPrimary && e.pointerType !== 'mouse' ? { x: e.clientX, y: e.clientY, t: performance.now(), s: scr.scrollTop } : null; });
  scr.addEventListener('pointercancel', () => { baja = null; });
  scr.addEventListener('pointerup', e => {
    const b = baja, t = performance.now(); baja = null;
    if (!b || t - b.t > 260 || t - finToque < 320 || Math.hypot(e.clientX - b.x, e.clientY - b.y) > 9 || Math.abs(scr.scrollTop - b.s) > 3 || e.target.closest('a')) return;
    if (toque && t - toque.t < 300 && Math.hypot(e.clientX - toque.x, e.clientY - toque.y) < 40) {
      clearTimeout(reloj.toque); toque = null; const r = scr.getBoundingClientRect();
      zoom(z > 1.05 ? 1 : 2.3, e.clientX - r.left, e.clientY - r.top); return;
    }
    toque = { t, x: e.clientX, y: e.clientY };
    const sel = String(getSelection() || '');
    luego('toque', () => { toque = null; if (sel || el.classList.contains('busca')) return; el.classList.toggle('solo'); }, 300);
  });

  /* ---------- deslizar ---------- */
  let raf = 0, acum = 0;
  scr.addEventListener('scroll', () => {
    if (raf) return;
    raf = requestAnimationFrame(t => {
      raf = 0; if (!vivo || gesto) return;
      const y = scr.scrollTop, dt = Math.max(8, t - ultT), dy = y - ultY;
      vel = dt < 200 ? dy / dt : 0; ultY = y; ultT = t;
      if (tactil && Math.abs(dy) < H && !el.classList.contains('busca')) {
        acum = Math.sign(dy) === Math.sign(acum) ? acum + dy : dy;
        if (acum > 60 && y > 80) el.classList.add('solo'); else if (acum < -40 || y < 40) el.classList.remove('solo');
      }
      mirar(); luego('freno', () => { vel = 0; turno(); pagina(); }, 100);
    });
  }, { passive: true });

  /* ---------- buscar ---------- */
  const textos = []; let hits = [], hi = -1, vuelta = 0, q = '';
  async function texto(i){
    if (textos[i]) return textos[i];
    const p = await pdf.getPage(i + 1), tc = await p.getTextContent();
    let s = ''; const ini = [];
    for (const it of tc.items) { if (it.str === undefined) continue; ini.push(s.length); s += it.str; if (it.hasEOL) s += ' '; }
    if (!vista.has(i)) try { p.cleanup(); } catch {}
    return textos[i] = { s: plano(s), ini };
  }
  async function buscar(){
    const yo = ++vuelta; q = plano(inp.value.trim()).replace(/\s+/g, ' '); hits = []; hi = -1; repintar();
    const cu = $('.lec-c'); cu.textContent = ''; buscando = !!q; if (!q) return; cuenta();
    const lista = [], desde = actual; let vistas = 0;
    for (let n = 0; n < N; n++) {
      const i = (desde + n) % N; let t; try { t = await texto(i); } catch { continue; }
      if (yo !== vuelta || !vivo) return;
      for (let k = t.s.indexOf(q); k >= 0; k = t.s.indexOf(q, k + q.length)) lista.push({ i, k });
      if (lista.length > vistas && hi < 0) { hits = lista.slice(); hi = 0; vistas = lista.length; aHit(); }
    }
    const sel = hits[hi]; hits = lista.sort((a, b) => a.i - b.i || a.k - b.k); hi = sel ? hits.findIndex(h => h.i === sel.i && h.k === sel.k) : -1;
    buscando = false; cuenta(); repintar();
  }
  let buscando = false;
  const cuenta = () => { $('.lec-c').textContent = !q ? '' : buscando ? 'Buscando…' : hits.length ? `${hi + 1} de ${hits.length}` : 'Nada'; };
  const repintar = () => { for (const [i, v] of vista) marcar(i, v); };
  function marcar(i, v){
    v.div.querySelectorAll('.lec-hit').forEach(x => x.remove());
    if (!v.tl || !textos[i] || !v.div.isConnected) return;
    const R = v.div.getBoundingClientRect(), ini = textos[i].ini, ds = v.tl.textDivs, ss = v.tl.textContentItemsStr;
    hits.forEach((h, n) => {
      if (h.i !== i) return;
      for (let j = 0; j < ini.length; j++) {
        const a = Math.max(0, h.k - ini[j]), b = Math.min(ss[j]?.length || 0, h.k + q.length - ini[j]), tx = ds[j]?.firstChild;
        if (b <= a || !tx) continue;
        const g = document.createRange(); g.setStart(tx, a); g.setEnd(tx, b); const r = g.getBoundingClientRect(), m = document.createElement('div');
        m.className = 'lec-hit' + (n === hi ? ' sel' : '');
        m.style.cssText = `left:${(r.left - R.left) / R.width * 100}%;top:${(r.top - R.top) / R.height * 100}%;width:${r.width / R.width * 100}%;height:${r.height / R.height * 100}%`;
        v.div.append(m);
      }
    });
  }
  async function aHit(){
    const h = hits[hi]; if (!h) return; cuenta();
    // altura del resultado dentro de la hoja, sacada del propio PDF
    let f = 0;
    try {
      const p = await pdf.getPage(h.i + 1), vp = p.getViewport({ scale: 1 }), tc = await p.getTextContent(), its = tc.items.filter(x => x.str !== undefined), ini = textos[h.i].ini;
      let j = ini.length - 1; while (j > 0 && ini[j] > h.k) j--;
      f = lim(vp.convertToViewportPoint(its[j].transform[4], its[j].transform[5])[1] / vp.height, .001, 1);
    } catch {}
    if (!vivo || hits[hi] !== h) return;
    const y = (tops[h.i] + f * alto(h.i)) * z - scr.scrollTop; if (y < 90 || y > H * .7) ir(h.i, f);
    repintar(); mirar();
  }
  const mover = d => { if (hits.length) { hi = (hi + d + hits.length) % hits.length; aHit(); } };
  function busca(si){
    el.classList.toggle('busca', si); el.classList.remove('solo');
    if (si) { inp.focus(); inp.select(); if (inp.value) buscar(); } else { vuelta++; hits = []; hi = -1; q = ''; buscando = false; cuenta(); repintar(); inp.blur(); scr.focus({ preventScroll: true }); }
  }
  inp.addEventListener('input', () => luego('buscar', buscar, 220));
  $('.lec-find form').addEventListener('submit', e => { e.preventDefault(); if (hits.length) mover(1); else buscar(); if (tactil) inp.blur(); });

  /* ---------- botones y teclado ---------- */
  function noche(si){ el.classList.toggle('noche', si); $('[data-a=noche]').setAttribute('aria-pressed', si); ponLS('lector.noche', si); }
  el.addEventListener('click', async e => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    const a = b.dataset.a;
    if (a === 'cerrar') cerrar();
    else if (a === 'pags') pags(true); else if (a === 'nopags') pags(false);
    else if (a === 'busca') busca(true); else if (a === 'nobusca') busca(false);
    else if (a === 'sig') mover(1); else if (a === 'ant') mover(-1);
    else if (a === 'noche') noche(!el.classList.contains('noche'));
    else if (a === 'mas') zoom(z * 1.25); else if (a === 'menos') zoom(z / 1.25); else if (a === 'ajustar') zoom(1);
    else if (a === 'guardar') {
      // el aro se llena según sube; al llegar, se cierra y se vuelve la marca de hecho
      const h = b.innerHTML, st = $('.lec-tt span'), s = st.textContent; b.disabled = true; let ok = false;
      b.innerHTML = '<svg class="li lec-aro" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle class="v" cx="12" cy="12" r="9" pathLength="1"/><path d="M7.8 12.3l2.9 2.9 5.6-6.1" pathLength="1"/></svg><span></span>';
      const t = b.lastElementChild, v = b.querySelector('.v');
      try { ok = await alGuardar?.((x, p) => { t.textContent = x; if (p != null) v.style.strokeDashoffset = 1 - Math.max(.04, p); }); } catch {}
      if (ok) { v.style.strokeDashoffset = 0; b.classList.add('hecho'); t.textContent = 'Guardado'; st.textContent = 'Guardado'; await new Promise(r => setTimeout(r, 1300)); b.hidden = true; } else st.textContent = s;
      b.classList.remove('hecho'); b.disabled = false; b.innerHTML = h;
    }
  });
  function tecla(e){
    if (!vivo || !el.isConnected) return;
    const c = e.ctrlKey || e.metaKey, k = e.key;
    if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); el.classList.contains('pags') ? pags(false) : el.classList.contains('busca') ? busca(false) : cerrar(); return; }
    if (!N) return;
    if (c && k.toLowerCase() === 'f') { e.preventDefault(); busca(true); return; }
    if (c && (k === '+' || k === '=')) { e.preventDefault(); zoom(z * 1.25); return; }
    if (c && k === '-') { e.preventDefault(); zoom(z / 1.25); return; }
    if (c && k === '0') { e.preventDefault(); zoom(1); return; }
    if (c || e.altKey || /INPUT|BUTTON/.test(e.target.tagName) || el.classList.contains('pags')) return;
    const m = { ArrowRight: 1, ArrowLeft: -1 }[k];
    if (m && z <= 1) { e.preventDefault(); ir(actual + m, 0, true); }
    else if (k === 'Home') { e.preventDefault(); scr.scrollTop = 0; } else if (k === 'End') { e.preventDefault(); scr.scrollTop = altoBase * z; }
    else if (k === 'PageDown' || (k === ' ' && !e.shiftKey)) { e.preventDefault(); scr.scrollBy({ top: H * .86, behavior: 'smooth' }); }
    else if (k === 'PageUp' || k === ' ') { e.preventDefault(); scr.scrollBy({ top: -H * .86, behavior: 'smooth' }); }
    else if (k === 'ArrowDown' || k === 'ArrowUp') { if (document.activeElement !== scr) { e.preventDefault(); scr.scrollBy({ top: k === 'ArrowDown' ? 70 : -70 }); } }
  }
  // lo de dentro del lector no llega a la app de debajo (gestos, atajos, toques)
  for (const t of ['click', 'pointerdown', 'contextmenu', 'touchstart', 'touchmove', 'touchend', 'touchcancel', 'keydown', 'input', 'submit']) el.addEventListener(t, e => e.stopPropagation(), { passive: true });
  document.addEventListener('keydown', tecla, true);
  const ro = new ResizeObserver(() => {
    if (!N || !vivo || (scr.clientWidth === W && scr.clientHeight === H)) return;
    const ancho = scr.clientWidth !== W, a = ancla(); medir(); if (ancho) { z = Math.max(z, zmin()); colocar(); aAncla(a); if (el.classList.contains('pags')) { medirMini(); for (const [i, t] of thv) { t.remove(); thv.delete(i); } mirarMini(); } } mirar();
  });
  ro.observe(scr);
  const oculta = () => { if (document.hidden) for (const [i, v] of [...vista]) if (!v.ve) soltar(i, v); if (!document.hidden) mirar(); };
  document.addEventListener('visibilitychange', oculta);

  /* ---------- abrir y cerrar ---------- */
  const medidas = { t0: performance.now(), primera: 0 };
  function aviso(t, s){ msg.hidden = false; msg.firstChild.replaceChildren(Object.assign(document.createElement('b'), { textContent: t }), s); }
  function pideClave(poner, mal){
    aviso(mal ? 'Esa contraseña no es' : 'Este PDF tiene contraseña', 'Escríbela para abrirlo.');
    const f = document.createElement('form'); f.style.cssText = 'width:100%;display:contents'; f.innerHTML = '<input type="password" aria-label="Contraseña del PDF" autocomplete="off"><button type="submit">Abrir</button>';
    msg.firstChild.append(f); f.firstChild.focus();
    f.addEventListener('submit', e => { e.preventDefault(); const c = f.firstChild.value; if (c) { msg.firstChild.textContent = 'Abriendo…'; poner(c); } });
  }
  (async () => {
    try {
      const pon = t => { if (vivo) msg.firstChild.textContent = t; };
      const [l, d] = await Promise.all([precargar(), typeof datos === 'function' ? datos(pon) : datos]); if (!vivo) return;
      pdfjs = l; datos = d; medidas.t0 = performance.now(); pon('Abriendo…');
      tarea = pdfjs.getDocument({ data: datos, wasmUrl: BASE + 'wasm/', standardFontDataUrl: BASE + 'fonts/', useSystemFonts: false, isEvalSupported: false, enableXfa: false, maxImageSize: tactil ? 4e7 : 1e8, verbosity: 0 });
      datos = null;
      tarea.onPassword = (p, r) => pideClave(p, r === pdfjs.PasswordResponses.INCORRECT_PASSWORD);
      pdf = await tarea.promise; if (!vivo) return;
      N = pdf.numPages; huella = pdf.fingerprints[0] || '';
      const p1 = await pdf.getPage(1); if (!vivo) return;
      const m = p => { const v = p.getViewport({ scale: 1 }); return { w: v.width, h: v.height }; };
      const d1 = m(p1); dims = Array.from({ length: N }, () => d1);
      $('.lec-bot').hidden = false; medir(); colocar(); pagina();
      const g = leeLS('lector.pos', []).find(x => x[0] === huella); if (g && (g[1] || g[2] > .1)) aAncla({ i: lim(g[1], 0, N - 1), f: g[2] });
      ultY = scr.scrollTop; mirar(); scr.focus({ preventScroll: true });
      // el tamaño real de cada hoja se mira por detrás; casi siempre son todas iguales
      let cambio = false;
      for (let i = 1; i < N; i += 20) {
        const l = await Promise.all(Array.from({ length: Math.min(20, N - i) }, (_, k) => pdf.getPage(i + k + 1).then(m, () => d1)));
        if (!vivo) return;
        l.forEach((d, k) => { if (Math.abs(d.w - d1.w) > .5 || Math.abs(d.h - d1.h) > .5) { dims[i + k] = d; cambio = true; } });
        if (cambio && !gesto) { cambio = false; const a = ancla(); medir(); colocar(); aAncla(a); for (const [j, v] of vista) if (v.d && v.d !== dims[j]) v.esc = 0; mirar(); }
        await new Promise(r => setTimeout(r, 0));
      }
      if (cambio) { const a = ancla(); medir(); colocar(); aAncla(a); mirar(); }
    } catch (e) {
      if (!vivo) return;
      console.warn(e);
      aviso('No se puede abrir', e?.aviso ? e.aviso + '.' : e?.name === 'InvalidPDFException' ? 'El archivo está dañado o no es un PDF.' : 'Algo ha fallado al leer el archivo. Ciérralo y prueba otra vez.');
    }
  })();
  function cerrar(){
    if (!vivo) return; vivo = false;
    document.removeEventListener('keydown', tecla, true); document.removeEventListener('visibilitychange', oculta); ro.disconnect();
    Object.values(reloj).forEach(clearTimeout); el.classList.remove('on');
    setTimeout(() => {
      for (const [i, v] of [...vista]) soltar(i, v);
      for (const c of minis.values()) c.width = c.height = 0; minis.clear(); textos.length = 0;
      el.remove(); try { tarea?.destroy(); } catch {}
    }, matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 300);
    antes?.focus?.({ preventScroll: true }); alCerrar?.();
  }
  return { cerrar, medidas, get estado(){ return { N, z, actual, montadas: vista.size, pixeles: [...vista.values()].reduce((s, v) => s + (v.lienzo ? v.lienzo.width * v.lienzo.height : 0) + (v.det ? v.det.width * v.det.height : 0), 0) }; } };
}
