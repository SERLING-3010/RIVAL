# Sprint 39 — Partido en vivo con planillero

- **Fecha:** 30/11/2026
- **Meta (PO):** que el partido guarde la hora real de inicio, entretiempo y final, y los goles con su minuto, porque casi nunca se empieza ni se termina a la hora pactada. Al final, el marcador y la planilla quedan prellenados para que cada equipo los confirme.
- **Diseño:** `docs/superpowers/specs/2026-11-30-en-vivo-design.md`. **Plan:** `docs/superpowers/plans/2026-11-30-en-vivo.md`.
- **Estado:** verificado en SQLite, en PostgreSQL y en las pruebas de la app. Falta probarlo en el iPhone.

## Decisiones del dueño (30/11/2026)

- **Ubicación:** botón **«En vivo»** arriba a la derecha de la pantalla del partido.
- **Planillero:** **uno solo por partido, de cualquiera de los dos equipos**. Es el DT o capitán que lo inicia primero, o el árbitro si hay uno asignado.
- **Goles:** el planillero anota los de **los dos equipos** y puede anular cualquiera.
- **Cierre:** al terminar, **cada equipo confirma el resultado**, como siempre. Vale solo si ambos coinciden.
- **Cronómetro:** dos tiempos de 45 o de 25 minutos, o **libre** (Iniciar → Terminar). La app calcula cuánto duró cada tiempo.
- **Implementación:** el estado queda en el servidor, y la app lo consulta cada 4 s, igual que el chat.

## Reglas (`live_rules.py`, `live_access.py`)

1. **Cuándo se puede iniciar:** desde 30 min antes hasta 3 h después de la hora pactada, y solo en partidos firmados y no cancelados.
2. **Un registro por partido:** un índice único por contrato. Un segundo «Iniciar» devuelve el mismo partido.
3. **Modo por omisión:** 2 × 25 hasta 7 jugadores por lado; 2 × 45 en lo demás.
4. **Minuto de cada gol:** lo calcula el servidor. Pasado el tiempo reglamentario se muestra con descuento: «25+3'».
   - En el entretiempo, el gol queda con la hora del final del primer tiempo.
   - Después de terminar, no se pueden anotar goles (`LIVE_ALREADY_ENDED`).
5. **Respaldo del planillero:** si su teléfono falla, puede seguir el otro staff del día de su mismo equipo.
6. **Cierre automático a las 4 h del inicio**, si nadie termina el partido. Se resuelve en la siguiente consulta, sin proceso programado.
7. **Partido en vivo terminado antes de la hora pactada:** ya se puede reportar el marcador.
8. **Auditoría con hash encadenado:** LIVE_STARTED, LIVE_HALF_TIME, LIVE_SECOND_HALF, LIVE_ENDED, LIVE_AUTO_ENDED, LIVE_GOAL_ADDED y LIVE_GOAL_REMOVED.
9. **Quién lo ve:** los miembros de los dos equipos y el árbitro aceptado. Para los demás, 404.

## Pantallas

- **Píldora en el contrato:**
  - «En vivo» (con borde) para quien puede iniciar;
  - «● En vivo 23'» mientras corre;
  - «Terminado» al final.
- **«Partido en vivo»:**
  - modos para elegir y «Iniciar partido»;
  - un marcador oscuro con el cronómetro neón;
  - «+ Gol» para cada equipo, con jugador o «Sin asignar» y tipo opcional;
  - goles con «Anular»;
  - «Fin 1.er tiempo» o «Entretiempo», «Iniciar 2.º tiempo» y «Terminar partido»;
  - «Planillero: Nombre».
- **Al terminar,** el reporte de marcador y la planilla llegan prellenados.

## Pruebas

- **Backend con SQLite:** `python -m pytest -q` → **454 passed, 14 skipped**. Las 14 omitidas son solo para PostgreSQL. [VERIFICADO EN ENTORNO]
- **Backend con PostgreSQL local** (`dev_tools/local_pg.py`): **468 passed** en 21 min. [VERIFICADO EN ENTORNO] Incluye estas pruebas de concurrencia:
  - dos «Iniciar» a la vez dejan un solo registro;
  - dos goles a la vez quedan los dos;
  - dos teléfonos que cierran el partido a las 4 h a la vez dejan un solo evento de auditoría.
- **App:** `npx tsc --noEmit` limpio; `npm test` → **102 node + 105 jest passed**. [VERIFICADO EN ENTORNO]
- **Base del teléfono:** se crearon las tablas `match_live` y `match_live_goal`, con `client_ref`.
- **iPhone:** POR VERIFICAR (dueño).

## Revisión final (revisor independiente)

**Arreglado,** cada punto con una prueba que primero falló:
- La app y el árbitro pueden reportar un partido en vivo que terminó antes de la hora pactada.
- Con partido en vivo, el contrato ya no se puede cancelar ni cambiar.
- **Reintentos con mala señal:**
  - un gol reenviado no se duplica: lleva una referencia propia (`client_ref`);
  - repetir entretiempo, segundo tiempo o terminar no da error.
- El cierre automático a las 4 h deja un solo evento de auditoría, aunque varios teléfonos consulten a la vez.
- El reporte se prellena aunque el marcador en vivo llegue después del contrato.
- En modo libre, el segundo tiempo sigue la cuenta de minutos del primero.

**Diferido (menor):**
- Un jugador prestado al rival sigue apareciendo como goleador posible de su propio equipo.
- Dos anulaciones simultáneas del mismo gol dejan dos registros en la auditoría.
- El código de error al anular deja ver si un gol existe.
- Una consulta vieja puede mostrar por 4 s un estado anterior.
- El reloj no descuenta la demora de la red: puede haber hasta ~1 s de diferencia.
- Si un árbitro acepta a mitad del partido, toma el control. Si el árbitro que lo inició se va, nadie lo maneja hasta el cierre automático.
- Los pendientes revisan también los partidos en vivo ya terminados.

## Pendiente

- Usar la hora real de inicio para la ventana del check-in.
- Avisos push por cada gol (descartados por ahora para no llenar de avisos).
