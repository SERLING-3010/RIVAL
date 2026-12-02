"""Prodigio Hormigón (media 97): la defensa que nadie rompe, en cualquier posición. Sus 15 desafíos, en orden."""

from app.domain.feat_rules import Progress
from app.domain.legend_counts import closed_window, count_where
from app.domain.legend_record import LegendRecord, tight_clean_second_half
from app.domain.legend_rules import Legend, LegendContext, Objective, any_of, objective, rating_at_least, streak_where
from app.domain.prodigy_helpers import cards, cups_won, giant_win, not_lost, won

CURED_DAYS, CURED_MATCHES = 90, 15  # Fraguado


def _clean(r: LegendRecord) -> bool:
    return r.conceded == 0


def _one_nil(r: LegendRecord) -> bool:
    return won(r) and (r.scored, r.conceded) == (1, 0)


def _armored_cup(ctx: LegendContext) -> Progress:
    """Copa ganada sin que su equipo reciba goles en todo el torneo; sin dato de la copa, no cuenta."""
    def armored(r: LegendRecord) -> bool:
        return r.cup_champion and r.cup_id is not None and ctx.cup_conceded.get((r.team_id, r.cup_id)) == 0
    return any_of(ctx.records, armored)


def _cured(ctx: LegendContext) -> Progress:
    """Ventana cerrada de 90 días con 15 partidos o más, ninguno recibiendo más de un gol (regla AD)."""
    return closed_window(ctx.records, ctx.now, CURED_DAYS, CURED_MATCHES, ok=lambda r: r.conceded <= 1)


HORMIGON = Legend("PRODIGIO_HORMIGON", "Hormigón", (
    objective("Cimiento. 30 partidos sin recibir gol.", lambda rs: count_where(rs, _clean, 30)),
    objective("Losa. 12 partidos seguidos sin recibir gol.", lambda rs: streak_where(rs, _clean, 12)),
    objective("Bloque. 40 partidos seguidos sin perder.", lambda rs: streak_where(rs, not_lost, 40)),
    objective("Muralla mínima. 15 victorias 1-0.", lambda rs: count_where(rs, _one_nil, 15)),
    Objective("Copa blindada. Gana una copa sin recibir gol en todo el torneo.", False, _armored_cup),
    objective("Tres copas. 3 copas ganadas.", lambda rs: cups_won(rs, 3)),
    objective("Cierre. 10 victorias por un gol sin recibir en el segundo tiempo.",
              lambda rs: count_where(rs, tight_clean_second_half, 10), live=True),
    Objective("Fraguado. 90 días sin recibir más de un gol por partido (15 partidos o más).", False, _cured),
    objective("Columna. Valoración de 9 o más en 10 partidos seguidos.",
              lambda rs: streak_where(rs, rating_at_least(9.0), 10)),
    objective("Estructura. 150 partidos jugados.", lambda rs: count_where(rs, lambda r: True, 150)),
    objective("Rompeolas. 5 victorias sin recibir gol contra equipos con 200 puntos más de nivel.",
              lambda rs: count_where(rs, lambda r: giant_win(r) and _clean(r), 5)),
    objective("Muro viajero. 20 partidos seguidos de visitante sin perder.",
              lambda rs: streak_where([r for r in rs if r.away], not_lost, 20)),
    objective("Gigante caído. 10 victorias contra equipos con 200 puntos más de nivel.",
              lambda rs: count_where(rs, giant_win, 10)),
    cards("Titán de hormigón. Tener la lámina de leyenda Titán.",
          lambda c: int("LEYENDA_TITAN" in c.legends_owned), 1),
    objective("Defensor goleador. Tu gol en 10 victorias 1-0.",
              lambda rs: count_where(rs, lambda r: _one_nil(r) and r.goals > 0, 10)),
))
