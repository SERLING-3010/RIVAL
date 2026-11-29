# Sprint 33 — La carta del DT

- **Fecha:** 29/11/2026
- **Meta (PO):** el DT también tiene su carta, con media, nivel y seis atributos que suben con los partidos que dirige. Un jugador sorteado califica su liderazgo.
- **Estado:** Verificado en SQLite y en las pruebas de la app. Falta verlo en el iPhone. Las hazañas del DT y los diseños «Pizarra» completos van en el Sprint 34.

## Atributos del DT (`coach_rules.py`) [SUPUESTO ajustable con el piloto]

Cada partido confirmado que dirige mueve la barra de cada atributo así:

| Sigla | Qué mide | Cuánto mueve la barra |
| --- | --- | --- |
| **WIN** | Ganar | Victoria +8 %, empate +2 %, derrota −4 % |
| **ATK** | Ataque | Goles a favor: 0 → −4 %, 1 → 0, 2 → +4 %, 3 o más → +8 % |
| **DEF** | Defensa | Goles en contra: 0 → +8 %, 1 → +4 %, 2 → 0, 3 o más → −4 % |
| **DEV** | Desarrollo | Promedio de estrellas que recibieron sus jugadores: 4 o más → +8 %, 3,5 → +4 %, 2,5 → 0, menos → −4 %; sin calificaciones, 0 |
| **LEA** | Liderazgo | Estrellas del jugador sorteado: de −16 % a +16 %, como las del jugador |
| **ORG** | Organización | Cuenta tres cosas: mandó convocatoria, planilla completa (al menos los jugadores por lado) y la mitad o más de la planilla hizo check-in. Ninguna → −4 %, una → 0, dos → +4 %, las tres → +8 % |

- **Igual que el jugador (Sprint 30):** arranca en 50; los 5 primeros partidos cuentan ×3; con media 75 o más lo que se gana vale la mitad, y con 85 o más, un cuarto; máximo un punto por partido.
- **Media del DT:** WIN 25, LEA 20, ATK 15, DEF 15, DEV 15 y ORG 10.
- **Nivel:** los mismos de las cartas básicas (Bronce, Plata, Oro y Oro brillante).
- **DEV, simplificado [SUPUESTO]:** se aprobó como «cuántos de sus jugadores suben su media». Calcularlo partido a partido exige recalcular la ficha de cada jugador, así que por ahora mide cómo califican a sus jugadores en ese partido. Se puede cambiar con el piloto.

## Decisiones técnicas

- **Quién dirigió cada partido** (`match_coach`, migración 0017): se guarda al registrar la planilla y es el miembro con rol DT del equipo en ese momento. Si después cambia el DT, el partido sigue siendo del que estaba. Un equipo sin DT no suma partidos a nadie.
- **Atributos:** no se guardan. Se recalculan repasando en orden los partidos que dirigió (`coach_card_service.py`), como los del jugador.
- **Calificación del DT** (`coach_rating`):
  - Se sortea un jugador de la planilla, que no puede ser el propio DT.
  - Califica de 1 a 5 estrellas, hasta 48 horas después del partido.
  - La nota es privada. La auditoría registra `COACH_RATED` sin la nota.
  - En Pendientes aparece como «Califica a tu DT».
- **Títulos:** ligas y copas que ganó su equipo en las que dirigió al menos un partido.
- **API:**
  - `GET /api/v1/coaches/{id}/card`
  - `GET` y `POST /api/v1/contracts/{id}/coach-rating`
- **App:**
  - El inicio pone primero «Mi ficha» y, si es DT, «Mi carta de DT», porque la ficha es lo principal.
  - «Carta de DT» muestra la lámina del nivel con «DT» y sus seis atributos, y la pizarra con su formación dibujada en tiza y su estilo.
  - Debajo van los hechos: MP, W, D, L, TTL (títulos) y RTG (liderazgo × 2), y la barra de cada atributo.
  - «Calificar a tu DT» se califica con estrellas.

## Loop 4 — Verificación (salidas reales del 29/11/2026)

| Verificación | Resultado |
| --- | --- |
| `pytest` en SQLite | 401 aprobadas, 10 omitidas (las de PostgreSQL) |
| `pytest` completo en PostgreSQL 16 local | 411 aprobadas, 0 omitidas |
| `alembic upgrade head` + `alembic check` + bajar a 0016 y volver | Sin diferencias con los modelos |
| `tsc --noEmit` | 0 errores |
| Pruebas de la app (`node --test` / `jest`) | 77 / 92 aprobadas |
| En el iPhone | POR VERIFICAR |
