/* Visor de fotos de Mi espacio. Usa lector.css. Se carga solo al abrir una foto.
 *   ver({ en, lista: [{ nombre, sub, datos(pon) → Blob }], i, drive, alCerrar });
 * Pellizcar, rueda o doble toque: acercar. Deslizar o flechas: la foto de al lado. */
const ICO = { atras: '<path d="m15 18-6-6 6-6"/>', sig: '<path d="m9 18 6-6-6-6"/>', copia: '<path d="M12 15V3m0 0L7.5 7.5M12 3l4.5 4.5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>' };
const ico = n => `<svg class="li" viewBox="0 0 24 24" aria-hidden="true">${ICO[n]}</svg>`;
const lim = (v, a, b) => Math.min(b, Math.max(a, v));

export function ver({ en, lista, i = 0, alCerrar }){
  const el = document.createElement('section');
  el.className = 'lec lec-foto'; el.tabIndex = -1; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Foto');
  el.innerHTML = `<div class="lec-fz"><img alt="" draggable="false" hidden></div>
    <div class="lec-msg" role="status"><div>Abriendo…</div></div>
    <div class="lec-top"><button type="button" class="lec-rb" data-a="cerrar" aria-label="Volver">${ico('atras')}</button><div class="lec-tt"><b></b><span></span></div><div class="lec-sp"></div><button type="button" class="lec-rb" data-a="copia" aria-label="Enviar o guardar una copia" hidden>${ico('copia')}</button></div>
    <div class="lec-bot" ${lista.length > 1 ? '' : 'hidden'}><button type="button" data-a="ant" aria-label="Foto anterior">${ico('atras')}</button><span class="lec-n"></span><button type="button" data-a="sig" aria-label="Foto siguiente">${ico('sig')}</button></div>`;
  const $ = s => el.querySelector(s), caja = $('.lec-fz'), img = $('img'), msg = $('.lec-msg');
  let vivo = true, turno = 0, url = '', blob = null, z = 1, x = 0, y = 0, toque = 0;
  const antes = document.activeElement;
  en.append(el); el.getBoundingClientRect(); el.classList.add('on'); el.focus({ preventScroll: true });

  // la foto no puede irse más allá de su borde
  function pinta(suave){
    const w = caja.clientWidth, h = caja.clientHeight, e = Math.min(w / (img.naturalWidth || 1), h / (img.naturalHeight || 1));
    const mx = Math.max(0, (img.naturalWidth * e * z - w) / 2), my = Math.max(0, (img.naturalHeight * e * z - h) / 2);
    if (z > 1) { x = lim(x, -mx, mx); y = lim(y, -my, my); } else y = 0;
    img.style.transition = suave ? 'transform .28s cubic-bezier(.22,1,.36,1)' : 'none';
    img.style.transform = `translate(${x}px,${y}px) scale(${z})`;
  }
  function acerca(nz, px, py, suave){   // el punto que tocas se queda bajo el dedo
    const r = caja.getBoundingClientRect(), cx = px - r.left - r.width / 2, cy = py - r.top - r.height / 2, a = z;
    z = lim(nz, 1, 6); x = cx - (cx - x) * z / a; y = cy - (cy - y) * z / a; if (z === 1) x = y = 0; pinta(suave);
  }
  function suelta(){ if (url) URL.revokeObjectURL(url); url = ''; blob = null; }
  async function pon(n){
    i = n; const yo = ++turno, f = lista[i];
    $('.lec-tt b').textContent = f.nombre; $('.lec-tt span').textContent = f.sub || ''; $('.lec-tt span').hidden = !f.sub;
    $('.lec-n').textContent = `${i + 1} de ${lista.length}`; $('[data-a=ant]').disabled = !i; $('[data-a=sig]').disabled = i === lista.length - 1;
    img.hidden = true; $('[data-a=copia]').hidden = true; msg.hidden = false; msg.firstChild.textContent = 'Abriendo…'; z = 1; x = y = 0; pinta(); suelta();
    try {
      const b = await f.datos(t => { if (vivo && yo === turno) msg.firstChild.textContent = t; });
      if (!vivo || yo !== turno) return;
      blob = b; url = URL.createObjectURL(b); $('[data-a=copia]').hidden = false;
      img.src = url; img.alt = f.nombre;
      try { await img.decode(); } catch { throw { aviso: 'Este navegador no sabe enseñar este tipo de foto. Con el botón de arriba puedes guardar una copia' }; }
      if (!vivo || yo !== turno) return;
      msg.hidden = true; img.hidden = false; pinta();
    } catch (e) { if (vivo && yo === turno) msg.firstChild.replaceChildren(Object.assign(document.createElement('b'), { textContent: 'No se puede abrir' }), (e?.aviso || 'Algo ha fallado. Inténtalo otra vez') + '.'); }
  }
  const pasa = d => { if (lista[i + d]) pon(i + d); else { x = 0; pinta(true); } };
  async function copia(){
    if (!blob) return; const f = new File([blob], lista[i].archivo, { type: blob.type });
    if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch {} return; }
    const a = document.createElement('a'); a.href = url; a.download = f.name; a.click();
  }
  el.addEventListener('click', e => { const a = e.target.closest('[data-a]')?.dataset.a; if (a === 'cerrar') cerrar(); else if (a === 'ant') pasa(-1); else if (a === 'sig') pasa(1); else if (a === 'copia') copia(); });

  const dedos = new Map(); let ini = null;
  const mide = () => { const [a, b] = [...dedos.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
  const empieza = () => { const p = [...dedos.values()][0]; ini = dedos.size > 1 ? { ...mide(), z } : p ? { px: p.x, py: p.y, x, y, z, t: performance.now() } : null; };
  caja.addEventListener('pointerdown', e => { if (e.button) return; caja.setPointerCapture(e.pointerId); dedos.set(e.pointerId, { x: e.clientX, y: e.clientY }); empieza(); });
  caja.addEventListener('pointermove', e => {
    if (!dedos.has(e.pointerId) || img.hidden) return; dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (dedos.size > 1) { const m = mide(); acerca(ini.z * m.d / ini.d, m.x, m.y); }
    else { x = ini.x + e.clientX - ini.px; if (z > 1) y = ini.y + e.clientY - ini.py; pinta(); }
  });
  const fin = e => {
    if (!dedos.delete(e.pointerId)) return; const a = ini; empieza(); if (dedos.size || !a || a.t === undefined) return;
    const dx = e.clientX - a.px, dy = e.clientY - a.py;
    if (e.type === 'pointerup' && Math.hypot(dx, dy) < 8) { const t = performance.now(); if (t - toque < 320) { toque = 0; acerca(z > 1 ? 1 : 2.5, e.clientX, e.clientY, true); } else toque = t; return; }
    if (z === 1) { if (e.type === 'pointerup' && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) pasa(dx < 0 ? 1 : -1); else { x = 0; pinta(true); } }
  };
  caja.addEventListener('pointerup', fin); caja.addEventListener('pointercancel', fin);
  caja.addEventListener('wheel', e => { e.preventDefault(); if (!img.hidden) acerca(z * Math.exp(-e.deltaY * .002), e.clientX, e.clientY); }, { passive: false });
  function tecla(e){
    if (!vivo) return; const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cerrar(); } else if (d) { e.preventDefault(); e.stopPropagation(); pasa(d); }
  }
  // lo de dentro no llega a la app de debajo
  for (const t of ['click', 'pointerdown', 'contextmenu', 'touchstart', 'touchmove', 'touchend', 'touchcancel', 'keydown']) el.addEventListener(t, e => e.stopPropagation(), { passive: true });
  document.addEventListener('keydown', tecla, true);
  const ro = new ResizeObserver(() => pinta()); ro.observe(caja);
  function cerrar(){
    if (!vivo) return; vivo = false; document.removeEventListener('keydown', tecla, true); ro.disconnect(); el.classList.remove('on');
    setTimeout(() => { el.remove(); suelta(); }, 300);
    antes?.focus?.({ preventScroll: true }); alCerrar?.();
  }
  pon(i);
  return { cerrar };
}
