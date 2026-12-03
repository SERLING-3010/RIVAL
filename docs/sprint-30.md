# Sprint 30 — Atributos del jugador y carta de dos caras

- **Fecha:** 29/11/2026
- **Meta (PO):** que la media salga de seis atributos que suben despacio, por porcentaje, con victorias y con la calificación de un compañero sorteado. Cartas con atributos al frente y hechos al reverso. Siglas en inglés, porque la app debe escalar a nivel internacional.
- **Estado:** Verificado en SQLite y en las pruebas de la app. Falta verlo en el iPhone.

## Decisiones del dueño (29/11/2026)

- **Cartas de evento:** sin bono y sin sellos en el frente. Todas las cartas llevan estadísticas.
- **Dos caras para todas las cartas:**
  - **Frente:** la media y los atributos.
  - **Reverso:** los hechos de partidos confirmados.
- **La media depende de los atributos.**
- **Los atributos suben por porcentaje, despacio:** la barra va de 0 a 100 % y, al llenarse, el atributo sube un punto. El porcentaje sale de las victorias y de las calificaciones.
- **Cada compañero califica a otro al azar.**
- **Siglas en inglés,** propias de RIVAL: no son las de EA.

| Jugador de campo | Arquero |
| --- | --- |
| SPD velocidad | SAV atajadas |
| FIN remate | CTH agarre |
| PAS pase | 1V1 mano a mano |
| CTL control | AIR juego aéreo |
| TKL marca | DST saque |
| STR fuerza | COM mando del área |

**Hechos del reverso:** MP partidos, W victorias, G goles, RTG calificación de 1 a 10, HT tripletes y BDG insignias.

## Reglas (`attribute_rules.py`) [SUPUESTO ajustable con el piloto]

- **Cada partido confirmado mueve la barra de los seis atributos:**
  - Por el resultado: victoria +4 %, empate +1 %, derrota −2 %.
  - Por la calificación del compañero, de 1 a 5 estrellas: 1 → −16 %, 2 → −8 %, 3 → 0, 4 → +8 %, 5 → +16 %.
- **Lo que se gana cuesta más cuanto más alta es la media del jugador** (decisión del dueño, 29/11/2026). Se mira la media antes de cada partido:
  - Menos de 75: ×1
  - De 75 a 84: ×0,5
  - 85 o más: ×0,25

  Lo que se pierde se aplica completo, así que la media tiene dificultad para subir.
- **Topes:** al pasar de 100 % sube un punto y al bajar de 0 % baja uno. Con estos topes nunca se mueve más de un punto por partido. Los valores van de 1 a 99.
- **Calibración:** quien empieza arranca en 50, y sus primeros 5 partidos cuentan ×3.
- **Ejemplo:** SPD 54 al 30 %, con victoria y 4 estrellas y media menor de 75, queda en 54 al 42 %. Con media 80 sumaría la mitad (+6 %), y con media 88, un cuarto (+3 %).
- **La media es un promedio ponderado según la posición.** La posición es texto libre: se reconoce por palabras clave y, si no se reconoce, cuenta como mediocampista.

| Posición | Peso de cada atributo |
| --- | --- |
| DEL | FIN 30, SPD 20, CTL 20, PAS 15, STR 10, TKL 5 |
| MED | PAS 30, CTL 25, SPD 15, FIN 10, TKL 10, STR 10 |
| DEF | TKL 35, STR 25, SPD 15, PAS 15, CTL 5, FIN 5 |
| ARQ | SAV 30, 1V1 20, CTH 15, AIR 15, COM 10, DST 10 |

## Decisiones técnicas

- **No se guarda el valor de cada atributo** (`attribute_service.py`). Se calcula repasando en orden los partidos confirmados del jugador y la calificación que recibió en cada uno. Así siempre da lo mismo y no se puede descuadrar.
- **Quien ya jugaba conserva su media** (`attribute_baseline`). La migración 0014 guarda, para cada jugador con planilla, desde cuándo cuentan los partidos nuevos. Lo jugado antes se convierte en la media que tenía con la fórmula anterior, y desde ahí suma.
- **Sorteo** (`player_rating_service.py`):
  - Con resultado confirmado y planilla, la primera vez que alguien del equipo lo necesita se sortea a quién califica cada uno. Todos califican a uno y todos reciben una calificación, nunca a sí mismos.
  - El sorteo queda fijo. El bloqueo del contrato evita que dos compañeros sorteen a la vez.
  - Se califica hasta 48 horas después del partido; antes eran 7 días.
  - La nota es privada: la auditoría guarda que se calificó, no cuánto.
- **RTG:** combina las valoraciones anteriores (de 1 a 10) con las nuevas (promedio de estrellas × 2).
- **API:**
  - `GET /contracts/{id}/ratings/pending` devuelve el compañero asignado con sus seis `codes`.
  - `POST /contracts/{id}/ratings` recibe `{rated_id, stars: [6]}`.
  - La carta y la plantilla traen `attributes`, `attribute_kind` y `calibration_left`.
- **App:**
  - El frente de la carta lleva los seis atributos.
  - El reverso lleva los seis hechos.
  - Debajo de la carta aparece «Atributos», con la barra de cada uno.
  - La pantalla «Calificar compañero» tiene estrellas, con 3 (normal) marcadas de entrada.

## Loop 4 — Verificación (salidas reales del 29/11/2026)

| Verificación | Resultado |
| --- | --- |
| `pytest` en SQLite | 386 aprobadas, 10 omitidas (las de PostgreSQL) |
| `pytest` completo en PostgreSQL 16 local | 396 aprobadas, 0 omitidas |
| `alembic upgrade head` + `alembic check` + bajar a 0013 y volver | Sin diferencias con los modelos |
| `tsc --noEmit` | 0 errores |
| Pruebas de la app (`node --test` / `jest`) | 68 / 86 aprobadas |
| En el iPhone | POR VERIFICAR |
