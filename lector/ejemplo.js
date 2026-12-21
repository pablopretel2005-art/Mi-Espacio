/* PDF de ejemplo, fabricados aquí mismo para probar el lector. No forma parte de la app. */
const esc = s => s.replace(/[\\()]/g, '\\$&').replace(/[^\x20-\x7e]/g, c => '\\' + ({ '·': 0xb7, '«': 0xab, '»': 0xbb, '−': 0x96, '–': 0x96, '•': 0x95, '€': 0x80 }[c] || c.charCodeAt(0)).toString(8).padStart(3, '0'));
function fabrica(paginas, enlaces = {}){
  const o = []; const pon = s => (o.push(s), o.length);
  pon('<</Type/Catalog/Pages 2 0 R>>'); pon('');
  const f = ['Helvetica', 'Helvetica-Bold', 'Symbol', 'Times-Italic'].map(n => pon(`<</Type/Font/Subtype/Type1/BaseFont/${n}${n === 'Symbol' ? '' : '/Encoding/WinAnsiEncoding'}>>`));
  const base = o.length, hijos = paginas.map((_, i) => base + i * 2 + 1);
  paginas.forEach((c, i) => {
    const an = (enlaces[i] || []).map(([r, d]) => `<</Type/Annot/Subtype/Link/Border[0 0 0]/Rect[${r.join(' ')}]${typeof d === 'number' ? `/Dest[${hijos[d]} 0 R/Fit]` : `/A<</S/URI/URI(${d})>>`}>>`).join('');
    pon(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Contents ${base + i * 2 + 2} 0 R/Resources<</Font<<${f.map((n, k) => `/F${k + 1} ${n} 0 R`).join('')}>>>>${an ? `/Annots[${an}]` : ''}>>`);
    pon(`<</Length ${c.length}>>\nstream\n${c}\nendstream`);
  });
  o[1] = `<</Type/Pages/Count ${paginas.length}/Kids[${hijos.map(h => h + ' 0 R').join(' ')}]>>`;
  const t = ['%PDF-1.4\n']; let n = t[0].length; const pos = [];
  o.forEach((s, i) => { pos.push(n); const x = `${i + 1} 0 obj\n${s}\nendobj\n`; t.push(x); n += x.length; });
  t.push(`xref\n0 ${o.length + 1}\n0000000000 65535 f \n${pos.map(p => String(p).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size ${o.length + 1}/Root 1 0 R>>\nstartxref\n${n}\n%%EOF`);
  return new TextEncoder().encode(t.join(''));
}
/* «{w}» escribe la letra griega de esa tecla (w = omega) */
const T = (x, y, tam, s, f = 1, col = '.12 .12 .13') => `BT ${col} rg ${x} ${y} Td ${s.split(/(\{.*?\})/).filter(Boolean).map(p => p[0] === '{' ? `/F3 ${tam} Tf (${p.slice(1, -1)}) Tj` : `/F${f} ${tam} Tf (${esc(p)}) Tj`).join(' ')} ET\n`;
const parte = (s, n) => { const l = ['']; for (const w of s.split(' ')) { if ((l.at(-1) + ' ' + w).replace(/[{}]/g, '').length > n) l.push(w); else l[l.length - 1] += (l.at(-1) ? ' ' : '') + w; } return l; };
const GRIS = '.45 .45 .48', AZUL = '.13 .40 .87';
const parrafo = (x, y, s, n = 84) => parte(s, n).map((l, i) => T(x, y - i * 18, 12, l)).join('');
const pie = (i, t) => `.85 .85 .87 RG .7 w 60 62 m 535 62 l S\n` + T(60, 44, 9, t, 1, GRIS) + T(520, 44, 9, String(i), 1, GRIS);

function grafica(x, y, an, al, f, lo, hi, paso, tit, uni, asint){
  let s = T(x, y + al + 14, 12, tit, 2), px = d => x + an * (d + 2) / 4, py = v => y + al * (v - lo) / (hi - lo);
  for (let d = -2; d < 2; d++) for (let k = 1; k < 10; k++) s += `${k === 1 ? '.72 .72 .75' : '.9 .9 .92'} RG .5 w ${px(d + Math.log10(k)).toFixed(1)} ${y} m ${px(d + Math.log10(k)).toFixed(1)} ${y + al} l S\n`;
  for (let v = lo; v <= hi; v += paso) s += `.82 .82 .85 RG .5 w ${x} ${py(v).toFixed(1)} m ${x + an} ${py(v).toFixed(1)} l S\n` + T(x - 36, py(v) - 3, 9, (v < 0 ? '−' : '') + Math.abs(v) + uni, 1, GRIS);
  ['0,01', '0,1', '1', '10', '100'].forEach((t, i) => { s += T(px(i - 2) - 6, y - 14, 9, t, 1, GRIS); });
  if (asint) s += `.95 .55 .25 RG 1.3 w [5 4] 0 d ${asint.map(([d, v], i) => `${px(d).toFixed(1)} ${py(v).toFixed(1)} ${i ? 'l' : 'm'}`).join(' ')} S [] 0 d\n`;
  let c = ''; for (let i = 0; i <= 160; i++) { const d = -2 + i / 40; c += `${px(d).toFixed(2)} ${py(f(10 ** d)).toFixed(2)} ${i ? 'l' : 'm'} `; }
  return s + `${AZUL} RG 2.2 w ${c}S\n`;
}
export function apuntes(){
  const db = w => -10 * Math.log10(1 + w * w), fa = w => -Math.atan(w) * 180 / Math.PI, p = [], nom = 'Control Automático · Diagramas de Bode';
  p.push(`${AZUL} rg 0 560 595 282 re f\n` + T(60, 760, 13, 'Control Automático', 1, '1 1 1') + T(60, 690, 40, 'Diagramas de Bode', 2, '1 1 1') + T(60, 650, 16, 'Apuntes de ejemplo para probar el lector', 1, '.86 .91 1')
    + T(60, 500, 15, 'Índice', 2) + ['Qué es y para qué sirve', 'Términos básicos', 'Primer orden', 'Dibujarlo paso a paso', 'Ejemplo resuelto', 'Margen de fase y de ganancia', 'Repaso'].map((t, i) => T(60, 468 - i * 30, 13, t, 1, AZUL) + T(520, 468 - i * 30, 13, String(i + 2), 1, GRIS)).join('') + pie(1, nom));
  const pag = (t, c) => p.push(T(60, 770, 26, t, 2) + c + pie(p.length + 1, nom));
  pag('Qué es y para qué sirve', parrafo(60, 730, 'Un diagrama de Bode enseña cómo responde un sistema a senos de distintas frecuencias. Son dos gráficas con el mismo eje: una dice cuánto amplifica (módulo, en decibelios) y la otra cuánto retrasa (fase, en grados).')
    + T(60, 640, 15, 'Módulo en decibelios', 2) + T(90, 608, 16, '|G|dB = 20 log |G(j{w})|', 4) + parrafo(60, 570, 'Al usar logaritmos, los productos se convierten en sumas. Por eso se puede dibujar cada término por separado y sumarlos al final.')
    + T(60, 500, 15, 'Valores que conviene saber', 2) + ['Ganancia 1: 0 dB', 'Ganancia 10: 20 dB', 'Ganancia 100: 40 dB', 'Ganancia 0,1: −20 dB', 'Ganancia 0,707: −3 dB'].map((t, i) => T(76, 470 - i * 24, 12, '•  ' + t)).join(''));
  pag('Términos básicos', parrafo(60, 730, 'Cualquier función de transferencia racional se descompone en constantes, polos y ceros en el origen, y polos y ceros de primer y segundo orden.')
    + [['Término', 'Módulo', 'Fase'], ['K > 0', '20 log K, constante', '0°'], ['1/s', '−20 dB/década', '−90°'], ['s', '+20 dB/década', '+90°'], ['1/(1+Ts)', '0 y luego −20 dB/década', 'de 0° a −90°'], ['1+Ts', '0 y luego +20 dB/década', 'de 0° a +90°']].map((r, i) => (i % 2 ? '' : `.95 .96 .98 rg 60 ${626 - i * 32} 475 32 re f\n`) + r.map((t, k) => T([72, 200, 400][k], 638 - i * 32, 12, t, i ? 1 : 2)).join('')).join(''));
  pag('Primer orden', parrafo(60, 732, 'Para G(s) = 1/(1+Ts) la frecuencia de esquina es 1/T. Aquí T = 1 s. En azul la curva real y en naranja la aproximación con rectas.')
    + grafica(98, 440, 420, 210, db, -40, 10, 10, 'Módulo', ' dB', [[-2, 0], [0, 0], [2, -40]]) + grafica(98, 150, 420, 210, fa, -90, 0, 15, 'Fase', '°', [[-2, 0], [-1, 0], [1, -90], [2, -90]]) + T(230, 112, 11, 'Frecuencia {w} (rad/s), escala logarítmica', 1, GRIS));
  pag('Dibujarlo paso a paso', ['Escribe G(s) con los términos en la forma (1+Ts) y saca la constante K.', 'Calcula las frecuencias de esquina, 1/T, y ordénalas de menor a mayor.', 'Dibuja el tramo de bajas frecuencias: 20 log K si no hay polos ni ceros en el origen.', 'En cada esquina cambia la pendiente: −20 dB/década si es un polo y +20 si es un cero.', 'Suma las fases. Cada término empieza a notarse una década antes de su esquina y acaba una década después.'].map((t, i) => `${AZUL} rg 60 ${706 - i * 78} 26 26 re f\n` + T(69, 714 - i * 78, 14, String(i + 1), 2, '1 1 1') + parrafo(102, 720 - i * 78, t, 74)).join(''));
  const g2 = w => 20 - 10 * Math.log10(1 + w * w) - 10 * Math.log10(1 + w * w / 100);
  pag('Ejemplo resuelto', T(60, 732, 16, 'G(s) = 10 / ((1+s)(1+0,1s))', 4) + parrafo(60, 702, 'La constante es 10, es decir 20 dB. Hay dos esquinas: 1 rad/s y 10 rad/s. La pendiente pasa de 0 a −20 y después a −40 dB/década.')
    + grafica(98, 380, 420, 240, g2, -60, 30, 15, 'Módulo', ' dB', [[-2, 20], [0, 20], [1, 0], [2, -40]]) + T(230, 342, 11, 'Frecuencia {w} (rad/s), escala logarítmica', 1, GRIS));
  pag('Margen de fase y de ganancia', parrafo(60, 730, 'El margen de fase se mira donde el módulo cruza 0 dB: es lo que le falta a la fase para llegar a −180°. El margen de ganancia se mira donde la fase vale −180°: es lo que se puede subir la ganancia antes de llegar a 0 dB.') + parrafo(60, 630, 'En sistemas de fase mínima, los dos márgenes positivos indican que el lazo cerrado es estable.'));
  pag('Repaso', ['¿Cuántos decibelios son una ganancia de 100?', '¿Cuánto vale la fase de un primer orden en su esquina?', '¿Qué pendiente deja un polo doble después de su esquina?'].map((t, i) => T(60, 726 - i * 36, 13, `${i + 1}.  ${t}`)).join('') + T(60, 590, 13, 'Respuestas: 40 dB, −45° y −40 dB/década.', 1, GRIS));
  return fabrica(p, { 0: p.slice(1).map((_, i) => [[56, 460 - i * 30, 535, 484 - i * 30], i + 1]) });
}
export function largo(n = 400){
  const frases = ['Esta página es texto de relleno para comprobar que un documento largo se mueve igual de bien que uno corto.', 'Puedes bajar deprisa, saltar a cualquier página o buscar una palabra, como Sevilla.', 'Solo se dibujan las hojas que tienes delante, así que da igual que haya ocho o cuatrocientas.', 'Al cerrar y volver a abrir, el lector recuerda por dónde ibas.'];
  return fabrica(Array.from({ length: n }, (_, i) => { let c = T(60, 770, 22, 'Capítulo ' + (Math.floor(i / 20) + 1), 2) + T(60, 742, 12, `Página ${i + 1} de ${n}`, 1, GRIS), y = 700; for (let k = 0; k < 9; k++) { const s = frases[(i + k) % 4] + ' ' + frases[(i * 3 + k + 1) % 4]; c += parrafo(60, y, s); y -= 66; } return c + pie(i + 1, 'Documento largo de prueba'); }));
}
