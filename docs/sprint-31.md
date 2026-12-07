# Sprint 31 — Cartas de hazaña

- **Fecha:** 29/11/2026
- **Meta (PO):** 30 cartas nuevas que se ganan con objetivos difíciles pero posibles. Cada una sube los seis atributos del jugador.
- **Estado:** Reglas, avance, ventaja y diseños verificados en SQLite y en las pruebas de la app. Falta verlo en el iPhone.

## Decisiones del dueño (29/11/2026)

- Se aprobó la lista de 30 cartas, con ventaja de +1 o +2 a los seis atributos.
- **Tope de +10 en total** entre todas las cartas.
- Cada carta se gana **una sola vez** y es para siempre.

## Las 30 cartas (`feat_cards.py`)

**Delanteros y mediocampistas**

| Carta | Objetivo | Ventaja |
| --- | --- | --- |
| Maniático del Fútbol | 5 goles en 5 partidos seguidos | +1 |
| Peak | Entre 1 y 3 goles en cada uno de 15 partidos seguidos | +2 |
| Racha de Fuego | Marcar en 7 partidos seguidos | +1 |
| Doblete en Serie | 2 goles o más en 4 partidos seguidos | +1 |
| Cazador | 15 goles en 8 partidos seguidos | +2 |
| Tres de Tres | 3 tripletes en 10 partidos seguidos | +2 |
| Repertorio | Goles de 4 tipos distintos en 10 partidos seguidos | +1 |
| Cabeza de Oro | 5 goles de cabeza en 10 partidos seguidos | +1 |
| Pierna Maestra | 3 goles de tiro libre en 15 partidos seguidos | +1 |
| Decisivo | Marcar y ganar en 8 partidos seguidos | +2 |
| Cerebro (solo mediocampistas) | 4★ en PAS y CTL en 10 partidos seguidos | +1 |
| Goleador de Copa | Marcar en todos los partidos de una copa ganada | +2 |

**Defensas y arqueros**

| Carta | Objetivo | Ventaja |
| --- | --- | --- |
| Muralla | Portería a 0 en 5 partidos seguidos | +1 |
| Cerrojo | Portería a 0 en 8 de 10 partidos seguidos | +2 |
| Inquebrantable | 1 gol recibido o menos en 15 partidos seguidos | +2 |
| Candado | 10 partidos sin perder recibiendo 4 goles o menos | +2 |
| Mínimo Justo | Ganar 3 partidos 1-0 en 10 seguidos | +1 |
| Último Hombre (solo defensas) | 4★ en TKL y STR en 10 partidos seguidos | +1 |
| Manos de Hierro (solo arqueros) | 4★ en SAV y 1V1 en 10 partidos seguidos | +1 |
| Defensa Goleador (solo defensas) | 3 goles y 3 porterías a 0 en 10 partidos seguidos | +1 |
| Arquero Goleador (solo arqueros) | 2 goles en victorias en 10 partidos seguidos | +1 |
| Valla Centenaria | 25 porterías a 0 | +2 |
| Guardián de Copa | Ganar una copa recibiendo 2 goles o menos | +2 |
| Defensa de Temporada | Equipo menos goleado de la liga, jugando el 80 % de los partidos | +2 |

**Para todos**

| Carta | Objetivo | Ventaja |
| --- | --- | --- |
| Hierro | 20 partidos seguidos de tu equipo sin faltar | +1 |
| Invicto | 15 partidos seguidos sin perder | +2 |
| Ganador Serial | 10 victorias seguidas | +2 |
| Puntual | Check-in en la cancha en 15 partidos seguidos | +1 |
| Figura Indiscutible | 4,5★ de promedio en 8 partidos seguidos | +2 |
| Campeón Total | Ganar liga y copa en la misma temporada | +2 |

## Decisiones técnicas

- **Partidos seguidos** son los partidos confirmados del jugador con planilla, en orden.
  - Una racha o ventana solo cuenta si tiene **al menos 3 rivales distintos** (`feat_rules.py`).
  - El resultado lo confirma el rival, y los tipos de gol también (Sprint 23).
- **Copa:** solo cuenta la copa que ganó su equipo, y el jugador tuvo que estar en la planilla de todos los partidos de su equipo en esa copa (`feat_competitions.py`).
- **Defensa de Temporada:** solo cuenta en ligas cerradas.
- **Avance:** se muestra lo mejor que el jugador ha logrado hacia la meta. Por ejemplo, la racha más larga.
- **Cuándo se otorgan:** se recalculan junto con la ficha, como las especiales del Sprint 26. Por eso cuentan al confirmarse un resultado, al guardar la planilla, al confirmarse un gol con tipo y al recibir una calificación.
  - Lo ganado queda en `feat_card` (migración 0015), con auditoría `FEAT_CARD_EARNED`.
  - Si dos lecturas llegan a la vez, la restricción única evita otorgar la carta dos veces.
- **Ventaja:** se suma a los seis atributos al final del cálculo, con 99 como máximo, así que sube la media. No cambia el freno por media alta del Sprint 30 [SUPUESTO].
- **Quién ve qué:** el jugador ve las cartas de su posición y las que ya ganó. Si cambia de posición, conserva lo ganado.
- **App:**
  - «Mis cartas de hazaña» muestra en fila las cartas ganadas, con su diseño (`FeatCardFace`).
  - «Cartas de hazaña» muestra la ventaja total (de +10) y cada carta con su objetivo y su barra de avance.

## Diseños (decisión del dueño, 29/11/2026)

El dueño envió cuatro colecciones de ejemplo: cartas de luz, metalizadas, sin persona y láminas lisas. Se tomaron solo como inspiración. Los diseños son propios de RIVAL: la forma de carta de RIVAL, un emblema de línea dibujado para cada hazaña y tres familias:

| Familia | Cartas | Cómo se ve |
| --- | --- | --- |
| **Luz** | Ataque (12) | Fondo negro con borde de neón que pulsa; un color por carta |
| **Metal** | Defensa (12) | Metal en degradado con grabado topográfico en las esquinas: oro, plata, cobre, titanio, obsidiana, esmeralda, rubí, amatista, perla, bronce, carbono y platino |
| **Lámina** | Todos (6) | Degradado de color con bandas en las esquinas |

- Todas llevan la media, la posición, el emblema, el nombre del jugador y sus seis atributos, más una pestaña abajo con el nombre de la carta.
- La ventaja no se imprime en la carta.
- Lienzo: tablero «Cartas de hazaña: 30 diseños propios».
- App: `featLooks.ts` (colores y emblema de cada carta), `FeatEmblem.tsx` y `FeatCardFace.tsx`.

- **Lo que no se mide:** asistencias, atajadas, penales atajados y minutos jugados. Ninguna carta depende de eso.

## Loop 4 — Verificación (salidas reales del 29/11/2026)

| Verificación | Resultado |
| --- | --- |
| `pytest` en SQLite | 392 aprobadas, 10 omitidas (las de PostgreSQL) |
| `pytest` completo en PostgreSQL 16 local | 402 aprobadas, 0 omitidas |
| `alembic upgrade head` + `alembic check` + bajar a 0014 y volver | Sin diferencias con los modelos |
| `tsc --noEmit` | 0 errores |
| Pruebas de la app (`node --test` / `jest`) | 71 / 86 aprobadas |
| En el iPhone | POR VERIFICAR |
