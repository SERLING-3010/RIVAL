"""Ayudas de los desafíos Prodigio que no están en `legend_rules` ni en `legend_counts`.

Los desafíos sobre otras familias de cartas (Jugador del Mes, hazañas, Once del Año) leen `ProdigyContext` y
no piden rivales distintos: no son conteos de partidos.
"""

from collections.abc import Callable
from datetime import datetime

from app.domain.feat_rules import Progress
from app.domain.legend_counts import count_where
from app.domain.legend_record import LegendRecord, in_stoppage, winning_goal
from app.domain.legend_rules import LegendContext, Objective, Pred, distinct, my_goals, varied
from app.domain.prodigy_rules import ProdigyContext

GIANT_GAP = 200  # puntos de nivel del rival por encima del mío (Rompehielos)


def cards(title: str, get: Callable[[ProdigyContext], int], target: int) -> Objective:
    """Objetivo sobre cartas de otras familias; sin datos de Prodigio (contexto de leyenda) no avanza."""
    def measure(ctx: LegendContext) -> Progress:
        got = get(ctx) if isinstance(ctx, ProdigyContext) else 0
        return Progress(min(got, target), target, got >= target)
    return Objective(title, False, measure)


def won(r: LegendRecord) -> bool:
    return r.result == "W"


def not_lost(r: LegendRecord) -> bool:
    return r.result != "L"


def cups_won(records: list[LegendRecord], target: int) -> Progress:
    """Copas distintas que ganó su equipo (alguno de sus partidos de esa copa la ganó)."""
    return distinct(records, lambda r: r.cup_champion and r.cup_id is not None, lambda r: r.cup_id, target)


def attendance(ctx: LegendContext, n: int) -> Progress:
    """n partidos seguidos de su equipo (`team_matches`) en los que jugó, con rivales distintos (como Fantasma)."""
    mine = {r.contract_id: r for r in ctx.records}
    best, reached = 0, False
    for contracts in ctx.team_matches.values():
        run: list[LegendRecord] = []
        for contract_id in contracts:
            played = mine.get(contract_id)
            run = [*run, played] if played is not None else []
            best = max(best, len(run))
            reached = reached or (len(run) >= n and varied(run[-n:]))
    return Progress(min(best, n), n, reached)


def margin(r: LegendRecord) -> int:
    return r.scored - r.conceded


def one_goal_win(r: LegendRecord) -> bool:
    return r.result == "W" and margin(r) == 1


def scored(r: LegendRecord) -> bool:
    return r.goals > 0


def goal_sum(chunk: list[LegendRecord]) -> int:
    return sum(r.goals for r in chunk)


def kind(name: str) -> Callable[[LegendRecord], int]:
    return lambda r: r.kinds.get(name, 0)


def both_halves(r: LegendRecord) -> bool:
    return {e.period for e in my_goals(r)} >= {1, 2}


def my_stoppage_winner(r: LegendRecord) -> bool:
    goal = winning_goal(r)
    return goal is not None and goal.by_me and in_stoppage(goal, r)


def giant_win(r: LegendRecord) -> bool:
    """Victoria contra un equipo con 200 puntos de nivel o más por encima; sin niveles no cuenta."""
    if r.my_level_before is None or r.opp_level_before is None:
        return False
    return r.result == "W" and r.opp_level_before - r.my_level_before >= GIANT_GAP


def kinds_done(records: list[LegendRecord], names: tuple[str, ...]) -> Progress:
    got = sum(1 for k in names if any(r.kinds.get(k, 0) > 0 for r in records))
    return Progress(got, len(names), got == len(names))


def best_group(records: list[LegendRecord], key: Callable[[LegendRecord], int | None], pred: Pred,
               target: int) -> Progress:
    """Mejor `count_where` entre los grupos de partidos con la misma clave (por ejemplo, la misma copa)."""
    keys = {k for k in map(key, records) if k is not None}
    found = [count_where([r for r in records if key(r) == k], pred, target) for k in keys]
    return max(found, key=lambda p: (p.reached, p.current), default=Progress(0, target, False))


def month_index(at: datetime) -> int:
    return at.year * 12 + at.month - 1


def month_key(period: str) -> int:
    """«2026-11» como índice de mes, comparable con `month_index`."""
    year, month = period.split("-")
    return int(year) * 12 + int(month) - 1


def months_in_a_row(months: set[int], target: int) -> Progress:
    best = run = 0
    last: int | None = None
    for m in sorted(months):
        run = run + 1 if last is not None and m == last + 1 else 1
        best, last = max(best, run), m
    return Progress(min(best, target), target, best >= target)


def top_scorer_months(ctx: LegendContext) -> set[int]:
    """Meses en que fue el máximo goleador (sin empate, con gol) de algún equipo con datos de compañeros."""
    months: set[int] = set()
    for team, mates in ctx.teammate_goals.items():
        mine: dict[int, int] = {}
        for r in ctx.records:
            if r.team_id == team:
                mine[month_index(r.played_at)] = mine.get(month_index(r.played_at), 0) + r.goals
        others: dict[tuple[int, int], int] = {}
        for at, mate, goals in mates:
            slot = (month_index(at), mate)
            others[slot] = others.get(slot, 0) + goals
        for month, goals in mine.items():
            rivals = [g for (m, _), g in others.items() if m == month]
            if goals >= 1 and goals > max(rivals, default=0):
                months.add(month)
    return months
