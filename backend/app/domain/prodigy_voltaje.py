"""Prodigio Voltaje (media 95): descarga y velocidad. Sus 15 desafíos, en el orden del lienzo."""

from app.domain.legend_counts import count_where, sum_where, window_days
from app.domain.legend_record import GoalEvent, LegendRecord
from app.domain.legend_rules import (
    Legend, any_of, best_of, burst, distinct, early, my_goals, objective, rating_at_least, streak_where, team_goals,
)
from app.domain.prodigy_helpers import best_group, cards, goal_sum, scored

FIRST_MINUTE = 2  # «antes del minuto 1»: el primer minuto en vivo es el 1, así que cuenta el gol del minuto 1
OPENING = 5  # primeros minutos de cada tiempo (Dos arranques)


def _second_half_opening(e: GoalEvent, r: LegendRecord) -> bool:
    """Gol en los primeros 5 minutos del segundo tiempo (el minuto sigue la cuenta del primero)."""
    return r.half_minutes is not None and e.period == 2 and e.added == 0 and e.minute <= r.half_minutes + OPENING


def _two_openings(r: LegendRecord) -> bool:
    mine = my_goals(r)
    return any(early(e, OPENING + 1) for e in mine) and any(_second_half_opening(e, r) for e in mine)


def _arc(r: LegendRecord) -> bool:
    """Dos goles seguidos de mi equipo en el mismo tiempo, con un minuto o menos entre ellos, uno mío."""
    goals = team_goals(r)
    return any(a.period == b.period and (b.minute + b.added) - (a.minute + a.added) <= 1 and (a.by_me or b.by_me)
               for a, b in zip(goals, goals[1:]))


VOLTAJE = Legend("PRODIGIO_VOLTAJE", "Voltaje", (
    objective("Chispa inicial. Gol antes del minuto 1.",
              lambda rs: any_of(rs, lambda r: any(early(e, FIRST_MINUTE) for e in my_goals(r))), live=True),
    objective("Descarga triple. 3 goles tuyos en 6 minutos o menos.",
              lambda rs: best_of(rs, lambda r: burst(my_goals(r), 6), 3), live=True),
    objective("Corriente continua. Gol en 12 partidos seguidos.", lambda rs: streak_where(rs, scored, 12)),
    objective("Alto voltaje. 50 goles en 90 días.",
              lambda rs: window_days(rs, 90, goal_sum, 50, counts=scored)),
    objective("Doble polo. Doblete en 10 partidos distintos.", lambda rs: count_where(rs, lambda r: r.goals >= 2, 10)),
    objective("Dos arranques. Gol en los primeros 5 minutos de cada tiempo del mismo partido.",
              lambda rs: any_of(rs, _two_openings), live=True),
    objective("Sobrecarga. 5 hat-tricks.", lambda rs: count_where(rs, lambda r: r.goals >= 3, 5)),
    objective("Arco eléctrico. Tu equipo marca 2 goles en un minuto, uno tuyo.",
              lambda rs: any_of(rs, _arc), live=True),
    objective("Cadena. 15 victorias seguidas.", lambda rs: streak_where(rs, lambda r: r.result == "W", 15)),
    objective("Red de copa. Gol en 4 partidos de una misma copa que tu equipo gana.",
              lambda rs: best_group([r for r in rs if r.cup_champion], lambda r: r.cup_id, scored, 4)),
    objective("Señal limpia. Valoración de 9 o más en 10 partidos seguidos.",
              lambda rs: streak_where(rs, rating_at_least(9.0), 10)),
    objective("Conductor. Gol contra 25 rivales distintos.",
              lambda rs: distinct(rs, scored, lambda r: r.opponent_id, 25)),
    objective("Centenario. 100 goles.", lambda rs: sum_where(rs, lambda r: r.goals, 100)),
    cards("Tres meses de luz. Jugador del Mes 3 veces.", lambda c: sum(c.month_counts.values()), 3),
    cards("Potencia acumulada. 10 cartas de hazaña ganadas.", lambda c: c.feat_cards, 10),
))
