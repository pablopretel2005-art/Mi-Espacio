# Construye nuevo/index.html: el index.html de siempre (el motor) + la capa nueva (build/v3.css y build/v3.js)
import re, sys
src = open('index.html').read()
css = (open('build/v3.css').read() + open('build/formularios.css').read() + open('build/faro.css').read() + open('build/transiciones.css').read()).replace('IMGROOT', '..')
import datetime
js = open('build/v3.js').read().replace('/* FORMULARIOS */', open('build/formularios.js').read()).replace('IMGROOT', '..').replace('VERSIONTAG', datetime.datetime.utcnow().strftime('%d-%m %H:%M'))
# el lector de PDF se carga aparte, solo al usarlo; la marca cambia con cada versión para que no se quede una copia vieja
import hashlib
lv = hashlib.sha1(open('lector/lector.js', 'rb').read() + open('lector/lector.css', 'rb').read() + open('lector/foto.js', 'rb').read()).hexdigest()[:8]
assert all(x in js for x in ('/*ARCHIVOS*/', '/*LAMPARA*/', '/*FARO*/', '/*TRANSICIONES*/'))
js = js.replace('/*TRANSICIONES*/', open('build/transiciones.js').read())
js = js.replace('/*LAMPARA*/', open('build/lampara.js').read())
js = js.replace('/*FARO*/', open('build/faro.js').read())
js = js.replace('/*ARCHIVOS*/', open('build/archivos.js').read().replace('IMGROOT', '..').replace('LECTORV', lv))
s = src
def rep(a, b, n=1):
    global s
    assert a in s, 'no encuentro: ' + a[:70]
    s = s.replace(a, b, n)
# barra de estado siempre negra y app a pantalla completa (el marco negro arriba)
rep("if (t === 'claro' || (t === 'auto' && matchMedia('(prefers-color-scheme: light)').matches)) {", "if (false) {")
rep('<title>Mi espacio</title>', '<title>Mi espacio</title>\n<meta name="robots" content="noindex">\n<meta http-equiv="Cache-Control" content="no-cache">')
rep('<link rel="apple-touch-icon" id="appleIcon" href="icon-180.png">', '<link rel="apple-touch-icon" id="appleIcon" href="../icon-180.png">')
rep('<link rel="icon" type="image/png" id="favIcon" href="icon-192.png">', '<link rel="icon" type="image/png" id="favIcon" href="../icon-192.png">')
rep('<link rel="manifest" href="manifest.webmanifest">\n', '')
rep('</style>\n</head>', '</style>\n<style id="v3">\n' + css + '\n</style>\n</head>')
# enganches con el motor
rep("function render(){\n  if (Drag.active) return;\n  renderHome();\n  if (S.folder) renderFolder();\n}", "function render(){\n  if (Drag.active) return;\n  renderHome();\n  if (S.folder) renderFolder();\n  if (V3) V3.render();\n}")
rep("  renderHome();\n  const back = G.back; G.back = null;", "  renderHome();\n  if (V3) V3.folderClosed();\n  const back = G.back; G.back = null;")
rep("  Split.off(); renderDock();\n  scheduleRender();\n}", "  Split.off(); renderDock();\n  scheduleRender();\n  if (V3) V3.noteClosed();\n}")
rep("cat: Editor.sub || '' };\n      S.entries.set(e.id, e);", "cat: Editor.sub || '', ...(V3 && V3.newNote ? V3.newNote() : {}) };\n      S.entries.set(e.id, e);")
rep("function startEditing(scope){\n  if (!canWrite()) return;", "function startEditing(scope){\n  if (!canWrite()) return;\n  if (V3 && V3.edit(scope)) return;")
rep("function renderFolder(){\n", "function renderFolder(){\n  if (V3) V3.render();\n  if (V3 && !V3.isOld()) { if ((S.home.items[S.folder] || {}).kind !== 'notes' || !S.entries.has(S.sub)) S.sub = ''; return; }   // no se ve: no se dibuja\n")
# el grupo (carpeta con varias secciones) se cierra: vuelve a la app nueva
# el inicio y la barra antiguos no se ven nunca: no se dibujan. La carpeta antigua, solo cuando está delante.
rep("let lastHome = '';\nfunction renderHome(){\n", "let lastHome = '';\nfunction renderHome(){\n  if (V3) { if (G.id) renderGroup(); return; }\n")
rep("const folderEntries = fid => [...S.entries.values()].filter(e => e.folder === fid);", "const folderEntries = fid => (V3 && V3.ents(fid)) || [...S.entries.values()].filter(e => e.folder === fid);")
# al llegar cambios de la hoja, lo que no ha cambiado se queda como está (antes se copiaba y repasaba todo cada vez)
rep("function subEntries(){\n", "const LIMPIA = new WeakMap();   // entrada ya repasada → dato de la hoja del que salió\nfunction subEntries(){\n")
rep("m.set(d.id, cleanEntry(d.id, d.data())); }\n    const prefix", "const v = S.entries.get(d.id); if (v && d.j && LIMPIA.get(v) === d.j) { m.set(d.id, v); continue; } const e = cleanEntry(d.id, d.data()); if (d.j) LIMPIA.set(e, d.j); m.set(d.id, e); }\n    const prefix")
rep("docs.push({ id: k.slice(2), exists: true, data: () => clone(j) })", "docs.push({ id: k.slice(2), exists: true, j, data: () => clone(j) })")
# si la hoja contesta «nada nuevo» (cada 20 s), se apunta solo la hora, sin volver a guardar la copia entera
rep("    this.saveCache();\n    if (!r.same || !wasReady) this.emit();", "    if (r.same && wasReady) ls.set(K_HOJA + '.at', this.lastOk); else this.saveCache();\n    if (!r.same || !wasReady) this.emit();")
rep("this.lastOk = Number(c.at) || 0;", "this.lastOk = Math.max(Number(c.at) || 0, Number(ls.get(K_HOJA + '.at')) || 0);")
# los faros no cuelgan de ninguna sección: al restaurar una copia se conservan
rep("|| !home.items[raw.folder]) continue;", "|| !(home.items[raw.folder] || raw.folder === 'faros')) continue;")
rep("\nboot();\n})();", "\n" + js + "\nboot();\n})();")
# archivos: al salir se borran también sus copias, y al eliminar una sección los suyos van a la papelera de Drive
rep("  location.reload();\n}\n\n/* ================= vista del inicio", "  if (V3) await Promise.race([V3.archOlvida(), new Promise(r => setTimeout(r, 3000))]);\n  location.reload();\n}\n\n/* ================= vista del inicio")
rep("  for (const e of folderEntries(id)) { S.entries.delete(e.id);", "  for (const e of folderEntries(id)) { if (V3) V3.archFuera(e); S.entries.delete(e.id);")
rep("`También se borrará lo que tiene dentro (${n}). No se puede deshacer.`", "`También se borrará lo que tiene dentro (${n}). No se puede deshacer.${folderEntries(id).some(e => /^(pdf|img|doc):/.test(e.src || '')) ? ' Las fotos y los archivos van a la papelera de tu Drive, donde siguen 30 días.' : ''}`")
rep("No se borra ninguna nota.`", "No se borra nada de lo de dentro.`")
if '--prueba' in sys.argv: s = s.replace('const PRUEBA = false;', 'const PRUEBA = true;'); s = s.replace("  return { home: cleanHome(home), entries };", open('build/demo.js').read() + "  return { home: cleanHome(home), entries };", 1).replace("cals: [], uni: {} }; Cal.state", "cals: ['Universidad'], uni: { Universidad: { found: true, name: 'Universidad', ev: [['1cControl Auto', 21], ['Estructural', 28], ['Entrega Elasticidad', 2]].sort((a, b) => a[1] - b[1]).map(([t, n]) => ({ t, all: true, s: ymd(addDays(new Date(), n)), e: ymd(addDays(new Date(), n + 1)), loc: n === 21 ? 'Aula 1.3' : '' })) } } }; Cal.state", 1)
out = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith('--') else 'nuevo/index.html'
open(out, 'w').write(s)
# copia para abrir sin internet (build/sw.js). La marca sale de las imágenes y la letra: si cambian, se vuelven a bajar.
if '--prueba' not in sys.argv:
    import glob, hashlib, json, os
    fijos = sorted(glob.glob('img/**/*.webp', recursive=True) + glob.glob('fuentes/*.woff2'))
    h = hashlib.sha1()
    for f in fijos: h.update(f.encode() + open(f, 'rb').read())
    basico = ['../' + f for f in fijos if not f.startswith(('img/iconos/color/', 'img/fondos/')) and not re.match(r'img/telas/.*-(movil|ordenador)\.webp', f) and 'latin-ext' not in f]   # los iconos de colores y los fondos nítidos se guardan al verlos
    open(os.path.join(os.path.dirname(out) or '.', 'sw.js'), 'w').write(open('build/sw.js').read().replace("'MARCA'", repr(h.hexdigest()[:8])).replace('LISTA', json.dumps(basico)))
print('ok', out, len(s))
