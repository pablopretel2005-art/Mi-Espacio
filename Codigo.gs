/**
 * Mi espacio · servidor (Google Apps Script)
 *
 * Va dentro de la hoja de Google: Extensiones > Apps Script.
 * Es lo único que lee y escribe la hoja. La app (index.html en GitHub Pages) le habla por internet.
 *
 * Todo se hace desde el menú «Mi espacio» de la hoja (no con el botón Ejecutar del editor):
 *   1. Preparar la hoja
 *   2. Poner o cambiar la contraseña
 *   3. Conectar Google Calendar (da permiso para leer tu calendario —widget de hoy y exámenes— y para
 *      crear en él los exámenes que se apunten en la pestaña «añadir»)
 *   4. Preparar la pestaña «añadir»
 *   5. Conectar Google Drive (para guardar PDF, fotos y otros archivos; solo ve los archivos que sube la app).
 *      Necesita el servicio «Drive API» y los permisos de appsscript.json: los pasos están en README.md.
 *
 * Pestaña «añadir»: la forma fácil de meter cosas desde fuera (a mano o con otra IA conectada a
 * Google Sheets) sin tocar «datos». Se escribe una fila (examen, profesor, clase, apuntes,
 * recordatorio, gasto o nota) y el servidor la pasa a la app la próxima vez que un dispositivo se
 * sincroniza. La pestaña «cómo añadir» explica qué rellenar en cada tipo.
 *
 * Atajos de Siri: la app crea una clave aparte (Configuración → Atajos de Siri) que solo sirve
 * para añadir gastos, hábitos, recordatorios y notas, y para preguntar por tu agenda (hoy, mañana,
 * próxima clase, próximo examen) y por lo que llevas gastado este mes.
 *
 * La contraseña no se guarda tal cual: solo una «huella» con sal en las propiedades del script.
 *
 * @OnlyCurrentDoc
 */

const HOJA = 'datos';
const CABECERA = ['clave', 'rev', 'versión', 'editado', 'borrado', 'carpeta', 'título (solo para leer)', 'datos'];
const COL_DATOS = 8;            // los datos (JSON) empiezan en la columna H
const TROZO = 40000;            // caracteres por celda (Google admite 50.000)
const MAX_JSON = 400000;        // tamaño máximo de un elemento
const MAX_CAMBIOS = 300;        // cambios por petición
const SESION_DIAS = 60;         // una sesión caduca tras 60 días sin usarse
const MAX_FALLOS = 5;           // intentos fallidos antes del bloqueo
const BLOQUEO_MIN = 15;         // minutos de bloqueo
const ITERACIONES = 2000;       // vueltas del cifrado de la contraseña
const CLAVE_RE = /^(app|e:[A-Za-z0-9_~:@+\-]{1,80})$/;

/* ================= menú de la hoja ================= */

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Mi espacio')
    .addItem('1. Preparar la hoja', 'prepararHoja')
    .addItem('2. Poner o cambiar la contraseña', 'ponerContrasena')
    .addItem('3. Conectar Google Calendar', 'conectarCalendario')
    .addItem('4. Preparar la pestaña «añadir»', 'prepararBandeja')
    .addItem('5. Conectar Google Drive', 'conectarDrive')
    .addItem('Pasar ahora lo de «añadir» a la app', 'pasarBandeja')
    .addSeparator()
    .addItem('Ver dispositivos conectados', 'verSesiones')
    .addItem('Cerrar todas las sesiones', 'cerrarSesiones')
    .addItem('Limpiar borrados antiguos', 'limpiarBorrados')
    .addItem('Desactivar atajos de Siri', 'desactivarAtajos')
    .addToUi();
}

function prepararHoja() {
  const sh = hoja_();
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('REV')) props.setProperty('REV', '0');
  const tiene = !!props.getProperty('PW');
  SpreadsheetApp.getUi().alert('Hoja preparada',
    'La pestaña «' + HOJA + '» está lista. No la edites a mano.\n\n' +
    (tiene ? 'Ya hay una contraseña puesta.' : 'Siguiente paso: menú Mi espacio > 2. Poner o cambiar la contraseña.'),
    SpreadsheetApp.getUi().ButtonSet.OK);
  return sh.getName();
}

function ponerContrasena() {
  const ui = SpreadsheetApp.getUi();
  const r1 = ui.prompt('Contraseña de Mi espacio',
    'Escribe la contraseña (mínimo 8 caracteres). La usarás al entrar en cada dispositivo.\nOjo: se ve mientras la escribes.',
    ui.ButtonSet.OK_CANCEL);
  if (r1.getSelectedButton() !== ui.Button.OK) return;
  const pw = r1.getResponseText();
  if (pw.length < 8) { ui.alert('La contraseña tiene que tener al menos 8 caracteres. No se ha cambiado nada.'); return; }
  if (pw.length > 200) { ui.alert('Demasiado larga. No se ha cambiado nada.'); return; }
  const r2 = ui.prompt('Repite la contraseña', 'Escríbela otra vez para comprobar.', ui.ButtonSet.OK_CANCEL);
  if (r2.getSelectedButton() !== ui.Button.OK) return;
  if (r2.getResponseText() !== pw) { ui.alert('No coinciden. No se ha cambiado nada.'); return; }

  const sal = Utilities.getUuid() + Utilities.getUuid();
  const props = PropertiesService.getScriptProperties();
  props.setProperty('PW', JSON.stringify({ s: sal, h: derivar_(pw, sal, ITERACIONES), i: ITERACIONES }));
  if (!props.getProperty('REV')) props.setProperty('REV', '0');
  const n = borrarSesiones_();
  CacheService.getScriptCache().remove('fallos');
  ui.alert('Contraseña guardada',
    'Listo. ' + (n ? 'Se han cerrado ' + n + ' sesiones abiertas: tendrás que volver a entrar en tus dispositivos.' : 'Ya puedes entrar desde la app.'),
    ui.ButtonSet.OK);
}

function verSesiones() {
  const props = PropertiesService.getScriptProperties().getProperties();
  const lineas = [];
  for (const k in props) {
    if (k.indexOf('S_') !== 0) continue;
    try {
      const s = JSON.parse(props[k]);
      lineas.push('• ' + s.d + ' · último uso ' + Utilities.formatDate(new Date(s.u), Session.getScriptTimeZone(), 'dd/MM/yyyy HH:mm'));
    } catch (e) {}
  }
  SpreadsheetApp.getUi().alert('Dispositivos conectados', lineas.length ? lineas.join('\n') : 'Ninguno.', SpreadsheetApp.getUi().ButtonSet.OK);
}

function cerrarSesiones() {
  const n = borrarSesiones_();
  SpreadsheetApp.getUi().alert('Se han cerrado ' + n + ' sesiones. Cada dispositivo tendrá que volver a poner la contraseña.');
}

// Quita las filas de elementos borrados hace más de 30 días.
function limpiarBorrados() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) { SpreadsheetApp.getUi().alert('La hoja está ocupada. Prueba en un momento.'); return; }
  let n = 0;
  try {
    const sh = hoja_();
    const vals = sh.getDataRange().getValues();
    const limite = Date.now() - 30 * 864e5;
    for (let r = vals.length - 1; r >= 1; r--) {
      if (String(vals[r][4]) === '1' && Number(vals[r][3]) < limite) { sh.deleteRow(r + 1); n++; }
    }
    if (n) {
      // Los dispositivos que llevan mucho sin conectarse harán una descarga completa.
      const props = PropertiesService.getScriptProperties();
      const rev = Number(props.getProperty('REV') || 0) + 1;
      props.setProperties({ REV: String(rev), COMPLETO_DESDE: String(rev) });
    }
  } finally { lock.releaseLock(); }
  SpreadsheetApp.getUi().alert(n ? 'Se han quitado ' + n + ' filas antiguas.' : 'No había nada que limpiar.');
}

// Pide el permiso de Google Calendar (la primera vez sale la ventana de autorización)
// y comprueba qué calendarios ve la app.
function conectarCalendario() {
  const ui = SpreadsheetApp.getUi();
  const cals = calendarios_();
  const uni = buscarCalendario_(cals, 'Universidad');
  ui.alert('Google Calendar conectado',
    'La app puede leer ' + cals.length + ' calendarios:\n' + cals.map(c => '• ' + c.getName()).join('\n') + '\n\n' +
    (uni ? 'Para Universidad usaré «' + uni.getName() + '».' : 'No hay ninguno llamado «Universidad»: podrás elegir otro desde la app.') +
    '\n\nÚltimo paso: Implementar > Gestionar implementaciones > lápiz > Versión: Nueva versión > Implementar.',
    ui.ButtonSet.OK);
}

/* ================= aplicación web ================= */

function doGet() {
  return ContentService.createTextOutput('Mi espacio: el servidor funciona. Esta dirección se usa desde la app.');
}

function doPost(e) {
  let req;
  try { req = JSON.parse(e.postData.contents); } catch (err) { return salida_({ ok: false, error: 'formato' }); }
  if (!req || typeof req !== 'object') return salida_({ ok: false, error: 'formato' });
  try {
    if (req.op === 'ping') return salida_({ ok: true, now: Date.now(), configurado: !!PropertiesService.getScriptProperties().getProperty('PW') });
    if (req.op === 'login') return salida_(login_(req));
    if (req.op === 'atajo') { try { return texto_(atajo_(req)); } catch (err) { return texto_('Ha fallado el servidor de Mi espacio. Inténtalo en un momento.'); } }
    const ses = sesion_(req.token);
    if (!ses) return salida_({ ok: false, error: 'auth' });
    if (req.op === 'pull') return salida_(pull_(req));
    if (req.op === 'push') return salida_(push_(req));
    if (req.op === 'cal') return salida_(calendario_(req));
    if (req.op === 'archivo') return salida_(archivo_(req));
    if (req.op === 'atajos') return salida_(atajosClave_(req));
    if (req.op === 'logout') { PropertiesService.getScriptProperties().deleteProperty(ses.clave); return salida_({ ok: true }); }
    return salida_({ ok: false, error: 'op' });
  } catch (err) {
    return salida_({ ok: false, error: 'servidor', msg: String(err && err.message || err).slice(0, 200) });
  }
}

/* ================= contraseña y sesiones ================= */

function login_(req) {
  const props = PropertiesService.getScriptProperties();
  const raw = props.getProperty('PW');
  if (!raw) return { ok: false, error: 'sin_contrasena' };
  const cache = CacheService.getScriptCache();
  const fallos = Number(cache.get('fallos') || 0);
  if (fallos >= MAX_FALLOS) return { ok: false, error: 'bloqueado', min: BLOQUEO_MIN };
  const pw = typeof req.password === 'string' ? req.password.slice(0, 200) : '';
  const guardada = JSON.parse(raw);
  if (!pw || !iguales_(derivar_(pw, guardada.s, guardada.i), guardada.h)) {
    const n = fallos + 1;
    cache.put('fallos', String(n), BLOQUEO_MIN * 60);
    Utilities.sleep(1200);
    return n >= MAX_FALLOS ? { ok: false, error: 'bloqueado', min: BLOQUEO_MIN } : { ok: false, error: 'contrasena', quedan: MAX_FALLOS - n };
  }
  cache.remove('fallos');
  limpiarSesiones_();
  const token = hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Utilities.getUuid() + Date.now()));
  const ahora = Date.now();
  const disp = (typeof req.device === 'string' ? req.device : '').replace(/[^\wÀ-ÿ ·.,()\-]/g, '').slice(0, 40) || 'Dispositivo';
  props.setProperty('S_' + huella_(token), JSON.stringify({ d: disp, c: ahora, u: ahora }));
  return { ok: true, token: token, now: ahora };
}

function sesion_(token) {
  if (typeof token !== 'string' || !/^[0-9a-f]{64}$/.test(token)) return null;
  const props = PropertiesService.getScriptProperties();
  const clave = 'S_' + huella_(token);
  const raw = props.getProperty(clave);
  if (!raw) return null;
  let s;
  try { s = JSON.parse(raw); } catch (e) { return null; }
  const ahora = Date.now();
  if (ahora - s.u > SESION_DIAS * 864e5) { props.deleteProperty(clave); return null; }
  if (ahora - s.u > 12 * 3600e3) { s.u = ahora; props.setProperty(clave, JSON.stringify(s)); }
  s.clave = clave;
  return s;
}

function limpiarSesiones_() {
  const props = PropertiesService.getScriptProperties();
  const todas = props.getProperties();
  const ahora = Date.now();
  for (const k in todas) {
    if (k.indexOf('S_') !== 0) continue;
    try { if (ahora - JSON.parse(todas[k]).u > SESION_DIAS * 864e5) props.deleteProperty(k); } catch (e) { props.deleteProperty(k); }
  }
}

function borrarSesiones_() {
  const props = PropertiesService.getScriptProperties();
  const todas = props.getProperties();
  let n = 0;
  for (const k in todas) if (k.indexOf('S_') === 0) { props.deleteProperty(k); n++; }
  return n;
}

function derivar_(pw, sal, iter) {
  const pwB = Utilities.newBlob(pw).getBytes();
  let h = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, sal + ':' + pw, Utilities.Charset.UTF_8);
  for (let i = 0; i < iter; i++) h = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, h.concat(pwB));
  return hex_(h);
}
function huella_(s) { return hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s)); }
function hex_(bytes) { return bytes.map(b => ((b + 256) % 256).toString(16).padStart(2, '0')).join(''); }
function iguales_(a, b) {
  a = String(a); b = String(b);
  let d = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) d |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return d === 0;
}

/* ================= datos ================= */

// Devuelve lo que ha cambiado desde la revisión «since» (o todo, si hace falta).
function pull_(req) {
  try { procesarBandeja_(); } catch (e) {}   // lo que haya en «añadir» entra antes de mirar los cambios
  const props = PropertiesService.getScriptProperties();
  const rev = Number(props.getProperty('REV') || 0);
  const desde = Number(props.getProperty('COMPLETO_DESDE') || 0);
  const since = Math.max(0, Math.floor(Number(req.since) || 0));
  if (since > 0 && since === rev) return { ok: true, rev: rev, same: true, now: Date.now() };
  const completo = !(since > 0 && since < rev && since >= desde);
  const items = [];
  for (const f of leer_(hoja_())) {
    if (completo ? f.del : f.rev <= since) continue;
    const it = { k: f.k, v: f.ver, d: f.del ? 1 : 0 };
    if (!f.del) { try { it.j = JSON.parse(f.json); } catch (e) { continue; } }
    items.push(it);
  }
  return { ok: true, rev: rev, full: completo, items: items, now: Date.now() };
}

// Guarda un lote de cambios. Cada cambio lleva la versión que vio la app («b»):
// si otro dispositivo lo cambió antes, se rechaza y se devuelve lo que hay ahora.
function push_(req) {
  const cambios = Array.isArray(req.changes) ? req.changes : [];
  if (cambios.length > MAX_CAMBIOS) return { ok: false, error: 'demasiados' };
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(25000)) return { ok: false, error: 'ocupado' };
  try {
    const sh = hoja_();
    const props = PropertiesService.getScriptProperties();
    let rev = Number(props.getProperty('REV') || 0);
    const filas = leer_(sh);
    const mapa = {};
    for (const f of filas) mapa[f.k] = f;
    let ultima = Math.max(1, sh.getLastRow());
    const nuevas = [], cambiadas = [], res = [];
    const ahora = Date.now();

    for (const c of cambios) {
      const err = validar_(c);
      if (err) { res.push({ k: c && typeof c.k === 'string' ? c.k.slice(0, 90) : '', ok: false, error: err }); continue; }
      const actual = mapa[c.k];
      const json = c.del ? '' : JSON.stringify(c.j);
      if (actual) {
        if (c.del && actual.del) { res.push({ k: c.k, ok: true, v: actual.ver }); continue; }
        if (!c.del && !actual.del && actual.json === json) { res.push({ k: c.k, ok: true, v: actual.ver }); continue; }
        if ((Number(c.b) || 0) !== actual.ver) {
          const r = { k: c.k, ok: false, error: 'conflicto', v: actual.ver, d: actual.del ? 1 : 0 };
          if (!actual.del) { try { r.j = JSON.parse(actual.json); } catch (e) {} }
          res.push(r);
          continue;
        }
      } else if (c.del) { res.push({ k: c.k, ok: true, v: 0 }); continue; }

      rev++;
      const ver = actual ? actual.ver + 1 : 1;
      const editado = Math.min(Number(c.t) || ahora, ahora + 60000);
      const fila = construir_(c.k, rev, ver, editado, !!c.del, c.del ? (actual && actual.leer) : c.j, json);
      if (actual) {
        cambiadas.push({ row: actual.row, fila: fila });
        actual.ver = ver; actual.del = !!c.del; actual.json = json;
      } else {
        ultima++;
        nuevas.push(fila);
        mapa[c.k] = { k: c.k, row: ultima, ver: ver, del: !!c.del, json: json, rev: rev };
      }
      res.push({ k: c.k, ok: true, v: ver });
    }

    const ancho = Math.max(sh.getLastColumn(), COL_DATOS, ...nuevas.map(f => f.length), ...cambiadas.map(c => c.fila.length));
    if (ancho > sh.getMaxColumns()) sh.insertColumnsAfter(sh.getMaxColumns(), ancho - sh.getMaxColumns());
    const rellenar = f => { while (f.length < ancho) f.push(''); return f; };
    for (const c of cambiadas) sh.getRange(c.row, 1, 1, ancho).setValues([rellenar(c.fila)]);
    if (nuevas.length) {
      const primera = ultima - nuevas.length + 1;
      if (ultima > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), ultima - sh.getMaxRows());
      sh.getRange(primera, 1, nuevas.length, ancho).setNumberFormat('@').setValues(nuevas.map(rellenar));
    }
    props.setProperty('REV', String(rev));
    SpreadsheetApp.flush();
    return { ok: true, rev: rev, res: res, now: Date.now() };
  } finally {
    lock.releaseLock();
  }
}

function validar_(c) {
  if (!c || typeof c !== 'object') return 'formato';
  if (typeof c.k !== 'string' || !CLAVE_RE.test(c.k)) return 'clave';
  if (!Number.isFinite(Number(c.b || 0)) || Number(c.b || 0) < 0) return 'version';
  if (c.del) return null;
  const j = c.j;
  if (!j || typeof j !== 'object' || Array.isArray(j)) return 'datos';
  if (JSON.stringify(j).length > MAX_JSON) return 'grande';
  if (c.k === 'app') {
    if (!j.items || typeof j.items !== 'object' || !Array.isArray(j.order)) return 'datos';
    if (j.order.length > 500) return 'grande';
    return null;
  }
  if (typeof j.folder !== 'string' || j.folder.length > 120) return 'datos';
  if (j.title !== undefined && (typeof j.title !== 'string' || j.title.length > 300)) return 'datos';
  if (j.body !== undefined && (typeof j.body !== 'string' || j.body.length > 300000)) return 'datos';
  for (const n of ['pos', 'created', 'updated', 'done', 'amt', 'dow', 'goal']) if (j[n] !== undefined && !Number.isFinite(j[n])) return 'datos';
  for (const s of ['cat', 'day', 'src', 'upto', 't', 'subj', 'room', 'hs', 'he', 'col']) if (j[s] !== undefined && (typeof j[s] !== 'string' || j[s].length > 120)) return 'datos';
  for (const s of ['mail', 'ph', 'hours', 'url']) if (j[s] !== undefined && (typeof j[s] !== 'string' || j[s].length > 2000)) return 'datos';
  if (j.hd !== undefined && (typeof j.hd !== 'string' || j.hd.length > 40000 || (j.hd && !/^\d{8}(,\d{8})*$/.test(j.hd)))) return 'datos';   // días de un hábito
  return null;
}

/* ================= Google Calendar ================= */
// Se lee para el widget de hoy y los exámenes. Solo se escribe para crear los exámenes de la pestaña «añadir».

// Eventos de hoy y los próximos días de todos tus calendarios visibles, y lo próximo de los
// calendarios de la universidad. Se guarda 2 minutos en caché para no leer el calendario en cada consulta.
function calendario_(req) {
  const dias = Math.max(1, Math.min(31, Math.floor(Number(req.dias) || 7)));
  const atras = Math.max(0, Math.min(7, Math.floor(Number(req.atras) || 0)));   // días hacia atrás (para ver la semana entera en el horario)
  const unis = (Array.isArray(req.unis) ? req.unis : []).filter(x => typeof x === 'string' && x.trim()).map(x => x.trim().slice(0, 100)).slice(0, 5);
  const tz = Session.getScriptTimeZone();
  const hoy = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd');
  const cache = CacheService.getScriptCache();
  // «calv» cambia al crear un examen desde «añadir», para no servir la copia de antes
  const clave = 'cal_' + huella_(JSON.stringify([hoy, dias, atras, unis, cache.get('calv') || ''])).slice(0, 40);
  const guardado = cache.get(clave);
  if (guardado) { try { return JSON.parse(guardado); } catch (e) {} }

  let cals;
  try { cals = calendarios_(); }
  catch (e) { return { ok: false, error: 'calendario', msg: 'Falta el permiso de Google Calendar. En la hoja: menú Mi espacio > 3. Conectar Google Calendar.' }; }
  const inicio = Utilities.parseDate(hoy + ' 00:00', tz, 'yyyy-MM-dd HH:mm');
  const fin = new Date(inicio.getTime() + dias * 864e5 + 3600e3);
  const desde = new Date(inicio.getTime() - atras * 864e5);
  const ev = [];
  for (const c of cals) {
    try { for (const e of c.getEvents(desde, fin)) { const x = evento_(e, c, false); if (x) ev.push(x); } } catch (e) {}
    if (ev.length > 600) break;
  }
  ev.sort(ordenEventos_);
  const uni = {};
  const finUni = new Date(inicio.getTime() + 366 * 864e5);
  for (const nombre of unis) {
    const c = buscarCalendario_(cals, nombre);
    if (!c) { uni[nombre] = { found: false }; continue; }
    const lista = [];
    try { for (const e of c.getEvents(inicio, finUni)) { const x = evento_(e, c, true); if (x) lista.push(x); if (lista.length >= 80) break; } } catch (e) {}
    lista.sort(ordenEventos_);
    uni[nombre] = { found: true, name: c.getName(), col: c.getColor(), ev: lista };
  }
  const res = { ok: true, tz: tz, hoy: hoy, dias: dias, atras: atras, ev: ev, uni: uni, cals: cals.map(c => c.getName()), now: Date.now() };
  const txt = JSON.stringify(res);
  if (txt.length < 90000) cache.put(clave, txt, 120);
  return res;
}

function calendarios_() {
  return CalendarApp.getAllCalendars().filter(c => { try { return !c.isHidden(); } catch (e) { return true; } });
}

function sinAcentos_(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim(); }
function buscarCalendario_(cals, nombre) {
  const n = sinAcentos_(nombre);
  return cals.find(c => sinAcentos_(c.getName()) === n) || cals.find(c => sinAcentos_(c.getName()).indexOf(n) >= 0) || null;
}

// all: día completo (s y e son 'AAAA-MM-DD', e no incluido); si no, s y e son milisegundos.
function evento_(e, c, conDetalle) {
  try {
    if (e.getMyStatus && e.getMyStatus() === CalendarApp.GuestStatus.NO) return null;
  } catch (x) {}
  const tz = c.getTimeZone() || Session.getScriptTimeZone();
  const o = { t: String(e.getTitle() || '').slice(0, 200), cal: c.getName(), col: c.getColor() };
  if (e.isAllDayEvent()) {
    o.all = 1;
    o.s = Utilities.formatDate(e.getAllDayStartDate(), tz, 'yyyy-MM-dd');
    o.e = Utilities.formatDate(e.getAllDayEndDate(), tz, 'yyyy-MM-dd');
  } else {
    o.s = e.getStartTime().getTime();
    o.e = e.getEndTime().getTime();
  }
  // clave para ordenar (no se envía a la app)
  Object.defineProperty(o, '_k', { value: o.all ? e.getAllDayStartDate().getTime() : o.s, enumerable: false });
  const loc = String(e.getLocation() || '').trim();
  if (loc) o.loc = loc.slice(0, 160);
  if (conDetalle) {
    const d = String(e.getDescription() || '').replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').trim();
    if (d) o.desc = d.slice(0, 400);
  }
  return o;
}
function ordenEventos_(a, b) {
  return a._k - b._k || (b.all ? 1 : 0) - (a.all ? 1 : 0);
}

/* ================= archivos (Google Drive) ================= */
// Los PDF, las fotos y los demás archivos van a la carpeta «Mi espacio» del Drive. El permiso es drive.file: solo llega a lo que
// ha creado esta app. Suben y bajan a trozos para que un archivo grande no se corte.

const DRIVE_ = 'https://www.googleapis.com/drive/v3/files';
const MAX_ARCHIVO = 100 * 1024 * 1024;
const MAX_TROZO = 8 * 1024 * 1024;
const ID_DRIVE = /^[\w-]{10,100}$/;

function drive_(url, o) {
  o = o || {};
  const r = UrlFetchApp.fetch(url, Object.assign({ muteHttpExceptions: true, followRedirects: false }, o,
    { headers: Object.assign({ Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, o.headers) }));
  return r;
}
function driveMal_(r) {
  const c = r.getResponseCode(), t = String(r.getContentText()).slice(0, 2000);
  if (c === 404 || c === 410) return { ok: false, error: 'no_esta' };
  if (/storageQuotaExceeded/.test(t)) return { ok: false, error: 'lleno' };
  if (c === 401 || (c === 403 && !/rateLimit/i.test(t))) return { ok: false, error: 'drive', msg: 'Falta conectar Google Drive. En la hoja: menú Mi espacio > 5. Conectar Google Drive.' };
  return { ok: false, error: 'servidor', msg: 'Drive ' + c };
}
const json_ = (metodo, o) => ({ method: metodo, contentType: 'application/json; charset=utf-8', payload: JSON.stringify(o) });

function carpetaDrive_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('CARPETA_DRIVE');
  if (id) {
    const r = drive_(DRIVE_ + '/' + id + '?fields=id,trashed');
    if (r.getResponseCode() === 200) { if (!JSON.parse(r.getContentText()).trashed) return { id: id }; }
    else if (r.getResponseCode() !== 404) return { mal: driveMal_(r) };
  }
  const r = drive_(DRIVE_ + '?fields=id', json_('post', { name: 'Mi espacio', mimeType: 'application/vnd.google-apps.folder' }));
  if (r.getResponseCode() !== 200) return { mal: driveMal_(r) };
  const nueva = JSON.parse(r.getContentText()).id;
  props.setProperty('CARPETA_DRIVE', nueva);
  return { id: nueva };
}

function archivo_(req) {
  try {
    if (req.accion === 'empezar') return archivoEmpezar_(req);
    if (req.accion === 'trozo' || req.accion === 'sigue') return archivoTrozo_(req);
    if (typeof req.id !== 'string' || !ID_DRIVE.test(req.id)) return { ok: false, error: 'datos' };
    if (req.accion === 'bajar') {
      const de = Math.floor(Number(req.desde)), n = Math.floor(Number(req.cuantos));
      if (!(de >= 0 && n > 0 && n <= MAX_TROZO)) return { ok: false, error: 'datos' };
      const r = drive_(DRIVE_ + '/' + req.id + '?alt=media', { headers: { Range: 'bytes=' + de + '-' + (de + n - 1) } });
      if (r.getResponseCode() !== 200 && r.getResponseCode() !== 206) return driveMal_(r);
      let b = r.getContent();
      if (r.getResponseCode() === 200 && b.length > n) b = b.slice(de, de + n);   // si Drive no hace caso del trozo y lo manda entero
      return { ok: true, datos: Utilities.base64Encode(b) };
    }
    if (req.accion === 'nombre') {
      const r = drive_(DRIVE_ + '/' + req.id + '?fields=id', json_('patch', { name: limpio_(req.nombre, 200) || 'Documento' }));
      return r.getResponseCode() === 200 ? { ok: true } : driveMal_(r);
    }
    if (req.accion === 'borrar') {   // a la papelera de Drive, no para siempre
      const r = drive_(DRIVE_ + '/' + req.id + '?fields=id', json_('patch', { trashed: true }));
      return r.getResponseCode() === 200 ? { ok: true } : driveMal_(r);
    }
    return { ok: false, error: 'op' };
  } catch (e) {
    if (/permission|permiso|authoriz|autoriz/i.test(String(e && e.message || e))) return { ok: false, error: 'drive', msg: 'Falta el permiso de Google Drive.' };
    throw e;
  }
}

function archivoEmpezar_(req) {
  const bytes = Math.floor(Number(req.bytes));
  if (!(bytes > 0 && bytes <= MAX_ARCHIVO)) return { ok: false, error: 'grande' };
  const tipo = typeof req.tipo === 'string' && /^[\w.+-]{1,60}\/[\w.+-]{1,100}$/.test(req.tipo) ? req.tipo : 'application/pdf';   // sin tipo: PDF, como antes
  const c = carpetaDrive_();
  if (c.mal) return c.mal;
  const o = json_('post', { name: limpio_(req.nombre, 200) || 'Documento', mimeType: tipo, parents: [c.id] });
  o.headers = { 'X-Upload-Content-Type': tipo, 'X-Upload-Content-Length': String(bytes) };
  const r = drive_('https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id', o);
  const h = r.getHeaders(), uri = h.Location || h.location;
  if (r.getResponseCode() !== 200 || !uri) return driveMal_(r);
  const sub = Utilities.getUuid();
  CacheService.getScriptCache().put('sub_' + sub, JSON.stringify({ u: uri, n: bytes, t: tipo }), 21600);
  return { ok: true, sub: sub };
}

// «trozo» manda un pedazo; «sigue» pregunta por dónde va (si se cortó la conexión).
function archivoTrozo_(req) {
  const cruda = typeof req.sub === 'string' && /^[\w-]{36}$/.test(req.sub) ? CacheService.getScriptCache().get('sub_' + req.sub) : null;
  if (!cruda) return { ok: false, error: 'caducada' };
  const s = JSON.parse(cruda); s.t = s.t || 'application/pdf';
  const o = { method: 'put', headers: {} };
  if (req.accion === 'sigue') o.headers['Content-Range'] = 'bytes */' + s.n;
  else {
    const de = Math.floor(Number(req.desde)), b = Utilities.base64Decode(String(req.datos || ''));
    if (!(de >= 0) || !b.length || b.length > MAX_TROZO || de + b.length > s.n) return { ok: false, error: 'datos' };
    if (s.t === 'application/pdf' && de === 0 && !(b[0] === 37 && b[1] === 80 && b[2] === 68 && b[3] === 70) && Utilities.newBlob(b.slice(0, 1024)).getDataAsString().indexOf('%PDF') < 0) return { ok: false, error: 'no_pdf' };
    o.contentType = s.t;
    o.payload = b;
    o.headers['Content-Range'] = 'bytes ' + de + '-' + (de + b.length - 1) + '/' + s.n;
  }
  const r = drive_(s.u, o), c = r.getResponseCode();
  if (c === 200 || c === 201) return { ok: true, id: JSON.parse(r.getContentText()).id };
  if (c === 308) {
    const h = r.getHeaders(), m = /-(\d+)$/.exec(h.Range || h.range || '');
    return { ok: true, hasta: m ? Number(m[1]) + 1 : 0 };
  }
  return driveMal_(r);
}

// Pide el permiso de Drive (la primera vez sale la ventana de autorización) y crea la carpeta.
function conectarDrive() {
  // Google deja conceder solo algunos permisos (casillas): si falta alguno, esto para aquí y vuelve a pedirlo.
  ScriptApp.requireAllScopes(ScriptApp.AuthMode.FULL);
  const ui = SpreadsheetApp.getUi(), c = carpetaDrive_();
  if (c.mal) { ui.alert('No se ha podido conectar', 'Revisa que en Apps Script esté añadido el servicio «Drive API» y que appsscript.json sea el nuevo. (' + (c.mal.msg || c.mal.error) + ')', ui.ButtonSet.OK); return; }
  ui.alert('Google Drive conectado',
    'Los PDF, las fotos y los demás archivos se guardarán en la carpeta «Mi espacio» de tu Drive. La app solo puede ver los archivos que suba ella.\n\n' +
    'Último paso: Implementar > Gestionar implementaciones > lápiz > Versión: Nueva versión > Implementar.',
    ui.ButtonSet.OK);
}

/* ================= atajos de Siri ================= */
// Los atajos de la app Atajos del iPhone llaman aquí con { op: 'atajo', clave, accion, … }.
// Usan una clave propia (no la contraseña): solo permite AÑADIR cosas y leer la agenda de hoy.
// La clave la crea la app (Configuración → Atajos de Siri); aquí se guarda solo su huella.
// La respuesta es texto normal, para que el atajo la enseñe o Siri la diga en voz alta.

function atajosClave_(req) {
  const props = PropertiesService.getScriptProperties();
  if (req.accion === 'crear') {
    const clave = hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Utilities.getUuid() + Date.now())).slice(0, 32);
    props.setProperty('ATAJO', huella_('atajo:' + clave));
    return { ok: true, activo: true, clave: clave };
  }
  if (req.accion === 'quitar') { props.deleteProperty('ATAJO'); return { ok: true, activo: false }; }
  return { ok: true, activo: !!props.getProperty('ATAJO') };
}

function desactivarAtajos() {
  PropertiesService.getScriptProperties().deleteProperty('ATAJO');
  SpreadsheetApp.getUi().alert('Atajos de Siri desactivados. Para volver a usarlos, crea una clave nueva en la app.');
}

function texto_(t) { return ContentService.createTextOutput(String(t)).setMimeType(ContentService.MimeType.TEXT); }

function atajo_(crudo) {
  // Los nombres de los campos se aceptan con tilde, mayúsculas o espacios («Acción», «Importe »…),
  // que es como a veces los escribe el teclado del iPhone.
  const req = {};
  for (const k in crudo) { const n = sinAcentos_(k).replace(/[^a-z]/g, ''); if (n && !(n in req)) req[n] = crudo[k]; }
  const guardada = PropertiesService.getScriptProperties().getProperty('ATAJO');
  if (!guardada) return 'Los atajos están desactivados. Actívalos en la app: Configuración, Atajos de Siri.';
  const clave = typeof req.clave === 'string' ? req.clave.trim().toLowerCase() : '';
  if (!/^[0-9a-f]{32}$/.test(clave) || !iguales_(huella_('atajo:' + clave), guardada)) {
    Utilities.sleep(800);
    return 'La clave del atajo no es correcta. Cópiala otra vez desde la app: Configuración, Atajos de Siri.';
  }
  const accion = sinAcentos_(req.accion);
  const d = estado_();
  if (accion === 'gasto') return atajoGasto_(req, d);
  if (accion === 'habito') return atajoHabito_(req, d);
  if (accion === 'recordatorio') return atajoRecordatorio_(req, d);
  if (accion === 'nota') return atajoNota_(req, d);
  if (accion === 'hoy') return atajoHoy_(d);
  if (accion === 'manana') return atajoManana_(d);
  if (accion === 'clase') return atajoClase_(d);
  if (accion === 'examen') return atajoExamen_(d);
  if (accion === 'mes' || accion === 'gastos') return atajoMes_(req, d);
  if (!accion) return 'Al atajo le falta el campo «accion» (sin tilde). Revisa los pasos en la app: Configuración, Atajos de Siri.';
  return 'No conozco la acción «' + String(req.accion || '').slice(0, 30) + '». Usa gasto, habito, recordatorio, nota, hoy, manana, clase, examen o mes.';
}

// Inicio y entradas tal como están ahora en la hoja.
function estado_() {
  let home = { items: {}, order: [] };
  const entradas = [];
  for (const f of leer_(hoja_())) {
    if (f.del) continue;
    let j; try { j = JSON.parse(f.json); } catch (e) { continue; }
    if (f.k === 'app') home = j;
    else entradas.push({ id: f.k.slice(2), ver: f.ver, j: j });
  }
  // si la app aún no ha guardado el inicio, se usan las secciones que trae de serie
  if (!home.items || !Object.keys(home.items).length) home = { order: [], items: { notas: { kind: 'notes', name: 'Notas' }, finanzas: { kind: 'money', name: 'Finanzas' }, recordatorios: { kind: 'list', name: 'Recordatorios' }, universidad: { kind: 'uni', name: 'Universidad' } } };
  return { home: home, items: Object.keys(home.items || {}).map(id => Object.assign({ id: id }, home.items[id])), entradas: entradas };
}
// Carpeta de un tipo: la que se llame como «carpeta» (si se dice), si no la preferida o la primera.
function carpeta_(d, kind, nombre, preferida) {
  const deTipo = d.items.filter(i => i.kind === kind);
  if (nombre) { const n = sinAcentos_(nombre); const x = deTipo.find(i => sinAcentos_(i.name) === n) || deTipo.find(i => sinAcentos_(i.name).indexOf(n) >= 0); if (x) return x; }
  return deTipo.find(i => i.id === preferida) || deTipo[0] || null;
}
function nuevoId_() { return 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
function guardar_(cambios) {
  const r = push_({ changes: cambios });
  if (!r.ok) return false;
  return r.res.every(x => x.ok);
}
function hoy_() { return Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd'); }
function euros_(c) { return (c / 100).toFixed(2).replace('.', ',').replace(/,00$/, '') + ' €'; }
function limpio_(s, max) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, max); }

const CATEGORIAS_ = [
  ['super', /mercadona|lidl|carrefour|dia\b|aldi|super|compra/],
  ['comida', /cafe|bar\b|restaurante|comida|cena|desayuno|almuerzo|tapas|burger|pizza|kebab|mcdonald|telepizza/],
  ['transporte', /bus|metro|tranvia|tren|renfe|taxi|uber|cabify|gasolina|parking|bici/],
  ['suscripciones', /netflix|spotify|hbo|disney|amazon prime|icloud|youtube|chatgpt|claude/],
  ['salud', /farmacia|medico|dentista|fisio/],
  ['estudios', /libro|apuntes|fotocopia|universidad|matricula|curso|academia/],
  ['ocio', /cine|concierto|entrada|fiesta|discoteca|teatro|museo|juego/],
  ['regalos', /regalo|cumple/],
  ['compras', /ropa|zara|zapatillas|amazon|tienda/],
  ['viajes', /hotel|vuelo|avion|ryanair|vueling|airbnb|viaje/],
];
function atajoGasto_(req, d) {
  const f = carpeta_(d, 'money', req.carpeta, 'finanzas');
  if (!f) return 'No tienes ninguna sección de Finanzas. Créala en la app con el botón +.';
  let amt;
  if (typeof req.importe === 'number') amt = Math.round(req.importe * 100);
  else {
    let s = String(req.importe || '').replace(/[^\d.,]/g, '');
    if (s.indexOf(',') >= 0) s = s.replace(/\./g, '').replace(',', '.');
    amt = Math.round(parseFloat(s) * 100);
  }
  if (!(amt > 0 && amt <= 1e9)) return 'No he entendido el importe. Dímelo con números, por ejemplo 4,50.';
  let concepto = limpio_(req.concepto, 60);
  concepto = concepto.charAt(0).toUpperCase() + concepto.slice(1);
  const n = sinAcentos_(concepto), hoy = hoy_();
  // categoría: la de la última vez que apuntaste lo mismo; si no, por palabras; si no, «otros»
  let cat = '';
  const previos = d.entradas.filter(e => e.j.folder === f.id && !e.j.rep && !e.j.inc && n && sinAcentos_(e.j.title) === n).sort((a, b) => (b.j.created || 0) - (a.j.created || 0));
  if (previos.length && previos[0].j.cat) cat = previos[0].j.cat;
  if (!cat) for (const c of CATEGORIAS_) if (c[1].test(n)) { cat = c[0]; break; }
  if (!cat) cat = 'otros';
  const ahora = Date.now();
  const j = { folder: f.id, title: concepto, body: '', pos: 0, created: ahora, updated: ahora, amt: amt, cat: cat, day: hoy };
  if (!guardar_([{ k: 'e:' + nuevoId_(), b: 0, t: ahora, j: j }])) return 'No se ha podido guardar. Inténtalo otra vez.';
  const mes = hoy.slice(0, 7);
  let total = amt;
  for (const e of d.entradas) if (e.j.folder === f.id && !e.j.rep && !e.j.inc && e.j.day && e.j.day.slice(0, 7) === mes && e.j.day <= hoy) total += e.j.amt || 0;
  let t = 'Apuntado: ' + euros_(amt) + (concepto ? ' en ' + concepto : '') + '. Este mes llevas ' + euros_(total) + '.';
  if (f.budget) { const q = f.budget - total; t += q >= 0 ? ' Te quedan ' + euros_(q) + ' del presupuesto.' : ' Te has pasado del presupuesto en ' + euros_(-q) + '.'; }
  return t;
}

function diaClave_(date) { return Utilities.formatDate(date, Session.getScriptTimeZone(), 'yyyyMMdd'); }
function atajoHabito_(req, d) {
  const carpetas = d.items.filter(i => i.kind === 'habits').map(i => i.id);
  const habitos = d.entradas.filter(e => carpetas.indexOf(e.j.folder) >= 0);
  if (!habitos.length) return 'No tienes hábitos todavía. Créalos en la app: botón +, Hábitos.';
  const n = sinAcentos_(req.nombre);
  if (!n) return 'Dime qué hábito quieres marcar.';
  const h = habitos.find(e => sinAcentos_(e.j.title) === n) || habitos.find(e => sinAcentos_(e.j.title).indexOf(n) >= 0) || habitos.find(e => n.indexOf(sinAcentos_(e.j.title)) >= 0);
  if (!h) return 'No encuentro el hábito «' + limpio_(req.nombre, 40) + '». Tus hábitos son: ' + habitos.map(e => e.j.title).join(', ') + '.';
  const hoy = diaClave_(new Date());
  const dias = h.j.hd ? h.j.hd.split(',') : [];
  const ya = dias.indexOf(hoy) >= 0;
  if (!ya) {
    dias.push(hoy); dias.sort();
    const j = Object.assign({}, h.j, { hd: dias.join(','), updated: Date.now() });
    if (!guardar_([{ k: 'e:' + h.id, b: h.ver, t: Date.now(), j: j }])) return 'No se ha podido guardar. Inténtalo otra vez.';
  }
  const set = {}; dias.forEach(x => { set[x] = 1; });
  const goal = h.j.goal || 7;
  let t = (ya ? h.j.title + ' ya estaba marcado hoy.' : h.j.title + ' marcado.');
  if (goal >= 7) {
    let racha = 0; const dd = new Date();
    while (set[diaClave_(dd)]) { racha++; dd.setDate(dd.getDate() - 1); }
    t += racha > 1 ? ' Llevas ' + racha + ' días seguidos.' : ' Primer día de la racha.';
  } else {
    const dd = new Date(); const dow = (Number(Utilities.formatDate(dd, Session.getScriptTimeZone(), 'u')) + 6) % 7;   // 0 = lunes
    let semana = 0; for (let i = 0; i <= dow; i++) { const x = new Date(dd.getTime() - i * 864e5); if (set[diaClave_(x)]) semana++; }
    t += ' Esta semana: ' + semana + ' de ' + goal + '.' + (semana >= goal ? ' Objetivo cumplido.' : '');
  }
  return t;
}

function atajoRecordatorio_(req, d) {
  const f = carpeta_(d, 'list', req.carpeta, 'recordatorios');
  if (!f) return 'No tienes ninguna lista. Créala en la app con el botón +.';
  const lineas = String(req.texto || '').split(/\n|,\s*y\s+|\s+y\s+luego\s+/).map(s => limpio_(s, 300)).filter(Boolean).slice(0, 20);
  if (!lineas.length) return 'Dime qué quieres añadir.';
  const deLista = d.entradas.filter(e => e.j.folder === f.id);
  let min = deLista.reduce((m, e) => Math.min(m, Number(e.j.pos) || 0), Infinity);
  if (!isFinite(min)) min = 1000;
  const ahora = Date.now();
  const cambios = lineas.map((x, i) => ({ k: 'e:' + nuevoId_() + i, b: 0, t: ahora, j: { folder: f.id, title: x, body: '', pos: min - 1000 * (lineas.length - i), created: ahora, updated: ahora } }));
  if (!guardar_(cambios)) return 'No se ha podido guardar. Inténtalo otra vez.';
  const pendientes = deLista.filter(e => !e.j.done).length + lineas.length;
  return (lineas.length === 1 ? 'Añadido a ' + f.name + '.' : 'Añadidas ' + lineas.length + ' cosas a ' + f.name + '.') + ' Tienes ' + pendientes + (pendientes === 1 ? ' pendiente.' : ' pendientes.');
}

function atajoNota_(req, d) {
  const f = carpeta_(d, 'notes', req.carpeta, 'notas');
  if (!f) return 'No tienes ninguna carpeta de notas. Créala en la app con el botón +.';
  const texto = String(req.texto || '').trim().slice(0, 20000);
  if (!texto) return 'La nota está vacía.';
  const ahora = Date.now();
  const j = { folder: f.id, title: limpio_(req.titulo, 120), body: texto, pos: 0, created: ahora, updated: ahora };
  if (!guardar_([{ k: 'e:' + nuevoId_(), b: 0, t: ahora, j: j }])) return 'No se ha podido guardar. Inténtalo otra vez.';
  return 'Nota guardada en ' + f.name + '.';
}

// Lo que queda hoy: eventos de Google Calendar y clases del horario, por orden.
function atajoHoy_(d) {
  const tz = Session.getScriptTimeZone(), ahora = Date.now(), hoy = hoy_();
  const hora = ms => Utilities.formatDate(new Date(ms), tz, 'H:mm');
  const cosas = [];
  let sinCal = false;
  const cal = calendario_({ dias: 1, atras: 0, unis: [] });
  if (cal.ok) {
    for (const e of cal.ev) {
      if (e.all) { if (e.s <= hoy && hoy < e.e) cosas.push({ s: 0, t: e.t + ' (todo el día)' }); continue; }
      if (e.e > ahora && Utilities.formatDate(new Date(e.s), tz, 'yyyy-MM-dd') <= hoy) cosas.push({ s: e.s, t: (e.s > ahora ? 'a las ' + hora(e.s) + ', ' : 'ahora, hasta las ' + hora(e.e) + ', ') + e.t + (e.loc ? ' en ' + e.loc : '') });
    }
  } else sinCal = true;
  const dow = Number(Utilities.formatDate(new Date(), tz, 'u'));   // 1 = lunes
  const unis = d.items.filter(i => i.kind === 'uni').map(i => i.id);
  for (const e of d.entradas) {
    const j = e.j;
    if (j.t !== 'class' || j.dow !== dow || unis.indexOf(j.folder) < 0 || !esDelCuatri_(j) || !/^\d\d:\d\d$/.test(j.hs || '') || !/^\d\d:\d\d$/.test(j.he || '')) continue;
    const s = Utilities.parseDate(hoy + ' ' + j.hs, tz, 'yyyy-MM-dd HH:mm').getTime(), fin = Utilities.parseDate(hoy + ' ' + j.he, tz, 'yyyy-MM-dd HH:mm').getTime();
    if (fin > ahora) cosas.push({ s: s, t: (s > ahora ? 'a las ' + hora(s) + ', ' : 'ahora, hasta las ' + hora(fin) + ', ') + 'clase de ' + j.title + (j.room ? ' en ' + j.room : '') });
  }
  cosas.sort((a, b) => a.s - b.s);
  let t;
  if (!cosas.length) t = 'No te queda nada más hoy.';
  else if (cosas.length === 1) t = 'Hoy te queda una cosa: ' + cosas[0].t + '.';
  else t = 'Hoy te quedan ' + cosas.length + ' cosas: ' + cosas.slice(0, 8).map(c => c.t).join('; ') + '.';
  if (sinCal) t += ' (No he podido leer tu Google Calendar: falta darle permiso desde la hoja.)';
  return t;
}

const DIAS_ = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
const MESES_ = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
// Fecha 'AAAA-MM-DD' de dentro de n días, día de la semana (1 = lunes) y días entre dos fechas.
function diaMas_(n) {
  const tz = Session.getScriptTimeZone();
  const medio = Utilities.parseDate(hoy_() + ' 12:00', tz, 'yyyy-MM-dd HH:mm');
  return Utilities.formatDate(new Date(medio.getTime() + n * 864e5), tz, 'yyyy-MM-dd');
}
function dowDe_(dia) { const p = dia.split('-').map(Number); return ((new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDay() + 6) % 7) + 1; }
function diasEntre_(a, b) { const x = a.split('-').map(Number), y = b.split('-').map(Number); return Math.round((Date.UTC(y[0], y[1] - 1, y[2]) - Date.UTC(x[0], x[1] - 1, x[2])) / 864e5); }
function fechaLarga_(dia) { const p = dia.split('-').map(Number); return 'el ' + DIAS_[dowDe_(dia) - 1] + ' ' + p[2] + ' de ' + MESES_[p[1] - 1]; }
// Cuatrimestre de ahora, con la misma regla que la app: de agosto a enero, el 1.º; de febrero a julio, el 2.º.
// Cada clase guarda su cuatrimestre en «cat» ('1' o '2'); las que no lo tienen son del 1.º.
function cuatriActual_() {
  const m = Number(Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'M'));
  return m >= 2 && m <= 7 ? '2' : '1';
}
function esDelCuatri_(j) { return (j.cat === '2' ? '2' : '1') === cuatriActual_(); }
// Las clases del cuatrimestre de ahora.
function clases_(d) {
  const unis = d.items.filter(i => i.kind === 'uni').map(i => i.id);
  return d.entradas.map(e => e.j).filter(j => j.t === 'class' && unis.indexOf(j.folder) >= 0 && esDelCuatri_(j) && /^\d\d:\d\d$/.test(j.hs || '') && /^\d\d:\d\d$/.test(j.he || ''));
}

// Todo lo de mañana: eventos de Google Calendar y clases del horario, por orden.
function atajoManana_(d) {
  const tz = Session.getScriptTimeZone(), dia = diaMas_(1);
  const hora = ms => Utilities.formatDate(new Date(ms), tz, 'H:mm');
  const cosas = [];
  let sinCal = false;
  const cal = calendario_({ dias: 2, atras: 0, unis: [] });
  if (cal.ok) {
    for (const e of cal.ev) {
      if (e.all) { if (e.s <= dia && dia < e.e) cosas.push({ s: 0, t: e.t + ' (todo el día)' }); continue; }
      if (Utilities.formatDate(new Date(e.s), tz, 'yyyy-MM-dd') === dia) cosas.push({ s: e.s, t: 'a las ' + hora(e.s) + ', ' + e.t + (e.loc ? ' en ' + e.loc : '') });
    }
  } else sinCal = true;
  const dow = dowDe_(dia);
  for (const j of clases_(d)) {
    if (j.dow !== dow) continue;
    const s = Utilities.parseDate(dia + ' ' + j.hs, tz, 'yyyy-MM-dd HH:mm').getTime();
    cosas.push({ s: s, t: 'a las ' + hora(s) + ', clase de ' + j.title + (j.room ? ' en ' + j.room : '') });
  }
  cosas.sort((a, b) => a.s - b.s);
  let t;
  if (!cosas.length) t = 'Mañana no tienes nada apuntado.';
  else if (cosas.length === 1) t = 'Mañana tienes una cosa: ' + cosas[0].t + '.';
  else t = 'Mañana tienes ' + cosas.length + ' cosas: ' + cosas.slice(0, 8).map(c => c.t).join('; ') + '.';
  if (sinCal) t += ' (No he podido leer tu Google Calendar: falta darle permiso desde la hoja.)';
  return t;
}

// La clase que tienes ahora y la siguiente del horario (mira hasta una semana).
function atajoClase_(d) {
  const lista = clases_(d);
  if (!lista.length) return 'No tienes clases en tu horario. Añádelas en la app: Universidad, Horario.';
  const tz = Session.getScriptTimeZone(), ahora = Date.now();
  const hora = ms => Utilities.formatDate(new Date(ms), tz, 'H:mm');
  let actual = null, sig = null;
  for (let n = 0; n <= 7 && !sig; n++) {
    const dia = diaMas_(n), dow = dowDe_(dia);
    const delDia = lista.filter(j => j.dow === dow).map(j => ({ j: j, s: Utilities.parseDate(dia + ' ' + j.hs, tz, 'yyyy-MM-dd HH:mm').getTime(), e: Utilities.parseDate(dia + ' ' + j.he, tz, 'yyyy-MM-dd HH:mm').getTime(), n: n, dia: dia })).sort((a, b) => a.s - b.s);
    for (const c of delDia) {
      if (c.s <= ahora && c.e > ahora) { if (!actual) actual = c; continue; }
      if (c.s > ahora) { sig = c; break; }
    }
  }
  const cuando = c => (c.n === 0 ? 'hoy' : c.n === 1 ? 'mañana' : 'el ' + DIAS_[dowDe_(c.dia) - 1]) + ' a las ' + hora(c.s);
  const sitio = c => (c.j.room ? ', en ' + c.j.room : '');
  let t = '';
  if (actual) t = 'Ahora tienes ' + actual.j.title + sitio(actual) + ', hasta las ' + hora(actual.e) + '. ';
  if (sig) t += (actual ? 'Después, ' : 'Tu próxima clase es ') + sig.j.title + ', ' + cuando(sig) + sitio(sig) + '.';
  else if (!actual) t = 'No tienes más clases esta semana.';
  return t.trim();
}

// Lo siguiente del calendario de la universidad (exámenes y entregas).
function atajoExamen_(d) {
  const uni = d.items.filter(i => i.kind === 'uni')[0];
  if (!uni) return 'No tienes la sección Universidad. Créala en la app con el botón +.';
  const nombre = uni.calName || 'Universidad';
  const cal = calendario_({ dias: 1, atras: 0, unis: [nombre] });
  if (!cal.ok) return 'No he podido leer tu Google Calendar: falta darle permiso desde la hoja.';
  const u = cal.uni[nombre];
  if (!u || !u.found) return 'No encuentro el calendario «' + nombre + '» en tu Google Calendar.';
  const tz = Session.getScriptTimeZone(), hoy = hoy_();
  const diaDe = e => (e.all ? e.s : Utilities.formatDate(new Date(e.s), tz, 'yyyy-MM-dd'));
  const prox = u.ev.filter(e => diaDe(e) >= hoy);
  if (!prox.length) return 'No tienes nada próximo en el calendario «' + u.name + '».';
  const falta = e => { const n = diasEntre_(hoy, diaDe(e)); return n <= 0 ? 'hoy' : n === 1 ? 'mañana' : fechaLarga_(diaDe(e)) + ', dentro de ' + n + ' días'; };
  const hora = e => (e.all ? '' : ' a las ' + Utilities.formatDate(new Date(e.s), tz, 'H:mm'));
  let t = 'Lo siguiente es ' + prox[0].t + ', ' + falta(prox[0]) + hora(prox[0]) + '.';
  if (prox[1]) t += ' Después, ' + prox[1].t + ', ' + falta(prox[1]) + '.';
  return t;
}

// Lo que llevas gastado este mes y lo que queda del presupuesto.
function atajoMes_(req, d) {
  const f = carpeta_(d, 'money', req.carpeta, 'finanzas');
  if (!f) return 'No tienes ninguna sección de Finanzas. Créala en la app con el botón +.';
  const hoy = hoy_(), mes = hoy.slice(0, 7);
  let total = 0, n = 0;
  const porCat = {};
  for (const e of d.entradas) {
    const j = e.j;
    if (j.folder !== f.id || j.rep || j.inc || !j.day || j.day.slice(0, 7) !== mes || j.day > hoy) continue;
    total += j.amt || 0; n++;
    porCat[j.cat || 'otros'] = (porCat[j.cat || 'otros'] || 0) + (j.amt || 0);
  }
  if (!n) return 'Este mes todavía no has apuntado ningún gasto.';
  let t = 'Este mes llevas ' + euros_(total) + ' en ' + n + (n === 1 ? ' gasto.' : ' gastos.');
  const mayor = Object.keys(porCat).sort((a, b) => porCat[b] - porCat[a])[0];
  if (n > 1 && mayor) t += ' Donde más, en ' + mayor.replace('super', 'súper') + ': ' + euros_(porCat[mayor]) + '.';
  if (f.budget) { const q = f.budget - total; t += q >= 0 ? ' Te quedan ' + euros_(q) + ' del presupuesto.' : ' Te has pasado del presupuesto en ' + euros_(-q) + '.'; }
  return t;
}

/* ================= pestaña «añadir» ================= */
// Para meter cosas en la app desde la hoja (a mano o con otra IA) sin tocar «datos»:
// cada fila es una cosa nueva. Cuando un dispositivo se sincroniza (o con el menú
// «Pasar ahora lo de «añadir» a la app»), el servidor la guarda como lo haría la app y
// escribe en «estado» «✓ …» si ha ido bien o «✗ …» con el motivo. Las filas con estado no se repiten.

const BANDEJA = 'añadir';
const AYUDA = 'cómo añadir';
const COLS_B = ['tipo', 'nombre', 'asignatura', 'día', 'hora', 'hasta', 'lugar', 'correo', 'teléfono', 'dónde', 'cuatrimestre', 'importe', 'notas', 'estado'];
const TIPOS_B = ['examen', 'profesor', 'clase', 'apuntes', 'recordatorio', 'gasto', 'nota'];
const AYUDA_FILAS = [
  ['tipo', 'Qué columnas rellenar', 'Qué pasa', 'Ejemplo'],
  ['examen', 'nombre · día (fecha, 18/11/2026; también «hoy» o «mañana») · hora y hasta (opcionales) · lugar · asignatura y notas (opcionales)', 'Se crea en tu Google Calendar de Universidad y sale en «Próximos exámenes» con la cuenta atrás. Si ya hay uno igual ese día, no se repite.', 'nombre: Parcial de Física · día: 18/11/2026 · hora: 10:00 · hasta: 12:00 · lugar: Aula 1.3'],
  ['profesor', 'nombre · asignatura · correo · teléfono · lugar (despacho) · notas (tutorías)', 'Se añade a Profesores. Si ya hay un profesor con ese nombre, se actualizan los datos que pongas.', 'nombre: María López · asignatura: Física · correo: mlopez@us.es · lugar: Edificio L, 2.14'],
  ['clase', 'nombre (asignatura) · día (lunes a viernes) · hora · hasta · lugar (aula) · cuatrimestre (1 o 2; si no se pone, 1)', 'Se añade al horario de ese cuatrimestre, cada semana.', 'nombre: Cálculo · día: martes · hora: 11:00 · hasta: 13:00 · cuatrimestre: 1'],
  ['apuntes', 'nombre (asignatura) · dónde (mamá, papá o mochila)', 'Se añaden a Apuntes. Si ya existen, se cambian de sitio.', 'nombre: Física · dónde: mochila'],
  ['recordatorio', 'nombre (lo que hay que hacer)', 'Se añade a Recordatorios.', 'nombre: Imprimir la práctica 2'],
  ['gasto', 'nombre (concepto) · importe (en euros)', 'Se apunta en Finanzas con fecha de hoy.', 'nombre: Fotocopias · importe: 3,50'],
  ['nota', 'nombre (título) · notas (el texto)', 'Se guarda en Notas.', 'nombre: Ideas TFG · notas: …'],
  ['', '', '', ''],
  ['Reglas', 'Una fila por cosa. Deja «estado» vacío: lo rellena el servidor (✓ añadido o ✗ y el motivo). No edites la pestaña «datos».', 'Pasa a la app la próxima vez que se abra o se sincronice. Para hacerlo ya: menú Mi espacio > Pasar ahora lo de «añadir» a la app.', ''],
];

function prepararBandeja() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(BANDEJA);
  if (!sh) sh = ss.insertSheet(BANDEJA);
  sh.getRange(1, 1, 1, COLS_B.length).setValues([COLS_B]).setFontWeight('bold');
  sh.setFrozenRows(1);
  sh.getRange(2, 1, Math.max(1, sh.getMaxRows() - 1), COLS_B.length).setNumberFormat('@');   // todo como texto: fechas y horas tal cual
  sh.getRange(2, 1, Math.max(1, sh.getMaxRows() - 1), 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(TIPOS_B, true).setAllowInvalid(true).build());
  sh.setColumnWidth(2, 220); sh.setColumnWidth(COLS_B.length, 320);
  let ay = ss.getSheetByName(AYUDA);
  if (!ay) ay = ss.insertSheet(AYUDA);
  ay.clear();
  ay.getRange(1, 1, AYUDA_FILAS.length, 4).setValues(AYUDA_FILAS).setWrap(true).setVerticalAlignment('top');
  ay.getRange(1, 1, 1, 4).setFontWeight('bold');
  ay.setColumnWidth(1, 110); ay.setColumnWidth(2, 380); ay.setColumnWidth(3, 380); ay.setColumnWidth(4, 380);
  SpreadsheetApp.getUi().alert('Pestaña «añadir» lista',
    'Escribe una fila por cosa (examen, profesor, clase, apuntes, recordatorio, gasto o nota). En «cómo añadir» está qué rellenar en cada tipo.\n\n' +
    'Se pasa a la app la próxima vez que se sincronice. Deja «estado» vacío.',
    SpreadsheetApp.getUi().ButtonSet.OK);
}

function pasarBandeja() {
  const r = procesarBandeja_();
  SpreadsheetApp.getUi().alert(r.vistas ? 'Hecho: ' + r.ok + ' de ' + r.vistas + ' filas añadidas. Mira la columna «estado».' : 'No había filas nuevas en «añadir».');
}

// Pasa a la app las filas de «añadir» que aún no tienen estado (como mucho 25 cada vez).
function procesarBandeja_() {
  const out = { vistas: 0, ok: 0 };
  const sh = SpreadsheetApp.getActive().getSheetByName(BANDEJA);
  if (!sh || sh.getLastRow() < 2) return out;
  const lock = LockService.getDocumentLock();   // distinto del de push_: así no se pisan dos sincronizaciones
  if (!lock.tryLock(8000)) return out;
  try {
    const ancho = Math.max(sh.getLastColumn(), COLS_B.length);
    const cab = sh.getRange(1, 1, 1, ancho).getDisplayValues()[0].map(c => sinAcentos_(c).replace(/[^a-z]/g, ''));
    const col = n => cab.indexOf(n);
    const cTipo = col('tipo'), cEstado = col('estado');
    if (cTipo < 0 || cEstado < 0) return out;
    const filas = sh.getRange(2, 1, sh.getLastRow() - 1, ancho).getDisplayValues();
    const tz = Session.getScriptTimeZone();
    for (let r = 0; r < filas.length && out.vistas < 25; r++) {
      const f = filas[r];
      if (!String(f[cTipo]).trim() || String(f[cEstado]).trim()) continue;
      const x = {};
      cab.forEach((n, i) => { if (n) x[n] = String(f[i] == null ? '' : f[i]).trim(); });
      out.vistas++;
      let res;
      try { res = filaBandeja_(x); } catch (e) { res = '✗ Ha fallado: ' + String(e && e.message || e).slice(0, 150); }
      if (res.charAt(0) === '✓') out.ok++;
      sh.getRange(r + 2, cEstado + 1).setValue(res + ' (' + Utilities.formatDate(new Date(), tz, 'dd/MM HH:mm') + ')');
    }
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }
  return out;
}

function filaBandeja_(x) {
  // se acepta en singular o plural, con o sin tilde: «examen», «exámenes», «apunte», «apuntes»…
  const T = sinAcentos_(x.tipo);
  const tipo = T === 'apunte' ? 'apuntes' : TIPOS_B.find(t => T === t || T === t + 's' || T === t + 'es') || T;
  const nombre = limpio_(x.nombre, 120);
  const d = estado_();
  const uni = carpeta_(d, 'uni', '', 'universidad');
  const conUni = f => uni ? f() : '✗ No tienes la sección Universidad. Créala en la app con el botón +.';
  if (tipo === 'examen') return examenBandeja_(x, nombre, uni);
  if (tipo === 'profesor') return conUni(() => profesorBandeja_(x, nombre, d, uni));
  if (tipo === 'clase') return conUni(() => claseBandeja_(x, nombre, d, uni));
  if (tipo === 'apuntes') return conUni(() => apuntesBandeja_(x, nombre, d, uni));
  if (tipo === 'recordatorio') return marca_(atajoRecordatorio_({ texto: nombre }, d), /^Añadid/);
  if (tipo === 'gasto') return marca_(atajoGasto_({ importe: x.importe, concepto: nombre }, d), /^Apuntado/);
  if (tipo === 'nota') return marca_(atajoNota_({ titulo: nombre, texto: x.notas || nombre }, d), /^Nota guardada/);
  return '✗ No conozco el tipo «' + limpio_(x.tipo, 30) + '». Usa: ' + TIPOS_B.join(', ') + '.';
}
function marca_(t, bien) { return (bien.test(t) ? '✓ ' : '✗ ') + t; }

function examenBandeja_(x, nombre, uni) {
  if (!nombre) return '✗ Falta el nombre del examen.';
  const dia = fechaDe_(x.dia);
  if (!dia) return '✗ No entiendo el día. Escríbelo así: 18/11/2026.';
  const hs = horaDe_(x.hora), he = horaDe_(x.hasta);
  if (x.hora && !hs) return '✗ No entiendo la hora. Escríbela así: 10:00.';
  const nombreCal = (uni && uni.calName) || 'Universidad';
  let cal;
  try { cal = buscarCalendario_(calendarios_(), nombreCal); }
  catch (e) { return '✗ Falta el permiso de Google Calendar. En la hoja: menú Mi espacio > 3. Conectar Google Calendar.'; }
  if (!cal) return '✗ No encuentro el calendario «' + nombreCal + '» en tu Google Calendar.';
  const tz = Session.getScriptTimeZone();
  const asig = limpio_(x.asignatura, 80);
  const titulo = asig && sinAcentos_(nombre).indexOf(sinAcentos_(asig)) < 0 ? nombre + ' · ' + asig : nombre;
  const mediodia = Utilities.parseDate(dia + ' 12:00', tz, 'yyyy-MM-dd HH:mm');
  if (cal.getEventsForDay(mediodia).some(e => sinAcentos_(e.getTitle()) === sinAcentos_(titulo))) return '✓ Ya estaba en tu calendario: ' + titulo + ', ' + fechaLarga_(dia) + '.';
  const opc = {};
  if (x.lugar) opc.location = limpio_(x.lugar, 160);
  if (x.notas) opc.description = String(x.notas).slice(0, 2000);
  try {
    if (hs) {
      const ini = Utilities.parseDate(dia + ' ' + hs, tz, 'yyyy-MM-dd HH:mm');
      const fin = he && he > hs ? Utilities.parseDate(dia + ' ' + he, tz, 'yyyy-MM-dd HH:mm') : new Date(ini.getTime() + 2 * 3600e3);
      cal.createEvent(titulo, ini, fin, opc);
    } else cal.createAllDayEvent(titulo, mediodia, opc);
  } catch (e) {
    return '✗ No he podido crearlo en Google Calendar. Da permiso en la hoja: menú Mi espacio > 3. Conectar Google Calendar.';
  }
  CacheService.getScriptCache().put('calv', String(Date.now()), 21600);
  return '✓ Examen añadido a «' + cal.getName() + '»: ' + titulo + ', ' + fechaLarga_(dia) + (hs ? ' a las ' + hs : '') + '.';
}

function profesorBandeja_(x, nombre, d, uni) {
  if (!nombre) return '✗ Falta el nombre del profesor.';
  const ya = d.entradas.find(e => e.j.folder === uni.id && e.j.t === 'prof' && sinAcentos_(e.j.title) === sinAcentos_(nombre));
  const ahora = Date.now();
  const j = ya ? Object.assign({}, ya.j) : { folder: uni.id, t: 'prof', title: nombre, body: '', pos: siguientePos_(d, uni.id), created: ahora };
  const pon = (campo, v, max) => { v = limpio_(v, max); if (v) j[campo] = v; };
  pon('subj', x.asignatura, 120); pon('mail', x.correo, 200); pon('ph', x.telefono, 40); pon('room', x.lugar, 120);
  if (x.notas) j.hours = String(x.notas).slice(0, 600);
  j.updated = ahora;
  if (!guardar_([{ k: 'e:' + (ya ? ya.id : nuevoId_()), b: ya ? ya.ver : 0, t: ahora, j: j }])) return '✗ No se ha podido guardar. Se intentará otra vez si borras el estado.';
  return '✓ ' + (ya ? 'Profesor actualizado: ' : 'Profesor añadido: ') + nombre + (j.mail ? ' (' + j.mail + ')' : '') + '.';
}

const DIAS_SEMANA_ = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes'];
function claseBandeja_(x, nombre, d, uni) {
  if (!nombre) return '✗ Falta la asignatura (columna «nombre»).';
  const n = sinAcentos_(x.dia);
  const dow = /^[1-5]$/.test(n) ? Number(n) : n.length >= 3 ? DIAS_SEMANA_.findIndex(s => s.indexOf(n.slice(0, 3)) === 0) + 1 : 0;
  if (!dow) return '✗ El día de una clase tiene que ser de lunes a viernes.';
  const hs = horaDe_(x.hora), he = horaDe_(x.hasta);
  if (!hs || !he || he <= hs) return '✗ Faltan las horas, o «hasta» no es después de «hora». Escríbelas así: 11:00 y 13:00.';
  const cuat = String(x.cuatrimestre || '').indexOf('2') >= 0 ? '2' : '1';
  const clases = d.entradas.filter(e => e.j.folder === uni.id && e.j.t === 'class');
  if (clases.some(e => sinAcentos_(e.j.title) === sinAcentos_(nombre) && e.j.dow === dow && e.j.hs === hs && (e.j.cat === '2' ? '2' : '1') === cuat)) return '✓ Esa clase ya estaba en el horario.';
  const misma = clases.find(e => sinAcentos_(e.j.title) === sinAcentos_(nombre) && e.j.col);   // mismo color que el resto de esa asignatura
  const ahora = Date.now();
  const j = { folder: uni.id, t: 'class', title: nombre.slice(0, 80), body: String(x.notas || '').slice(0, 2000), pos: 0, created: ahora, updated: ahora, dow: dow, hs: hs, he: he, cat: cuat };
  if (x.lugar) j.room = limpio_(x.lugar, 120);
  if (misma) j.col = misma.j.col;
  if (!guardar_([{ k: 'e:' + nuevoId_(), b: 0, t: ahora, j: j }])) return '✗ No se ha podido guardar. Se intentará otra vez si borras el estado.';
  return '✓ Clase añadida: ' + nombre + ', los ' + DIAS_[dow - 1] + ' de ' + hs + ' a ' + he + ' (' + cuat + '.º cuatrimestre).';
}

function apuntesBandeja_(x, nombre, d, uni) {
  if (!nombre) return '✗ Falta la asignatura (columna «nombre»).';
  const w = sinAcentos_(x.donde);
  const sitio = /mama|madre/.test(w) ? 'mama' : /papa|padre/.test(w) ? 'papa' : /mochila/.test(w) ? 'mochila' : '';
  if (w && !sitio) return '✗ «dónde» tiene que ser mamá, papá o mochila.';
  const ya = d.entradas.find(e => e.j.folder === uni.id && e.j.t === 'apunte' && sinAcentos_(e.j.title) === sinAcentos_(nombre));
  const ahora = Date.now();
  const j = ya ? Object.assign({}, ya.j) : { folder: uni.id, t: 'apunte', title: nombre.slice(0, 80), body: '', pos: siguientePos_(d, uni.id), created: ahora };
  j.cat = sitio || j.cat || 'mochila';
  j.updated = ahora;
  if (!guardar_([{ k: 'e:' + (ya ? ya.id : nuevoId_()), b: ya ? ya.ver : 0, t: ahora, j: j }])) return '✗ No se ha podido guardar. Se intentará otra vez si borras el estado.';
  const lugar = { mama: 'casa de mamá', papa: 'casa de papá', mochila: 'la mochila' }[j.cat];
  return '✓ ' + (ya ? 'Apuntes movidos: ' : 'Apuntes añadidos: ') + nombre + ', en ' + lugar + '.';
}

function siguientePos_(d, fid) { let m = 0; for (const e of d.entradas) if (e.j.folder === fid && Number(e.j.pos) > m) m = Number(e.j.pos); return m + 1000; }

// 'AAAA-MM-DD' a partir de «18/11/2026», «18/11», «2026-11-18», «hoy», «mañana» o «pasado mañana».
function fechaDe_(v) {
  const s = sinAcentos_(v);
  if (!s) return '';
  if (s === 'hoy') return diaMas_(0);
  if (s === 'manana') return diaMas_(1);
  if (s === 'pasado manana') return diaMas_(2);
  let y, m, dd, r;
  if ((r = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s))) { y = +r[1]; m = +r[2]; dd = +r[3]; }
  else if ((r = /^(\d{1,2})[\/.\-](\d{1,2})(?:[\/.\-](\d{2}|\d{4}))?$/.exec(s))) {
    dd = +r[1]; m = +r[2];
    const hoy = hoy_();
    y = r[3] ? (r[3].length === 2 ? 2000 + Number(r[3]) : Number(r[3])) : Number(hoy.slice(0, 4));
    if (!r[3] && y + '-' + String(m).padStart(2, '0') + '-' + String(dd).padStart(2, '0') < hoy) y++;   // «18/1» en noviembre = enero que viene
  } else return '';
  const f = new Date(Date.UTC(y, m - 1, dd));
  if (f.getUTCFullYear() !== y || f.getUTCMonth() !== m - 1 || f.getUTCDate() !== dd) return '';
  return y + '-' + String(m).padStart(2, '0') + '-' + String(dd).padStart(2, '0');
}
// 'HH:MM' a partir de «10:00», «10.30», «10h», «10».
function horaDe_(v) {
  const r = /^(\d{1,2})(?:[:.h](\d{2}))?\s*h?$/.exec(String(v || '').trim().toLowerCase());
  if (!r || +r[1] > 23 || +(r[2] || 0) > 59) return '';
  return String(r[1]).padStart(2, '0') + ':' + (r[2] || '00');
}

function construir_(k, rev, ver, editado, del, j, json) {
  let carpeta = '', titulo = '';
  if (k === 'app') titulo = 'Pantalla de inicio';
  else if (j) {
    carpeta = String(j.folder || '');
    titulo = String(j.title || '').trim() || String(j.body || '').trim().split('\n')[0];
    if (j.amt) titulo = (titulo || 'Movimiento') + ' · ' + (j.amt / 100).toFixed(2) + ' €';
  }
  const fila = ['~' + k, rev, ver, editado, del ? '1' : '', legible_(carpeta), legible_(titulo)];
  for (let i = 0; i < json.length; i += TROZO) fila.push('~' + json.slice(i, i + TROZO));
  if (fila.length < COL_DATOS) fila.push('');
  return fila;
}

function leer_(sh) {
  const n = sh.getLastRow();
  if (n < 2) return [];
  const vals = sh.getRange(2, 1, n - 1, Math.max(sh.getLastColumn(), COL_DATOS)).getValues();
  const out = [];
  for (let r = 0; r < vals.length; r++) {
    const fila = vals[r];
    const k = String(fila[0] || '').replace(/^~/, '');
    if (!k) continue;
    let json = '';
    for (let c = COL_DATOS - 1; c < fila.length; c++) {
      const v = String(fila[c] || '');
      if (!v) break;
      json += v.charAt(0) === '~' ? v.slice(1) : v;
    }
    out.push({
      k: k, row: r + 2, rev: Number(fila[1]) || 0, ver: Number(fila[2]) || 0,
      del: String(fila[4]) === '1', json: json,
      leer: { folder: String(fila[5] || '').replace(/^'/, ''), title: String(fila[6] || '').replace(/^'/, '') },
    });
  }
  return out;
}

function hoja_() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(HOJA);
  if (!sh) {
    sh = ss.insertSheet(HOJA);
    sh.getRange(1, 1, 1, CABECERA.length).setValues([CABECERA]).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.getRange(1, 1, sh.getMaxRows(), sh.getMaxColumns()).setNumberFormat('@');
    sh.setColumnWidth(COL_DATOS, 300);
  }
  return sh;
}

// Columnas solo para leer: evita que Sheets tome el texto como una fórmula.
function legible_(s) {
  s = String(s || '').replace(/\s+/g, ' ').slice(0, 120);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function salida_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
