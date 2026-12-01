"""Láminas En Llamas (fuego) y Bajo Cero (hielo): los 10 objetivos de cada una, en el orden del lienzo."""

from app.domain.feat_rules import Progress
from app.domain.legend_counts import count_where, sum_where, window_days
from app.domain.legend_record import LegendRecord, in_last, in_stoppage, max_deficit, winning_goal
from app.domain.legend_rules import (
    Legend, LegendContext, Objective, any_of, best_of, burst, early, my_goals, objective, rating_at_least,
    streak_where, won_final,
)

FIRE_KINDS = ("CABEZA", "PENAL", "TIRO_LIBRE", "CHILENA")
GIANT_GAP = 200  # puntos de nivel del rival por encima del mío (Matagigantes)


def _month_key(key: str) -> int:
    year, month = key.split("-")
    return int(year) * 12 + int(month)


def _months_in_a_row(ctx: LegendContext) -> Progress:
    """Carta «Jugador del Mes» en dos meses calendario seguidos."""
    months = sorted({_month_key(k) for k in ctx.month_awards})
    best = run = 0
    for i, m in enumerate(months):
        run = run + 1 if i and m == months[i - 1] + 1 else 1
        best = max(best, run)
    return Progress(min(best, 2), 2, best >= 2)


def _kinds_done(records: list[LegendRecord]) -> Progress:
    got = sum(1 for k in FIRE_KINDS if any(r.kinds.get(k, 0) > 0 for r in records))
    return Progress(got, len(FIRE_KINDS), got == len(FIRE_KINDS))


def _goals(r: LegendRecord) -> int:
    return r.goals


def _my_stoppage_winner(r: LegendRecord) -> bool:
    goal = winning_goal(r)
    return goal is not None and goal.by_me and in_stoppage(goal, r)


def _giant_win(r: LegendRecord) -> bool:
    if r.my_level_before is None or r.opp_level_before is None:
        return False
    return r.result == "W" and r.goals > 0 and r.opp_level_before - r.my_level_before >= GIANT_GAP


def _one_goal_win(r: LegendRecord) -> bool:
    return r.result == "W" and r.scored - r.conceded == 1


def _losing_at_half_win(r: LegendRecord) -> bool:
    return r.result == "W" and r.half_time is not None and r.half_time[0] < r.half_time[1]


FUEGO = Legend("LEYENDA_FUEGO", "En Llamas", (
    objective("Gol en 8 partidos seguidos, contra 4 rivales distintos o más",
              lambda rs: streak_where(rs, lambda r: r.goals > 0, 8, rivals=4)),
    objective("3 goles en 10 minutos o menos", lambda rs: best_of(rs, lambda r: burst(my_goals(r), 10), 3),
              live=True),
    objective("3 hat-tricks en 30 días",
              lambda rs: window_days(rs, 30, lambda ch: sum(1 for r in ch if r.goals >= 3), 3,
                                     counts=lambda r: r.goals >= 3)),
    objective("5 goles en un partido", lambda rs: best_of(rs, _goals, 5)),
    objective("25 goles en 30 días",
              lambda rs: window_days(rs, 30, lambda ch: sum(map(_goals, ch)), 25, counts=lambda r: r.goals > 0)),
    objective("Gol antes del minuto 2", lambda rs: any_of(rs, lambda r: any(early(e, 2) for e in my_goals(r))),
              live=True),
    objective("Goles confirmados de cabeza, penal, tiro libre y chilena", _kinds_done),
    objective("10 victorias seguidas", lambda rs: streak_where(rs, lambda r: r.result == "W", 10)),
    objective("Valoración media de 8,5 o más en 10 partidos seguidos",
              lambda rs: streak_where(rs, rating_at_least(8.5), 10)),
    Objective("Carta de evento «Jugador del Mes» en dos meses seguidos", False, _months_in_a_row),
))

HIELO = Legend("LEYENDA_HIELO", "Bajo Cero", (
    objective("Gol ganador en el descuento del segundo tiempo, 3 veces",
              lambda rs: count_where(rs, _my_stoppage_winner, 3), live=True),
    objective("Victoria después de perder por 3, con gol tuyo",
              lambda rs: any_of(rs, lambda r: r.result == "W" and r.goals > 0 and max_deficit(r) >= 3),
              live=True),
    objective("5 penales confirmados en victorias por un gol",
              lambda rs: sum_where(rs, lambda r: r.kinds.get("PENAL", 0) if _one_goal_win(r) else 0, 5)),
    objective("Un gol olímpico confirmado", lambda rs: sum_where(rs, lambda r: r.kinds.get("OLIMPICO", 0), 1)),
    objective("Gol en los últimos 5 minutos del tiempo reglamentario o en el descuento, en 10 partidos",
              lambda rs: count_where(rs, lambda r: any(in_last(e, r, 5) for e in my_goals(r)), 10), live=True),
    objective("Gol en una final de copa ganada", lambda rs: any_of(rs, lambda r: won_final(r) and r.goals > 0)),
    objective("5 victorias con gol tuyo contra equipos con 200 o más puntos de nivel por encima",
              lambda rs: count_where(rs, _giant_win, 5)),
    objective("5 victorias que iban perdiendo al descanso", lambda rs: count_where(rs, _losing_at_half_win, 5),
              live=True),
    objective("15 partidos seguidos sin perder", lambda rs: streak_where(rs, lambda r: r.result != "L", 15)),
    objective("2 chilenas confirmadas", lambda rs: sum_where(rs, lambda r: r.kinds.get("CHILENA", 0), 2)),
))
