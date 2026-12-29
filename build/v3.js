/* ===================== Mi espacio · versión 3: la carrocería nueva =====================
   Todo lo de aquí dibuja la app nueva encima del motor de siempre (S, saveEntry, saveHome,
   toggleTodo, openMoneyForm…). Los datos y su formato no cambian. Lo que todavía no tiene
   pantalla propia (el editor de notas) se abre con las pantallas
   del motor, ya con el estilo nuevo, dentro del mismo marco. */
var V3 = null;
(function(){
const R = 'IMGROOT/';
const im = n => `${R}img/${n}.webp`;
const ic = (n, st = '') => `<svg class="ni" viewBox="0 0 24 24" aria-hidden="true"${st ? ` style="${st}"` : ''}>${QI[n] || ''}</svg>`;
const QI = {
  nav: '<path d="M3 11l19-9-9 19-2-8z"/>', folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 3h8a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 2v5M16 2v5"/>', re: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5"/>',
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
  foto: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9.5" r="1.6"/><path d="m21 15.5-4.6-4.6L6.5 20"/>',
  enlace: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
  edit: '<path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>', ext: '<path d="M7 17 17 7M8 7h9v9"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>', asa: '<path d="M5 9h14M5 15h14"/>',
};
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DIAS = ['Do', 'Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá'];
const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
// Dentro de un mismo dibujado nada cambia: lo que se calcula una vez se reutiliza y al terminar se olvida.
let MEMO = null;
const memo = (k, f) => { if (!MEMO) return f(); if (MEMO.has(k)) return MEMO.get(k); const v = f(); MEMO.set(k, v); return v; };
const conMemo = f => { if (MEMO) return f(); MEMO = new Map(); try { return f(); } finally { MEMO = null; } };
const F_SEM = new Intl.DateTimeFormat('es-ES', { weekday: 'long' }), F_DIA = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short' });
const hoyS = () => memo('hoy', todayStr);
const dHasta = s => Math.round((new Date(s + 'T12:00') - new Date(hoyS() + 'T12:00')) / 864e5);
const cuando = s => { if (!s) return ''; const n = dHasta(s); return n === 0 ? 'Hoy' : n === 1 ? 'Mañana' : n === -1 ? 'Ayer' : n < 0 && n > -7 ? `Hace ${-n} días` : n > 0 && n < 7 ? cap(F_SEM.format(new Date(s + 'T12:00'))) : F_DIA.format(new Date(s + 'T12:00')); };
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
// Fondos nítidos: se ven sin desenfocar. Hay una imagen vertical (móvil) y otra apaisada (ordenador), y una miniatura para Ajustes.
// so y sc: cuánto velo llevan en oscuro y en claro para que lo escrito directamente encima se lea bien.
const NITIDOS = [['madera', 'Madera', .34, .62], ['piedra', 'Piedra', .66, .2], ['tela-verde', 'Lino verde', .26, .66], ['tela-marino', 'Lino marino', .2, .66], ['tela-granate', 'Lino granate', .24, .68], ['tela-blanca', 'Lino blanco', .68, .12]].map(([k, n, so, sc]) => ({ k, n, so, sc }));
const nitido = k => NITIDOS.find(f => f.k === k);
const K_LOOK = 'miespacio.v3.look', K_WZ = 'miespacio.widgets.v1', K_VIB = 'miespacio.vibrar.v1', K_DEV = 'miespacio.dispositivo.v1';
const look = () => Object.assign({ telaC: 'lino', telaO: 'cuadros-oscuros', blur: 22, blurN: 0 }, lsG(K_LOOK, {}));
const fondoDe = (L, dk = dark()) => dk ? L.telaO : L.telaC;
const campoBlur = L => nitido(fondoDe(L)) ? 'blurN' : 'blur';   // los nítidos recuerdan su propio desenfoque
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
// Solo ahí: en Windows la barra de título ocupa sitio y el alto de la pantalla cortaba el marco por abajo.
function fitH(){ let h = window.innerHeight; try { if (navigator.standalone && navigator.maxTouchPoints > 1) h = Math.max(h, matchMedia('(orientation: landscape)').matches ? Math.min(window.screen.width, window.screen.height) : Math.max(window.screen.width, window.screen.height)); } catch (e) {} if (!(h > 100)) h = window.innerHeight || document.documentElement.clientHeight; document.documentElement.style.setProperty('--qvh', h + 'px'); }
fitH(); window.addEventListener('resize', fitH); window.addEventListener('orientationchange', () => setTimeout(fitH, 300));
if (window.visualViewport) visualViewport.addEventListener('resize', fitH);
const $q = s => root.querySelector(s), $$q = s => [...root.querySelectorAll(s)];
const view = $q('#qview'), nav = $q('#qnav'), side = $q('#qside'), oldBox = $q('#qold');
oldBox.append($('#app'));
let stack = [{ v: 'inicio' }], wzEdit = false, crearOn = false, query = '', oldOn = false, oldNote = false;
const cur = () => stack[stack.length - 1];

let lookK = '', fondoSrc = '';
function applyLook(){
  const L = look(), dk = dark();
  const f = fondoDe(L, dk), n = nitido(f), blur = L[campoBlur(L)], src = im('telas/' + f + (n ? isDesk() ? '-ordenador' : '-movil' : '')), k = [src, blur, dk].join();
  if (k !== lookK) {   // solo si cambia: tocarlo obliga al navegador a recalcular toda la página
    const primera = !lookK; lookK = k;
    const pon = () => {
      if (lookK !== k) return;   // mientras llegaba la imagen se ha elegido otro
      const h = document.documentElement, url = `url(${src})`;
      $q('#qtela').style.backgroundImage = url; $q('#qbg').style.backgroundImage = url;
      h.style.setProperty('--qblur', blur + 'px'); h.classList.toggle('qnit', !!n && !blur);
      if (n) h.style.setProperty('--qveil', dk ? `rgba(0,0,0,${n.so})` : `rgba(246,246,248,${n.sc})`); else h.style.removeProperty('--qveil');
      if (lampOn()) lampara();   // con la clase del fondo ya puesta
    };
    if (primera || src === fondoSrc) pon(); else { const i = new Image(); i.src = src; i.decode().then(pon, pon); }   // el fondo anterior se queda hasta que el nuevo está listo
    fondoSrc = src;
  }
  const eraD = root.classList.contains('qd'); root.classList.toggle('qd', isDesk());
  document.documentElement.classList.toggle('qdesk', isDesk());
  if (eraD !== isDesk() || lampOn() !== document.documentElement.classList.contains('qlampon')) lampara();
  const tc = document.querySelector('meta[name="theme-color"]'); if (tc && tc.content !== '#000000') tc.content = '#000000';
}

/*LAMPARA*/
/* ---------- datos (del motor) ---------- */
const items = () => S.home.order.flatMap(id => { const it = S.home.items[id]; return !it ? [] : it.kind === 'group' ? [it, ...(it.children || []).map(c => S.home.items[c]).filter(Boolean)] : [it]; });
const topItems = () => S.home.order.map(id => S.home.items[id]).filter(Boolean);
const ofKind = k => items().filter(it => it.kind === k);
// Las cosas de cada sección. Siempre una lista nueva, porque quien la pide la ordena.
const porSec = () => { const m = new Map(); for (const e of S.entries.values()) { const l = m.get(e.folder); if (l) l.push(e); else m.set(e.folder, [e]); } return m; };
const ents = fid => MEMO ? (memo('ents', porSec).get(fid) || []).slice() : folderEntries(fid);
const rems = () => memo('rems', () => ofKind('list').flatMap(it => sortedSnips(it.id)));   // a igual hora manda el orden puesto a mano
const remDay = e => e.day || hoyS();
const pend = () => rems().filter(e => !e.done);
const notesIn = (fid, sub) => ents(fid).filter(e => !e.t && (sub === undefined || effSub(e) === sub)).sort((a, b) => (b.rep || 0) - (a.rep || 0) || b.updated - a.updated);
// Color de una carpeta: el suyo o, si no tiene, uno fijo según su sitio (el mismo en la lista y dentro)
const colSub = e => e.col || FOLD_KEYS[Math.max(0, subsIn(e.folder, effSub(e)).findIndex(x => x.id === e.id)) % 8];
const subsIn = (fid, parent = '') => ents(fid).filter(e => isSub(e) && effSub(e) === parent).sort((a, b) => (a.pos || 0) - (b.pos || 0) || a.created - b.created);
// El número de cada sección: lo que queda por hacer (recordatorios, hábitos de hoy, bandeja) o las notas que hay. En el resto no sale número.
const countOf = it => it.kind === 'list' ? ents(it.id).filter(e => !e.done && remDay(e) <= hoyS()).length : it.kind === 'group' ? (it.children || []).length : it.kind === 'habits' ? ents(it.id).filter(e => !e.t && !habitSet(e).has(dkey(new Date()))).length : it.kind === 'notes' ? ents(it.id).filter(e => !e.t).length : it.kind === 'media' ? ents(it.id).filter(e => e.dow !== 2).length : 0;
function mkEntry(o){
  if (!canWrite()) { toast('Ahora no se puede guardar', 'cloud-off'); return null; }
  const now = Date.now(); let min = 0; for (const e of ents(o.folder)) if (e.pos < min) min = e.pos;
  const e = cleanEntry(newId(), { created: now, updated: now, pos: min - 1000, ...o });
  S.entries.set(e.id, e); saveEntry(e); scheduleRender(); return e;
}

/* ---------- navegación ---------- */
function exitOld(){ if (!oldOn) { sueltaNota(); oldBox.classList.remove('on'); return; } seco = true; oldNote = oldBox.classList.contains('nota'); try { if (Editor.id) closeNote(true); } catch (e) {} try { if (G.id) closeGroup(); if (S.folder) closeFolder(); } catch (e) {} seco = false; oldNote = false; oldOn = false; sueltaNota(); oldBox.classList.remove('on'); nav.classList.remove('hide'); }
function go(v, how = 'push'){ exitOld(); crearClose(); sticky = null; if (isDesk()) { stack = v.root ? [v] : [...stack, v]; draw('fade'); } else { stack.push(v); draw(how); } }
function back(){ sticky = null; if (stack.length > 1) { stack.pop(); draw('pop'); } }
let sticky = null;   // sección sobre la que se ha abierto un menú desde otra pantalla (el motor la necesita para editar)
function tab(v){ exitOld(); sticky = null; wzEdit = false; crearClose(); stack = [{ v }]; S.folder = null; draw('fade'); }
function open(id){
  const it = S.home.items[id]; if (!it) return; vib();
  if (it.kind === 'link') { const u = safeUrl(it.url); if (u) { const a = document.createElement('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener'; a.click(); } return; }
  if (it.kind === 'group') { exitOld(); if (isDesk()) { stack = [{ v: 'grp', id }]; draw('fade'); } else go({ v: 'grp', id }); return; }
  if (it.kind === 'cal') { tab('hoy'); return; }
  if (!['notes', 'list', 'money', 'habits', 'copy', 'uni', 'dir', 'media', 'split'].includes(it.kind)) { openOld(() => openFolder(id)); return; }
  exitOld(); sticky = null;
  const c = cur(), v = { v: 'sec', id };
  if (c.v === v.v && c.id === id && !c.sub && !c.subj) { draw('stay'); return; }      // ya estás aquí
  if (isDesk()) { stack = c.v === 'grp' && groupOf(id) && groupOf(id).id === c.id ? [c, v] : [v]; draw('fade'); } else go(v);
}
// Entrar en una carpeta
function openSub(fid, sub){
  const e = S.entries.get(sub); if (!e) return; vib(); exitOld(); sticky = null;
  const subj = e.subj && (S.home.items[fid] || {}).kind === 'uni' ? e.subj : '';
  const chain = [{ v: 'sec', id: fid }, ...(subj ? [{ v: 'sec', id: fid, subj }] : []), ...subPath(sub).map(x => ({ v: 'sec', id: fid, sub: x.id, ...(subj ? { subj } : {}) }))];
  // dentro de la misma sección, «atrás» sube carpeta a carpeta; desde fuera (Buscar, Hoy…), vuelve a donde estabas
  const c = cur(), at = c.v === 'sec' && c.id === fid ? stack.findIndex(x => x.v === 'sec' && x.id === fid) : -1;
  stack = at < 0 ? [...stack, chain[chain.length - 1]] : [...stack.slice(0, at), ...chain]; draw(isDesk() ? 'fade' : 'push');
}
// Entrar en una asignatura
function openSubj(name){
  const u = ofKind('uni')[0]; if (!u || !name) return; vib(); exitOld(); sticky = null;
  const v = { v: 'sec', id: u.id, subj: name }, c = cur();
  if (c.v === 'sec' && c.id === u.id && c.subj === name && !c.sub) return;
  go(v);
}
function openHor(){ const u = ofKind('uni')[0]; if (!u) return; vib(); const v = { v: 'hor', id: u.id, cuat: cuatNow() }; go(v); }
// Pantallas del motor (nota, horario…) dentro del marco
function openOld(fn){
  crearClose(); lampVieja(); oldOn = true; oldBox.classList.add('on'); nav.classList.add('hide');
  try { fn(); } catch (e) { console.error(e); }
}
const folderOf = c => c.v === 'sec' || c.v === 'hor' ? c.id : c.v === 'hoy' ? (ofKind('uni')[0] || {}).id || null : sticky;
function closeOld(){
  if (!oldOn) return; const nota = oldBox.classList.contains('nota');
  oldOn = false; oldNote = false; nav.classList.remove('hide'); if (!nota) oldBox.classList.remove('on');
  S.folder = folderOf(cur()); draw('stay');
  if (nota) cierraNota();
}

/* ---------- la nota se abre desde donde la tocas y vuelve a su sitio ---------- */
let notaId = '', toque = null, anim = null, seco = false;
const PUERTAS = ['open', 'sub', 'subj', 'grp'];
root.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('[data-note],[data-ent],[data-open],[data-sub],[data-subj],[data-grp],button'); if (!b || oldBox.contains(b)) return;
  toque = b.getBoundingClientRect();
  const n = b.matches('[data-open],[data-sub],[data-subj],[data-grp],[data-tab]') ? dibujo(b) : null; viaje = n ? { n, r: n.getBoundingClientRect(), t: Date.now() } : null;
  const k = PUERTAS.find(x => b.dataset[x] !== undefined);
  puerta = k && view.contains(b) ? { sel: `[data-${k}="${CSS.escape(b.dataset[k])}"]`, r: toque, t: Date.now() } : null;
}, true);
const quieto = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const caja = () => isDesk() ? $('#app') : oldBox;
function sueltaNota(){ if (anim) { const a = anim; anim = null; a.forEach(x => x.cancel()); } oldBox.classList.remove('nota', 'cerrando'); oldBox.style.transform = ''; }
function tarjeta(id){
  if (!id) return null;
  const el = view.lastElementChild && view.lastElementChild.querySelector(`[data-note="${id}"],[data-ent="${id}"]`); if (!el) return null;
  const r = el.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < window.innerHeight ? r : null;
}
function preparaNota(id){
  const cambio = oldOn && oldBox.classList.contains('nota') && !anim;   // de una nota a otra (un enlace): sin animación
  if (!cambio) sueltaNota();
  notaId = id; const desde = cambio ? null : tarjeta(id) || toque; oldBox.classList.add('nota');
  return cambio ? false : desde;
}
// fotogramas de «la tarjeta se convierte en la nota»: en el móvil se destapa; en el ordenador crece desde la tarjeta
function deTarjeta(el, r){
  const b = el.getBoundingClientRect();
  if (!r) return { opacity: 0, transform: 'translateY(24px) scale(.96)' };
  if (isDesk()) { const s = Math.max(.3, Math.min(.9, r.width / b.width)); return { opacity: 0, transform: `translate(${r.left + r.width / 2 - b.left - b.width / 2}px,${r.top + r.height / 2 - b.top - b.height / 2}px) scale(${s})` }; }
  const m = v => Math.max(0, v).toFixed(0);
  return { opacity: .2, clipPath: `inset(${m(r.top - b.top)}px ${m(b.right - r.right)}px ${m(b.bottom - r.bottom)}px ${m(r.left - b.left)}px round 24px)` };
}
const entera = () => isDesk() ? { opacity: 1, transform: 'none' } : { opacity: 1, clipPath: 'inset(0px 0px 0px 0px round 0px)' };
function abreNota(desde){
  if (desde === false || !oldOn || quieto()) return;
  const el = caja(); if (!el.animate) return;
  anim = [el.animate([deTarjeta(el, desde), { opacity: 1, offset: .45 }, entera()], { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' })];
  if (isDesk()) anim.push(oldBox.animate([{ backgroundColor: 'rgba(0,0,0,0)' }, {}], { duration: 300 }));
  const mias = anim; mias[0].onfinish = () => { if (anim === mias) anim = null; };
}
function cierraNota(){
  const el = caja(), id = notaId; notaId = '';
  if (seco || quieto() || !el.animate) { sueltaNota(); oldBox.classList.remove('on'); return; }
  oldBox.classList.add('cerrando');
  const fin = () => { oldBox.classList.remove('on'); sueltaNota(); };
  if (oldBox.style.transform) {   // se ha cerrado deslizando: sigue hacia fuera
    anim = [oldBox.animate([{ transform: oldBox.style.transform }, { transform: 'translateX(105%)' }], { duration: 240, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' })];
  } else {
    const hasta = deTarjeta(el, tarjeta(id));
    anim = [el.animate([entera(), { opacity: .9, offset: .55 }, { ...hasta, opacity: 0 }], { duration: 320, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'forwards' })];
    if (isDesk()) anim.push(oldBox.animate([{}, { backgroundColor: 'rgba(0,0,0,0)' }], { duration: 320, fill: 'forwards' }));
  }
  const mias = anim; mias[0].onfinish = () => { if (anim === mias) fin(); };
}
// En el ordenador, tocar fuera de la nota la cierra
oldBox.addEventListener('pointerdown', ev => { if (ev.target === oldBox && oldBox.classList.contains('nota')) { ev.preventDefault(); closeNote(false); } });
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && oldOn && oldBox.classList.contains('nota') && !scrim && !document.querySelector('.sheet.show,.dialog')) closeNote(false); });
// En el móvil, deslizar desde el borde arrastra la nota entera y deja ver de dónde venías
let ns = null;
oldBox.addEventListener('touchstart', ev => {
  ns = null; const t = ev.touches[0]; if (isDesk() || !oldBox.classList.contains('nota') || t.clientX > 28 || ev.touches.length > 1) return;
  ev.stopPropagation(); ns = { x0: t.clientX, y0: t.clientY, x: t.clientX, t: ev.timeStamp, v: 0, on: false };
}, { capture: true, passive: true });
oldBox.addEventListener('touchmove', ev => {
  if (!ns) return; const t = ev.touches[0], dx = t.clientX - ns.x0, dy = t.clientY - ns.y0;
  if (!ns.on) { if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { ns = null; return; } if (dx < 10 || dx < Math.abs(dy)) return; ns.on = true; }
  if (ev.cancelable) ev.preventDefault();
  const dt = ev.timeStamp - ns.t; if (dt > 0) ns.v = (t.clientX - ns.x) / dt; ns.x = t.clientX; ns.t = ev.timeStamp;
  oldBox.style.transform = `translate3d(${Math.max(0, dx)}px,0,0)`;
}, { passive: false });
const nsFin = cancel => {
  if (!ns) return; const s = ns; ns = null; if (!s.on) return;
  const d = s.x - s.x0;
  if (!cancel && d > 24 && (d / oldBox.clientWidth > .34 || s.v > .45)) { vib(); closeNote(false); return; }
  const de = oldBox.style.transform; oldBox.style.transform = ''; if (oldBox.animate) oldBox.animate([{ transform: de }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.22,1,.36,1)' });
};
oldBox.addEventListener('touchend', () => nsFin(false)); oldBox.addEventListener('touchcancel', () => nsFin(true));
function openNote(id){
  const e = S.entries.get(id); if (!e) return; vib(); soltarNota(); newCtx = null;
  const desde = preparaNota(id);
  oldNote = true;
  openOld(() => { openFolder(e.folder); if (S.home.items[e.folder] && S.home.items[e.folder].kind === 'notes') S.sub = effSub(e); Editor.open(id); backLbl(e.folder, effSub(e), e.subj); pintaNota(); });
  abreNota(desde);
}
let newCtx = null;   // dónde nace la nota nueva (asignatura y carpeta)
const backLbl = (fid, sub, subj) => { const l = $('#nBackLbl'); if (l) l.textContent = (sub && S.entries.get(sub) || {}).title || subj || S.home.items[fid].name; };
function newNoteIn(fid, sub = '', subj = ''){
  if (!canWrite()) return; vib(); soltarNota(); const desde = preparaNota(''); oldNote = true;
  openOld(() => { openFolder(fid); S.sub = sub || ''; newCtx = { cat: sub || '', subj: subj || '' }; newNote(); notaId = Editor.id; backLbl(fid, sub, subj); pintaNota(); });
  abreNota(desde);
}
function oldAdd(fid){ S.folder = fid; const it = S.home.items[fid]; S.moneyMonth = curYM(); try { renderFolder(); } catch (e) {} $('#fAdd').click(); }

/* ---------- dibujar ---------- */
/* ---------- entrar y salir: la pantalla nace de lo que tocas y vuelve a meterse ahí ---------- */
// Todo se mueve con transform y opacity, que los lleva la gráfica sin repintar: recortar la pantalla (clip-path) la repinta entera en cada fotograma.
const conMuelle = !!(window.CSS && CSS.supports && CSS.supports('transition-timing-function', 'linear(0, 1)'));
// un muelle de verdad: arranca con fuerza, se pasa un poco y se asienta. z: cuánto frena (1, nada de rebote)
const muelle = (z, w = 8) => { const d = w * Math.sqrt(1 - z * z), r = []; for (let i = 0; i <= 28; i++) { const t = i / 28; r.push(i === 28 ? 1 : +(1 - Math.exp(-z * w * t) * (Math.cos(d * t) + z * w / d * Math.sin(d * t))).toFixed(4)); } return `linear(${r.join(',')})`; };
const MUELLE = conMuelle ? muelle(.78) : 'cubic-bezier(.2,1.12,.32,1)', SUAVE = 'cubic-bezier(.22,1,.36,1)';
let puerta = null;
// La pantalla se apaga y se enciende por piezas, y el dibujo que tocas (la carpeta, el icono, la ruleta) viaja hasta su sitio nuevo.
let viaje = null;
const dibujo = b => b && (b.querySelector('.qrul') || b.querySelector('img'));
function piezas(el){   // los bloques que se ven; los que ocupan casi toda la pantalla se abren en los suyos
  const alto = window.innerHeight, l = [], mira = (x, n) => {
    if (x.__sola) return;
    const r = x.getBoundingClientRect(); if (!r.width || !r.height || r.bottom < 0 || r.top > alto) return;
    if (n < 4 && x.children.length > 1 && r.height > alto * .45 && !x.matches('.qcard,.qgp,.qinv,button')) { for (const y of x.children) mira(y, n + 1); return; }
    if (n < 4 && x.children.length === 1 && !x.matches('.qcard,.qgp,.qinv,.w,button')) { mira(x.children[0], n + 1); return; }
    l.push({ x, r });
  };
  for (const x of el.children) mira(x, 0);
  return l.length > 24 ? null : l;
}
const lejos = (r, o) => o ? Math.hypot(r.left + r.width / 2 - o.left - o.width / 2, r.top + r.height / 2 - o.top - o.height / 2) : Math.max(0, r.top) + Math.max(0, r.left) * .35;
function enciende(el, o){   // de cerca a lejos de lo que tocas, o de arriba abajo
  const l = piezas(el); if (!l) { el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: SUAVE }); return; }
  const d = l.map(p => lejos(p.r, o)), min = Math.min(...d), max = Math.max(1, Math.max(...d) - min);
  l.forEach(({ x }, i) => {
    const delay = (d[i] - min) / max * 130;
    x.animate([{ transform: 'translateY(14px) scale(.975)' }, { transform: 'none' }], { duration: 480, delay, easing: MUELLE, fill: 'backwards' });
    x.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, delay, easing: SUAVE, fill: 'backwards' });
  });
}
function apaga(old, o){   // de lejos a cerca: lo último en irse es lo que has tocado
  old.style.pointerEvents = 'none'; setTimeout(() => old.remove(), 150);
  const l = piezas(old); if (!l) { old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 80, fill: 'forwards' }); return; }
  const d = l.map(p => lejos(p.r, o)), max = Math.max(1, ...d);
  l.forEach(({ x }, i) => x.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.97)' }], { duration: 80, delay: o ? (1 - d[i] / max) * 50 : 0, fill: 'both' }));
}
function viaja(a, ra, b, vuelta){   // a: dibujo de salida, ra: dónde estaba, b: dibujo de llegada
  if (!a || !b || !ra || !ra.width || a.matches('.qrul') !== b.matches('.qrul') || (a.src || '') !== (b.src || '')) return false;
  const r = b.getBoundingClientRect(), c = $q('#qf'), m = c.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > window.innerHeight) return false;
  const v = document.createElement('div'), y = b.cloneNode(true); v.className = 'qviaja'; v.setAttribute('aria-hidden', 'true');
  v.style.cssText = `left:${r.left - m.left - c.clientLeft}px;top:${r.top - m.top - c.clientTop}px;width:${r.width}px;height:${r.height}px`; y.style.cssText += `;width:${r.width}px;height:${r.height}px;position:static;margin:0`; if (b.matches('.qrul')) { y.style.position = 'relative'; y.style.setProperty('--s', r.width + 'px'); }
  const g = document.createElement('div'); g.append(y); v.append(g); c.append(v);
  const dx = ra.left + ra.width / 2 - r.left - r.width / 2, dy = ra.top + ra.height / 2 - r.top - r.height / 2, s = Math.min(ra.width / r.width, ra.height / r.height), ms = 500;
  // va en arco: sube antes de cruzar, y al volver recorre la misma curva al revés
  const lento = 'cubic-bezier(.5,.02,.2,1)', t = easing => ({ duration: ms, easing, fill: 'both' });
  v.animate([{ transform: `translateX(${dx.toFixed(1)}px)` }, { transform: 'none' }], t(vuelta ? MUELLE : lento));
  g.animate([{ transform: `translateY(${dy.toFixed(1)}px)` }, { transform: 'none' }], t(vuelta ? lento : MUELLE));
  y.animate([{ transform: `scale(${s.toFixed(3)})` }, { transform: 'scale(1)' }], t(MUELLE));
  b.animate([{ visibility: 'hidden' }, { visibility: 'hidden' }], { duration: ms }); if (view.contains(a)) a.style.visibility = 'hidden';
  setTimeout(() => v.remove(), ms); return true;
}
const cabeza = el => el.querySelector('.qdh h1 img,.qhead .qic,.qsh img');
function entra(el, old, o){
  const w = viaje; viaje = null; view.append(el);
  if (el.__c.v === 'buscar') lupa(el.querySelector('.qsearch'), true); else if (old && old.__c && old.__c.v === 'buscar' && !o) lupa(old.querySelector('.qsearch'), false);
  if (w && Date.now() - w.t < 700) { const b = w.n.matches('.qrul') ? el.querySelector('.qrul') : cabeza(el); if (viaja(w.n, w.r, b) && w.n.matches('.qrul')) el.classList.remove('enc'); }   // la ruleta ya viene encendida
  enciende(el, o); if (old) apaga(old, o);
}
function sale(el, old, sel, st){
  view.append(el); el.scrollTop = st || 0; viaje = null;
  const t = el.querySelector(sel), r = t && t.getBoundingClientRect(), o = r && r.width && r.bottom > 0 && r.top < window.innerHeight ? r : null;
  if (o) { const b = dibujo(t), a = b && (b.matches('.qrul') ? old.querySelector('.qrul') : cabeza(old)); if (a && viaja(a, a.getBoundingClientRect(), b, true)) el.classList.remove('enc'); }
  enciende(el, o); apaga(old, o);
}
/* ---------- las listas se recolocan solas: lo que entra aparece, lo que se va se apaga y el resto se desliza ---------- */
const PIEZA = '.qrow,.qnote,.qsq,.qhab,.w,.qfc,.qcard,.qgp', DATO = '[data-todo],[data-note],[data-ent],[data-mov],[data-sq],[data-more],[data-sub],[data-w]';
const clave = x => { if (x.matches('.qcard,.qgp,.w')) return ''; const d = x.matches(DATO) ? x : x.querySelector(DATO); if (!d) return ''; for (const k of ['todo', 'note', 'ent', 'mov', 'sq', 'more', 'sub']) if (d.dataset[k]) return d.dataset[k]; return ''; };
function fotoLista(el){
  const p = [...el.querySelectorAll(PIEZA)]; if (!p.length || p.length > 400) return null;
  const f = { por: new Map(), rep: new Set(), fuera: [] }, alto = window.innerHeight;
  for (const x of p) { const r = x.getBoundingClientRect(), k = clave(x); if (!r.width) continue; if (k && f.por.has(k)) f.rep.add(k); f.por.set(k || x, { r, x, ve: r.bottom > 0 && r.top < alto }); }
  return f;
}
function lasQueSeVan(f, nuevo){   // justo antes de cambiar: copia de las filas que ya no van a estar
  const q = new Set([...nuevo.querySelectorAll(PIEZA)].map(clave));
  const van = [...f.por].filter(([k]) => typeof k === 'string' && !q.has(k)), vienen = [...q].filter(k => k && !f.por.has(k));
  if (van.length + vienen.length > 12) { f.todo = true; return; }   // ha cambiado todo (otro mes, otra pestaña): no es una fila que se mueve
  for (const [k, v] of van) if (v.ve && !f.rep.has(k)) f.fuera.push({ r: v.r, x: v.x.cloneNode(true) });
}
function recoloca(el, f){
  const mov = new Map(), nuevas = [], alto = window.innerHeight, l = [];
  for (const x of el.querySelectorAll(PIEZA)) { const k = clave(x); if (!f.rep.has(k)) l.push([x, k, x.getBoundingClientRect()]); }
  for (const [x, k, r] of l) {
    if (!r.width) continue; const v = f.por.get(k || x);
    if (!v) { if (k && r.bottom > 0 && r.top < alto) nuevas.push(x); continue; }
    const dx = v.r.left - r.left, dy = v.r.top - r.top; if (v.ve || (r.bottom > 0 && r.top < alto)) mov.set(x, [dx, dy]);
  }
  for (const [x, [dx, dy]] of mov) {
    let p = x.parentNode, a = dx, b = dy; while (p && p !== el) { if (mov.has(p)) { a -= mov.get(p)[0]; b -= mov.get(p)[1]; break; } p = p.parentNode; }
    if (Math.abs(a) + Math.abs(b) > 1) x.animate([{ transform: `translate(${a}px,${b}px)` }, { transform: 'none' }], { duration: 420, easing: MUELLE });
  }
  for (const x of nuevas) { let p = x.parentNode; while (p && p !== el && !nuevas.includes(p)) p = p.parentNode; if (p === el) x.animate([{ opacity: 0, transform: 'translateY(-10px) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: MUELLE }); }
  const c = $q('#qmain'), b = c.getBoundingClientRect();
  for (const { r, x } of f.fuera) {
    x.classList.add('qseva'); x.setAttribute('aria-hidden', 'true'); x.style.cssText += `;left:${r.left - b.left}px;top:${r.top - b.top}px;width:${r.width}px;height:${r.height}px`; c.append(x);
    x.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(.94)' }], { duration: 200, easing: 'ease-out', fill: 'forwards' }); setTimeout(() => x.remove(), 210);
  }
}
// La marca de lo elegido (barra lateral, pestañas, barra de abajo) resbala de un sitio a otro
const MARCA = '.it.on,.qtb.on,.qseg>.on';   // (el botón de la lámpara también lleva «on», pero no es una marca)
const marcada = c => { const e = c && c.querySelector(MARCA); return e ? { e, r: e.getBoundingClientRect() } : null; };
function resbala(c, a){
  if (!a || !a.r.width || quieto()) return; const e = c.querySelector(MARCA); if (!e || e === a.e || !e.animate) return;
  const r = e.getBoundingClientRect(); if (!r.width) return;
  const dx = a.r.left - r.left, dy = a.r.top - r.top, sx = a.r.width / r.width, sy = a.r.height / r.height, k = Math.min(.22, Math.hypot(dx, dy) / 900 + .06), h = Math.abs(dx) > Math.abs(dy);
  const mx = (1 + sx) / 2 * (h ? 1 + k : 1 - k / 3), my = (1 + sy) / 2 * (h ? 1 - k / 2 : 1 + k);   // a mitad de camino se estira hacia donde va
  try { e.animate([{ transform: `translate(${dx}px,${dy}px) scale(${sx},${sy})` }, { transform: `translate(${dx / 2 + r.width * ((1 + sx) / 2 - mx) / 2}px,${dy / 2 + r.height * ((1 + sy) / 2 - my) / 2}px) scale(${mx},${my})` }, { transform: 'none' }], { duration: 440, easing: MUELLE, pseudoElement: '::before' }); } catch (e) {}
}
// se mide todo junto justo antes de pintar, para no obligar a colocar la página dos veces
const resbalaLuego = (c, e) => { if (e && !e.classList.contains('on')) requestAnimationFrame(() => { if (e.isConnected) resbala(c, { e, r: e.getBoundingClientRect() }); }); };
root.addEventListener('click', ev => {
  const c = ev.target.closest && ev.target.closest('.qseg'), a = marcada(c); if (!a) return;
  setTimeout(() => requestAnimationFrame(() => { if (c.isConnected) resbala(c, a); }));   // después de que la pantalla se haya puesto al día
}, true);
function pantalla(c, html = screen(c)){
  const el = document.createElement('div'); el.className = 'qscr'; el.innerHTML = html; el.__h = html; el.__c = c;
  let last = c.st || 0;
  el.addEventListener('scroll', () => { const y = el.scrollTop; c.st = y; if (!isDesk() && !crearOn) { if (y > last + 6 && y > 80) nav.classList.add('hide'); else if (y < last - 6) nav.classList.remove('hide'); } last = y; }, { passive: true });
  return el;
}
/* ---------- actualizar sin rehacer ---------- */
// Al refrescar una pantalla solo se toca lo que ha cambiado: lo que estás escribiendo, el foco, las filas
// deslizadas hacia un lado y las animaciones a medias siguen como estaban. Con `el.__h = ''` se rehace entera.
const llave = n => { if (n.nodeType !== 1) return ''; let k = ''; for (const a of n.attributes) if (a.name.startsWith('data-')) k += a.name + '=' + a.value + ';'; return k && n.nodeName + k; };
function actualiza(el, h, antes){
  if (el.__h === h) return false; let f = null;
  if (el.__h) { const t = document.createElement('template'); t.innerHTML = h; if (antes) antes(t.content); quitaMudas(el); f = fotoCambios(el, t.content); iguala(el, t.content); } else el.innerHTML = h;
  el.__h = h; if (f) animaCambios(el, f); return true;
}
function iguala(a, b){   // deja los hijos de a como los de b
  const nuevas = new Set(), viejas = new Map(); let c = a.firstChild;
  for (const n of b.childNodes) { const k = llave(n); if (k) nuevas.add(k); }
  for (const n of a.childNodes) { const k = llave(n); if (k && !viejas.has(k)) viejas.set(k, n); }
  for (const n of [...b.childNodes]) {
    let kc; while (c && (kc = llave(c)) && !nuevas.has(kc)) { const x = c; c = c.nextSibling; x.remove(); }
    const k = llave(n), m = k ? viejas.get(k) : c && !kc && c.nodeName === n.nodeName ? c : null;
    if (!m) { a.insertBefore(n, c); continue; }
    if (k) viejas.delete(k);
    if (m === c) c = c.nextSibling; else a.insertBefore(m, c);
    if (m.isEqualNode(n)) continue;
    if (m.nodeType !== 1) { if (m.nodeValue !== n.nodeValue) m.nodeValue = n.nodeValue; continue; }
    for (const x of [...m.attributes]) if (!n.hasAttribute(x.name)) m.removeAttribute(x.name);
    for (const x of n.attributes) if (m.getAttribute(x.name) !== x.value) { m.setAttribute(x.name, x.value); if (x.name === 'value' && m !== document.activeElement) m.value = x.value; }
    iguala(m, n);
  }
  while (c) { const x = c; c = c.nextSibling; x.remove(); }
}
// Si había una búsqueda escrita dentro de la sección, se vuelve a aplicar sobre lo recién dibujado
const refiltra = el => el.querySelectorAll('[data-qdeep],[data-qsec]').forEach(i => { if (i.value) i.dispatchEvent(new Event('input', { bubbles: true })); });
function draw(how){
  if (F.on) { if (how === 'stay') { pintaFaro(); return; } faroFuera(); }
  if (how === 'stay' && ((od && od.on) || (ar && ar.on))) return;
  applyLook();
  // si la carpeta o la sección en la que estabas ya no existe, sube a la de encima
  if (S.ready || S.mode === 'local') while (stack.length > 1 && ((cur().sub && !S.entries.has(cur().sub)) || (cur().id && !S.home.items[cur().id]))) stack.pop();
  if ((S.ready || S.mode === 'local') && cur().id && !S.home.items[cur().id]) stack = [{ v: 'inicio' }];
  borde('carga', !S.ready && S.mode !== 'local');
  const c = cur();
  if (!oldOn) S.folder = folderOf(c);
  const html = screen(c);
  const old = view.lastElementChild;
  if (how === 'stay' && old) { const st = old.scrollTop, f = old.__h && old.__h !== html && old.__c === c && !oldOn && old.animate && !quieto() ? fotoLista(old) : null; if (actualiza(old, html, f && (n => lasQueSeVan(f, n)))) { old.scrollTop = st; refiltra(old); if (f && !f.todo) recoloca(old, f); } drawNav(); drawSide(); return; }
  const el = pantalla(c, html); el.classList.add('enc'); setTimeout(() => el.classList.remove('enc'), 1700);
  const mueve = el.animate && !quieto(), desde = mueve && how !== 'pop' && puerta && Date.now() - puerta.t < 700 ? puerta : null;
  const vuelve = mueve && how === 'pop' && old && old.__c && old.__c.desde;
  puerta = null; if (desde) c.desde = desde.sel;
  if (!desde && !vuelve) { if (how === 'pop' && isDesk()) how = 'fade'; if (how === 'push') el.classList.add('in'); else if (how === 'fade' || !how) el.classList.add('fade'); }
  if (desde) entra(el, old, desde.r);
  else if (vuelve) sale(el, old, vuelve, c.st);
  else if (mueve && how === 'fade') { el.classList.remove('fade'); entra(el, old, null); }
  else if (how === 'pop' && old) { el.classList.add('under'); view.append(el); old.style.pointerEvents = 'none'; requestAnimationFrame(() => requestAnimationFrame(() => { el.classList.remove('under'); old.classList.add('in'); setTimeout(() => old.remove(), 500); })); }
  else { view.append(el); requestAnimationFrame(() => requestAnimationFrame(() => { el.classList.remove('in', 'fade'); if (old) { if (how === 'push') old.classList.add('under'); else { old.style.transition = 'opacity .1s linear'; old.style.opacity = 0; } setTimeout(() => old.remove(), 500); } })); }
  if (c.st) requestAnimationFrame(() => { el.scrollTop = c.st; });
  if (!oldOn) nav.classList.remove('hide');
  drawNav(); drawSide();
}
let drawQ = false;
const refresh = () => { if (drawQ) return; const q = hechoT - Date.now(); if (q > 0) { drawQ = true; setTimeout(() => { drawQ = false; refresh(); }, q); return; } drawQ = true; requestAnimationFrame(() => { drawQ = false; if (S.ready || S.mode === 'local') draw('stay'); }); };

/*FARO*/
/*TRANSICIONES*/
function drawNav(){
  if (isDesk()) { nav.innerHTML = ''; nav.__h = ''; return; }
  nav.classList.toggle('qup', crearOn);
  const r = stack[0].v, t = (v, l, i) => `<button type="button" class="qtb qp ${r === v && !oldOn ? 'on' : ''}" data-tab="${v}">${i}${l}</button>`;
  const h = t('inicio', 'Inicio', `<img src="${im(dark() ? 'iconos/casa-oscuro' : 'iconos/casa')}" alt="">`) + t('buscar', 'Buscar', ic('search')) +
    `<button type="button" class="qadd qp ${crearOn ? 'open' : ''}" data-act="crear" aria-label="Crear"><span class="bb"><img src="${im(dark() ? 'cristal/burbuja-oscuro' : 'cristal/burbuja-claro')}" alt="">${ic('plus')}</span></button>` +
    t('hoy', 'Hoy', ic('cal')) + t('ajustes', 'Ajustes', ic('set'));
  const a = nav.__h !== h && nav.querySelector(MARCA); actualiza(nav, h); resbalaLuego(nav, a);
}
function drawSide(){
  if (!isDesk()) { side.innerHTML = ''; side.__h = ''; return; }
  conMemo(pintaLado);
}
function pintaLado(){
  const c = [...stack].reverse().find(x => x.id && S.home.order.includes(x.id)) || stack[0], on = (v, id) => (id ? c.id === id : c.v === v) && !oldOn ? 'on' : '';
  const h = `<div class="me"><img src="${im(dark() ? 'logo-pp-oscuro' : 'logo-pp-claro')}" alt=""><div><b>Mi espacio</b><span>Pablo</span></div>${lampBtn('')}<button type="button" class="crear qp ${crearOn ? 'open' : ''}" data-act="crear" aria-label="Crear" title="Crear">${ic('plus')}</button></div>
    <button type="button" class="qsearch" data-tab="buscar">${ic('search')}<span>Buscar</span></button>
    <button type="button" class="it ${on('inicio')}" data-tab="inicio"><img src="${im(dark() ? 'iconos/casa-oscuro' : 'iconos/casa')}" alt="">Inicio</button>
    <button type="button" class="it ${on('hoy')}" data-tab="hoy"><img src="${im('iconos/calendario')}" alt="">Hoy<span class="qcnt">${nm('hoy', pend().filter(e => remDay(e) <= hoyS()).length || '')}</span></button>
    <div class="cap">Secciones</div><div class="qhint">Mantén pulsado y arrastra para ordenar</div>
    ${topItems().filter(it => it.kind !== 'cal').map(it => `<button type="button" class="it ${on('sec', it.id)}" data-open="${esc(it.id)}" data-sort="${esc(it.id)}"><img src="${secImg(it)}" alt="">${esc(it.name)}<span class="qcnt">${countOf(it) || ''}</span></button>`).join('')}
    <div style="flex:1;min-height:12px"></div>
    <button type="button" class="it ${on('ajustes')}" data-tab="ajustes"><img src="${im('iconos/ajustes')}" alt="">Ajustes</button>`;
  const a = side.__h && side.__h !== h && side.querySelector(MARCA); actualiza(side, h); resbalaLuego(side, a);
}

const screen = c => conMemo(() => pinta(c));
function pinta(c){
  if (!S.ready && S.mode !== 'local') return `<div class="qempty" style="padding-top:40vh">Cargando…</div>`;
  if (c.v === 'inicio') return inicio();
  if (c.v === 'buscar') return buscar();
  if (c.v === 'ajustes') return ajustes();
  if (c.v === 'sec') return isDesk() ? dSec(c.id, c.sub, c.subj) : mSec(c.id, c.sub, c.subj);
  if (c.v === 'hor') return horario(c);
  if (c.v === 'hoy') return hoyScr(c);
  if (c.v === 'grp') return grupo(c.id);
  if (c.v === 'ord') return ordenar(c.id);
  return '';
}
const backBar = (extra = '') => (isDesk() && stack.length < 2) ? '' : `<div class="qtop"><button type="button" class="qrb qp" data-act="back" aria-label="Atrás">${ic('back')}</button><div class="qr">${extra}</div></div>`;

/* ================= INICIO ================= */
const WZ_ALL = { semana: 'Semana', faro: 'Faro', cuatri: 'Cuatrimestre', uni: 'Universidad', secciones: 'Tus secciones', recordatorios: 'Recordatorios', gastos: 'Gastos del mes', bandeja: 'Bandeja', racha: 'Hábitos de hoy', textos: 'Textos rápidos', clases: 'Clases de hoy' };
const WZ_DEF = ['semana', 'faro', 'cuatri', 'uni', 'secciones', 'recordatorios', 'gastos', 'bandeja', 'racha', 'textos'];
function wzConf(){ const o = lsG(K_WZ, null); let on = (o && Array.isArray(o.on) ? o.on : WZ_DEF).filter(k => WZ_ALL[k] || (k.startsWith('sec:') && S.home.items[k.slice(4)])); if (o && Array.isArray(o.on) && !o.v3) on = WZ_DEF.filter(k => on.includes(k) || k === 'secciones'); if (o && Array.isArray(o.on) && !o.faro && !on.includes('faro')) on.splice(on.indexOf('semana') + 1, 0, 'faro'); return { on: [...new Set(on)], off: Object.keys(WZ_ALL).filter(k => !on.includes(k)) }; }
const wzSet = on => lsS(K_WZ, { on, v3: 1, faro: 1 });
let wzDay = '';
function inicio(){
  const now = new Date(), fecha = cap(now.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }));
  const cf = wzConf();
  let h = isDesk()
    ? `<div class="qhead" style="padding-top:6px"><div><div class="qdd" style="font-size:19px">${fecha}</div></div><button type="button" class="qbtn ${wzEdit ? '' : 'alt'} qp" data-act="wzedit">${icx('wz', wzEdit ? 'check' : 'grid')}${nm('wz', wzEdit ? 'Listo' : 'Ordenar widgets')}</button></div>`
    : `<div class="qhead"><div><div class="qdd">${fecha}</div><h1>Mi espacio</h1></div>${lampBtn('qlbm')}<button type="button" class="qpp qp" data-tab="ajustes" aria-label="Ajustes"><img src="${im(dark() ? 'logo-pp-oscuro' : 'logo-pp-claro')}" alt=""></button></div>`;
  if (S.banner) h += '';
  if (wzEdit && cf.on.includes('semana')) h += `<div style="margin-bottom:26px">${calElige()}</div>`;
  h += `<div class="qw ${wzEdit ? 'ed' : ''}">` + cf.on.map((k, i) => { const w = widget(k); if (!w && !wzEdit) return ''; return `<div ${w ? `data-ord="${esc(k)}" data-ot="w"` : ''} class="w ${k === 'bandeja' || k.startsWith('sec:') ? 's1' : ''} ${k === 'secciones' ? 's4' : ''}">${w || `<div class="qcard" style="opacity:.6">${esc(WZ_ALL[k] || 'Sección')} · sin datos todavía</div>`}<div class="qctl"><button type="button" data-wmv="${i}:-1" aria-label="Subir">${ic('up')}</button><button type="button" data-wmv="${i}:1" aria-label="Bajar">${ic('down')}</button><button type="button" data-whide="${k}" aria-label="Quitar">${ic('minus')}</button></div></div>`; }).join('') + `</div>`;
  if (wzEdit) {
    h += `<div class="qs13" style="padding:12px 6px 0">Mantén pulsado y arrastra para cambiar el orden.</div>`;
    h += `<button type="button" class="qrow qp" data-act="ordsec" style="margin-top:16px"><span class="qg"><span class="qt15" style="display:block">Ordenar tus secciones</span><span class="qs13" style="display:block">En qué orden salen los cuadrados</span></span>${ic('right')}</button>`;
    const secs = items().filter(it => it.kind !== 'group' && !cf.on.includes('sec:' + it.id));
    h += `<div class="qcard" style="margin-top:16px"><div class="qlbl"><span>Widgets que no están en el Inicio</span></div><div class="qrows">${cf.off.length ? cf.off.map(k => `<button type="button" class="qrow qp" data-wshow="${k}"><span class="qg qt15">${esc(WZ_ALL[k])}</span><span class="qchip on" style="height:32px">${ic('plus')}Añadir</span></button>`).join('') : '<div class="qs13" style="padding:4px 8px 8px">Están todos puestos.</div>'}</div></div>`;
    h += `<div class="qcard" style="margin-top:12px"><div class="qlbl"><span>Secciones como cuadrado suelto</span></div><div class="qrows">${secs.map(it => `<button type="button" class="qrow qp" data-wshow="sec:${esc(it.id)}"><img src="${secImg(it)}" alt="" style="width:30px;height:30px;object-fit:contain"><span class="qg qt15">${esc(it.name)}</span><span class="qchip on" style="height:32px">${ic('plus')}Añadir</span></button>`).join('') || '<div class="qs13" style="padding:4px 8px 8px">Ya están todas.</div>'}</div><div class="qs13" style="padding:10px 8px 2px">Para agrupar secciones en una carpeta, mantén pulsado un cuadrado.</div></div>`;
  }
  if (!isDesk()) h += `<div class="qcenter"><button type="button" class="qbtn ${wzEdit ? '' : 'alt'} qp" data-act="wzedit">${icx('wz', wzEdit ? 'check' : 'grid')}${nm('wz', wzEdit ? 'Listo' : 'Ordenar el Inicio')}</button></div>`;
  return h;
}
const COL8 = ['#7fd1ae', '#8fb8ef', '#f3a98c', '#b9a7f0', '#ecd38b', '#f0a6c8', '#9ad0e6', '#c7c7cc'];
const catName = c => { const x = CATS.find(z => z.k === c); return x ? x.n : cap(c || 'otros'); };
function semestre(now = new Date()){ const y = now.getFullYear(), c2 = cuatNow(now) === '2'; const a = c2 ? new Date(y, 1, 1) : new Date(now.getMonth() >= 7 ? y : y - 1, 8, 10), b = c2 ? new Date(y, 5, 30) : new Date(now.getMonth() >= 7 ? y + 1 : y, 0, 31); return { a, b, c2, p: Math.max(0, Math.min(1, (now - a) / (b - a))) }; }
const examenes = () => memo('exs', leeExamenes);
function leeExamenes(){ const u = ofKind('uni')[0]; if (!u) return null; try { if (!V3._calAsked) { V3._calAsked = 1; Cal.maybe(); } } catch (e) {} const c = uniCal(u); if (!c || !c.found || !c.ev) return { u, list: [], ok: !!c }; return { u, ok: true, list: c.ev.filter(ev => evDay1(ev) >= hoyS()) }; }
const exTipo = ev => /entrega|trabajo|pr[aá]ctica|memoria/i.test(ev.t || '') ? 'Entrega' : 'Examen';
const exDias = ev => Math.max(0, relDays(evDay0(ev)));
const exCuando = ev => { const n = exDias(ev); return n === 0 ? 'Hoy' : n === 1 ? 'Mañana' : `En ${n} días`; };
// Nombre del examen: el de su asignatura si solo encaja con una; si no, el del calendario sin el «1c» de delante.
const exTit = ev => cap(String(ev.t || 'Examen').replace(/^\d+\s*[cCºª°]+\.?\s*(?=[A-ZÁÉÍÓÚÑ])/, '').trim());
const exNom = ev => { const m = subjMatch(ev.t || ''); return m.length === 1 ? m[0] : exTit(ev); };
const exFecha = ev => { const d = new Date(evDay0(ev) + 'T12:00'); return `${DIA_L[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`; };
// Dentro de la asignatura: su nombre si el título no dice nada más («Control Auto»); si dice algo («Parcial 1»), el título.
const exDe = (ev, n) => { const k = norm(n).split(/\s+/); return norm(exTit(ev)).split(/[^a-z0-9ñ]+/).filter(w => w && !SUBJ_STOP.has(w)).every(w => k.some(x => x.startsWith(w))) && !/\d|parcial|final|practica|laboratorio/.test(norm(exTit(ev))) ? n : exTit(ev); };
/* ---------- ruleta: el cristal con una luz dentro ---------- */
// f va de 0 (sin luz) a 1 (anillo entero). La luz crece, se ensancha y brilla más cuanto menos queda.
function ruleta(n, f, sub = '', cls = ''){
  const a = Math.round(f * 360), e = f >= 1 ? 0 : Math.min(34, a * .4), t = String(n);
  return `<span class="qrul ${cls} ${f >= 1 ? 'llena' : ''}" style="--a:${a}deg;--e:${e.toFixed(0)}deg;--f:${f.toFixed(2)}">${f > 0 ? '<i class="qhalo"></i>' : ''}<img src="${im(dark() ? 'cristal/disco-oscuro-g' : 'cristal/disco-claro-g')}" alt="">${f > 0 ? '<i class="qluz"></i><i class="qluz nuc"></i>' : ''}<span class="qnum${t.length > 2 ? ' lar' : ''}"><b>${esc(t)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span></span>`;
}
const luzDias = dd => dd <= 0 ? 1 : Math.max(.1, 1 - Math.min(1, dd / 60));   // a 60 días o más, solo un punto de luz
function examList(max = 6, subj = '', desde = 0){
  const x = examenes(); if (!x) return '';
  const l = (subj ? x.list.map((ev, i) => [ev, i]).filter(([ev]) => subjMatch(ev.t).includes(subj)) : x.list.map((ev, i) => [ev, i])).slice(desde, desde + max);
  if ((subj || desde) && !l.length) return '';
  return `<div class="qcard"><div class="qlbl"><span class="qwt"><img src="${im('iconos/calendario')}" alt="">${subj ? 'Exámenes y entregas' : desde ? 'Después' : 'Cuánto queda'}</span><span>${subj || desde ? l.length : x.list.length || ''}</span></div><div class="qrows">${l.length ? l.map(([ev, i]) => { const dd = exDias(ev); return `<button type="button" class="qrow qp" data-ex="${i}"><span class="qdd2"><b>${dd ? dd : 'Hoy'}</b>${dd ? `<small>${dd === 1 ? 'día' : 'días'}</small>` : ''}</span><span class="qg"><span class="qt15 q2l">${esc(subj ? exTit(ev) : exNom(ev))}</span><span class="qs13" style="display:block">${exTipo(ev)} · ${exFecha(ev)}</span></span>${ic('right')}</button>`; }).join('') : `<div class="qs13" style="padding:4px 8px 8px">${x.ok ? 'No hay nada próximo en tu calendario «Universidad».' : 'Buscando tu calendario de Google… Si no aparece, elige cuál es desde ··· arriba.'}</div>`}</div></div>`;
}
function clasesHoy(){ const now = new Date(), dow = ((now.getDay() + 6) % 7) + 1, hm = `${pad(now.getHours())}:${pad(now.getMinutes())}`; const cl = allClasses(cuatNow()).filter(e => e.dow === dow).sort((a, b) => a.hs.localeCompare(b.hs)); return { cl, nx: cl.find(e => e.he > hm), hm }; }
/* ---------- calendario del Inicio: cuatro formas ---------- */
const K_CAL = 'miespacio.calendario.v1', CALS = [['ahora', 'De siempre'], ['capsula', 'Cápsula'], ['tubos', 'Tubos'], ['abanico', 'Abanico']];
const calForma = () => { const k = lsG(K_CAL, 'ahora'); return CALS.some(c => c[0] === k) ? k : 'ahora'; };
// Lo que toca un día: exámenes, clases y recordatorios. Hoy arrastra lo pendiente de días anteriores, como en «Hoy».
function calDia(s, hoy){
  const d = new Date(s + 'T12:00'), dow = d.getDay();
  const exs = ((examenes() || {}).list || []).map((ev, i) => ({ ev, i })).filter(x => evDay0(x.ev) <= s && s <= evDay1(x.ev));
  const cls = allClasses(cuatNow(d)).filter(e => e.dow === dow).map(e => ({ h: e.hs, a: `data-subj="${esc(e.title.trim())}"`, i: 'birrete', t: e.title }));
  const rec = rems().filter(e => s === hoy ? remDay(e) <= hoy && (!e.done || ymd(new Date(e.done)) === hoy) : remDay(e) === s).map(e => ({ h: e.hs || '', a: `data-more="${esc(e.id)}"`, i: 'campana', t: e.title || firstLine(e.body), done: !!e.done }));
  const l = [...exs.map(x => ({ h: '', r: exTipo(x.ev), a: `data-ex="${x.i}"`, i: 'libreta', t: exNom(x.ev) })), ...[...cls, ...rec].sort((a, b) => (a.done ? 1 : 0) - (b.done ? 1 : 0) || (a.h || '99').localeCompare(b.h || '99'))];
  const n = l.filter(x => !x.done).length;
  return { s, d, l, n, f: [0, .42, .74, 1][Math.min(3, n)], nom: s === hoy ? `Hoy, ${DIA_L[dow].toLowerCase()} ${d.getDate()}` : `${DIA_L[dow]} ${d.getDate()}`, cu: n ? `${n} ${n === 1 ? 'cosa' : 'cosas'}` : l.length ? 'Todo hecho' : 'Libre' };
}
const calLista = c => {
  const mas = c.l.length > 3 ? c.l.length - 2 : 0;
  return (mas ? c.l.slice(0, 2) : c.l).map(x => `<button type="button" class="qkf ${x.done ? 'he' : ''}" ${x.a}><img src="${im('iconos/' + x.i)}" alt=""><span class="qg qell">${esc(x.t)}</span><span class="h">${esc(x.h || x.r || '')}</span></button>`).join('')
    + (mas ? `<button type="button" class="qkf mas" data-act="hoy">Y ${mas} más</button>` : '') + (c.l.length ? '' : '<div class="qkf mas">Nada este día</div>');
};
function calCristal(k){
  const hoy = hoyS(), base = new Date(); base.setHours(12, 0, 0, 0);
  if (k !== 'abanico') base.setDate(base.getDate() - ((base.getDay() + 6) % 7));
  const dias = Array.from({ length: k === 'abanico' ? 5 : 7 }, (_, i) => { const x = new Date(base); x.setDate(base.getDate() + i); return calDia(ymd(x), hoy); });
  const i = Math.max(0, dias.findIndex(c => c.s === wzDay), wzDay && dias.some(c => c.s === wzDay) ? 0 : dias.findIndex(c => c.s === hoy)), sel = dias[i];
  const bot = c => `data-wday="${c.s}" aria-pressed="${c === sel}" aria-label="${esc(c.nom)}: ${c.cu.toLowerCase()}"`, on = c => c === sel ? 'on' : '', dl = c => DIAS[c.d.getDay()];
  const cuerpo = k === 'capsula'
    ? `<div class="qkp" style="--i:${i}"><div class="qkr"><i class="luz"></i><i class="len"></i>${dias.map(c => `<button type="button" class="${on(c)}" ${bot(c)}><span>${dl(c)}</span><b>${c.d.getDate()}</b><span class="pt">${'<i></i>'.repeat(Math.min(3, c.n))}</span></button>`).join('')}</div></div>`
    : k === 'tubos'
      ? `<div class="qkt">${dias.map(c => `<button type="button" class="${on(c)}" style="--f:${c.f}" ${bot(c)}><span class="tb"><i></i></span><span>${dl(c)}</span><b>${c.d.getDate()}</b></button>`).join('')}</div>`
      : `<div class="qka">${dias.map(c => `<div class="ho ${on(c)}" style="--f:${c.f}"><i class="luz"></i><button type="button" class="to" ${bot(c)}><span>${dl(c)}</span><b>${c.d.getDate()}</b></button><div class="de" ${c === sel ? '' : 'inert'}>${calLista(c)}</div></div>`).join('')}</div>`;
  return `<div class="qcard qk" data-cal="${k}"><button type="button" class="qkc qp" data-act="hoy"><b>${sel.nom}</b><span>${sel.cu}</span></button>${cuerpo}${k === 'abanico' ? '' : `<div class="qkl">${calLista(sel)}</div>`}</div>`;
}
// Cambiar de día sin volver a dibujar la pantalla: así la luz, los tubos y el abanico se mueven de verdad.
function calPasa(w, s){
  if (s === (w.querySelector('[data-wday][aria-pressed=true]') || { dataset: {} }).dataset.wday) return false;
  wzDay = s;
  const t = document.createElement('div'); t.innerHTML = calCristal(w.dataset.cal);
  const n = t.firstChild, q = c => [w.querySelector(c), n.querySelector(c)];
  const [c1, c2] = q('.qkc'); c1.innerHTML = c2.innerHTML;
  const bs = n.querySelectorAll('[data-wday]');
  w.querySelectorAll('[data-wday]').forEach((b, j) => { const m = bs[j]; if (!m) return; b.className = m.className; b.setAttribute('aria-pressed', m.getAttribute('aria-pressed')); const h = b.closest('.ho'); if (h) { h.className = m.closest('.ho').className; h.querySelector('.de').inert = b.getAttribute('aria-pressed') !== 'true'; } });
  const [p1, p2] = q('.qkp'); if (p1) p1.style.cssText = p2.style.cssText;
  const [l1, l2] = q('.qkl'); if (l1) { l1.innerHTML = l2.innerHTML; if (l1.animate && !matchMedia('(prefers-reduced-motion:reduce)').matches) l1.animate([{ opacity: 0, transform: 'translateY(7px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.22,1,.36,1)' }); }
  return true;
}
const calElige = () => `<div class="qcard"><div class="qlbl"><b>Calendario del Inicio</b></div><div class="qkm">${CALS.map(([k, l]) => `<button type="button" class="qp ${calForma() === k ? 'on' : ''}" data-calf="${k}" aria-pressed="${calForma() === k}"><span class="mi ${k}">${k === 'capsula' ? '<i></i>' : '<i></i>'.repeat(k === 'ahora' ? 3 : 4)}</span>${l}</button>`).join('')}</div></div>`;
function widget(k){
  const hoy = hoyS(), now = new Date();
  if (k === 'semana' && calForma() !== 'ahora') return calCristal(calForma());
  if (k === 'semana') {
    const mon = new Date(now); mon.setDate(now.getDate() - ((now.getDay() + 6) % 7));
    const sel = wzDay || hoy, rs = rems(), on = rs.filter(e => sel === hoy ? remDay(e) <= hoy && (!e.done || ymd(new Date(e.done)) === hoy) : remDay(e) === sel).sort((a, b) => (a.done ? 1 : 0) - (b.done ? 1 : 0) || (a.hs || '99').localeCompare(b.hs || '99')).slice(0, 3);
    const exs = ((examenes() || {}).list || []).map((ev, i) => ({ ev, i })), exOn = s => exs.filter(x => evDay0(x.ev) <= s && s <= evDay1(x.ev)), exl = exOn(sel);
    const n = rs.filter(e => !e.done && remDay(e) <= hoy).length;
    let d = ''; for (let i = 0; i < 7; i++) { const x = new Date(mon); x.setDate(mon.getDate() + i); const s = ymd(x), has = rs.some(e => !e.done && remDay(e) === s) || exOn(s).length; d += `<button type="button" data-wday="${s}" class="${s === sel ? 'on' : ''}"><span>${DIAS[x.getDay()]}</span><span class="n">${x.getDate()}${has && s !== sel ? '<i class="qdt"></i>' : ''}</span></button>`; }
    return `<div class="qinv"><button type="button" class="qp" data-act="hoy" style="display:flex;width:100%;justify-content:space-between;font-size:14px;color:var(--qinvs);margin-bottom:12px"><span>${cap(MESES[now.getMonth()])}</span>${nm('semana', `${n} ${n === 1 ? 'recordatorio' : 'recordatorios'} hoy`)}</button><div class="qdays">${d}</div><div class="qdl">${exl.map(x => `<div data-ex="${x.i}"><i></i><span class="qg qell">${esc(x.ev.t || 'Examen')}</span><span style="color:var(--qinvs)">${exTipo(x.ev)}</span></div>`).join('')}${on.length || exl.length ? on.map(e => `<div data-more="${esc(e.id)}" style="${e.done ? 'opacity:.45;text-decoration:line-through' : ''}"><i></i><span class="qg qell">${esc(e.title || firstLine(e.body))}</span><span style="color:var(--qinvs)">${esc(e.hs || '')}</span></div>`).join('') : `<div style="color:var(--qinvs)">Nada para ${sel === hoy ? 'hoy' : 'ese día'}</div>`}</div></div>`;
  }
  if (k === 'faro') return faroWidget();
  if (k === 'cuatri') {
    const u = ofKind('uni')[0];
    return `<button type="button" class="qcard qk qp qcu" ${u ? `data-open="${esc(u.id)}"` : ''}>${cuatriCris(now)}</button>`;
  }
  if (k === 'uni') {
    const u = ofKind('uni')[0]; if (!u) return '';
    const { cl, nx } = clasesHoy(), notas = ents(u.id).filter(e => !e.t).length, ex = (examenes() || { list: [] }).list[0], dd = ex ? exDias(ex) : 0;
    return `<div class="qbike"><button type="button" class="tp qp" data-open="${esc(u.id)}"><span><span style="font-size:20px;font-weight:500;letter-spacing:-.6px;display:flex;align-items:center;gap:8px"><img src="${im('iconos/birrete')}" alt="" style="width:34px;height:34px;object-fit:contain">${esc(u.name)}</span><span class="qs13" style="display:block">${ex ? `${esc(exNom(ex))} · ${exCuando(ex).toLowerCase()}` : `${notas} ${notas === 1 ? 'nota' : 'notas'} · ${cl.length} ${cl.length === 1 ? 'clase' : 'clases'} hoy`}</span></span>${ex || nx ? `<span class="qchip qchipx" ${ex ? 'data-ex="0"' : `data-subj="${esc(nx.title.trim())}"`} style="height:32px;background:var(--qrow)">${ic('doc')}<span class="qell">${esc(ex ? exTipo(ex) : nx.title)}</span></span>` : ''}</button>
    <div class="pn"><button type="button" class="qp" data-open="${esc(u.id)}"><img src="${im('carpetas/carpeta-azul')}" alt="" style="width:128px;height:108px;object-fit:contain;filter:drop-shadow(0 10px 18px rgba(0,0,0,.18))"></button>
    <button type="button" class="qp" ${ex ? 'data-ex="0" aria-label="Ver el próximo examen"' : 'data-act="hor" aria-label="Ver el horario"'}>${ex ? ruleta(dd, luzDias(dd)) : ruleta(cl.length, 0, 'clases')}</button></div></div>`;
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
    return `<div class="qcard"><button type="button" class="qlbl qp" ${lst ? `data-open="${esc(lst.id)}"` : ''}><span class="qwt"><img src="${im('iconos/campana')}" alt="">Recordatorios</span>${nm('pend', l.filter(e => !e.done).length + ' pendientes')}</button><div class="qrows">${l.length ? l.map(e => remRow(e)).join('') : `<div class="qrow"><span class="qchk"><img src="${im('estados/hecho')}" alt="" style="transform:none"></span><span class="qg qt15">Todo hecho por hoy</span></div>`}${lst ? `<button type="button" class="qrow qp" data-act="apuntar" style="background:transparent;color:var(--qsub)!important;font-size:14px">${ic('plus')}Apuntar algo</button>` : ''}</div></div>`;
  }
  if (k === 'gastos') {
    const it = ofKind('money')[0]; if (!it) return '';
    const st = monthStats(it.id, hoy.slice(0, 7)), b = it.budget || 0, cs = [...st.cats.entries()].sort((x, y) => y[1] - x[1]);
    return `<button type="button" class="qcard qp" data-open="${esc(it.id)}" style="width:100%;text-align:left;display:block"><div style="display:flex;align-items:center;gap:12px"><img src="${im('iconos/cartera')}" alt="" style="width:46px;height:46px;object-fit:contain"><div><div class="qs13" style="margin:0">Gastos de ${MESES[now.getMonth()]}</div><div style="font-size:26px;font-weight:500;letter-spacing:-1px">${nm('gastado', money(st.spent))}${b ? ` <span style="font-size:14px;color:var(--qsub);letter-spacing:0">de ${money(b)}</span>` : ''}</div></div></div>
    <div class="qbar" style="margin-top:14px">${cs.slice(0, 8).map(([c, v], i) => `<i style="width:${(v / Math.max(b, st.spent, 1) * 100).toFixed(1)}%;background:${COL8[i]}"></i>`).join('')}</div><div style="display:flex;flex-wrap:wrap;gap:4px 12px;margin-top:10px;font-size:12px;color:var(--qsub)">${cs.slice(0, 4).map(([c], i) => `<span><span style="display:inline-block;width:7px;height:7px;border-radius:50%;background:${COL8[i]};margin-right:5px"></span>${esc(catName(c))}</span>`).join('')}</div></button>`;
  }
  if (k === 'bandeja') {
    const has = !!S.home.items.bandeja, n = has ? ents('bandeja').filter(e => !e.t).length : 0;
    return `<div class="qinv" style="height:100%;display:flex;flex-direction:column;gap:8px;padding:16px"><div style="display:flex;justify-content:space-between;align-items:flex-start"><div><div style="font-size:30px;font-weight:500;letter-spacing:-1px;line-height:1.1">${nm('bandeja', n)}</div><div style="font-size:13px;color:var(--qinvs)">en la Bandeja</div></div><img src="${im('iconos/bandeja')}" alt="" style="width:48px;height:48px;object-fit:contain"></div><button type="button" class="qp" ${has ? 'data-open="bandeja"' : 'data-act="apuntar"'} style="margin-top:auto;height:36px;border-radius:99px;background:var(--qinvt);color:var(--qinv)!important;font-size:13.5px;font-weight:500">${n ? 'Ordenar' : 'Apuntar'}</button></div>`;
  }
  if (k === 'racha') {
    const hs = ofKind('habits').flatMap(it => sortedSnips(it.id)).filter(e => !e.t), key = dkey(now); if (!hs.length) return '';
    const done = hs.filter(e => habitSet(e).has(key)).length;
    return `<div class="qcard"><button type="button" class="qlbl qp" data-open="${esc(hs[0].folder)}"><span class="qwt"><img src="${im('estados/brote-' + Math.min(5, 1 + Math.round(done / hs.length * 4)))}" alt="">Hábitos de hoy</span>${nm('racha', `${done} de ${hs.length}`)}</button><div class="qrows">${hs.slice(0, 5).map(e => `<button type="button" class="qrow qp ${habitSet(e).has(key) ? 'qdn' : ''}" data-hab="${esc(e.id)}:${key}"><span class="qchk" style="--c:var(--qok)"><span class="qo"></span><img src="${im('estados/hecho')}" alt=""></span><span class="qg qt15 qtt">${esc(e.title)}</span></button>`).join('')}</div></div>`;
  }
  if (k === 'textos') {
    const it = ofKind('copy')[0]; if (!it) return '';
    const l = ents(it.id).sort((a, b) => (a.pos || 0) - (b.pos || 0)).slice(0, 8);
    return `<div class="qcard"><button type="button" class="qlbl qp" data-open="${esc(it.id)}"><span class="qwt"><img src="${im('iconos/bocadillo')}" alt="">${esc(it.name)}</span><span>Toca para copiar</span></button><div style="display:flex;flex-wrap:wrap;gap:6px">${l.map(e => `<button type="button" class="qchip qp" data-copy="${esc(e.id)}" style="background:var(--qrow)">${esc((e.title || firstLine(e.body) || '').slice(0, 28))}${icx('c' + e.id, 'copy')}</button>`).join('')}</div></div>`;
  }
  if (k === 'clases') {
    if (!ofKind('uni').length) return '';
    const { cl } = clasesHoy();
    return `<div class="qcard"><div class="qlbl"><span class="qwt"><img src="${im('iconos/calendario')}" alt="">Clases de hoy</span><button type="button" class="qlnk qp" data-act="hor">Ver horario${ic('right')}</button></div><div class="qrows">${cl.length ? cl.map(e => `<button type="button" class="qrow qp" data-subj="${esc(e.title.trim())}"><span class="qs13" style="margin:0;width:42px">${esc(e.hs)}</span><span class="qg"><span class="qt15" style="display:block">${esc(e.title)}</span>${e.room ? `<span class="qs13" style="display:block">${esc(e.room)}</span>` : ''}</span>${ic('right')}</button>`).join('') : '<div class="qrow"><span class="qg qt15">Hoy no tienes clase</span></div>'}</div></div>`;
  }
  return '';
}
function square(it){
  if (!it) return '';
  if (it.kind === 'group') {
    const ch = (it.children || []).map(x => S.home.items[x]).filter(Boolean);
    return `<button type="button" class="qsq qp" draggable="false" data-grp="${esc(it.id)}" data-sq="${esc(it.id)}"><span class="qsqg">${ch.slice(0, 4).map(c => `<img src="${secImg(c)}" alt="">`).join('')}</span><span class="qsqn">${esc(it.name)}</span><span class="qsqs">${ch.length} ${ch.length === 1 ? 'sección' : 'secciones'}</span></button>`;
  }
  const n = countOf(it);
  return `<button type="button" class="qsq qp" data-open="${esc(it.id)}" data-sq="${esc(it.id)}"><img class="qsqi" src="${secImg(it)}" alt="">${n ? `<span class="qsqb">${nm('sq' + it.id, n)}</span>` : ''}<span class="qsqn">${esc(it.name)}</span><span class="qsqs">${esc(it.desc || ({ notes: 'Notas', list: 'Lista', money: 'Finanzas', habits: 'Hábitos', copy: 'Textos', uni: 'Universidad', media: 'Por ver', split: 'Compartidos', dir: 'Sitios', link: 'Enlace', cal: 'Calendario' })[it.kind] || '')}</span></button>`;
}
function remRow(e, ord){
  const hoy = hoyS(), late = !e.done && remDay(e) < hoy;
  const sub = e.done ? 'Hecho' : [remDay(e) === hoy ? '' : cuando(remDay(e)), e.hs].filter(Boolean).join(' · ') || 'Hoy';
  const mueve = ord === true && !e.done && !e.hs ? `data-ord="${esc(e.id)}" data-ot="e" data-ordg="${remDay(e) <= hoy ? hoy : remDay(e)}"` : '';
  return `<button type="button" ${mueve} class="qrow qp ${e.done ? 'qdn' : ''}" data-todo="${esc(e.id)}"><span class="qchk" style="--c:${late ? 'var(--qdanger)' : '#F3B79C'}"><span class="qo"></span><img src="${im('estados/hecho')}" alt=""></span><span class="qg"><span class="qt15 qtt qell" style="display:block">${esc(e.title || firstLine(e.body))}</span><span class="qs13" style="display:block;${late ? 'color:var(--qdanger)' : ''}">${esc(late ? 'De ' + cuando(remDay(e)).toLowerCase() : sub)}</span></span>${dots(e.id)}</button>`;
}

const dots = (id, l = 'Más opciones') => `<span class="qmore" role="button" data-more="${esc(id)}" aria-label="${l}">${ic('more')}</span>`;

/* ================= SECCIONES · móvil ================= */
function noteCard(e){
  const t = (e.title || '').trim(), shown = t || firstLine(e.body) || 'Nota sin título', pv = t ? (e.body || '').trim() : (e.body || '').trim().split('\n').slice(1).join(' ').trim();
  return `<button type="button" class="qnote qp" data-note="${esc(e.id)}"><div class="qnh"><span class="qell">${e.rep ? ic('pin', 'width:14px;height:14px;display:inline-block;margin-right:4px;vertical-align:-1px') : ''}${esc(shown)}</span><span class="qs13" style="margin:0;flex:none;display:flex;align-items:center;gap:4px">${cuando(ymd(new Date(e.updated)))}${dots(e.id)}</span></div>${pv ? `<div class="qpv">${esc(pv.slice(0, 220))}</div>` : ''}</button>`;
}
function subCount(fid, s){ const l = ents(fid).filter(e => e.id !== s.id && effSub(e) === s.id), c = l.filter(isSub).length, n = l.length - c; return [n || !c ? cuantas(l.filter(e => !isSub(e))) : '', c ? c + (c === 1 ? ' carpeta' : ' carpetas') : ''].filter(Boolean).join(' · '); }
// Dónde estás: Notas › Universidad › Control
const ruta = (it, sub, subj) => [it.name, ...(sub && subj ? [subj] : []), ...(sub ? subPath(sub).slice(0, -1).map(x => x.title || 'Carpeta') : [])].join(' › ');
function mSec(id, sub, subj){
  const it = S.home.items[id]; if (!it) return '';
  const subE = sub ? S.entries.get(sub) : null, sj = subj ? subjGet(subj) : null;
  // donde hay notas, «Nota nueva» va arriba, a mano, sin tener que bajar hasta el final
  const conNotas = id !== 'bandeja' && (it.kind === 'notes' || (it.kind === 'uni' && sub));
  const nueva = conNotas ? `<button type="button" class="qrb qrb-n qp" data-act="newnote" data-f="${esc(id)}" data-c="${esc(sub || '')}" data-s="${esc(subj || '')}" aria-label="Nota nueva">${ic('edit')}</button>` : '';
  const mete = conNotas || (it.kind === 'uni' && subj) ? `<button type="button" class="qrb qrb-n qp" data-act="meter" ${conNotas ? '' : 'data-nota="1"'} data-f="${esc(id)}" data-c="${esc(sub || '')}" data-s="${esc(subj || '')}" aria-label="Añadir">${ic('plus')}</button>` : '';
  const head = `${backBar(`<div class="qr">${nueva}${mete}</div><button type="button" class="qrb qp" data-act="secmenu" aria-label="Más">${ic('more')}</button>`)}<div class="qsh"><img src="${subE ? carpeta(colSub(subE)) : sj ? carpeta(sj.col) : secImg(it)}" alt=""><div style="min-width:0"><div class="k qell">${esc(subE || sj ? ruta(it, sub, subj) : it.desc || '')}</div><h2>${esc(subE ? subE.title : subj || it.name)}</h2></div></div>`;
  return head + secBody(it, sub, subj);
}
const foldCard = (fid, x, i) => `<button type="button" class="qp" data-ord="${esc(x.id)}" data-ot="e" data-sub="${esc(fid)}:${esc(x.id)}">${dots(x.id, 'Opciones de la carpeta')}<img src="${carpeta(colSub(x))}" alt=""><div class="qt15" style="margin-top:6px">${esc(x.title || 'Carpeta')}</div><div class="qs13">${subCount(fid, x)}</div></button>`;
// Carpetas y notas de un sitio (una sección, una carpeta o una asignatura)
function carpetasNotas(id, sub, subj){
  const mine = e => !subj || sub || sk(e.subj) === sk(subj);
  const subs = subsIn(id, sub || '').filter(mine), ns = cosasIn(id, sub || '').filter(mine), mix = sub || (S.home.items[id] || {}).kind === 'notes';   // en la portada de una asignatura los archivos van en su tarjeta
  const at = `data-f="${esc(id)}" data-c="${esc(sub || '')}" data-p="${esc(sub || '')}" data-s="${esc(subj || '')}"`;
  return { subs, ns, h: `<div class="qfold qfn" style="margin-bottom:12px">${subs.map((x, i) => foldCard(id, x, i)).join('')}<button type="button" class="qadd qp" data-act="newfolder" ${at}>${ic('plus')}<span class="qs13" style="margin:0">Nueva carpeta</span></button></div>`
    + archSubidas(id, sub) + (ns.length ? porFecha(ns) : subs.length ? '' : `<div class="qempty" style="padding-top:8px"><img src="${im('estados/bandeja-vacia')}" alt=""><b>Aún no hay nada</b>${mix ? 'Aquí caben notas, fotos, archivos, enlaces y otras carpetas.' : 'Escribe la primera nota o crea una carpeta.'}</div>`)
    + (ns.length || subs.length ? '' : `<div class="qcenter"><button type="button" class="qbtn qp" data-act="${mix ? 'meter' : 'newnote'}" ${mix ? 'data-nota="1"' : ''} ${at}>${ic('plus')}${mix ? 'Añadir' : 'Nueva nota'}</button></div>`) };
}
// Las notas, por cuándo las tocaste (con pocas, una lista seguida)
function porFecha(ns){
  const pila = l => `<div class="qstack">${l.map(cosaCard).join('')}</div>`;
  if (ns.length < 4) return pila(ns);
  const g = [['Fijadas', []], ['Hoy', []], ['Últimos 7 días', []], ['Antes', []]];
  for (const e of ns) { const n = -dHasta(ymd(new Date(e.updated))); g[e.rep ? 0 : n <= 0 ? 1 : n < 7 ? 2 : 3][1].push(e); }
  const con = g.filter(x => x[1].length);
  return con.length < 2 ? pila(ns) : con.map(([t, l]) => `<div class="qlbl qlf"><b>${t}</b></div>${pila(l)}`).join('');
}
// Buscar dentro de una sección o carpeta mira también en las carpetas de dentro
function buscarEn(id, sub, t){
  const inside = e => { if (!sub) return true; let p = effSub(e), n = 0; while (p && n++ < 20) { if (p === sub) return true; p = effSub(S.entries.get(p)); } return false; };
  const l = ents(id).filter(e => (!e.t || isSub(e) || e.t === 'link') && inside(e) && norm((e.title || '') + ' ' + (e.body || '')).includes(t));
  const fs = l.filter(isSub), ns = l.filter(e => !isSub(e)).sort((a, b) => b.updated - a.updated).slice(0, 60);
  if (!l.length) return `<div class="qempty"><img src="${im('iconos/piedra')}" alt=""><b>Nada por aquí</b>Prueba con otra palabra.</div>`;
  return (fs.length ? `<div class="qfold" style="margin-bottom:12px">${fs.map((x, i) => foldCard(id, x, i)).join('')}</div>` : '') + `<div class="qstack">${ns.map(cosaCard).join('')}</div>`;
}
function secBody(it, sub, subj){
  const id = it.id;
  if (it.kind === 'list') return lista(it);
  if (it.kind === 'money') return finanzas(it);
  if (it.kind === 'habits') return habitos(it);
  if (it.kind === 'copy') return textos(it);
  if (it.kind === 'dir') return dirigir(it);
  if (it.kind === 'media') return porVer(it);
  if (it.kind === 'split') return compartidos(it);
  if (it.kind === 'uni' && !sub) return subj ? asigM(it, subj) : uniM(it);
  if (id === 'bandeja') return bandeja();
  return `<div class="qsearch" style="margin-bottom:12px">${ic('search')}<input placeholder="Buscar en ${esc(sub ? 'esta carpeta' : it.name)}" data-qdeep="${esc(id)}:${esc(sub || '')}"></div><div class="qsr" hidden></div><div class="qsb">${carpetasNotas(id, sub, subj).h}</div>`;
}
function lista(it){
  const all = sortedSnips(it.id), hoy = hoyS();
  const today = all.filter(e => remDay(e) <= hoy && (!e.done || ymd(new Date(e.done)) === hoy)).sort((a, b) => (a.done ? 1 : 0) - (b.done ? 1 : 0) || (a.hs || '99').localeCompare(b.hs || '99'));
  const next = all.filter(e => !e.done && remDay(e) > hoy).sort((a, b) => remDay(a).localeCompare(remDay(b)) || (a.hs || '').localeCompare(b.hs || ''));
  let h = '';
  if (!all.filter(e => !e.done).length) h += `<div class="qempty"><img src="${im('estados/hecho')}" alt=""><b>¡Todo hecho!</b>No te queda nada pendiente.</div>`;
  else {
    if (today.length) h += `<div class="qcard"><div class="qlbl"><b>Hoy</b><span>${cap(new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric' }))}</span></div><div class="qrows">${today.map(e => remRow(e, true)).join('')}</div></div>`;
    if (next.length) h += `<div class="qcard" style="margin-top:12px"><div class="qlbl"><b>Próximos días</b></div><div class="qrows">${next.map(e => remRow(e, true)).join('')}</div></div>`;
  }
  h += `<form class="qsearch" data-addrem="${esc(it.id)}" style="margin-top:12px"><input name="t" placeholder="Añadir recordatorio… (ej. «llamar al banco el lunes a las 10»)" autocomplete="off" enterkeyhint="done"><button type="submit" aria-label="Añadir" style="display:grid;place-items:center">${ic('plus')}</button></form>`;
  return h;
}
function finanzas(it){
  const ym = cur().ym || curYM(), st = monthStats(it.id, ym), b = it.budget || 0, cs = [...st.cats.entries()].sort((x, y) => y[1] - x[1]), mx = cs.length ? cs[0][1] : 1;
  const [y, m] = ym.split('-').map(Number), hoy = hoyS(), esMes = ym === curYM(), past = ym < curYM(), dNow = +hoy.slice(8), N = daysIn(ym), pym = addYM(ym, -1);
  const months = [-2, -1, 0, 1].map(n => { const d = new Date(y, m - 1 + n, 1); return ymd(d).slice(0, 7); });
  const movs = moneyList(it.id).filter(e => ymOf(e.day) === ym).sort((a, b) => b.day.localeCompare(a.day) || b.updated - a.updated);
  const two = isDesk() ? 'qtwo' : 'qstack';
  // comparación con el mes anterior (este mes, a la misma altura del mes)
  const prev = esMes ? spentUntil(it.id, pym, dNow) : past ? spentUntil(it.id, pym, 31) : 0, dif = st.spent - prev;
  const cmp = prev > 0 ? `<div class="qs13" style="margin-top:6px">${dif ? `${money(Math.abs(dif))} ${dif > 0 ? 'más' : 'menos'}` : 'Lo mismo'} que en ${MESES[+pym.slice(5) - 1]}${esMes ? ' a estas alturas' : ''}</div>` : '';
  const left = b - st.spent - st.soon, dLeft = N - dNow + 1;
  const pres = b ? `<button type="button" class="qpres qp" data-act="budget" aria-label="Presupuesto de ${esc(money(b))}. Toca para cambiarlo"><span class="qbar"><i style="width:${Math.min(100, st.spent / b * 100)}%;background:${left < 0 ? 'var(--qdanger)' : 'var(--qtext)'}"></i>${st.soon ? `<i style="width:${Math.max(0, Math.min(100 - st.spent / b * 100, st.soon / b * 100))}%;background:var(--qfaint)"></i>` : ''}</span><span class="qs13" style="display:flex;justify-content:space-between;gap:10px;margin-top:8px">${nm('quedan', left >= 0 ? 'Te quedan ' + money(left) : 'Te pasas ' + money(-left))}<span>${esMes && left > 0 ? `unos ${money(Math.floor(left / dLeft))} al día` : ''}</span></span>${st.soon ? `<span class="qs13" style="display:block">Cuenta ${money(st.soon)} que aún no se han cobrado</span>` : ''}</button>` : `<button type="button" class="qpc qp" data-act="budget" style="margin-top:14px">${ic('plus')}Poner un presupuesto</button>`;
  // cifras: con ingresos, el balance; sin ellos, la previsión (un gasto grande puntual no se extrapola)
  const media = money(Math.round(st.spent / (esMes ? dNow : N))), base = st.maxVar > st.variable * .35 ? st.variable - st.maxVar : st.variable;
  const prevision = esMes && dNow >= 5 && st.nVar >= 5 && N > dNow ? st.spent + st.soon + Math.round(base / dNow * (N - dNow)) : 0;
  const cifras = st.inc ? [['Ingresos', money(st.inc)], ['Balance', (st.inc < st.spent ? '−' : '+') + money(Math.abs(st.inc - st.spent))], ['Media al día', media]] : [['Media al día', media], prevision ? ['Previsión', '≈ ' + money0(prevision)] : ['Gastos', st.nOut], ['El mayor', st.max ? money(st.max.amt) : '—']];
  const fijos = ents(it.id).filter(e => e.rep).sort((a, b) => +a.day.slice(8) - +b.day.slice(8) || a.created - b.created), totF = fijos.reduce((s, e) => s + (e.inc ? 0 : e.amt), 0);
  const mov = (e, sub) => `<div class="qrow qduo"><button type="button" class="qp qmain1" data-mov="${esc(e.id)}"><span class="qg"><span class="qt15 qell" style="display:block">${esc(e.title || catInfo(e.cat, e.inc).n)}</span><span class="qs13 qell" style="display:block">${sub}</span></span><span class="qt15">${e.inc ? '+' : '−'}${money(e.amt)}</span></button>${dots(e.id)}</div>`;
  return `<div class="qchips" style="margin-bottom:12px">${months.map(k => `<button type="button" class="qchip qp ${k === ym ? 'on' : ''}" data-ym="${k}">${cap(MESES[+k.slice(5) - 1])}${k.slice(0, 4) !== hoy.slice(0, 4) ? ' ' + k.slice(0, 4) : ''}</button>`).join('')}${months.includes(curYM()) ? '' : `<button type="button" class="qchip qp" data-ym="${curYM()}">Volver a hoy</button>`}</div>
  <div class="${two}"><div class="qstack"><div class="qcard" style="padding:18px"><div class="qs13" style="margin:0">Gastado ${esMes ? 'este mes' : 'en ' + MESES[m - 1]}</div><div style="font-size:42px;font-weight:500;letter-spacing:-1.8px;margin-top:4px">${nm('gastado', money(st.spent))}${b ? ` <span style="font-size:15px;color:var(--qsub);letter-spacing:0">de ${money(b)}</span>` : ''}</div>${cmp}${pres}${cifrasH(cifras)}</div>
  ${cs.length ? `<div class="qcard"><div class="qlbl"><b>En qué se va</b></div>${cs.map(([c, v], i) => `<div style="display:flex;align-items:center;gap:10px;padding:8px 6px;font-size:15px"><span style="width:9px;height:9px;border-radius:50%;background:${COL8[i % 8]}"></span><span class="qg">${esc(catName(c))}</span><span class="qbar" style="width:90px;height:6px"><i style="width:${v / mx * 100}%;background:${COL8[i % 8]}"></i></span><span style="width:78px;text-align:right">${money(v)}</span></div>`).join('')}</div>` : ''}
  ${grafica(it, ym)}</div>
  <div class="qstack"><div style="display:flex;gap:10px"><button type="button" class="qbtn qp" style="flex:1" data-add="${esc(it.id)}">${ic('plus')}Gasto</button><button type="button" class="qbtn alt qp" style="flex:1" data-act="ingreso" data-f="${esc(it.id)}">${ic('plus')}Ingreso</button></div>
  <div class="qcard"><div class="qlbl"><b>Movimientos</b><span>${movs.length}</span></div><div class="qrows">${movs.length ? movs.map(e => mov(e, `${esc(catInfo(e.cat, e.inc).n)} · ${cuando(e.day)}${e.day > hoy ? ' · pendiente' : e.src ? ' · fijo' : ''}`)).join('') : '<div class="qs13" style="padding:4px 8px 8px">Nada este mes.</div>'}</div></div>
  <div class="qcard"><div class="qlbl"><b>Fijos de cada mes</b><span>${totF ? money(totF) + ' al mes' : ''}</span></div><div class="qrows">${fijos.map(e => mov(e, `Día ${+e.day.slice(8)} de cada mes`)).join('')}<button type="button" class="qrow qp" data-act="fijo" style="background:transparent;color:var(--qsub)!important;font-size:14px">${ic('plus')}${fijos.length ? 'Añadir otro' : 'Alquiler, Spotify, el gimnasio…'}</button></div></div></div></div>`;
}
const cifrasH = l => `<div class="qcif">${l.map(([k, v]) => `<div><span>${esc(k)}</span><b>${nm('cif' + k, v)}</b></div>`).join('')}</div>`;
// Las gráficas las calcula el motor (monthsChart, daysChart); aquí solo cambian el marco y los colores.
let qG = null;   // la gráfica «día a día» que se ve, para leerla con el dedo
function grafica(it, ym){
  if (!moneyList(it.id).length) return '';
  const dd = S.chart === 'days', vw = view.clientWidth || window.innerWidth;
  const W = Math.max(240, Math.round(isDesk() ? (vw - 28 - 14) / 2 - 36 : vw - 36 - 36));
  const svgH = (dd ? daysChart : monthsChart)(it, ym, W).replace(/id="(m\w+)"/g, 'data-g="$1"');
  if (dd) qG = Chart.days;
  return `<div class="qcard qgraf" style="padding:18px"><div class="qlbl" style="padding:0 0 12px"><b>Evolución</b><span>${dd ? cap(MESES[+ym.slice(5) - 1]) + ', día a día' : 'Toca un mes para verlo'}</span></div><div class="qseg" style="margin-bottom:14px"><button type="button" class="${dd ? '' : 'on'}" data-graf="months" aria-pressed="${!dd}">Por meses</button><button type="button" class="${dd ? 'on' : ''}" data-graf="days" aria-pressed="${dd}">Día a día</button></div>${svgH}</div>`;
}
function leerGraf(ev, off){
  const el = ev.target.closest && ev.target.closest('.qgraf svg[data-chart="days"]'), G = qG; if (!el || !G) return;
  const g = k => el.parentNode.querySelector(`[data-g="${k}"]`), rd = g('mRead');
  if (off) { g('mXh').setAttribute('display', 'none'); rd.innerHTML = G.dflt; return; }
  const r = el.getBoundingClientRect(); if (!r.width) return;
  const d = Math.max(1, Math.min(G.N, Math.round(((ev.clientX - r.left) * G.W / r.width - G.x0) / (G.x1 - G.x0) * G.N))), x = G.sx(d);
  const pt = (k, on, y) => { const c = g(k); c.setAttribute('display', on ? 'inline' : 'none'); if (on) { c.setAttribute('cx', x); c.setAttribute('cy', y); } };
  g('mXl').setAttribute('x1', x); g('mXl').setAttribute('x2', x);
  pt('mXc', d <= G.last, d <= G.last && G.sy(G.cum[d])); pt('mXp', d <= G.pDraw, d <= G.pDraw && G.sy(G.pAt(d)));
  g('mXh').setAttribute('display', 'inline');
  rd.innerHTML = `Día ${d}: <b>${d <= G.last ? esc(money(G.cum[d])) : '—'}</b>${d <= G.pDraw ? ` · ${esc(G.pName)}: ${esc(money(G.pAt(d)))}` : ''}`;
}
root.addEventListener('pointerdown', ev => leerGraf(ev));
root.addEventListener('pointermove', ev => { if (ev.pointerType === 'mouse' || ev.buttons) leerGraf(ev); });
root.addEventListener('pointerout', ev => { if (ev.pointerType === 'mouse') leerGraf(ev, true); });

/* ---------- por ver y por leer ---------- */
function porVer(it){
  const l = ents(it.id), k = S.mediaTab, n = [0, 1, 2].map(x => l.filter(e => (e.dow || 0) === x).length);
  const nuevo = isDesk() ? '' : `<div class="qcenter"><button type="button" class="qbtn qp" data-add="${esc(it.id)}">${ic('plus')}Apuntar algo</button></div>`;
  if (!l.length) return `<div class="qempty"><img src="${secImg(it)}" alt=""><b>Nada apuntado todavía</b>Guarda las películas, series, libros o cursos que te recomiendan.</div>${nuevo}`;
  const arr = l.filter(e => (e.dow || 0) === k).sort((a, b) => k === 2 ? b.done - a.done || b.updated - a.updated : b.created - a.created);
  const row = e => { const ty = mediaType(e.cat), sub = [ty.n, e.subj].filter(Boolean).join(' · ');
    return `<div class="qrow qduo"><button type="button" class="qp qmain1" data-media="${esc(e.id)}"><span class="qini">${svg(ty.i)}</span><span class="qg"><span class="qt15 q2l">${esc(e.title)}</span><span class="qs13 qell" style="display:block">${esc(sub)}</span>${k === 2 && e.goal ? starsHTML(Math.min(5, e.goal)) : ''}</span></button>${k === 2 ? '' : `<button type="button" class="qrb qp qok" data-madv="${esc(e.id)}" aria-label="${k ? 'Terminar' : 'Empezar'} ${esc(e.title)}">${k ? ic('check') : svg('play')}</button>`}${dots(e.id)}</div>`; };
  return `<div class="qseg" style="margin-bottom:12px">${MEDIA_ST.map((t, i) => `<button type="button" class="${i === k ? 'on' : ''}" data-mst="${i}" aria-pressed="${i === k}">${t}${n[i] ? ` · ${n[i]}` : ''}</button>`).join('')}</div>
  ${arr.length ? `<div class="qcard"><div class="qrows">${arr.map(row).join('')}</div></div>` : `<div class="qempty"><b>${['Nada pendiente', 'Nada a medias', 'Nada terminado'][k]}</b>${['Apunta lo próximo que quieras ver o leer.', 'Cuando empieces algo, aparecerá aquí.', 'Lo que termines se guarda aquí con tu nota.'][k]}</div>`}${nuevo}`;
}
/* ---------- gastos compartidos ---------- */
const avatar = n => `<span class="qini">${esc(initials(n))}</span>`;
function compartidos(it){
  if (!(it.people || []).length) return `<div class="qempty"><img src="${secImg(it)}" alt=""><b>¿Con quién compartes gastos?</b>Añade a tus compañeros de piso o de viaje. Tú ya estás.<button type="button" class="qbtn qp" data-act="people" style="margin-top:8px">${ic('plus')}Añadir personas</button></div>`;
  const c = splitCalc(it), mine = c.bal[ME], movs = ents(it.id).filter(e => e.amt).sort((a, b) => (b.day || '').localeCompare(a.day || '') || b.created - a.created);
  const mov = e => { const p = splitParts(e, c.mem), dia = e.day ? ' · ' + cuando(e.day) : '';
    return `<div class="qrow qduo"><button type="button" class="qp qmain1" data-split="${esc(e.id)}"><span class="qg"><span class="qt15 qell" style="display:block">${esc(e.inc ? payText({ from: e.subj, to: e.room }).replace('Pagas a', 'Pagaste a').replace('te paga', 'te pagó').replace(' paga a ', ' pagó a ') : e.title || 'Gasto')}</span><span class="qs13 qell" style="display:block">${esc(e.inc ? 'Cuentas saldadas' + dia : `${e.subj === ME ? 'Pagaste tú' : 'Pagó ' + e.subj} · ${p.length === c.mem.length ? 'entre todos' : 'entre ' + p.length}${dia}`)}</span></span><span class="qt15">${money(e.amt)}</span></button>${dots(e.id)}</div>`; };
  return `<div class="${isDesk() ? '' : 'qstack'} ${isDesk() ? 'qtwo' : ''}"><div class="qstack"><div class="qcard" style="padding:18px"><div class="qs13" style="margin:0">${mine > 0 ? 'Te deben' : mine < 0 ? 'Debes' : c.n ? 'Estáis en paz' : 'Tu saldo'}</div><div style="font-size:42px;font-weight:500;letter-spacing:-1.8px;margin-top:4px;color:${mine > 0 ? 'var(--qok)' : mine < 0 ? 'var(--qdanger)' : 'inherit'}">${money(Math.abs(mine))}</div>${cifrasH([['Entre todos', money(c.total)], ['Gastos', c.n], ['Personas', c.mem.length]])}</div>
  ${c.pays.length ? `<div class="qcard"><div class="qlbl"><b>Para quedar en paz</b><span>${c.pays.length} ${c.pays.length === 1 ? 'pago' : 'pagos'}</span></div><div class="qrows">${c.pays.map((p, i) => `<div class="qrow">${avatar(p.from === ME ? p.to : p.from)}<span class="qg"><span class="qt15 q2l">${esc(payText(p))}</span><span class="qs13" style="display:block">${money(p.amt)}</span></span><button type="button" class="qrb qp qok" data-pay="${i}" aria-label="Marcar como pagado: ${esc(payText(p))}">${ic('check')}</button></div>`).join('')}</div></div>` : ''}</div>
  <div class="qstack"><div style="display:flex;gap:10px">${isDesk() ? '' : `<button type="button" class="qbtn qp" style="flex:1" data-add="${esc(it.id)}">${ic('plus')}Gasto</button>`}<button type="button" class="qbtn alt qp" style="flex:1" data-act="people">${ic('user')}Personas</button></div>
  <div class="qcard"><div class="qlbl"><b>Movimientos</b><span>${movs.length || ''}</span></div><div class="qrows">${movs.map(mov).join('') || '<div class="qs13" style="padding:4px 8px 8px">Apunta el primer gasto y aquí verás quién debe a quién.</div>'}</div></div></div></div>`;
}

/* ---------- reordenar: arrastrar por el asa (o flechas del teclado) ---------- */
// Sin id: las secciones del Inicio. Los recordatorios se ordenan dentro de cada día, y solo los que no tienen hora.
function ordGrupos(id){
  if (!id) return [{ t: '', l: topItems().map(x => ({ id: x.id, t: x.name, s: x.kind === 'group' ? 'Grupo' : x.desc || '', i: x.kind === 'group' ? carpeta(x.color) : secImg(x) })) }];
  const it = S.home.items[id], l = sortedSnips(id).filter(e => !e.t), f = e => ({ id: e.id, t: (e.title || '').trim() || firstLine(e.body) || 'Sin nombre', s: e.title && it.kind !== 'list' ? firstLine(e.body) : '' });
  if (it.kind !== 'list') return [{ t: '', l: l.map(f) }];
  const by = new Map(); l.filter(e => !e.done && !e.hs).forEach(e => { const k = remDay(e) <= hoyS() ? hoyS() : remDay(e); if (!by.has(k)) by.set(k, []); by.get(k).push(f(e)); });
  return [...by.entries()].sort((a, b) => a[0].localeCompare(b[0])).filter(x => x[1].length > 1).map(([k, v]) => ({ t: cuando(k), l: v }));
}
function ordenar(id){
  const it = id ? S.home.items[id] : null, gs = ordGrupos(id);
  return `<div class="qtop"><button type="button" class="qrb qp" data-act="back" aria-label="Atrás">${ic('back')}</button><button type="button" class="qbtn qp" data-act="back">${ic('check')}Listo</button></div>
  <div class="qsh"><img src="${it ? secImg(it) : im(dark() ? 'iconos/casa-oscuro' : 'iconos/casa')}" alt=""><div style="min-width:0"><div class="k">Ordenar</div><h2>${esc(it ? it.name : 'Tus secciones')}</h2></div></div>
  <div class="qs13" style="padding:0 6px 12px;font-size:13.5px">${gs.length ? `Arrastra desde ${ic('asa', 'width:15px;height:15px;display:inline-block;vertical-align:-3px')} para mover.${it && it.kind === 'list' ? ' Los que tienen hora van por hora.' : ''} Se guarda solo.` : 'No hay nada que ordenar: los recordatorios con hora van por hora.'}</div>
  <div class="qstack qordw">${gs.map(g => `<div class="qcard">${g.t ? `<div class="qlbl"><b>${esc(g.t)}</b></div>` : ''}<div class="qrows" data-ordl="${esc(id || '')}">${g.l.map(x => `<div class="qrow qord" data-oid="${esc(x.id)}">${x.i ? `<img src="${x.i}" alt="">` : ''}<span class="qg"><span class="qt15 qell" style="display:block">${esc(x.t)}</span>${x.s ? `<span class="qs13 qell" style="display:block">${esc(x.s)}</span>` : ''}</span><button type="button" class="qasa" data-asa="1" aria-label="Mover ${esc(x.t)}. Usa las flechas arriba y abajo">${ic('asa')}</button></div>`).join('')}</div></div>`).join('')}</div>`;
}
let od = null;
function ordGuarda(box, from, to){
  const ids = [...box.children].map(x => x.dataset.oid), id = ids[from]; if (from === to || !canWrite()) { if (from !== to) toast('Ahora no se puede guardar', 'cloud-off'); return; }
  ids.splice(from, 1); ids.splice(to, 0, id);
  if (box.dataset.ordl) onSnipDrop(ids, id);
  else { S.home.order = [...ids, ...S.home.order.filter(x => !ids.includes(x))]; saveHome(); side.__h = ''; }
  scheduleRender();
}
function ordMueve(){
  if (!od) return; const { el, its, rects, from, sc } = od, dy = od.y - od.y0 + sc.scrollTop - od.s0, h = rects[from].height + 6, cy = rects[from].top + rects[from].height / 2 + dy;
  let to = 0; rects.forEach((r, i) => { if (i !== from && cy > r.top + r.height / 2) to++; });
  el.style.transform = `translateY(${dy}px)`;
  if (to !== od.to) { od.to = to; vib([6]); }
  its.forEach((x, i) => { if (x !== el) x.style.transform = from < to && i > from && i <= to ? `translateY(${-h}px)` : from > to && i >= to && i < from ? `translateY(${h}px)` : ''; });
}
root.addEventListener('pointerdown', ev => {
  const a = ev.target.closest('[data-asa]'); if (!a || od || ev.button) return; ev.preventDefault();
  const el = a.closest('.qord'), box = el.parentNode, its = [...box.children], sc = el.closest('.qscr'), from = its.indexOf(el);
  od = { on: true, pid: ev.pointerId, el, box, its, sc, from, to: from, rects: its.map(x => x.getBoundingClientRect()), y0: ev.clientY, y: ev.clientY, s0: sc.scrollTop };
  try { a.setPointerCapture(ev.pointerId); } catch (e) {}
  el.classList.add('lifted'); vib([22]);
  const auto = () => { if (!od) return; const r = sc.getBoundingClientRect(), v = od.y < r.top + 70 ? -8 : od.y > Math.min(r.bottom, window.innerHeight) - 110 ? 8 : 0; if (v) { const p = sc.scrollTop; sc.scrollTop += v; if (sc.scrollTop !== p) ordMueve(); } requestAnimationFrame(auto); };
  requestAnimationFrame(auto);
});
window.addEventListener('pointermove', ev => { if (od && ev.pointerId === od.pid) { od.y = ev.clientY; ordMueve(); } });
const ordFin = ev => {
  if (!od || ev.pointerId !== od.pid) return; const o = od; od = null;
  const ok = ev.type === 'pointerup' && o.from !== o.to && o.box.isConnected;
  if (ok) ordGuarda(o.box, o.from, o.to);
  if (o.box.isConnected) { o.sc.__h = ''; draw('stay'); }
};
window.addEventListener('pointerup', ordFin); window.addEventListener('pointercancel', ordFin);
root.addEventListener('keydown', ev => {
  const a = ev.target.closest && ev.target.closest('[data-asa]'), k = ev.key === 'ArrowUp' ? -1 : ev.key === 'ArrowDown' ? 1 : 0; if (!a || !k) return; ev.preventDefault();
  const el = a.closest('.qord'), box = el.parentNode, i = [...box.children].indexOf(el), id = el.dataset.oid; if (i + k < 0 || i + k >= box.children.length) return;
  ordGuarda(box, i, i + k); draw('stay');
  const n = $$q('.qscr:last-child [data-oid]').find(x => x.dataset.oid === id); if (n) n.querySelector('[data-asa]').focus();
});
function habitos(it){
  const hs = sortedSnips(it.id).filter(e => !e.t), now = new Date(), mon = new Date(now); mon.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  return `<div class="qstack">${hs.map(e => { const set = habitSet(e); let wk = 0; const days = [0, 1, 2, 3, 4, 5, 6].map(i => { const x = new Date(mon); x.setDate(mon.getDate() + i); const k = dkey(x); if (set.has(k)) wk++; return `<button type="button" class="qp ${set.has(k) ? 'on' : ''} ${ymd(x) === hoyS() ? 'today' : ''}" data-hab="${esc(e.id)}:${k}" ${ymd(x) > hoyS() ? 'disabled style="opacity:.4"' : ''}>${DIAS[x.getDay()]}</button>`; }).join(''); return `<div class="qcard" data-ord="${esc(e.id)}" data-ot="e"><div style="display:flex;justify-content:space-between;align-items:center;padding:2px 4px"><span class="qt15" style="font-size:16px">${esc(e.title)}</span><span class="qs13" style="margin:0;display:flex;align-items:center;gap:4px">${nm('hab' + e.id, `${wk}${e.goal ? ' de ' + e.goal : ''} esta semana`)}${dots(e.id)}</span></div><div class="qhab">${days}</div></div>`; }).join('') || `<div class="qempty"><img src="${im('estados/brote-1')}" alt=""><b>Sin hábitos</b>Crea el primero.</div>`}</div>
  <div class="qcenter" style="gap:10px"><button type="button" class="qbtn qp" data-add="${esc(it.id)}">${ic('plus')}Nuevo hábito</button></div>`;
}
function textos(it){
  const l = ents(it.id).sort((a, b) => (a.pos || 0) - (b.pos || 0));
  return `<div class="qsearch" style="margin-bottom:12px">${ic('search')}<input placeholder="Buscar un texto" data-qsec="1"></div><div class="qcard"><div class="qrows">${l.map(e => `<div class="qrow" data-ord="${esc(e.id)}" data-ot="e"><div class="qg"><div class="qt15">${esc(e.title || firstLine(e.body))}</div><div class="qs13 qell">${esc(e.title ? e.body : '')}</div></div><button type="button" class="qrb qp" data-copy="${esc(e.id)}" style="width:40px;height:40px;background:var(--qrow)" aria-label="Copiar">${icx('c' + e.id, 'copy')}</button>${dots(e.id)}</div>`).join('') || '<div class="qs13" style="padding:8px">Aún no hay textos.</div>'}</div></div>
  <div class="qcenter" style="gap:10px"><button type="button" class="qbtn qp" data-add="${esc(it.id)}">${ic('plus')}Nuevo texto</button></div>`;
}
function bandeja(){
  const ns = notesIn('bandeja');
  let h = `<div class="qs13" style="padding:0 6px 12px;font-size:13.5px;line-height:1.45">Lo que mandas con Siri o con Compartir llega aquí. Pásalo a su sitio con un toque.</div>`;
  if (!ns.length) return h + `<div class="qempty"><img src="${im('estados/bandeja-vacia')}" alt=""><b>Bandeja vacía</b>Todo está en su sitio.<button type="button" class="qbtn qp" data-act="apuntar" style="margin-top:8px">${ic('plus')}Apuntar algo</button></div>`;
  const dest = ['notes', 'list', 'uni'].map(k => ofKind(k).find(x => x.id !== 'bandeja')).filter(Boolean);
  const guess = t => /comprar|pedir|llamar|mañana|lunes|martes|miércoles|jueves|viernes|recordar/i.test(t) ? ofKind('list')[0] : /examen|pizarra|apuntes|clase|tema\b/i.test(t) || subjMatch(t).length ? ofKind('uni')[0] : ofKind('notes').find(x => x.id !== 'bandeja');
  return h + `<div class="qstack">${ns.map(e => { const g = guess((e.title || '') + ' ' + e.body) || dest[0]; return `<div class="qcard" style="padding:16px"><button type="button" class="qp" data-note="${esc(e.id)}" style="display:block;width:100%;text-align:left"><div class="qt15" style="font-size:16px">${esc(e.title || firstLine(e.body))}</div><div class="qs13">${cuando(ymd(new Date(e.created)))}</div></button><div style="display:flex;align-items:center;gap:8px;margin-top:12px;flex-wrap:wrap"><span class="qs13" style="margin:0">Mover a</span>${g ? `<button type="button" class="qchip on qp" style="height:36px" data-move="${esc(e.id)}:${esc(g.id)}">${ic('arrow')}${esc(g.name)}</button>` : ''}<button type="button" class="qchip qp" style="height:36px" data-act="moveother" data-e="${esc(e.id)}">Otra…</button></div></div>`; }).join('')}</div>`;
}
function uniM(it){
  const sueltas = notesIn(it.id, '').filter(e => !sk(e.subj)), sf = subsIn(it.id, '').filter(e => !sk(e.subj)), subs = uniSubjects();
  return `<div class="qstack">${examHero()}${examList(6, '', 1)}
  <div class="qlbl" style="margin-top:4px;padding-bottom:0"><b>Asignaturas</b><span>${subs.length || ''}</span></div>
  <div class="qfold">${subs.map((s, i) => `<button type="button" class="qp" data-subj="${esc(s.name)}"><img src="${carpeta(s.col || FOLD_KEYS[i % 8])}" alt=""><div class="qt15" style="margin-top:6px">${esc(s.name)}</div><div class="qs13">${esc(subjSub(s))}</div></button>`).join('')}<button type="button" class="qadd qp" data-act="uclass">${ic('plus')}<span class="qs13" style="margin:0">Añadir asignatura</span></button></div>
  ${examenes() && examenes().list.length ? '' : examList()}${widget('clases')}<div class="qcard qk qcu">${cuatriCris()}</div>${apuntesCard(it)}${profsCard(it)}${archLista('').length ? archCard('') : ''}
  ${sueltas.length || sf.length ? `<div class="qlbl" style="margin-top:4px;padding-bottom:0"><b>Sin asignatura</b><span>${sueltas.length + sf.length}</span></div>${sf.length ? `<div class="qfold">${sf.map((x, i) => foldCard(it.id, x, i)).join('')}</div>` : ''}${sueltas.map(noteCard).join('')}` : ''}</div>`;
}
/* ---------- asignaturas ---------- */
// Una asignatura no se guarda como tal: sale de las clases del horario y de las notas, carpetas y profesores que la llevan puesta.
const sk = s => s ? memo('sk' + s, () => norm(s).replace(/\s+/g, ' ').trim()) : '';
const SUBJ_STOP = new Set('teoria teorico problemas problema practica practicas laboratorio grupo examen examenes parcial final entrega trabajo ingenieria tecnologia sistemas fundamentos asignatura clase para sobre'.split(' '));
const subjTok = s => memo('tok' + s, () => trocea(s));
function trocea(s){ const all = norm(String(s || '').replace(/\d+\s*[cCºª°]+\.?(?=\s|[A-ZÁÉÍÓÚ])/g, ' ')).split(/[^a-zñ]+/).filter(w => w.length > 3), k = all.filter(w => !SUBJ_STOP.has(w)); return k.length ? k : all; }
const tokEq = (a, b) => { const n = Math.min(5, a.length, b.length); return a.slice(0, n) === b.slice(0, n); };
function subjBest(text, names){
  const same = names.filter(n => sk(n) === sk(text)); if (same.length) return same;
  const T = subjTok(text); if (!T.length) return [];
  let top = 0; const sc = names.map(n => { const N = subjTok(n), h = N.filter(a => T.some(b => tokEq(a, b))).length, v = h && h / Math.min(N.length, T.length) >= .5 ? h : 0; top = Math.max(top, v); return [n, v]; });
  return top ? sc.filter(x => x[1] === top).map(x => x[0]) : [];
}
const subjMatch = text => memo('sm' + text, () => subjBest(text, uniSubjects().map(s => s.name)));
const uniSubjects = () => memo('asigs', leeAsigs);
function leeAsigs(){
  const u = ofKind('uni')[0]; if (!u) return [];
  const set = new Map(), l = ents(u.id), now = cuatNow();
  const put = (n, e) => { n = String(n || '').replace(/\s+/g, ' ').trim(); if (!n) return; const k = sk(n); let x = set.get(k); if (!x) set.set(k, x = { name: n, col: '', cu: new Set() }); if (e.t === 'class') { x.cu.add(cuatOf(e)); if (e.col) x.col = e.col; } };
  l.filter(e => e.t === 'class').forEach(e => put(e.title, e));
  l.filter(e => !e.t || isSub(e)).forEach(e => put(e.subj, e));
  l.filter(e => e.t === 'prof' && e.subj.trim()).forEach(e => { if (!subjBest(e.subj, [...set.values()].map(x => x.name)).length) put(e.subj, e); });
  const ahora = x => !x.cu.size || x.cu.has(now) ? 0 : 1;
  return [...set.values()].map(x => ({ ...x, otro: ahora(x) })).sort((a, b) => a.otro - b.otro || a.name.localeCompare(b.name, 'es'));
}
const subjGet = n => uniSubjects().find(s => sk(s.name) === sk(n)) || { name: n, col: '', cu: new Set() };
function subjData(n){
  const u = ofKind('uni')[0], k = sk(n), l = u ? ents(u.id) : [], is = t => sk(t) === k || subjMatch(t).some(x => sk(x) === k);
  return { cl: l.filter(e => e.t === 'class' && sk(e.title) === k).sort((a, b) => cuatOf(a).localeCompare(cuatOf(b)) || a.dow - b.dow || a.hs.localeCompare(b.hs)), notas: l.filter(e => !e.t && sk(e.subj) === k), subs: l.filter(e => isSub(e) && sk(e.subj) === k), profs: l.filter(e => e.t === 'prof' && e.subj.trim() && is(e.subj)), aps: l.filter(e => e.t === 'apunte' && is(e.title)), exs: ((examenes() || {}).list || []).map((ev, i) => ({ ev, i })).filter(x => is(x.ev.t)) };
}
function subjSub(s){ const d = subjData(s.name), x = d.exs[0], n = d.notas.length; return x ? exTipo(x.ev) + ' ' + exCuando(x.ev).toLowerCase() : s.otro ? cuatLabel([...s.cu][0]) : n ? n + (n === 1 ? ' nota' : ' notas') : d.cl.length ? d.cl.length + (d.cl.length === 1 ? ' clase a la semana' : ' clases a la semana') : 'Sin notas'; }
const DIA_L = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
function clasesCard(n, d){
  const mix = new Set(d.cl.map(cuatOf)).size > 1 || (d.cl[0] && cuatOf(d.cl[0]) !== cuatNow());
  return `<div class="qcard"><div class="qlbl"><span class="qwt"><img src="${im('iconos/calendario')}" alt="">Cuándo tengo clase</span><button type="button" class="qlnk qp" data-act="hor">Ver horario${ic('right')}</button></div><div class="qrows">${d.cl.map(e => `<button type="button" class="qrow qp" data-cls="${esc(e.id)}"><span class="qg"><span class="qt15" style="display:block">${DIA_L[e.dow]}</span><span class="qs13" style="display:block">${esc([e.room, mix ? cuatLabel(cuatOf(e)) : ''].filter(Boolean).join(' · ') || 'Sin aula puesta')}</span></span><span class="qs13" style="margin:0;font-size:14px">${esc(e.hs)} – ${esc(e.he)}</span></button>`).join('') || '<div class="qs13" style="padding:2px 8px 6px">Aún no está en tu horario.</div>'}<button type="button" class="qrow qp qghost" data-act="uclass" data-s="${esc(n)}">${ic('plus')}Añadir clase</button></div></div>`;
}
const apSeg = (e, n = '') => `<div class="qseg">${AP_SITES.map(s => `<button type="button" class="${e && apSite(e).k === s.k ? 'on' : ''}" ${e ? `data-ap="${esc(e.id)}:${s.k}"` : `data-apnew="${s.k}" data-s="${esc(n)}"`}>${esc(s.l)}</button>`).join('')}</div>`;
function apuntesCard(it){
  const l = uniEntries(it.id, 'apunte').sort((a, b) => a.title.localeCompare(b.title, 'es'));
  return `<div class="qcard"><div class="qlbl"><span class="qwt"><img src="${im('iconos/libreta')}" alt="">Dónde están los apuntes</span></div>${l.map(e => `<div style="padding:4px 4px 10px"><div style="display:flex;align-items:center;justify-content:space-between;padding:0 4px 6px"><span class="qt15">${esc(e.title)}</span>${dots(e.id)}</div>${apSeg(e)}</div>`).join('')}<button type="button" class="qrow qp qghost" data-act="uapunte">${ic('plus')}${l.length ? 'Añadir apuntes' : 'Apuntar dónde los tienes'}</button></div>`;
}
const profRow = e => `<button type="button" class="qrow qp" data-prof="${esc(e.id)}"><span class="qini">${esc(initials(e.title))}</span><span class="qg"><span class="qt15 qell" style="display:block">${esc(e.title || 'Sin nombre')}</span><span class="qs13 qell" style="display:block">${esc([e.subj, e.mail].filter(Boolean).join(' · ') || 'Sin datos')}</span></span>${e.mail.trim() ? `<span class="qmore" role="button" data-mail="${esc(e.mail.trim())}" aria-label="Copiar correo">${ic('copy')}</span>` : ic('right')}</button>`;
function profsCard(it, list, n = ''){
  const l = (list || uniEntries(it.id, 'prof')).slice().sort((a, b) => a.title.localeCompare(b.title, 'es'));
  return `<div class="qcard"><div class="qlbl"><span class="qwt">${ic('user')}${n ? 'Profesor' : 'Profesores'}</span><span>${l.length > 1 ? l.length : ''}</span></div><div class="qrows">${l.map(profRow).join('')}<button type="button" class="qrow qp qghost" data-act="uprof" data-s="${esc(n)}">${ic('plus')}Añadir profesor</button></div></div>`;
}
// 24 cuentas de cristal: encendidas las que ya han pasado, y la de ahora con más luz.
const cuatriCris = d => { const s = semestre(d), n = Math.round(s.p * 24); return `<span class="qkc"><b>Cuatrimestre</b><span>${Math.round(s.p * 100)}%</span></span><span class="qdots">${Array.from({ length: 24 }, (_, i) => `<i class="${i < n - 1 ? 'on' : i === n - 1 ? 'on ya' : ''}"></i>`).join('')}</span>`; };
// El examen que toca, con los días que quedan: toda la tarjeta lo abre. Con una asignatura, solo los suyos.
function examHero(subj = ''){
  const all = (examenes() || { list: [] }).list, x = subj ? subjData(subj).exs[0] : all.length ? { ev: all[0], i: 0 } : null; if (!x) return '';
  const dd = exDias(x.ev), tipo = exTipo(x.ev);
  return `<button type="button" class="qcard qp qhero" data-ex="${x.i}"><span class="qg"><span class="qs13" style="display:block;margin:0">${dd > 1 ? `Quedan ${dd} días` : dd ? 'Es mañana' : 'Es hoy'}</span><span class="qhn2">${esc(subj ? exDe(x.ev, subj) : exNom(x.ev))}</span><span class="qs13" style="display:block;margin-top:5px">${tipo} · ${exFecha(x.ev)}${x.ev.loc ? '<br>' + esc(x.ev.loc) : ''}</span></span>${ruleta(dd, luzDias(dd))}</button>`;
}
const apCard = (n, d) => `<div class="qcard"><div class="qlbl"><span class="qwt"><img src="${im('iconos/libreta')}" alt="">Dónde están los apuntes</span></div>${d.aps.length ? d.aps.map(e => (d.aps.length > 1 ? `<div class="qs13" style="padding:4px 8px">${esc(e.title)}</div>` : '') + apSeg(e)).join('') : apSeg(null, n)}</div>`;
function asigM(it, n){
  const d = subjData(n), one = d.exs.length < 2;
  return `<div class="qstack">${examHero(n)}${one ? '' : examList(6, subjGet(n).name)}<div class="qlbl" style="margin-top:4px;padding-bottom:0"><b>Notas y carpetas</b></div></div><div style="margin-top:12px">${carpetasNotas(it.id, '', n).h}</div><div class="qstack" style="margin-top:14px">${archCard(n)}${clasesCard(n, d)}${apCard(n, d)}${profsCard(it, d.profs, n)}</div>`;
}
function asigD(it, n){
  const d = subjData(n), s = subjGet(n), c = carpetasNotas(it.id, '', n), x = d.exs[0];
  const chips = [['doc', d.notas.length + (d.notas.length === 1 ? ' nota' : ' notas')], ...(x ? [['cal', exTipo(x.ev) + ' ' + exCuando(x.ev).toLowerCase()]] : [])];
  return `${backBar()}<div class="qdsec">${dHead(it, n, it.name, chips, `<button type="button" class="qbtn qp" data-act="newnote" data-f="${esc(it.id)}" data-c="" data-s="${esc(n)}" style="height:44px">${ic('edit')}Nueva nota</button>${meterBtn(it.id, '', n)}`, carpeta(s.col))}
  ${fRow(it.id, c.subs, 'Carpetas', '', n)}
  <div class="qdrow two"><div class="qstack">${examHero(n)}${d.exs.length > 1 ? examList(6, s.name) : ''}<div class="qgp qdp"><div class="qtt2">Notas</div>${c.ns.length ? `<div class="qng">${c.ns.map(noteCard).join('')}</div>` : `<div class="qs13">${c.subs.length ? 'Todo está dentro de carpetas.' : 'Aún no hay notas de esta asignatura.'}</div>`}</div></div><div class="qstack">${archCard(n)}${clasesCard(n, d)}${apCard(n, d)}${profsCard(it, d.profs, n)}</div></div></div>`;
}
/* ---------- horario ---------- */
function horario(c){
  const it = S.home.items[c.id]; if (!it) return ''; const q = c.cuat || cuatNow(); Sched.cuat = q;
  const btn = `<button type="button" class="qbtn qp" data-act="uclass" style="height:44px">${ic('plus')}Añadir clase</button>`;
  const seg = `<div class="qseg" style="margin-bottom:12px">${['1', '2'].map(k => `<button type="button" class="${k === q ? 'on' : ''}" data-cuat="${k}">${cuatLabel(k)}</button>`).join('')}</div>`;
  if (isDesk()) return `${backBar()}<div class="qdsec"><div class="qgp qdh"><div><h1><img src="${im('iconos/calendario')}" alt="">Horario</h1><div class="qsubt">${esc(it.name)} · toca una clase para verla o cambiarla</div></div><div class="qacts">${btn}</div></div><div>${seg}${schedHTML(it, q)}</div></div>`;
  return `${backBar()}<div class="qsh"><img src="${im('iconos/calendario')}" alt=""><div><div class="k">${esc(it.name)}</div><h2>Horario</h2></div></div>${seg}${schedHTML(it, q)}<div class="qcenter">${btn}</div>`;
}
/* ---------- hoy: los próximos 7 días ---------- */
function hoyScr(){
  try { Cal.maybe(); } catch (e) {}
  const st = calStatus(), ms = Date.now(), exs = (examenes() || { list: [] }).list, b = new Date();
  const n = pend().filter(e => remDay(e) <= hoyS()).length, lst = ofKind('list')[0], fin = ymd(new Date(b.getFullYear(), b.getMonth(), b.getDate() + 6));
  const hechos = rems().filter(e => e.done && ymd(new Date(e.done)) === hoyS()), luego = rems().filter(e => !e.done && remDay(e) > fin).sort((a, z) => remDay(a).localeCompare(remDay(z)));
  let h = `<div class="qhead"><div><div class="qdd">${n} ${n === 1 ? 'pendiente' : 'pendientes'} hoy</div><h1>Hoy</h1></div><img class="qic" src="${im('iconos/calendario')}" alt=""></div>`;
  if (lst) h += `<form class="qsearch" data-addrem="${esc(lst.id)}" style="margin-bottom:12px"><input name="t" placeholder="Añadir recordatorio… (ej. «llamar al banco el lunes a las 10»)" autocomplete="off" enterkeyhint="done"><button type="submit" aria-label="Añadir" style="display:grid;place-items:center">${ic('plus')}</button></form>`;
  if (st) h += `<div class="qcard" style="margin-bottom:12px"><span class="qt15">${esc(st.msg)}</span><div class="qs13">${esc(st.sub)}</div></div>`;
  const days = []; for (let i = 0; i < 7; i++) {
    const d = new Date(b.getFullYear(), b.getMonth(), b.getDate() + i), day = ymd(d);
    const ev = dayEvents(day).sort((a, z) => (z.all ? 1 : 0) - (a.all ? 1 : 0) || a.s - z.s), rm = rems().filter(e => !e.done && (i ? remDay(e) === day : remDay(e) <= day)).sort((a, z) => (a.hs || '99').localeCompare(z.hs || '99'));
    const xs = exs.map((x, k) => [x, k]).filter(([x]) => evDay0(x) <= day && day <= evDay1(x) && !ev.some(y => y.t === x.t && y.s === x.s));
    const er = (x, attr, sub) => `<${attr ? 'button type="button"' : 'div'} class="qrow ${attr ? 'qp' : ''}" ${attr} style="${!x.all && x.e <= ms ? 'opacity:.5' : ''}"><i class="qec" style="background:${evColor(x)}"></i><span class="qg"><span class="qt15 qell" style="display:block">${esc(x.t || '(Sin título)')}</span><span class="qs13 qell" style="display:block">${esc(sub)}</span></span><span class="qs13" style="margin:0">${esc(evTime(x, day))}</span></${attr ? 'button' : 'div'}>`;
    const k = x => exs.findIndex(y => y.t === x.t && y.s === x.s);
    days.push(`<div class="qcard"><div class="qlbl"><b>${i === 0 ? 'Hoy' : i === 1 ? 'Mañana' : DIA_L[d.getDay()]}</b><span>${d.getDate()} de ${MESES[d.getMonth()]}</span></div><div class="qrows">${xs.map(([x, n]) => er(x, `data-ex="${n}"`, x.loc || 'Universidad')).join('')}${ev.map(x => er(x, x.cls ? `data-subj="${esc(x.t)}"` : k(x) >= 0 ? `data-ex="${k(x)}"` : '', [x.loc, x.cal].filter(Boolean).join(' · '))).join('')}${rm.map(e => remRow(e)).join('')}${i ? '' : hechos.map(e => remRow(e)).join('')}${ev.length + rm.length + xs.length + (i ? 0 : hechos.length) ? '' : '<div class="qs13" style="padding:0 8px 6px">Libre</div>'}</div></div>`);
  }
  if (luego.length) days.push(`<div class="qcard"><div class="qlbl"><b>Más adelante</b><span>${luego.length}</span></div><div class="qrows">${luego.map(e => remRow(e)).join('')}</div></div>`);
  return h + `<div class="${isDesk() ? 'qtwo' : 'qstack'}">${isDesk() ? `<div class="qstack">${days.filter((_, i) => i % 2 === 0).join('')}</div><div class="qstack">${days.filter((_, i) => i % 2).join('')}</div>` : days.join('')}</div>`;
}
/* ---------- dirigir ---------- */
function dirigir(it){
  const l = ents(it.id).sort((a, b) => (a.pos || 0) - (b.pos || 0));
  return `${l.length ? `<div class="qstack" style="gap:8px">${l.map(e => { const t = (e.title || '').trim() || firstLine(e.body) || 'Sin nombre', m = dirMode(e); return `<button type="button" class="qrow qp qdir" data-ord="${esc(e.id)}" data-ot="e" data-dir="${esc(e.id)}"><span class="qini">${ic('nav')}</span><span class="qg"><span class="qt15 qell" style="display:block;font-size:16px">${esc(t)}</span><span class="qs13 qell" style="display:block">${esc([m[1], e.body.trim() && e.body.trim() !== t ? firstLine(e.body) : ''].filter(Boolean).join(' · '))}</span></span>${dots(e.id)}</button>`; }).join('')}</div><div class="qs13" style="text-align:center;padding:12px 0 0">Toca un sitio y se abre Google Maps con la ruta. En ··· tienes Waze y Mapas de Apple.</div>` : `<div class="qempty"><img src="${secImg(it)}" alt=""><b>Aún no hay sitios</b>Guarda los sitios a los que vas a menudo.</div>`}<div class="qcenter"><button type="button" class="qbtn qp" data-add="${esc(it.id)}">${ic('plus')}Nuevo sitio</button></div>`;
}

/* ================= SECCIONES · ordenador (como la versión 3) ================= */
function dHead(it, title, sub, chips, btn, img){
  return `<div class="qgp qdh"><div><h1><img src="${img || secImg(it)}" alt="">${esc(title)}</h1>${sub ? `<div class="qsubt">${esc(sub)}</div>` : ''}</div><div class="qacts">${chips.map(([i, t]) => `<span class="qpc">${ic(i)}${esc(t)}</span>`).join('')}${btn || ''}<button type="button" class="qrb qp" data-act="secmenu" aria-label="Más">${ic('more')}</button></div></div>`;
}
function fRow(fid, subs, lbl, parent, subj = ''){
  return `<div class="qhn"><span class="lb">${esc(lbl)}${subs.length ? ' · ' + subs.length : ''}</span>${subs.length > 3 ? `<span class="ar"><button type="button" data-hs="-1" aria-label="Anteriores">${ic('back')}</button><button type="button" data-hs="1" aria-label="Siguientes">${ic('right')}</button></span>` : ''}</div>
  <div class="qhrow">${subs.map((x, i) => `<button type="button" class="qgp qfc qp" data-ord="${esc(x.id)}" data-ot="e" data-sub="${esc(fid)}:${esc(x.id)}">${dots(x.id, 'Opciones de la carpeta')}<img src="${carpeta(colSub(x))}" alt="" draggable="false"><div class="nm">${esc(x.title || 'Carpeta')}</div><span class="qpc s">${ic('doc')}${subCount(fid, x)}</span></button>`).join('')}<button type="button" class="qgp qfc qadd qp" data-act="newfolder" data-f="${esc(fid)}" data-p="${esc(parent || '')}" data-s="${esc(subj)}">${ic('plus')}<span class="nm">Nueva carpeta</span></button></div>`;
}
function actividad(fid, n = 4, sub = ''){
  const l = [...S.entries.values()].filter(e => (!fid || e.folder === fid) && (!sub || (effSub(e) && subPath(effSub(e)).some(x => x.id === sub))) && !isSub(e) && S.home.items[e.folder]).sort((a, b) => b.updated - a.updated).slice(0, n);
  const verb = e => { const k = S.home.items[e.folder].kind; return k === 'money' ? `${e.inc ? 'Ingreso de' : 'Gasto de'} ${money(e.amt)}:` : k === 'media' ? (e.dow === 2 ? 'Terminaste' : e.dow ? 'Empezaste' : 'Apuntaste') : k === 'split' ? `${e.inc ? 'Pago' : 'Gasto'} de ${money(e.amt)}:` : k === 'list' ? (e.done ? 'Hiciste' : 'Apuntaste') : e.folder === 'bandeja' ? 'Llegó a la Bandeja' : e.t === 'class' ? 'Clase' : e.t === 'prof' ? 'Profesor' : e.t === 'apunte' ? 'Apuntes' : archDe(e) ? archTipo(archDe(e)) : e.t === 'link' ? 'Enlace' : effSub(e) ? `En ${esc((S.entries.get(effSub(e)) || {}).title || '')}:` : 'Editaste'; };
  return `<div class="qgp qdp" style="gap:8px;padding:22px 18px"><div class="qtt2" style="padding:0 8px 4px">Actividad</div>${l.length ? l.map(e => { const it = S.home.items[e.folder]; return `<button type="button" class="qact qp" data-ent="${esc(e.id)}"><img src="${secImg(it)}" alt=""><span class="tx">${verb(e)} <b>${esc(e.title || firstLine(e.body))}</b></span><span class="wh">${cuando(ymd(new Date(e.updated)))}</span></button>`; }).join('') : '<div class="qs13" style="padding:0 8px">Aún nada.</div>'}</div>`;
}
function cuatriPanel(){
  const s = semestre(), wk = Math.ceil((s.b - s.a) / 6048e5), cw = Math.max(1, Math.min(wk, Math.ceil((new Date() - s.a) / 6048e5))), n = Math.round(s.p * 24), pc = Math.round(s.p * 100), subj = uniSubjects().length;
  return `<div class="qgp qdp" style="justify-content:space-between"><div><div class="qtt2">Cuatrimestre</div><div class="qs13">Semana ${cw} de ${wk}</div></div><div style="font-size:72px;font-weight:500;letter-spacing:-4px;line-height:1">${pc}<span style="font-size:32px;letter-spacing:-1px;color:var(--qsub)">%</span></div><div style="display:flex;gap:8px;flex-wrap:wrap"><span class="qpc s">${ic('clock')}${wk - cw} semanas</span><span class="qpc s">${ic('doc')}${subj} asignaturas</span></div><div class="qpills">${Array.from({ length: 24 }, (_, i) => `<span style="background:${i < n ? `color-mix(in srgb, var(--qtext) ${100 - i * 2.4}%, var(--qsub))` : 'var(--qtrack)'}"></span>`).join('')}<b style="left:${Math.max(6, Math.min(94, n / 24 * 100)).toFixed(1)}%">${pc}%</b></div></div>`;
}
function clasePanel(uid){
  const { cl, nx } = clasesHoy(), now = new Date();
  const mins = nx ? (+nx.hs.slice(0, 2) * 60 + +nx.hs.slice(3)) - (now.getHours() * 60 + now.getMinutes()) : 0, f = nx ? Math.max(.1, Math.min(1, 1 - Math.max(0, mins) / 240)) : 0;
  return `<div class="qgp qdp" style="align-items:center;justify-content:space-between"><div class="qtt2" style="align-self:stretch">Próxima clase</div>
  ${nx ? (mins <= 0 ? ruleta('Ahora', 1, '', 'gr') : mins < 60 ? ruleta(mins, f, 'min', 'gr') : ruleta(nx.hs, f, '', 'gr')) : ruleta(cl.length, 0, 'clases hoy', 'gr')}
  <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center">${nx ? `<span class="qpc s">${ic('doc')}${esc(nx.title)}${nx.room ? ' · ' + esc(nx.room) : ''}</span>` : `<span class="qpc s">${ic('clock')}Sin más clases hoy</span>`}<button type="button" class="qpc s qp" data-act="hor">${ic('arrow')}Ver horario</button></div></div>`;
}
function examPanel(uid){
  const ex = (examenes() || { list: [] }).list[0];
  if (!ex) return clasePanel(uid);
  const sj = subjMatch(ex.t)[0] || '', dd = exDias(ex);
  return `<div class="qgp qdp" style="align-items:center;justify-content:space-between"><div class="qtt2" style="align-self:stretch">${dd > 1 ? `Quedan ${dd} días` : dd ? 'Es mañana' : 'Es hoy'}</div>
  <button type="button" class="qp" data-ex="0" aria-label="${esc(exNom(ex))}: ${exCuando(ex).toLowerCase()}. Ver el examen">${ruleta(dd, luzDias(dd), '', 'gr')}</button>
  <div style="text-align:center"><div style="font-size:20px;font-weight:500;letter-spacing:-.5px">${esc(exNom(ex))}</div><div class="qs13">${exTipo(ex)} · ${exFecha(ex)}</div>${sj ? `<button type="button" class="qpc s qp" data-subj="${esc(sj)}" style="margin-top:12px">${ic('arrow')}Ir a la asignatura</button>` : ''}</div></div>`;
}
function grupo(gid){
  const g = S.home.items[gid]; if (!g) return '';
  const ch = (g.children || []).map(x => S.home.items[x]).filter(Boolean);
  return `${backBar(`<button type="button" class="qrb qp" data-act="grpedit" data-g="${esc(gid)}" aria-label="Editar grupo">${ic('edit')}</button>`)}<div class="qsh"><span class="qsqg" style="width:52px;height:52px;flex:none">${ch.slice(0, 4).map(c => `<img src="${secImg(c)}" alt="">`).join('')}</span><div><div class="qsh2k">Grupo · ${ch.length} ${ch.length === 1 ? 'sección' : 'secciones'}</div><h2>${esc(g.name)}</h2></div></div>
  <div class="qsqs-grid">${ch.map(square).join('')}</div>${ch.length ? '' : '<div class="qempty"><b>Grupo vacío</b>Mantén pulsada una sección del Inicio y elige «Añadir a un grupo».</div>'}
  <div class="qcenter"><button type="button" class="qbtn alt qp" data-act="grpedit" data-g="${esc(gid)}">${ic('edit')}Editar el grupo</button></div>`;
}
function dSec(id, sub, subj){
  const it = S.home.items[id]; if (!it) return '';
  const hoyN = pend().filter(e => remDay(e) <= hoyS()).length;
  const btn = (t, attrs) => `<button type="button" class="qbtn qp" ${attrs} style="height:44px">${ic('plus')}${t}</button>`;
  if (it.kind === 'uni' && subj && !sub) return asigD(it, subj);
  if (it.kind === 'uni' && !sub) {
    const subs = uniSubjects(), notas = ents(id).filter(e => !e.t).length, { cl } = clasesHoy(), sueltas = notesIn(id, '').filter(e => !sk(e.subj)), sf = subsIn(id, '').filter(e => !sk(e.subj));
    const subjCards = subs.map((s, i) => `<button type="button" class="qgp qfc qp" data-subj="${esc(s.name)}"><img src="${carpeta(s.col || FOLD_KEYS[i % 8])}" alt="" draggable="false"><div class="nm">${esc(s.name)}</div><span class="qpc s">${ic('doc')}${esc(subjSub(s))}</span></button>`).join('');
    return `${backBar()}<div class="qdsec">${dHead(it, it.name, it.desc || '', [['doc', notas + (notas === 1 ? ' nota' : ' notas')], ['clock', cl.length + (cl.length === 1 ? ' clase hoy' : ' clases hoy')]], `<button type="button" class="qbtn alt qp" data-act="hor" style="height:44px">${ic('cal')}Horario</button>`)}
    <div class="qhn"><span class="lb">Asignaturas · ${subs.length}</span>${subs.length > 3 ? `<span class="ar"><button type="button" data-hs="-1" aria-label="Anteriores">${ic('back')}</button><button type="button" data-hs="1" aria-label="Siguientes">${ic('right')}</button></span>` : ''}</div><div class="qhrow">${subjCards}<button type="button" class="qgp qfc qadd qp" data-act="uclass">${ic('plus')}<span class="nm">Añadir asignatura</span></button></div>
    <div class="qdrow">${cuatriPanel()}${examPanel(id)}${examList(6).replace('class="qcard"', 'class="qgp qdp" style="gap:8px;padding:22px 18px"')}</div>
    <div class="qdrow"><div class="qstack">${widget('clases')}</div><div class="qstack">${apuntesCard(it)}${archLista('').length ? archCard('') : ''}</div><div class="qstack">${profsCard(it)}</div></div>
    ${sf.length ? fRow(id, sf, 'Carpetas sin asignatura', '') : ''}${sueltas.length ? `<div class="qgp qdp"><div class="qtt2">Notas sin asignatura</div><div class="qng">${sueltas.map(noteCard).join('')}</div></div>` : ''}</div>`;
  }
  if ((it.kind === 'notes' && id !== 'bandeja') || it.kind === 'uni') {
    const subE = sub ? S.entries.get(sub) : null, subs = subsIn(id, sub || ''), ns = cosasIn(id, sub || '');
    const title = subE ? subE.title : it.name, subt = subE ? ruta(it, sub, subj) : it.desc || '';
    return `${backBar()}<div class="qdsec">${dHead(it, title, subt, [...(ns.length || !subs.length ? [['doc', cuantas(ns)]] : []), ...(subs.length ? [['grid', subs.length + (subs.length === 1 ? ' carpeta' : ' carpetas')]] : [])], btn('Nueva nota', `data-act="newnote" data-f="${esc(id)}" data-c="${esc(sub || '')}" data-s="${esc(subj || '')}"`) + meterBtn(id, sub, subj), subE ? carpeta(colSub(subE)) : '')}
    ${fRow(id, subs, 'Carpetas', sub, subj)}
    <div class="qdrow two"><div class="qgp qdp"><div class="qtt2">${subE ? 'En esta carpeta' : 'Notas y archivos'}</div>${archSubidas(id, sub)}${ns.length ? `<div class="qng">${ns.map(cosaCard).join('')}</div>` : `<div class="qs13">${subs.length ? 'Todo está dentro de carpetas.' : 'Aquí caben notas, fotos, archivos, enlaces y otras carpetas. Empieza con los botones de arriba.'}</div>`}</div>${actividad(id, 4, sub || '')}</div></div>`;
  }
  const chips = it.kind === 'money' ? (() => { const st = monthStats(id, curYM()); return [['doc', money(st.spent) + ' este mes']].concat(it.budget ? [['clock', 'Quedan ' + money(Math.max(0, it.budget - st.spent - st.soon))]] : []); })() : it.kind === 'list' ? [['bell', hoyN + ' hoy'], ['doc', ents(id).filter(e => !e.done).length + ' pendientes']] : it.kind === 'habits' ? [['doc', ents(id).filter(e => !e.t).length + ' hábitos']] : it.kind === 'media' ? [['clock', ents(id).filter(e => !e.dow).length + ' por empezar'], ['doc', ents(id).filter(e => e.dow === 1).length + ' en curso']] : it.kind === 'split' ? [['doc', splitMine(it)]] : [['doc', ents(id).length + (id === 'bandeja' ? ' sin ordenar' : it.kind === 'dir' ? ' sitios' : it.kind === 'copy' ? ' textos' : ' cosas')]];
  const b2 = it.kind === 'money' ? btn('Nuevo gasto', `data-add="${esc(id)}"`) : it.kind === 'list' ? btn('Recordatorio', `data-act="rec"`) : it.kind === 'habits' ? btn('Nuevo hábito', `data-add="${esc(id)}"`) : it.kind === 'copy' ? btn('Nuevo texto', `data-add="${esc(id)}"`) : it.kind === 'dir' ? btn('Nuevo sitio', `data-add="${esc(id)}"`) : it.kind === 'media' ? btn('Apuntar algo', `data-add="${esc(id)}"`) : it.kind === 'split' ? btn('Nuevo gasto', `data-add="${esc(id)}"`) : btn('Apuntar', `data-act="apuntar"`);
  const inner = secBody(it);
  return `${backBar()}<div class="qdsec">${dHead(it, it.name, it.desc || '', chips, b2)}${it.kind === 'money' || it.kind === 'split' ? inner : `<div class="qdrow two"><div>${inner}</div>${actividad(id)}</div>`}</div>`;
}

/* ================= BUSCAR · AVISOS · AJUSTES ================= */
function buscar(){
  const t = query.trim().toLowerCase();
  let h = `<div class="qhead"><div><div class="qdd">En todo tu espacio</div><h1>Buscar</h1></div></div><div class="qsearch" style="margin-bottom:14px">${ic('search')}<input placeholder="Notas, gastos, recordatorios…" data-qglobal="1" value="${esc(query)}" autocomplete="off" enterkeyhint="search"></div><div id="qres">${resultados(t)}</div>`;
  return h;
}
// Marca lo encontrado sin mirar tildes ni mayúsculas («cafe» marca «Café»)
function marca(x, t){
  let n = '', out = '', last = 0; const at = [], ch = [...String(x || '').normalize('NFC')];
  ch.forEach((c, i) => { const k = norm(c); for (let j = 0; j < k.length; j++) at.push(i); n += k; });
  for (let i = n.indexOf(t); i >= 0; i = n.indexOf(t, i + t.length)) { const a = at[i], b = at[i + t.length - 1] + 1; if (a < last) continue; out += esc(ch.slice(last, a).join('')) + '<mark class="qmark">' + esc(ch.slice(a, b).join('')) + '</mark>'; last = b; }
  return out + esc(ch.slice(last).join(''));
}
const resultados = t => conMemo(() => encuentra(t));
function encuentra(t){
  t = norm(t); if (!t) return `<div class="qlbl"><span>Recientes</span></div><div class="qstack">${[...S.entries.values()].filter(e => !e.t && S.home.items[e.folder] && ['notes', 'uni'].includes(S.home.items[e.folder].kind) && (e.title || e.body)).sort((a, b) => b.updated - a.updated).slice(0, 6).map(noteCard).join('')}</div>`;
  const hit = [...S.entries.values()].filter(e => S.home.items[e.folder] && norm((e.title || '') + ' ' + (e.body || '') + ' ' + (e.subj || '')).includes(t)).slice(0, 80);
  const secs = items().filter(x => norm(x.name).includes(t)), asigs = uniSubjects().filter(x => norm(x.name).includes(t));
  const sitios1 = secs.length + asigs.length ? `<div class="qlbl"><span>Secciones y asignaturas</span><span>${secs.length + asigs.length}</span></div><div class="qcard" style="margin-bottom:12px"><div class="qrows">${[...secs.map(x => [`data-open="${esc(x.id)}"`, x.kind === 'group' ? carpeta(x.color) : secImg(x), x.name]), ...asigs.map(x => [`data-subj="${esc(x.name)}"`, carpeta(x.col), x.name])].map(([d, i, n]) => `<button type="button" class="qrow qp" ${d}><img src="${i}" alt="" style="width:30px;height:30px;object-fit:contain"><span class="qg qt15 qell">${marca(n, t)}</span>${ic('right')}</button>`).join('')}</div></div>` : '';
  if (!hit.length && sitios1) return sitios1;
  if (!hit.length) return `<div class="qempty"><img src="${im('iconos/piedra')}" alt=""><b>Nada con «${esc(query)}»</b>Prueba con otra palabra.</div>`;
  const by = new Map(); hit.forEach(e => { if (!by.has(e.folder)) by.set(e.folder, []); by.get(e.folder).push(e); });
  const mk = x => marca(x, t);
  return sitios1 + [...by.entries()].map(([f, l]) => { const it = S.home.items[f]; return `<div class="qlbl" style="margin-top:8px"><span style="display:flex;align-items:center;gap:6px"><img src="${secImg(it)}" alt="" style="width:20px;height:20px;object-fit:contain">${esc(it.name)}</span><span>${l.length}</span></div><div class="qcard"><div class="qrows">${l.map(e => `<button type="button" class="qrow qp" data-ent="${esc(e.id)}">${isSub(e) ? `<img src="${carpeta(colSub(e))}" alt="" style="width:28px;height:24px;object-fit:contain">` : ''}<div class="qg"><div class="qt15 qell">${mk(e.title || firstLine(e.body))}</div>${e.title && e.body ? `<div class="qs13 qell">${mk(e.body.slice(0, 140))}</div>` : ''}</div>${ic(it.kind === 'copy' ? 'copy' : it.kind === 'dir' ? 'nav' : 'right')}</button>`).join('')}</div></div>`; }).join('');
}
function ajustes(){
  const L = look(), dk = dark(), tema = Theme.get();
  return `<div class="qhead"><div><div class="qdd">Mi espacio</div><h1>Ajustes</h1></div><img class="qic" src="${im('iconos/ajustes')}" alt=""></div>
  <div class="${isDesk() ? 'qtwo' : 'qstack'}"><div class="qstack">
  <div class="qcard"><div class="qlbl"><b>Modo</b></div><div class="qseg">${[['claro', 'Claro'], ['oscuro', 'Oscuro'], ['auto', 'Automático']].map(([k, l]) => `<button type="button" class="${tema === k ? 'on' : ''}" data-tema="${k}">${l}</button>`).join('')}</div></div>
  <div class="qcard"><div class="qlbl"><b>Fondo · modo ${dk ? 'oscuro' : 'claro'}</b></div><div class="qtelas">${[...NITIDOS.map(f => [f.k, f.n, 'mini/' + f.k]), ...TELAS.map(([k, l]) => [k, l, k])].map(([k, l, i]) => `<button type="button" class="qp ${fondoDe(L) === k ? 'on' : ''}" data-tela="${k}" style="background-image:url(${im('telas/' + i)})"><span>${l}</span></button>`).join('')}</div>
  <div class="qlbl" style="margin-top:14px"><b>Desenfoque</b><span id="qblurv">${L[campoBlur(L)]} px</span></div><input type="range" min="0" max="60" step="2" value="${L[campoBlur(L)]}" data-blur="1"></div>
  <div class="qcard"><button type="button" class="qrow" data-act="lampara" aria-pressed="${lampOn()}"><span class="qg"><span class="qt15" style="display:block">Lámpara</span><span class="qs13" style="display:block">${nm('lamp', (lampOn() ? 'Encendida' : 'Apagada') + ' en este aparato')}</span></span><span class="qtog ${lampOn() ? 'on' : ''}"></span></button><div class="qseg" style="margin-top:10px" role="group" aria-label="Tipo de luz">${ESCENAS.map(([k, l]) => `<button type="button" class="${lampEsc() === k ? 'on' : ''}" data-luz="${k}" aria-pressed="${lampEsc() === k}">${l}</button>`).join('')}</div></div>
  ${calElige()}
  <div class="qcard"><div class="qlbl"><b>Este aparato es</b></div><div class="qseg">${[['auto', 'Automático'], ['movil', 'Móvil'], ['ordenador', 'Ordenador']].map(([k, l]) => `<button type="button" class="${devPref() === k ? 'on' : ''}" data-dev="${k}">${l}</button>`).join('')}</div><div class="qs13" style="padding:8px 6px 0">${devPref() === 'auto' ? `Ahora se ve como ${isDesk() ? 'ordenador' : 'móvil'}, según el ancho de la pantalla.` : 'Elegido a mano en este aparato.'}</div></div>
  </div><div class="qstack">
  <div class="qcard"><div class="qrows">
    <button type="button" class="qrow qp" data-act="wzgo"><span class="qg"><span class="qt15" style="display:block">Ordenar el Inicio</span><span class="qs13" style="display:block">Qué widgets salen y en qué orden</span></span>${ic('right')}</button>
    <button type="button" class="qrow" data-act="vib"><span class="qg"><span class="qt15" style="display:block">Vibraciones</span><span class="qs13" style="display:block">${nm('vib', vibOn() ? 'Encendidas' : 'Apagadas')}</span></span><span class="qtog ${vibOn() ? 'on' : ''}"></span></button>
  </div></div>
  <div class="qcard"><div class="qrows"><button type="button" class="qrow qp" data-act="oldsettings"><span class="qg"><span class="qt15" style="display:block">Más ajustes</span><span class="qs13" style="display:block">Sincronizar, Siri, copia de seguridad, privacidad y salir</span></span>${ic('right')}</button></div></div>
  </div></div><div class="qs13" style="text-align:center;padding:18px 0 4px">Versión nueva · VERSIONTAG</div>`;
}

/* ================= CREAR · hojas · menús ================= */
let scrim = null, sh = null, crearCierra = false;   // crearCierra: el menú de crear se cierra sin elegir nada y vuelve a su botón
function closeSheet(){ if (!scrim) return; const a = scrim, b = sh; a.classList.remove('show'); if (!b.__btn || (b.matches('.qcr') && !crearCierra) || !vuelve_a(b)) { b.style.transition = ''; b.classList.remove('show'); } crearCierra = false; setTimeout(() => { a.remove(); b.remove(); }, 450); scrim = sh = null; }
function sheet(html, cls = 'qsheet'){
  closeSheet();
  scrim = document.createElement('div'); scrim.className = 'qscrim';
  sh = document.createElement('div'); sh.className = cls; sh.innerHTML = html;
  const f = $q('#qf'); f.append(scrim, sh);
  scrim.addEventListener('click', () => { crearCierra = crearOn; closeSheet(); if (crearOn) { crearOn = false; drawNav(); drawSide(); } });
  requestAnimationFrame(() => requestAnimationFrame(() => { scrim && scrim.classList.add('show'); sh && sh.classList.add('show'); }));
  return sh;
}
function popover(btn, list){
  const r = btn.getBoundingClientRect(), fr = $q('#qf').getBoundingClientRect();
  const el = sheet(list.map((x, i) => `<button type="button" data-pi="${i}" class="${x.red ? 'red' : ''}">${esc(x.t)}${ic(x.i)}</button>`).join(''), 'qpop');
  const w = 256, left = Math.max(8, Math.min(fr.width - w - 8, r.right - fr.left - w)), below = r.bottom - fr.top + 8;
  el.style.width = w + 'px'; el.style.maxHeight = fr.height - 16 + 'px'; el.style.overflowY = 'auto';
  const h = el.offsetHeight; el.style.left = left + 'px'; el.style.right = 'auto';
  el.style.top = Math.max(8, Math.min(fr.height - h - 8, below + h > fr.height - 20 ? r.top - fr.top - h - 8 : below)) + 'px';
  el.style.transformOrigin = (left + w / 2 < r.left - fr.left + r.width / 2 ? '100%' : '0%') + ' 0';
  scrim.style.background = 'transparent'; sale_de(el, btn);
  el.addEventListener('click', ev => { const b = ev.target.closest('[data-pi]'); if (b) { closeSheet(); vib(); list[+b.dataset.pi].run(); } });
}
// «Apuntar» con «Recordatorio» ya elegido: sin fecha, se queda para hoy (y no en la Bandeja)
function apuntaRec(){ capture(); const b = document.querySelector('.sheet [data-dest="rem"]'); if (b) b.click(); }
function crearClose(){ if (crearOn) { crearOn = false; crearCierra = true; closeSheet(); drawNav(); drawSide(); } }
function crear(){
  const c = cur(), here = c.v === 'sec' ? S.home.items[c.id] : null, uniHere = here && here.kind === 'uni' ? here : c.v === 'hor' ? S.home.items[c.id] : null, sj = uniHere ? c.subj || '' : '', notesHere = here && (here.kind === 'notes' || uniHere) && here.id !== 'bandeja';
  const aqui = notesHere ? (c.sub && S.entries.get(c.sub) ? S.entries.get(c.sub).title : sj || here.name) : '';
  const noteDest = notesHere ? here : ofKind('notes').find(x => x.id !== 'bandeja') || ofKind('uni')[0];
  const el = sheet(`<div class="q1">¿Qué quieres crear?</div>
  <div class="big"><button type="button" class="qp" data-cr="apuntar"><img src="${im('iconos/bandeja')}" alt=""><b>Apuntar algo</b><span>Una idea, un gasto o un recordatorio</span></button>
  <button type="button" class="qp" data-cr="carpeta"><img src="${im('carpetas/carpeta-azul')}" alt=""><b>Nueva carpeta</b><span>${notesHere ? 'Dentro de ' + esc(aqui) : noteDest ? `En ${esc(noteDest.name)} o donde elijas` : 'Para tus notas'}</span></button></div>
  ${noteDest ? `<button type="button" class="rw qp" data-cr="nota"><img src="${im('iconos/libreta')}" alt=""><span class="qg"><span class="qt15" style="display:block">Nota nueva</span><span class="qs13" style="display:block">En ${esc(aqui || noteDest.name)}</span></span>${ic('right')}</button>` : ''}
  ${uniHere ? `<button type="button" class="rw qp" data-cr="clase"><img src="${im('iconos/birrete')}" alt=""><span class="qg"><span class="qt15" style="display:block">${sj ? 'Clase de ' + esc(sj) : 'Asignatura o clase'}</span><span class="qs13" style="display:block">Días, horas y aula</span></span>${ic('right')}</button>` : ''}
  ${notesHere && (!uniHere || sj || c.sub) ? [['fotos', 'Fotos', 'Hazlas ahora o elígelas'], ['pdf', 'PDF u otro archivo', 'Eliges y, si quieres, lo guardas']].map(([k, t, x]) => `<button type="button" class="rw qp" data-cr="${k}"><img src="${im('iconos/bandeja')}" alt=""><span class="qg"><span class="qt15" style="display:block">${t}</span><span class="qs13" style="display:block">${x} en ${esc(aqui)}</span></span>${ic('right')}</button>`).join('') : ''}
  ${ofKind('list').length ? `<button type="button" class="rw qp" data-cr="rec"><img src="${im('iconos/campana')}" alt=""><span class="qg"><span class="qt15" style="display:block">Recordatorio</span><span class="qs13" style="display:block">Con día y hora</span></span>${ic('right')}</button>` : ''}
  ${ofKind('money').length ? `<button type="button" class="rw qp" data-cr="gasto"><img src="${im('iconos/cartera')}" alt=""><span class="qg"><span class="qt15" style="display:block">Gasto</span><span class="qs13" style="display:block">Importe y categoría</span></span>${ic('right')}</button>` : ''}
  <button type="button" class="nw qp" data-cr="seccion">${ic('plus')}Nueva sección del Inicio · notas, por ver, gastos…</button>`, 'qsheet qcr');
  crearOn = true; drawNav(); drawSide(); sale_de(el, crearBtn());
  el.addEventListener('click', ev => {
    const b = ev.target.closest('[data-cr]'); if (!b) return; vib(); const k = b.dataset.cr;
    crearOn = false; drawNav(); drawSide();
    if (k === 'apuntar') { closeSheet(); capture(); }
    else if (k === 'carpeta') nuevaCarpeta(notesHere ? here.id : noteDest ? noteDest.id : 'inicio', notesHere ? (c.sub || '') : '', sj);
    else if (k === 'nota') { closeSheet(); newNoteIn(noteDest.id, notesHere ? (c.sub || '') : '', sj); }
    else if (k === 'pdf' || k === 'fotos') { closeSheet(); archElige({ f: here.id, c: c.sub || '', n: sj }, k === 'fotos'); }
    else if (k === 'clase') { closeSheet(); nuevaClase(sj); }
    else if (k === 'rec') { closeSheet(); apuntaRec(); }
    else if (k === 'gasto') { closeSheet(); oldAdd(ofKind('money')[0].id); }
    else if (k === 'seccion') nuevaCarpeta('inicio', '');
  });
}
// tipo, nombre, icono, para qué sirve, nombre si se deja vacío
const KINDS_NEW = [['notes', 'Carpeta', 'folder', 'Notas, fotos, archivos, enlaces y más carpetas dentro.'], ['list', 'Lista', 'list-checks', 'Cosas por hacer, con día y hora si hace falta.'], ['media', 'Por ver', 'film', 'Películas, series, libros o cursos que quieres ver o leer.', 'Por ver'], ['split', 'Compartir gastos', 'users', 'Un piso, un viaje o una cena: quién paga y quién debe a quién.', 'Gastos compartidos'], ['money', 'Finanzas', 'wallet', 'Tus gastos, ingresos y presupuesto del mes.'], ['habits', 'Hábitos', 'flame', 'Rutinas que marcas cada día.'], ['copy', 'Textos', 'copy', 'Textos que copias con un toque.']];
function nuevaCarpeta(f, parent = '', subj = ''){
  if (!canWrite()) { toast('Ahora no se puede guardar', 'cloud-off'); return; }
  const dests = items().filter(x => x.kind === 'notes' && x.id !== 'bandeja');
  let col = FOLD_KEYS[(f === 'inicio' ? S.home.order.length : subsIn(f, parent).length) % 8], kind = 'notes';
  // dónde puede ir: donde estás ahora (si es una carpeta), el Inicio, tus secciones de notas y tus asignaturas
  const uu = ofKind('uni')[0], pe = parent && S.entries.get(parent);
  const locs = [...(pe ? [{ f, p: parent, s: subj, n: pe.title || 'Carpeta', i: carpeta(colSub(pe)) }] : []), { f: 'inicio', p: '', s: '', n: 'Inicio · sección nueva', i: im(dark() ? 'iconos/casa-oscuro' : 'iconos/casa') }, ...dests.map(x => ({ f: x.id, p: '', s: '', n: x.name, i: secImg(x) })), ...(uu ? [{ f: uu.id, p: '', s: '', n: uu.name, i: secImg(uu) }] : []), ...(uu ? uniSubjects().map(s => ({ f: uu.id, p: '', s: s.name, n: s.name, i: carpeta(s.col) })) : [])];
  const destH = () => locs.map((x, i) => `<button type="button" class="qchip qp ${x.f === f && x.p === parent && sk(x.s) === sk(subj) ? 'on' : ''}" data-dest="${i}"><img src="${x.i}" alt="">${esc(x.n)}</button>`).join('');
  const el = sheet(`<div class="qgrab"></div><div class="qshh qfij"><button type="button" data-x="1">Cancelar</button><b id="qncT">${f === 'inicio' ? 'Nueva sección' : 'Nueva carpeta'}</b><button type="button" class="qgo" data-ok="1">Crear</button></div>
  <div style="display:grid;place-items:center;padding:6px 0 10px"><img id="qncI" src="${carpeta(col)}" alt="" style="width:150px;height:118px;object-fit:contain;filter:drop-shadow(0 10px 18px rgba(0,0,0,.18));transition:transform .4s var(--qs)"></div>
  <input class="qfield" id="qncN" placeholder="Nombre" maxlength="80" autocomplete="off">
  <div id="qncK" ${f === 'inicio' ? '' : 'hidden'}><div class="qlbl" style="margin-top:14px"><span>Tipo</span></div><div class="qaz">${KINDS_NEW.map(([k, l, i]) => `<button type="button" class="qp" aria-pressed="${k === kind}" data-kind="${k}">${svg(i)}<span>${l}</span></button>`).join('')}</div><p class="qfn1" id="qncD" style="margin:10px 0 0"></p><div id="qncP" hidden><div class="qlbl" style="margin-top:14px"><span>Con quién</span></div>${genteH('qncG')}</div></div>
  <div class="qlbl" style="margin-top:14px"><span>Dentro de</span></div><div class="qdests">${destH()}</div>
  <div class="qlbl" style="margin-top:14px"><span>Color</span></div><div class="qcols">${FOLD_KEYS.map(c => `<button type="button" class="qp ${c === col ? 'on' : ''}" data-col="${c}"><img src="${carpeta(c)}" alt=""></button>`).join('')}</div>`);
  let personas = []; const G = gente(el, 'qncG', { lee: () => personas, pon: l => { personas = l; } });
  // la imagen es la que tendrá: carpeta si va dentro de otra, o el icono de la sección
  const nueva = () => { const k = KINDS_NEW.find(x => x[0] === kind); return { kind, icon: kind === 'notes' ? 'folder' : k[2], color: col }; };
  const pintaT = () => {
    const ini = f === 'inicio', k = KINDS_NEW.find(x => x[0] === kind);
    el.querySelector('#qncI').src = ini ? secImg(nueva()) : carpeta(col);
    el.querySelectorAll('[data-col] img').forEach(x => { const c = x.parentNode.dataset.col; x.src = ini ? secImg({ ...nueva(), color: c }) : carpeta(c); });
    el.querySelectorAll('[data-kind]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.kind === kind)));
    el.querySelector('#qncD').textContent = k[3]; el.querySelector('#qncP').hidden = kind !== 'split'; el.querySelector('#qncN').placeholder = (ini && k[4]) || 'Nombre';
  };
  pintaT();
  el.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.col) { col = d.col; const I = el.querySelector('#qncI'); pintaT(); I.style.transform = 'scale(1.08)'; setTimeout(() => { I.style.transform = ''; }, 200); el.querySelectorAll('[data-col]').forEach(x => x.classList.toggle('on', x === b)); vib(); }
    if (d.dest) { const L = locs[+d.dest]; f = L.f; parent = L.p; subj = L.s; el.querySelectorAll('[data-dest]').forEach(x => x.classList.toggle('on', x === b)); el.querySelector('#qncK').hidden = f !== 'inicio'; el.querySelector('#qncT').textContent = f === 'inicio' ? 'Nueva sección' : 'Nueva carpeta'; pintaT(); vib(); }
    if (d.kind) { kind = d.kind; pintaT(); vib(); }
    if (d.x) closeSheet();
    if (d.ok) {
      const n = el.querySelector('#qncN').value.trim() || (f === 'inicio' && KINDS_NEW.find(x => x[0] === kind)[4]) || ''; if (!n) { el.querySelector('#qncN').focus(); return; }
      if (f === 'inicio') {
        if (kind === 'split' && !G.mete()) return;   // el nombre que se quedó escrito también cuenta
        const id = newId(), o = cleanItem(id, { ...nueva(), name: n, desc: '', people: personas });
        if (kind === 'money') o.budget = 0;
        S.home.items[id] = o; S.home.order.push(id); saveHome(); scheduleRender();
        closeSheet(); vib([14, 60, 24]); toast('Sección creada', 'check'); setTimeout(() => open(id), 200); return;
      }
      const e = mkEntry({ folder: f, t: 'sub', title: n, cat: parent || '', col, subj: subj || '' });
      closeSheet(); if (!e) return; vib([14, 60, 24]); toast('Carpeta creada en ' + ((parent && S.entries.get(parent) || {}).title || subj || S.home.items[f].name), 'check');
      const c = cur(), aqui = c.v === 'sec' && c.id === f && (c.sub || '') === parent && sk(c.subj) === sk(subj);
      if (aqui) refresh(); else setTimeout(() => openSub(f, e.id), 200);
    }
  });
  setTimeout(() => { const i = el.querySelector('#qncN'); i && i.focus(); }, 380);
}
// Mover una nota o una carpeta a cualquier sitio: secciones, carpetas de dentro, asignaturas y listas.
function sitios(eid){
  const e = S.entries.get(eid), folder = isSub(e), inn = x => folder && subPath(x).some(p => p.id === eid), out = [];
  const subsOf = (f, parent, lv, ok, s) => subsIn(f, parent).filter(ok).forEach(x => { if (inn(x.id)) return; out.push({ f, p: x.id, s, n: x.title || 'Carpeta', i: carpeta(colSub(x)), lv }); subsOf(f, x.id, lv + 1, () => true, s); });
  for (const it of items()) {
    if (it.id === 'bandeja') continue;
    if (it.kind === 'notes') { out.push({ f: it.id, p: '', s: '', n: it.name, i: secImg(it), lv: 0 }); subsOf(it.id, '', 1, () => true, ''); }
    else if (it.kind === 'uni') { out.push({ f: it.id, p: '', s: '', n: it.name, i: secImg(it), lv: 0 }); subsOf(it.id, '', 1, x => !sk(x.subj), ''); for (const s of uniSubjects()) { out.push({ f: it.id, p: '', s: s.name, n: s.name, i: carpeta(s.col), lv: 1 }); subsOf(it.id, '', 2, x => sk(x.subj) === sk(s.name), s.name); } }
    else if (it.kind === 'list' && !folder) out.push({ f: it.id, p: '', s: '', n: it.name, i: secImg(it), lv: 0 });
  }
  if (e.t === 'link') return out.filter(x => { const k = S.home.items[x.f].kind; return k === 'notes' || (k === 'uni' && (x.p || x.s)); }).map(x => ({ ...x, lv: S.home.items[x.f].kind === 'uni' ? x.lv - 1 : x.lv, aqui: x.p === effSub(e) && sk(x.s) === sk(e.subj) }));   // en la Universidad, un archivo va siempre a una asignatura o a una carpeta
  return out.map(x => ({ ...x, aqui: x.f === e.folder && x.p === effSub(e) && sk(x.s) === sk(e.subj) }));
}
function moverA(eid){
  const e = S.entries.get(eid); if (!e || !canWrite()) return; const l = sitios(eid);
  const el = sheet(`<div class="qgrab"></div><div class="qshh"><span></span><b>Mover a…</b><button type="button" data-x="1">Cerrar</button></div><div class="qrows">${l.map((x, i) => `<button type="button" class="qrow qp" data-to="${i}" ${x.aqui ? 'disabled' : ''} style="padding-top:9px;padding-bottom:9px;margin-left:${x.lv * 22}px;width:calc(100% - ${x.lv * 22}px);${x.aqui ? 'opacity:.5' : ''}"><img src="${x.i}" alt="" style="width:30px;height:30px;object-fit:contain"><span class="qg qt15 qell">${esc(x.n)}</span>${x.aqui ? '<span class="qs13" style="margin:0">Está aquí</span>' : ''}</button>`).join('')}</div>`);
  el.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; if (b.dataset.x) closeSheet(); if (b.dataset.to) { const x = l[+b.dataset.to]; closeSheet(); mover(eid, x.f, x.p, x.s); } });
}
function mover(eid, to, sub = '', subj = ''){
  const e = S.entries.get(eid), it = S.home.items[to]; if (!e || !it || !canWrite()) return;
  const now = Date.now();
  if (isSub(e)) {   // la carpeta se lleva todo lo que tiene dentro
    const all = [], add = id => { for (const x of ents(e.folder)) if (x.id !== id && effSub(x) === id && !all.includes(x)) { all.push(x); if (isSub(x)) add(x.id); } }; add(eid);
    for (const x of all) { x.folder = to; x.subj = subj; saveEntry(x); }
    e.folder = to; e.cat = sub; e.subj = subj; e.updated = now; saveEntry(e);
    scheduleRender(); refresh(); vib([22]); toast('Carpeta movida', 'check'); return;
  }
  if (it.kind === 'uni' && !subj && !sub && e.folder === 'bandeja') subj = subjMatch((e.title || '') + ' ' + e.body)[0] || '';   // desde la Bandeja: si nombra una asignatura, va a ella
  e.folder = to; e.updated = now; e.cat = sub; if (e.t !== 'link') e.t = ''; e.subj = it.kind === 'uni' ? subj : '';
  if (it.kind === 'list') { const w = parseWhen(e.title || firstLine(e.body)); if (!e.title) { e.title = (w.title || firstLine(e.body)).slice(0, 300); e.body = e.body.split('\n').slice(1).join('\n'); } e.day = w.day || hoyS(); e.hs = w.hs || ''; }
  saveEntry(e); scheduleRender(); refresh(); vib([22]); toast('Movido a ' + ((sub && S.entries.get(sub) || {}).title || subj || it.name), 'check');
}
/* ---------- menús de cada cosa ---------- */
function openEnt(id){   // abrir lo que sea desde el buscador o la actividad: cada cosa, en su sitio
  const e = S.entries.get(id), it = e && S.home.items[e.folder]; if (!it) return;
  if (isSub(e)) { openSub(e.folder, id); return; }
  if (e.t === 'class') { openSubj(e.title.trim()); return; }
  if (e.t === 'prof') { vib(); sticky = S.folder = e.folder; profSheet(id); return; }
  if (e.t === 'apunte') { const s = subjMatch(e.title)[0]; if (s) openSubj(s); else open(e.folder); return; }
  if (archDe(e)) { archAbre(id); return; }
  if (e.t === 'link') { const u = safeUrl(e.url); if (u) window.open(u, '_blank', 'noopener'); return; }
  if (it.kind === 'notes' || it.kind === 'uni') { openNote(id); return; }
  if (it.kind === 'copy') { vib(); copySnip(id); return; }
  if (it.kind === 'dir') { vib(); goDir(id); return; }
  if (it.kind === 'money') { vib(); sticky = S.folder = e.folder; openMoneyForm({ id }); return; }
  if (it.kind === 'media') { vib(); sticky = S.folder = e.folder; openMediaForm(id); return; }
  if (it.kind === 'split' && !e.inc) { vib(); sticky = S.folder = e.folder; openSplitForm(id); return; }
  if (it.kind === 'list' || it.kind === 'habits') { entMenu(id); return; }
  open(e.folder);
}
function entMenu(id, btn){
  const e = S.entries.get(id), it = e && S.home.items[e.folder]; if (!it) return; vib([22]);
  if (isSub(e) && btn) { subMenuQ(e, btn); return; }
  if (e.t === 'apunte' || e.t === 'prof') { sticky = S.folder = e.folder; uniEntryActions(id); return; }
  if (archDe(e) && btn) { archMenu(id, btn); return; }
  if (e.t === 'link' && btn) { enlaceMenu(id, btn); return; }
  if ((it.kind === 'notes' || it.kind === 'uni') && btn) {
    popover(btn, [{ t: 'Abrir', i: 'right', run: () => openNote(id) }, { t: 'Mover a…', i: 'folder', run: () => moverA(id) }, { t: e.rep ? 'Quitar de arriba' : 'Fijar arriba', i: 'pin', run: () => { if (!canWrite()) return; e.rep = e.rep ? 0 : 1; saveEntry(e); scheduleRender(); refresh(); } }, { t: 'Copiar el texto', i: 'copy', run: () => copyAndTell(e.body || e.title) }, { t: 'Eliminar', i: 'trash', red: true, run: () => { sticky = S.folder = e.folder; askDeleteEntry(id); } }]);
    return;
  }
  sticky = S.folder = e.folder; if (it.kind === 'money') moneyActions(id); else entryActions(id);
}
const subActs = e => [{ t: 'Nombre y color', i: 'edit', run: () => editCarpeta(e.id) }, { t: 'Nueva carpeta dentro', i: 'folder', run: () => nuevaCarpeta(e.folder, e.id, e.subj || '') }, { t: 'Mover a…', i: 'arrow', run: () => moverA(e.id) }, { t: 'Eliminar carpeta', i: 'trash', red: true, run: () => { sticky = S.folder = e.folder; deleteSub(e.id); } }];
const subMenuQ = (e, btn) => popover(btn, [{ t: 'Abrir', i: 'right', run: () => openSub(e.folder, e.id) }, ...subActs(e)]);
// Nombre y color de una carpeta o de una asignatura
function nomColor(tit, nom, col, cb){
  if (!canWrite()) return;
  const el = sheet(`<div class="qgrab"></div><div class="qshh"><button type="button" data-x="1">Cancelar</button><b>${tit}</b><button type="button" class="qgo" data-ok="1">Guardar</button></div><div style="display:grid;place-items:center;padding:6px 0 10px"><img id="qeI" src="${carpeta(col)}" alt="" style="width:130px;height:100px;object-fit:contain"></div><input class="qfield" id="qeN" maxlength="80" autocomplete="off" value="${esc(nom)}"><div class="qlbl" style="margin-top:14px"><span>Color</span></div><div class="qcols">${FOLD_KEYS.map(c => `<button type="button" class="qp ${c === col ? 'on' : ''}" data-col="${c}"><img src="${carpeta(c)}" alt=""></button>`).join('')}</div>`);
  el.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.x) closeSheet();
    if (d.col) { col = d.col; vib(); el.querySelector('#qeI').src = carpeta(col); el.querySelectorAll('[data-col]').forEach(x => x.classList.toggle('on', x === b)); }
    if (d.ok) { const n = el.querySelector('#qeN').value.replace(/\s+/g, ' ').trim(); if (!n || !canWrite()) return; closeSheet(); cb(n, col); scheduleRender(); refresh(); toast('Guardado', 'check'); }
  });
}
const editCarpeta = id => { const e = S.entries.get(id); if (e) nomColor('Carpeta', e.title, colSub(e), (n, c) => { e.title = n; e.col = c || ''; e.updated = Date.now(); saveEntry(e); }); };
function editAsig(n){
  const u = ofKind('uni')[0], d = subjData(n), s = subjGet(n);
  nomColor('Asignatura', s.name, s.col, (nn, c) => {
    const k = sk(n), now = Date.now();
    for (const e of ents(u.id)) { let ch = false; if (e.t === 'class' && sk(e.title) === k) { if (e.title !== nn || (c && e.col !== c)) { e.title = nn; if (c) e.col = c; ch = true; } } else if (e.t !== 'class' && sk(e.subj) === k && e.subj !== nn) { e.subj = nn; ch = true; } if (ch) { e.updated = now; saveEntry(e); } }
    for (const e of d.aps) if (sk(e.title) === k && e.title !== nn) { e.title = nn; e.updated = now; saveEntry(e); }
    stack.forEach(x => { if (x.subj && sk(x.subj) === k) x.subj = nn; });
  });
}
function nuevaClase(n = ''){ const u = ofKind('uni')[0]; if (!u) return; vib(); sticky = S.folder = u.id; if (cur().v !== 'hor') Sched.cuat = cuatNow(); openClassForm(); if (n) relleno('#clTitle', n); }
function relleno(sel, v){ const i = $(sel); if (i) { i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); } }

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
window.addEventListener('pointercancel', () => { if (!sd) return; clearTimeout(sd.t); const on = sd.on; sd = null; if (on) { side.__h = ''; drawSide(); } });
window.addEventListener('pointerup', () => {
  if (!sd) return; const st = sd; sd = null; clearTimeout(st.t); if (!st.on) return;
  const stop = e => { e.stopPropagation(); e.preventDefault(); }; root.addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => root.removeEventListener('click', stop, true), 60);
  if (st.from !== st.to && canWrite()) { const ids = st.its.map(x => x.dataset.sort), [mv] = ids.splice(st.from, 1); ids.splice(st.to, 0, mv); const rest = S.home.order.filter(x => !ids.includes(x)); S.home.order = [...ids, ...rest]; saveHome(); toast('Orden guardado', 'check'); }
  const de = st.el.getBoundingClientRect(); side.__h = ''; drawSide(); if (stack[0].v === 'inicio') refresh();
  const el = side.querySelector(`[data-sort="${CSS.escape(st.el.dataset.sort)}"]`);   // se posa en su sitio, no aparece de golpe
  if (el && el.animate && !quieto()) { const r = el.getBoundingClientRect(); el.animate([{ transform: `translate(${de.left - r.left}px,${de.top - r.top}px)` }, { transform: 'none' }], { duration: 420, easing: MUELLE }); }
});
side.addEventListener('contextmenu', ev => { if (ev.target.closest('.it[data-sort]')) ev.preventDefault(); });
// carpetas del ordenador: se arrastran con el ratón hacia los lados
let hd = null, hf = 0;
const paraFila = () => { cancelAnimationFrame(hf); hf = 0; };
root.addEventListener('wheel', () => { if (hf) { paraFila(); $$q('.qhrow.drag').forEach(x => x.classList.remove('drag')); } }, { passive: true });
root.addEventListener('pointerdown', ev => { const r = ev.target.closest('.qhrow'); if (hf) { paraFila(); $$q('.qhrow.drag').forEach(x => x.classList.remove('drag')); } if (!r || ev.pointerType !== 'mouse') return; hd = { r, x: ev.clientX, s: r.scrollLeft, moved: false, px: ev.clientX, pt: ev.timeStamp, v: 0 }; });
window.addEventListener('pointermove', ev => {
  if (!hd) return; const dx = ev.clientX - hd.x; if (Math.abs(dx) > 4 && !hd.moved) { hd.moved = true; hd.r.classList.add('drag'); }
  const dt = ev.timeStamp - hd.pt; if (dt > 0) { hd.v = hd.v * .4 + (ev.clientX - hd.px) / dt * .6; hd.px = ev.clientX; hd.pt = ev.timeStamp; }
  if (hd.moved) hd.r.scrollLeft = hd.s - dx;
});
window.addEventListener('pointerup', ev => {
  if (!hd) return; const h = hd, r = h.r; hd = null; if (!h.moved) return;
  const stop = e => { e.stopPropagation(); e.preventDefault(); }; root.addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => root.removeEventListener('click', stop, true), 60);
  // sigue con el impulso de la mano y frena justo al borde de una carpeta
  const v = ev.timeStamp - h.pt > 80 ? 0 : h.v, max = r.scrollWidth - r.clientWidth, de = r.scrollLeft, o = r.firstElementChild ? r.firstElementChild.offsetLeft : 0, quiere = Math.max(0, Math.min(max, de - v * 320));
  const a = [...r.children].map(x => Math.min(max, x.offsetLeft - o)).reduce((m, x) => Math.abs(x - quiere) < Math.abs(m - quiere) ? x : m, max), t0 = performance.now();
  if (quieto()) { r.scrollLeft = a; r.classList.remove('drag'); return; }
  const paso = t => { const p = Math.max(0, t - t0) / 1000; r.scrollLeft = a + (de - a) * Math.exp(-p * 6.5); if (p < .9 && r.isConnected) hf = requestAnimationFrame(paso); else { r.scrollLeft = a; hf = 0; r.classList.remove('drag'); } };
  hf = requestAnimationFrame(paso);
});

/* ---------- el «Atrás» del navegador y del ratón (ordenador): vuelve dentro de la app en vez de salirse ---------- */
// Se deja una entrada de más en el historial mientras haya algo de lo que volver. En el iPhone no, que ya tiene su gesto.
let guarda = !!(history.state && history.state.qatras);
const puedeVolver = () => stack.length > 1 || stack[0].v !== 'inicio' || oldOn || F.on || !!scrim || !!lectorOn || !!document.querySelector('.sheet.show,.dialog');
root.addEventListener('click', () => setTimeout(() => { if (!guarda && isDesk() && puedeVolver()) { guarda = true; try { history.pushState({ qatras: 1 }, ''); } catch (e) {} } }, 30));
window.addEventListener('popstate', ev => {
  if (ev.state && ev.state.qatras) { guarda = true; return; }
  guarda = false; if (!isDesk()) return;
  if (!puedeVolver()) { history.back(); return; }
  if (lectorOn || scrim || F.on || document.querySelector('.sheet.show,.dialog') || (oldOn && oldBox.classList.contains('nota'))) document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
  else if (stack.length > 1) back(); else tab('inicio');
  guarda = true; history.pushState({ qatras: 1 }, '');
});

document.addEventListener('keydown', ev => { if (ev.key !== 'Escape' || !scrim || document.querySelector('.sheet.show,.dialog')) return; if (crearOn) crearClose(); else closeSheet(); });

/* ---------- deslizar desde el borde para volver (móvil) ---------- */
// El gesto del motor mueve sus propias pantallas, que aquí no se ven: en las nuevas no debe enterarse.
let sw = null;
root.addEventListener('touchstart', ev => {
  sw = null; const t = ev.touches[0]; if (oldOn || t.clientX > 28) return;
  ev.stopPropagation();
  if (ev.touches.length > 1 || isDesk() || stack.length < 2 || scrim || od || (ar && ar.on) || !view.contains(ev.target)) return;
  sw = { x0: t.clientX, y0: t.clientY, x: t.clientX, px: t.clientX, pt: ev.timeStamp, v: 0, w: view.clientWidth || 390 };
}, { passive: true });
root.addEventListener('touchmove', ev => {
  if (!sw) return; const t = ev.touches[0], dx = t.clientX - sw.x0, dy = t.clientY - sw.y0;
  if (!sw.on) {
    if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { sw = null; return; }
    if (dx < 10 || dx < Math.abs(dy)) return;
    sw.on = true; sw.el = view.lastElementChild;
    const c = stack.pop(); sw.un = pantalla(cur()); stack.push(c); view.insertBefore(sw.un, sw.el); sw.un.scrollTop = stack[stack.length - 2].st || 0;
    sw.el.style.transition = sw.un.style.transition = 'none';
  }
  if (ev.cancelable) ev.preventDefault();
  const dt = ev.timeStamp - sw.pt; if (dt > 0) { sw.v = (t.clientX - sw.px) / dt; sw.px = t.clientX; sw.pt = ev.timeStamp; } sw.x = t.clientX;
  const d = Math.max(0, dx), p = Math.min(1, d / sw.w);
  sw.el.style.transform = `translate3d(${d}px,0,0)`; sw.un.style.transform = `translateX(${-22 * (1 - p)}%)`; sw.un.style.opacity = .4 + .6 * p;
  sw.un.style.clipPath = `inset(0 ${Math.max(0, sw.w * (1 - .22 * (1 - p)) - d)}px 0 0)`;   // las pantallas son translúcidas: la de abajo solo se ve donde ya no está la de arriba
}, { passive: false });
const swFin = cancel => {
  if (!sw) return; const s = sw; sw = null; if (!s.on) return;
  const d = s.x - s.x0, si = !cancel && d > 24 && (d / s.w > .34 || s.v > .45);
  void s.el.offsetWidth; [s.el, s.un].forEach(x => { x.style.transition = x.style.transform = x.style.opacity = ''; });
  s.un.style.transition = 'transform .5s var(--qe),opacity .45s var(--qe),clip-path .5s var(--qe)'; s.un.style.clipPath = si ? 'inset(0)' : 'inset(0 100% 0 0)'; if (si) setTimeout(() => { s.un.style.transition = s.un.style.clipPath = ''; }, 520);
  const fuera = si ? s.el : s.un; fuera.classList.add(si ? 'in' : 'under'); setTimeout(() => fuera.remove(), 500);
  if (!si) return;
  vib(); sticky = null; stack.pop(); view.append(s.un); S.folder = folderOf(cur()); nav.classList.remove('hide'); drawNav(); drawSide();
};
root.addEventListener('touchend', () => swFin(false)); root.addEventListener('touchcancel', () => swFin(true));

/* ---------- ordenar: mantener pulsado y arrastrar (widgets, secciones, carpetas y listas) ---------- */
// Todo lo que lleva data-ord se puede coger. Se mueve entre sus hermanos del mismo tipo (data-ot) y grupo (data-ordg).
let ar = null;
const suelto = el => el.matches('.qsqs-grid > .qsq');   // los cuadrados de la rejilla se ordenan entre sí
function cogible(t){
  if (t.closest('.qmore,.qctl,input,textarea,[data-asa]')) return null;
  const sq = t.closest('.qsqs-grid > .qsq'); if (sq) return sq;
  return t.closest('[data-ord]');
}
const hermanos = el => [...el.parentNode.children].filter(x => suelto(el) ? suelto(x) : x.dataset.ot === el.dataset.ot && x.dataset.ordg === el.dataset.ordg);
const orden = el => hermanos(el).map(x => x.dataset.ord || x.dataset.sq);
function coge(){
  const a = ar; if (!a || !a.el.isConnected) { ar = null; return; }
  const el = a.el, r = el.getBoundingClientRect();
  a.on = true; a.gx = a.x - r.left; a.gy = a.y - r.top; a.antes = orden(el).join(); a.sc = el.closest('.qscr');
  hd = null; el.classList.add('qdrag'); document.documentElement.classList.add('qarrastra'); vib([22]); sigue();
  const borde = () => {
    if (ar !== a) return;
    const b = a.sc.getBoundingClientRect(), v = a.y < b.top + 70 ? -9 : a.y > Math.min(b.bottom, window.innerHeight) - (isDesk() ? 56 : 100) ? 9 : 0, fila = el.parentNode.classList.contains('qhrow') ? el.parentNode : null;
    if (v) { const p = a.sc.scrollTop; a.sc.scrollTop += v; if (a.sc.scrollTop !== p) sigue(); }
    if (fila) { const f = fila.getBoundingClientRect(), h = a.x < f.left + 60 ? -9 : a.x > f.right - 60 ? 9 : 0; if (h) { fila.scrollLeft += h; sigue(); } }
    requestAnimationFrame(borde);
  };
  requestAnimationFrame(borde);
}
function sigue(){
  const a = ar, el = a.el;
  el.style.transform = '';
  const sobre = hermanos(el).find(x => { if (x === el) return false; const r = x.getBoundingClientRect(); return a.x > r.left && a.x < r.right && a.y > r.top && a.y < r.bottom; });
  if (sobre && sobre !== a.ult) {
    const h = hermanos(el), antes = h.map(x => x.getBoundingClientRect());
    if (h.indexOf(el) < h.indexOf(sobre)) sobre.after(el); else sobre.before(el);
    h.forEach((x, i) => { if (x === el || !x.animate) return; const r = x.getBoundingClientRect(), dx = antes[i].left - r.left, dy = antes[i].top - r.top; if (dx || dy) x.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.22,1,.36,1)' }); });
    vib([6]);
  }
  a.ult = sobre || null;
  const r = el.getBoundingClientRect();
  el.style.transform = `translate(${a.x - a.gx - r.left}px,${a.y - a.gy - r.top}px) scale(1.03)`;
}
function guardaOrden(el, tipo, ids){
  if (!canWrite()) { toast('Ahora no se puede guardar', 'cloud-off'); return; }
  if (tipo === 'w') { const on = wzConf().on, v = new Set(ids); let i = 0; wzSet(on.map(k => v.has(k) ? ids[i++] : k)); }
  else if (tipo === 'sq') {
    const g = cur().v === 'grp' ? S.home.items[cur().id] : null;
    if (g) g.children = [...ids, ...g.children.filter(x => !ids.includes(x))]; else S.home.order = [...ids, ...S.home.order.filter(x => !ids.includes(x))];
    saveHome(); side.__h = '';
  } else onSnipDrop(ids, el.dataset.ord);
  scheduleRender(); toast('Orden guardado', 'check');
}
const tragaClic = () => { const stop = e => { e.stopPropagation(); e.preventDefault(); }; root.addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => root.removeEventListener('click', stop, true), 80); };
root.addEventListener('pointerdown', ev => {
  if (ar || ev.button || !ev.isPrimary || oldOn) return;
  const el = cogible(ev.target); if (!el || !view.contains(el)) return;
  ar = { el, pid: ev.pointerId, x: ev.clientX, y: ev.clientY, x0: ev.clientX, y0: ev.clientY, on: false, raton: ev.pointerType === 'mouse' };
  ar.t = setTimeout(coge, 360);
});
window.addEventListener('pointermove', ev => {
  if (!ar || ev.pointerId !== ar.pid) return; ar.x = ev.clientX; ar.y = ev.clientY;
  if (ar.on) { ev.preventDefault(); sigue(); return; }
  if (Math.hypot(ar.x - ar.x0, ar.y - ar.y0) > 8) {
    clearTimeout(ar.t);
    if (ar.raton && wzEdit && ar.el.dataset.ot === 'w') coge(); else ar = null;   // ordenando el Inicio, con ratón se arrastra sin esperar
  }
});
// mientras se arrastra con el dedo, la pantalla no se desplaza
document.addEventListener('touchmove', ev => { if (ar && ar.on && ev.cancelable) ev.preventDefault(); }, { passive: false });
function deja(ev){
  if (!ar || ev.pointerId !== ar.pid) return; const a = ar; ar = null; clearTimeout(a.t); if (!a.on) return;
  const el = a.el, tipo = suelto(el) ? 'sq' : el.dataset.ot, ok = ev.type === 'pointerup' && el.isConnected, ids = ok ? orden(el) : [], cambia = ok && ids.join() !== a.antes;
  const de = el.style.transform; el.style.transform = ''; el.classList.remove('qdrag'); document.documentElement.classList.remove('qarrastra');
  if (el.animate && ok) el.animate([{ transform: de }, { transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.22,1,.36,1)' });
  tragaClic();
  if (cambia) guardaOrden(el, tipo, ids);
  else if (ok && Math.hypot(a.x - a.x0, a.y - a.y0) < 8) { const sq = el.matches('[data-sq]') ? el : el.classList.contains('w') && el.querySelector(':scope > .qsq[data-sq]'); if (sq) sqMenu(sq); }
  setTimeout(() => { if (ar) return; a.sc.__h = ''; draw('stay'); }, cambia || !ok ? 240 : 0);
}
window.addEventListener('pointerup', deja); window.addEventListener('pointercancel', deja);
root.addEventListener('contextmenu', ev => { if (ev.target.closest('[data-sq],[data-ord]')) ev.preventDefault(); });
root.addEventListener('dragstart', ev => ev.preventDefault());
function sqMenu(el){
  const id = el.dataset.sq, it = S.home.items[id]; if (!it || !canWrite()) return; vib([22]);
  el.classList.add('qlift'); setTimeout(() => el.classList.remove('qlift'), 500);
  const inG = groupOf(id), groups = topItems().filter(x => x.kind === 'group' && x.id !== id), cf = wzConf();
  const list = [];
  if (it.kind === 'group') list.push({ t: 'Editar el grupo', i: 'edit', run: () => grupoForm({ id }) });
  else {
    list.push({ t: 'Crear un grupo con esta', i: 'grid', run: () => grupoForm({ pre: [id] }) });
    if (groups.length) list.push({ t: 'Añadir a un grupo…', i: 'arrow', run: () => grpPick(id, groups) });
    if (inG) list.push({ t: 'Sacar del grupo', i: 'ext', run: () => grpOut(id) });
    if (!cf.on.includes('sec:' + id)) list.push({ t: 'Poner como widget suelto', i: 'plus', run: () => { wzSet([...cf.on, 'sec:' + id]); toast('Añadido al Inicio', 'check'); refresh(); } });
  }
  if (it.kind !== 'group') list.push({ t: 'Cambiar el color', i: 'edit', run: () => colorPick(id) });
  if (it.kind !== 'group' && it.kind !== 'cal') list.push({ t: 'Nombre e icono', i: 'edit', run: () => openItemForm({ id }) });
  if (id !== 'bandeja' && it.kind !== 'group') list.push({ t: it.kind === 'cal' ? 'Quitar' : 'Eliminar', i: 'trash', red: true, run: () => askDeleteItem(id) });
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
// El formulario es del motor y dice «carpeta»; aquí esto se llama grupo
function grupoForm(o){
  openGroupForm(o); const n = document.querySelector('#gfName'), f = n && n.closest('.sheet'); if (!f) return;
  f.querySelector('.ft').textContent = o && o.id ? 'Editar grupo' : 'Nuevo grupo';
  const d = f.querySelector('#gfDel'), p = f.querySelector('.foot'); if (d) d.textContent = 'Deshacer grupo';
  if (p) p.textContent = 'En el Inicio se ven las 4 primeras en pequeño; dentro puede haber más.';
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
/* FORMULARIOS */
/*ARCHIVOS*/
// Cápsula del calendario: la luz sigue al dedo. Lo que empieza aquí no llega a los demás gestos.
let kp = null;
root.addEventListener('pointerdown', ev => { const p = ev.target.closest('.qkp'); if (!p || ev.button || wzEdit) return; ev.stopPropagation(); kp = { p, id: ev.pointerId, x: ev.clientX, on: false }; }, true);
window.addEventListener('pointermove', ev => {
  if (!kp || ev.pointerId !== kp.id) return;
  if (!kp.on && Math.abs(ev.clientX - kp.x) < 6) return; kp.on = true;
  const r = kp.p.getBoundingClientRect(), bs = kp.p.querySelectorAll('[data-wday]'), b = bs[Math.max(0, Math.min(6, Math.floor((ev.clientX - r.left) / r.width * 7)))];
  if (b && calPasa(kp.p.closest('.qk'), b.dataset.wday)) vib();
});
['pointerup', 'pointercancel'].forEach(t => window.addEventListener(t, ev => { if (kp && ev.pointerId === kp.id) kp = null; }));
/* ---------- toques ---------- */
root.addEventListener('click', ev => {
  const b = ev.target.closest('[data-more],[data-mail],[data-ex],[data-subj],button,[data-wday],rect[data-ym]'); if (!b || !root.contains(b) || (sh && sh.contains(b)) || oldBox.contains(b)) return;
  const d = b.dataset;
  if (d.more) { entMenu(d.more, b); return; }
  if (d.mail) { vib(); copyAndTell(d.mail, 'Correo copiado'); return; }
  if (d.subj) { openSubj(d.subj); return; }
  if (d.ent) { openEnt(d.ent); return; }
  if (d.prof) { vib(); sticky = S.folder = ofKind('uni')[0].id; profSheet(d.prof); return; }
  if (d.cls) { vib(); sticky = S.folder = ofKind('uni')[0].id; classSheet(d.cls); return; }
  if (d.dir) { vib(); goDir(d.dir); return; }
  if (d.cuat) { vib(); cur().cuat = d.cuat; refresh(); return; }
  if (d.ap) { const [id, k] = d.ap.split(':'); vib(); sticky = S.folder = ofKind('uni')[0].id; moveApunte(id, k); refresh(); return; }
  if (d.apnew) { vib(); const e = mkEntry({ folder: ofKind('uni')[0].id, t: 'apunte', title: d.s, cat: d.apnew }); if (e) { refresh(); toast('Apuntado', 'check'); } return; }
  if (d.tab) { vib(); tab(d.tab); return; }
  if (d.grp) { open(d.grp); return; }
  if (d.open) { open(d.open); return; }
  if (d.sub) { const [f, s] = d.sub.split(':'); openSub(f, s); return; }
  if (d.note) { openNote(d.note); return; }
  if (d.graf) { vib(); S.chart = d.graf; refresh(); return; }
  if (d.mst) { vib(); S.mediaTab = +d.mst; refresh(); return; }
  if (d.madv) { vib([14, 60, 24]); S.folder = cur().id; advanceMedia(d.madv); return; }
  if (d.media) { vib(); S.folder = cur().id; openMediaForm(d.media); return; }
  if (d.split) { vib(); S.folder = cur().id; if ((S.entries.get(d.split) || {}).inc) entryActions(d.split); else openSplitForm(d.split); return; }
  if (d.pay) { vib(); settlePay(cur().id, +d.pay); return; }
  if (d.add) { vib(); oldAdd(d.add); return; }
  if (d.wday) { const w = b.closest('.qk'); if (w) { if (calPasa(w, d.wday)) vib(); return; } wzDay = d.wday; vib(); refresh(); return; }
  if (d.calf) { lsS(K_CAL, d.calf); wzDay = ''; vib(); refresh(); return; }
  if (d.todo) { b.classList.toggle('qdn'); const was = !!(S.entries.get(d.todo) || {}).done; vib(was ? [10] : [14, 60, 24]); if (!was) aroHecho(b.querySelector('.qchk')); toggleTodo(d.todo); setTimeout(() => { refresh(); if (!was && !pend().filter(e => remDay(e) <= hoyS()).length) toast('¡Todo hecho por hoy!', 'check'); }, 720); return; }
  if (d.hab) { const [id, k] = d.hab.split(':'); const on = !habitSet(S.entries.get(id) || {}).has(k); b.classList.toggle('on', on); b.classList.toggle('qdn', on); vib(on ? [14, 60, 24] : [10]); const q = b.querySelector('.qchk'); if (on) aroHecho(q); toggleHabitDay(id, k); setTimeout(refresh, q ? 720 : 450); return; }
  if (d.copy) { vib(); copiado(b); copySnip(d.copy); return; }
  if (d.move) { const [e, to] = d.move.split(':'); mover(e, to); return; }
  if (d.ex) { vib(); const u = ofKind('uni')[0]; if (u) { sticky = S.folder = u.id; examSheet(u, +d.ex); } return; }
  if (d.mov) { vib(); S.folder = cur().id; openMoneyForm({ id: d.mov }); return; }
  if (d.ym) { cur().ym = d.ym; vib(); refresh(); return; }
  if (d.wmv) { const [i, dir] = d.wmv.split(':').map(Number), on = wzConf().on, j = i + dir; if (j < 0 || j >= on.length) return; [on[i], on[j]] = [on[j], on[i]]; wzSet(on); vib(); refresh(); return; }
  if (d.whide) { wzSet(wzConf().on.filter(k => k !== d.whide)); vib([22]); refresh(); return; }
  if (d.wshow) { wzSet([...wzConf().on, d.wshow]); vib(); refresh(); return; }
  if (d.luz) { lsS(K_LESC, d.luz); lsS(K_LAMP, true); vib(); lampara(); refresh(); return; }   // elegir una luz la enciende
  if (d.tema) { vib(); Theme.set(d.tema); return; }
  if (d.tela) { const L = look(); L[dark() ? 'telaO' : 'telaC'] = d.tela; lsS(K_LOOK, L); vib(); applyLook(); refresh(); return; }
  if (d.dev) { lsS(K_DEV, d.dev); vib(); stack = [{ v: 'ajustes' }]; draw('fade'); return; }
  if (d.hs) { const r = b.closest('.qhn').nextElementSibling; r.scrollBy({ left: +d.hs * r.clientWidth * .75, behavior: 'smooth' }); return; }
  const a = d.act; if (!a) return;
  if (a === 'back') { vib(); back(); }
  else if (a === 'crear') { vib(); if (crearOn) crearClose(); else crear(); }
  else if (a === 'apuntar') { vib(); capture(); }
  else if (a === 'rec') { vib(); apuntaRec(); }
  else if (a === 'wzedit') { wzEdit = !wzEdit; vib([22]); refresh(); }
  else if (a === 'wzgo') { wzEdit = true; tab('inicio'); }
  else if (a === 'lampara') lampCambia();
  else if (a === 'faro') abreFaro();
  else if (a === 'vib') { lsS(K_VIB, !vibOn()); vib(); refresh(); }
  else if (a === 'oldsettings') { vib(); openSettings(); }
  else if (a === 'newnote') { newNoteIn(d.f, d.c || '', d.s || ''); }
  else if (a === 'meter') meter(b, d.f, d.c || '', d.s || '', !!d.nota);
  else if (a === 'newfolder') { vib(); nuevaCarpeta(d.f, d.p || '', d.s || ''); }
  else if (a === 'hor') openHor();
  else if (a === 'hoy') { vib(); tab('hoy'); }
  else if (a === 'uclass') nuevaClase(d.s || '');
  else if (a === 'uapunte') { vib(); sticky = S.folder = ofKind('uni')[0].id; openApunteForm(); }
  else if (a === 'uprof') { vib(); sticky = S.folder = ofKind('uni')[0].id; openProfForm(); if (d.s) relleno('#pfSubj', d.s); }
  else if (a === 'moveother') { vib(); moverA(d.e); }
  else if (a === 'ingreso') { vib(); S.folder = d.f; openMoneyForm({ inc: true, focus: true }); }
  else if (a === 'budget') { vib(); openBudgetForm(cur().id); }
  else if (a === 'fijo') { vib(); S.folder = cur().id; openMoneyForm({ rep: true, focus: true }); }
  else if (a === 'people') { vib(); splitPeople(cur().id); }
  else if (a === 'ordsec') { vib(); go({ v: 'ord' }); }
  else if (a === 'grpedit') { vib(); grupoForm({ id: d.g }); }
  else if (a === 'secmenu') {
    vib([22]); const c = cur(), it = S.home.items[c.id]; if (!it) return;
    if (c.sub && S.entries.get(c.sub)) { popover(b, subActs(S.entries.get(c.sub))); return; }
    if (c.subj) { popover(b, [{ t: 'Nombre y color', i: 'edit', run: () => editAsig(c.subj) }, { t: 'Añadir clase', i: 'cal', run: () => nuevaClase(c.subj) }, { t: 'Nueva carpeta', i: 'folder', run: () => nuevaCarpeta(it.id, '', c.subj) }, { t: 'Ver horario', i: 'clock', run: openHor }]); return; }
    popover(b, [
      ...(it.kind === 'uni' ? [{ t: 'Ver horario', i: 'clock', run: openHor }, { t: 'Calendario de exámenes', i: 'cal', run: () => chooseUniCal(it) }, { t: 'Actualizar exámenes', i: 're', run: () => { if (Cal.usable()) { Cal.refresh(true); toast('Actualizando…', 'refresh-cw'); } else toast('Disponible en la versión conectada a Google', 'info'); } }] : []),
      ...(it.kind === 'notes' && it.id !== 'bandeja' ? [{ t: 'Nueva carpeta', i: 'folder', run: () => nuevaCarpeta(it.id, '') }] : []),
      { t: 'Nombre e icono', i: 'edit', run: () => openItemForm({ id: it.id }) },
      { t: 'Cambiar el color', i: 'grid', run: () => colorPick(it.id) },
      ...(['list', 'habits', 'copy', 'dir'].includes(it.kind) && ents(it.id).length > 1 ? [{ t: 'Reordenar', i: 'down', run: () => go({ v: 'ord', id: it.id }) }] : []),
      ...(it.kind === 'money' ? [{ t: 'Presupuesto', i: 'clock', run: () => openBudgetForm(it.id) }, { t: 'Copiar resumen del mes', i: 'copy', run: () => copyAndTell(moneySummary(it, c.ym || curYM()), 'Resumen copiado') }] : []),
      ...(it.kind === 'split' ? [{ t: 'Personas', i: 'user', run: () => splitPeople(it.id) }, canShare ? { t: 'Compartir las cuentas', i: 'ext', run: () => shareText('', splitSummary(it)) } : { t: 'Copiar las cuentas', i: 'copy', run: () => copyAndTell(splitSummary(it), 'Cuentas copiadas') }] : []),
      ...(it.id !== 'bandeja' ? [{ t: 'Eliminar la sección', i: 'trash', red: true, run: () => askDeleteItem(it.id) }] : []),
    ]);
  }
});
root.addEventListener('input', ev => {
  const t = ev.target;
  if (t.dataset.qglobal) { query = t.value; const r = $q('.qscr:last-child #qres'); if (r) r.innerHTML = resultados(query.trim().toLowerCase()); }
  if (t.dataset.qsec) { const v = t.value.toLowerCase(); $$q('.qscr:last-child [data-note], .qscr:last-child .qcard .qrow, .qscr:last-child .qfold>button[data-sub]').forEach(x => { x.style.display = x.textContent.toLowerCase().includes(v) ? '' : 'none'; }); }
  if (t.dataset.qdeep) { const [f, s] = t.dataset.qdeep.split(':'), v = norm(t.value.trim()), sc = t.closest('.qscr'), a = sc.querySelector('.qsr'), z = sc.querySelector('.qsb'); a.hidden = !v; z.hidden = !!v; a.innerHTML = v ? buscarEn(f, s, v) : ''; }
  if (t.dataset.blur) { const L = look(); L[campoBlur(L)] = +t.value; lsS(K_LOOK, L); applyLook(); const v = $q('#qblurv'); if (v) v.textContent = t.value + ' px'; }
});
root.addEventListener('submit', ev => {
  const f = ev.target; if (!f.dataset.addrem) return; ev.preventDefault();
  const v = (f.t.value || '').trim(); if (!v) return;
  const w = parseWhen(v), e = mkEntry({ folder: f.dataset.addrem, title: (w.title || v).slice(0, 300), body: '', day: w.day || hoyS(), hs: w.hs || '' });
  if (e) { vib([22]); toast(w.found ? 'Para ' + whenText(e.day, e.hs) : 'Añadido', 'check'); f.t.value = ''; }
});

/* ================= EDITOR DE NOTAS ================= */
// Escribe y guarda el motor (`Editor`); aquí van la cabecera, el menú y cómo se abre y se cierra.
const nTop = $('#sNote .navacts'), nMic = $('#nMic'), nMas = document.createElement('button'), nRuta = document.createElement('div');
nMas.type = 'button'; nMas.id = 'nMas'; nMas.className = 'iconbtn'; nMas.setAttribute('aria-label', 'Más opciones'); nMas.innerHTML = ic('more');
nTop.append(nMas); nRuta.id = 'nRuta'; $('#nTitle').before(nRuta);
$('#nBody').placeholder = 'Escribe aquí…';
// Antes de pasar a otra nota: guarda la que hay (con su asignatura y carpeta) y para el dictado
function soltarNota(){ Voice.stop(); if (Editor.id) Editor.commit(); }
// Dónde está la nota abierta; si aún no tiene nada escrito, dónde nacerá
function sitioNota(){
  const e = S.entries.get(Editor.id), f = e ? e.folder : Editor.folder, it = S.home.items[f]; if (!it) return null;
  return { e, it, sub: e ? effSub(e) : (newCtx || {}).cat || Editor.sub || '', subj: (e ? e.subj : (newCtx || {}).subj) || '' };
}
function pintaNota(){
  if (!(oldOn && oldNote && Editor.id)) return;   // al cerrar no se toca: aún se está viendo encogerse
  const c = sitioNota(); if (!c) return;
  if (!['notes', 'uni'].includes(c.it.kind)) { closeNote(true); return; }   // la acaba de mover a recordatorios u otra cosa
  const subE = c.sub ? S.entries.get(c.sub) : null, sj = c.subj ? subjGet(c.subj) : null;
  const img = subE ? carpeta(colSub(subE)) : sj ? carpeta(sj.col) : secImg(c.it);
  const put = (el, h) => { if (el.__h !== h) { el.__h = h; el.innerHTML = h; } };
  put(nRuta, `<img src="${img}" alt=""><span class="qell">${esc([...new Set([c.it.name, c.subj, ...(subE ? subPath(c.sub).map(x => x.title || 'Carpeta') : [])].filter(Boolean))].join(' › '))}</span>`);
}
nMas.addEventListener('pointerdown', ev => ev.preventDefault());   // que no se cierre el teclado
nMas.addEventListener('click', () => {
  vib(); Editor.commit(); const id = Editor.id, e = S.entries.get(id), ro = Editor.ro;
  popover(nMas, [
    ...(ro ? [] : [{ t: 'Enlazar otra nota', i: 'enlace', run: () => $('#nLink').click() }]),
    ...(e && !ro ? [{ t: e.rep ? 'Quitar de arriba' : 'Fijar arriba', i: 'pin', run: () => { if (!canWrite()) return; e.rep = e.rep ? 0 : 1; saveEntry(e); scheduleRender(); toast(e.rep ? 'Fijada arriba' : 'Ya no está fijada', 'check'); } }, { t: 'Mover a…', i: 'folder', run: () => moverA(id) }] : []),
    { t: 'Copiar el texto', i: 'copy', run: () => $('#nCopy').click() },
    ...(canShare ? [{ t: 'Compartir', i: 'ext', run: () => $('#nShare').click() }] : []),
    ...(ro ? [] : [{ t: 'Eliminar', i: 'trash', red: true, run: () => $('#nDel').click() }]),
  ]);
});

/* ================= DICTADO ================= */
// Un panel abajo: onda con la voz, un círculo con la luz ámbar (pausa y seguir), «Deshacer» y «Listo».
// El iPhone, con la app en la pantalla de inicio, a veces enciende el micrófono y no devuelve nunca texto ni error
// (fallo de Apple, WebKit 321436). Aquí solo cuenta que llegue texto: si no llega, se pasa al micrófono del teclado,
// que siempre funciona, y tras dos fallos se va directo a él durante una semana.
// En el ordenador el dictado sigue aunque el navegador corte en los silencios; en el iPhone cada frase acaba en
// pausa, porque volver a encenderlo sin un toque es justo lo que lo deja colgado.
const K_DICT = 'miespacio.v3.dictado', esIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const conOnda = !esIOS && !/Android/.test(navigator.userAgent);   // en el móvil, abrir el micrófono dos veces rompe el dictado
const ESTADOS = { prep: 'Un momento…', on: 'Habla cuando quieras', oye: 'Te escucho', pausa: 'Toca la burbuja para seguir', teclado: '', error: '' };
let dic = null;   // el dictado abierto

function panelDictado(btn){
  const p = document.createElement('div'), hoja = btn.closest('.sheet'), fila = btn.closest('.cap-row');
  const tono = dark() ? 'oscuro' : 'claro';
  p.className = 'qdict'; p.style.setProperty('--cap', `url("${im('cristal/capsula-' + tono)}")`); btn.style.setProperty('--burbuja', `url("${im('cristal/burbuja-' + tono)}")`); p.setAttribute('role', 'group'); p.setAttribute('aria-label', 'Dictado');
  p.innerHTML = `<div class="qdonda" aria-hidden="true">${'<i></i>'.repeat(57)}</div>
    <p class="qdaviso"></p>
    <div class="qdfila">
      <button type="button" class="qdb" data-d="deshacer" disabled>Deshacer</button>
      <button type="button" class="qdluz" data-d="orbe"><span class="qdhalo"><i></i><i></i></span><img src="${im('cristal/burbuja-' + tono)}" alt=""><span class="qdico"></span></button>
      <button type="button" class="qdb listo" data-d="listo">Listo</button>
    </div>
    <p class="qdpie"><span class="qdest" role="status"></span><span class="qdt"></span></p>`;
  if (hoja && fila) { p.classList.add('enhoja'); fila.after(p); }
  else { document.body.append(p); document.documentElement.classList.add('qdictando'); }
  p.addEventListener('pointerdown', ev => ev.preventDefault());
  p.addEventListener('click', ev => {
    ev.stopPropagation(); const b = ev.target.closest('[data-d]'); if (!b || !dic) return; vib();
    const a = b.dataset.d;
    if (a === 'listo') Voice.stop();
    else if (a === 'deshacer') deshacer();
    else if (dic.est === 'teclado') { try { dic.ta.blur(); dic.ta.focus(); } catch (e) {} }
    else if (dic.est === 'pausa' || dic.est === 'error') { dic.vacio = Date.now(); escucha(); }
    else pausa();
  });
  return p;
}
function estado(est, aviso){
  const d = dic; if (!d) return; const p = d.p; d.est = est; p.dataset.est = est;
  p.querySelector('.qdest').textContent = ESTADOS[est]; p.querySelector('.qdaviso').textContent = aviso || '';
  const orbe = p.querySelector('.qdluz'), parado = est === 'pausa' || est === 'error', icono = est === 'teclado' || parado ? 'mic' : 'pausa';
  p.querySelector('.qdico').innerHTML = icono === 'mic' ? ic('mic') : '<i class="qdpausa"></i>';
  orbe.setAttribute('aria-label', est === 'teclado' ? 'Abrir el teclado' : parado ? 'Seguir dictando' : 'Pausar');
  d.btn.classList.toggle('on', !parado && est !== 'teclado'); d.btn.setAttribute('aria-pressed', String(!parado && est !== 'teclado'));
  d.btn.setAttribute('aria-label', 'Cerrar el dictado');
  if (parado || est === 'teclado') apagaOnda(); else enciendeOnda();
  coloca();
}
// con el teclado abierto, el panel se queda encima de él
function coloca(){
  const d = dic, v = window.visualViewport; if (!d || !v || d.p.classList.contains('enhoja')) return;
  d.p.style.setProperty('--kb', Math.max(0, innerHeight - v.height - v.offsetTop) + 'px');
  if (isDesk() && d.ta.id === 'nBody') { const r = $('#sNote').getBoundingClientRect(); d.p.style.left = r.left + 'px'; d.p.style.right = (innerWidth - r.right) + 'px'; d.p.style.bottom = '32px'; }   // centrado bajo la nota
}
/* la onda: en el ordenador mide la voz de verdad; en el móvil se mueve al ritmo de lo que va entendiendo */
function enciendeOnda(){
  const d = dic; if (!d || d.reloj) return;
  d.reloj = setInterval(tic, 70);
  if (conOnda && navigator.mediaDevices && window.AudioContext) {
    const mio = d.pide = {};
    navigator.mediaDevices.getUserMedia({ audio: true }).then(st => {
      if (dic !== d || d.pide !== mio) { st.getTracks().forEach(t => t.stop()); return; }
      const cx = new AudioContext(), an = cx.createAnalyser(); an.fftSize = 512; cx.createMediaStreamSource(st).connect(an);
      d.audio = { st, cx, an, buf: new Uint8Array(an.fftSize) };
    }).catch(() => {});
  }
}
function apagaOnda(){
  const d = dic; if (!d) return;
  clearInterval(d.reloj); d.reloj = 0; d.pide = null;
  if (d.audio) { d.audio.st.getTracks().forEach(t => t.stop()); d.audio.cx.close(); d.audio = null; }
  d.niv.fill(0); d.golpe = 0; dibuja(0);
}
function dibuja(v){
  const d = dic, n = d.barras.length, m = (n - 1) / 2;
  d.niv.unshift(v); d.niv.length = m + 1;
  // sale del centro hacia los lados
  for (let i = 0; i < n; i++) { const k = Math.abs(i - m), x = (d.niv[k] || 0) * (1 - k / (m + 6)); d.barras[i].style.transform = `scaleY(${(.1 + .9 * x).toFixed(3)})`; }
  d.p.style.setProperty('--v', v.toFixed(3));
}
function tic(){
  const d = dic; if (!d) return;
  if (!d.ta.isConnected || (d.nota && Editor.id !== d.nota)) { Voice.stop(); return; }
  let v;
  if (d.audio) { const a = d.audio; a.an.getByteTimeDomainData(a.buf); let s = 0; for (const x of a.buf) s += (x - 128) * (x - 128); v = Math.min(1, Math.sqrt(s / a.buf.length) / 34); }
  else { d.golpe *= .9; v = d.est === 'prep' ? 0 : Math.min(1, d.golpe * (.45 + .55 * Math.random()) + .06 * Math.random()); }
  dibuja(v);
  const t = Math.floor((d.ms + Date.now() - d.desde) / 1000);
  d.p.querySelector('.qdt').textContent = Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
}
function pon(valor, cursor){
  const d = dic; d.ultimo = d.ta.value = valor; try { d.ta.setSelectionRange(cursor, cursor); } catch (e) {}
  d.ta.dispatchEvent(new Event('input', { bubbles: true })); if (d.after) d.after();
  d.p.querySelector('[data-d="deshacer"]').disabled = valor === d.base;
  // que lo último dicho no quede tapado por el panel
  const sc = d.ta.id === 'nBody' && $('#nScroll');
  if (sc && !d.resto.trim()) { const sobra = d.ta.getBoundingClientRect().bottom - d.p.getBoundingClientRect().top + 12; if (sobra > 0) sc.scrollTop += sobra; }
}
function deshacer(){
  const d = dic; if (!d || d.ta.value !== d.ultimo) return;
  const sigue = Voice.rec; if (sigue) { Voice.rec = null; try { sigue.abort(); } catch (e) {} }
  clearTimeout(Voice.wd);
  d.gen++;   // lo que llegue tarde ya no cuenta
  d.hecho = d.antes; pon(d.base, d.antes.length);
  pausa();
}
function suelta(){ const r = Voice.rec; Voice.rec = null; clearTimeout(Voice.wd); if (r) { try { r.stop(); } catch (e) {} } }
function para(est, aviso){ const d = dic; if (!d) return; if (!d.parado) d.ms += Date.now() - d.desde; d.parado = true; suelta(); estado(est, aviso); }
const pausa = aviso => para('pausa', aviso);
function alTeclado(){
  if (!dic) return; suelta();
  estado('teclado', esIOS ? 'Toca el micrófono del teclado y habla' : 'Aquí no se puede dictar con este botón: usa el dictado del teclado');
  try { dic.ta.focus({ preventScroll: true }); } catch (e) {}
}
// Un tramo de reconocimiento. El navegador los corta solo; lo ya escrito queda en `dic.hecho`.
function escucha(){
  const d = dic; if (!d) return;
  if (d.ta.value !== d.ultimo) { d.antes = d.hecho = d.ta.value; d.base = d.ultimo = d.ta.value; d.resto = ''; }   // lo han cambiado a mano durante la pausa
  if (d.parado) { d.desde = Date.now(); d.parado = false; }
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition, fallos = lsG(K_DICT, { n: 0, t: 0 });
  if (!SR || (esIOS && fallos.n >= 2 && Date.now() - fallos.t < 7 * 864e5)) { alTeclado(); return; }
  let rec; try { rec = new SR(); } catch (e) { alTeclado(); return; }
  rec.lang = 'es-ES'; rec.continuous = !esIOS; rec.interimResults = true; rec.maxAlternatives = 1;
  const desde = d.hecho, sep = desde && !/\s$/.test(desde) ? ' ' : '', gen = d.gen;
  let texto = false;
  const mia = () => Voice.rec === rec;
  const corta = fn => { if (!mia()) return; Voice.rec = null; try { rec.abort(); } catch (e) {} fn(); };
  const espera = (ms, fn) => { clearTimeout(Voice.wd); Voice.wd = setTimeout(() => corta(fn), ms); };
  const falla = () => { if (esIOS) lsS(K_DICT, { n: fallos.n + 1, t: Date.now() }); alTeclado(); };
  const nadie = () => esIOS ? falla() : pausa('No te oigo');
  rec.onstart = rec.onaudiostart = () => { if (!mia() || texto) return; if (d.est === 'prep') estado('on'); espera(esIOS ? 8000 : 30000, nadie); };
  rec.onspeechstart = () => { if (!mia()) return; d.golpe = .7; if (!texto) { estado('oye'); espera(esIOS ? 10000 : 30000, nadie); } };
  rec.onresult = ev => {
    // tras «Listo» aún puede llegar la última palabra: se escribe si nadie ha tocado el texto
    if (Voice.rec && !mia()) return;
    if (d.gen !== gen) return;
    if (d.ta.value !== d.ultimo || (d.nota && Editor.id !== d.nota)) { if (mia()) Voice.stop(); return; }
    let dicho = Voice.join(ev.results); if (!dicho) return;
    if (!texto) { texto = true; clearTimeout(Voice.wd); if (esIOS && fallos.n) lsS(K_DICT, { n: 0, t: 0 }); }
    if (!desde.trim() || /[.!?\n]\s*$/.test(desde)) dicho = dicho.charAt(0).toUpperCase() + dicho.slice(1);
    d.hecho = desde + sep + dicho; d.vacio = Date.now(); d.golpe = 1;
    if (mia() && d.est !== 'oye') estado('oye');
    const escribe = valor => { if (dic === d) pon(valor, d.hecho.length); else { d.ta.value = d.ultimo = valor; d.ta.dispatchEvent(new Event('input', { bubbles: true })); if (d.after) d.after(); } };
    escribe(d.hecho + d.resto);
  };
  rec.onerror = ev => {
    if (!mia()) return; const e = ev && ev.error;
    if (e === 'aborted' && texto) return;
    if (e === 'no-speech') { if (esIOS) { Voice.rec = null; clearTimeout(Voice.wd); falla(); } return; }   // en el ordenador, onend vuelve a encenderlo
    Voice.rec = null; clearTimeout(Voice.wd);
    if (esIOS) falla();
    else if (e === 'not-allowed') para('error', 'El micrófono está bloqueado para esta web. Actívalo en el candado de la dirección');
    else if (e === 'network') pausa('Para dictar hace falta internet');
    else if (e !== 'aborted') alTeclado();
    else pausa();
  };
  rec.onend = () => {
    if (!mia()) return; Voice.rec = null; clearTimeout(Voice.wd);
    if (esIOS) { if (texto) pausa(); else falla(); }
    else if (Date.now() - d.vacio < 30000) setTimeout(() => { if (dic === d && !Voice.rec && d.gen === gen && (d.est === 'on' || d.est === 'oye')) escucha(); }, 150);
    else pausa();
  };
  Voice.rec = rec;
  if (d.est !== 'on' && d.est !== 'oye') estado('prep');
  espera(30000, alTeclado);   // tiempo de sobra para contestar al permiso del micrófono
  try { rec.start(); } catch (e) { Voice.rec = null; clearTimeout(Voice.wd); falla(); }
}
function cierraPanel(){
  const d = dic; if (!d) return; apagaOnda(); dic = null;
  d.ta.removeEventListener('focus', d.foco); d.ta.removeEventListener('input', d.tecla);
  document.documentElement.classList.remove('qdictando');
  d.btn.classList.remove('on'); d.btn.setAttribute('aria-label', 'Dictar'); d.btn.setAttribute('aria-pressed', 'false');
  if (window.visualViewport) { visualViewport.removeEventListener('resize', coloca); visualViewport.removeEventListener('scroll', coloca); }
  d.p.classList.add('fuera'); setTimeout(() => d.p.remove(), 260);
}
Voice.toggle = function(ta, btn, after){ if (dic) { ta.blur(); this.stop(); } else this.start(ta, btn, after); };
Voice.stop = function(){ suelta(); cierraPanel(); };
Voice.start = function(ta, btn, after){
  this.stop();
  const base = ta.value, sel = ta.selectionStart == null ? base.length : ta.selectionStart, antes = base.slice(0, sel);
  ta.blur();   // sin teclado mientras se habla
  const p = panelDictado(btn);
  dic = { ta, btn, after, p, base, antes, hecho: antes, resto: base.slice(sel), ultimo: base, gen: 0, est: '', nota: ta.id === 'nBody' ? Editor.id : null,
    ms: 0, desde: Date.now(), vacio: Date.now(), parado: false, golpe: 0, niv: [], barras: p.querySelectorAll('.qdonda i'), reloj: 0, audio: null };
  dic.foco = () => { const mio = dic; setTimeout(() => { if (dic === mio && mio.est !== 'teclado' && document.activeElement === ta) this.stop(); }, 0); };   // si se pone a escribir, el dictado se aparta
  dic.tecla = () => { if (dic && dic.est === 'teclado') this.stop(); };   // ya está escribiendo con el teclado
  ta.addEventListener('focus', dic.foco); ta.addEventListener('input', dic.tecla);
  if (window.visualViewport) { visualViewport.addEventListener('resize', coloca); visualViewport.addEventListener('scroll', coloca); }
  vib(); estado('prep'); escucha();
};
nMic.removeAttribute('data-ic'); nMic.innerHTML = ic('mic');   // sin data-ic, o el motor le pone otro micrófono al arrancar

/* ---------- enganches con el motor ---------- */
mqDesk.addEventListener && mqDesk.addEventListener('change', () => { if (devPref() === 'auto') { side.__h = ''; nav.__h = ''; draw('fade'); } });
V3 = {
  archFuera, archOlvida,
  render(){ if (!oldOn) refresh(); else { drawNav(); drawSide(); pintaNota(); } },
  folderClosed(){ if (oldOn) closeOld(); },
  noteClosed(){ if (oldOn && oldNote) { if (oldBox.classList.contains('nota')) oldBox.classList.add('cerrando'); setTimeout(() => { if (Editor.id) return; closeFolder(); }, 10); } },
  isOld: () => oldOn,
  ents: fid => MEMO ? ents(fid) : null,
  newNote: () => newCtx || {},
  edit(scope){ if (scope === 'home') { wzEdit = true; tab('inicio'); wzEdit = true; draw('stay'); return true; } if (oldOn || !S.home.items[scope]) return false; if (cur().v !== 'sec' || cur().id !== scope) open(scope); go({ v: 'ord', id: scope }); return true; },
};
applyLook();
draw('fade');
})();
