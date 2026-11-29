# Sprint 36 — Cartas de evento y elegir qué carta mostrar

- **Fecha:** 29/11/2026
- **Meta (PO):**
  - Las 11 cartas de evento diseñadas en el lienzo, ganadas por lo que pasa en la cancha.
  - Mantener presionada la carta propia para elegir cuál mostrar en la ficha y en la plantilla.
- **Estado:** Verificado en SQLite y en las pruebas de la app. Falta verlo en el iPhone.

## Las 11 cartas de evento (`event_rules.py`) [SUPUESTO ajustable con el piloto]

| Carta | Cómo se gana | Cuándo se otorga |
| --- | --- | --- |
| Figura de la Fecha | Los 11 mejores de la semana en su ciudad | Tarea diaria, al terminar la semana (lunes a domingo, hora de Colombia) |
| Jugador del Mes | El mejor del mes en su ciudad, con al menos 2 partidos | Tarea diaria, al terminar el mes |
| Revelación | Quien más subió su media en el mes, con al menos 2 partidos | Tarea diaria, al terminar el mes |
| Once del Año | Los 11 mejores del año en su ciudad, con al menos 10 partidos | Tarea diaria, desde el 1 de enero |
| Once de la Temporada | Los 11 mejores de la liga | Al cerrar la temporada |
| Dupla | Dos compañeros del mismo equipo con 10 goles o más cada uno en la liga | Al cerrar la temporada |
| Duelo | El mejor de su equipo en el partido | Al registrar la planilla |
| Momento | Manita, póker, chilena u olímpico confirmados, o gol en la final de copa | Al registrar la planilla o al confirmarse el gol con tipo |
| Camino a la Copa | Jugar una copa | Al registrar la planilla de un partido de copa |
| Rompe Récords | Más goles en un partido que nadie en su ciudad, con al menos 4 | Al registrar la planilla |
| Leyenda del Barrio | 100 partidos o 3 títulos de liga | Al registrar la planilla |

- **Puntaje de un partido:** victoria 3, empate 1, cada gol 2, más el promedio de estrellas que recibió. «Los mejores» se ordenan por puntaje total (desempate: más goles y menos partidos).
- **Cada edición es una carta nueva y para siempre.** Se guardan en `event_card` (migración 0019) con la clave de su edición (`2026-W48`, `2026-11`, `L3`, `C12-MANITA`…), así que nunca se otorgan dos veces. Quedan en la auditoría como `EVENT_CARD_EARNED`.
- **La carta guarda la foto de la ficha** cuando se ganó (media, atributos y hechos). No tiene bono, como pidió el dueño.
- **Tarea diaria:** `python -m app.tools.event_cards`, en el servicio `mantenimiento` del despliegue, junto al borrado de sesiones. Se puede correr varias veces.

## Elegir qué carta mostrar

- **Opciones:** su carta básica actual, sus especiales, sus hazañas o sus cartas de evento, siempre que sean suyas (`CARD_NOT_OWNED`).
- **Si deja de tenerla** (por ejemplo, la básica cambió con la media), se vuelve a mostrar su mejor carta.
- **Backend:**
  - `POST /api/v1/me/showcase` (`showcase_service.py`) guarda la elección en `user_account.showcase` (`TIER:ORO`, `FEAT:PEAK` o `EVENT:12`).
  - La ficha trae `events` y `showcase`; la plantilla trae `showcase` de cada jugador.
- **App:**
  - En la ficha propia, mantener presionada la carta abre «Elegir mi carta», con una vista previa de cada carta. «Mostrar mi mejor carta» deshace la elección.
  - La carta elegida se dibuja en la ficha, en titulares, en jugadores y en comparar (`ShowcaseFront`).
  - La ficha muestra «Mis cartas de evento» en fila.

## Diseños

`EventCardFace`, `EventFx` y `EventMoving` copian los once diseños del tablero «Cartas de evento» del lienzo, sin bono ni sellos en el frente:

- Reflectores que barren en Figura de la Fecha.
- Mes grabado y brillo en Jugador del Mes.
- Laurel en Once de la Temporada y Leyenda del Barrio.
- Blanco perla con filo dorado, estrellas y brillo en Once del Año.
- Partida en diagonal con «VS» en Duelo.
- Cuadro de copa con puntos encendidos en Camino a la Copa.
- Líneas de pantalla y REC que parpadea en Momento.
- Vidrio roto en Rompe Récords.
- Amanecer y flecha que sube en Revelación.
- Muesca en Dupla.
- Sepia con grano en Leyenda del Barrio.

## Avisos de cartas nuevas (pedido del dueño, 29/11/2026)

Hasta ahora solo avisaban las especiales (Sprint 26). Con tres familias nuevas, el jugador no se enteraba de que había ganado una carta si no entraba a su ficha.

- **Backend** (`push_service.py`): el trabajador de avisos revisa también las hazañas del jugador, sus cartas de evento y las hazañas del DT.
  - Las del jugador dicen «¡Ganaste una carta nueva!» y abren su ficha.
  - Las del DT dicen «¡Ganaste una carta nueva de DT!» y abren su carta de DT (`coachCard`).
  - Como siempre, cada carta avisa una sola vez, sin nombres ni datos.
  - Se agregaron los textos que faltaban: «Te invitaron a jugar un partido como refuerzo» (Sprint 32), «Ya puedes calificar a tu DT» (Sprint 33) y «Ya puedes calificar a tu compañero» (Sprint 30).
- **App:**
  - La presentación «¡Nueva carta!» (sobre sellado que se toca para revelar) sale también para las hazañas y las cartas de evento en la ficha propia, y para las hazañas en la carta de DT propia.
  - Se revela primero la carta de evento más reciente; las demás nuevas quedan vistas a la vez, como con las especiales.
  - El teléfono recuerda cuáles ya se mostraron (`newExtras.ts`, `useNewExtra`).
  - Quien ya tenía estas cartas verá su presentación una vez.

## Ajustes de animación y reverso (pedido del dueño, 29/11/2026)

- **El brillo que se estancaba** (Jugador del Mes, Once del Año y las láminas con brillo): la franja inclinada terminaba todavía dentro de la carta y se quedaba quieta durante la pausa. Ahora arranca y termina fuera de la carta (`ShapeFx.tsx`), así que cruza entera y desaparece, como en el lienzo.
- **El brillo se veía como una franja gruesa** (segunda revisión del dueño): `react-native-svg` descarta la transparencia de los colores `rgba(...)` en los degradados y solo usa `stopOpacity` [VERIFICADO EN FUENTE: `extractGradient.ts`]. Por eso la franja salía pareja en vez de transparente en los bordes y algo más visible en el centro, como en el lienzo. `svgStop.ts` separa el color de su transparencia y se usa en todos los degradados de las cartas (brillo, fondos, marcos, auroras y hazañas). Prueba: `tests/svgStop.test.ts`.
- **El marco de Galaxia gira** como en el lienzo (`rv-spin`, una vuelta cada 5 s): `SpinRim.tsx` arma el degradado cónico con 36 gajos y lo recorta con una máscara del trazo del marco. Con movimiento reducido queda quieto. Revisado en el iPhone por el dueño el brillo transparente [VERIFICADO EN ENTORNO]; el marco que gira, POR VERIFICAR.
- **El reverso sigue el diseño del frente** (`ShowcaseFoil.tsx`): si se muestra una carta de evento, el reverso lleva su fondo, su tinta y su filo (dorado en Once del Año); si es una hazaña, el degradado de su familia (neón en Luz); si es una carta de nivel, esa lámina. Aplica a la ficha y a la carta pequeña de la plantilla. Las animaciones quedan solo en el frente, para que los datos del reverso se lean bien.

## Loop 4 — Verificación (salidas reales del 29/11/2026)

| Verificación | Resultado |
| --- | --- |
| `pytest` en SQLite | 413 aprobadas, 10 omitidas (las de PostgreSQL), con los avisos |
| `pytest` completo en PostgreSQL 16 local | 423 aprobadas, 0 omitidas, con los avisos de cartas nuevas y todos los ajustes (17 min 53 s) |
| `alembic upgrade head` + `alembic check` | Sin diferencias con los modelos |
| `tsc --noEmit` | 0 errores |
| Pruebas de la app (`node --test` / `jest`) | 87 / 95 aprobadas, con los avisos |
| Simulación de punta a punta | Aprobada: el mejor del partido gana «Duelo», la elige y se ve en la ficha y en la plantilla |
| En el iPhone | POR VERIFICAR |
