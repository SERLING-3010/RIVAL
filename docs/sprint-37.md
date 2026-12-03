# Sprint 37 — DT invitado

- **Fecha:** 29/11/2026
- **Meta (PO):** que un equipo pueda traer a un DT libre para un partido, igual que hoy trae a un jugador como refuerzo, y que ese partido cuente para la carta del DT invitado.
- **Estado:** Verificado en SQLite, en PostgreSQL y en las pruebas de la app. Falta verlo en el iPhone.

## Loop 1 — Research

- **Refuerzos (Sprint 32):** solo jugadores, en `match_guest`.
- **DT del partido (Sprint 33):** al registrar la planilla, `coach_history.mark` guardaba en `match_coach` al miembro con rol DT. Si el equipo no tenía DT, el partido no contaba para nadie.
- **Administrador del equipo (`team_rules.resolve_admin`):** el DT si hay; si no, el capitán.

## Loop 2 — Planning (decisión del dueño, 29/11/2026)

- **Si el equipo tiene DT, solo su DT puede invitar a otro DT** (le cede ese partido). El capitán no puede reemplazarlo.
- **Si no tiene DT, invita el capitán.**

Las dos cosas salen de `admin_side`: con DT, el administrador es el DT.

## Reglas (`coach_guest_rules.py`)

1. **DT libre:** tiene el rol de DT, no dirige ningún equipo activo, dirige ese deporte y no es parte de ninguno de los dos equipos del partido.
2. **Uno por partido:** a lo sumo un DT invitado abierto por equipo y partido, con un índice único parcial (`uq_match_coach_guest_open`). Además, el mismo DT no puede tener invitación de los dos equipos del mismo partido. No ocupa cupo de refuerzo.
3. **Tiene que aceptar antes del partido.** Al aceptar se vuelve a comprobar que sigue libre. Quien invitó o el DT pueden cancelar antes del partido; el rival no.
4. **Al registrar la planilla,** si hay un DT invitado aceptado, él queda como DT de ese partido (`match_coach`). Si no aceptó, queda el DT del equipo.
5. **El partido suma a su carta de DT:** victorias, goles, rachas y hazañas. Un jugador sorteado de la planilla lo califica, como a cualquier DT.
6. **Auditoría:** `COACH_GUEST_INVITED`, `COACH_GUEST_ACCEPTED`, `COACH_GUEST_DECLINED` y `COACH_GUEST_CANCELLED`, con hash encadenado.
7. **Pendiente y aviso:** `COACH_GUEST_INVITE` abre «Mis invitaciones». El aviso dice «Te invitaron a dirigir un partido como DT invitado», sin nombres.
8. **Sin dinero ni ubicación exacta:** el DT no cobra dentro de la app y la búsqueda es por ciudad, mostrando solo el barrio.

## Loop 3 — Implementation

- **Backend:**
  - Tabla `match_coach_guest` (migración 0020), en `models_guests.py`.
  - `coach_guest_service.py`: invitar, decidir, cancelar, las del partido, las mías y el DT activo.
  - `coach_search.py`: DT libres de una ciudad con su carta (media, nivel, formación, estilo y partidos).
  - `coach_history.mark` da prioridad al DT invitado.
  - Rutas en `routes_coach_guests.py`:
    - `GET /free-coaches`
    - `GET` y `POST /contracts/{id}/coach-guests`
    - `GET /me/coach-guest-invites`
    - `POST /coach-guests/{id}/decision` y `/cancel`
  - El pendiente en `pending_service` y el texto del aviso en `push_rules`.
- **App:**
  - En «Refuerzos» hay un selector **Jugador / DT**. En DT se ven la invitación del equipo y los DT libres de la ciudad, con «Ver su carta de DT» e «Invitar como DT» (`CoachGuestSection`).
  - «Mis invitaciones» muestra también «Como DT invitado», con «Acepto dirigir ese partido» y «Rechazar» (`CoachInvitesSection`).
  - Capas: `coachGuestModels.ts`, `coachGuestApi.ts` y `useCoachGuests.ts`.
- **El DT del día en la pantalla del partido** (pedido del dueño, 29/11/2026):
  - El contrato trae `coaches`, el DT de cada equipo (`coach_of_day.py`). Después de la planilla es el que quedó guardado. Antes, el DT invitado que aceptó o, si no hay, el DT del equipo.
  - La app muestra «DT de Águilas: Profe Ruiz (DT invitado)» junto al árbitro (`MatchPeople.tsx`).
  - Una invitación sin aceptar no cambia lo que se muestra.

## Loop 4 — Verificación (salidas reales del 29/11/2026)

| Verificación | Resultado |
| --- | --- |
| `pytest` en SQLite | 418 aprobadas, 11 omitidas (las de PostgreSQL) |
| Pruebas nuevas | `test_coach_guests.py` (4), `test_api_coach_guests.py` (1), `test_concurrency_pg_coach_guests.py` (1, solo PostgreSQL): los dos equipos invitan al mismo DT a la vez y solo uno gana |
| `alembic revision --autogenerate` | Genera solo la tabla nueva (0020) |
| `tsc --noEmit` | 0 errores |
| Pruebas de la app (`node --test` / `jest`) | 89 / 99 aprobadas; con el DT del día, 90 / 99 |
| `pytest` en SQLite con el DT del día | 418 aprobadas, 11 omitidas. La corrida de PostgreSQL de arriba fue antes de este cambio, que no toca tablas |
| `pytest` completo en PostgreSQL 16 local | 429 aprobadas, 0 omitidas, con la migración 0020 y la prueba de concurrencia (19 min 21 s) |
| En el iPhone | POR VERIFICAR |

## Loop 5 — Review & Retrospective

- Se usó una tabla propia en vez de agregar una columna a `match_guest`. Así no se tocan las consultas de los refuerzos (cupo, convocatoria y planilla) y el índice único queda por equipo y partido.
