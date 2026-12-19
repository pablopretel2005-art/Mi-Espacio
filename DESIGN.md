# Mi espacio: sistema de diseño

Elegido por Pablo el 12 dic 2026 (paso 3 de la mejora de diseño). Respétalo en todos los cambios.

## Estilo: «Grafito de colores»
- Fondo negro puro `#000000` (pantalla OLED del iPhone, gasta poca batería). El modo claro sigue existiendo como ajuste de cada aparato.
- Tarjetas grafito (`--card` `#191919`). Si una sección tiene color, se pinta con el estilo **Tinte**: degradado suave de su color desde la esquina de arriba, borde fino del mismo color e icono en su color.
- El color de cada sección **lo elige Pablo una a una** (no hay color automático por tipo). Paleta pastel cerrada de 8 colores: lavanda `#B7A8F7`, cielo `#9CC5EF`, menta `#8ED8C2`, salvia `#B0CBA3`, arena `#E7D29F`, melocotón `#F3B79C`, rosa `#EFA9C1`, lila `#D5A9EB`. No añadas otros.
- Los otros estilos de color (Sólido, Oscuro, Resplandor, Símbolo) siguen en Configuración como opción de cada aparato; Tinte es el de por defecto.

## Letra
- La del sistema (`-apple-system`, SF Pro en iPhone y Mac, la de Windows en el PC). Nada de Google Fonts: rompen el modo sin conexión.
- Títulos en negrita con letra un poco apretada (`letter-spacing` negativo); el del inicio a 22 px; texto normal de 15 a 17 px.

## Colores de texto
- Texto `--text`, secundario `--muted` (`#8e8e93` en oscuro). Texto de ayuda `--faint`: mínimo 4,5:1 de contraste sobre el fondo y sobre las tarjetas.
- Rojo solo para borrar (`--danger`), verde para lo correcto (`--ok`).

## Formas y tamaños
- Esquinas: tarjetas 22 px, hojas de abajo 22 px, botones redondos.
- Botones y zonas que se tocan: mínimo 44 × 44 px.
- Iconos: Lucide, línea de 1,8 a 2 px. Nunca emojis como iconos.

## Móvil y ordenador
- Móvil: 2 columnas. Desde 1000 px: 3 columnas; desde 1400 px: 4.
- En pantalla ancha, al abrir una nota desde una carpeta, la carpeta queda a la izquierda y la nota a la derecha.

## Barra flotante (12 dic)
- Cápsula muy transparente (17 dic) centrada abajo, flotando sobre el contenido (desenfoque + sombra suave), en el móvil y en el ordenador.
- Orden: Inicio · carpetas fijadas (hasta 3, se fijan desde el menú de la tarjeta) · Añadir (círculo relleno) · Buscar · Ajustes. Icono con texto debajo.
- Se esconde mientras escribes una nota y al reorganizar.
- Queda a 20 px del borde de abajo, como en la app Familia.
- Título del inicio «Mi espacio» a 22 px en negrita, sin icono delante.
- Al deslizar, el contenido se corta bajo el título con esquinas redondeadas (26 px) alineadas con las tarjetas.
- Arriba: en modo claro la barra de estado es blanca con la hora en negro; en oscuro, negra.

## Menús (hojas)
- Tarjeta flotante translúcida (difuminado por detrás), separada 10 px de los bordes, esquinas de 32 px; botones de dentro de 18 a 22 px.
- El fondo no se oscurece. Se cierra tocando fuera o con Cancelar (pegado abajo dentro de la tarjeta).
- Entra en 0,3 s y sale en 0,2 s, con un desplazamiento corto.

## Tono de los textos
- Español, frases cortas, sin palabras técnicas. Nada de textos de relleno (se quitaron «Tu pequeño ecosistema» y «Tu espacio personal»).

## 17 dic 2026 (2)
- Botón central de la barra: «Apuntar» (captura rápida → Bandeja, Recordatorio o Notas; detecta fechas y horas escritas).
- Bandeja: sección de notas con id `bandeja`; con ··· se pasa cada cosa a recordatorios o a otra sección.
- Recordatorios con día (`day`) y hora (`hs`); lo pendiente de días anteriores sale como «De ayer».
- Notas fijadas arriba (`rep=1`, borde suave e icono de chincheta) y enlaces `[[Título]]` con «La mencionan».
- Micrófono en Apuntar y en las notas (si el navegador no deja, se usa el del teclado).

## 19 dic 2026 (revisión diseño 2)
- Texto de la barra de abajo a 11,5 px. Ningún texto que se lea por debajo de 12 px salvo el mapa de hábitos y los bloques del horario.
- Apuntar: Bandeja / Recordatorio / Notas en una sola fila, icono encima, 60 px de alto.
- Cifras de Finanzas sin raya encima, separadas con espacio y alineadas abajo.
- Foco de los cuadros de texto: anillo de 2 px `rgba(var(--wrgb),.42)`.
- Metadatos de vista previa (description, og:title, og:description, og:image con icon-512.png).
- Dictado (19 dic 2026 (2)): el texto se rehace con todos los trozos cada vez (el iPhone repetía frases: «comprar pancomprar pan…»); si el micrófono no arranca en 4 s, el botón se apaga y avisa de usar el del teclado.
