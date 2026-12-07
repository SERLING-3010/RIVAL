"""Ayudas para las pruebas de la familia 99: contexto con ligas, copas, meses y rivales líderes."""

from app.domain.elite99_rules import Elite99Context
from app.domain.feat_rules import Progress
from app.domain.legend_record import LegendRecord
from app.domain.legend_rules import LegendContext, Objective


def ectx(records: list[LegendRecord], **kw: object) -> Elite99Context:
    base: dict[str, object] = dict(records=records, month_awards=set(), team_matches={}, position=None)
    base.update(kw)
    return Elite99Context(**base)  # type: ignore[arg-type]


def emeasure(objective: Objective, ctx: LegendContext) -> Progress:
    return objective.measure(ctx)
