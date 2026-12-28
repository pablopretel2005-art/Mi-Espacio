/* ================= TRANSICIONES: cifras, palabras, iconos, menús que salen de su botón, lupa, aros y luz del borde =================
   build.py mete este archivo dentro de v3.js (en la marca «TRANSICIONES»). Todo pasa por encima de lo ya dibujado:
   si algo se corta a medias, debajo está siempre el contenido de verdad. */
const nm = (k, t) => `<span class="qnm" data-nm="${esc(k)}">${esc(t)}</span>`;   // cifra o palabra que se anima al cambiar
const icx = (k, n) => `<span class="qix" data-ix="${esc(k)}">${ic(n)}</span>`;   // icono que se funde con el siguiente

/* ---------- cifras que ruedan y palabras que se transforman ---------- */
const quitaMudas = el => { for (const x of el.querySelectorAll('.qmut')) { x.classList.remove('qmut'); const o = x.querySelector('.qmu'); if (o) o.remove(); } };
function letras(el){   // cada letra y dónde está
  const n = el.firstChild, l = []; if (!n || n.nodeType !== 3) return l;
  const g = document.createRange(), t = n.nodeValue;
  for (let i = 0; i < t.length; i++) { g.setStart(n, i); g.setEnd(n, i + 1); const r = g.getBoundingClientRect(); l.push({ c: t[i], x: r.left, w: r.width }); }
  return l;
}
// Antes de poner al día una pantalla: qué cifras, palabras e iconos van a cambiar y cómo estaban
function fotoCambios(el, nuevo){
  if (quieto() || !el.animate) return null;
  const van = new Map(), f = { t: [], i: [], b: [] };
  for (const x of nuevo.querySelectorAll('[data-nm],[data-ix]')) van.set(x.dataset.nm ? 'n' + x.dataset.nm : 'i' + x.dataset.ix, x);
  if (!van.size) return null;
  const ve = x => { const r = x.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < window.innerHeight; };
  for (const x of el.querySelectorAll('[data-nm],[data-ix]')) {
    const y = van.get(x.dataset.nm ? 'n' + x.dataset.nm : 'i' + x.dataset.ix); if (!y || !ve(x)) continue;
    if (x.dataset.nm) { if (x.textContent !== y.textContent && x.textContent.length < 41 && y.textContent.length < 41) f.t.push([x.dataset.nm, letras(x)]); }
    else if (x.innerHTML !== y.innerHTML) f.i.push([x.dataset.ix, x.firstElementChild.cloneNode(true)]);
    const b = x.closest('.qbtn'); if (b) f.b.push([x.dataset.nm || x.dataset.ix, b.getBoundingClientRect().width]);
  }
  return f.t.length + f.i.length ? f : null;
}
function animaCambios(el, f){
  const de = new Map(), ico = new Map(); for (const x of el.querySelectorAll('[data-nm]')) de.set(x.dataset.nm, x); for (const x of el.querySelectorAll('[data-ix]')) ico.set(x.dataset.ix, x);
  // primero se mide todo y luego se cambia, para colocar la página una sola vez
  const l = f.t.map(([k, a]) => { const x = de.get(k); if (!x || !x.isConnected) return null; const r = x.getBoundingClientRect(); return r.width ? [x, a, letras(x), r, getComputedStyle(x).color] : null; }).filter(Boolean);
  const botones = new Map(); for (const [k, w] of f.b) { const x = de.get(k) || ico.get(k), b = x && x.closest('.qbtn'); if (b && !botones.has(b)) botones.set(b, [w, b.getBoundingClientRect().width]); }
  for (const [x, a, b, r, col] of l) { const bt = x.closest('.qbtn'), c = bt && botones.get(bt); if (c && Math.abs(c[0] - c[1]) > 1 && a.length) { const d = r.left - a[0].x; a.forEach(y => { y.x += d; }); } muda(x, a, b, r, col); }
  for (const [k, viejo] of f.i) { const x = ico.get(k); if (x) fundeIcono(x, viejo); }
  for (const [b, [de, a]] of botones) if (Math.abs(de - a) > 1) b.animate([{ width: de + 'px', overflow: 'clip', whiteSpace: 'nowrap' }, { width: a + 'px', overflow: 'clip', whiteSpace: 'nowrap' }], { duration: 460, easing: 'cubic-bezier(.45,0,.2,1)' });
}
const esCifra = c => c >= '0' && c <= '9';
// Con quién se empareja cada letra nueva: las cifras, con la de su misma columna; las demás, con la misma letra de antes
function empareja(a, b){
  const m = new Array(b.length).fill(-1), num = l => { const t = l.map(x => x.c).join(''), r = []; for (const g of t.matchAll(/\d[\d.]*(,\d+)?/g)) { const c = g[0].indexOf(','); r.push([g.index, g.index + (c < 0 ? g[0].length : c), g.index + g[0].length]); } return r; };
  const na = num(a), nb = num(b), enA = new Set(), enB = new Set();
  if (na.length === nb.length) na.forEach(([s, c, e], k) => {
    const [s2, c2, e2] = nb[k]; for (let i = s; i < e; i++) enA.add(i); for (let i = s2; i < e2; i++) enB.add(i);
    for (let i = c - 1, j = c2 - 1; i >= s && j >= s2; i--, j--) if (esCifra(a[i].c) === esCifra(b[j].c)) m[j] = i;
    for (let i = c, j = c2; i < e && j < e2; i++, j++) m[j] = i;
  });
  const A = a.length, B = b.length, T = Array.from({ length: A + 1 }, () => new Uint8Array(B + 1)), va = (i, j) => a[i].c === b[j].c && !enA.has(i) && !enB.has(j) && !esCifra(a[i].c);
  for (let i = A - 1; i >= 0; i--) for (let j = B - 1; j >= 0; j--) T[i][j] = va(i, j) ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
  for (let i = 0, j = 0; i < A && j < B;) { if (va(i, j) && T[i][j] === T[i + 1][j + 1] + 1) m[j++] = i++; else if (T[i + 1][j] >= T[i][j + 1]) i++; else j++; }
  return m;
}
function muda(x, a, b, r, col){
  if (!a.length || !b.length) return;
  const m = empareja(a, b), usadas = new Set(m), o = document.createElement('span'), h = r.height, ms = 620, valor = l => +(l.map(y => y.c).join('').replace(/[^\d,]/g, '').replace(',', '.') || 0), sube = valor(b) >= valor(a);
  o.className = 'qmu'; o.setAttribute('aria-hidden', 'true'); o.style.cssText = `color:${col};height:${h}px;line-height:${h}px`;
  const pon = (c, px, w) => { const s = document.createElement('span'); s.textContent = c; s.style.cssText = `left:${(px - r.left).toFixed(2)}px;width:${w.toFixed(2)}px`; o.append(s); return s; }, van = [];
  b.forEach((y, j) => {
    const i = m[j], v = a[i];
    if (v && v.c !== y.c && esCifra(v.c) && esCifra(y.c)) {   // la cifra rueda, pasando por las de en medio
      const s = pon('', y.x, y.w), t = document.createElement('span'), c = [v.c]; let n = +v.c; while (n !== +y.c) { n = (n + (sube ? 1 : 9)) % 10; c.push(n); }
      s.className = 'qrod'; t.innerHTML = (sube ? c : c.reverse()).map(z => `<i>${z}</i>`).join(''); s.append(t);
      const lejos = `translateY(${-(c.length - 1) * h}px)`, seg = { duration: ms, delay: Math.min(140, (b.length - 1 - j) * 30), easing: 'cubic-bezier(.3,.05,.15,1)', fill: 'both' };
      van.push([s, [{ transform: `translateX(${(v.x - y.x).toFixed(1)}px)` }, { transform: 'none' }], seg], [t, sube ? [{ transform: 'none' }, { transform: lejos }] : [{ transform: lejos }, { transform: 'none' }], seg], [t, [{ filter: 'blur(0px)' }, { filter: 'blur(1.6px)', offset: .3 }, { filter: 'blur(0px)', offset: .85 }, { filter: 'blur(0px)' }], seg]);
    } else if (v) van.push([pon(y.c, y.x, y.w), [{ transform: `translateX(${(v.x - y.x).toFixed(1)}px)` }, { transform: 'none' }], { duration: 480, easing: SUAVE, fill: 'both' }]);
    else van.push([pon(y.c, y.x, y.w), [{ opacity: 0, filter: 'blur(4px)' }, { opacity: 1, filter: 'blur(0px)' }], { duration: 300, delay: 130 + j * 12, easing: 'ease-out', fill: 'both' }]);
  });
  a.forEach((v, i) => { if (!usadas.has(i)) van.push([pon(v.c, v.x, v.w), [{ opacity: 1, filter: 'blur(0px)' }, { opacity: 0, filter: 'blur(4px)' }], { duration: 180, easing: 'ease-in', fill: 'both' }]); });
  x.append(o); x.classList.add('qmut');
  van.forEach(([s, k, t]) => s.animate(k, t));
  setTimeout(() => { if (o.isConnected && o.parentNode === x) { o.remove(); x.classList.remove('qmut'); } }, 790);
}

/* ---------- iconos que se funden ---------- */
function fundeIcono(caja, viejo){
  const n = caja.firstElementChild; if (!n || quieto() || !n.animate) return;
  viejo.classList.add('qixv'); viejo.setAttribute('aria-hidden', 'true'); caja.append(viejo);
  viejo.animate([{ opacity: 1, filter: 'blur(0px)', transform: 'none' }, { opacity: 0, filter: 'blur(5px)', transform: 'scale(.5)' }], { duration: 220, easing: 'ease-in', fill: 'forwards' });
  n.animate([{ opacity: 0, filter: 'blur(5px)', transform: 'scale(.5)' }, { opacity: 1, filter: 'blur(0px)', transform: 'none' }], { duration: 380, delay: 90, easing: SUAVE, fill: 'backwards' });
  setTimeout(() => viejo.remove(), 230);
}
// Al copiar un texto, sus dos hojas se vuelven una marca de hecho y al rato regresan
function copiado(b){
  const c = b.querySelector('.qix'); if (!c || c.__t) return;
  const pon = n => { const v = c.firstElementChild; c.innerHTML = ic(n); if (v) fundeIcono(c, v); };
  pon('check'); c.__t = setTimeout(() => { c.__t = 0; if (c.isConnected) pon('copy'); }, 1500);
}

/* ---------- aplastar y estirar ---------- */
// El botón de los interruptores se estira por el camino y se aplasta contra el final
document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('button'), t = b && b.querySelector('.qtog'); if (!t || quieto() || !t.animate) return; const era = t.classList.contains('on');
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (!t.isConnected) return; const on = t.classList.contains('on'); if (on === era) return; const p = (x, sx, sy) => `translateX(${on ? x : 20 - x}px) scale(${sx},${sy})`;
    try { t.animate([{ transform: p(0, 1, 1), easing: 'cubic-bezier(.4,0,.7,.6)' }, { transform: p(10, 1.32, .86), offset: .34, easing: 'cubic-bezier(.3,.5,.4,1)' }, { transform: p(21, .84, 1.08), offset: .62, easing: 'ease-in-out' }, { transform: p(19.6, 1.05, .97), offset: .82, easing: 'ease-in-out' }, { transform: p(20, 1, 1) }], { duration: 440, pseudoElement: '::after' }); } catch (e) {}
  }));
}, true);
const traga = b => { if (b && b.animate && !quieto()) b.animate([{ transform: 'none' }, { transform: 'scale(1.16,.84)', offset: .3 }, { transform: 'scale(.94,1.07)', offset: .62 }, { transform: 'none' }], { duration: 420, easing: 'ease-in-out' }); };

/* ---------- menús que salen de su botón y vuelven a él ---------- */
const crearBtn = () => isDesk() ? side.querySelector('.crear') : nav.querySelector('.qadd .bb');
function genio(b, btn){   // los pasos, del botón a su sitio
  if (!btn || !btn.isConnected || quieto() || !b.animate) return null; const r = btn.getBoundingClientRect(); if (!r.width) return null;
  const w = b.offsetWidth, h = b.offsetHeight, v = b.style.transition; let R;
  b.style.transition = 'none'; const tr = b.style.transform; b.style.transform = 'none'; R = b.getBoundingClientRect(); b.style.transform = tr; void b.offsetWidth; b.style.transition = v;
  const ox = r.left + r.width / 2 - R.left, oy = r.top + r.height / 2 - R.top, g = oy > h / 2 ? -1 : 1;
  b.style.transformOrigin = `${ox.toFixed(1)}px ${oy.toFixed(1)}px`;
  const p = (a, x, y) => `perspective(700px) rotateX(${a}deg) scale(${x},${y})`, chico = Math.max(.06, Math.min(.2, r.width / w * .8));
  return [{ transform: p(g * 44, chico, .05), opacity: 0 }, { transform: p(g * 36, .42, .5), opacity: 1, offset: .38 }, { transform: p(0, 1, 1), opacity: 1 }];
}
function sale_de(b, btn){
  const k = genio(b, btn); if (!k) return; b.__btn = btn;
  b.style.transition = 'none'; b.classList.add('show', 'qsal'); setTimeout(() => b.classList.remove('qsal'), 470);
  b.animate(k, { duration: 460, easing: 'cubic-bezier(.25,.9,.3,1)' });
}
function vuelve_a(b){   // true si se lo ha tragado su botón
  const btn = b.__btn && (b.__btn.isConnected ? b.__btn : b.classList.contains('qcr') ? crearBtn() : null), k = btn && genio(b, btn); if (!k) return false;
  b.style.transition = 'none'; b.style.pointerEvents = 'none'; b.classList.add('show', 'qsal', 'qtrag');
  b.animate([k[2], { ...k[1], offset: .6 }, k[0]], { duration: 300, easing: 'cubic-bezier(.45,0,.6,.75)', fill: 'forwards' });
  setTimeout(() => { b.style.visibility = 'hidden'; traga(btn.isConnected ? btn : null); }, 285); return true;
}

/* ---------- la lupa se abre y es la barra de buscar ---------- */
const lupaDe = () => isDesk() ? side.querySelector('.qsearch') : nav.querySelector('[data-tab="buscar"] .ni');
function lupa(barra, abre){   // abre: de la lupa a la barra; si no, de la barra a la lupa
  const l = lupaDe(), c = $q('#qf'); if (!l || !barra) return;
  const r = barra.getBoundingClientRect(), i = l.getBoundingClientRect(), m = c.getBoundingClientRect(); if (!r.width || !i.width || r.bottom < 0) return;
  const desk = isDesk(), v = document.createElement('div'), y = barra.cloneNode(true), a = barra.querySelector('input'), z = y.querySelector('input'); if (a && z) z.value = a.value;
  v.className = 'qviaja'; v.setAttribute('aria-hidden', 'true'); v.inert = true; y.style.margin = 0;
  v.style.cssText = `left:${r.left - m.left - c.clientLeft}px;top:${r.top - m.top - c.clientTop}px;width:${r.width}px;height:${r.height}px`;
  const w0 = desk ? i.width : r.height, ic0 = barra.querySelector('.ni').getBoundingClientRect(), dx = desk ? i.left - r.left : i.left + i.width / 2 - ic0.left - ic0.width / 2, dy = i.top + i.height / 2 - r.top - r.height / 2, x0 = desk ? 0 : ic0.left + ic0.width / 2 - r.left - r.height / 2;
  const cerrada = `inset(0 ${Math.max(0, r.width - x0 - w0).toFixed(1)}px 0 ${x0.toFixed(1)}px round 23px)`, abierta = 'inset(0 0px 0 0px round 23px)', ms = abre ? 520 : 320, d = k => abre ? k : k.slice().reverse();
  const g = document.createElement('div'); g.append(y); v.append(g); c.append(v);
  // de lado y de alto van a ritmos distintos: por eso el camino es un arco
  v.animate(d([{ transform: `translateX(${dx.toFixed(1)}px)` }, { transform: 'none' }]), { duration: ms, easing: abre ? 'cubic-bezier(.5,0,.2,1)' : SUAVE, fill: 'both' });
  g.animate(d([{ transform: `translateY(${dy.toFixed(1)}px)` }, { transform: 'none' }]), { duration: ms, easing: abre ? SUAVE : 'cubic-bezier(.5,0,.3,1)', fill: 'both' });
  y.animate(d([{ clipPath: cerrada }, { clipPath: cerrada, offset: .18 }, { clipPath: abierta }]), { duration: ms, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'both' });
  if (!abre) v.animate([{ opacity: 1 }, { opacity: 1, offset: .7 }, { opacity: 0 }], { duration: ms, fill: 'both' });
  barra.animate([{ opacity: 0 }, { opacity: 0 }], { duration: ms }); barra.__sola = true;
  setTimeout(() => { v.remove(); barra.__sola = false; }, ms);
}

/* ---------- el aro se cierra y se convierte en la marca ---------- */
let hechoT = 0;   // mientras se cierra el aro, la lista espera para recolocarse
function aroHecho(chk){
  if (!chk || quieto() || !chk.animate) return; const v = chk.querySelector('.qaro'); if (v) v.remove(); hechoT = Date.now() + 640;
  const t = document.createElement('template'); t.innerHTML = '<svg class="qaro" viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="11" pathLength="1"/><path d="M8.2 13.4l3.3 3.3 6.4-7" pathLength="1"/></svg>';
  const s = t.content.firstChild, [c, p] = s.children, im = chk.querySelector('img'); chk.append(s);
  c.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 300, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'both' });
  p.animate([{ strokeDashoffset: 1, opacity: 0 }, { strokeDashoffset: .95, opacity: 1, offset: .05 }, { strokeDashoffset: 0, opacity: 1 }], { duration: 190, delay: 250, easing: 'cubic-bezier(.3,0,.2,1)', fill: 'both' });
  if (im) im.animate([{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(1.14,.9)', opacity: 1, offset: .5 }, { transform: 'scale(.96,1.05)', opacity: 1, offset: .76 }, { transform: 'none', opacity: 1 }], { duration: 300, delay: 400, easing: 'ease-out', fill: 'backwards' });
  s.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, delay: 440, fill: 'both' }); setTimeout(() => s.remove(), 600);
}

/* ---------- luz que recorre el borde mientras algo carga ---------- */
// Una estela de luces pequeñas sigue el contorno (offset-path), así que en las esquinas gira con la misma curva que la app
const bordes = new Set(); let bordeEl = null, bordeT = 0, bordeA = [];
function bordeCamino(e){
  bordeA.forEach(a => a.cancel()); bordeA = []; const w = e.clientWidth, h = e.clientHeight; if (!w || !e.animate) return;
  const c = getComputedStyle(e), r = parseFloat(c.borderTopLeftRadius) || 0, q = parseFloat(c.borderBottomLeftRadius) || 0, largo = 2 * (w + h) - (2 - Math.PI / 2) * 2 * (r + q), paso = 20;
  const camino = `path("M ${r} 0 H ${w - r} A ${r} ${r} 0 0 1 ${w} ${r} V ${h - q} A ${q} ${q} 0 0 1 ${w - q} ${h} H ${q} A ${q} ${q} 0 0 1 0 ${h - q} V ${r} A ${r} ${r} 0 0 1 ${r} 0 Z")`;
  const ms = Math.max(2600, Math.min(4200, largo * 1.35));
  [...e.children].forEach((b, i, l) => {
    const t = i / (l.length - 1); b.style.offsetPath = camino; b.style.opacity = (Math.sin(Math.PI * Math.pow(t, .8)) * .62 + .02).toFixed(3);
    if (quieto()) { b.style.offsetDistance = i / l.length * 100 + '%'; b.style.opacity = .3; return; }
    bordeA.push(b.animate([{ offsetDistance: '0%' }, { offsetDistance: '100%' }], { duration: ms, iterations: Infinity, delay: -ms * (1 - i * paso / largo) }));
  });
}
window.addEventListener('resize', () => { if (bordeEl) bordeCamino(bordeEl); });
function borde(k, on){
  if (on) bordes.add(k); else bordes.delete(k);
  if (bordes.size && !bordeEl && !bordeT) bordeT = setTimeout(() => {   // si tarda menos, no llega a salir
    bordeT = 0; if (!bordes.size || bordeEl) return;
    bordeEl = document.createElement('div'); bordeEl.className = 'qborde'; bordeEl.setAttribute('aria-hidden', 'true'); bordeEl.innerHTML = '<i></i>'.repeat(20); $q('#qf').append(bordeEl);
    const e = bordeEl; bordeCamino(e); requestAnimationFrame(() => requestAnimationFrame(() => e.classList.add('on')));
  }, 250);
  if (!bordes.size) { clearTimeout(bordeT); bordeT = 0; const e = bordeEl; bordeEl = null; if (e) { e.classList.remove('on'); setTimeout(() => e.remove(), 520); } }
}
