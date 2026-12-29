/* ---------- archivos: PDF, fotos y lo demás ---------- */
// El archivo vive en el Drive de Pablo (carpeta «Mi espacio»). Aquí se apunta como un enlace normal (t:'link') con src = 'pdf:<id de Drive>:<bytes>':
// (las fotos, 'img:<id>:<bytes>:<extensión>'; cualquier otro archivo, 'doc:…'). Así la versión antigua lo entiende y lo abre en Drive, sin tocarla. Al abrirlo se queda una copia en el aparato (IndexedDB).
const ARCH_TROZO = 4 * 1024 * 1024, ARCH_MAX = 100 * 1024 * 1024, ARCH_COPIAS = 300 * 1024 * 1024;   // el trozo tiene que ser múltiplo de 256 KB (lo pide Drive)
const archDe = e => { const m = e && e.t === 'link' && /^(pdf|img|doc):([\w-]{10,100}):(\d+)(?::(\w{1,8}))?$/.exec(e.src || ''); return m ? { clase: m[1], id: m[2], bytes: +m[3], ext: m[1] === 'pdf' ? 'pdf' : m[4] || '' } : null; };
const archIc = a => a.clase === 'img' ? 'foto' : 'doc';
const archTipo = a => a.clase === 'img' ? 'Foto' : a.clase === 'pdf' ? 'PDF' : a.ext ? a.ext.toUpperCase() : 'Archivo';
const FOTOS = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', heic: 'image/heic', heif: 'image/heif', avif: 'image/avif' };
// Qué es un archivo del aparato: { clase, ext, nombre sin extensión }
function archMira(f){
  const m = /^(.*?)(?:\.(\w{1,8}))?$/s.exec(f.name || ''), porTipo = Object.keys(FOTOS).find(k => FOTOS[k] === f.type) || (f.type === 'application/pdf' ? 'pdf' : '');
  const ext = (m && m[2] || porTipo).toLowerCase();
  return { clase: ext === 'pdf' ? 'pdf' : FOTOS[ext] ? 'img' : 'doc', ext, nombre: (m ? m[1] : f.name).replace(/\s+/g, ' ').trim().slice(0, 200) };
}
const archPeso = b => b < 1e6 ? Math.max(1, Math.round(b / 1e3)) + ' KB' : (b / 1e6).toLocaleString('es-ES', { maximumFractionDigits: b < 1e7 ? 1 : 0 }) + ' MB';
const archSube = new Map();   // subidas en marcha: clave → { nombre, n, p }
let lectorMod = null, lectorOn = null, archN = 0;
const lecCss = async () => { if (!document.querySelector('#lecCss')) await new Promise((ok, mal) => { const l = document.createElement('link'); l.id = 'lecCss'; l.rel = 'stylesheet'; l.href = 'IMGROOT/lector/lector.css?v=LECTORV'; l.onload = ok; l.onerror = () => { l.remove(); mal(new Error('css')); }; document.head.append(l); }); };
const lector = () => lectorMod || (lectorMod = (async () => {
  await lecCss(); const m = await import('IMGROOT/lector/lector.js?v=LECTORV'); m.precargar().catch(() => {}); return m;
})().catch(e => { lectorMod = null; throw e; }));

// copias en el aparato
const archBD = () => new Promise((ok, mal) => { const r = indexedDB.open('miespacio.archivos', 1); r.onupgradeneeded = () => r.result.createObjectStore('a', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error); });
async function archCopia(modo, f){
  let bd; try { bd = await archBD(); return await new Promise((ok, mal) => { const t = bd.transaction('a', modo); let v; f(t.objectStore('a'), x => { v = x; }); t.oncomplete = () => ok(v); t.onerror = t.onabort = () => mal(t.error); }); }
  catch (e) { return null; } finally { if (bd) bd.close(); }
}
const archLee = id => archCopia('readwrite', (s, da) => { const r = s.get(id); r.onsuccess = () => { if (r.result) { da(r.result.d); s.put({ ...r.result, t: Date.now() }); } }; });
const archQuita = id => archCopia('readwrite', s => { s.delete(id); });
async function archPon(id, d){
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  await archCopia('readwrite', s => { s.put({ id, d, n: d.byteLength, t: Date.now() }); });
  // si pasa del tope, se van las que hace más que no se abren (en Drive siguen)
  await archCopia('readwrite', s => { const l = []; s.openCursor().onsuccess = ev => { const c = ev.target.result; if (c) { l.push([c.value.id, c.value.n, c.value.t]); c.continue(); return; } let n = 0; l.sort((a, b) => b[2] - a[2]).forEach(([k, b]) => { n += b; if (n > ARCH_COPIAS && k !== id) s.delete(k); }); }; });
}

// servidor
const ARCH_ERR = { op: 'Falta actualizar el servidor de tu hoja para guardar archivos', drive: 'Falta conectar Google Drive desde el menú de tu hoja', no_esta: 'Ese archivo ya no está en tu Drive', red: 'Sin conexión. Inténtalo otra vez', auth: 'Vuelve a entrar con tu contraseña', no_pdf: 'Ese archivo no es un PDF', viejo: 'Falta actualizar el servidor de tu hoja para guardar fotos y otros archivos', grande: 'Pesa demasiado: el máximo son 100 MB', caducada: 'La subida ha tardado demasiado. Pulsa Guardar otra vez', lleno: 'No queda espacio en tu Google Drive', local: 'Disponible en la versión conectada a tu hoja' };
const archMsg = e => ARCH_ERR[e && e.code] || 'Algo ha fallado. Inténtalo otra vez';
async function archPide(accion, o = {}){
  if (S.mode !== 'remote' || P.db !== SS) throw { code: 'local' };
  return SS.check(await SS.request({ op: 'archivo', accion, token: SS.token(), ...o }, { timeout: 120000 }));
}
const archEspera = ms => new Promise(r => setTimeout(r, ms));
const archB64 = b => new Promise((ok, mal) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = () => mal({ code: 'leer' }); r.readAsDataURL(b); });
const archBytes = s => { if (Uint8Array.fromBase64) return Uint8Array.fromBase64(s); const t = atob(s), u = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); return u; };
async function archSubir(f, nombre, tipo, avance){
  const { sub } = await archPide('empezar', { nombre, bytes: f.size, tipo });
  let de = 0, fallos = 0;
  for (;;) {
    let r;
    try { r = await archPide('trozo', { sub, desde: de, datos: await archB64(f.slice(de, de + ARCH_TROZO)) }); }
    catch (e) {
      if (e.code === 'no_pdf' && tipo !== 'application/pdf') throw { code: 'viejo' };   // el servidor de antes solo admite PDF
      if (!['red', 'servidor', 'respuesta'].includes(e.code) || ++fallos > 4) throw e;
      await archEspera(1200 * fallos);
      // puede que el trozo llegara y se perdiera solo la respuesta: se pregunta por dónde va
      try { r = await archPide('sigue', { sub }); } catch (x) { if (x.code !== 'red') throw x; continue; }
    }
    if (r.id) { avance(1); return r.id; }
    if (r.hasta > de) fallos = 0; else if (++fallos > 4) throw { code: 'servidor' };
    de = r.hasta; avance(de / f.size);
  }
}
async function archBajar(a, avance){
  const out = new Uint8Array(a.bytes), n = Math.ceil(a.bytes / ARCH_TROZO); let sig = 0, van = 0;
  const uno = async () => {
    while (sig < n) {
      const de = sig++ * ARCH_TROZO, cuantos = Math.min(ARCH_TROZO, a.bytes - de);
      for (let k = 1; ; k++) {
        try { const u = archBytes((await archPide('bajar', { id: a.id, desde: de, cuantos })).datos); if (u.length !== cuantos) throw { code: 'servidor' }; out.set(u, de); break; }
        catch (e) { if (!['red', 'servidor', 'respuesta'].includes(e.code) || k > 3) { sig = n; throw e; } await archEspera(1000 * k); }
      }
      avance(++van / n);
    }
  };
  await Promise.all([uno(), uno(), uno()]);
  return out;
}

// pantalla
// Lo suelto de una asignatura (sin carpeta). Sin asignatura solo salen los PDF y los enlaces hechos aquí, no los de la app antigua.
const archLista = n => { const u = ofKind('uni')[0]; return u ? ents(u.id).filter(e => e.t === 'link' && !effSub(e) && sk(e.subj) === sk(n) && (n || archDe(e) || e.src === 'enlace')).sort((a, b) => b.created - a.created) : []; };
// Lo que hay en una carpeta, todo junto: notas, PDF y enlaces
const cosasIn = (fid, sub) => { const l = notesIn(fid, sub); return sub || (S.home.items[fid] || {}).kind === 'notes' ? [...l, ...ents(fid).filter(e => e.t === 'link' && effSub(e) === sub)].sort((a, b) => (b.rep || 0) - (a.rep || 0) || b.updated - a.updated) : l; };
function cuantas(l){
  const n = l.length; if (!n) return 'Vacía';
  const uno = f => l.every(f), p = (a, b) => n + ' ' + (n === 1 ? a : b);
  return uno(e => !e.t) ? p('nota', 'notas') : uno(e => (archDe(e) || {}).clase === 'pdf') ? n + ' PDF' : uno(e => (archDe(e) || {}).clase === 'img') ? p('foto', 'fotos') : uno(archDe) ? p('archivo', 'archivos') : uno(e => e.t === 'link' && !archDe(e)) ? p('enlace', 'enlaces') : p('cosa', 'cosas');
}
const enlaceDe = e => { try { return new URL(e.url).hostname.replace(/^www\./, ''); } catch (x) { return e.url; } };
const cosaCard = e => e.t !== 'link' ? noteCard(e) : `<button type="button" class="qnote qcosa qp" data-ent="${esc(e.id)}"><span class="qini">${ic(archDe(e) ? archIc(archDe(e)) : 'enlace')}</span><span class="qg"><span class="qcot">${esc(e.title || 'Documento')}</span><span class="qs13 qell" style="display:block">${archDe(e) ? archTipo(archDe(e)) + ' · ' + archPeso(archDe(e).bytes) : 'Enlace · ' + esc(enlaceDe(e))}</span></span><span class="qs13 qcof">${cuando(ymd(new Date(e.updated)))}${dots(e.id)}</span></button>`;
const archFila = e => !archDe(e) ? `<div class="qrow qarow"><button type="button" class="qp qabtn" data-ent="${esc(e.id)}"><span class="qini">${ic('enlace')}</span><span class="qg"><span class="qt15 qell" style="display:block">${esc(e.title)}</span><span class="qs13 qell" style="display:block">${esc(enlaceDe(e))}</span></span></button><button type="button" class="qmore" data-more="${esc(e.id)}" aria-label="Opciones de ${esc(e.title)}">${ic('more')}</button></div>` : `<div class="qrow qarow"><button type="button" class="qp qabtn" data-arch="${esc(e.id)}"><span class="qini">${ic(archIc(archDe(e)))}</span><span class="qg"><span class="qt15 qell" style="display:block">${esc(e.title || 'Documento')}</span><span class="qs13" style="display:block">${archPeso(archDe(e).bytes)} · ${esc(cuando(ymd(new Date(e.created))).toLowerCase())}</span></span></button><button type="button" class="qmore" data-archm="${esc(e.id)}" aria-label="Opciones de ${esc(e.title)}">${ic('more')}</button></div>`;
const archSubF = l => l.map(([k, x]) => `<div class="qrow"><span class="qini">${ic('up')}</span><span class="qg"><span class="qt15 qell" style="display:block">${esc(x.nombre)}</span><span class="qs13" style="display:block" data-archp="${k}">${archPor(x.p)}</span></span></div>`).join('');
// Lo que se está guardando en una carpeta (en la asignatura sale en su tarjeta «Archivos»)
const archSubidas = (f, c) => { const l = c || (S.home.items[f] || {}).kind === 'notes' ? [...archSube].filter(([, x]) => x.f === f && x.c === (c || '')) : []; return l.length ? `<div class="qrows" style="margin-bottom:8px">${archSubF(l)}</div>` : ''; };
function archCard(n){
  const l = archLista(n), s = [...archSube].filter(([, x]) => !x.c && (S.home.items[x.f] || {}).kind === 'uni' && sk(x.n) === sk(n));
  return `<div class="qcard"><div class="qlbl"><span class="qwt"><img src="${im('iconos/bandeja')}" alt="">Archivos</span><span>${l.length || ''}</span></div><div class="qrows">${archSubF(s)}${l.map(archFila).join('')}${n ? `<button type="button" class="qrow qp qghost" data-archn="${esc(n)}">${ic('plus')}PDF u otro archivo</button>` : ''}</div></div>`;
}
const archPor = p => p < 1 ? `Guardando… ${Math.floor(p * 100)} %` : 'Terminando…';
const archEn = (tipos, varios) => {
  const i = document.createElement('input'); i.type = 'file'; if (tipos) i.accept = tipos; i.multiple = varios; i.hidden = true; root.append(i);
  i.addEventListener('change', () => { const l = [...i.files], d = i.donde; i.value = ''; if (l.length) archLlega(l, d); }); return i;
};
const archInF = archEn('image/*', true), archInA = archEn('', true);
// donde = { f: sección, c: carpeta, n: asignatura }
function archElige(donde, fotos){ const i = fotos ? archInF : archInA; i.donde = donde; lecCss().catch(() => {}); if (!fotos) lector().catch(() => {}); i.click(); }
// Un PDF suelto se ve antes de guardarlo; lo demás, a la hoja con su nombre
function archLlega(l, d){ if (l.length === 1 && archMira(l[0]).clase === 'pdf') archVer(l[0], d); else archHoja(l, d); }
function archHoja(l, d){
  if (!canWrite()) { toast('Ahora no se puede guardar', 'cloud-off'); return; }
  const M = l.map(archMira), fotos = M.every(m => m.clase === 'img'), uno = l.length === 1, urls = [];
  const que = uno ? (fotos ? 'foto' : 'archivo') : l.length + (fotos ? ' fotos' : ' archivos');
  const mini = (f, m) => { if (m.clase !== 'img') return `<span class="qfmi">${ic('doc')}</span>`; const u = URL.createObjectURL(f); urls.push(u); return `<span class="qfmi">${ic('foto')}<img src="${u}" alt="" onerror="this.remove()"></span>`; };
  const pide = fotos || uno;   // varios archivos sueltos se quedan con su nombre
  const el = sheet(`<div class="qgrab"></div><div class="qshh"><button type="button" data-x="1">Cancelar</button><b>Guardar ${que}</b><button type="button" class="qgo" data-ok="1">Guardar</button></div>
  <div class="qfmin">${l.slice(0, 12).map((f, i) => mini(f, M[i])).join('')}${l.length > 12 ? `<span class="qfmi">+${l.length - 12}</span>` : ''}</div>
  ${pide ? `<input class="qfield" id="qfN" maxlength="180" autocomplete="off" aria-label="Nombre" placeholder="${fotos ? 'Nombre, por ejemplo «DNI»' : 'Nombre'}" value="${fotos ? '' : esc(M[0].nombre)}">` : `<div class="qrows">${l.map((f, i) => `<div class="qrow"><span class="qg qt15 qell">${esc(f.name)}</span><span class="qs13" style="margin:0">${archPeso(f.size)}</span></div>`).join('')}</div>`}
  <p class="qs13" style="margin:12px 6px 0">Se guarda${uno ? '' : 'n'} en «${esc(archSitio(d))}» y en tu Google Drive.</p>`);
  const ok = () => {
    if (!canWrite()) return; const base = pide ? el.querySelector('#qfN').value.replace(/\s+/g, ' ').trim() || (fotos ? 'Foto' : M[0].nombre || 'Archivo') : '';
    closeSheet(); vib(); archVarios(l.map((f, i) => ({ f, m: M[i], nombre: !pide ? M[i].nombre || 'Archivo' : uno ? base : `${base} ${i + 1}` })), d);
  };
  el.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; if (b.dataset.x) closeSheet(); if (b.dataset.ok) ok(); });
  el.addEventListener('keydown', ev => { if (ev.key === 'Enter' && ev.target.id === 'qfN') { ev.preventDefault(); ok(); } });
  setTimeout(() => urls.forEach(u => URL.revokeObjectURL(u)), 60000);
  if (pide && !matchMedia('(pointer:coarse)').matches) el.querySelector('#qfN').focus();
}
const archSitio = d => (S.entries.get(d.c) || {}).title || d.n || (S.home.items[d.f] || {}).name || 'Mi espacio';
async function archVarios(l, d){
  let van = 0;
  for (const x of l) { if (await archGuarda(x.f, x.nombre, x.m, d, () => {}, l.length > 1)) van++; else break; }   // de una en una; si una falla, el aviso ya dice por qué
  if (l.length > 1 && van) toast(van === l.length ? `${van} guardados en ${archSitio(d)}` : `Solo se han guardado ${van} de ${l.length}`, van === l.length ? 'check' : 'x');
}
async function archLector(o){
  if (lectorOn) return; lectorOn = {};
  try { lectorOn = (await lector()).abrir({ en: $q('#qf'), alCerrar: () => { lectorOn = null; }, ...o }); }
  catch (e) { lectorOn = null; toast('No se ha podido abrir el lector. Mira la conexión', 'x'); }
}
// Un PDF del aparato: solo se ve. Se guarda si Pablo pulsa «Guardar».
function archVer(f, d){
  const m = archMira(f), nombre = m.nombre || 'Documento';
  archLector({ datos: async () => new Uint8Array(await f.arrayBuffer()), nombre, sub: 'Sin guardar', guardado: false, alGuardar: pon => archGuarda(f, nombre, m, d, pon) });
}
async function archGuarda(f, nombre, m, d, pon, calla){
  if (!S.home.items[d.f] || !canWrite()) return false;
  if (f.size > ARCH_MAX) { toast('Pesa demasiado: el máximo son 100 MB', 'x'); return false; }
  if (!f.size) { toast('Ese archivo está vacío', 'x'); return false; }
  const k = 'a' + ++archN, x = { nombre, ...d, p: 0 }; archSube.set(k, x); borde(k, true); refresh(); pon(archPor(0), 0);
  const tipo = m.clase === 'pdf' ? 'application/pdf' : FOTOS[m.ext] || f.type || 'application/octet-stream';
  try {
    const id = await archSubir(f, nombre + (m.ext ? '.' + m.ext : ''), tipo, p => { x.p = p; pon(archPor(p), p); const t = $q(`[data-archp="${k}"]`); if (t) t.textContent = archPor(p); });
    const c = S.entries.get(d.c), fo = c ? c.folder : d.f;   // si mientras subía se ha movido la carpeta, va con ella; si ya no hay sección, no se guarda
    const e = S.home.items[fo] && mkEntry({ folder: fo, t: 'link', title: nombre, subj: d.n || '', cat: c ? d.c : '', url: `https://drive.google.com/file/d/${id}/view`, src: `${m.clase}:${id}:${f.size}${m.clase === 'pdf' || !m.ext ? '' : ':' + m.ext}` });
    if (!e) { archPide('borrar', { id }).catch(() => {}); toast('No se ha guardado: esa sección ya no existe', 'x'); return false; }
    if (m.clase !== 'doc') f.arrayBuffer().then(b => archPon(id, b)).catch(() => {});
    if (!calla) { vib([14, 60, 24]); toast('Guardado en ' + archSitio(d), 'check'); } return true;
  } catch (e) { toast(archMsg(e), 'x'); return false; }
  finally { archSube.delete(k); borde(k, false); refresh(); }
}
window.addEventListener('beforeunload', ev => { if (archSube.size) ev.preventDefault(); });
async function archTrae(a, pon){   // la copia del aparato o, si no está, la de Drive
  const c = await archLee(a.id); if (c && c.byteLength === a.bytes) return new Uint8Array(c);
  pon('Descargando…'); borde('baja', true);
  try { const d = await archBajar(a, p => pon(`Descargando… ${Math.round(p * 100)} %`)); await archPon(a.id, d.slice().buffer); return d; }
  catch (x) { throw { aviso: archMsg(x) }; }
  finally { borde('baja', false); }
}
function archAbre(id){
  const e = S.entries.get(id), a = archDe(e); if (!a) return; vib();
  if (a.clase === 'doc') { window.open(e.url, '_blank', 'noopener'); return; }   // Word y demás: los enseña Drive
  const sitio = (S.entries.get(effSub(e)) || {}).title || e.subj;
  if (a.clase === 'img') { archFoto(e, sitio); return; }
  archLector({ nombre: e.title || 'Documento', sub: sitio, guardado: true, datos: pon => archTrae(a, pon) });
}
async function archFoto(e, sitio){
  if (lectorOn) return; lectorOn = {};
  const l = ents(e.folder).filter(x => (archDe(x) || {}).clase === 'img' && effSub(x) === effSub(e) && sk(x.subj) === sk(e.subj)).sort((a, b) => a.created - b.created);
  try {
    const [m] = await Promise.all([import('IMGROOT/lector/foto.js?v=LECTORV'), lecCss()]);
    lectorOn = m.ver({ en: $q('#qf'), i: l.indexOf(e), alCerrar: () => { lectorOn = null; }, lista: l.map(x => { const a = archDe(x); return { nombre: x.title || 'Foto', sub: sitio, archivo: (x.title || 'Foto').replace(/[\\/:*?"<>|]/g, '-') + '.' + (a.ext || 'jpg'), datos: async pon => new Blob([await archTrae(a, pon)], { type: FOTOS[a.ext] || 'image/jpeg' }) }; }) });
  } catch (x) { lectorOn = null; toast('No se ha podido abrir la foto. Mira la conexión', 'x'); }
}
// Al eliminar una sección entera, lo suyo va también a la papelera de Drive
function archFuera(e){ const a = archDe(e); if (!a) return; archQuita(a.id); archPide('borrar', { id: a.id }).catch(() => {}); }
// Al salir de este dispositivo no se queda ninguna copia de los archivos
const archOlvida = () => archCopia('readwrite', s => { s.clear(); });
function archMenu(id, btn){
  const e = S.entries.get(id), a = archDe(e); if (!a) return; vib([22]);
  popover(btn, [{ t: 'Abrir', i: 'right', run: () => archAbre(id) }, { t: 'Cambiar el nombre', i: 'edit', run: () => archNombre(id) }, { t: 'Mover a…', i: 'folder', run: () => moverA(id) }, { t: 'Ver en Drive', i: 'ext', run: () => window.open(e.url, '_blank', 'noopener') }, { t: 'Eliminar', i: 'trash', red: true, run: () => archBorra(id) }]);
}
function archNombre(id){
  const e = S.entries.get(id), a = archDe(e); if (!a || !canWrite()) return;
  const el = sheet(`<div class="qgrab"></div><div class="qshh"><button type="button" data-x="1">Cancelar</button><b>Nombre del archivo</b><button type="button" class="qgo" data-ok="1">Guardar</button></div><input class="qfield" id="qaN" maxlength="200" autocomplete="off" aria-label="Nombre del archivo" value="${esc(e.title)}">`);
  const i = el.querySelector('#qaN'), ok = () => { const n = i.value.replace(/\s+/g, ' ').trim(); if (!n || !canWrite()) return; closeSheet(); e.title = n; e.updated = Date.now(); saveEntry(e); scheduleRender(); refresh(); archPide('nombre', { id: a.id, nombre: n + (a.ext ? '.' + a.ext : '') }).catch(() => {}); };
  el.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; if (b.dataset.x) closeSheet(); if (b.dataset.ok) ok(); });
  i.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); ok(); } }); i.focus(); i.select();
}
async function archBorra(id){
  const e = S.entries.get(id), a = archDe(e); if (!a || !canWrite()) return;
  if (!await confirmDialog({ title: `¿Eliminar «${e.title.slice(0, 40)}»?`, message: 'Va a la papelera de tu Drive. Allí puedes recuperarlo durante 30 días.' })) return;
  try { await archPide('borrar', { id: a.id }); } catch (x) { if (x.code !== 'no_esta') { toast(archMsg(x), 'x'); return; } }
  archQuita(a.id); S.entries.delete(id); removeEntryDoc(id); scheduleRender(); refresh(); toast('Eliminado', 'trash-2');
}
root.addEventListener('click', ev => {
  const b = ev.target.closest('[data-arch],[data-archm],[data-archn]'); if (!b) return; const d = b.dataset;
  if (d.archm) archMenu(d.archm, b); else if (d.arch) archAbre(d.arch); else { vib(); archElige({ f: ofKind('uni')[0].id, c: '', n: d.archn }); }
});


/* ---------- carpetas que lo mezclan todo ---------- */
const meterBtn = (f, c, s) => `<button type="button" class="qbtn alt qp" data-act="meter" data-f="${esc(f)}" data-c="${esc(c || '')}" data-s="${esc(s || '')}" style="height:44px">${ic('plus')}Añadir</button>`;
function meter(btn, f, c, s, nota){
  vib();
  popover(btn, [...(nota ? [{ t: 'Nota', i: 'edit', run: () => newNoteIn(f, c, s) }] : []), { t: 'Fotos', i: 'foto', run: () => archElige({ f, c, n: s }, true) }, { t: 'PDF u otro archivo', i: 'doc', run: () => archElige({ f, c, n: s }) }, { t: 'Enlace', i: 'enlace', run: () => enlaceForm({ f, c, s }) }, { t: 'Carpeta', i: 'folder', run: () => nuevaCarpeta(f, c, s) }]);
}
function enlaceForm({ f, c = '', s = '', id = '' }){
  if (!canWrite()) return; const e = id && S.entries.get(id);
  const el = sheet(`<div class="qgrab"></div><div class="qshh"><button type="button" data-x="1">Cancelar</button><b>${e ? 'Editar enlace' : 'Nuevo enlace'}</b><button type="button" class="qgo" data-ok="1">Guardar</button></div><div class="qstack"><input class="qfield" id="qlU" type="url" inputmode="url" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off" maxlength="2000" placeholder="Dirección de la página" aria-label="Dirección de la página" value="${esc(e ? e.url : '')}"><input class="qfield" id="qlN" maxlength="200" autocomplete="off" placeholder="Nombre (si quieres)" aria-label="Nombre" value="${esc(e ? e.title : '')}"></div><p class="qs13" id="qlE" role="alert" style="margin:10px 6px 0;color:var(--qdanger)" hidden>Esa dirección no parece una página web.</p>`);
  const U = el.querySelector('#qlU'), N = el.querySelector('#qlN');
  const ok = () => {
    let u = U.value.trim(); if (u && !/^[a-z][\w+.-]*:/i.test(u)) u = 'https://' + u; u = safeUrl(u); let web = ''; try { const x = new URL(u); if (/^https?:$/.test(x.protocol) && x.hostname.includes('.')) web = x.href; } catch (x) {}
    if (!web) { el.querySelector('#qlE').hidden = false; U.focus(); return; }
    if (!canWrite()) return; const t = N.value.replace(/\s+/g, ' ').trim() || enlaceDe({ url: web });
    closeSheet();
    if (e) { e.url = web; e.title = t; e.updated = Date.now(); saveEntry(e); scheduleRender(); } else if (!mkEntry({ folder: f, t: 'link', title: t, url: web, src: 'enlace', cat: c, subj: s })) return;
    refresh(); vib([22]); toast('Enlace guardado', 'check');
  };
  el.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; if (b.dataset.x) closeSheet(); if (b.dataset.ok) ok(); });
  el.addEventListener('input', () => { el.querySelector('#qlE').hidden = true; });
  el.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); if (ev.target === U && !N.value) N.focus(); else ok(); } });
  U.focus();
}
function enlaceMenu(id, btn){
  const e = S.entries.get(id);
  popover(btn, [{ t: 'Abrir', i: 'ext', run: () => openEnt(id) }, { t: 'Editar', i: 'edit', run: () => enlaceForm({ id }) }, { t: 'Mover a…', i: 'folder', run: () => moverA(id) }, { t: 'Copiar enlace', i: 'copy', run: () => copyAndTell(e.url, 'Enlace copiado') }, { t: 'Eliminar', i: 'trash', red: true, run: async () => {
    if (!canWrite() || !await confirmDialog({ title: `¿Eliminar «${e.title.slice(0, 40)}»?`, message: 'Se quita el enlace; la página no cambia.' })) return;
    if (!canWrite() || !S.entries.has(id)) return; S.entries.delete(id); removeEntryDoc(id); scheduleRender(); refresh(); toast('Eliminado', 'trash-2');
  } }]);
}
