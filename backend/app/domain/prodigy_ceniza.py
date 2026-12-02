"""Prodigio Ceniza (media 96): volver, remontar y aparecer donde nadie te espera. Sus 15 desafíos, en orden."""

from datetime import timedelta

from app.domain.feat_rules import Progress, flag
from app.domain.legend_counts import count_where, sum_where
from app.domain.legend_record import GoalEvent, LegendRecord, equalizers, in_stoppage, max_deficit, winning_goal
from app.domain.legend_rules import (
    Legend, Objective, any_of, distinct, my_goals, objective, rating_at_least, streak_where,
)
from app.domain.prodigy_helpers import attendance, cups_won, scored, won

COMEBACK_GAP = timedelta(days=60)  # días sin jugar (Resurgir)
ASHES = 3  # goles que perdía (De las cenizas)


def _resurgence(records: list[LegendRecord]) -> Progress:
    """Gol en el primer partido jugado 60 días o más después del anterior."""
    ordered = sorted(records, key=lambda r: r.played_at)
    return flag(any(b.played_at - a.played_at >= COMEBACK_GAP and scored(b) for a, b in zip(ordered, ordered[1:])))


def _from_ashes(r: LegendRecord) -> bool:
    return won(r) and max_deficit(r) >= ASHES and bool(my_goals(r))


def _losing_at_half(r: LegendRecord) -> bool:
    return won(r) and r.half_time is not None and r.half_time[0] < r.half_time[1]


def _double_appearance(r: LegendRecord) -> bool:
    goal = winning_goal(r)
    return bool(equalizers(r)) and goal is not None and goal.by_me


def _phoenix(records: list[LegendRecord]) -> Progress:
    """Tras cada derrota, el partido siguiente es victoria: 10 veces seguidas (con rivales distintos)."""
    after_loss = [b for a, b in zip(records, records[1:]) if a.result == "L"]
    return streak_where(after_loss, won, 10)


def _first_half_stoppage(e: GoalEvent, r: LegendRecord) -> bool:
    """Descuento del primer tiempo: solo con descanso marcado, si no el gol podría ser del segundo."""
    return r.half_minutes is not None and r.half_time is not None and e.period == 1 and e.added > 0


def _two_stoppages(r: LegendRecord) -> bool:
    mine = my_goals(r)
    return any(_first_half_stoppage(e, r) for e in mine) and any(in_stoppage(e, r) for e in mine)


def _stoppage_headers(r: LegendRecord) -> int:
    return sum(1 for e in my_goals(r) if in_stoppage(e, r) and e.kind == "CABEZA")


def _goal_while_behind(r: LegendRecord) -> bool:
    """Gol mío cuando mi equipo iba perdiendo."""
    diff = 0
    for e in r.timeline or ():
        if e.by_me and diff < 0:
            return True
        diff += 1 if e.mine_team else -1
    return False


CENIZA = Legend("PRODIGIO_CENIZA", "Ceniza", (
    objective("Resurgir. Gol en tu primer partido después de 60 días sin jugar.", _resurgence),
    objective("De las cenizas. 2 victorias perdiendo por 3 goles.",
              lambda rs: count_where(rs, _from_ashes, 2), live=True),
    objective("Brasas vivas. 8 victorias que perdías al descanso.",
              lambda rs: count_where(rs, _losing_at_half, 8), live=True),
    objective("Doble aparición. Gol del empate y de la victoria en el mismo partido, 3 veces.",
              lambda rs: count_where(rs, _double_appearance, 3), live=True),
    objective("Nómada. Marca con 5 equipos distintos (incluidos refuerzo y préstamo).",
              lambda rs: distinct(rs, scored, lambda r: r.team_id, 5)),
    objective("Humo en la ciudad. Gol contra equipos de 8 barrios distintos.",
              lambda rs: distinct(rs, scored, lambda r: r.opponent_neighborhood, 8)),
    objective("Fénix. Gana el partido siguiente a cada derrota, 10 veces seguidas.", _phoenix),
    objective("Dos descuentos. Gol en el descuento de los dos tiempos del mismo partido.",
              lambda rs: any_of(rs, _two_stoppages), live=True),
    objective("Sombra en el área. 3 goles de cabeza en el descuento.",
              lambda rs: sum_where(rs, _stoppage_headers, 3), live=True),
    objective("Doble corona. 2 copas ganadas.", lambda rs: cups_won(rs, 2)),
    Objective("Siempre presente. 40 partidos seguidos de tu equipo jugados.", False, lambda c: attendance(c, 40)),
    objective("Viajero. 20 victorias de visitante.", lambda rs: count_where(rs, lambda r: r.away and won(r), 20)),
    objective("Constancia. Valoración de 8 o más en 25 partidos seguidos.",
              lambda rs: streak_where([r for r in rs if r.stars_avg is not None], rating_at_least(8.0), 25)),
    objective("Nunca muerto. Gol estando tu equipo abajo en el marcador, en 10 partidos.",
              lambda rs: count_where(rs, _goal_while_behind, 10), live=True),
    objective("Veterano. 200 partidos jugados.", lambda rs: count_where(rs, lambda r: True, 200)),
))
