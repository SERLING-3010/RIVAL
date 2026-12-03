"""Prodigio Neón (media 97): los goles más difíciles y las rachas más largas. Sus 15 desafíos, en orden."""

from app.domain.feat_rules import Progress
from app.domain.legend_counts import count_where, sum_where, window_days
from app.domain.legend_record import LegendRecord
from app.domain.legend_rules import (
    Legend, LegendContext, Objective, any_of, distinct, objective, rating_at_least, streak_where,
)
from app.domain.prodigy_helpers import (
    cards, cups_won, giant_win, kind, month_key, months_in_a_row, scored, won,
)
from app.domain.special_cards import GOAL_KINDS

PERFECT_KINDS = 3  # tipos distintos en el hat-trick perfecto


def _kinds_in(chunk: list[LegendRecord]) -> int:
    """Tipos de gol confirmados distintos entre los partidos del tramo."""
    return sum(1 for k in GOAL_KINDS if any(r.kinds.get(k, 0) > 0 for r in chunk))


def _has_kind(r: LegendRecord) -> bool:
    return any(v > 0 for v in r.kinds.values())


def _perfect_hat_trick(r: LegendRecord) -> bool:
    return r.goals >= 3 and sum(1 for v in r.kinds.values() if v > 0) >= PERFECT_KINDS


def _four_moons(ctx: LegendContext) -> Progress:
    """Jugador del Mes en 4 meses calendario seguidos."""
    return months_in_a_row({month_key(m) for m in ctx.month_awards}, 4)


NEON = Legend("PRODIGIO_NEON", "Neón", (
    objective("Acróbata. 5 chilenas confirmadas.", lambda rs: sum_where(rs, kind("CHILENA"), 5)),
    objective("Triple olímpico. 3 goles olímpicos confirmados.", lambda rs: sum_where(rs, kind("OLIMPICO"), 3)),
    objective("Precisión. 10 goles de tiro libre confirmados.", lambda rs: sum_where(rs, kind("TIRO_LIBRE"), 10)),
    objective("Mes de luces. Goles de los 5 tipos en 30 días.",
              lambda rs: window_days(rs, 30, _kinds_in, len(GOAL_KINDS), counts=_has_kind)),
    objective("Hat-trick perfecto. Hat-trick con 3 tipos de gol distintos confirmados.",
              lambda rs: any_of(rs, _perfect_hat_trick)),
    objective("Brillo máximo. Valoración de 9 o más en 15 partidos seguidos.",
              lambda rs: streak_where(rs, rating_at_least(9.0), 15)),
    objective("Luz continua. Gol en 25 partidos seguidos.", lambda rs: streak_where(rs, scored, 25)),
    objective("Invencible. 25 victorias seguidas.", lambda rs: streak_where(rs, won, 25)),
    Objective("Cuatro lunas. Jugador del Mes 4 meses seguidos.", False, _four_moons),
    cards("Doble once. Carta «Once del Año» 2 veces.", lambda c: c.once_anio, 2),
    objective("Hat-trick serial. Hat-trick en 10 partidos distintos.",
              lambda rs: count_where(rs, lambda r: r.goals >= 3, 10)),
    objective("Todo el mapa. Gol contra 40 rivales distintos.",
              lambda rs: distinct(rs, scored, lambda r: r.opponent_id, 40)),
    cards("Leyenda brillante. 3 láminas de leyenda ganadas.", lambda c: len(c.legends_owned), 3),
    objective("Tricampeón. 3 copas ganadas.", lambda rs: cups_won(rs, 3)),
    objective("Cazagigantes. 15 victorias contra equipos con 200 puntos más de nivel.",
              lambda rs: count_where(rs, giant_win, 15)),
))
