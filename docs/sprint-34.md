# Sprint 34 — Hazañas del DT y diseño «Pizarra»

- **Fecha:** 29/11/2026
- **Meta (PO):** las 10 hazañas del DT, con su ventaja sobre sus atributos, y la familia de diseño «Pizarra» para todas las cartas del DT.
- **Estado:** Verificado en SQLite y en las pruebas de la app. Falta verlo en el iPhone.

## Decisiones del dueño (29/11/2026)

- Se aprobaron la lista de 10 hazañas del DT (Sprint 32) y los diseños «Pizarra» del lienzo (tablero «Cartas del DT: familia Pizarra»).
- Igual que las del jugador: cada carta se gana una vez y para siempre, suma +1 o +2 a los seis atributos del DT, con tope de +10, y las rachas piden al menos 3 rivales distintos.

## Las 10 hazañas (`coach_feats.py`)

| Carta | Objetivo | Ventaja |
| --- | --- | --- |
| Estratega | 10 victorias en 15 partidos dirigidos seguidos | +1 |
| Muro Táctico | 5 porterías a 0 seguidas de su equipo | +1 |
| Máquina de Goles | Su equipo marca 3 o más en 5 partidos seguidos | +1 |
| Invicto en el Banco | 15 partidos dirigidos seguidos sin perder | +2 |
| Formador | 5 de sus jugadores suben 5 de media o más mientras los dirige | +2 |
| Líder del Vestuario | 4,5★ de promedio de liderazgo en 10 partidos seguidos, todos calificados | +2 |
| Reloj Suizo | 15 partidos seguidos con convocatoria y planilla completa | +1 |
| Campeón de Liga | Su equipo gana una liga y él dirigió el 80 % de los partidos | +2 |
| Rey de Copas | Su equipo gana una copa y él dirigió todos sus partidos | +2 |
| Doblete | Liga y copa en la misma temporada | +2 |

## Decisiones técnicas

- **Formador** (`coach_feat_service.py`): cuenta los jugadores que estuvieron en sus planillas. Compara la media de cada uno justo antes de su primer partido con ese DT y después del último, sin la ventaja de las cartas de hazaña del jugador.
  - Para eso, `attribute_service.sheet` acepta ahora `until` (solo partidos hasta esa fecha) y `with_bonus`.
- **Liga y copa:** cuentan los partidos confirmados del equipo campeón que él dirigió (`match_coach`, Sprint 33).
- **Dónde se guardan:** en la misma tabla `feat_card` de las hazañas del jugador, con el prefijo `DT_`. No hizo falta migración.
  - La ventaja del jugador solo suma sus propios códigos, y la del DT solo los `DT_`. Quien es jugador y DT tiene las dos por separado.
- **Cuándo se otorgan:** al ver la carta del DT y después de cada planilla (`coach_card_service.refresh_for`). Quedan en la auditoría como `FEAT_CARD_EARNED`.
- **API:** `GET /coaches/{id}/card` trae `feats` (las 10, con su avance) y `feat_bonus`.
- **App:** la carta del DT se dibuja con `PizarraFace`:
  - Pizarrón con su formación en tiza y una jugada.
  - La media, «DT», la formación y su emblema escritos en tiza.
  - Nivel básico con marco del metal de su nivel (Bronce, Plata, Oro y Oro brillante).
  - Hazañas con marco de madera y la tiza de su color.

  Debajo van «Mis hazañas de DT» (las ganadas, en fila) y la lista con el avance de cada una.
- **Emblemas nuevos:** caballo de ajedrez, brote, brazalete y doble trofeo. En la app la jugada es fija; en el lienzo se traza sola [SUPUESTO: animarla en el teléfono se verá en el iPhone].

## Loop 4 — Verificación (salidas reales del 29/11/2026)

| Verificación | Resultado |
| --- | --- |
| `pytest` en SQLite | 404 aprobadas, 10 omitidas (las de PostgreSQL) |
| `pytest` completo en PostgreSQL 16 local | 414 aprobadas, 0 omitidas |
| `tsc --noEmit` | 0 errores |
| Pruebas de la app (`node --test` / `jest`) | 78 / 92 aprobadas |
| En el iPhone | POR VERIFICAR |
