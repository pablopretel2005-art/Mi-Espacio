/* ===================== Mi espacio · versión 3: la carrocería nueva =====================
   Todo lo de aquí dibuja la app nueva encima del motor de siempre (S, saveEntry, saveHome,
   toggleTodo, openMoneyForm…). Los datos y su formato no cambian. Lo que todavía no tiene
   pantalla propia (notas, horario, por ver, gastos compartidos…) se abre con las pantallas
   del motor, ya con el estilo nuevo, dentro del mismo marco. */
var V3 = null;
(function(){
const R = 'IMGROOT/';
const im = n => `${R}img/${n}.webp`;
const ic = (n, st = '') => `<svg class="ni" viewBox="0 0 24 24" aria-hidden="true"${st ? ` style="${st}"` : ''}>${QI[n] || ''}</svg>`;
const QI = {
  home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>', plus: '<path d="M12 5v14M5 12h14"/>',
  set: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  back: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>', up: '<path d="m18 15-6-6-6 6"/>', down: '<path d="m6 9 6 6 6-6"/>',
  more: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
  doc: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/>',
  copy: '<rect x="8" y="8" width="14" height="14" rx="3"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  check: '<path d="M20 6 9 17l-5-5"/>', minus: '<path d="M5 12h14"/>', clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  arrow: '<path d="M5 12h14M12 5l7 7-7 7"/>', grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M19 10v1a7 7 0 0 1-14 0v-1M12 18v4"/>', trash: '<path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
  pin: '<path d="M12 17v5M9 10.8a2 2 0 0 1-1.1 1.8l-1.8.9A2 2 0 0 0 5 15.2V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.8a2 2 0 0 0-1.1-1.8l-1.8-.9A2 2 0 0 1 15 10.8V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/>',
  edit: '<path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>', ext: '<path d="M7 17 17 7M8 7h9v9"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>',
};
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DIAS = ['Do', 'Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá'];
const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
const hoyS = () => todayStr();
const dHasta = s => Math.round((new Date(s + 'T12:00') - new Date(hoyS() + 'T12:00')) / 864e5);
const cuando = s => { if (!s) return ''; const n = dHasta(s); return n === 0 ? 'Hoy' : n === 1 ? 'Mañana' : n === -1 ? 'Ayer' : n < 0 && n > -7 ? `Hace ${-n} días` : n > 0 && n < 7 ? cap(new Date(s + 'T12:00').toLocaleDateString('es-ES', { weekday: 'long' })) : new Date(s + 'T12:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }); };
const lsG = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } };
const lsS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

/* ---------- imágenes de cristal ---------- */
// Colores de siempre (los de tu web) → carpeta de cristal de Gemini
const FOLD_OF = { cielo: 'azul', menta: 'verde', arena: 'amarillo', melocoton: 'naranja', lila: 'granate', rosa: 'roja', salvia: 'verde-oscuro', lavanda: 'azul-oscuro' };
const FOLD_KEYS = ['cielo', 'menta', 'arena', 'melocoton', 'lila', 'rosa', 'salvia', 'lavanda'];
const carpeta = col => im('carpetas/carpeta-' + (FOLD_OF[col] || 'azul'));
const IC3D = { inbox: 'iconos/bandeja', archive: 'iconos/bandeja', 'notepad-pen': 'iconos/libreta', 'notebook-pen': 'iconos/libreta', 'sticky-note': 'iconos/libreta', 'file-text': 'iconos/libreta', 'book-open': 'iconos/libreta', notebook: 'iconos/libreta', 'notepad-text': 'iconos/libreta', clipboard: 'iconos/libreta', 'clipboard-list': 'iconos/libreta', 'graduation-cap': 'iconos/birrete', school: 'iconos/birrete', wallet: 'iconos/cartera', 'piggy-bank': 'iconos/cartera', 'credit-card': 'iconos/cartera', banknote: 'iconos/cartera', euro: 'iconos/cartera', bell: 'iconos/campana', 'message-circle': 'iconos/bocadillo', copy: 'iconos/bocadillo', quote: 'iconos/bocadillo', plane: 'iconos/maleta', briefcase: 'iconos/maleta', tent: 'iconos/maleta', 'settings-2': 'iconos/ajustes', calendar: 'iconos/calendario', 'calendar-days': 'iconos/calendario', clock: 'iconos/calendario', flame: 'estados/brote-3', leaf: 'estados/brote-3', 'list-checks': 'iconos/campana', 'list-todo': 'iconos/campana', 'square-check': 'estados/hecho', check: 'estados/hecho', shirt: 'carpetas/carpeta-granate', folder: 'carpetas/carpeta-azul', 'folder-open': 'carpetas/carpeta-azul' };
const dark = () => !document.documentElement.classList.contains('light');
// Cada icono de cristal existe en 8 colores: el color de la sección elige cuál
const ICOL = { cielo: 'azul', menta: 'verde', arena: 'amarillo', melocoton: 'naranja', lila: 'granate', rosa: 'rojo', salvia: 'verde-oscuro', lavanda: 'azul-oscuro' };
const COLORABLE = { 'iconos/bandeja': 'bandeja', 'iconos/libreta': 'libreta', 'iconos/birrete': 'birrete', 'iconos/cartera': 'cartera', 'iconos/campana': 'campana', 'iconos/bocadillo': 'bocadillo', 'iconos/maleta': 'maleta', 'iconos/ajustes': 'ajustes', 'iconos/calendario': 'calendario', 'estados/hecho': 'check', 'iconos/piedra': 'piedra' };
const tinted = (k, col) => COLORABLE[k] && ICOL[col] ? im(`iconos/color/${COLORABLE[k]}-${ICOL[col]}`) : im(k);
function secImg(it){
  if (!it) return im('carpetas/carpeta-azul');
  if (it.id === 'bandeja') return tinted('iconos/bandeja', it.color);
  if (it.icon === 'house') return it.color && ICOL[it.color] ? im(`iconos/color/casa-${ICOL[it.color]}`) : im(dark() ? 'iconos/casa-oscuro' : 'iconos/casa');
  const k = IC3D[it.icon];
  if (k) return k.startsWith('carpetas/') && it.color ? carpeta(it.color) : tinted(k, it.color);
  const kk = ({ notes: 'iconos/libreta', list: 'iconos/campana', money: 'iconos/cartera', copy: 'iconos/bocadillo', uni: 'iconos/birrete', cal: 'iconos/calendario', dir: 'iconos/maleta' })[it.kind];
  if (kk && it.color) return tinted(kk, it.color);
  return it.color ? carpeta(it.color) : im(({ notes: 'iconos/libreta', list: 'iconos/campana', money: 'iconos/cartera', habits: 'estados/brote-3', copy: 'iconos/bocadillo', uni: 'iconos/birrete', cal: 'iconos/calendario', media: 'carpetas/carpeta-naranja', split: 'iconos/cartera', dir: 'iconos/maleta', group: 'carpetas/carpeta-azul', link: 'carpetas/carpeta-verde' })[it.kind] || 'carpetas/carpeta-azul');
}

/* ---------- ajustes de este aparato ---------- */
const TELAS = [['cuadros-azules', 'Cuadros azules'], ['pana-azul', 'Pana marino'], ['cuadros-oscuros', 'Cuadros oscuros'], ['lino', 'Lino beige'], ['pana-gris', 'Pana gris'], ['punto-verde', 'Punto verde'], ['fieltro', 'Fieltro granate']];
const K_LOOK = 'miespacio.v3.look', K_WZ = 'miespacio.widgets.v1', K_VIB = 'miespacio.vibrar.v1', K_DEV = 'miespacio.dispositivo.v1';
const look = () => Object.assign({ telaC: 'lino', telaO: 'cuadros-oscuros', blur: 22 }, lsG(K_LOOK, {}));
const vibOn = () => lsG(K_VIB, true) !== false;
const devPref = () => lsG(K_DEV, 'auto');
const mqDesk = window.matchMedia('(min-width: 900px)');
const isDesk = () => devPref() === 'ordenador' || (devPref() === 'auto' && mqDesk.matches);

/* ---------- vibración: Android vibra; en el iPhone, el toque del interruptor del sistema ---------- */
let hapL = null;
try { const i = document.createElement('input'); i.type = 'checkbox'; i.setAttribute('switch', ''); i.id = 'qhap'; const l = document.createElement('label'); l.htmlFor = 'qhap'; const w = document.createElement('div'); w.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;pointer-events:none'; w.append(i, l); document.body.append(w); hapL = l; } catch (e) {}
function vib(p = [10]){ if (!vibOn()) return; try { if (navigator.vibrate) { navigator.vibrate(p); return; } } catch (e) {} try { hapL && hapL.click(); } catch (e) {} }

/* ---------- estructura ---------- */
const root = document.createElement('div'); root.className = 'q'; root.id = 'q';
root.innerHTML = `<div class="qf" id="qf"><div class="qtela" id="qtela"></div><div class="qvelo"></div><aside class="qside" id="qside"></aside><div class="qmain" id="qmain"><div class="qview" id="qview"></div></div><div id="qold"><div class="qbg" id="qbg"></div><div class="qbv"></div></div><nav class="qnav" id="qnav"></nav></div>`;
document.body.prepend(root);
// Alto real de la pantalla: en el iPhone, como app de la pantalla de inicio, 100vh se queda corto
// (le resta la barra de estado) y dejaba una franja negra abajo. Se mide y se ajusta a mano.
function fitH(){ let h = window.innerHeight; try { if (navigator.standalone || matchMedia('(display-mode: standalone)').matches) h = Math.max(h, matchMedia('(orientation: landscape)').matches ? Math.min(window.screen.width, window.screen.height) : Math.max(window.screen.width, window.screen.height)); } catch (e) {} if (!(h > 100)) h = window.innerHeight || document.documentElement.clientHeight; document.documentElement.style.setProperty('--qvh', h + 'px'); }
fitH(); window.addEventListener('resize', fitH); window.addEventListener('orientationchange', () => setTimeout(fitH, 300));
if (window.visualViewport) visualViewport.addEventListener('resize', fitH);
const $q = s => root.querySelector(s), $$q = s => [...root.querySelectorAll(s)];
const view = $q('#qview'), nav = $q('#qnav'), side = $q('#qside'), oldBox = $q('#qold');
oldBox.append($('#app'));
let stack = [{ v: 'inicio' }], wzEdit = false, crearOn = false, query = '', oldOn = false, oldNote = false;
const cur = () => stack[stack.length - 1];

function applyLook(){
  const L = look(), dk = dark();
  const url = `url(${im('telas/' + (dk ? L.telaO : L.telaC))})`;
  $q('#qtela').style.backgroundImage = url; $q('#qbg').style.backgroundImage = url;
  root.style.setProperty('--qblur', L.blur + 'px');
  document.documentElement.style.setProperty('--qblur', L.blur + 'px');
  root.classList.toggle('qd', isDesk());
  document.documentElement.classList.toggle('qdesk', isDesk());
  const tc = document.querySelector('meta[name="theme-color"]'); if (tc) tc.content = '#000000';
}

/* ---------- datos (del motor) ---------- */
const items = () => S.home.order.flatMap(id => { const it = S.home.items[id]; return !it ? [] : it.kind === 'group' ? [it, ...(it.children || []).map(c => S.home.items[c]).filter(Boolean)] : [it]; });
const topItems = () => S.home.order.map(id => S.home.items[id]).filter(Boolean);
const ofKind = k => items().filter(it => it.kind === k);
const ents = fid => folderEntries(fid);
const rems = () => ofKind('list').flatMap(it => ents(it.id));
const remDay = e => e.day || hoyS();
const pend = () => rems().filter(e => !e.done);
const notesIn = (fid, sub) => ents(fid).filter(e => !e.t && (sub === undefined || effSub(e) === sub)).sort((a, b) => (b.rep || 0) - (a.rep || 0) || b.updated - a.updated);
const subsIn = (fid, parent = '') => ents(fid).filter(e => isSub(e) && effSub(e) === parent).sort((a, b) => (a.pos || 0) - (b.pos || 0) || a.created - b.created);
const countOf = it => it.kind === 'list' ? ents(it.id).filter(e => !e.done && remDay(e) <= hoyS()).length : it.kind === 'group' ? (it.children || []).length : hasEntries(it.kind) ? ents(it.id).filter(e => !isSub(e)).length : 0;
function mkEntry(o){
  if (!canWrite()) { toast('Ahora no se puede guardar', 'cloud-off'); return null; }
  const now = Date.now(); let min = 0; for (const e of ents(o.folder)) if (e.pos < min) min = e.pos;
  const e = cleanEntry(newId(), { created: now, updated: now, pos: min - 1000, ...o });
  S.entries.set(e.id, e); saveEntry(e); scheduleRender(); return e;
}

/* ---------- navegación ---------- */
function exitOld(){ if (!oldOn) return; oldNote = false; try { if (Editor.id) closeNote(true); } catch (e) {} try { if (G.id) closeGroup(); if (S.folder) closeFolder(); } catch (e) {} oldOn = false; oldBox.classList.remove('on'); nav.classList.remove('hide'); }
function go(v, how = 'push'){ exitOld(); crearClose(); if (isDesk()) { stack = v.v === 'sec' || v.root ? [v] : [...stack, v]; draw('fade'); } else { stack.push(v); draw(how); } }
function back(){ if (stack.length > 1) { stack.pop(); draw(isDesk() ? 'fade' : 'pop'); } }
function tab(v){ exitOld(); wzEdit = false; crearClose(); stack = [{ v }]; S.folder = null; draw('fade'); }
function open(id){
  const it = S.home.items[id]; if (!it) return; vib();
  if (it.kind === 'link') { const u = safeUrl(it.url); if (u) { const a = document.createElement('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener'; a.click(); } return; }
  if (it.kind === 'group') { exitOld(); if (isDesk()) { stack = [{ v: 'grp', id }]; draw('fade'); } else go({ v: 'grp', id }); return; }
  if (it.kind === 'cal') { const u = ofKind('uni')[0]; if (u) open(u.id); return; }
  if (!['notes', 'list', 'money', 'habits', 'copy', 'uni'].includes(it.kind)) { openOld(() => openFolder(id)); return; }
  exitOld();
  if (isDesk()) { stack = [{ v: 'sec', id }]; draw('fade'); } else go({ v: 'sec', id });
}
function openSub(fid, sub){ vib(); exitOld(); if (isDesk()) { stack = [{ v: 'sec', id: fid }, { v: 'sec', id: fid, sub }]; draw('fade'); } else go({ v: 'sec', id: fid, sub }); }
// Pantallas del motor (nota, horario…) dentro del marco
function openOld(fn){
  crearClose(); oldOn = true; oldBox.classList.add('on'); nav.classList.add('hide');
  try { fn(); } catch (e) { console.error(e); }
}
function closeOld(){
  if (!oldOn) return; oldOn = false; oldNote = false; oldBox.classList.remove('on'); nav.classList.remove('hide');
  const c = cur(); S.folder = c.v === 'sec' ? c.id : null; draw('stay');
}
function openNote(id){
  const e = S.entries.get(id); if (!e) return; vib();
  oldNote = true;
  openOld(() => { openFolder(e.folder); if (S.home.items[e.folder] && S.home.items[e.folder].kind === 'notes') S.sub = effSub(e); Editor.open(id); });
}
function newNoteIn(fid, sub = '', subj = ''){
  if (!canWrite()) return; vib(); oldNote = true;
  openOld(() => { openFolder(fid); S.sub = sub || ''; newNote(); });
}
function oldAdd(fid){ S.folder = fid; const it = S.home.items[fid]; S.moneyMonth = curYM(); try { renderFolder(); } catch (e) {} $('#fAdd').click(); }

/* ---------- dibujar ---------- */
function draw(how){
  applyLook();
  const c = cur();
  if (!oldOn) S.folder = c.v === 'sec' ? c.id : null;
  const html = screen(c);
  const old = view.lastElementChild;
  if (how === 'stay' && old) { const st = old.scrollTop; if (old.__h !== html) { old.innerHTML = html; old.__h = html; old.scrollTop = st; } drawNav(); drawSide(); return; }
  const el = document.createElement('div'); el.className = 'qscr'; el.innerHTML = html; el.__h = html;
  if (how === 'push') el.classList.add('in'); else if (how === 'fade' || !how) el.classList.add('fade');
  if (how === 'pop' && old) { el.classList.add('under'); view.insertBefore(el, old); requestAnimationFrame(() => { el.classList.remove('under'); old.classList.add('in'); setTimeout(() => old.remove(), 500); }); }
  else { view.append(el); requestAnimationFrame(() => requestAnimationFrame(() => { el.classList.remove('in', 'fade'); if (old) { if (how === 'push') old.classList.add('under'); else old.style.opacity = 0; setTimeout(() => old.remove(), 500); } })); }
  if (c.st) requestAnimationFrame(() => { el.scrollTop = c.st; });
  let last = c.st || 0;
  el.addEventListener('scroll', () => { const y = el.scrollTop; c.st = y; if (!isDesk() && !crearOn) { if (y > last + 6 && y > 80) nav.classList.add('hide'); else if (y < last - 6) nav.classList.remove('hide'); } last = y; }, { passive: true });
  if (!oldOn) nav.classList.remove('hide');
  drawNav(); drawSide();
}
let drawQ = false;
const refresh = () => { if (drawQ) return; drawQ = true; requestAnimationFrame(() => { drawQ = false; if (S.ready || S.mode === 'local') draw('stay'); }); };

function drawNav(){
  if (isDesk()) { nav.innerHTML = ''; return; }
  nav.classList.toggle('qup', crearOn);
  const r = stack[0].v, t = (v, l, i) => `<button type="button" class="qtb qp ${r === v && !oldOn ? 'on' : ''}" data-tab="${v}">${i}${l}</button>`;
  const h = t('inicio', 'Inicio', `<img src="${im(dark() ? 'iconos/casa-oscuro' : 'iconos/casa')}" alt="">`) + t('buscar', 'Buscar', ic('search')) +
    `<button type="button" class="qadd qp ${crearOn ? 'open' : ''}" data-act="crear" aria-label="Crear"><span class="bb"><img src="${im(dark() ? 'cristal/burbuja-oscuro' : 'cristal/burbuja-claro')}" alt="">${ic('plus')}</span></button>` +
    t('avisos', 'Avisos', ic('bell')) + t('ajustes', 'Ajustes', ic('set'));
  if (nav.__h !== h) { nav.innerHTML = h; nav.__h = h; }
}
function drawSide(){
  if (!isDesk()) { side.innerHTML = ''; return; }
  const c = stack[0], on = (v, id) => c.v === v && (!id || c.id === id) && !oldOn ? 'on' : '';
  const h = `<div class="me"><img src="${im(dark() ? 'logo-pp-oscuro' : 'logo-pp-claro')}" alt=""><div><b>Mi espacio</b><span>Pablo</span></div><button type="button" class="crear qp ${crearOn ? 'open' : ''}" data-act="crear" aria-label="Crear" title="Crear">${ic('plus')}</button></div>
    <button type="button" class="qsearch" data-tab="buscar">${ic('search')}<span>Buscar</span></button>
    <button type="button" class="it ${on('inicio')}" data-tab="inicio"><img src="${im(dark() ? 'iconos/casa-oscuro' : 'iconos/casa')}" alt="">Inicio</button>
    <button type="button" class="it ${on('avisos')}" data-tab="avisos">${ic('bell')}Avisos<span class="qcnt">${pend().filter(e => remDay(e) <= hoyS()).length || ''}</span></button>
    <div class="cap">Carpetas</div><div class="qhint">Mantén pulsado y arrastra para ordenar</div>
    ${topItems().map(it => `<button type="button" class="it ${on('sec', it.id)}" data-open="${esc(it.id)}" data-sort="${esc(it.id)}"><img src="${secImg(it)}" alt="">${esc(it.name)}<span class="qcnt">${countOf(it) || ''}</span></button>`).join('')}
    <div style="flex:1;min-height:12px"></div>
    <button type="button" class="it ${on('ajustes')}" data-tab="ajustes"><img src="${im('iconos/ajustes')}" alt="">Ajustes</button>`;
  if (side.__h !== h) { side.innerHTML = h; side.__h = h; }
}

function screen(c){
  if (!S.ready && S.mode !== 'local') return `<div class="qempty" style="padding-top:40vh">Cargando…</div>`;
  if (c.v === 'inicio') return inicio();
  if (c.v === 'buscar') return buscar();
  if (c.v === 'avisos') return avisos();
  if (c.v === 'ajustes') return ajustes();
  if (c.v === 'sec') return isDesk() ? dSec(c.id, c.sub) : mSec(c.id, c.sub);
  if (c.v === 'grp') return grupo(c.id);
  return '';
}
const backBar = (extra = '') => (isDesk() && stack.length < 2) ? '' : `<div class="qtop"><button type="button" class="qrb qp" data-act="back" aria-label="Atrás">${ic('back')}</button><div class="qr">${extra}</div></div>`;

/* ================= INICIO ================= */
const WZ_ALL = { semana: 'Semana', cuatri: 'Cuatrimestre', uni: 'Universidad', secciones: 'Tus secciones', recordatorios: 'Recordatorios', gastos: 'Gastos del mes', bandeja: 'Bandeja', racha: 'Hábitos de hoy', textos: 'Textos rápidos', clases: 'Clases de hoy' };
const WZ_DEF = ['semana', 'cuatri', 'uni', 'secciones', 'recordatorios', 'gastos', 'bandeja', 'racha', 'textos'];
function wzConf(){ const o = lsG(K_WZ, null); let on = (o && Array.isArray(o.on) ? o.on : WZ_DEF).filter(k => WZ_ALL[k] || (k.startsWith('sec:') && S.home.items[k.slice(4)])); if (o && Array.isArray(o.on) && !o.v3) on = WZ_DEF.filter(k => on.includes(k) || k === 'secciones'); return { on: [...new Set(on)], off: Object.keys(WZ_ALL).filter(k => !on.includes(k)) }; }
const wzSet = on => lsS(K_WZ, { on, v3: 1 });
let wzDay = '';
function inicio(){
  const now = new Date(), fecha = cap(now.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }));
  const cf = wzConf();
  let h = isDesk()
    ? `<div class="qhead" style="padding-top:6px"><div><div class="qdd" style="font-size:19px">${fecha}</div></div><button type="button" class="qbtn ${wzEdit ? '' : 'alt'} qp" data-act="wzedit">${ic(wzEdit ? 'check' : 'grid')}${wzEdit ? 'Listo' : 'Ordenar widgets'}</button></div>`
    : `<div class="qhead"><div><div class="qdd">${fecha}</div><h1>Mi espacio</h1></div><button type="button" class="qpp qp" data-tab="ajustes" aria-label="Ajustes"><img src="${im(dark() ? 'logo-pp-oscuro' : 'logo-pp-claro')}" alt=""></button></div>`;
  if (S.banner) h += '';
  h += `<div class="qw ${wzEdit ? 'ed' : ''}">` + cf.on.map((k, i) => { const w = widget(k); if (!w && !wzEdit) return ''; return `<div class="w ${k === 'bandeja' || k.startsWith('sec:') ? 's1' : ''} ${k === 'secciones' ? 's4' : ''}">${w || `<div class="qcard" style="opacity:.6">${esc(WZ_ALL[k] || 'Sección')} · sin datos todavía</div>`}<div class="qctl"><button type="button" data-wmv="${i}:-1" aria-label="Subir">${ic('up')}</button><button type="button" data-wmv="${i}:1" aria-label="Bajar">${ic('down')}</button><button type="button" data-whide="${k}" aria-label="Quitar">${ic('minus')}</button></div></div>`; }).join('') + `</div>`;
  if (wzEdit) {
    const secs = items().filter(it => it.kind !== 'group' && !cf.on.includes('sec:' + it.id));
    h += `<div class="qcard" style="margin-top:16px"><div class="qlbl"><span>Widgets que no están en el Inicio</span></div><div class="qrows">${cf.off.length ? cf.off.map(k => `<button type="button" class="qrow qp" data-wshow="${k}"><span class="qg qt15">${esc(WZ_ALL[k])}</span><span class="qchip on" style="height:32px">${ic('plus')}Añadir</span></button>`).join('') : '<div class="qs13" style="padding:4px 8px 8px">Están todos puestos.</div>'}</div></div>`;
    h += `<div class="qcard" style="margin-top:12px"><div class="qlbl"><span>Secciones como cuadrado suelto</span></div><div class="qrows">${secs.map(it => `<button type="button" class="qrow qp" data-wshow="sec:${esc(it.id)}"><img src="${secImg(it)}" alt="" style="width:30px;height:30px;object-fit:contain"><span class="qg qt15">${esc(it.name)}</span><span class="qchip on" style="height:32px">${ic('plus')}Añadir</span></button>`).join('') || '<div class="qs13" style="padding:4px 8px 8px">Ya están todas.</div>'}</div><div class="qs13" style="padding:10px 8px 2px">Para agrupar secciones en una carpeta, mantén pulsado un cuadrado.</div></div>`;
  }
  if (!isDesk()) h += `<div class="qcenter"><button type="button" class="qbtn ${wzEdit ? '' : 'alt'} qp" data-act="wzedit">${ic(wzEdit ? 'check' : 'grid')}${wzEdit ? 'Listo' : 'Ordenar el Inicio'}</button></div>`;
  return h;
}
const COL8 = ['#7fd1ae', '#8fb8ef', '#f3a98c', '#b9a7f0', '#ecd38b', '#f0a6c8', '#9ad0e6', '#c7c7cc'];
const catName = c => { const x = CATS.find(z => z.k === c); return x ? x.n : cap(c || 'otros'); };
function semestre(now = new Date()){ const y = now.getFullYear(), c2 = cuatNow(now) === '2'; const a = c2 ? new Date(y, 1, 1) : new Date(now.getMonth() >= 7 ? y : y - 1, 8, 10), b = c2 ? new Date(y, 5, 30) : new Date(now.getMonth() >= 7 ? y + 1 : y, 0, 31); return { a, b, c2, p: Math.max(0, Math.min(1, (now - a) / (b - a))) }; }
function examenes(){ const u = ofKind('uni')[0]; if (!u) return null; try { if (!V3._calAsked) { V3._calAsked = 1; Cal.maybe(); } } catch (e) {} const c = uniCal(u); if (!c || !c.found || !c.ev) return { u, list: [], ok: !!c }; return { u, ok: true, list: c.ev.filter(ev => evDay1(ev) >= hoyS()) }; }
const exDias = ev => Math.max(0, relDays(evDay0(ev)));
const exCuando = ev => { const n = exDias(ev); return n === 0 ? 'Hoy' : n === 1 ? 'Mañana' : `En ${n} días`; };
function examList(max = 6){
  const x = examenes(); if (!x) return '';
  const l = x.list.slice(0, max);
  return `<div class="qcard"><div class="qlbl"><span class="qwt"><img src="${im('iconos/calendario')}" alt="">Próximos exámenes</span><span>${x.list.length || ''}</span></div><div class="qrows">${l.length ? l.map((ev, i) => { const d = new Date(evDay0(ev) + 'T12:00'); return `<button type="button" class="qrow qp" data-ex="${i}"><span style="width:44px;text-align:center;flex:none;line-height:1.05"><b style="display:block;font-size:20px;font-weight:500">${d.getDate()}</b><span class="qs13" style="margin:0">${MESES[d.getMonth()].slice(0, 3)}</span></span><span class="qg"><span class="qt15 qell" style="display:block">${esc(ev.t || '(Sin título)')}</span><span class="qs13" style="display:block">${esc(ev.loc || (ev.all ? 'Todo el día' : new Date(ev.s).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })))}</span></span><span class="qpc s" style="flex:none">${exCuando(ev)}</span></button>`; }).join('') : `<div class="qs13" style="padding:4px 8px 8px">${x.ok ? 'No hay nada próximo en tu calendario «Universidad».' : 'Buscando tu calendario de Google…'}</div>`}</div></div>`;
}
function clasesHoy(){ const now = new Date(), dow = ((now.getDay() + 6) % 7) + 1, hm = `${pad(now.getHours())}:${pad(now.getMinutes())}`; const cl = allClasses(cuatNow()).filter(e => e.dow === dow).sort((a, b) => a.hs.localeCompare(b.hs)); return { cl, nx: cl.find(e => e.he > hm), hm }; }
function widget(k){
  const hoy = hoyS(), now = new Date();
  if (k === 'semana') {
    const mon = new Date(now); mon.setDate(now.getDate() - ((now.getDay() + 6) % 7));
    const sel = wzDay || hoy, rs = rems(), on = rs.filter(e => remDay(e) === sel).sort((a, b) => (a.done ? 1 : 0) - (b.done ? 1 : 0) || (a.hs || '99').localeCompare(b.hs || '99')).slice(0, 3);
    const n = rs.filter(e => !e.done && remDay(e) === hoy).length;
    let d = ''; for (let i = 0; i < 7; i++) { const x = new Date(mon); x.setDate(mon.getDate() + i); const s = ymd(x), has = rs.some(e => !e.done && remDay(e) === s); d += `<button type="button" data-wday="${s}" class="${s === sel ? 'on' : ''}"><span>${DIAS[x.getDay()]}</span><span class="n">${x.getDate()}${has && s !== sel ? '<i class="qdt"></i>' : ''}</span></button>`; }
    return `<div class="qinv"><div style="display:flex;justify-content:space-between;font-size:14px;color:var(--qinvs);margin-bottom:12px"><span>${cap(MESES[now.getMonth()])}</span><span>${n} ${n === 1 ? 'recordatorio' : 'recordatorios'} hoy</span></div><div class="qdays">${d}</div><div class="qdl">${on.length ? on.map(e => `<div style="${e.done ? 'opacity:.45;text-decoration:line-through' : ''}"><i></i><span class="qg qell">${esc(e.title || firstLine(e.body))}</span><span style="color:var(--qinvs)">${esc(e.hs || '')}</span></div>`).join('') : `<div style="color:var(--qinvs)">Nada para ${sel === hoy ? 'hoy' : 'ese día'}</div>`}</div></div>`;
  }
  if (k === 'cuatri') {
    const s = semestre(now), n = Math.round(s.p * 24), u = ofKind('uni')[0];
    return `<button type="button" class="qinv qp" ${u ? `data-open="${esc(u.id)}"` : ''}><div style="display:flex;justify-content:space-between;font-size:16px;font-weight:500;margin-bottom:14px"><span>Cuatrimestre</span><span>${Math.round(s.p * 100)}%</span></div><div class="qdots">${Array.from({ length: 24 }, (_, i) => `<span class="${i < n ? '' : 'off'}"></span>`).join('')}</div></button>`;
  }
  if (k === 'uni') {
    const u = ofKind('uni')[0]; if (!u) return '';
    const { cl, nx } = clasesHoy(), notas = ents(u.id).filter(e => !e.t).length, ex = (examenes() || { list: [] }).list[0], dd = ex ? exDias(ex) : 0;
    const L = 2 * Math.PI * 42, frac = ex ? Math.max(.04, 1 - Math.min(1, dd / 60)) : 0;
    return `<div class="qbike"><button type="button" class="tp qp" data-open="${esc(u.id)}"><span><span style="font-size:20px;font-weight:500;letter-spacing:-.6px;display:flex;align-items:center;gap:8px"><img src="${im('iconos/birrete')}" alt="" style="width:34px;height:34px;object-fit:contain">${esc(u.name)}</span><span class="qs13" style="display:block">${ex ? `${esc(ex.t || 'Examen')} · ${exCuando(ex).toLowerCase()}` : `${notas} ${notas === 1 ? 'nota' : 'notas'} · ${cl.length} ${cl.length === 1 ? 'clase' : 'clases'} hoy`}</span></span>${ex || nx ? `<span class="qchip qchipx" style="height:32px;background:var(--qrow)">${ic('doc')}<span class="qell">${esc(ex ? ex.t || 'Examen' : nx.title)}</span></span>` : ''}</button>
    <div class="pn"><button type="button" class="qp" data-open="${esc(u.id)}"><img src="${im('carpetas/carpeta-azul')}" alt="" style="width:128px;height:108px;object-fit:contain;filter:drop-shadow(0 10px 18px rgba(0,0,0,.18))"></button>
    <div><div class="qdial"><img src="${im(dark() ? 'cristal/disco-oscuro' : 'cristal/disco-claro')}" alt=""><div class="face"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" fill="none" stroke="var(--qline)" stroke-width="5"/><circle cx="50" cy="50" r="42" fill="none" stroke="var(--qtext)" stroke-width="5" stroke-linecap="round" stroke-dasharray="${(L * frac).toFixed(1)} ${L.toFixed(1)}" transform="rotate(-90 50 50)"/></svg><div style="text-align:center;line-height:1">${ex ? `<b style="display:block;font-size:30px;font-weight:500;letter-spacing:-1.2px">${dd}</b><span class="qs13">${dd === 1 ? 'día' : 'días'}</span>` : `<b style="display:block;font-size:30px;font-weight:500;letter-spacing:-1.2px">${cl.length}</b><span class="qs13">clases</span>`}</div></div></div></div></div></div>`;
  }
  if (k.startsWith('sec:')) { const it = S.home.items[k.slice(4)]; return it ? square(it) : ''; }
  if (k === 'secciones') {
    return `<div class="qsqs-grid">${topItems().map(square).join('')}</div>`;
    if (isDesk()) return `<div class="qcard"><div class="qlbl"><span>Tus secciones</span></div><div class="qfold" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr))">${topItems().map(it => `<button type="button" class="qp" data-open="${esc(it.id)}" style="background:var(--qinner);box-shadow:none"><img src="${secImg(it)}" alt="" style="height:64px"><div class="qt15" style="margin-top:6px">${esc(it.name)}</div><div class="qs13">${esc(it.desc || '')}</div></button>`).join('')}</div></div>`;
    return `<div class="qchips">${topItems().map(it => `<button type="button" class="qchip qp" data-open="${esc(it.id)}"><img src="${secImg(it)}" alt="">${esc(it.name)}</button>`).join('')}</div>`;
  }
  if (k === 'recordatorios') {
    const l = rems().filter(e => remDay(e) <= hoy && (!e.done || ymd(new Date(e.done)) === hoy)).sort((a, b) => (a.done ? 1 : 0) - (b.done ? 1 : 0) || (a.hs || '99').localeCompare(b.hs || '99')).slice(0, 4);
    const lst = ofKind('list')[0];
    return `<div class="qcard"><button type="button" class="qlbl qp" ${lst ? `data-open="${esc(lst.id)}"` : ''}><span class="qwt"><img src="${im('iconos/campana')}" alt="">Recordatorios</span><span>${l.filter(e => !e.done).length} pendientes</span></button><div class="qrows">${l.length ? l.map(remRow).join('') : `<div class="qrow"><span class="qchk"><img src="${im('estados/hecho')}" alt="" style="transform:none"></span><span class="qg qt15">Todo hecho por hoy</span></div>`}${lst ? `<button type="button" class="qrow qp" data-act="apuntar" style="background:transparent;color:var(--qsub)!important;font-size:14px">${ic('plus')}Apuntar algo</button>` : ''}</div></div>`;
  }
  if (k === 'gastos') {
    const it = ofKind('money')[0]; if (!it) return '';
    const st = monthStats(it.id, hoy.slice(0, 7)), b = it.budget || 0, cs = [...st.cats.entries()].sort((x, y) => y[1] - x[1]);
    return `<button type="button" class="qcard qp" data-open="${esc(it.id)}" style="width:100%;text-align:left;display:block"><div style="display:flex;align-items:center;gap:12px"><img src="${im('iconos/cartera')}" alt="" style="width:46px;height:46px;object-fit:contain"><div><div class="qs13" style="margin:0">Gastos de ${MESES[now.getMonth()]}</div><div style="font-size:26px;font-weight:500;letter-spacing:-1px">${money(st.spent)}${b ? ` <span style="font-size:14px;color:var(--qsub);letter-spacing:0">de ${money(b)}</span>` : ''}</div></div></div>
    <div class="qbar" style="margin-top:14px">${cs.slice(0, 8).map(([c, v], i) => `<i style="width:${(v / Math.max(b, st.spent, 1) * 100).toFixed(1)}%;background:${COL8[i]}"></i>`).join('')}</div><div style="display:flex;flex-wrap:wrap;gap:4px 12px;margin-top:10px;font-size:12px;color:var(--qsub)">${cs.slice(0, 4).map(([c], i) => `<span><span style="display:inline-block;width:7px;height:7px;border-radius:50%;background:${COL8[i]};margin-right:5px"></span>${esc(catName(c))}</span>`).join('')}</div></button>`;
  }
  if (k === 'bandeja') {
    const has = !!S.home.items.bandeja, n = has ? ents('bandeja').filter(e => !e.t).length : 0;
    return `<div class="qinv" style="height:100%;display:flex;flex-direction:column;gap:8px;padding:16px"><div style="display:flex;justify-content:space-between;align-items:flex-start"><div><div style="font-size:30px;font-weight:500;letter-spacing:-1px;line-height:1.1">${n}</div><div style="font-size:13px;color:var(--qinvs)">en la Bandeja</div></div><img src="${im('iconos/bandeja')}" alt="" style="width:48px;height:48px;object-fit:contain"></div><button type="button" class="qp" ${has ? 'data-open="bandeja"' : 'data-act="apuntar"'} style="margin-top:auto;height:36px;border-radius:99px;background:var(--qinvt);color:var(--qinv)!important;font-size:13.5px;font-weight:500">${n ? 'Ordenar' : 'Apuntar'}</button></div>`;
  }
  if (k === 'racha') {
    const hs = ofKind('habits').flatMap(it => ents(it.id)).filter(e => !e.t), key = dkey(now); if (!hs.length) return '';
    const done = hs.filter(e => habitSet(e).has(key)).length;
    return `<div class="qcard"><button type="button" class="qlbl qp" data-open="${esc(hs[0].folder)}"><span class="qwt"><img src="${im('estados/brote-' + Math.min(5, 1 + Math.round(done / hs.length * 4)))}" alt="">Hábitos de hoy</span><span>${done} de ${hs.length}</span></button><div class="qrows">${hs.slice(0, 5).map(e => `<button type="button" class="qrow qp ${habitSet(e).has(key) ? 'qdn' : ''}" data-hab="${esc(e.id)}:${key}"><span class="qchk" style="--c:var(--qok)"><span class="qo"></span><img src="${im('estados/hecho')}" alt=""></span><span class="qg qt15 qtt">${esc(e.title)}</span></button>`).join('')}</div></div>`;
  }
  if (k === 'textos') {
    const it = ofKind('copy')[0]; if (!it) return '';
    const l = ents(it.id).sort((a, b) => (a.pos || 0) - (b.pos || 0)).slice(0, 8);
    return `<div class="qcard"><button type="button" class="qlbl qp" data-open="${esc(it.id)}"><span class="qwt"><img src="${im('iconos/bocadillo')}" alt="">${esc(it.name)}</span><span>Toca para copiar</span></button><div style="display:flex;flex-wrap:wrap;gap:6px">${l.map(e => `<button type="button" class="qchip qp" data-copy="${esc(e.id)}" style="background:var(--qrow)">${esc((e.title || firstLine(e.body) || '').slice(0, 28))}${ic('copy')}</button>`).join('')}</div></div>`;
  }
  if (k === 'clases') {
    if (!ofKind('uni').length) return '';
    const { cl } = clasesHoy();
    return `<div class="qcard"><div class="qlbl"><span class="qwt"><img src="${im('iconos/calendario')}" alt="">Clases de hoy</span><span>${cl.length}</span></div><div class="qrows">${cl.length ? cl.map(e => `<div class="qrow"><span class="qs13" style="margin:0;width:42px">${esc(e.hs)}</span><span class="qg"><span class="qt15" style="display:block">${esc(e.title)}</span>${e.room ? `<span class="qs13" style="display:block">${esc(e.room)}</span>` : ''}</span></div>`).join('') : '<div class="qrow"><span class="qg qt15">Hoy no tienes clase</span></div>'}</div></div>`;
  }
  return '';
}
function square(it){
  if (!it) return '';
  if (it.kind === 'group') {
    const ch = (it.children || []).map(x => S.home.items[x]).filter(Boolean);
    return `<button type="button" class="qsq qp" data-grp="${esc(it.id)}" data-sq="${esc(it.id)}"><span class="qsqg">${ch.slice(0, 4).map(c => `<img src="${secImg(c)}" alt="">`).join('')}</span><span class="qsqn">${esc(it.name)}</span><span class="qsqs">${ch.length} ${ch.length === 1 ? 'sección' : 'secciones'}</span></button>`;
  }
  const n = countOf(it);
  return `<button type="button" class="qsq qp" data-open="${esc(it.id)}" data-sq="${esc(it.id)}"><img class="qsqi" src="${secImg(it)}" alt="">${n ? `<span class="qsqb">${n}</span>` : ''}<span class="qsqn">${esc(it.name)}</span><span class="qsqs">${esc(it.desc || ({ notes: 'Notas', list: 'Lista', money: 'Finanzas', habits: 'Hábitos', copy: 'Textos', uni: 'Universidad', media: 'Por ver', split: 'Compartidos', dir: 'Sitios', link: 'Enlace', cal: 'Calendario' })[it.kind] || '')}</span></button>`;
}
function remRow(e){
  const hoy = hoyS(), late = !e.done && remDay(e) < hoy;
  const sub = e.done ? 'Hecho' : [remDay(e) === hoy ? '' : cuando(remDay(e)), e.hs].filter(Boolean).join(' · ') || 'Hoy';
  return `<button type="button" class="qrow qp ${e.done ? 'qdn' : ''}" data-todo="${esc(e.id)}"><span class="qchk" style="--c:${late ? 'var(--qdanger)' : '#F3B79C'}"><span class="qo"></span><img src="${im('estados/hecho')}" alt=""></span><span class="qg"><span class="qt15 qtt qell" style="display:block">${esc(e.title || firstLine(e.body))}</span><span class="qs13" style="display:block;${late ? 'color:var(--qdanger)' : ''}">${esc(late ? 'De ' + cuando(remDay(e)).toLowerCase() : sub)}</span></span></button>`;
}

/* ================= SECCIONES · móvil ================= */
function noteCard(e){
  const t = (e.title || '').trim(), shown = t || firstLine(e.body) || 'Nota sin título', pv = t ? (e.body || '').trim() : (e.body || '').trim().split('\n').slice(1).join(' ').trim();
  return `<button type="button" class="qnote qp" data-note="${esc(e.id)}"><div class="qnh"><span class="qell">${e.rep ? ic('pin', 'width:14px;height:14px;display:inline-block;margin-right:4px;vertical-align:-1px') : ''}${esc(shown)}</span><span class="qs13" style="margin:0;flex:none">${cuando(ymd(new Date(e.updated)))}</span></div>${pv ? `<div class="qpv">${esc(pv.slice(0, 220))}</div>` : ''}</button>`;
}
function subCount(fid, s){ const n = ents(fid).filter(e => !e.t && effSub(e) === s.id).length + ents(fid).filter(e => isSub(e) && effSub(e) === s.id).length; return n + (n === 1 ? ' cosa' : ' cosas'); }
function mSec(id, sub){
  const it = S.home.items[id]; if (!it) return '';
  const subE = sub ? S.entries.get(sub) : null;
  const head = `${backBar(`<button type="button" class="qrb qp" data-act="secmenu" aria-label="Más">${ic('more')}</button>`)}<div class="qsh"><img src="${subE ? carpeta(subE.col) : secImg(it)}" alt=""><div><div class="k">${esc(subE ? it.name : it.desc || '')}</div><h2>${esc(subE ? subE.title : it.name)}</h2></div></div>`;
  return head + secBody(it, sub);
}
function secBody(it, sub){
  const id = it.id;
  if (it.kind === 'list') return lista(it);
  if (it.kind === 'money') return finanzas(it);
  if (it.kind === 'habits') return habitos(it);
  if (it.kind === 'copy') return textos(it);
  if (it.kind === 'uni' && !isDesk()) return uniM(it);
  if (id === 'bandeja') return bandeja();
  // notas
  const subs = subsIn(id, sub || ''), ns = notesIn(id, sub || '');
  let h = `<div class="qsearch" style="margin-bottom:12px">${ic('search')}<input placeholder="Buscar en ${esc(sub ? 'esta carpeta' : it.name)}" data-qsec="1"></div>`;
  h += `<div class="qfold" style="margin-bottom:12px">${subs.map((x, i) => `<button type="button" class="qp" data-sub="${esc(id)}:${esc(x.id)}"><img src="${carpeta(x.col || FOLD_KEYS[i % 8])}" alt=""><div class="qt15" style="margin-top:6px">${esc(x.title || 'Carpeta')}</div><div class="qs13">${subCount(id, x)}</div></button>`).join('')}<button type="button" class="qadd qp" data-act="newfolder" data-f="${esc(id)}" data-p="${esc(sub || '')}">${ic('plus')}<span class="qs13" style="margin:0">Nueva carpeta</span></button></div>`;
  h += ns.length ? `<div class="qstack">${ns.map(noteCard).join('')}</div>` : (subs.length ? '' : `<div class="qempty"><img src="${im('estados/bandeja-vacia')}" alt=""><b>Aún no hay nada</b>Escribe la primera nota.</div>`);
  h += `<div class="qcenter"><button type="button" class="qbtn qp" data-act="newnote" data-f="${esc(id)}" data-c="${esc(sub || '')}">${ic('plus')}Nueva nota</button></div>`;
  return h;
}
function lista(it){
  const all = ents(it.id), hoy = hoyS();
  const today = all.filter(e => remDay(e) <= hoy && (!e.done || ymd(new Date(e.done)) === hoy)).sort((a, b) => (a.done ? 1 : 0) - (b.done ? 1 : 0) || (a.hs || '99').localeCompare(b.hs || '99'));
  const next = all.filter(e => !e.done && remDay(e) > hoy).sort((a, b) => remDay(a).localeCompare(remDay(b)) || (a.hs || '').localeCompare(b.hs || ''));
  let h = '';
  if (!all.filter(e => !e.done).length) h += `<div class="qempty"><img src="${im('estados/hecho')}" alt=""><b>¡Todo hecho!</b>No te queda nada pendiente.</div>`;
  else {
    if (today.length) h += `<div class="qcard"><div class="qlbl"><b>Hoy</b><span>${cap(new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric' }))}</span></div><div class="qrows">${today.map(remRow).join('')}</div></div>`;
    if (next.length) h += `<div class="qcard" style="margin-top:12px"><div class="qlbl"><b>Próximos días</b></div><div class="qrows">${next.map(remRow).join('')}</div></div>`;
  }
  h += `<form class="qsearch" data-addrem="${esc(it.id)}" style="margin-top:12px"><input name="t" placeholder="Añadir recordatorio… (ej. «llamar al banco el lunes a las 10»)" autocomplete="off" enterkeyhint="done"><button type="submit" aria-label="Añadir" style="display:grid;place-items:center">${ic('plus')}</button></form>`;
  return h;
}
function finanzas(it){
  const ym = cur().ym || curYM(), st = monthStats(it.id, ym), b = it.budget || 0, cs = [...st.cats.entries()].sort((x, y) => y[1] - x[1]), mx = cs.length ? cs[0][1] : 1;
  const [y, m] = ym.split('-').map(Number), dLeft = ym === curYM() ? new Date(y, m, 0).getDate() - new Date().getDate() : 0;
  const months = [-2, -1, 0, 1].map(n => { const d = new Date(y, m - 1 + n, 1); return ymd(d).slice(0, 7); });
  const movs = moneyList(it.id).filter(e => ymOf(e.day) === ym).sort((a, b) => b.day.localeCompare(a.day) || b.updated - a.updated);
  const two = isDesk() ? 'qtwo' : 'qstack';
  return `<div class="qchips" style="margin-bottom:12px">${months.map(k => `<button type="button" class="qchip qp ${k === ym ? 'on' : ''}" data-ym="${k}">${cap(MESES[+k.slice(5) - 1])}</button>`).join('')}</div>
  <div class="${two}"><div class="qstack"><div class="qcard" style="padding:18px"><div class="qs13" style="margin:0">Gastado ${ym === curYM() ? 'este mes' : 'en ' + MESES[m - 1]}</div><div style="font-size:42px;font-weight:500;letter-spacing:-1.8px;margin-top:4px">${money(st.spent)}${b ? ` <span style="font-size:15px;color:var(--qsub);letter-spacing:0">de ${money(b)}</span>` : ''}</div>
  ${b ? `<div class="qbar" style="margin-top:14px"><i style="width:${Math.min(100, st.spent / b * 100)}%;background:var(--qtext)"></i></div><div style="display:flex;justify-content:space-between;margin-top:8px" class="qs13"><span>${b - st.spent >= 0 ? 'Te quedan ' + money(b - st.spent) : 'Te pasas ' + money(st.spent - b)}</span><span>${dLeft ? dLeft + ' días' : ''}</span></div>` : ''}${st.inc ? `<div class="qs13" style="margin-top:8px">Ingresos: ${money(st.inc)}</div>` : ''}</div>
  ${cs.length ? `<div class="qcard"><div class="qlbl"><b>En qué se va</b></div>${cs.map(([c, v], i) => `<div style="display:flex;align-items:center;gap:10px;padding:8px 6px;font-size:15px"><span style="width:9px;height:9px;border-radius:50%;background:${COL8[i % 8]}"></span><span class="qg">${esc(catName(c))}</span><span class="qbar" style="width:90px;height:6px"><i style="width:${v / mx * 100}%;background:${COL8[i % 8]}"></i></span><span style="width:78px;text-align:right">${money(v)}</span></div>`).join('')}</div>` : ''}</div>
  <div class="qstack"><div style="display:flex;gap:10px"><button type="button" class="qbtn qp" style="flex:1" data-add="${esc(it.id)}">${ic('plus')}Gasto</button><button type="button" class="qbtn alt qp" style="flex:1" data-act="ingreso" data-f="${esc(it.id)}">${ic('plus')}Ingreso</button></div>
  <div class="qcard"><div class="qlbl"><b>Movimientos</b><span>${movs.length}</span></div><div class="qrows">${movs.length ? movs.map(e => `<button type="button" class="qrow qp" data-mov="${esc(e.id)}"><div class="qg"><div class="qt15 qell">${esc(e.title || catName(e.cat))}</div><div class="qs13">${esc(catName(e.cat))} · ${cuando(e.day)}</div></div><span class="qt15">${e.inc ? '+' : '−'}${money(e.amt)}</span></button>`).join('') : '<div class="qs13" style="padding:4px 8px 8px">Nada este mes.</div>'}</div></div>
  <button type="button" class="qbtn alt qp" data-oldf="${esc(it.id)}" style="width:100%">Gastos fijos, gráficas y más</button></div></div>`;
}
function habitos(it){
  const hs = ents(it.id).filter(e => !e.t), now = new Date(), mon = new Date(now); mon.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  return `<div class="qstack">${hs.map(e => { const set = habitSet(e); let wk = 0; const days = [0, 1, 2, 3, 4, 5, 6].map(i => { const x = new Date(mon); x.setDate(mon.getDate() + i); const k = dkey(x); if (set.has(k)) wk++; return `<button type="button" class="qp ${set.has(k) ? 'on' : ''} ${ymd(x) === hoyS() ? 'today' : ''}" data-hab="${esc(e.id)}:${k}" ${ymd(x) > hoyS() ? 'disabled style="opacity:.4"' : ''}>${DIAS[x.getDay()]}</button>`; }).join(''); return `<div class="qcard"><div style="display:flex;justify-content:space-between;align-items:center;padding:2px 4px"><span class="qt15" style="font-size:16px">${esc(e.title)}</span><span class="qs13" style="margin:0">${wk}${e.goal ? ' de ' + e.goal : ''} esta semana</span></div><div class="qhab">${days}</div></div>`; }).join('') || `<div class="qempty"><img src="${im('estados/brote-1')}" alt=""><b>Sin hábitos</b>Crea el primero.</div>`}</div>
  <div class="qcenter" style="gap:10px"><button type="button" class="qbtn qp" data-add="${esc(it.id)}">${ic('plus')}Nuevo hábito</button><button type="button" class="qbtn alt qp" data-oldf="${esc(it.id)}">Rachas y editar</button></div>`;
}
function textos(it){
  const l = ents(it.id).sort((a, b) => (a.pos || 0) - (b.pos || 0));
  return `<div class="qsearch" style="margin-bottom:12px">${ic('search')}<input placeholder="Buscar un texto" data-qsec="1"></div><div class="qcard"><div class="qrows">${l.map(e => `<div class="qrow"><div class="qg"><div class="qt15">${esc(e.title || firstLine(e.body))}</div><div class="qs13 qell">${esc(e.title ? e.body : '')}</div></div><button type="button" class="qrb qp" data-copy="${esc(e.id)}" style="width:40px;height:40px;background:var(--qrow)" aria-label="Copiar">${ic('copy')}</button></div>`).join('') || '<div class="qs13" style="padding:8px">Aún no hay textos.</div>'}</div></div>
  <div class="qcenter" style="gap:10px"><button type="button" class="qbtn qp" data-add="${esc(it.id)}">${ic('plus')}Nuevo texto</button><button type="button" class="qbtn alt qp" data-oldf="${esc(it.id)}">Editar</button></div>`;
}
function bandeja(){
  const ns = notesIn('bandeja');
  let h = `<div class="qs13" style="padding:0 6px 12px;font-size:13.5px;line-height:1.45">Lo que mandas con Siri o con Compartir llega aquí. Pásalo a su sitio con un toque.</div>`;
  if (!ns.length) return h + `<div class="qempty"><img src="${im('estados/bandeja-vacia')}" alt=""><b>Bandeja vacía</b>Todo está en su sitio.<button type="button" class="qbtn qp" data-act="apuntar" style="margin-top:8px">${ic('plus')}Apuntar algo</button></div>`;
  const dest = ['notes', 'list', 'uni'].map(k => ofKind(k).find(x => x.id !== 'bandeja')).filter(Boolean);
  const guess = t => /comprar|pedir|llamar|mañana|lunes|martes|miércoles|jueves|viernes|recordar/i.test(t) ? ofKind('list')[0] : /examen|pizarra|apuntes|clase|tema\b/i.test(t) ? ofKind('uni')[0] : ofKind('notes').find(x => x.id !== 'bandeja');
  return h + `<div class="qstack">${ns.map(e => { const g = guess((e.title || '') + ' ' + e.body) || dest[0]; return `<div class="qcard" style="padding:16px"><button type="button" class="qp" data-note="${esc(e.id)}" style="display:block;width:100%;text-align:left"><div class="qt15" style="font-size:16px">${esc(e.title || firstLine(e.body))}</div><div class="qs13">${cuando(ymd(new Date(e.created)))}</div></button><div style="display:flex;align-items:center;gap:8px;margin-top:12px;flex-wrap:wrap"><span class="qs13" style="margin:0">Mover a</span>${g ? `<button type="button" class="qchip on qp" style="height:36px" data-move="${esc(e.id)}:${esc(g.id)}">${ic('arrow')}${esc(g.name)}</button>` : ''}<button type="button" class="qchip qp" style="height:36px" data-act="moveother" data-e="${esc(e.id)}">Otra…</button></div></div>`; }).join('')}</div>`;
}
function uniM(it){
  const { cl } = clasesHoy(), s = semestre(), n = Math.round(s.p * 24);
  const ns = notesIn(it.id).slice(0, 6);
  return `<div class="qstack">${widget('uni')}<button type="button" class="qinv qp" data-oldf="${esc(it.id)}"><div style="display:flex;justify-content:space-between;font-size:16px;font-weight:500;margin-bottom:14px"><span>Cuatrimestre</span><span>${Math.round(s.p * 100)}%</span></div><div class="qdots">${Array.from({ length: 24 }, (_, i) => `<span class="${i < n ? '' : 'off'}"></span>`).join('')}</div></button>${examList(8)}${widget('clases')}
  <button type="button" class="qbtn alt qp" data-oldf="${esc(it.id)}" style="width:100%">Horario, profesores, apuntes y enlaces</button>
  ${ns.length ? `<div class="qlbl" style="margin-top:4px"><span>Últimas notas</span></div>${ns.map(noteCard).join('')}` : ''}
  <div class="qcenter"><button type="button" class="qbtn qp" data-act="newnote" data-f="${esc(it.id)}" data-c="">${ic('plus')}Nueva nota</button></div></div>`;
}

/* ================= SECCIONES · ordenador (como la versión 3) ================= */
let TICKS = ''; for (let i = 0; i < 64; i++) { const a = i / 64 * 2 * Math.PI - Math.PI / 2; TICKS += `<line x1="${(50 + 43 * Math.cos(a)).toFixed(2)}" y1="${(50 + 43 * Math.sin(a)).toFixed(2)}" x2="${(50 + 48 * Math.cos(a)).toFixed(2)}" y2="${(50 + 48 * Math.sin(a)).toFixed(2)}"/>`; }
TICKS = `<g stroke="var(--qfaint)" stroke-width=".9" stroke-linecap="round" opacity=".7">${TICKS}</g>`;
function dHead(it, title, sub, chips, btn, img){
  return `<div class="qgp qdh"><div><h1><img src="${img || secImg(it)}" alt="">${esc(title)}</h1>${sub ? `<div class="qsubt">${esc(sub)}</div>` : ''}</div><div class="qacts">${chips.map(([i, t]) => `<span class="qpc">${ic(i)}${esc(t)}</span>`).join('')}${btn || ''}<button type="button" class="qrb qp" data-act="secmenu" aria-label="Más">${ic('more')}</button></div></div>`;
}
function fRow(fid, subs, lbl, parent){
  return `<div class="qhn"><span class="lb">${esc(lbl)}${subs.length ? ' · ' + subs.length : ''}</span>${subs.length > 3 ? `<span class="ar"><button type="button" data-hs="-1" aria-label="Anteriores">${ic('back')}</button><button type="button" data-hs="1" aria-label="Siguientes">${ic('right')}</button></span>` : ''}</div>
  <div class="qhrow">${subs.map((x, i) => `<button type="button" class="qgp qfc qp" data-sub="${esc(fid)}:${esc(x.id)}"><img src="${carpeta(x.col || FOLD_KEYS[i % 8])}" alt="" draggable="false"><div class="nm">${esc(x.title || 'Carpeta')}</div><span class="qpc s">${ic('doc')}${subCount(fid, x)}</span></button>`).join('')}<button type="button" class="qgp qfc qadd qp" data-act="newfolder" data-f="${esc(fid)}" data-p="${esc(parent || '')}">${ic('plus')}<span class="nm">Nueva carpeta</span></button></div>`;
}
function actividad(fid, n = 4){
  const l = [...S.entries.values()].filter(e => (!fid || e.folder === fid) && !isSub(e) && S.home.items[e.folder]).sort((a, b) => b.updated - a.updated).slice(0, n);
  const verb = e => { const k = S.home.items[e.folder].kind; return k === 'money' ? `${e.inc ? 'Ingreso de' : 'Gasto de'} ${money(e.amt)}:` : k === 'list' ? (e.done ? 'Hiciste' : 'Apuntaste') : e.folder === 'bandeja' ? 'Llegó a la Bandeja' : e.t === 'class' ? 'Clase' : effSub(e) ? `En ${esc((S.entries.get(effSub(e)) || {}).title || '')}:` : 'Editaste'; };
  return `<div class="qgp qdp" style="gap:8px;padding:22px 18px"><div class="qtt2" style="padding:0 8px 4px">Actividad</div>${l.length ? l.map(e => { const it = S.home.items[e.folder]; const canNote = (it.kind === 'notes' || (it.kind === 'uni' && !e.t)); return `<button type="button" class="qact qp" ${canNote ? `data-note="${esc(e.id)}"` : `data-open="${esc(e.folder)}"`}><img src="${secImg(it)}" alt=""><span class="tx">${verb(e)} <b>${esc(e.title || firstLine(e.body))}</b></span><span class="wh">${cuando(ymd(new Date(e.updated)))}</span></button>`; }).join('') : '<div class="qs13" style="padding:0 8px">Aún nada.</div>'}</div>`;
}
function cuatriPanel(){
  const s = semestre(), wk = Math.ceil((s.b - s.a) / 6048e5), cw = Math.max(1, Math.min(wk, Math.ceil((new Date() - s.a) / 6048e5))), n = Math.round(s.p * 24), pc = Math.round(s.p * 100), subj = uniSubjects().length;
  return `<div class="qgp qdp" style="justify-content:space-between"><div><div class="qtt2">Cuatrimestre</div><div class="qs13">Semana ${cw} de ${wk}</div></div><div style="font-size:72px;font-weight:500;letter-spacing:-4px;line-height:1">${pc}<span style="font-size:32px;letter-spacing:-1px;color:var(--qsub)">%</span></div><div style="display:flex;gap:8px;flex-wrap:wrap"><span class="qpc s">${ic('clock')}${wk - cw} semanas</span><span class="qpc s">${ic('doc')}${subj} asignaturas</span></div><div class="qpills">${Array.from({ length: 24 }, (_, i) => `<span style="background:${i < n ? `color-mix(in srgb, var(--qtext) ${100 - i * 2.4}%, var(--qsub))` : 'var(--qtrack)'}"></span>`).join('')}<b style="left:${Math.max(6, Math.min(94, n / 24 * 100)).toFixed(1)}%">${pc}%</b></div></div>`;
}
function clasePanel(uid){
  const { cl, nx } = clasesHoy(), now = new Date();
  const mins = nx ? (+nx.hs.slice(0, 2) * 60 + +nx.hs.slice(3)) - (now.getHours() * 60 + now.getMinutes()) : 0, L = 2 * Math.PI * 36, fr = nx ? Math.max(.04, Math.min(1, 1 - Math.max(0, mins) / 240)) : 0;
  return `<div class="qgp qdp" style="align-items:center;justify-content:space-between"><div class="qtt2" style="align-self:stretch">Próxima clase</div>
  <div class="qbd"><img src="${im(dark() ? 'cristal/disco-oscuro' : 'cristal/disco-claro')}" alt=""><div class="face"><svg viewBox="0 0 100 100">${TICKS}<circle cx="50" cy="50" r="36" fill="none" stroke="var(--qtrack)" stroke-width="4"/><circle cx="50" cy="50" r="36" fill="none" stroke="var(--qtext)" stroke-width="4" stroke-linecap="round" stroke-dasharray="${(L * fr).toFixed(1)} ${L.toFixed(1)}" transform="rotate(-90 50 50)"/></svg><div style="text-align:center;line-height:1">${nx ? (mins <= 0 ? `<div style="font-size:34px;font-weight:500;letter-spacing:-1.2px">Ahora</div>` : mins < 60 ? `<div style="font-size:46px;font-weight:500;letter-spacing:-1.5px">${mins}</div><div class="qs13" style="margin-top:4px">minutos</div>` : `<div style="font-size:40px;font-weight:500;letter-spacing:-1.5px">${esc(nx.hs)}</div><div class="qs13" style="margin-top:4px">hoy</div>`) : `<div style="font-size:46px;font-weight:500;letter-spacing:-1.5px">${cl.length}</div><div class="qs13" style="margin-top:4px">clases hoy</div>`}</div></div></div>
  <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center">${nx ? `<span class="qpc s">${ic('doc')}${esc(nx.title)}${nx.room ? ' · ' + esc(nx.room) : ''}</span>` : `<span class="qpc s">${ic('clock')}Sin más clases hoy</span>`}<button type="button" class="qpc s qp" data-oldf="${esc(uid)}">${ic('arrow')}Ver horario</button></div></div>`;
}
function examPanel(uid){
  const ex = (examenes() || { list: [] }).list[0];
  if (!ex) return clasePanel(uid);
  const dd = exDias(ex), L = 2 * Math.PI * 36, fr = Math.max(.04, 1 - Math.min(1, dd / 60));
  return `<div class="qgp qdp" style="align-items:center;justify-content:space-between"><div class="qtt2" style="align-self:stretch">Próximo examen</div>
  <div class="qbd"><img src="${im(dark() ? 'cristal/disco-oscuro' : 'cristal/disco-claro')}" alt=""><div class="face"><svg viewBox="0 0 100 100">${TICKS}<circle cx="50" cy="50" r="36" fill="none" stroke="var(--qtrack)" stroke-width="4"/><circle cx="50" cy="50" r="36" fill="none" stroke="var(--qtext)" stroke-width="4" stroke-linecap="round" stroke-dasharray="${(L * fr).toFixed(1)} ${L.toFixed(1)}" transform="rotate(-90 50 50)"/></svg><div style="text-align:center;line-height:1"><div style="font-size:46px;font-weight:500;letter-spacing:-1.5px">${dd}</div><div class="qs13" style="margin-top:4px">${dd === 1 ? 'día' : 'días'}</div></div></div></div>
  <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center"><button type="button" class="qpc s qp" data-ex="0">${ic('doc')}<span class="qell" style="max-width:180px">${esc(ex.t || 'Examen')}</span></button><button type="button" class="qpc s qp" data-oldf="${esc(uid)}">${ic('arrow')}Ver apuntes</button></div></div>`;
}
function grupo(gid){
  const g = S.home.items[gid]; if (!g) return '';
  const ch = (g.children || []).map(x => S.home.items[x]).filter(Boolean);
  return `${backBar(`<button type="button" class="qrb qp" data-act="grpedit" data-g="${esc(gid)}" aria-label="Editar grupo">${ic('edit')}</button>`)}<div class="qsh"><span class="qsqg" style="width:52px;height:52px;flex:none">${ch.slice(0, 4).map(c => `<img src="${secImg(c)}" alt="">`).join('')}</span><div><div class="qsh2k">Grupo · ${ch.length} ${ch.length === 1 ? 'sección' : 'secciones'}</div><h2>${esc(g.name)}</h2></div></div>
  <div class="qsqs-grid">${ch.map(square).join('')}</div>${ch.length ? '' : '<div class="qempty"><b>Grupo vacío</b>Mantén pulsada una sección del Inicio y elige «Añadir a un grupo».</div>'}
  <div class="qcenter"><button type="button" class="qbtn alt qp" data-act="grpedit" data-g="${esc(gid)}">${ic('edit')}Editar el grupo</button></div>`;
}
function uniSubjects(){ const u = ofKind('uni')[0]; if (!u) return []; const set = new Map(); for (const e of ents(u.id)) { const n = (e.t === 'class' ? e.title : e.subj || '').trim(); if (n && !set.has(n.toLowerCase())) set.set(n.toLowerCase(), { name: n, col: e.col }); } return [...set.values()]; }
function dSec(id, sub){
  const it = S.home.items[id]; if (!it) return '';
  const hoyN = pend().filter(e => remDay(e) <= hoyS()).length;
  const btn = (t, attrs) => `<button type="button" class="qbtn qp" ${attrs} style="height:44px">${ic('plus')}${t}</button>`;
  if (it.kind === 'uni') {
    const subs = uniSubjects(), notas = ents(id).filter(e => !e.t).length, { cl } = clasesHoy();
    const subjCards = subs.map((s, i) => { const n = ents(id).filter(e => (e.subj || '').toLowerCase() === s.name.toLowerCase() || (e.t === 'class' && e.title.toLowerCase() === s.name.toLowerCase())).length; return `<button type="button" class="qgp qfc qp" data-oldf="${esc(id)}"><img src="${carpeta(s.col || FOLD_KEYS[i % 8])}" alt="" draggable="false"><div class="nm">${esc(s.name)}</div><span class="qpc s">${ic('doc')}${n} ${n === 1 ? 'cosa' : 'cosas'}</span></button>`; }).join('');
    return `<div class="qdsec">${dHead(it, it.name, it.desc || '', [['doc', notas + (notas === 1 ? ' nota' : ' notas')], ['clock', cl.length + (cl.length === 1 ? ' clase hoy' : ' clases hoy')], ['bell', hoyN + ' hoy']], btn('Nueva nota', `data-act="newnote" data-f="${esc(id)}" data-c=""`))}
    <div class="qhn"><span class="lb">Asignaturas · ${subs.length}</span>${subs.length > 3 ? `<span class="ar"><button type="button" data-hs="-1">${ic('back')}</button><button type="button" data-hs="1">${ic('right')}</button></span>` : ''}</div><div class="qhrow">${subjCards}<button type="button" class="qgp qfc qadd qp" data-add="${esc(id)}">${ic('plus')}<span class="nm">Añadir clase o apunte</span></button></div>
    <div class="qdrow">${cuatriPanel()}${examPanel(id)}${examList(6).replace('class="qcard"', 'class="qgp qdp" style="gap:8px;padding:22px 18px"')}</div>${widget('clases') ? `<div class="qdrow two"><div>${widget('clases')}</div>${actividad(id)}</div>` : ''}</div>`;
  }
  if (it.kind === 'notes' && id !== 'bandeja') {
    const subE = sub ? S.entries.get(sub) : null, subs = subsIn(id, sub || ''), ns = notesIn(id, sub || '');
    const title = subE ? subE.title : it.name, subt = subE ? it.name : it.desc || '';
    return `${sub ? backBar() : ''}<div class="qdsec">${dHead(it, title, subt, [['doc', ns.length + (ns.length === 1 ? ' nota' : ' notas')], ['grid', subs.length + (subs.length === 1 ? ' carpeta' : ' carpetas')]], btn('Nueva nota', `data-act="newnote" data-f="${esc(id)}" data-c="${esc(sub || '')}"`), subE ? carpeta(subE.col) : '')}
    ${fRow(id, subs, 'Carpetas', sub)}
    <div class="qdrow two"><div class="qgp qdp"><div class="qtt2">${subs.length ? 'Notas sueltas' : 'Notas'}</div>${ns.length ? `<div class="qng">${ns.map(noteCard).join('')}</div>` : `<div class="qs13">${subs.length ? 'Todo está dentro de carpetas.' : 'Aún no hay notas.'}</div>`}</div>${actividad(id)}</div></div>`;
  }
  const chips = it.kind === 'money' ? (() => { const st = monthStats(id, curYM()); return [['doc', money(st.spent) + ' este mes']].concat(it.budget ? [['clock', 'Quedan ' + money(Math.max(0, it.budget - st.spent))]] : []); })() : it.kind === 'list' ? [['bell', hoyN + ' hoy'], ['doc', ents(id).filter(e => !e.done).length + ' pendientes']] : it.kind === 'habits' ? [['doc', ents(id).filter(e => !e.t).length + ' hábitos']] : [['doc', ents(id).length + (id === 'bandeja' ? ' sin ordenar' : ' cosas')]];
  const b2 = it.kind === 'money' ? btn('Nuevo gasto', `data-add="${esc(id)}"`) : it.kind === 'list' ? btn('Recordatorio', `data-act="apuntar"`) : it.kind === 'habits' ? btn('Nuevo hábito', `data-add="${esc(id)}"`) : it.kind === 'copy' ? btn('Nuevo texto', `data-add="${esc(id)}"`) : btn('Apuntar', `data-act="apuntar"`);
  const inner = secBody(it);
  return `<div class="qdsec">${dHead(it, it.name, it.desc || '', chips, b2)}${it.kind === 'money' ? inner : `<div class="qdrow two"><div>${inner}</div>${actividad(id)}</div>`}</div>`;
}

/* ================= BUSCAR · AVISOS · AJUSTES ================= */
function buscar(){
  const t = query.trim().toLowerCase();
  let h = `<div class="qhead"><div><div class="qdd">En todo tu espacio</div><h1>Buscar</h1></div></div><div class="qsearch" style="margin-bottom:14px">${ic('search')}<input placeholder="Notas, gastos, recordatorios…" data-qglobal="1" value="${esc(query)}" autocomplete="off" enterkeyhint="search"></div><div id="qres">${resultados(t)}</div>`;
  return h;
}
function resultados(t){
  if (!t) return `<div class="qlbl"><span>Recientes</span></div><div class="qstack">${[...S.entries.values()].filter(e => !e.t && S.home.items[e.folder] && ['notes', 'uni'].includes(S.home.items[e.folder].kind) && (e.title || e.body)).sort((a, b) => b.updated - a.updated).slice(0, 6).map(noteCard).join('')}</div>`;
  const hit = [...S.entries.values()].filter(e => S.home.items[e.folder] && !isSub(e) && ((e.title || '') + ' ' + (e.body || '') + ' ' + (e.subj || '')).toLowerCase().includes(t)).slice(0, 80);
  if (!hit.length) return `<div class="qempty"><img src="${im('iconos/piedra')}" alt=""><b>Nada con «${esc(query)}»</b>Prueba con otra palabra.</div>`;
  const by = new Map(); hit.forEach(e => { if (!by.has(e.folder)) by.set(e.folder, []); by.get(e.folder).push(e); });
  const rx = new RegExp('(' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), mk = s => esc(s).replace(rx, '<mark class="qmark">$1</mark>');
  return [...by.entries()].map(([f, l]) => { const it = S.home.items[f]; const noteish = it.kind === 'notes' || it.kind === 'uni'; return `<div class="qlbl" style="margin-top:8px"><span style="display:flex;align-items:center;gap:6px"><img src="${secImg(it)}" alt="" style="width:20px;height:20px;object-fit:contain">${esc(it.name)}</span><span>${l.length}</span></div><div class="qcard"><div class="qrows">${l.map(e => `<button type="button" class="qrow qp" ${noteish && !e.t ? `data-note="${esc(e.id)}"` : it.kind === 'copy' ? `data-copy="${esc(e.id)}"` : `data-open="${esc(f)}"`}><div class="qg"><div class="qt15 qell">${mk(e.title || firstLine(e.body))}</div>${e.title && e.body ? `<div class="qs13 qell">${mk(e.body.slice(0, 140))}</div>` : ''}</div>${ic(it.kind === 'copy' ? 'copy' : 'right')}</button>`).join('')}</div></div>`; }).join('');
}
function avisos(){
  const lists = ofKind('list'), n = pend().filter(e => remDay(e) <= hoyS()).length;
  return `<div class="qhead"><div><div class="qdd">${n} ${n === 1 ? 'pendiente' : 'pendientes'} hoy</div><h1>Avisos</h1></div><img class="qic" src="${im('iconos/campana')}" alt=""></div>` + (lists.length ? lists.map(it => (lists.length > 1 ? `<div class="qlbl" style="margin-top:6px"><b>${esc(it.name)}</b></div>` : '') + lista(it)).join('<div style="height:14px"></div>') : `<div class="qempty"><img src="${im('estados/hecho')}" alt=""><b>Sin listas</b>Crea una sección de recordatorios desde Crear.</div>`);
}
function ajustes(){
  const L = look(), dk = dark(), tema = Theme.get();
  return `<div class="qhead"><div><div class="qdd">Mi espacio</div><h1>Ajustes</h1></div><img class="qic" src="${im('iconos/ajustes')}" alt=""></div>
  <div class="${isDesk() ? 'qtwo' : 'qstack'}"><div class="qstack">
  <div class="qcard"><div class="qlbl"><b>Modo</b></div><div class="qseg">${[['claro', 'Claro'], ['oscuro', 'Oscuro'], ['auto', 'Automático']].map(([k, l]) => `<button type="button" class="${tema === k ? 'on' : ''}" data-tema="${k}">${l}</button>`).join('')}</div></div>
  <div class="qcard"><div class="qlbl"><b>Tela de fondo · modo ${dk ? 'oscuro' : 'claro'}</b></div><div class="qtelas">${TELAS.map(([k, l]) => `<button type="button" class="qp ${(dk ? L.telaO : L.telaC) === k ? 'on' : ''}" data-tela="${k}" style="background-image:url(${im('telas/' + k)})"><span>${l}</span></button>`).join('')}</div>
  <div class="qlbl" style="margin-top:14px"><b>Desenfoque</b><span id="qblurv">${L.blur} px</span></div><input type="range" min="0" max="60" step="2" value="${L.blur}" data-blur="1"></div>
  <div class="qcard"><div class="qlbl"><b>Este aparato es</b></div><div class="qseg">${[['auto', 'Automático'], ['movil', 'Móvil'], ['ordenador', 'Ordenador']].map(([k, l]) => `<button type="button" class="${devPref() === k ? 'on' : ''}" data-dev="${k}">${l}</button>`).join('')}</div><div class="qs13" style="padding:8px 6px 0">${devPref() === 'auto' ? `Ahora se ve como ${isDesk() ? 'ordenador' : 'móvil'}, según el ancho de la pantalla.` : 'Elegido a mano en este aparato.'}</div></div>
  </div><div class="qstack">
  <div class="qcard"><div class="qrows">
    <button type="button" class="qrow qp" data-act="wzgo"><span class="qg"><span class="qt15" style="display:block">Ordenar el Inicio</span><span class="qs13" style="display:block">Qué widgets salen y en qué orden</span></span>${ic('right')}</button>
    <button type="button" class="qrow" data-act="vib"><span class="qg"><span class="qt15" style="display:block">Vibraciones</span><span class="qs13" style="display:block">${vibOn() ? 'Encendidas' : 'Apagadas'}</span></span><span class="qtog ${vibOn() ? 'on' : ''}"></span></button>
  </div></div>
  <div class="qcard"><div class="qrows"><button type="button" class="qrow qp" data-act="oldsettings"><span class="qg"><span class="qt15" style="display:block">Más ajustes</span><span class="qs13" style="display:block">Sincronizar, Siri, copia de seguridad, privacidad y salir</span></span>${ic('right')}</button></div></div>
  </div></div><div class="qs13" style="text-align:center;padding:18px 0 4px">Versión nueva · VERSIONTAG</div>`;
}

/* ================= CREAR · hojas · menús ================= */
let scrim = null, sh = null;
function closeSheet(){ if (!scrim) return; const a = scrim, b = sh; a.classList.remove('show'); b.classList.remove('show'); setTimeout(() => { a.remove(); b.remove(); }, 450); scrim = sh = null; }
function sheet(html, cls = 'qsheet'){
  closeSheet();
  scrim = document.createElement('div'); scrim.className = 'qscrim';
  sh = document.createElement('div'); sh.className = cls; sh.innerHTML = html;
  const f = $q('#qf'); f.append(scrim, sh);
  scrim.addEventListener('click', () => { closeSheet(); if (crearOn) { crearOn = false; drawNav(); drawSide(); } });
  requestAnimationFrame(() => requestAnimationFrame(() => { scrim && scrim.classList.add('show'); sh && sh.classList.add('show'); }));
  return sh;
}
function popover(btn, list){
  const r = btn.getBoundingClientRect(), fr = $q('#qf').getBoundingClientRect();
  const el = sheet(list.map((x, i) => `<button type="button" data-pi="${i}" class="${x.red ? 'red' : ''}">${esc(x.t)}${ic(x.i)}</button>`).join(''), 'qpop');
  const w = 240, left = Math.max(8, Math.min(fr.width - w - 8, r.right - fr.left - w)), below = r.bottom - fr.top + 8, h = list.length * 46 + 12;
  el.style.width = w + 'px'; el.style.left = left + 'px'; el.style.right = 'auto';
  el.style.top = (below + h > fr.height - 20 ? Math.max(8, r.top - fr.top - h - 8) : below) + 'px';
  el.style.transformOrigin = (left + w / 2 < r.left - fr.left + r.width / 2 ? '100%' : '0%') + ' 0';
  scrim.style.background = 'transparent';
  el.addEventListener('click', ev => { const b = ev.target.closest('[data-pi]'); if (b) { closeSheet(); vib(); list[+b.dataset.pi].run(); } });
}
function crearClose(){ if (crearOn) { crearOn = false; closeSheet(); drawNav(); drawSide(); } }
function crear(){
  const c = cur(), here = c.v === 'sec' ? S.home.items[c.id] : null, notesHere = here && (here.kind === 'notes') && here.id !== 'bandeja';
  const noteDest = notesHere ? here : ofKind('notes').find(x => x.id !== 'bandeja') || ofKind('uni')[0];
  const el = sheet(`<div class="q1">¿Qué quieres crear?</div>
  <div class="big"><button type="button" class="qp" data-cr="apuntar"><img src="${im('iconos/bandeja')}" alt=""><b>Apuntar algo</b><span>Una idea, un gasto o un recordatorio</span></button>
  <button type="button" class="qp" data-cr="carpeta"><img src="${im('carpetas/carpeta-azul')}" alt=""><b>Nueva carpeta</b><span>${notesHere ? 'Dentro de ' + esc(here.name) : 'Para Notas, Viajes… o una sección nueva'}</span></button></div>
  ${noteDest ? `<button type="button" class="rw qp" data-cr="nota"><img src="${im('iconos/libreta')}" alt=""><span class="qg"><span class="qt15" style="display:block">Nota nueva</span><span class="qs13" style="display:block">En ${esc(noteDest.name)}${notesHere && c.sub && S.entries.get(c.sub) ? ' · ' + esc(S.entries.get(c.sub).title) : ''}</span></span>${ic('right')}</button>` : ''}
  ${ofKind('list').length ? `<button type="button" class="rw qp" data-cr="rec"><img src="${im('iconos/campana')}" alt=""><span class="qg"><span class="qt15" style="display:block">Recordatorio</span><span class="qs13" style="display:block">Con día y hora</span></span>${ic('right')}</button>` : ''}
  ${ofKind('money').length ? `<button type="button" class="rw qp" data-cr="gasto"><img src="${im('iconos/cartera')}" alt=""><span class="qg"><span class="qt15" style="display:block">Gasto</span><span class="qs13" style="display:block">Importe y categoría</span></span>${ic('right')}</button>` : ''}
  <button type="button" class="nw qp" data-cr="seccion">${ic('plus')}Nueva sección del Inicio · notas, lista, textos…</button>`, 'qsheet qcr');
  crearOn = true; drawNav(); drawSide();
  el.addEventListener('click', ev => {
    const b = ev.target.closest('[data-cr]'); if (!b) return; vib(); const k = b.dataset.cr;
    crearOn = false; drawNav(); drawSide();
    if (k === 'apuntar') { closeSheet(); capture(); }
    else if (k === 'carpeta') nuevaCarpeta(notesHere ? here.id : 'inicio', notesHere ? (c.sub || '') : '');
    else if (k === 'nota') { closeSheet(); newNoteIn(noteDest.id, notesHere ? (c.sub || '') : ''); }
    else if (k === 'rec') { closeSheet(); capture({ text: '' }); }
    else if (k === 'gasto') { closeSheet(); oldAdd(ofKind('money')[0].id); }
    else if (k === 'seccion') nuevaCarpeta('inicio', '');
  });
}
const KINDS_NEW = [['notes', 'Notas', 'notepad-pen'], ['list', 'Lista', 'list-checks'], ['copy', 'Textos', 'copy'], ['habits', 'Hábitos', 'flame'], ['money', 'Finanzas', 'wallet']];
function nuevaCarpeta(f, parent = ''){
  if (!canWrite()) { toast('Ahora no se puede guardar', 'cloud-off'); return; }
  const dests = items().filter(x => x.kind === 'notes' && x.id !== 'bandeja');
  let col = FOLD_KEYS[(f === 'inicio' ? S.home.order.length : subsIn(f, parent).length) % 8], kind = 'notes';
  const destH = () => [['inicio', 'Inicio · sección nueva', im(dark() ? 'iconos/casa-oscuro' : 'iconos/casa')], ...dests.map(x => [x.id, x.name, secImg(x)])].map(([x, n, i]) => `<button type="button" class="qchip qp ${x === f ? 'on' : ''}" data-dest="${esc(x)}"><img src="${i}" alt="">${esc(n)}</button>`).join('');
  const el = sheet(`<div class="qgrab"></div><div class="qshh"><button type="button" data-x="1">Cancelar</button><b id="qncT">${f === 'inicio' ? 'Nueva sección' : 'Nueva carpeta'}</b><button type="button" class="qgo" data-ok="1">Crear</button></div>
  <div style="display:grid;place-items:center;padding:6px 0 10px"><img id="qncI" src="${carpeta(col)}" alt="" style="width:150px;height:118px;object-fit:contain;filter:drop-shadow(0 10px 18px rgba(0,0,0,.18));transition:transform .4s var(--qs)"></div>
  <input class="qfield" id="qncN" placeholder="Nombre" maxlength="80" autocomplete="off">
  <div class="qlbl" style="margin-top:14px"><span>Dentro de</span></div><div class="qdests">${destH()}</div>
  <div id="qncK" ${f === 'inicio' ? '' : 'hidden'}><div class="qlbl" style="margin-top:14px"><span>Tipo</span></div><div class="qseg">${KINDS_NEW.map(([k, l], i) => `<button type="button" class="${i ? '' : 'on'}" data-kind="${k}">${l}</button>`).join('')}</div></div>
  <div class="qlbl" style="margin-top:14px"><span>Color</span></div><div class="qcols">${FOLD_KEYS.map(c => `<button type="button" class="qp ${c === col ? 'on' : ''}" data-col="${c}"><img src="${carpeta(c)}" alt=""></button>`).join('')}</div>`);
  el.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.col) { col = d.col; const I = el.querySelector('#qncI'); I.src = carpeta(col); I.style.transform = 'scale(1.08)'; setTimeout(() => { I.style.transform = ''; }, 200); el.querySelectorAll('[data-col]').forEach(x => x.classList.toggle('on', x === b)); vib(); }
    if (d.dest) { f = d.dest; parent = ''; el.querySelectorAll('[data-dest]').forEach(x => x.classList.toggle('on', x === b)); el.querySelector('#qncK').hidden = f !== 'inicio'; el.querySelector('#qncT').textContent = f === 'inicio' ? 'Nueva sección' : 'Nueva carpeta'; vib(); }
    if (d.kind) { kind = d.kind; el.querySelectorAll('[data-kind]').forEach(x => x.classList.toggle('on', x === b)); }
    if (d.x) closeSheet();
    if (d.ok) {
      const n = el.querySelector('#qncN').value.trim(); if (!n) { el.querySelector('#qncN').focus(); return; }
      if (f === 'inicio') {
        const id = newId(), k = KINDS_NEW.find(x => x[0] === kind);
        const o = cleanItem(id, { kind, name: n, desc: '', icon: kind === 'notes' ? 'folder' : k[2], color: col });
        if (kind === 'money') o.budget = 0;
        S.home.items[id] = o; S.home.order.push(id); saveHome(); scheduleRender();
        closeSheet(); vib([14, 60, 24]); toast('Sección creada', 'check'); setTimeout(() => open(id), 200); return;
      }
      const e = mkEntry({ folder: f, t: 'sub', title: n, cat: parent || '', col });
      closeSheet(); if (!e) return; vib([14, 60, 24]); toast('Carpeta creada en ' + S.home.items[f].name, 'check');
      const c = cur(); if (!(c.v === 'sec' && c.id === f)) setTimeout(() => open(f), 200); else refresh();
    }
  });
  setTimeout(() => { const i = el.querySelector('#qncN'); i && i.focus(); }, 380);
}
function moverA(eid){
  const dests = items().filter(x => x.id !== 'bandeja' && ['notes', 'list', 'uni'].includes(x.kind));
  const el = sheet(`<div class="qgrab"></div><div class="qshh"><span></span><b>Mover a…</b><button type="button" data-x="1">Cerrar</button></div><div class="qrows">${dests.map(x => `<button type="button" class="qrow qp" data-to="${esc(x.id)}"><img src="${secImg(x)}" alt="" style="width:34px;height:34px;object-fit:contain"><span class="qg qt15">${esc(x.name)}</span>${ic('right')}</button>`).join('')}</div>`);
  el.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; if (b.dataset.x) closeSheet(); if (b.dataset.to) { closeSheet(); mover(eid, b.dataset.to); } });
}
function mover(eid, to){
  const e = S.entries.get(eid), it = S.home.items[to]; if (!e || !it || !canWrite()) return;
  e.folder = to; e.updated = Date.now(); e.cat = ''; e.t = '';
  if (it.kind === 'list') { const w = parseWhen(e.title || firstLine(e.body)); if (!e.title) { e.title = (w.title || firstLine(e.body)).slice(0, 300); e.body = e.body.split('\n').slice(1).join('\n'); } e.day = w.day || hoyS(); e.hs = w.hs || ''; }
  saveEntry(e); scheduleRender(); vib([22]); toast('Movido a ' + it.name, 'check');
}

/* ---------- ordenar la barra lateral: mantener pulsado y arrastrar ---------- */
let sd = null;
side.addEventListener('pointerdown', ev => {
  const el = ev.target.closest('.it[data-sort]'); if (!el) return;
  const st = { el, y0: ev.clientY, x0: ev.clientX, on: false };
  st.t = setTimeout(() => { const its = [...side.querySelectorAll('.it[data-sort]')]; Object.assign(st, { its, rects: its.map(x => x.getBoundingClientRect()), from: its.indexOf(el), on: true }); st.to = st.from; el.classList.add('lifted'); vib([22]); }, 380);
  sd = st;
});
window.addEventListener('pointermove', ev => {
  if (!sd) return;
  if (!sd.on) { if (Math.hypot(ev.clientX - sd.x0, ev.clientY - sd.y0) > 6) { clearTimeout(sd.t); sd = null; } return; }
  ev.preventDefault();
  const dy = ev.clientY - sd.y0, r = sd.rects, h = r[1] ? r[1].top - r[0].top : 47; sd.el.style.transform = `translateY(${dy}px)`;
  const cy = r[sd.from].top + r[sd.from].height / 2 + dy; let to = 0; r.forEach((x, i) => { if (cy > x.top + x.height / 2) to = i; });
  if (to !== sd.to) { sd.to = to; vib([6]); }
  sd.its.forEach((x, i) => { if (x === sd.el) return; let m = 0; if (sd.from < to && i > sd.from && i <= to) m = -h; if (sd.from > to && i >= to && i < sd.from) m = h; x.style.transform = m ? `translateY(${m}px)` : ''; });
}, { passive: false });
window.addEventListener('pointerup', () => {
  if (!sd) return; const st = sd; sd = null; clearTimeout(st.t); if (!st.on) return;
  const stop = e => { e.stopPropagation(); e.preventDefault(); }; root.addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => root.removeEventListener('click', stop, true), 60);
  if (st.from !== st.to && canWrite()) { const ids = st.its.map(x => x.dataset.sort), [mv] = ids.splice(st.from, 1); ids.splice(st.to, 0, mv); const rest = S.home.order.filter(x => !ids.includes(x)); S.home.order = [...ids, ...rest]; saveHome(); toast('Orden guardado', 'check'); }
  side.__h = ''; drawSide(); if (stack[0].v === 'inicio') refresh();
});
side.addEventListener('contextmenu', ev => { if (ev.target.closest('.it[data-sort]')) ev.preventDefault(); });
// carpetas del ordenador: se arrastran con el ratón hacia los lados
let hd = null;
root.addEventListener('pointerdown', ev => { const r = ev.target.closest('.qhrow'); if (!r || ev.pointerType !== 'mouse') return; hd = { r, x: ev.clientX, s: r.scrollLeft, moved: false }; });
window.addEventListener('pointermove', ev => { if (!hd) return; const dx = ev.clientX - hd.x; if (Math.abs(dx) > 4) { hd.moved = true; hd.r.classList.add('drag'); } hd.r.scrollLeft = hd.s - dx; });
window.addEventListener('pointerup', () => { if (!hd) return; const h = hd; hd = null; h.r.classList.remove('drag'); if (h.moved) { const stop = e => { e.stopPropagation(); e.preventDefault(); }; root.addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => root.removeEventListener('click', stop, true), 60); } });

let lp = null;
root.addEventListener('pointerdown', ev => {
  const el = ev.target.closest('[data-sq]'); if (!el || wzEdit) return;
  lp = { el, x: ev.clientX, y: ev.clientY, t: setTimeout(() => { lp && (lp.fired = true); sqMenu(el); }, 450) };
});
window.addEventListener('pointermove', ev => { if (lp && !lp.fired && Math.hypot(ev.clientX - lp.x, ev.clientY - lp.y) > 8) { clearTimeout(lp.t); lp = null; } });
window.addEventListener('pointerup', () => { if (!lp) return; clearTimeout(lp.t); if (lp.fired) { const stop = e => { e.stopPropagation(); e.preventDefault(); }; root.addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => root.removeEventListener('click', stop, true), 80); } lp = null; });
root.addEventListener('contextmenu', ev => { if (ev.target.closest('[data-sq]')) ev.preventDefault(); });
function sqMenu(el){
  const id = el.dataset.sq, it = S.home.items[id]; if (!it || !canWrite()) return; vib([22]);
  el.classList.add('qlift'); setTimeout(() => el.classList.remove('qlift'), 500);
  const inG = groupOf(id), groups = topItems().filter(x => x.kind === 'group' && x.id !== id), cf = wzConf();
  const list = [];
  if (it.kind === 'group') list.push({ t: 'Editar el grupo', i: 'edit', run: () => openGroupForm({ id }) });
  else {
    list.push({ t: 'Crear un grupo con esta', i: 'grid', run: () => openGroupForm({ pre: [id] }) });
    if (groups.length) list.push({ t: 'Añadir a un grupo…', i: 'arrow', run: () => grpPick(id, groups) });
    if (inG) list.push({ t: 'Sacar del grupo', i: 'ext', run: () => grpOut(id) });
    if (!cf.on.includes('sec:' + id)) list.push({ t: 'Poner como widget suelto', i: 'plus', run: () => { wzSet([...cf.on, 'sec:' + id]); toast('Añadido al Inicio', 'check'); refresh(); } });
  }
  if (it.kind !== 'group') list.push({ t: 'Cambiar el color', i: 'edit', run: () => colorPick(id) });
  list.push({ t: 'Abrir', i: 'right', run: () => open(id) });
  popover(el, list);
}
function colorPick(id){
  const it = S.home.items[id]; if (!it || !canWrite()) return;
  const prev = c => secImg({ ...it, color: c });
  const el = sheet(`<div class="qgrab"></div><div class="qshh"><span></span><b>Color de ${esc(it.name)}</b><button type="button" data-x="1">Cerrar</button></div>
  <div style="display:grid;place-items:center;padding:4px 0 14px"><img id="qcpI" src="${secImg(it)}" alt="" style="width:110px;height:110px;object-fit:contain;filter:drop-shadow(0 10px 18px rgba(0,0,0,.18));transition:transform .4s var(--qs)"></div>
  <div class="qcols">${FOLD_KEYS.map(c => `<button type="button" class="qp ${it.color === c ? 'on' : ''}" data-c="${c}"><img src="${prev(c)}" alt="" style="width:40px;height:40px"></button>`).join('')}</div>
  <div class="qcenter"><button type="button" class="qbtn alt qp" data-c="">Sin color</button></div>`);
  el.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return; if (b.dataset.x) { closeSheet(); return; }
    if (b.dataset.c === undefined) return;
    it.color = b.dataset.c || ''; if (!it.color) delete it.color; saveHome(); scheduleRender(); vib();
    const I = el.querySelector('#qcpI'); I.src = secImg(it); I.style.transform = 'scale(1.1)'; setTimeout(() => { I.style.transform = ''; }, 220);
    el.querySelectorAll('.qcols [data-c]').forEach(x => x.classList.toggle('on', x === b));
  });
}
function grpPick(id, groups){
  const el = sheet(`<div class="qgrab"></div><div class="qshh"><span></span><b>Añadir a un grupo</b><button type="button" data-x="1">Cerrar</button></div><div class="qrows">${groups.map(g => `<button type="button" class="qrow qp" data-g="${esc(g.id)}"><span class="qsqg" style="width:34px;height:34px;flex:none">${(g.children || []).slice(0, 4).map(c => S.home.items[c] ? `<img src="${secImg(S.home.items[c])}" alt="">` : '').join('')}</span><span class="qg qt15">${esc(g.name)}</span>${ic('right')}</button>`).join('')}</div>`);
  el.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; if (b.dataset.x) closeSheet(); if (b.dataset.g) { closeSheet(); grpIn(id, b.dataset.g); } });
}
function grpIn(id, gid){
  const g = S.home.items[gid]; if (!g || !canWrite()) return;
  const old = groupOf(id); if (old) old.children = old.children.filter(x => x !== id);
  S.home.order = S.home.order.filter(x => x !== id);
  if (!g.children.includes(id)) g.children.push(id);
  saveHome(); scheduleRender(); vib([14, 60, 24]); toast('Dentro de ' + g.name, 'check');
}
function grpOut(id){
  const g = groupOf(id); if (!g || !canWrite()) return;
  g.children = g.children.filter(x => x !== id);
  const at = S.home.order.indexOf(g.id); S.home.order.splice(at + 1, 0, id);
  saveHome(); scheduleRender(); vib([22]); toast('Fuera del grupo', 'check');
}
/* ---------- toques ---------- */
root.addEventListener('click', ev => {
  const b = ev.target.closest('button,[data-wday]'); if (!b || !root.contains(b) || (sh && sh.contains(b)) || oldBox.contains(b)) return;
  const d = b.dataset;
  if (d.tab) { vib(); tab(d.tab); return; }
  if (d.grp) { open(d.grp); return; }
  if (d.open) { open(d.open); return; }
  if (d.sub) { const [f, s] = d.sub.split(':'); openSub(f, s); return; }
  if (d.note) { openNote(d.note); return; }
  if (d.oldf) { vib(); const f = d.oldf; openOld(() => openFolder(f)); return; }
  if (d.add) { vib(); oldAdd(d.add); return; }
  if (d.wday) { wzDay = d.wday; vib(); refresh(); return; }
  if (d.todo) { b.classList.toggle('qdn'); const was = !!(S.entries.get(d.todo) || {}).done; vib(was ? [10] : [14, 60, 24]); toggleTodo(d.todo); setTimeout(() => { refresh(); if (!was && !pend().filter(e => remDay(e) <= hoyS()).length) toast('¡Todo hecho por hoy!', 'check'); }, 650); return; }
  if (d.hab) { const [id, k] = d.hab.split(':'); const on = !habitSet(S.entries.get(id) || {}).has(k); b.classList.toggle('on', on); b.classList.toggle('qdn', on); vib(on ? [14, 60, 24] : [10]); toggleHabitDay(id, k); setTimeout(refresh, 450); return; }
  if (d.copy) { vib(); copySnip(d.copy); return; }
  if (d.move) { const [e, to] = d.move.split(':'); mover(e, to); return; }
  if (d.ex) { vib(); const u = ofKind('uni')[0]; if (u) { S.folder = u.id; examSheet(u, +d.ex); } return; }
  if (d.mov) { vib(); S.folder = cur().id; openMoneyForm({ id: d.mov }); return; }
  if (d.ym) { cur().ym = d.ym; vib(); refresh(); return; }
  if (d.wmv) { const [i, dir] = d.wmv.split(':').map(Number), on = wzConf().on, j = i + dir; if (j < 0 || j >= on.length) return; [on[i], on[j]] = [on[j], on[i]]; wzSet(on); vib(); refresh(); return; }
  if (d.whide) { wzSet(wzConf().on.filter(k => k !== d.whide)); vib([22]); refresh(); return; }
  if (d.wshow) { wzSet([...wzConf().on, d.wshow]); vib(); refresh(); return; }
  if (d.tema) { vib(); Theme.set(d.tema); return; }
  if (d.tela) { const L = look(); L[dark() ? 'telaO' : 'telaC'] = d.tela; lsS(K_LOOK, L); vib(); applyLook(); refresh(); return; }
  if (d.dev) { lsS(K_DEV, d.dev); vib(); stack = [{ v: 'ajustes' }]; draw('fade'); return; }
  if (d.hs) { const r = b.closest('.qhn').nextElementSibling; r.scrollBy({ left: +d.hs * r.clientWidth * .75, behavior: 'smooth' }); return; }
  const a = d.act; if (!a) return;
  if (a === 'back') { vib(); back(); }
  else if (a === 'crear') { vib(); if (crearOn) crearClose(); else crear(); }
  else if (a === 'apuntar') { vib(); capture(); }
  else if (a === 'wzedit') { wzEdit = !wzEdit; vib([22]); refresh(); }
  else if (a === 'wzgo') { wzEdit = true; tab('inicio'); }
  else if (a === 'vib') { lsS(K_VIB, !vibOn()); vib(); refresh(); }
  else if (a === 'oldsettings') { vib(); openSettings(); }
  else if (a === 'newnote') { newNoteIn(d.f, d.c || ''); }
  else if (a === 'newfolder') { vib(); nuevaCarpeta(d.f, d.p || ''); }
  else if (a === 'moveother') { vib(); moverA(d.e); }
  else if (a === 'ingreso') { vib(); S.folder = d.f; openMoneyForm({ inc: true, focus: true }); }
  else if (a === 'grpedit') { vib(); openGroupForm({ id: d.g }); }
  else if (a === 'secmenu') {
    vib([22]); const c = cur(), it = S.home.items[c.id]; if (!it) return;
    popover(b, [
      { t: 'Abrir la vista completa', i: 'ext', run: () => openOld(() => openFolder(it.id)) },
      { t: 'Cambiar el color', i: 'edit', run: () => colorPick(it.id) },
      { t: 'Apuntar algo', i: 'plus', run: () => capture() },
      { t: 'Ordenar el Inicio', i: 'grid', run: () => { wzEdit = true; tab('inicio'); } },
    ]);
  }
});
root.addEventListener('input', ev => {
  const t = ev.target;
  if (t.dataset.qglobal) { query = t.value; const r = $q('.qscr:last-child #qres'); if (r) r.innerHTML = resultados(query.trim().toLowerCase()); }
  if (t.dataset.qsec) { const v = t.value.toLowerCase(); $$q('.qscr:last-child [data-note], .qscr:last-child .qcard .qrow, .qscr:last-child .qfold>button[data-sub]').forEach(x => { x.style.display = x.textContent.toLowerCase().includes(v) ? '' : 'none'; }); }
  if (t.dataset.blur) { const L = look(); L.blur = +t.value; lsS(K_LOOK, L); applyLook(); const v = $q('#qblurv'); if (v) v.textContent = t.value + ' px'; }
});
root.addEventListener('submit', ev => {
  const f = ev.target; if (!f.dataset.addrem) return; ev.preventDefault();
  const v = (f.t.value || '').trim(); if (!v) return;
  const w = parseWhen(v), e = mkEntry({ folder: f.dataset.addrem, title: (w.title || v).slice(0, 300), body: '', day: w.day || hoyS(), hs: w.hs || '' });
  if (e) { vib([22]); toast(w.found ? 'Para ' + whenText(e.day, e.hs) : 'Añadido', 'check'); f.t.value = ''; }
});

/* ---------- enganches con el motor ---------- */
mqDesk.addEventListener && mqDesk.addEventListener('change', () => { if (devPref() === 'auto') { side.__h = ''; nav.__h = ''; draw('fade'); } });
V3 = {
  render(){ if (!oldOn) refresh(); else { drawNav(); drawSide(); } },
  folderClosed(){ if (oldOn) closeOld(); },
  noteClosed(){ if (oldOn && oldNote) { setTimeout(() => { if (Editor.id) return; closeFolder(); }, 10); } },
  isOld: () => oldOn,
};
applyLook();
draw('fade');
})();
