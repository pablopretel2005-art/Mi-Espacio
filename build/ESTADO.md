# Mi espacio · estado del proyecto

Léeme primero si sigues el proyecto en un chat nuevo.

## Qué es
Web privada de Pablo (GitHub Pages). Los datos están en su hoja de Google y pasan por `Codigo.gs`. El rediseño usa el mismo motor y los mismos datos.

- `index.html`: la app de siempre y el motor. **No se toca** hasta que Pablo dé el visto bueno final.
- `build/v3.css` y `build/v3.js`: toda la versión nueva.
- `build/formularios.js` y `build/formularios.css`: los formularios de apuntar.
- `build/build.py`: junta motor y versión nueva en `nuevo/index.html`. `python3 build/build.py`
- Prueba con datos inventados: `python3 build/build.py /ruta/index.html --prueba` (usa `build/demo.js`). Nunca subir esa copia.
- `build/faro.js` y `build/faro.css`: el Faro.
- `build/transiciones.js` y `build/transiciones.css`: cifras que ruedan, menús que salen de su botón, lupa, aros y luz del borde.
- `build/archivos.js`: PDF, fotos y otros archivos (`build.py` lo mete dentro de `v3.js`).
- `lector/`: lector de PDF con pdf.js 6.5.438. `lector/index.html` es una muestra suelta para probarlo. Se carga al usarlo y su dirección lleva una marca (`?v=`) que pone `build.py`.
- `lector/foto.js`: visor de fotos (pellizcar, deslizar, enviar una copia). Se carga al abrir una.
- `nuevo/index.html`: resultado publicado en https://pablopretel2005-art.github.io/Mi-Espacio/nuevo/ . No editar a mano.
- `img/` y `fuentes/`: imágenes comprimidas (webp) e Inter.
- `build/sw.js`: abre la app al momento y sin internet; `build.py` lo convierte en `nuevo/sw.js`, que se sube junto a `nuevo/index.html`. La app se abre con la copia guardada y, si hay versión nueva, avisa con «Actualizar». También evita que, en un navegador donde se instaló la app de siempre, `/nuevo/` enseñe la antigua.
- Velocidad: `actualiza()` refresca una pantalla tocando solo lo que cambia (respeta lo que se está escribiendo); con `el.__h = ''` se rehace entera. `memo()` guarda los cálculos solo mientras dura un dibujado (`conMemo`): dentro de `pinta()` no se cambian datos. Las pantallas antiguas ocultas no se dibujan (cambios del motor en `build.py`).
- La versión se ve al final de Ajustes (hora UTC).

## Diseño
Versión 3 «Carpetas de cristal»: Inter, telas de fondo, tarjetas translúcidas, iconos en 8 colores. Móvil: borde negro redondeado solo arriba (también en claro) y barra flotante abajo. Hay diseño de ordenador aparte. En ordenador el marco negro mide 12 px (`--qm`), igual que el hueco interior; como app instalada, arriba no se añade nada porque la barra de título ya hace de marco (`--qmt`).

Fondos nítidos (`NITIDOS` en `v3.js`: madera, piedra y cuatro linos): se ven sin desenfoque (clase `qnit`) y recuerdan el suyo aparte (`blurN`). Cada uno tiene `img/telas/<nombre>-movil.webp`, `-ordenador.webp` y `mini/<nombre>.webp`, y lleva su propio velo en claro y en oscuro para que se lea lo escrito encima. El móvil y el ordenador bajan solo el suyo, al elegirlo.

Lámpara (`build/lampara.js`, que `build.py` mete en `v3.js`): botón junto al nombre en el ordenador y en la cabecera del Inicio en el móvil, y en Ajustes. La luz sobre el fondo se calcula una vez con WebGL (`lampDibuja`) y queda como imagen fija en `.qlamp`; `.qlvelo` entibia y oscurece las tarjetas según la distancia (`lampTono`). Tres luces en `lampSitio()`: Salón, Rincón y Mesilla. Encendida o apagada se guarda en cada aparato. Se eligen en Ajustes; elegir una la enciende.

## Secciones
- Barra: Inicio, Buscar, Crear (+), Hoy, Ajustes.
- Hoy: clases, calendario, exámenes y recordatorios de 7 días, y «Más adelante».
- Universidad: las asignaturas no se guardan como tales; salen del título de las clases y del campo `subj` de notas, carpetas (`t:'sub'`) y profesores. Los exámenes vienen de Google Calendar y se emparejan por el nombre (`subjMatch`).
- Archivos: caben en las asignaturas, en sus carpetas y en cualquier sección de tipo `notes` («Carpeta» al crearla; menos la Bandeja). `src` es `pdf:<id>:<bytes>`, `img:<id>:<bytes>:<ext>` o `doc:<id>:<bytes>:<ext>` (`archDe`). Las fotos no se ven en la lista a propósito (pueden ser documentos). Los `doc` se abren en Drive y no dejan copia en el aparato. Al salir del dispositivo se borran las copias; al eliminar una sección, sus archivos van a la papelera de Drive (`archFuera`). El PDF va a la carpeta «Mi espacio» del Drive de Pablo (permiso `drive.file`, a trozos de 4 MB) y en la hoja queda un enlace normal (`t:'link'`, `src:'pdf:<id>:<bytes>'`), para que la versión antigua lo entienda. Abrir un PDF no lo guarda: se guarda solo con el botón «Guardar». Al abrir uno guardado queda copia en el aparato (IndexedDB, 300 MB como mucho).
- Ruleta de los días (`ruleta()`): el cristal con una luz amarilla dentro, dibujada con CSS. Crece según se acerca la fecha: un punto a 60 días o más, el anillo entero el mismo día. Solo lleva el número; la asignatura y la fecha van al lado.
- Disco de cristal: `disco-oscuro-g` y `disco-claro-g` (1000 px, para la ruleta y el Faro) están rehechos a partir de los pequeños, porque no se conserva el original de Gemini. Los pequeños se usan en los aros de menos de 50 px.
- Calendario del Inicio (widget `semana`): cuatro formas que se eligen en Ajustes o en «Ordenar el Inicio» (`calElige()`), guardadas en cada aparato (`miespacio.calendario.v1`). «De siempre» es el de antes; Cápsula, Tubos y Abanico salen de `calCristal()` y enseñan también las clases. Al cambiar de día no se redibuja la pantalla: `calPasa()` retoca lo que hay para que se anime. La luz mide cuántas cosas hay (3 o más, llena).
- Faro (`build/faro.js` y `faro.css`, que `build.py` mete en `v3.js` y `v3.css`): un anillo que se llena según los temas de una asignatura o las metas de un objetivo que vas tocando. Widget `faro` en el Inicio y una capa (`#qfaro`) siempre oscura encima de todo: el Inicio se apaga por piezas y el aro viaja de la tarjeta al centro y vuelve. Cada faro es una entrada con `folder: 'faros'` (no es una sección): `title`, `body` con una línea por tema (`[x] Bode`), `day`, `subj` (vacío si es un objetivo) y `cat` con su luz (`ambar`, `vela`, `luna`). La versión antigua no los enseña ni los borra, pero al restaurar una copia desde ella se pierden; en la nueva se conservan. Sin fecha puesta, sale la del examen del calendario. Si dos aparatos sin conexión cambian el mismo faro, queda lo que llegó antes a la hoja. En un Inicio ya ordenado, la tarjeta se añade una sola vez detrás de «Semana» (`faro: 1` en la configuración).
- «Cuatrimestre» (Inicio y Universidad en el móvil): cristal con 24 cuentas de luz, `cuatriCris()`. La Bandeja sigue con `.qinv`.
- Lista de notas (móvil): carpetas bajas (`.qfn`), notas agrupadas por fecha a partir de 4 (`porFecha`) y botón de nota nueva arriba (`.qrb-n`).
- Editor de notas: es el del motor (`Editor`) con cabecera propia: «atrás», micrófono y ··· (`pintaNota`). En el ordenador, a partir de 1100 px, las notas del mismo sitio salen al lado (`#nLista`).
- Dictado: `v3.js` sustituye `Voice` (`toggle`, `start`, `stop`) y abre un panel (`.qdict`) con la voz en líneas finas, la burbuja de cristal con luz ámbar detrás (pausa y seguir) y cápsulas de cristal para «Deshacer» y «Listo»; en la hoja de Apuntar va dentro de la hoja. En el ordenador la onda mide la voz (`getUserMedia`) y el dictado se reenciende solo hasta 30 s de silencio; en iPhone y Android la onda sigue al texto (abrir el micrófono dos veces rompe el dictado) y en iPhone cada frase acaba en pausa. En iPhone como app de inicio el reconocimiento de Safari puede encenderse y no devolver nada (WebKit 321436): el panel pide usar el micrófono del teclado y, tras dos fallos, va directo a él durante una semana. Sin probar en un iPhone real.
- Formularios de apuntar (`build/formularios.js` y `.css`, que `build.py` mete en `v3.js` y `v3.css`): gasto, ingreso, fijo, presupuesto, Por ver, gasto compartido y personas. Sustituyen a las funciones del motor con el mismo nombre y guardan igual. `hoja()` es la base: sube con el teclado del móvil y pregunta antes de perder lo escrito. Los demás (hábito, clase, profesor, texto, sitio, nombre e icono) siguen siendo los del motor con los colores nuevos.
- Los formularios (gasto, título de Por ver, personas…) son los del motor con los colores nuevos.
- Finanzas: las gráficas las calcula el motor (`monthsChart`, `daysChart`); `grafica()` solo cambia el marco y los colores. «Te quedan» descuenta lo pendiente de cobrar este mes.
- Reordenar (`ordenar()`): se arrastra por el asa. Vale para listas, hábitos, textos, Dirigir y las secciones del Inicio («Ordenar el Inicio» › «Ordenar tus secciones»). Los recordatorios con hora van siempre por hora.
- Las notas se abren desde su tarjeta (`preparaNota`, `abreNota`, `cierraNota`): en el móvil a pantalla completa; en el ordenador, hoja encima de lo que se veía. Las secciones y carpetas nacen de lo que se toca y al volver se encogen hacia allí (`entra`, `sale`).
- Transiciones (como la muestra del modo víspera): la pantalla se apaga y se enciende por piezas (`piezas`, `apaga`, `enciende`), de cerca a lejos de lo que tocas, y el icono o la carpeta viaja hasta la cabecera y vuelve (`viaja`). Las listas se recolocan solas al refrescar (`fotoLista`, `lasQueSeVan`, `recoloca`) y la marca de lo elegido resbala (`resbala`). El rebote es un muelle de verdad (`--qs` y `MUELLE`, con `linear()`; si el navegador no sabe, la curva de antes).
- Carpetas de la Universidad: caben notas, PDF, enlaces y otras carpetas juntas (`cosasIn`, `cosaCard`, `cuantas` y `meter` en `build/archivos.js`). La carpeta es solo el `cat` de la entrada, también en los `t:'link'`; en Drive el PDF no se mueve. Los enlaces hechos aquí llevan `src:'enlace'`. Mover conserva el `t`. Borrar una carpeta sube lo de dentro un nivel, no borra nada.
- Diez transiciones (`build/transiciones.js` y `.css`, que `build.py` mete en `v3.js` y `v3.css`): `nm(clave, texto)` marca una cifra o palabra y `icx(clave, icono)` un icono; al cambiar en un refresco, las cifras ruedan, las letras iguales se deslizan y el icono se funde (`fotoCambios`, `animaCambios`, desde `actualiza()`). La animación va en una copia encima: el texto de verdad ya está puesto debajo. `sale_de`/`vuelve_a`: los menús salen de su botón y vuelven a él. `lupa()`: la lupa es la barra de buscar. `viaja()` va en arco porque lado y alto llevan ritmos distintos; a la vuelta, al revés. `aroHecho()`: al tachar, el aro se cierra y dibuja la marca; mientras, `refresh()` espera (`hechoT`). `borde(clave, true/false)`: luz en el marco al cargar y al subir o bajar un PDF; es una estela de luces que sigue el contorno redondeado con `offset-path` (`bordeCamino`), con el radio de cada esquina.
- Regla de fluidez: animar solo `transform` y `opacity`. Animar `clip-path`, `filter` o tamaños repinta la pantalla en cada fotograma. Las hojas y menús no llevan desenfoque detrás: son casi opacos. En lo que sale y vuelve muchas veces, como el Inicio bajo el Faro (`faroPiezas()`), tampoco `scale`: al volver, el navegador redibujaba cada bloque en cada fotograma. Y pocas capas a pantalla completa: la tela del Faro va ya desenfocada en `img/telas/faro-*.webp`, junto a su luz, en una sola capa. El aro del Faro va y vuelve con `faroViaje()`: es siempre el mismo elemento, el sitio se mide una vez con las piezas quietas, y nada más acaba mientras viaja.
- «Atrás» del navegador (solo ordenador): `popstate` cierra lo que haya abierto o vuelve de pantalla, sin salir de la app.
- Mantener pulsado y arrastrar (`data-ord`, `coge`, `guardaOrden`): widgets, cuadrados de secciones, carpetas, recordatorios sin hora, hábitos, textos y sitios. Las notas van por fecha.
- «Atrás» vuelve siempre a la pantalla de la que se venía (`stack`), también en el ordenador. El gesto de deslizar desde el borde en las pantallas nuevas es de `v3.js` (`sw`, `swFin`) y corta el del motor, que las dejaba bloqueadas.
- «Nueva sección» crea notas, lista, Por ver, gastos compartidos (con sus personas), finanzas, hábitos y textos (`KINDS_NEW`). Todavía no ofrece Dirigir ni Universidad.

## Pendiente
- Fotos y otros archivos: exigen el `Codigo.gs` nuevo (`tipo` en `empezar`) publicado en su Apps Script. Con el de antes, la app avisa y los PDF siguen funcionando.
- Archivos: servidor actualizado (versión 5, 27-12-2026) y probado con su Drive desde el ordenador con un PDF pequeño. Falta probarlo en su iPhone y con uno grande.
- Confirmar con Pablo que ya no sale la franja negra de abajo en el iPhone.
- Que Pablo pruebe el Faro en su iPhone (teclado al escribir temas y fluidez).
- Decidir si teoría y problemas de una asignatura se juntan.
- Que Pablo pruebe el dictado en su iPhone.
- Que Pablo pruebe en su iPhone que los formularios suben bien con el teclado.
- Flecha de Dirigir: Pablo hará la imagen con Gemini; recortar, 8 colores y comprimir.
- Al terminar: pasar `/nuevo/` a la dirección principal y borrar la versión anterior.
