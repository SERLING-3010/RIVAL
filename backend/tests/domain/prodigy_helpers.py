"""Ayudas para las pruebas de los Prodigios: contexto con los datos de otras familias de cartas."""

from datetime import datetime

from app.domain.feat_rules import Progress
from app.domain.legend_record import LegendRecord
from app.domain.legend_rules import Legend
from app.domain.prodigy_rules import ProdigyContext
from tests.domain.legend_helpers import rec

Case = tuple[int, ProdigyContext, ProdigyContext]


def pctx(records: list[LegendRecord], **kw: object) -> ProdigyContext:
    base: dict[str, object] = dict(records=records, month_awards=set(), team_matches={}, position=None)
    base.update(kw)
    return ProdigyContext(**base)  # type: ignore[arg-type]


def pmeasure(legend: Legend, n: int, context: ProdigyContext) -> Progress:
    return legend.objectives[n - 1].measure(context)


def month_starts(n: int) -> list[datetime]:
    """Primer día de n meses seguidos desde enero de 2026."""
    return [datetime(2026 + m // 12, m % 12 + 1, 1) for m in range(n)]


def top_scorer_months(mate_goals: list[int]) -> ProdigyContext:
    """Un partido por mes con 2 goles míos; el compañero 5 marca `mate_goals[i]` ese mes."""
    days = month_starts(len(mate_goals))
    records = [rec(rival=i % 3, goals=2, played_at=at) for i, at in enumerate(days)]
    mates = [(at, 5, g) for at, g in zip(days, mate_goals)]
    return pctx(records, teammate_goals={1: mates})


def home_and_away(home_loss_at: int | None = None) -> list[LegendRecord]:
    """15 empates de local intercalados con 15 derrotas de visitante; opcionalmente una derrota de local."""
    out: list[LegendRecord] = []
    for i in range(15):
        result = "L" if i == home_loss_at else "D"
        out.append(rec(day=2 * i, rival=i % 3, result=result, scored=1, conceded=1 if result == "D" else 2))
        out.append(rec(day=2 * i + 1, rival=1, away=True, result="L", scored=0, conceded=1, goals=0))
    return out


def forge(losses: set[int]) -> list[LegendRecord]:
    """25 partidos seguidos; los índices de `losses` son derrotas."""
    return [rec(day=i, rival=i % 3, result="L" if i in losses else "W") for i in range(25)]
