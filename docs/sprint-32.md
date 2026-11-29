# Sprint 32 — La ficha primero y los refuerzos

- **Fecha:** 29/11/2026
- **Meta (PO):** la ficha o lámina es lo principal. Quien se registra como jugador o DT arma su ficha al empezar y queda como agente libre. Puede buscar equipo, crear uno o seguir libre y progresar jugando con distintos equipos de la app.
- **Estado:** Verificado en SQLite y en las pruebas de la app. Falta verlo en el iPhone.

## Decisiones del dueño (29/11/2026)

- **La jerarquía de la app:** usuario (jugador o DT) → su ficha → su progreso. El equipo es un medio para jugar, no el centro.
- **Al registrarse,** se piden los datos de la ficha y el usuario empieza como agente libre.
- **El agente libre puede seguir libre y progresar,** pero solo jugando en equipos de la app. Puede jugar con varios, para no depender de cuántos partidos juega un solo equipo.
- **Quien tiene equipo** juega con otros por préstamo (Sprint 13).
- **Orden aprobado:**
  - Sprint 32: ficha al empezar y refuerzos.
  - Sprint 33: carta del DT.
  - Sprint 34: hazañas y diseños «Pizarra» del DT.

## Crea tu ficha

- **Jugador:** posición de una lista (Arquero, Defensa, Mediocampista o Delantero), pie hábil (derecho, izquierdo o ambos) y apodo opcional para la carta, de 2 a 16 letras.
- **DT:** formación preferida (se dibujará en su carta, Sprint 33) y estilo: ofensivo, equilibrado, defensivo, contragolpe o posesión.
- **Quien tiene los dos roles** completa las dos partes.
- **Bloqueo:** sin estos datos, `GET /me` responde `needs_card_profile: true` y la app muestra «Crea tu ficha» antes de seguir, igual que los términos (Sprint 27). Las cuentas anteriores también la completan una vez.
- **Después de guardar,** la app pregunta: buscar equipo, crear mi equipo, seguir como agente libre (publica su perfil de agente libre) o ver mi ficha.
- **Registro:** ya no pide la posición en texto libre.
- **Backend:**
  - `POST /api/v1/me/card-profile` (`card_profile_rules.py` y `card_profile_service.py`).
  - Columnas nuevas en `user_account` (migración 0016).
  - Auditoría `CARD_PROFILE_SAVED`.
  - La carta trae `nickname` y `preferred_foot`.

## Refuerzos (`guest_rules.py`, `guest_service.py`)

- **Cómo funciona:**
  - El administrador del equipo invita a un agente libre a un partido.
  - El jugador acepta o rechaza; nadie acepta por él.
  - Aceptada, queda habilitado para la convocatoria, la planilla, el check-in y la calificación de ese partido, igual que un préstamo. No se une al equipo.
- **Quién puede ser refuerzo:**
  - Solo jugadores sin equipo activo (`GUEST_HAS_TEAM`: quien tiene equipo va por préstamo).
  - Que jueguen ese deporte.
  - Hasta 3 refuerzos por equipo y partido [SUPUESTO].
  - Una invitación abierta por jugador y partido. Si la rechaza o se cancela, se puede volver a invitar.
- **Cancelar:** el administrador o el jugador pueden cancelar antes del partido.
- **Progreso de la ficha:** el partido cuenta como cualquier otro: resultado confirmado por el rival y planilla.
- **Calificar:** quien juega prestado o como refuerzo también entra al sorteo y puede calificar a su compañero asignado. Antes la calificación solo buscaba a los miembros del equipo.
- **Pendientes:** «Refuerzo: <equipo> te invita a un partido» (`GUEST_INVITE`).
- **API:**
  - `GET` y `POST /contracts/{id}/guests`
  - `GET /me/guest-invites`
  - `POST /guests/{id}/decision`
  - `POST /guests/{id}/cancel`
- **Migración 0016:** tabla `match_guest`, con índice único parcial para invitaciones abiertas.
- **Auditoría:** `GUEST_INVITED`, `GUEST_ACCEPTED`, `GUEST_DECLINED` y `GUEST_CANCELLED`.
- **App:**
  - En el partido, el administrador ve «Refuerzos (agentes libres)». Ahí están sus invitados y los agentes libres publicados en su ciudad, cada uno con «Invitar como refuerzo».
  - El jugador ve sus invitaciones desde Pendientes.
  - «Valorar compañeros» pasa a llamarse «Calificar compañero».

## Loop 4 — Verificación (salidas reales del 29/11/2026)

| Verificación | Resultado |
| --- | --- |
| `pytest` en SQLite | 397 aprobadas, 10 omitidas (las de PostgreSQL) |
| `pytest` completo en PostgreSQL 16 local | 411 aprobadas, 0 omitidas (corrida conjunta con el Sprint 33; una corrida anterior falló solo en la prueba de migraciones porque se lanzó mientras se agregaban las tablas del Sprint 33 sin su migración) |
| `alembic upgrade head` + `alembic check` + bajar a 0015 y volver | Sin diferencias con los modelos |
| `tsc --noEmit` | 0 errores |
| Pruebas de la app (`node --test` / `jest`) | 74 / 90 aprobadas |
| En el iPhone | POR VERIFICAR |
