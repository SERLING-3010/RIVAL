# Sprint 46 — Cartas 99 · Parte 1: asistencias, atajadas y penales atajados

- **Fecha:** 02/12/2026
- **Meta (PO):** que la planilla del partido registre asistencias, el arquero del partido, sus atajadas y sus penales atajados, y que nada de eso cuente hasta que el rival lo confirme. Son los datos que necesitan los objetivos de la familia 99.
- **Diseño:** `docs/superpowers/specs/2026-12-02-cartas-99-design.md`
- **Plan:** `docs/superpowers/plans/2026-12-02-cartas-99-parte-1-datos.md` (7 tareas, cada una con revisión independiente y una revisión final de toda la rama).
- **Estado:** verificado en pruebas (SQLite, PostgreSQL y app) y en el iPhone.

## Qué se hizo

- **Reglas** (`domain/match_stats.py`). Se rechaza la planilla en estos casos:
  - un solo arquero por equipo (`TWO_GOALKEEPERS`);
  - atajadas y penales atajados solo para el arquero (`SAVES_NOT_GOALKEEPER`);
  - asistencias que superan los goles del equipo, o que un jugador tenga más asistencias que goles de sus compañeros (`ASSISTS_EXCEED_GOALS`);
  - atajadas fuera de 0 a 60, penales atajados fuera de 0 a 10 o cualquier valor negativo (`SAVES_OUT_OF_RANGE`);
  - estadísticas de alguien que no está en la planilla (`STATS_PLAYER_NOT_IN_LINEUP`).
- **Base de datos:** la tabla `stat_claim` es gemela de `goal_claim` y tiene los estados PENDING, CONFIRMED y REJECTED. `match_appearance` gana la columna `goalkeeper`. Migración `0023_match_stats`.
- **Planilla (backend):**
  - valida antes de borrar nada;
  - guarda el arquero y crea las estadísticas en PENDING;
  - `LINEUP_RECORDED` lleva `stats` en la auditoría;
  - corregir la planilla reemplaza las estadísticas de ese equipo y las deja otra vez pendientes;
  - una planilla de una app vieja, sin los campos nuevos, se registra igual que antes.
- **Confirmación del rival** (`stat_claim_service`):
  - solo el DT o el capitán del equipo rival decide (`RIVAL_ONLY`), y quien no es de ninguno de los dos equipos recibe 404;
  - pasadas 72 horas sin respuesta, la estadística vence y no cuenta;
  - la auditoría registra `MATCH_STAT_CONFIRMED` o `MATCH_STAT_REJECTED` con quien la anotó y quien la decidió;
  - aparece un pendiente urgente, «Confirmar asistencias y atajadas».
  - Rutas: `GET /api/v1/contracts/{id}/stat-claims` y `POST /api/v1/stat-claims/{id}/decision`.
- **App:**
  - en la hoja de resultado se elige el arquero tocándolo, una vez entre los que jugaron;
  - cada jugador tiene un campo de asistencias, y solo el arquero tiene campos de atajadas y de penales atajados;
  - si se cambia o se quita el arquero, sus atajadas se borran;
  - en el partido, debajo de «Goles especiales», está el panel «Asistencias y atajadas» con «No fue así» y «Confirmar».

## Para la Parte 2

- `stat_claim_service.confirmed_stats(ctx, user_id)` devuelve `{contract_id: MatchStats(assists, saves, penalties_saved)}` y cuenta solo las filas CONFIRMED. No trae la fecha: la fecha del partido sale del contrato o del resultado.
- El rival no confirma la marca de arquero de la planilla. Esa marca solo permite anotar atajadas, y las atajadas sí se confirman. Si un objetivo usa al arquero para otra cosa, por ejemplo vallas invictas, hay que decidirlo en la Parte 2.

## Despliegue

- Primero el backend y después la app. La app nueva manda campos que el backend viejo rechaza (422).
- Aplicar la migración `0023`. En el teléfono, `rival_phone.db` se actualizó a mano (tabla `stat_claim` y columna `goalkeeper`), como en el Sprint 35.

## Pruebas

- **Backend SQLite:** `python -m pytest -q` → **788 passed, 14 skipped**. [VERIFICADO EN ENTORNO]
- **Backend PostgreSQL** (`dev_tools/local_pg.py`): **802 passed** (en 25 min 56 s, con la URL no vacía). [VERIFICADO EN ENTORNO]
  - La primera vez el servidor local no arrancó en 10 s porque se estaba recuperando de un cierre brusco. Al repetir, funcionó.
  - Esta corrida fue sobre `4256f38`; el commit siguiente solo cambió textos y pruebas, y se volvió a probar en SQLite y en la app.
- **App:** `npx tsc --noEmit` limpio; `npm test` → **118 node + 274 jest passed** (49 suites). [VERIFICADO EN ENTORNO]
  - El aviso «3 errors» lo imprime a propósito la prueba de un sombreador que no compila.
- **iPhone:** [VERIFICADO EN ENTORNO] (dueño, «Todo bien»).
  - El rival anotó 4 atajadas y 1 penal atajado; el dueño confirmó desde el panel y el pendiente desapareció.
  - En la base quedaron 2 eventos `MATCH_STAT_CONFIRMED`.
  - La planilla propia se guardó sin arquero y con asistencias pendientes.
  - Las asistencias entre compañeros no se pudieron probar porque el equipo de prueba tiene un solo jugador; están cubiertas por las pruebas automáticas.

## Pendiente (menor, sin bloquear)

- La auditoría de una corrección guarda en `before` solo los goles. Las estadísticas anteriores se pueden reconstruir desde la cadena de auditoría (a `goal_claim` le pasa lo mismo).
- `ContractScreen.tsx` está en 149 líneas: el próximo cambio tiene que separar una sección antes de agregar nada.
- Los chips de arquero usan la misma etiqueta de accesibilidad que los de «jugó». Convendría «Arquero: Nombre».
