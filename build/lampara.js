/* ================= LÁMPARA ================= */
// La luz de una lámpara que cae sobre el fondo, como si la app estuviera encima de una mesa. Se calcula una sola vez
// (al encender, o al cambiar de fondo, de modo o de tamaño) y queda como una imagen fija: encendida no gasta nada.
// Una segunda capa (`.qlvelo`) entibia lo que queda cerca de la lámpara y deja en penumbra lo que está lejos.
const K_LAMP = 'miespacio.lampara.v1';
const K_LESC = 'miespacio.lampara.escena.v1', ESCENAS = [['salon', 'Salón'], ['rincon', 'Rincón'], ['mesilla', 'Mesilla']];
const lampEsc = () => { const k = lsG(K_LESC, 'rincon'); return ESCENAS.some(e => e[0] === k) ? k : 'rincon'; };
const lampOn = () => lsG(K_LAMP, false) === true;
const LAMP_FS = `precision highp float;
uniform sampler2D t; uniform vec2 res, marco, orig; uniform vec3 f0, f1, cerca, lejos, cuarto; uniform vec2 g0, g1; uniform float expo, velo, claro;
float lum(vec2 u){ return dot(texture2D(t, u).rgb, vec3(.3, .59, .11)); }
float azar(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float foco(vec3 f, vec2 g, vec2 p, vec3 n){                          // g: radio del charco de luz y fuerza
  vec3 l = vec3(f.xy - p, f.z); float d2 = dot(l, l), d = length(p - f.xy); l /= sqrt(d2);
  float cae = max(dot(n, l), 0.) * pow(f.z * f.z / d2, .7);          // la luz se pierde con la distancia
  float cono = 1. - smoothstep(g.x * .6, g.x * 1.16, d);             // hasta donde deja la pantalla de la lámpara
  return g.y * cae * (.12 + .88 * cono);
}
void main(){
  vec2 px = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y), u = px / res, e = 1. / res;
  vec2 p = u * marco - orig;                                         // sitio dentro del marco, en px de pantalla
  vec3 c = pow(mix(texture2D(t, u).rgb, vec3(.965), velo), vec3(2.2));
  vec2 g = vec2(lum(u + vec2(e.x, 0.)) - lum(u - vec2(e.x, 0.)), lum(u + vec2(0., e.y)) - lum(u - vec2(0., e.y)));
  vec3 n = normalize(vec3(-g * 1.6, 1.));                            // la veta y el hilo cogen la luz de lado
  float luz = foco(f0, g0, p, n) + foco(f1, g1, p, n);
  vec3 calida = mix(lejos, cerca, clamp(luz * 1.6, 0., 1.));
  vec3 o = c * (calida * luz * mix(1., .95, claro) + cuarto) * expo;
  o = mix(o, o / (1. + o * .55), 1. - claro);                        // sin quemar lo más cercano
  gl_FragColor = vec4(pow(o, vec3(1. / 2.2)) + (azar(gl_FragCoord.xy) - .5) / 170., 1.);   // grano mínimo: sin escalones
}`;
const lampBox = document.createElement('div'); lampBox.className = 'qtela qlamp';
const lampVelo = document.createElement('div'); lampVelo.className = 'qlvelo';
$q('.qvelo').after(lampBox); $q('#qf').append(lampVelo);
let lampK = '', lampPide = 0;

// Tres maneras de alumbrar. Las lámparas quedan fuera de la pantalla: x, y y alto sobre la mesa, radio del charco y fuerza.
// «cuarto» es lo que rebota en la habitación, en oscuro y en claro; «fondo», la penumbra sobre las tarjetas lejanas; «sombra», hacia dónde caen.
function lampSitio(w, h){
  const u = Math.sqrt(w * h), d = isDesk(), e = lampEsc(), foco = (x, y, alto, radio, f) => ({ x: x * w, y: y * h, alto: alto * u, radio: radio * u, f });
  if (e === 'salon') return { focos: d ? [foco(.2, -.1, .34, .62, .95), foco(1.03, .2, .34, .66, 1)] : [foco(-.1, .1, .38, .66, .8), foco(1.1, .3, .38, .74, .95)], cerca: [1, .7, .34], lejos: [1, .44, .13], cuarto: [[.052, .034, .024], [.44, .36, .27]], fondo: [.4, .24], sombra: [-4, 24] };
  if (e === 'mesilla') return { focos: d ? [foco(1.02, .62, .24, .56, .95), foco(.42, -.06, .22, .46, .8)] : [foco(1.06, .6, .26, .6, .9), foco(.2, -.04, .24, .5, .8)], cerca: [1, .84, .62], lejos: [1, .66, .4], cuarto: [[.085, .074, .068], [.56, .52, .47]], fondo: [.24, .14], sombra: [-10, 16] };
  return { focos: [d ? foco(.76, -.06, .36, .7, 1.12) : foco(.84, -.03, .42, .8, 1.05), foco(0, 0, 1, 1, 0)], cerca: [1, .75, .44], lejos: [1, .5, .2], cuarto: [[.024, .031, .048], [.33, .34, .37]], fondo: [.36, .24], sombra: [-14, 24] };
}
function lampDibuja(img, f, dk){
  const fr = $q('#qf').getBoundingClientRect(), w = lampBox.offsetWidth, h = lampBox.offsetHeight; if (!w || !h || !img.naturalWidth) return null;
  const nit = document.documentElement.classList.contains('qnit'), esc = nit ? Math.min(window.devicePixelRatio || 1, 2, 2560 / Math.max(w, h)) : .5;   // desenfocado no hace falta más
  const W = Math.round(w * esc), H = Math.round(h * esc), lienzo = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const base = lienzo(), b = base.getContext('2d'), k = Math.max(W / img.naturalWidth, H / img.naturalHeight), iw = img.naturalWidth * k, ih = img.naturalHeight * k;
  b.imageSmoothingQuality = 'high'; b.drawImage(img, (W - iw) / 2, (H - ih) / 2, iw, ih);
  const m = document.createElement('canvas'); m.width = m.height = 8; const mx = m.getContext('2d'); mx.drawImage(img, 0, 0, 8, 8);
  const px = mx.getImageData(0, 0, 8, 8).data; let med = 0; for (let i = 0; i < px.length; i += 4) med += (px[i] * .3 + px[i + 1] * .59 + px[i + 2] * .11) / 255; med = Math.pow(med / 64, 2.2);
  const c3 = lienzo(), gl = c3.getContext('webgl', { alpha: false, preserveDrawingBuffer: true, antialias: false }); if (!gl) return null;
  const pr = gl.createProgram(); [[gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, LAMP_FS]].forEach(([tipo, src]) => { const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(pr, s); });
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr); gl.viewport(0, 0, W, H);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, base);
  [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([a, v]) => gl.texParameteri(gl.TEXTURE_2D, a, v));
  const u = (n, ...v) => gl['uniform' + v.length + 'f'](gl.getUniformLocation(pr, n), ...v), s = lampSitio(fr.width, fr.height), n = nitido(f);
  s.focos.forEach((l, i) => { u('f' + i, l.x, l.y, l.alto); u('g' + i, l.radio, l.f); }); u('cerca', ...s.cerca); u('lejos', ...s.lejos); u('cuarto', ...s.cuarto[dk ? 0 : 1]);
  u('res', W, H); u('marco', w, h); u('orig', -lampBox.offsetLeft, -lampBox.offsetTop);
  u('claro', dk ? 0 : 1); u('velo', dk ? 0 : n ? n.sc * .86 : .3); u('expo', dk ? .62 * Math.pow(med, -.62) : 1.1);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  const fin = lienzo(); fin.getContext('2d').drawImage(c3, 0, 0);   // copia fija: el iPhone puede vaciar un lienzo de WebGL en segundo plano
  const ex = gl.getExtension('WEBGL_lose_context'); if (ex) ex.loseContext();
  return fin;
}
// La misma luz sobre las tarjetas: tibia cerca de cada lámpara y penumbra donde no llega ninguna
function lampTono(s, dk, h, w, al){
  const W = 160, H = Math.max(40, Math.round(W * al / w)), k = w / W, c = document.createElement('canvas'); c.width = W; c.height = H;   // pequeño: es solo luz difusa y se estira
  const x = c.getContext('2d'), im = x.createImageData(W, H), o = im.data, suave = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
  const tibia = s.cerca.map(v => 255 * Math.pow(v, .62)), fria = dk ? [6, 6, 10] : [58, 38, 22], T = dk ? .15 : .24, F = s.fondo[dk ? 0 : 1];
  for (let i = 0, j = 0; j < H; j++) for (let q = 0; q < W; q++, i += 4) {
    let nada = 1; for (const l of s.focos) if (l.f) nada *= suave(.25 * l.radio, 1.75 * l.radio, Math.hypot((q + .5) * k - l.x, (j + .5) * k - l.y));
    const luz = 1 - nada, t = T * Math.pow(luz, 1.4), f = F * nada, a = t + f * (1 - t);
    for (let n = 0; n < 3; n++) o[i + n] = (tibia[n] * t + fria[n] * f * (1 - t)) / (a || 1);
    o[i + 3] = a * 255;
  }
  x.putImageData(im, 0, 0); lampVelo.replaceChildren(c);
  h.style.setProperty('--lsx', s.sombra[0] + 'px'); h.style.setProperty('--lsy', s.sombra[1] + 'px');
}
// Pone la luz al día. Se llama al cambiar algo; si nada ha cambiado, no hace nada.
function lampara(){
  const on = lampOn(), h = document.documentElement;
  if (!on) { lampPide++; h.classList.remove('qlampon'); return; }
  const fr = $q('#qf').getBoundingClientRect(), k = [lookK, Math.round(fr.width), Math.round(fr.height), window.devicePixelRatio, lampEsc()].join();
  if (k === lampK) { h.classList.add('qlampon'); return; }
  const yo = ++lampPide, dk = dark(), f = fondoDe(look(), dk), i = new Image(); i.src = fondoSrc;
  i.decode().catch(() => {}).then(() => {
    if (yo !== lampPide) return;
    let c = null; try { c = lampDibuja(i, f, dk); } catch (e) { console.warn(e); }
    if (c) lampBox.replaceChildren(c); else lampBox.replaceChildren();   // sin WebGL queda solo la capa de luz
    lampTono(lampSitio(fr.width, fr.height), dk, h, fr.width, fr.height);
    lampK = k; requestAnimationFrame(() => { if (yo === lampPide) h.classList.add('qlampon'); });
  });
}
function lampCambia(){ lsS(K_LAMP, !lampOn()); vib([14]); lampara(); refresh(); }
// Las pantallas del motor (notas en el móvil) llevan su propio fondo detrás: se les pone la misma luz.
function lampVieja(){ const b = $q('#qbg'), c = lampBox.firstChild; b.replaceChildren(); if (isDesk() || !lampOn() || !c) return; const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; o.getContext('2d').drawImage(c, 0, 0); b.append(o); }
const lampIco = `<svg class="ni" viewBox="0 0 24 24" aria-hidden="true"><path class="qlp" d="M8.6 3.5h6.8l3.1 8.2h-13z"/><path d="M12 11.7v7.6M8.4 20.5h7.2"/></svg>`;
const lampBtn = cls => { const on = lampOn(), t = on ? 'Apagar la lámpara' : 'Encender la lámpara'; return `<button type="button" class="qlb qp ${cls} ${on ? 'on' : ''}" data-act="lampara" aria-pressed="${on}" aria-label="Lámpara" title="${t}">${lampIco}</button>`; };
let lampT = 0; window.addEventListener('resize', () => { if (!lampOn()) return; clearTimeout(lampT); lampT = setTimeout(lampara, 160); });
