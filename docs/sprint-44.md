# Sprint 44 — Prodigios (backend)

- **Fecha:** 02/12/2026
- **Meta (PO):** la familia más difícil de RIVAL: 7 cartas Prodigio (media 95 a 97), cada una con 15 desafíos y dos colores según el karma del jugador (Héroe o Villano).
- **Diseño:** `docs/superpowers/specs/2026-12-01-prodigios-design.md`. **Plan:** `docs/superpowers/plans/2026-12-01-prodigios.md` (tareas 1 a 5).
- **Método:** un agente nuevo implementó cada tarea y otro la revisó. Al final, un revisor independiente revisó toda la rama y un solo agente aplicó sus arreglos, que se revisaron de nuevo.
- **Estado:** verificado en SQLite, en PostgreSQL y en las pruebas de la app. Falta verlo en el iPhone.

## Qué se hizo

- **Karma** (`prodigy_karma.py`, `prodigy_karma_service.py`): se calcula sobre los últimos 30 partidos confirmados.
  - Héroe suma por check-in, valoración de 4★ o más, refuerzo o préstamo y convocatoria cumplida; resta 5 por sanción.
  - Villano suma por golear por 4, remontar, marcar en el descuento, hacer un hat-trick y volver a ganarle a un rival ya vencido.
  - Si empatan, gana Héroe.
- **Contexto Prodigio** (`prodigy_rules.py`, `prodigy_history.py`): reutiliza el contexto de las láminas de leyenda y le agrega Jugador del Mes, Once del Año, cartas de hazaña, leyendas ganadas, check-ins y rondas de copa.
- **Los 105 desafíos:** en 7 archivos (`prodigy_voltaje.py` … `prodigy_holograma.py`), cada uno con un caso que cumple y otro que no.
- **Entrega:** `prodigy_service.refresh` entrega la carta como `SpecialCard` (`PRODIGIO_*`) solo si la media es 95 o más.
  - El karma con que se ganó queda en la auditoría (`SPECIAL_CARD_AWARDED`, encadenada), sin migración.
  - La carta no se pierde si después baja la media.
- **API:** `GET /api/v1/users/{id}/prodigios` (avance y karma).
- **Vitrina:** acepta el tipo `PRODIGY`, y `ShowcaseOut` trae el karma actual solo para ese tipo.

## Reglas antitrampa

Son las mismas de las láminas de leyenda: partidos confirmados y en la planilla, en vivo válido solo si coincide con lo confirmado, rachas con 3 rivales distintos o más y conteos con `min(3, meta)` rivales distintos.

Además, la revisión final cerró estos huecos:
- **Holograma 9:** solo cuentan los check-ins de partidos confirmados en su planilla.
- **Hormigón 8 y Titán 6:** los 90 días deben estar cerrados y sin ningún partido con más de un gol en contra.
- **Sanciones del karma:** cuentan aunque un partido viejo se confirme tarde.

## Pruebas

- **Backend con SQLite:** `python -m pytest -q` → **767 passed, 14 skipped**. [VERIFICADO EN ENTORNO]
- **PostgreSQL local** (`dev_tools/local_pg.py`): **781 passed** en 25 min, con las pruebas de concurrencia. [VERIFICADO EN ENTORNO]

## Pendiente (decisión del dueño)

- **Karma visible a terceros:** cualquiera ve «Héroe n · Villano n» de otro jugador. Un Héroe negativo deja ver que hubo sanciones. Opción: mostrar a los demás solo el lado.
- **Cartas ganadas antes del aviso con karma:** no tienen guardado el lado con que se ganaron, así que su aviso dice solo «Carta Prodigio». En la práctica todavía no hay ninguna.
- **Siguen abiertos de las láminas de leyenda:** el cambio de posición para ganar Titán, los objetivos en vivo solo con árbitro y las consultas en lote.
