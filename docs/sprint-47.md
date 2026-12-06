# Sprint 47 — Cartas 99 · Parte 2: el motor de la familia

- **Fecha:** 06/12/2026
- **Meta (PO):** que las 20 Cartas 99 se puedan ganar de verdad. La familia se abre la primera vez que la media real llega a 90. Los objetivos cuentan desde ese día, y cada carta se entrega solo si es de la posición del jugador.
- **Diseño:** `docs/superpowers/specs/2026-12-02-cartas-99-design.md`
- **Plan:** `docs/superpowers/plans/2026-12-02-cartas-99-parte-2-motor.md`. Tiene 9 tareas; cada una pasó por una revisión independiente y al final hubo una revisión de toda la rama, con veredicto READY.
- **Estado:** verificado en pruebas (SQLite, PostgreSQL y app) y en el iPhone. Las imágenes de las cartas llegan en la Parte 3.

## Qué se hizo

- **Datos para los objetivos.** `LegendRecord` ahora lleva asistencias, atajadas, penales atajados y si el partido fue semifinal de copa. Solo entran las estadísticas que el rival confirmó (Sprint 46).
- **Las 20 cartas** (`domain/elite99_*.py`), con 10 objetivos cada una que se cumplen en cualquier orden:
  - 3 de arquero: El Gigante, El Pulpo, El Ángel.
  - 4 de defensa: El Gladiador, El Coloso, El León, El Cañón.
  - 5 de medio: El Ajedrecista, El Arquitecto, El Colibrí, El Francotirador, El Metrónomo.
  - 8 de delantero: La Cabra, El Alien, El Androide, La Tortuga Guerrera, El Mago, El Faraón, El Rinoceronte, El Lobo.
  - Los códigos son `C99_*`. No hay nombres reales en ningún lado; una prueba lo vigila sin distinguir acentos.
- **Apertura** (`services/elite99_unlock.py`, migración `0024`):
  - `user_account.elite99_unlocked_at` se guarda una sola vez, con un UPDATE condicional, y deja el evento `ELITE99_UNLOCKED` en la auditoría.
  - Si la media baja después, la familia sigue abierta.
  - Dos aperturas simultáneas dejan una sola fecha y un solo evento; la prueba de concurrencia corre en PostgreSQL.
- **Historial y entrega** (`elite99_history`, `elite99_lookups`, `elite99_service`):
  - Solo cuentan los partidos con fecha de juego igual o posterior a la apertura. La fecha de confirmación no importa.
  - Una carta se entrega con `SPECIAL_CARD_AWARDED` y `{"family": "C99"}` solo si es de la posición del jugador y tiene los 10 objetivos cumplidos.
  - Las cartas de otras posiciones muestran su avance, pero no se entregan.
- **Ficha de la carta:**
  - La ficha y la página de Cartas 99 calculan la media de la misma forma (`card_media.feats_and_sheet`), así que no pueden contradecirse.
  - Con la familia abierta, la ficha sigue contando aunque la media baje de 85.
  - Si ya no queda ninguna carta por ganar para su posición, no se calcula nada.
- **API y vitrina:**
  - `GET /api/v1/users/{id}/cartas99` devuelve `{unlocked_at, min_media, cards}`.
  - La vitrina acepta `C99` solo con la carta ganada.
- **App:** pantalla «Cartas 99», con su botón junto a «Prodigios».
  - Las cartas se agrupan en Arqueros, Defensas, Medios y Delanteros.
  - Cada carta muestra «n de 10», y «Ganada el …» si ya se ganó.
  - En las cartas de otra posición dice «No es de tu posición», o «No es de su posición» si es la página de otro jugador.
  - Al tocar una carta se ven sus 10 objetivos.
  - Las fechas salen como «6 dic 2026».

## Decisiones de redacción (para confirmar con el PO)

- **Jugador del Mes:** el mes en que se abre la familia no cuenta; solo los meses siguientes.
- **«Goleador de copa»:** ser el único máximo goleador de una copa terminada, con al menos 1 gol, sumando sus partidos confirmados. Un empate no cuenta.
- **«Primero de la tabla»:** se mide con la tabla de esa liga antes del partido. Si no hubo partidos antes, no hay líder.
- **«Liga ganada»:** liga cerrada, campeón el equipo con el que jugó, y al menos un partido de calendario jugado desde la apertura.
- **Valor de mercado:** cada Carta 99 suma lo mismo que las láminas y los Prodigios (40).

## Despliegue

- Primero el backend y después la app.
- Aplicar la migración `0024`. En el teléfono, a `rival_phone.db` se le agregó a mano la columna `elite99_unlocked_at`, como en los sprints anteriores.

## Pruebas

- **Backend SQLite:** `python -m pytest -q` → **1044 passed, 15 skipped**. [VERIFICADO EN ENTORNO]
- **Backend PostgreSQL** (`dev_tools/local_pg.py`): **1059 passed** (en 28 min 46 s, sobre `b1d1cff`). [VERIFICADO EN ENTORNO]
- **App:** `npx tsc --noEmit` sin errores. `npm test` → **119 de node y 282 de jest**. La línea «3 errors» la imprime a propósito la prueba del sombreador. [VERIFICADO EN ENTORNO]
- **iPhone:** [VERIFICADO EN ENTORNO] (dueño, «Sí, está bien»).
  - Primero se vio la pantalla bloqueada.
  - Después, con la apertura simulada en `rival_phone.db` el 01/12/2026 [SIMULACIÓN], se vio la pantalla abierta con los cuatro grupos, «n de 10» y los objetivos.
  - La simulación se deshizo al terminar. No quedaron cartas ni eventos C99.
- **Arreglo de paso:** la prueba de Holograma usaba ids fijos desde 10 000. Las pruebas nuevas hicieron que el contador compartido llegara a ese número y la prueba fallaba siempre. Ahora usa ids negativos.

## Pendiente (menor, sin bloquear)

La lista completa está en la revisión final.

- Al abrir la pantalla, la app pide también la ficha solo para mostrar la media, así que el historial se arma dos veces. La ruta podría devolver la media.
- Faltan pruebas de algunos casos borde: el empate en el liderato, la copa con planillas incompletas, y los estados de carga y error de la pantalla.
- La prueba de liga cierra la temporada asignando los campos a mano, en vez de usar el servicio de cierre.
- El orden de bloqueos de `award` ya existía; ahora lo usan dos familias.
- La Parte 3: los 20 diseños en el lienzo, después en la app con textura fija y silueta vectorial, y la vitrina mostrando C99.
