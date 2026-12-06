"""Ayudas de los objetivos de la familia 99 que no están en `legend_rules`, `legend_counts` ni `prodigy_helpers`.

Ligas, copas de goleador y títulos del mes son títulos, no conteos de partidos: no piden rivales distintos.
"""

from collections.abc import Callable

from app.domain.elite99_rules import Elite99Context
from app.domain.feat_rules import Progress
from app.domain.legend_counts import count_where, sum_where
from app.domain.legend_record import LegendRecord
from app.domain.legend_rules import LegendContext, Objective, distinct, objective, rating_at_least, streak_where
from app.domain.prodigy_helpers import kind, scored, won

KEEPER = frozenset({"GK"})
DEFENDER = frozenset({"DEF"})
MIDFIELDER = frozenset({"MID"})
FORWARD = frozenset({"FWD"})


def clean(r: LegendRecord) -> bool:
    return r.conceded == 0


def titles(title: str, get: Callable[[Elite99Context], int], target: int) -> Objective:
    """Objetivo sobre títulos del contexto; con un contexto que no es de la familia 99 no avanza."""
    def measure(ctx: LegendContext) -> Progress:
        got = get(ctx) if isinstance(ctx, Elite99Context) else 0
        return Progress(min(got, target), target, got >= target)
    return Objective(title, False, measure)


def leagues(title: str, target: int) -> Objective:
    return titles(title, lambda c: len(c.league_titles), target)


def cup_scorer(title: str, target: int) -> Objective:
    return titles(title, lambda c: len(c.cup_top_scorer), target)


def month_titles(title: str, target: int) -> Objective:
    return titles(title, lambda c: c.month_titles, target)


def leader_wins(title: str, target: int) -> Objective:
    """Victorias contra el primero de la tabla; cuentan con rivales distintos (`count_where`)."""
    def measure(ctx: LegendContext) -> Progress:
        if not isinstance(ctx, Elite99Context):
            return Progress(0, target, False)
        return count_where(ctx.records, lambda r: r.result == "W" and r.contract_id in ctx.vs_leader, target)
    return Objective(title, False, measure)


def played(title: str, target: int) -> Objective:
    """N partidos jugados, con rivales distintos (`count_where`)."""
    return objective(title, lambda rs: count_where(rs, lambda r: True, target))


def assists(n: int) -> Objective:
    return objective(f"{n} asistencias.", lambda rs: sum_where(rs, lambda r: r.assists, n))


def goals(n: int) -> Objective:
    return objective(f"{n} goles.", lambda rs: sum_where(rs, lambda r: r.goals, n))


def wins(n: int) -> Objective:
    return objective(f"{n} victorias.", lambda rs: count_where(rs, won, n))


def hat_tricks(n: int) -> Objective:
    return objective(f"{n} hat-tricks.", lambda rs: count_where(rs, lambda r: r.goals >= 3, n))


def goal_streak(n: int) -> Objective:
    return objective(f"Gol en {n} seguidos.", lambda rs: streak_where(rs, scored, n))


def kind_goals(n: int, label: str, name: str) -> Objective:
    return objective(f"{n} {label}.", lambda rs: sum_where(rs, kind(name), n))


def rivals_scored(n: int) -> Objective:
    return objective(f"Gol a {n} rivales distintos.", lambda rs: distinct(rs, scored, lambda r: r.opponent_id, n))


def goal_and_assist(n: int) -> Objective:
    return objective(f"Gol y asistencia en el mismo partido {n} veces.",
                     lambda rs: count_where(rs, lambda r: r.goals > 0 and r.assists > 0, n))


def rated_nine(n: int) -> Objective:
    return objective(f"Valoración de 9 o más en {n} partidos.", lambda rs: count_where(rs, rating_at_least(9), n))
