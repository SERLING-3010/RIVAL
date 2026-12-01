"""Láminas Huracán y Veneno: sus 10 objetivos, en el orden del lienzo."""

from datetime import timedelta

from app.domain.feat_rules import Progress
from app.domain.legend_counts import count_where, sum_where, window_days
from app.domain.legend_record import LegendRecord, equalizers, in_last, tie_breakers, winning_goal
from app.domain.legend_rules import (
    Legend, LegendContext, Objective, any_of, best_of, burst, my_goals, objective, streak_where, team_goals,
    won_final,
)

CLIMB = 300  # puntos de nivel que sube el equipo (Huracán 9)
TOP_SCORER_GOALS = 5


def _margin(r: LegendRecord) -> int:
    return r.scored - r.conceded


def _climb(records: list[LegendRecord]) -> Progress:
    """Sube 300 puntos desde el nivel antes del primer partido con nivel; solo ese mismo equipo."""
    first = next((r for r in records if r.my_level_before is not None), None)
    if first is None or first.my_level_before is None:
        return Progress(0, CLIMB, False)
    base, team = first.my_level_before, first.team_id
    rise = max((r.my_level_after - base for r in records if r.team_id == team and r.my_level_after is not None),
               default=0.0)
    return Progress(int(min(max(rise, 0.0), CLIMB)), CLIMB, rise >= CLIMB)


def _scorers(r: LegendRecord) -> int:
    """Goleadores distintos de mi equipo con gol asignado, yo incluido; 0 si no marqué."""
    if not my_goals(r):
        return 0
    return 1 + len({e.scorer for e in team_goals(r) if not e.by_me and e.scorer is not None})


def _my_winner(r: LegendRecord) -> bool:
    goal = winning_goal(r)
    return goal is not None and goal.by_me


def _cup_winner(r: LegendRecord) -> bool:
    """Gol ganador mío en una ronda de copa; sin línea de tiempo, un 1-0 con mi gol."""
    if r.cup_id is None or r.cup_round is None:
        return False
    if r.timeline is None:
        return r.result == "W" and (r.scored, r.conceded) == (1, 0) and r.goals > 0
    return _my_winner(r)


def _late_winner(r: LegendRecord) -> bool:
    goal = winning_goal(r)
    return goal is not None and goal.by_me and in_last(goal, r, 10)


def _tied_at_half_win(r: LegendRecord) -> bool:
    tied = r.half_time is not None and r.half_time[0] == r.half_time[1]
    return r.result == "W" and tied and any(e.period == 2 for e in my_goals(r))


def _top_scorer(ctx: LegendContext) -> Progress:
    """Máximo goleador (sin empate) de su equipo en una ventana de 30 días, con 5 goles o más."""
    best, reached = 0, False
    for first in ctx.records:
        if first.team_id not in ctx.teammate_goals:
            continue
        start, end = first.played_at, first.played_at + timedelta(days=30)
        mine = sum(r.goals for r in ctx.records if r.team_id == first.team_id and start <= r.played_at <= end)
        others: dict[int, int] = {}
        for at, mate, goals in ctx.teammate_goals[first.team_id]:
            if start <= at <= end:
                others[mate] = others.get(mate, 0) + goals
        best = max(best, mine)
        reached = reached or (mine >= TOP_SCORER_GOALS and mine > max(others.values(), default=0))
    return Progress(min(best, TOP_SCORER_GOALS), TOP_SCORER_GOALS, reached)


HURACAN = Legend("LEYENDA_HURACAN", "Huracán", (
    objective("Victoria por 6 o más de diferencia", lambda rs: best_of(rs, _margin, 6)),
    objective("Tu equipo mete 3 goles en 5 minutos o menos",
              lambda rs: best_of(rs, lambda r: burst(team_goals(r), 5), 3), live=True),
    objective("10 seguidos con tu equipo marcando 3 o más", lambda rs: streak_where(rs, lambda r: r.scored >= 3, 10)),
    objective("Final de copa ganada por 3 o más", lambda rs: any_of(rs, lambda r: won_final(r) and _margin(r) >= 3)),
    objective("Partido con 2 goles tuyos o más y 5 o más de tu equipo",
              lambda rs: any_of(rs, lambda r: r.goals >= 2 and r.scored >= 5)),
    objective("50 goles de tu equipo en 30 días",
              lambda rs: window_days(rs, 30, lambda ch: sum(r.scored for r in ch), 50, counts=lambda r: r.scored > 0)),
    objective("Tu equipo marca en los dos tiempos en 10 partidos",
              lambda rs: count_where(rs, lambda r: {e.period for e in team_goals(r)} >= {1, 2}, 10), live=True),
    objective("Victorias contra 8 rivales distintos en 30 días",
              lambda rs: window_days(rs, 30, lambda ch: len({r.opponent_id for r in ch if r.result == "W"}), 8,
                                     counts=lambda r: r.result == "W")),
    objective("Tu equipo sube 300 puntos de nivel desde tu primer partido con nivel registrado", _climb),
    objective("5 goleadores distintos de tu equipo en un partido, tú entre ellos",
              lambda rs: best_of(rs, _scorers, 5), live=True),
))

VENENO = Legend("LEYENDA_VENENO", "Veneno", (
    objective("10 goles que rompen un empate", lambda rs: sum_where(rs, lambda r: len(tie_breakers(r)), 10),
              live=True),
    objective("Tu gol en 5 victorias 1-0",
              lambda rs: count_where(rs, lambda r: (r.scored, r.conceded) == (1, 0) and r.goals > 0, 5)),
    Objective("Gol ganador en una ronda de eliminación de copa", True,
              lambda ctx: any_of(ctx.records, _cup_winner)),
    objective("Gol ganador en los últimos 10 minutos, 5 veces", lambda rs: count_where(rs, _late_winner, 5),
              live=True),
    objective("Gol del empate cuando tu equipo perdía, 5 veces",
              lambda rs: sum_where(rs, lambda r: len(equalizers(r)), 5), live=True),
    objective("15 goles en victorias por un gol",
              lambda rs: sum_where(rs, lambda r: r.goals if r.result == "W" and _margin(r) == 1 else 0, 15)),
    objective("Gol del empate y gol ganador tuyos en el mismo partido",
              lambda rs: any_of(rs, lambda r: bool(equalizers(r)) and _my_winner(r)), live=True),
    objective("Gol en 3 partidos de copa seguidos",
              lambda rs: streak_where([r for r in rs if r.cup_id is not None], lambda r: r.goals > 0, 3)),
    objective("3 victorias empatadas al descanso con tu gol en el segundo tiempo",
              lambda rs: count_where(rs, _tied_at_half_win, 3), live=True),
    Objective("Máximo goleador de tu equipo en una ventana de 30 días, con 5 o más", False, _top_scorer),
))
