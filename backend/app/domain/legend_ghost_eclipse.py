"""Láminas Fantasma y Eclipse: sus 10 objetivos, en el orden del lienzo."""

from datetime import timedelta

from app.domain.feat_rules import Progress, flag
from app.domain.legend_counts import count_where, sum_where
from app.domain.legend_record import LegendRecord, in_stoppage
from app.domain.legend_rules import (
    Legend, LegendContext, Objective, any_of, best_of, distinct, my_goals, objective, streak_where, team_goals,
    varied, won_final,
)

COMEBACK_GAP = timedelta(days=30)  # Fantasma 1: días sin jugar
ATTENDANCE = 15  # Fantasma 7: partidos seguidos de su equipo sin faltar


def _scored(r: LegendRecord) -> bool:
    return r.goals > 0


def _away_win(r: LegendRecord) -> bool:
    return r.away and r.result == "W"


def _comeback_goal(records: list[LegendRecord]) -> Progress:
    """Gol en el primer partido después de 30 días o más sin jugar (por fecha jugada, no de confirmación)."""
    ordered = sorted(records, key=lambda r: r.played_at)
    return flag(any(r.goals > 0 and r.played_at - prev.played_at >= COMEBACK_GAP
                    for prev, r in zip(ordered, ordered[1:])))


def _stoppage_header(r: LegendRecord) -> bool:
    """Gol mío de cabeza (tipo confirmado por el rival) en el descuento del segundo tiempo: sin descanso marcado,
    un gol del segundo tiempo queda como descuento del primero, así que ese descuento no cuenta."""
    return any(in_stoppage(e, r) and e.kind == "CABEZA" for e in my_goals(r))


def _attendance(ctx: LegendContext) -> Progress:
    """La racha más larga de partidos seguidos de su equipo en los que estuvo, con rivales distintos."""
    mine = {r.contract_id: r for r in ctx.records}
    best, reached = 0, False
    for contracts in ctx.team_matches.values():
        run: list[LegendRecord] = []
        for contract_id in contracts:
            played = mine.get(contract_id)
            run = [*run, played] if played is not None else []
            best = max(best, len(run))
            reached = reached or (len(run) >= ATTENDANCE and varied(run[-ATTENDANCE:]))
    return Progress(min(best, ATTENDANCE), ATTENDANCE, reached)


def _teams_in_a_month(records: list[LegendRecord]) -> Progress:
    """Gol con 2 equipos distintos en el mismo mes calendario."""
    teams: dict[tuple[int, int], set[int]] = {}
    for r in records:
        if r.goals > 0:
            teams.setdefault((r.played_at.year, r.played_at.month), set()).add(r.team_id)
    got = max((len(t) for t in teams.values()), default=0)
    return Progress(min(got, 2), 2, got >= 2)


def _late_ghost_win(r: LegendRecord) -> bool:
    """Victoria en que su equipo no marcó en el primer tiempo y él sí en el segundo."""
    first_half = any(e.period == 1 for e in team_goals(r))
    return r.result == "W" and not first_half and any(e.period == 2 for e in my_goals(r))


def _losing_at_half_away_win(r: LegendRecord) -> bool:
    return _away_win(r) and r.half_time is not None and r.half_time[0] < r.half_time[1]


def _away(records: list[LegendRecord]) -> list[LegendRecord]:
    return [r for r in records if r.away]


FANTASMA = Legend("LEYENDA_FANTASMA", "Fantasma", (
    objective("Gol en tu primer partido después de 30 días o más sin jugar", _comeback_goal),
    objective("5 goles de cabeza confirmados", lambda rs: sum_where(rs, lambda r: r.kinds.get("CABEZA", 0), 5)),
    objective("Gol de cabeza en el descuento", lambda rs: any_of(rs, _stoppage_header), live=True),
    objective("Gol como refuerzo o préstamo con 3 equipos distintos",
              lambda rs: distinct(rs, lambda r: r.as_guest and r.goals > 0, lambda r: r.team_id, 3)),
    objective("Gol contra equipos de 4 barrios distintos",
              lambda rs: distinct(rs, _scored, lambda r: r.opponent_neighborhood, 4)),
    objective("Gol en 3 finales de copa", lambda rs: count_where(rs, lambda r: r.cup_final and r.goals > 0, 3)),
    Objective("15 partidos seguidos de tu equipo jugados, sin faltar a ninguno", False, _attendance),
    objective("Gol con 2 equipos distintos en el mismo mes", _teams_in_a_month),
    objective("5 victorias en que tu equipo no marcó en el primer tiempo y tú sí en el segundo",
              lambda rs: count_where(rs, _late_ghost_win, 5), live=True),
    objective("Gol contra 10 rivales distintos", lambda rs: distinct(rs, _scored, lambda r: r.opponent_id, 10)),
))

ECLIPSE = Legend("LEYENDA_ECLIPSE", "Eclipse", (
    objective("10 victorias de visitante", lambda rs: count_where(rs, _away_win, 10)),
    objective("Victoria de visitante contra el equipo de mayor nivel de tu ciudad en ese momento",
              lambda rs: any_of(rs, lambda r: _away_win(r) and r.same_city and r.opp_city_top)),
    objective("5 victorias seguidas de visitante (cuentan solo los partidos de visitante)",
              lambda rs: streak_where(_away(rs), lambda r: r.result == "W", 5)),
    objective("Final de copa ganada como visitante", lambda rs: any_of(rs, lambda r: r.away and won_final(r))),
    objective("Victoria de visitante por 4 o más",
              lambda rs: best_of(rs, lambda r: r.scored - r.conceded if _away_win(r) else 0, 4)),
    objective("Victoria de visitante perdiendo al descanso", lambda rs: any_of(rs, _losing_at_half_away_win),
              live=True),
    objective("Gol en 10 partidos de visitante", lambda rs: count_where(rs, lambda r: r.away and r.goals > 0, 10)),
    objective("12 de visitante seguidos sin perder",
              lambda rs: streak_where(_away(rs), lambda r: r.result != "L", 12)),
    objective("Victorias de visitante contra 8 rivales distintos",
              lambda rs: distinct(rs, _away_win, lambda r: r.opponent_id, 8)),
    objective("Hat-trick de visitante", lambda rs: any_of(rs, lambda r: r.away and r.goals >= 3)),
))
