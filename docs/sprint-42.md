# Sprint 42 — Láminas de leyenda (backend)

- **Fecha:** 01/12/2026
- **Meta (PO):** las 8 láminas de leyenda aprobadas en el lienzo, cada una con 10 objetivos difíciles: se calcula su avance y se entregan solas.
- **Diseño:** `docs/superpowers/specs/2026-11-30-laminas-especiales-design.md`. **Plan:** `docs/superpowers/plans/2026-11-30-laminas-especiales.md` (tareas 1 a 5).
- **Método:** un agente nuevo implementó cada tarea y otro la revisó. Al final, un revisor independiente revisó toda la rama.
- **Estado:** verificado en SQLite, en PostgreSQL y en las pruebas de la app. Falta verlo en el iPhone.

## Qué se hizo

- **Nivel por partido:** la tabla `match_rating` (migración 0022) guarda el nivel de los dos equipos antes y después de cada resultado confirmado.
- **Registro de cada partido** (`legend_record.py`):
  - datos: lado (local o visitante), barrio, copa, refuerzo o préstamo, niveles y valoración;
  - línea de tiempo en vivo, con gol ganador, goles que rompen un empate, goles del empate, mayor desventaja y descuento.
- **Los 80 objetivos:** `legend_rules.py`, `legend_counts.py` y cuatro archivos de dos láminas cada uno, con un caso que cumple y otro al que le falta un elemento.
- **Historial del jugador:** `legend_history.py`, `legend_timeline.py`, `legend_lookups.py` y `legend_city.py`.
- **Entrega:** `legend_service.refresh` entrega la lámina como `SpecialCard` (`LEYENDA_*`), con aviso de carta nueva. Solo se calcula cuando la media es 85 o más.
- **API:** `GET /api/v1/users/{id}/leyendas`.
- **Vitrina:** acepta el tipo `LEGEND`.

## Reglas antitrampa

- **Partido en vivo válido:**
  - el marcador en vivo es igual al confirmado;
  - los goles del jugador en vivo son iguales a los de su planilla;
  - el tipo de cada gol en vivo tiene un reclamo confirmado por el rival.
- **Rachas:** necesitan 3 rivales distintos o más (En Llamas 1 pide 4).
- **Conteos:** necesitan `min(3, meta)` rivales distintos entre los partidos que suman.
- **Entretiempo sin marcar:** no hay marcador al descanso, y Titán 7 y Fantasma 3 no cuentan ese partido.
- **Titán:** solo para arqueros y defensas, según la posición de su carta.

## Pruebas

- **Backend con SQLite:** `python -m pytest -q` → **619 passed, 14 skipped**. [VERIFICADO EN ENTORNO]
- **PostgreSQL local** (`dev_tools/local_pg.py`): **633 passed** en 31 min, con las pruebas de concurrencia. [VERIFICADO EN ENTORNO]

## Pendiente (decisión del dueño)

- **Cambio de posición:** hoy un jugador puede cambiar su posición a defensa para ir por Titán y luego volver.
- **Objetivos «en vivo» solo con árbitro:** hoy valen con el planillero de un equipo.
- **Consultas en lote** para jugadores con muchos partidos: diferido para el piloto.
