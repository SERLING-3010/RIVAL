# Sprint 48 — Cartas 99 · Parte 3: las cartas en la app

- **Fecha:** 06/12/2026
- **Meta (PO):** que las 20 Cartas 99 se vean en la app con un diseño a la altura de lo difícil que es ganarlas, en su pantalla y en la vitrina.
- **Diseño:** `docs/superpowers/specs/2026-12-06-cartas-99-rediseno-design.md`, con los cambios que el dueño pidió al revisarlas en el iPhone, anotados al final.
- **Plan:** `docs/superpowers/plans/2026-12-06-cartas-99-rediseno.md`. Cada tarea pasó por una revisión independiente. La revisión de toda la rama dio LISTA (0 críticos, 0 importantes) y sus menores se corrigieron en el commit de limpieza.
- **Estado:** verificado en pruebas y en el iPhone, donde el dueño aprobó cada paso. Solo cambia la app: no hay cambios en el backend ni migraciones.

## Cómo llegó al diseño final

- Primero hubo ilustraciones a color con aura animada, un brillo que seguía la inclinación y un destello. El dueño no las aprobó.
- Lo reemplazaron 20 siluetas negras generadas con la IA de imágenes de Figma. La Cabra va con barba corta y la Tortuga es un samurái original, sin pañuelo ni antifaz.
- Al verlas en el iPhone, el dueño pidió quitar el brillo («parecía una vitrina») y toda la animación, poner un fondo de carboncillo oscuro y rasposo, y usar texto negro y chico. Después pidió que el reverso fuera igual y quitar los adornos de las esquinas.

## Qué se hizo

- **La carta** (`ui/cards99/`):
  - Es fija y se dibuja en un solo lienzo de Skia (`Card99Canvas`).
  - Las capas son el fondo de carboncillo (`shaders/charcoal.ts`, solo `resolution` y `c0`), la silueta negra y el marco dorado de dos bordes, sin adornos. El oro es el mismo sombreador de antes, congelado en tiempo e inclinación cero.
  - No usa reloj ni sensor.
- **Texto** (`Card99Text`, `domain/cards99Face.ts`):
  - Media, sigla y nombre van en el negro de la silueta, con un filo claro tenue. La media es de 40, la sigla de 16 y el nombre va de 22 a 12 hasta caber en 180 de ancho.
  - El nombre va sin artículo. La Cabra dice «GOAT» y la Tortuga Guerrera, «SAMURÁI».
  - La etiqueta para el lector de pantalla sigue con el título completo («Carta 99 El León, media 80»).
  - No hay insignia «99» ni línea «CARTA 99».
- **Siluetas:**
  - Las fuentes en escala de grises están en `docs/design/cartas99/siluetas/`, junto con los textos de los pedidos.
  - `scripts/cards99Images.mjs` las convierte en PNG de 480 × 640 con fondo totalmente transparente: punto blanco 250, 1,1 MB en total.
- **Pantalla «Cartas 99»:**
  - Cartas en dos columnas de 150 por posición, con «n de 10», «Ganada el …» y «No es de tu/su posición».
  - Opacidad 1 si está ganada, 0,55 si es de su posición y 0,3 si es de otra.
  - Al tocar una, se abre grande (280) encima de su grupo, con sus objetivos debajo. Solo hay una abierta a la vez.
- **Vitrina:**
  - `showcaseOptions` ofrece las Cartas 99 ganadas.
  - `ShowcaseFront` dibuja la carta con la media de la ficha. Si el código no se conoce, se ve la carta normal.
- **Reverso:**
  - Con una Carta 99 en la vitrina, la ficha completa y el reverso chico llevan el mismo carboncillo y el mismo marco (`Card99Backdrop`).
  - La letra va en dorado claro (`#F2E6C4`): más chica y más adentro, para no salirse del escudo, con hasta 3 insignias.
  - Los resultados de los últimos partidos van en el negro de la silueta.
- **Cierre:** se quitaron la pantalla de prueba «Ver las 20», su ruta y su botón.

## Pruebas

- **App:** `npx tsc --noEmit` sin errores. `npm test` → **129 de node y 296 de jest** (53 suites). La línea «3 errors» la imprime a propósito la prueba del sombreador. [VERIFICADO EN ENTORNO]
- **Backend:** sin cambios en este sprint. No se volvió a correr.
- **iPhone:** [VERIFICADO EN ENTORNO] (dueño, «Está bien» en cada paso).
  - Revisó la carta, el texto, la pantalla, la vitrina, el reverso y el marco sin adornos.
  - Para ver cartas ganadas se simularon El León y La Cabra en `rival_phone.db` [SIMULACIÓN], con la base respaldada antes.
  - Al terminar se borraron esas dos cartas y la fecha de apertura. Se dejó la vitrina que el dueño eligió durante la prueba.

## Pendiente (menor, sin bloquear)

- `look.motif` quedó sin uso desde que la carta es fija.
- Los anchos 280 y 400 se repiten en la pantalla y en la vitrina.
- La etiqueta del botón de cada carta de la cuadrícula envuelve la de la carta. Falta confirmar cómo lo lee VoiceOver.
- Los PNG son RGBA. En escala de grises con alfa pesarían menos.
- La prueba de `images.ts` lee el texto del archivo, así que es frágil.
