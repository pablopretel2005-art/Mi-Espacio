/* ---------- Faro: un anillo de luz que se llena según lo que ya sabes o has hecho ---------- */
// Cada faro es una entrada normal de la hoja con folder 'faros': title, body (una línea por tema, «[x] Bode»),
// day (fecha, si la tiene), subj (la asignatura; vacío si es un objetivo libre) y cat (su luz).
// 'faros' no es una sección: la versión antigua no lo enseña, pero tampoco lo borra.
const FAROS = 'faros', K_FARO = 'miespacio.faro.v1', LUCES = [['ambar', 'Ámbar'], ['vela', 'Vela'], ['luna', 'Luna']];
const F = { on: false, id: '', nuevo: false, edita: false, escribe: false, piezas: [], viaje: null, funde: [], gemelo: null, t: 0 };
const faros = () => ents(FAROS).sort((a, b) => a.created - b.created || (a.id < b.id ? -1 : 1));
const faroDe = () => { const l = faros(), id = F.id || lsG(K_FARO, ''); return l.find(e => e.id === id) || l[0] || null; };
const temas = e => String(e.body || '').split('\n').map(x => /^\[(x| )\] (.+)$/.exec(x)).filter(Boolean).map(m => ({ n: m[2], ok: m[1] === 'x' }));
const ponTemas = (e, l) => faroGuarda(e, { body: l.map(t => `[${t.ok ? 'x' : ' '}] ${t.n}`).join('\n') });
const faroTono = e => e && LUCES.some(l => l[0] === e.cat) ? e.cat : 'ambar';
const faroCorto = n => ((/\b(?:19|20)\d\d\b/.exec(n) || String(n).split(/\s+/))[0] || '').slice(0, 11);
function faroGuarda(e, cambios){
  if (!canWrite()) { toast('Ahora no se puede guardar', 'cloud-off'); return false; }
  Object.assign(e, cambios, { updated: Date.now() }); saveEntry(e); return true;
}
// Cuánta luz lleva: vacío, solo un punto; con todo hecho, el anillo entero
function faroLuz(e){
  const l = e ? temas(e) : [], n = l.filter(t => t.ok).length, p = l.length ? n / l.length : 0, f = e ? .06 + .94 * p : .04, a = Math.round(f * 360);
  return { n, de: l.length, lleno: p === 1, est: `--a:${a}deg;--e:${(p === 1 ? 0 : Math.min(34, a * .4)).toFixed(0)}deg;--f:${f.toFixed(3)}` };
}
const faroAro = (e, cls, num, disco = dark() || faroTono(e) === 'luna' ? 'oscuro-g' : 'claro-g') => { const L = faroLuz(e); return `<span class="qrul ${cls} ${faroTono(e)} ${L.lleno ? 'llena' : ''}" style="${L.est}"><i class="qhalo"></i><img src="${im('cristal/disco-' + disco)}" alt=""><i class="qluz"></i><i class="qluz nuc"></i>${num ? `<span class="qnum"><b>${e ? L.n : ''}</b></span>` : ''}</span>`; };
const faroCuenta = e => { const L = faroLuz(e), q = e.subj ? ['tema', 'temas'] : ['meta', 'metas']; return !L.de ? 'Sin nada todavía' : L.lleno ? 'Faro encendido' : `${L.n} de ${L.de} ${q[L.de === 1 ? 0 : 1]}`; };
const faroDia = s => { const d = new Date(s + 'T12:00'), y = d.getFullYear(); return `${d.getDate()} de ${MESES[d.getMonth()]}${y === new Date().getFullYear() ? '' : ' de ' + y}`; };
// La fecha que has puesto tú o, en una asignatura, la del próximo examen de tu calendario
function faroFecha(e){
  if (e.day) return e.day < hoyS() ? `Fue el ${faroDia(e.day)}` : e.subj ? `Examen, ${DIA_L[new Date(e.day + 'T12:00').getDay()].toLowerCase()} ${faroDia(e.day)}` : `Hasta el ${faroDia(e.day)}`;
  const ev = e.subj && ((examenes() || {}).list || []).find(x => subjMatch(x.t || '').some(n => sk(n) === sk(e.subj)));
  return ev ? `${exTipo(ev)}, ${exFecha(ev).toLowerCase()}` : '';
}
function faroWidget(){
  const e = faroDe();
  return `<button type="button" class="qcard fwd qp" data-act="faro"><span class="qg"><span class="k">Faro</span><b class="t">${esc(e ? e.title : 'Enciende el primero')}</b><span class="s">${e ? faroCuenta(e) : 'Una asignatura o un objetivo, paso a paso'}</span></span>${faroAro(e, 'casa', true)}</button>`;
}

/* La pantalla del Faro es una capa encima de todo: el Inicio se apaga por piezas y el aro viaja de su tarjeta al centro. */
const capaF = document.createElement('div'); capaF.id = 'qfaro'; capaF.hidden = true; $q('#qf').append(capaF);
function faroHtml(e){
  const nuevo = F.nuevo || !e, l = e ? temas(e) : [], L = faroLuz(nuevo ? null : e), otro = l.map(t => `<button type="button" class="vcap ${t.ok ? 'on' : ''} ${F.edita ? 'quita' : ''}" data-ft="${esc(t.n)}" ${F.edita ? `aria-label="Quitar ${esc(t.n)}"` : `aria-pressed="${t.ok}"`}><span>${esc(t.n)}</span>${F.edita ? ic('x') : ''}</button>`).join('');
  const libres = uniSubjects().filter(s => !s.otro && !faros().some(x => sk(x.subj) === sk(s.name)));
  const sub = e && faroFecha(e), at = d => `class="vin" style="--d:${d}ms"`;
  const col = nuevo
    ? `<div class="col" data-fcol="nuevo"><div class="vt vin" style="--d:420ms"><p>Un faro nuevo</p><input class="g" type="text" data-fnom="1" aria-label="Nombre del faro" placeholder="Objetivo ${new Date().getFullYear() + 1}" maxlength="60" autocomplete="off" enterkeyhint="done"></div><div class="crea vin" style="--d:480ms"><button type="button" class="qbtn qp" data-fa="crea">Crear</button></div>${libres.length ? `<section ${at(540)}><div class="vl"><h2>O elige una asignatura</h2></div><div class="caps">${libres.map(s => `<button type="button" class="vcap" data-fasig="${esc(s.name)}"><span>${esc(s.name)}</span></button>`).join('')}</div></section>` : ''}</div>`
    : `<div class="col" data-fcol="${esc(e.id)}"><div class="vt vin" style="--d:420ms">${F.edita
      ? `<input class="g" type="text" data-fnombre="1" aria-label="Nombre" maxlength="60" autocomplete="off" value="${esc(e.title)}"><label class="ffec"><span>${e.subj ? 'Fecha del examen' : 'Hasta cuándo'}</span><input type="date" data-fdia="1" value="${esc(e.day)}"></label>`
      : `${sub ? `<p>${esc(sub)}</p>` : ''}<h1>${esc(e.title)}</h1>`}</div>
      ${F.edita ? `<section data-fsec="luz"><div class="vl"><h2>Luz</h2></div><div class="tonos">${LUCES.map(([k, n]) => `<button type="button" class="${faroTono(e) === k ? 'on' : ''}" data-fluz="${k}" aria-pressed="${faroTono(e) === k}"><span class="qrul llena ${k}" style="--a:360deg;--e:0deg;--f:1"><img src="${im('cristal/disco-oscuro')}" alt=""><i class="qluz"></i><i class="qluz nuc"></i></span><span>${n}</span></button>`).join('')}</div></section>` : ''}
      <section ${at(520)} data-fsec="temas"><div class="vl"><h2>${e.subj ? 'Temas' : 'Metas'}</h2><span>${F.edita ? l.length ? 'Toca para quitar' : '' : !l.length ? 'Divídelo como quieras' : L.lleno ? 'Faro encendido' : `${L.n} de ${L.de}`}</span></div>
      <div class="caps">${otro}${F.escribe ? `<label class="vcap in" data-fk="in"><input type="text" data-ftema="1" aria-label="${e.subj ? 'Tema nuevo' : 'Meta nueva'}" placeholder="Escribe y pulsa Intro" maxlength="80" autocomplete="off" enterkeyhint="done"></label>` : `<button type="button" class="vcap mas" data-fa="tema" aria-label="Añadir">${ic('plus')}</button>`}</div></section>
      ${e.subj && !F.edita ? `<section class="vin arch" style="--d:620ms" data-fsec="arch"><button type="button" class="qrow qp" data-fir="${esc(e.subj)}"><img src="${carpeta(subjGet(e.subj).col)}" alt=""><span class="qg"><span class="qt15 qell">Notas y archivos</span><span class="qs13">${esc(e.subj)}</span></span>${ic('right')}</button></section>` : ''}
      ${F.edita ? `<button type="button" class="borra" data-fa="borra">Quitar este faro</button>` : ''}</div>`;
  return `<div class="vneg"></div><div class="vsuelo"></div><div class="vscr"><div class="lamp"><span class="qrul vr ${L.lleno ? 'llena' : ''}"><i class="qhalo"></i><img src="${im('cristal/disco-oscuro-g')}" alt=""><i class="qluz"></i><i class="qluz nuc"></i><span class="qnum" aria-live="polite"><b>${nuevo ? '' : L.n}</b></span></span></div>${col}</div>
    <button type="button" class="vb iz vin qp" style="--d:600ms" data-fa="sal" aria-label="Volver">${ic('back')}</button>${nuevo ? '' : `<button type="button" class="vb de vin qp" style="--d:600ms" data-fa="edita">${F.edita ? 'Listo' : 'Editar'}</button>`}
    ${e ? `<nav class="fb" aria-label="Tus faros">${faros().map(x => `<button type="button" class="${x === e && !nuevo ? 'on' : ''}" data-fve="${esc(x.id)}" aria-pressed="${x === e && !nuevo}" aria-label="${esc(x.title)}">${faroAro(x, '', false, 'oscuro')}<span>${esc(faroCorto(x.title))}</span></button>`).join('')}<button type="button" class="mas ${nuevo ? 'on' : ''}" data-fa="nuevo" aria-label="Faro nuevo"><img src="${im('cristal/burbuja-oscuro')}" alt="">${ic('plus')}</button></nav>` : ''}`;
}
function pintaFaro(){
  if (!F.on) return;
  const e = faroDe(); if (!e) { F.nuevo = true; F.edita = F.escribe = false; }
  actualiza(capaF, conMemo(() => faroHtml(e)));
  const v = F.nuevo ? null : e; capaF.className = faroTono(v);
  for (const x of faroLuz(v).est.split(';')) { const [k, n] = x.split(':'); capaF.style.setProperty(k, n); }
}
// De un faro a otro solo se mueve la luz; lo de debajo entra suave
function faroAsoma(){ pintaFaro(); const c = capaF.querySelector('.col'); if (c && c.animate && !quieto()) c.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 460, easing: SUAVE }); const s = capaF.querySelector('.vscr'); if (s) s.scrollTop = 0; const b = capaF.querySelector('.fb .on'); if (b) b.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: quieto() ? 'auto' : 'smooth' }); }
const casaF = () => view.lastElementChild && view.lastElementChild.querySelector('.casa');
// Lo que hay debajo no se puede tocar ni leer mientras tanto
const faroTapa = si => { for (const x of [$q('#qmain'), side, nav]) x.inert = si; };
// Lo de debajo se apaga de lejos a cerca de la luz y, al volver, se enciende de cerca a lejos.
// Sin escala: con ella el navegador vuelve a dibujar cada bloque en cada fotograma, y la vuelta se atascaba.
// Al volver acaban todos a la vez y con el aro ya en su sitio: cada final suelto cuesta un redibujado, y caían en los últimos fotogramas del viaje.
function faroSuelta(){ const m = new Map(F.piezas.map(a => [a.effect.target, +getComputedStyle(a.effect.target).opacity])); F.piezas.forEach(a => a.cancel()); F.piezas = []; return m; }
function faroPiezas(si, antes, o){
  const el = view.lastElementChild, T = FARO_MS + 170; if (!el) return;
  const l = [...(piezas(el) || [{ x: el, r: el.getBoundingClientRect() }]), ...[...side.children].map(x => ({ x, r: x.getBoundingClientRect() }))], d = l.map(p => lejos(p.r, o)), max = Math.max(1, ...d);
  F.piezas = l.map(({ x }, i) => {
    const op = antes.has(x) ? antes.get(x) : si ? 0 : 1, c = d[i] / max, de = { opacity: op, transform: `translateY(${(1 - op) * 10}px)` }, a = { opacity: 1, transform: 'none' };
    return si ? x.animate([de, { ...de, offset: c * 130 / T, easing: SUAVE }, { ...a, offset: (c * 130 + 380) / T }, a], { duration: T })
      : x.animate([de, { opacity: 0, transform: 'translateY(10px)' }], { duration: 560, delay: (1 - c) * 480, easing: 'ease', fill: 'both' });
  });
}
// El aro va y vuelve por el mismo camino: es siempre el grande, movido con un solo transform, y el de la tarjeta no se enseña
// hasta que el viaje ha terminado y están en el mismo punto. Ahí el grande se funde sobre él, recortado al disco (que es opaco),
// para que no se sume el resplandor ni se note el medio píxel que el navegador redondea en el número.
// El sitio se mide una vez, con las piezas quietas. Si el de la tarjeta es distinto (en claro, o en un faro nuevo), viaja encima una copia suya y uno se funde en el otro por el camino.
const FARO_MS = 560;
function faroViaje(ida, fin){
  const vr = capaF.querySelector('.vr'), c = casaF(), p = c && c.getBoundingClientRect(), q = capaF.querySelector('.lamp').getBoundingClientRect(), ve = !!p && p.width > 0 && p.bottom > 0 && p.top < window.innerHeight;
  const va = F.viaje, st = va && getComputedStyle(vr), ya = va && { transform: st.transform, opacity: st.opacity };
  const alli = ve ? { transform: `translate(${p.left + p.width / 2 - q.left - q.width / 2}px,${p.top + p.height / 2 - q.top - q.height / 2}px) scale(${p.width / vr.offsetWidth})`, opacity: 1 } : { transform: 'translate(0px,180px) scale(.58)', opacity: 0 }, aqui = { transform: 'none', opacity: 1 };
  faroPara(); root.classList.add('fviaje');
  const t = ida ? { duration: 1050, delay: ya ? 0 : 60, easing: 'cubic-bezier(.3,1.32,.5,1)', fill: 'both' } : { duration: FARO_MS, easing: 'cubic-bezier(.45,.05,.25,1)', fill: 'both' };
  F.viaje = vr.animate([ya || (ida ? alli : aqui), ida ? aqui : alli], t);
  if (ve && (F.nuevo || !dark() && faroTono(faroDe()) !== 'luna')) {
    const g = c.cloneNode(true), n = c.querySelector('.qnum'); g.classList.replace('casa', 'gemelo'); g.setAttribute('aria-hidden', 'true'); g.querySelector('.qnum').style.color = getComputedStyle(n).color;
    const suyo = [...vr.children], k = { duration: ida ? 520 : FARO_MS, delay: t.delay || 0, easing: 'linear', fill: 'both' }, f = (x, de, a, o1, o2) => x.animate([{ opacity: de }, { opacity: de, offset: o1 }, { opacity: a, offset: o2 }, { opacity: a }], k);
    vr.append(g); F.funde = [f(g, ida ? 1 : 0, ida ? 0 : 1, .15, .6), ...suyo.map(x => { const o = +getComputedStyle(x).opacity; return ida ? f(x, 0, o, 0, .45) : f(x, o, 0, .35, .85); })]; F.gemelo = g;
  }
  F.viaje.onfinish = () => {
    if (ida || !ve) { fin(); return; }
    root.classList.remove('fviaje'); vr.style.clipPath = 'circle(46.5%)';
    const a = vr.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: 'linear', fill: 'both' }); F.funde.push(a); a.onfinish = fin;
  };
}
function faroPara(){ const vr = capaF.querySelector('.vr'); if (vr) vr.style.clipPath = ''; if (F.viaje) F.viaje.cancel(); F.funde.forEach(a => a.cancel()); if (F.gemelo) F.gemelo.remove(); F.viaje = F.gemelo = null; F.funde = []; root.classList.remove('fviaje'); }
function abreFaro(){
  if (F.on) return; vib(); clearTimeout(F.t); crearClose();
  F.on = true; F.edita = F.escribe = false; const e = faroDe(); F.id = e ? e.id : ''; F.nuevo = !e;
  const antes = faroSuelta(); root.classList.remove('noche', 'fpleno'); capaF.hidden = false; pintaFaro(); faroTapa(true);
  if (!quieto() && capaF.animate) { faroViaje(true, faroPara); const c = casaF(); faroPiezas(false, antes, c && c.getBoundingClientRect()); }
  capaF.getBoundingClientRect(); requestAnimationFrame(() => requestAnimationFrame(() => { if (F.on) root.classList.add('noche'); }));
  F.t = setTimeout(() => { if (F.on) root.classList.add('fpleno'); }, 1700);
}
function cierraFaro(){
  if (!F.on) return; const x = document.activeElement; if (x && capaF.contains(x)) x.blur();   // guarda lo que se estaba escribiendo
  vib(); clearTimeout(F.t); F.on = F.edita = F.escribe = false; if (!F.nuevo && F.id) lsS(K_FARO, F.id);
  root.classList.remove('fpleno'); draw('stay'); const antes = faroSuelta(), c = casaF(), o = c && c.getBoundingClientRect();
  const fin = () => { capaF.hidden = true; faroPara(); root.classList.remove('noche'); faroTapa(false); const b = c && c.closest('button'); if (b) b.focus({ preventScroll: true }); };
  if (quieto() || !capaF.animate) { fin(); return; }
  faroViaje(false, fin); faroPiezas(true, antes, o); root.classList.remove('noche');
}
// Salir hacia otra pantalla: la capa se apaga sin volver al Inicio
function faroFuera(){
  if (!F.on) return; clearTimeout(F.t); F.on = F.edita = F.escribe = false; if (!F.nuevo && F.id) lsS(K_FARO, F.id);
  root.classList.remove('fpleno'); faroTapa(false); F.piezas.forEach(a => a.cancel()); F.piezas = [];
  const fin = () => { root.classList.remove('noche'); capaF.hidden = true; faroPara(); };
  if (quieto() || !capaF.animate) fin(); else capaF.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease-out' }).onfinish = () => { if (!F.on) fin(); };
}
function faroCrea(title, subj){
  title = String(title || '').replace(/\s+/g, ' ').trim(); if (!title) { const i = capaF.querySelector('[data-fnom]'); if (i) i.focus(); return; }
  const e = mkEntry({ folder: FAROS, title: title.slice(0, 60), subj: subj || '', cat: 'ambar' }); if (!e) return;
  vib(); F.id = e.id; F.nuevo = false; F.edita = false; F.escribe = true; faroAsoma(); faroEscribe();
}
function faroEscribe(){ F.escribe = true; pintaFaro(); const i = capaF.querySelector('[data-ftema]'); if (i) i.focus({ preventScroll: isDesk() }); }
function faroAnade(i, sigue){
  const n = i.value.replace(/\s+/g, ' ').trim(), e = faroDe(); i.value = '';
  if (n && e) { const l = temas(e); if (l.some(t => sk(t.n) === sk(n))) toast('Ya lo tenías', 'info'); else ponTemas(e, [...l, { n, ok: false }]); }
  if (!n || !sigue) F.escribe = false;
  pintaFaro();
}
function faroQuita(e, n){
  const l = temas(e), k = l.findIndex(t => t.n === n); if (k < 0 || !ponTemas(e, l.filter((t, j) => j !== k))) return; vib(); pintaFaro();
  toast(`«${n}» quitado`, 'trash-2', { label: 'Deshacer', run: () => { const x = S.entries.get(e.id), m = x && temas(x); if (!x || m.some(t => t.n === n)) return; m.splice(k, 0, l[k]); ponTemas(x, m); V3.render(); } });
}
function faroBorra(e){
  if (!canWrite()) { toast('Ahora no se puede guardar', 'cloud-off'); return; }
  vib([22]); S.entries.delete(e.id); removeEntryDoc(e.id); F.id = ''; F.edita = F.escribe = false; F.nuevo = !faros().length; faroAsoma();
  toast('Faro quitado', 'trash-2', { label: 'Deshacer', run: () => { e.updated = Date.now(); S.entries.set(e.id, e); saveEntry(e); F.id = e.id; F.nuevo = false; if (F.on) faroAsoma(); else V3.render(); } });
}
capaF.addEventListener('click', ev => {
  ev.stopPropagation(); const b = ev.target.closest('button'); if (!b || !F.on) return; const d = b.dataset, e = faroDe();
  if (d.ft !== undefined) { if (F.edita) { faroQuita(e, d.ft); return; } if (ponTemas(e, temas(e).map(t => t.n === d.ft ? { n: t.n, ok: !t.ok } : t))) { vib(faroLuz(e).lleno ? [22] : undefined); pintaFaro(); } }
  else if (d.fve) { vib(); F.id = d.fve; lsS(K_FARO, F.id); F.nuevo = F.edita = F.escribe = false; faroAsoma(); }
  else if (d.fluz) { if (faroGuarda(e, { cat: d.fluz })) { vib(); pintaFaro(); } }
  else if (d.fasig) faroCrea(d.fasig, d.fasig);
  else if (d.fir) { const s = d.fir; faroFuera(); openSubj(s); }
  else if (d.fa === 'sal') cierraFaro();
  else if (d.fa === 'edita') { vib(); F.edita = !F.edita; F.escribe = false; pintaFaro(); capaF.querySelector('.vscr').scrollTo({ top: 0, behavior: quieto() ? 'auto' : 'smooth' }); }
  else if (d.fa === 'tema') { vib(); faroEscribe(); }
  else if (d.fa === 'crea') faroCrea(capaF.querySelector('[data-fnom]').value, '');
  else if (d.fa === 'borra') faroBorra(e);
  else if (d.fa === 'nuevo') { vib(); F.nuevo = true; F.edita = F.escribe = false; faroAsoma(); const i = capaF.querySelector('[data-fnom]'); if (i) i.focus({ preventScroll: isDesk() }); }
});
capaF.addEventListener('change', ev => {
  const i = ev.target, e = faroDe(); if (!e || F.nuevo) return;
  if (i.dataset.fnombre) { const n = i.value.replace(/\s+/g, ' ').trim(); if (n) faroGuarda(e, { title: n }); else i.value = e.title; pintaFaro(); }
  else if (i.dataset.fdia) { faroGuarda(e, { day: i.value }); pintaFaro(); }
});
capaF.addEventListener('focusout', ev => { if (ev.target.dataset.ftema && F.escribe) faroAnade(ev.target, false); });
capaF.addEventListener('keydown', ev => {
  const i = ev.target; if (ev.key !== 'Enter' || ev.isComposing || !i.matches('input')) return; ev.preventDefault();
  if (i.dataset.ftema) faroAnade(i, true); else if (i.dataset.fnom) faroCrea(i.value, ''); else i.blur();
});
document.addEventListener('keydown', ev => {
  if (ev.key !== 'Escape' || !F.on || document.querySelector('.sheet.show,.dialog')) return; ev.preventDefault();
  if (F.escribe) { const i = capaF.querySelector('[data-ftema]'); if (i) i.value = ''; F.escribe = false; pintaFaro(); } else if (F.edita) { F.edita = false; pintaFaro(); } else cierraFaro();
});
// En el móvil, deslizar desde el borde vuelve al Inicio
let fsw = null;
capaF.addEventListener('touchstart', ev => { const t = ev.touches[0]; fsw = !isDesk() && t.clientX < 28 && ev.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null; }, { passive: true });
capaF.addEventListener('touchend', ev => { const s = fsw, t = ev.changedTouches[0]; fsw = null; if (s && t.clientX - s.x > 70 && Math.abs(t.clientY - s.y) < 60) cierraFaro(); }, { passive: true });
