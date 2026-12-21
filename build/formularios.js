/* ================= FORMULARIOS DE APUNTAR: gasto, presupuesto, por ver, compartidos y personas =================
   build.py mete este archivo dentro de v3.js (en la marca «FORMULARIOS»). Sustituyen a los del motor con el mismo
   nombre, así que también salen al editar desde los menús ···. Guardan lo mismo y con el mismo formato. */
const KB = window.visualViewport;
let hojaKb = null;   // formulario abierto: sube con el teclado del móvil
function subeKb(){
  if (!hojaKb || !KB) return;
  const tapa = isDesk() ? 0 : Math.round(root.getBoundingClientRect().height - KB.height - KB.offsetTop), kb = tapa > 100 && KB.scale < 1.05 ? tapa : 0;
  hojaKb.classList.toggle('kb', !!kb);
  hojaKb.style.setProperty('--kb', kb + 'px'); hojaKb.style.setProperty('--vh', Math.round(KB.height) + 'px');
}
if (KB) { KB.addEventListener('resize', subeKb); KB.addEventListener('scroll', subeKb); }

// La hoja: título con la imagen de la sección, contenido que se desliza y el botón de guardar siempre a mano.
// Si hay algo escrito, tocar fuera, la X o Esc preguntan antes de perderlo.
function hoja({ it, sub, tit, cuerpo, ok, estado = () => '', listo }){
  const el = sheet(`<div class="qfh"><img src="${secImg(it)}" alt=""><span class="qg"><span class="qs13 qell" style="display:block;margin:0">${esc(sub || it.name)}</span><b class="qft">${esc(tit)}</b></span><button type="button" class="qrb qp" data-fx="1" aria-label="Cerrar">${ic('x')}</button></div><div class="qfb">${cuerpo}</div><div class="qfp"><button type="button" class="qbtn qp" data-fok="1">${esc(ok)}</button></div>`, 'qsheet qform');
  const fondo = scrim, q = s => el.querySelector(s), qq = s => [...el.querySelectorAll(s)], go = q('[data-fok]');
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', tit);
  const foto = () => JSON.stringify([qq('input,textarea').map(x => x.value), estado()]);
  let ini = null, preguntando = false;
  const abierto = () => sh === el;
  const cerrar = () => { if (!abierto()) return; if (el.contains(document.activeElement)) document.activeElement.blur(); closeSheet(); };
  const salir = async () => {
    if (preguntando || !abierto()) return;
    if (ini !== null && foto() !== ini) { preguntando = true; const si = await confirmDialog({ title: '¿Salir sin guardar?', message: 'Se perderá lo que has escrito.', ok: 'Salir' }); preguntando = false; if (!si) return; }
    cerrar();
  };
  fondo.addEventListener('click', ev => { ev.stopImmediatePropagation(); salir(); }, true);
  const tecla = ev => {
    if (!abierto()) { document.removeEventListener('keydown', tecla, true); return; }
    if (ev.key === 'Escape' && !document.querySelector('.sheet.show,.dialog')) { ev.stopImmediatePropagation(); salir(); }
  };
  document.addEventListener('keydown', tecla, true);
  // en el ordenador, la barra lateral queda por encima: ir a otro sitio también cierra (y pregunta si hay algo escrito)
  const lado = ev => {
    if (!abierto()) { side.removeEventListener('click', lado, true); return; }
    if (ini !== null && foto() !== ini) { ev.stopPropagation(); ev.preventDefault(); salir(); } else cerrar();
  };
  side.addEventListener('click', lado, true);
  el.addEventListener('keydown', ev => {
    if (ev.key !== 'Enter' || ev.isComposing || !ev.target.matches('input')) return;
    ev.preventDefault(); const nx = ev.target.dataset.sig && q('#' + ev.target.dataset.sig);
    if (nx) nx.focus(); else if (isDesk()) go.click(); else ev.target.blur();
  });
  el.addEventListener('click', ev => {
    ev.stopPropagation();
    const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.fx) salir(); else if (b.dataset.fok && !b.disabled) listo();
  });
  hojaKb = el; subeKb();
  return { el, q, qq, go, cerrar, titulo: t => { q('.qft').textContent = t; el.setAttribute('aria-label', t); }, base: () => { ini = foto(); } };
}
const enfoca = i => { try { i.focus({ preventScroll: true }); } catch (e) {} };
const campo = (l, h, id = '') => `<div class="qfc1"${id ? ` id="${id}"` : ''}><div class="qfl">${l}</div>${h}</div>`;
const opcional = '<span class="qfo">opcional</span>';
const interruptor = (id, t, s) => `<button type="button" class="qrow qp" id="${id}" aria-pressed="false"><span class="qg"><span class="qt15" style="display:block">${t}</span><span class="qs13" style="display:block">${s}</span></span><span class="qtog"></span></button>`;
const marcaSw = (b, on) => { b.setAttribute('aria-pressed', String(on)); b.querySelector('.qtog').classList.toggle('on', on); };
const segm = (at, l) => `<div class="qseg">${l.map((t, i) => `<button type="button" data-${at}="${i}">${t}</button>`).join('')}</div>`;
const marcaSeg = (f, at, k) => f.qq(`[data-${at}]`).forEach(b => { const on = +b.dataset[at] === k; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
const azulejos = (at, l) => `<div class="qaz">${l.map(c => `<button type="button" class="qp" data-${at}="${c.k}" aria-pressed="false">${svg(c.i)}<span>${esc(c.s || c.n)}</span></button>`).join('')}</div>`;

// Importe grande, como la cifra de la sección
const importeH = (id, sig = '') => `<label class="qimp"><input id="${id}" type="text" inputmode="decimal" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="0" maxlength="13" aria-label="Importe en euros" enterkeyhint="${sig ? 'next' : 'done'}"${sig ? ` data-sig="${sig}"` : ''}><span>€</span></label>`;
function importe(i, cambia){
  const ancho = () => { const n = Math.max(1, i.value.length); i.style.width = (n + .15) + 'ch'; i.style.fontSize = n > 10 ? '34px' : n > 7 ? '44px' : ''; };
  i.addEventListener('input', () => { const v = i.value.replace(/[^\d.,]/g, ''); if (v !== i.value) i.value = v; ancho(); cambia(); });
  return { ancho, val: () => { const n = parseAmount(i.value); return n > 0 && n <= 1e9 ? n : 0; } };
}

// Fecha con un toque: hoy, ayer o el calendario del móvil
const fechaH = id => `<div class="qfd"><button type="button" class="qchip qp" data-fd="0">Hoy</button><button type="button" class="qchip qp" data-fd="-1">Ayer</button><label class="qchip qp">${ic('cal')}<span></span><input type="date" id="${id}" aria-label="Otro día"></label></div>`;
function fecha(f, id, dia, cambia = () => {}){
  const i = f.q('#' + id), box = i.closest('.qfd'), et = box.querySelector('label'), hoy = hoyS(), ayer = ymd(addDays(new Date(), -1));
  let sinAyer = false; i.value = dia;
  const val = () => YMD_RE.test(i.value) ? i.value : hoy;
  const pinta = () => {
    const v = val(), a = v === ayer && !sinAyer, otra = v !== hoy && !a, d = new Date(v + 'T12:00');
    box.querySelectorAll('[data-fd]').forEach(b => { const on = b.dataset.fd === '0' ? v === hoy : a; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
    box.querySelector('[data-fd="-1"]').hidden = sinAyer; et.classList.toggle('on', otra);
    et.querySelector('span').textContent = otra ? d.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short', ...(v.slice(0, 4) !== hoy.slice(0, 4) ? { year: 'numeric' } : {}) }) : 'Otro día';
  };
  box.addEventListener('click', ev => { const b = ev.target.closest('[data-fd]'); if (b) { vib(); i.value = b.dataset.fd === '0' ? hoy : ayer; pinta(); cambia(); } });
  i.addEventListener('click', () => { try { i.showPicker(); } catch (e) {} });
  ['input', 'change'].forEach(t => i.addEventListener(t, () => { pinta(); cambia(); }));
  pinta();
  return { val, fijo: v => { sinAyer = v; pinta(); } };
}

/* ---------- gasto, ingreso y fijo ---------- */
openMoneyForm = function({ id = null, inc = false, rep = false } = {}){
  if (!canWrite()) return;
  const fid = S.folder, it = S.home.items[fid]; if (!it || it.kind !== 'money') return;
  const ex = id ? S.entries.get(id) : null; if (id && !ex) return;
  const tpl = !!(ex && ex.rep), src = ex && ex.src && S.entries.has(ex.src) ? ex.src : '';
  const st = { inc: ex ? !!ex.inc : inc, cat: ex ? ex.cat : '', tocada: !!ex, rep: ex ? tpl : rep };
  const f = hoja({ it, tit: 'Gasto', ok: 'Guardar', estado: () => st, listo: guarda, cuerpo: `${segm('mt', ['Gasto', 'Ingreso'])}${importeH('fmA', 'fmT')}
    <div class="qfc1"><input class="qfield" id="fmT" maxlength="60" autocomplete="off" enterkeyhint="done" aria-label="Concepto"><div class="qchips qfs" id="fmS"></div></div>
    ${campo('Categoría', '<div id="fmC"></div>')}
    ${campo('<span id="fmDL"></span>', fechaH('fmD'))}
    ${ex ? '' : interruptor('fmR', 'Repetir cada mes', 'Alquiler, Spotify, el gimnasio…')}<p class="qfn1" id="fmN"></p>
    ${ex && ex.src ? `<p class="qfn1">Se apuntó solo por ser fijo. Lo que cambies aquí solo afecta a ${esc(monthName(ymOf(ex.day)))}.</p>` : ''}
    ${src ? `<button type="button" class="qrow qp" id="fmF"><span class="qg qt15">Cambiar el fijo de cada mes</span>${ic('right')}</button>` : ''}
    ${ex ? `<button type="button" class="qdel qp" id="fmX">${ic('trash')}${tpl ? 'Dejar de repetir' : 'Eliminar'}</button>` : ''}` });
  const A = f.q('#fmA'), T = f.q('#fmT'), sug = f.q('#fmS');
  A.value = ex ? amtInput(ex.amt) : ''; T.value = ex ? ex.title : '';
  const imp = importe(A, pinta), dia = fecha(f, 'fmD', ex ? ex.day : hoyS(), pinta);
  // lo que sueles apuntar: rellena el concepto, la categoría y el importe
  let hist = new Map(), top = [];
  const lista = () => {
    hist = new Map();
    for (const e of moneyList(fid)) { if (!!e.inc !== st.inc || !e.title.trim()) continue; const k = norm(e.title.trim()), o = hist.get(k); if (!o) hist.set(k, { e, n: 1 }); else { o.n++; if (e.created > o.e.created) o.e = e; } }
    top = ex ? [] : [...hist.values()].sort((a, b) => b.n - a.n || b.e.created - a.e.created).slice(0, 8);
    sug.hidden = !top.length; sug.innerHTML = top.map((o, i) => `<button type="button" class="qchip qp" data-ms="${i}">${esc(o.e.title.trim())}</button>`).join('');
    f.q('#fmC').innerHTML = azulejos('mc', st.inc ? ICATS : CATS);
  };
  function pinta(){
    const a = imp.val(), que = st.inc ? 'ingreso' : 'gasto', dd = +dia.val().slice(8);
    f.titulo(ex ? (tpl ? 'Editar fijo' : 'Editar ' + que) : st.rep ? cap(que) + ' fijo' : 'Nuevo ' + que);
    f.go.textContent = ex ? 'Guardar' : a ? `Añadir ${money(a)}` : `Añadir ${que}`; f.go.disabled = !a;
    marcaSeg(f, 'mt', st.inc ? 1 : 0);
    f.qq('[data-mc]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mc === st.cat)));
    T.placeholder = st.inc ? `Concepto, como «Paga de ${monthName(curYM())}»` : 'Concepto, como «Mercadona»';
    f.q('#fmDL').textContent = st.rep ? 'Primera vez' : 'Fecha';
    const r = f.q('#fmR'); if (r) marcaSw(r, st.rep);
    const n = f.q('#fmN'); n.hidden = !st.rep; n.textContent = `Se apuntará solo el día ${dd} de cada mes${dd > 28 ? ' (o el último, si el mes es más corto)' : ''}.`;
  }
  T.addEventListener('input', () => { if (st.tocada) return; const o = hist.get(norm(T.value.trim())); if (o && o.e.cat) { st.cat = o.e.cat; pinta(); } });
  f.el.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.mt) { const v = d.mt === '1'; if (v === st.inc) return; vib(); st.inc = v; if (!(v ? ICATS : CATS).some(c => c.k === st.cat)) { st.cat = ''; st.tocada = false; } lista(); pinta(); }
    else if (d.mc) { vib(); st.cat = st.cat === d.mc ? '' : d.mc; st.tocada = !!st.cat; pinta(); }
    else if (d.ms) { const o = top[+d.ms]; vib(); T.value = o.e.title.trim(); st.cat = o.e.cat; st.tocada = true; if (!imp.val()) { A.value = amtInput(o.e.amt); imp.ancho(); } pinta(); }
    else if (b.id === 'fmR') { vib(); st.rep = !st.rep; dia.fijo(st.rep); pinta(); }
    else if (b.id === 'fmF') { vib(); S.folder = fid; openMoneyForm({ id: src }); }
    else if (b.id === 'fmX') { f.cerrar(); setTimeout(() => askDeleteMoney(id), 200); }
  });
  function guarda(){
    const amt = imp.val(); if (!amt || !canWrite()) return;
    const title = T.value.trim().slice(0, 60), cat = st.cat || (st.inc ? 'otros_i' : 'otros'), day = dia.val(), now = Date.now(), inc = st.inc ? 1 : 0;
    if (ex) {
      const e = S.entries.get(id); if (!e) { f.cerrar(); toast('Ese movimiento ya no existe', 'info'); return; }
      Object.assign(e, { title, amt, cat, inc, day, updated: now }); saveEntry(e);
      if (e.rep) {   // el fijo cambia desde este mes; los meses pasados se quedan como estaban
        const cm = curYM();
        for (const x of folderEntries(e.folder)) if (x.src === e.id && ymOf(x.day) >= cm) { Object.assign(x, { title, amt, cat, inc, day: recurDay(day, ymOf(x.day)), updated: now }); saveEntry(x); }
        ensureRecurring();
      }
    } else {
      const e = { id: newId(), folder: fid, title, body: '', pos: 0, created: now, updated: now, done: 0, amt, cat, inc, day, rep: st.rep ? 1 : 0, src: '', upto: '' };
      S.entries.set(e.id, e); saveEntry(e); if (e.rep) ensureRecurring();
      const ym = e.rep && ymOf(day) < curYM() ? curYM() : ymOf(day), c = cur(); S.moneyMonth = ym;
      if (c.v === 'sec' && c.id === fid) c.ym = ym;   // enseña el mes donde ha ido
    }
    f.cerrar(); vib([14, 60, 24]); scheduleRender(); refresh();
    toast(ex ? 'Guardado' : st.rep ? 'Se apuntará solo cada mes' : inc ? 'Ingreso apuntado' : 'Gasto apuntado', 'check');
  }
  lista(); if (st.rep) dia.fijo(true); imp.ancho(); pinta(); f.base();
  if (!ex) enfoca(A);
};

openBudgetForm = function(fid){
  if (!canWrite()) return;
  const it = S.home.items[fid]; if (!it || it.kind !== 'money') return;
  const past = [...monthTotals(fid).entries()].filter(([m, v]) => m < curYM() && v.s > 0).sort((a, b) => a[0] < b[0] ? 1 : -1).slice(0, 3);
  const media = past.length ? Math.round(past.reduce((s, [, v]) => s + v.s, 0) / past.length / 100) * 100 : 0;
  const f = hoja({ it, tit: 'Presupuesto del mes', ok: 'Guardar', listo: () => { const n = imp.val(); if (n) pon(n, 'Presupuesto guardado'); }, cuerpo: `<p class="qfn1" style="text-align:center">Lo máximo que quieres gastar cada mes</p>${importeH('fbA')}<p class="qfn1" id="fbD" style="text-align:center"></p>
    ${media ? `<button type="button" class="qrow qp" id="fbM"><span class="qg"><span class="qt15" style="display:block">Usar ${esc(money0(media))}</span><span class="qs13" style="display:block">${past.length === 1 ? 'Lo que gastaste el último mes apuntado' : `Tu media de los últimos ${past.length} meses`}</span></span>${ic('right')}</button>` : ''}
    ${it.budget ? `<button type="button" class="qdel qp" id="fbX">${ic('trash')}Quitar presupuesto</button>` : ''}` });
  const A = f.q('#fbA'), imp = importe(A, pinta);
  A.value = it.budget ? amtInput(it.budget) : '';
  function pinta(){ const n = imp.val(); f.go.disabled = !n; f.q('#fbD').textContent = n ? `Unos ${money(Math.floor(n / daysIn(curYM())))} al día` : 'Verás cuánto te queda y cuánto puedes gastar al día.'; }
  function pon(v, t){ if (!canWrite() || !S.home.items[fid]) return; S.home.items[fid].budget = v; saveHome(); f.cerrar(); vib([14, 60, 24]); scheduleRender(); refresh(); toast(t, 'check'); }
  f.el.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; if (b.id === 'fbX') pon(0, 'Presupuesto quitado'); if (b.id === 'fbM') { vib(); A.value = amtInput(media); imp.ancho(); pinta(); } });
  imp.ancho(); pinta(); f.base(); enfoca(A);
};

/* ---------- por ver ---------- */
const DONDE = { libro: ['Autor', 'Isaac Asimov', 'Fundación'], curso: ['De quién o dónde', 'YouTube, Coursera…', 'Curso de IA'], podcast: ['De quién o dónde', 'Spotify', 'Nadie sabe nada'], video: ['De quién o dónde', 'YouTube', 'Cómo funciona un motor'], juego: ['Plataforma', 'PS5', 'Zelda'], serie: ['Dónde verlo', 'Netflix, HBO…', 'Severance'], peli: ['Dónde verlo', 'Netflix, cine…', 'Oppenheimer'], otro: ['Dónde', 'Un sitio, una web…', 'Exposición de Velázquez'] };
openMediaForm = function(id = null){
  if (!canWrite()) return;
  const fid = S.folder, it = S.home.items[fid], ex = id ? S.entries.get(id) : null; if (!it || (id && !ex)) return;
  const st = { cat: ex ? mediaType(ex.cat).k : 'peli', state: ex ? ex.dow || 0 : S.mediaTab || 0, rate: ex ? Math.min(5, ex.goal || 0) : 0 }, mas = !!(ex && (ex.url || ex.body));
  const f = hoja({ it, tit: ex ? 'Editar' : 'Apuntar algo', ok: ex ? 'Guardar' : 'Añadir', estado: () => st, listo: guarda, cuerpo: `<input class="qfield qfgr" id="fvT" maxlength="120" autocomplete="off" enterkeyhint="next" data-sig="fvB" aria-label="Título">
    ${campo('Qué es', azulejos('vc', MEDIA_T))}
    ${campo(`<span id="fvL"></span>${opcional}`, '<input class="qfield" id="fvB" maxlength="80" autocomplete="off" enterkeyhint="done">')}
    ${campo('Cómo va', segm('vs', MEDIA_ST))}
    ${campo(`Tu nota${opcional}`, `<div class="qest">${[1, 2, 3, 4, 5].map(i => `<button type="button" class="qp" data-vr="${i}" aria-label="${i} de 5">${svg('star')}</button>`).join('')}</div>`, 'fvN')}
    <button type="button" class="qrow qghost qp" id="fvM"${mas ? ' hidden' : ''}>${ic('plus')}Enlace o apuntes</button>
    <div class="qstack" id="fvE"${mas ? '' : ' hidden'}><input class="qfield" id="fvU" type="url" inputmode="url" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Enlace" aria-label="Enlace"><textarea class="qfield" id="fvA" rows="3" maxlength="4000" placeholder="Quién te lo recomendó, qué te pareció…" aria-label="Apuntes"></textarea></div>
    ${ex ? `<button type="button" class="qdel qp" id="fvX">${ic('trash')}Eliminar</button>` : ''}` });
  const T = f.q('#fvT'), B = f.q('#fvB'), U = f.q('#fvU'), N = f.q('#fvA');
  if (ex) { T.value = ex.title; B.value = ex.subj; U.value = ex.url; N.value = ex.body; }
  const pinta = () => {
    const [l, d, t] = DONDE[st.cat] || DONDE.otro;
    f.q('#fvL').textContent = l; B.placeholder = d; B.setAttribute('aria-label', l); T.placeholder = `Título, como «${t}»`;
    f.qq('[data-vc]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.vc === st.cat)));
    marcaSeg(f, 'vs', st.state); f.q('#fvN').hidden = st.state !== 2;
    f.qq('[data-vr]').forEach(b => { b.classList.toggle('on', +b.dataset.vr <= st.rate); b.setAttribute('aria-pressed', String(+b.dataset.vr === st.rate)); });
    f.go.disabled = !T.value.trim();
  };
  T.addEventListener('input', pinta);
  f.el.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.vc) { vib(); st.cat = d.vc; pinta(); }
    else if (d.vs) { vib(); st.state = +d.vs; pinta(); }
    else if (d.vr) { vib(); st.rate = st.rate === +d.vr ? 0 : +d.vr; pinta(); }
    else if (b.id === 'fvM') { vib(); b.hidden = true; f.q('#fvE').hidden = false; enfoca(U); f.q('#fvE').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
    else if (b.id === 'fvX') { f.cerrar(); setTimeout(() => askDeleteEntry(id), 200); }
  });
  function guarda(){
    const title = T.value.replace(/\s+/g, ' ').trim().slice(0, 120); if (!title || !canWrite()) return;
    const url = U.value.trim() ? safeUrl(U.value) : '';
    if (U.value.trim() && !url) { toast('Ese enlace no parece válido', 'info'); enfoca(U); return; }
    const now = Date.now(), e = ex && S.entries.get(id) || cleanEntry(newId(), { folder: fid, created: now }), antes = e.dow || 0;
    Object.assign(e, { title, cat: st.cat, subj: B.value.trim().slice(0, 80), url, body: N.value.trim(), dow: st.state, goal: st.state === 2 ? st.rate : 0, done: st.state === 2 ? (antes === 2 && e.done ? e.done : now) : 0, updated: now });
    S.entries.set(e.id, e); saveEntry(e); S.mediaTab = st.state;
    f.cerrar(); vib([14, 60, 24]); scheduleRender(); refresh(); toast(ex ? 'Guardado' : 'Apuntado', 'check');
  }
  pinta(); f.base(); if (!ex) enfoca(T);
};

/* ---------- gastos compartidos ---------- */
openSplitForm = function(id = null){
  if (!canWrite()) return;
  const fid = S.folder, it = S.home.items[fid], ex = id ? S.entries.get(id) : null; if (!it || (id && !ex)) return;
  const mem = splitMembers(it); if (mem.length < 2) { splitPeople(fid, () => { S.folder = fid; openSplitForm(); }); return; }
  const st = { payer: ex && mem.includes(ex.subj) ? ex.subj : ME, parts: ex ? [...splitParts(ex, mem)] : [...mem], mine: false }, fin = ofKind('money')[0];
  const gente = at => `<div class="qgen">${mem.map((m, i) => `<button type="button" class="qp" data-${at}="${i}">${avatar(m)}<span class="qell">${esc(m)}</span>${at === 'sq' ? '<small></small>' : ''}</button>`).join('')}</div>`;
  const f = hoja({ it, tit: ex ? 'Editar gasto' : 'Nuevo gasto', ok: 'Guardar', estado: () => st, listo: guarda, cuerpo: `${importeH('fsA', 'fsT')}
    <input class="qfield" id="fsT" maxlength="60" autocomplete="off" enterkeyhint="done" placeholder="Concepto, como «Compra del súper»" aria-label="Concepto">
    ${campo('Quién pagó', gente('sp'))}
    ${campo('Entre quiénes<span class="qfo" id="fsE"></span>', gente('sq'))}
    ${campo('Fecha', fechaH('fsD'))}
    ${!ex && fin ? interruptor('fsM', `Apuntar mi parte en ${esc(fin.name)}`, 'Así cuenta en tu gasto del mes') : ''}
    ${ex ? `<button type="button" class="qdel qp" id="fsX">${ic('trash')}Eliminar</button>` : ''}` });
  const A = f.q('#fsA'), T = f.q('#fsT');
  A.value = ex ? amtInput(ex.amt) : ''; T.value = ex ? ex.title : '';
  const imp = importe(A, pinta), dia = fecha(f, 'fsD', ex && ex.day ? ex.day : hoyS());
  const partes = () => mem.filter(m => st.parts.includes(m));
  function pinta(){
    const a = imp.val(), p = partes(), sh = a ? splitShares(a, p) : [];
    f.qq('[data-sp]').forEach(b => b.setAttribute('aria-pressed', String(mem[+b.dataset.sp] === st.payer)));
    f.qq('[data-sq]').forEach(b => { const k = p.indexOf(mem[+b.dataset.sq]); b.setAttribute('aria-pressed', String(k >= 0)); b.querySelector('small').textContent = k < 0 ? 'No' : a ? money(sh[k]) : 'Sí'; });
    f.q('#fsE').textContent = p.length === mem.length ? 'entre todos' : p.length === 1 ? 'solo ' + p[0] : 'entre ' + p.length;
    const s = f.q('#fsM'); if (s) { s.hidden = !p.includes(ME); marcaSw(s, st.mine); s.querySelector('.qs13').textContent = a && p.includes(ME) ? `${money(sh[p.indexOf(ME)])} más en tu gasto del mes` : 'Así cuenta en tu gasto del mes'; }
    f.go.textContent = ex ? 'Guardar' : a ? `Añadir ${money(a)}` : 'Añadir gasto'; f.go.disabled = !a;
  }
  f.el.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.sp) { vib(); st.payer = mem[+d.sp]; pinta(); }
    else if (d.sq) { const m = mem[+d.sq]; if (!st.parts.includes(m)) st.parts.push(m); else if (st.parts.length > 1) st.parts = st.parts.filter(x => x !== m); else { toast('Tiene que quedar alguien', 'info'); return; } vib(); pinta(); }
    else if (b.id === 'fsM') { vib(); st.mine = !st.mine; pinta(); }
    else if (b.id === 'fsX') { f.cerrar(); setTimeout(() => askDeleteEntry(id), 200); }
  });
  function guarda(){
    const amt = imp.val(), p = partes(); if (!amt || !p.length || !canWrite()) return;
    const now = Date.now(), title = T.value.replace(/\s+/g, ' ').trim().slice(0, 60) || 'Gasto', mia = !ex && st.mine && fin && p.includes(ME);
    const e = ex && S.entries.get(id) || cleanEntry(newId(), { folder: fid, created: now });
    Object.assign(e, { title, amt, subj: st.payer, hours: p.length === mem.length ? '' : p.join(','), day: dia.val(), inc: 0, updated: now });
    S.entries.set(e.id, e); saveEntry(e);
    if (mia) { const m = cleanEntry(newId(), { folder: fin.id, title: `${title} (mi parte)`, amt: splitShares(amt, p)[p.indexOf(ME)], cat: 'otros', day: e.day, created: now, updated: now }); S.entries.set(m.id, m); saveEntry(m); }
    f.cerrar(); vib([14, 60, 24]); scheduleRender(); refresh(); toast(ex ? 'Guardado' : mia ? `Apuntado, y tu parte en ${fin.name}` : 'Gasto apuntado', 'check');
  }
  imp.ancho(); pinta(); f.base(); if (!ex) enfoca(A);
};

// Personas: lista y campo para añadir. Vale para una sección que ya existe y para crearla.
const genteH = id => `<div class="qadp"><input class="qfield" id="${id}" maxlength="120" placeholder="Nombre" autocomplete="off" autocapitalize="words" enterkeyhint="done" aria-label="Nombre de la persona"><button type="button" class="qrb qp qok" data-pm="1" aria-label="Añadir persona">${ic('plus')}</button></div><div class="qpls"></div>`;
function gente(el, id, { lee, pon, usado = () => false }){
  const I = el.querySelector('#' + id), L = el.querySelector('.qpls');
  const pinta = () => { L.innerHTML = [ME, ...lee()].map(n => `<span class="qchip">${esc(n)}${n === ME ? '' : `<button type="button" data-pq="${esc(n)}" aria-label="Quitar a ${esc(n)}">${ic('x')}</button>`}</span>`).join(''); };
  const mete = () => {   // false si lo escrito no se ha podido añadir
    const ns = I.value.split(/[,\n]/).map(cleanName).filter(Boolean); if (!ns.length) { I.value = ''; return true; }
    const l = cleanPeople([...lee(), ...ns]); if (l.length === lee().length) { toast(l.length >= 12 ? 'Como mucho, 12 personas' : 'Ese nombre ya está', 'info'); return false; }
    if (pon(l) === false) return false; I.value = ''; vib(); pinta(); return true;
  };
  I.addEventListener('keydown', ev => { if (ev.key === 'Enter' && !ev.isComposing) { ev.preventDefault(); ev.stopPropagation(); mete(); } });
  el.addEventListener('pointerdown', ev => { if (ev.target.closest('[data-pm]')) ev.preventDefault(); });   // no cierra el teclado
  el.addEventListener('click', ev => {
    const b = ev.target.closest('[data-pm],[data-pq]'); if (!b) return;
    if (b.dataset.pm) { if (I.value.trim()) mete(); enfoca(I); return; }
    const n = b.dataset.pq; if (usado(n)) { toast(`${n} aparece en algún gasto: no se puede quitar`, 'info'); return; }
    if (pon(lee().filter(x => x !== n)) !== false) { vib(); pinta(); }
  });
  pinta(); return { mete, I };
}
splitPeople = function(fid, luego){
  if (!canWrite()) return;
  const it = S.home.items[fid]; if (!it) return;
  const lee = () => (S.home.items[fid] || {}).people || [];
  const f = hoja({ it, tit: 'Personas', ok: 'Listo', listo: () => { if (!g.mete()) return; f.cerrar(); if (luego && lee().length) setTimeout(luego, 200); }, cuerpo: `${genteH('fpN')}<p class="qfn1">Tú ya estás. Quien aparece en algún gasto no se puede quitar.</p>` });
  const g = gente(f.el, 'fpN', { lee, pon: l => { if (!canWrite() || !S.home.items[fid]) return false; S.home.items[fid].people = l; saveHome(); scheduleRender(); refresh(); }, usado: n => ents(fid).some(e => e.subj === n || e.room === n || (e.hours && e.hours.split(',').includes(n))) });
  f.base(); if (!lee().length) enfoca(g.I);
};
