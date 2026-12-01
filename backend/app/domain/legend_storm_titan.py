"""Láminas Tormenta Eléctrica (rayo) y Titán (solo arqueros y defensas): sus 10 objetivos, en el orden del lienzo."""

from app.domain.feat_rules import Progress
from app.domain.legend_counts import count_where, window_days, window_n
from app.domain.legend_record import GoalEvent, LegendRecord
from app.domain.legend_rules import (
    Legend, LegendContext, Objective, Pred, any_of, best_of, burst, early, my_goals, objective, rating_at_least,
    streak_where, won_final,
)


def _goal_sum(chunk: list[LegendRecord]) -> int:
    return sum(r.goals for r in chunk)


def _scored(r: LegendRecord) -> bool:
    return r.goals > 0


def _kickoff_second_half(e: GoalEvent, r: LegendRecord) -> bool:
    """Gol en el primer minuto del segundo tiempo (el minuto sigue la cuenta del primero)."""
    return r.half_minutes is not None and e.period == 2 and e.added == 0 and e.minute <= r.half_minutes + 1


def _both_halves(r: LegendRecord) -> bool:
    return {e.period for e in my_goals(r)} >= {1, 2}


def _scored_before(minute: int) -> Pred:
    """Sin línea de tiempo es falso: en una racha, un partido sin en vivo la corta."""
    return lambda r: any(early(e, minute) for e in my_goals(r))


def _cup_wall(ctx: LegendContext) -> Progress:
    """Final de copa ganada con 2 goles o menos recibidos por su equipo en toda la copa; sin dato, no cuenta."""
    def wall(r: LegendRecord) -> bool:
        got = ctx.cup_conceded.get((r.team_id, r.cup_id)) if r.cup_id is not None else None
        return won_final(r) and got is not None and got <= 2
    return any_of(ctx.records, wall)


def _tight_clean_second_half(r: LegendRecord) -> bool:
    """Victoria por un gol sin goles del rival en el segundo tiempo (con descanso marcado en vivo)."""
    rival_late = any(not e.mine_team and e.period == 2 for e in r.timeline or ())
    return r.half_time is not None and r.result == "W" and r.scored - r.conceded == 1 and not rival_late


RAYO = Legend("LEYENDA_RAYO", "Tormenta Eléctrica", (
    objective("2 goles tuyos con 3 minutos o menos de diferencia",
              lambda rs: best_of(rs, lambda r: burst(my_goals(r), 3), 2), live=True),
    objective("Gol antes del minuto 10 en 5 partidos", lambda rs: count_where(rs, _scored_before(10), 5),
              live=True),
    objective("Gol en el primer minuto del segundo tiempo",
              lambda rs: any_of(rs, lambda r: any(_kickoff_second_half(e, r) for e in my_goals(r))), live=True),
    objective("3 goles tuyos antes del minuto 15",
              lambda rs: best_of(rs, lambda r: sum(1 for e in my_goals(r) if early(e, 15)), 3), live=True),
    Objective("2 partidos seguidos con gol tuyo antes del minuto 5", True,
              lambda ctx: streak_where(ctx.records, _scored_before(5), 2)),
    objective("15 goles en 10 partidos seguidos", lambda rs: window_n(rs, 10, _goal_sum, 15, counts=_scored)),
    objective("Gol en 6 partidos seguidos", lambda rs: streak_where(rs, lambda r: r.goals > 0, 6)),
    objective("Gol en los dos tiempos, en 5 partidos", lambda rs: count_where(rs, _both_halves, 5), live=True),
    objective("Gol antes del minuto 3 en una final de copa ganada",
              lambda rs: any_of(rs, lambda r: won_final(r) and _scored_before(3)(r)), live=True),
    objective("30 goles en 60 días", lambda rs: window_days(rs, 60, _goal_sum, 30, counts=_scored)),
))

TITAN = Legend("LEYENDA_TITAN", "Titán", (
    objective("10 partidos sin recibir gol", lambda rs: count_where(rs, lambda r: r.conceded == 0, 10)),
    objective("5 seguidos sin recibir gol", lambda rs: streak_where(rs, lambda r: r.conceded == 0, 5)),
    objective("5 victorias 1-0",
              lambda rs: count_where(rs, lambda r: r.result == "W" and (r.scored, r.conceded) == (1, 0), 5)),
    Objective("Copa ganada recibiendo 2 goles o menos en todo el torneo", False, _cup_wall),
    objective("20 seguidos sin perder", lambda rs: streak_where(rs, lambda r: r.result != "L", 20)),
    objective("Una ventana de 30 días con 6 partidos o más y ninguno con más de un gol recibido",
              lambda rs: window_days(rs, 30, len, 6, counts=lambda r: True, keep=lambda r: r.conceded <= 1)),
    objective("5 victorias por un gol sin recibir en el segundo tiempo",
              lambda rs: count_where(rs, _tight_clean_second_half, 5), live=True),
    objective("Final de copa ganada sin recibir gol",
              lambda rs: any_of(rs, lambda r: won_final(r) and r.conceded == 0)),
    objective("50 partidos", lambda rs: count_where(rs, lambda r: True, 50)),
    objective("Valoración de 8 o más en 10 seguidos", lambda rs: streak_where(rs, rating_at_least(8.0), 10)),
), positions=frozenset({"GK", "DEF"}))
