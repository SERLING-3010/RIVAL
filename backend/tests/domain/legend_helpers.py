"""Ayudas para las pruebas de las láminas de leyenda: registros mínimos y goles en vivo."""

from datetime import datetime, timedelta
from itertools import count

from app.domain.feat_rules import Progress
from app.domain.legend_record import GoalEvent, LegendRecord
from app.domain.legend_rules import Legend, LegendContext

START = datetime(2026, 1, 1)
HALF = 25
_ids = count(1)


def ev(mine: bool = True, me: bool = True, minute: int = 10, period: int | None = None, added: int = 0,
       kind: str | None = None, scorer: int | None = None) -> GoalEvent:
    """Gol en vivo; por defecto mío, del primer tiempo si el minuto no pasa de 25."""
    half = period if period is not None else (1 if minute <= HALF else 2)
    who = scorer if scorer is not None else (0 if me and mine else None)
    return GoalEvent(mine, me and mine, half, minute, added, kind, who)


def rec(day: int = 0, rival: int = 1, **kw: object) -> LegendRecord:
    """Partido confirmado: por defecto, victoria 2-0 de local con un gol mío, sin en vivo."""
    base: dict[str, object] = dict(
        contract_id=next(_ids), played_at=START + timedelta(days=day), team_id=1, opponent_id=rival,
        away=False, opponent_neighborhood="Centro", same_city=True, goals=1, scored=2, conceded=0,
        result="W", kinds={}, stars_avg=None, cup_id=None, cup_round=None, cup_final=False,
        cup_champion=False, as_guest=False, my_level_before=None, opp_level_before=None,
        my_level_after=None, opp_city_top=False, half_minutes=HALF, timeline=None, half_time=None,
    )
    base.update(kw)
    return LegendRecord(**base)  # type: ignore[arg-type]


def live(*events: GoalEvent, **kw: object) -> LegendRecord:
    """Partido con línea de tiempo válida; el marcador sale de los goles."""
    scored = sum(1 for e in events if e.mine_team)
    conceded = len(events) - scored
    result = "W" if scored > conceded else "D" if scored == conceded else "L"
    base: dict[str, object] = dict(timeline=tuple(events), scored=scored, conceded=conceded, result=result,
                                   goals=sum(1 for e in events if e.by_me))
    base.update(kw)
    return rec(**base)  # type: ignore[arg-type]


def many(n: int, rivals: int = 3, **kw: object) -> list[LegendRecord]:
    """n partidos en días seguidos contra `rivals` rivales que rotan."""
    return [rec(day=i, rival=i % rivals, **kw) for i in range(n)]  # type: ignore[arg-type]


def manylive(n: int, *events: GoalEvent, **kw: object) -> list[LegendRecord]:
    return [live(*events, day=i, rival=i % 3, **kw) for i in range(n)]  # type: ignore[arg-type]


def ctx(records: list[LegendRecord], **kw: object) -> LegendContext:
    base: dict[str, object] = dict(records=records, month_awards=set(), team_matches={}, position=None)
    base.update(kw)
    return LegendContext(**base)  # type: ignore[arg-type]


def measure(legend: Legend, n: int, context: LegendContext) -> Progress:
    return legend.objectives[n - 1].measure(context)
