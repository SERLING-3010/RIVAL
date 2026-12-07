"""Contexto de la familia 99 (Tarea 6): el de las láminas de leyenda, recortado a la apertura.

Solo cuentan los partidos con hora pactada (`played_at`) desde `unlocked_at`; la fecha de confirmación no
importa. Asistencias, atajadas y penales atajados salen solo de las anotaciones que el rival confirmó.
"""

from dataclasses import replace
from datetime import datetime

from app.domain.elite99_rules import Elite99Context, months_after, since
from app.domain.legend_record import LegendRecord
from app.domain.legend_rules import LegendContext
from app.services import elite99_lookups, legend_history, stat_claim_service
from app.services.context import ServiceContext


def _with_stats(ctx: ServiceContext, user_id: int, records: list[LegendRecord]) -> list[LegendRecord]:
    stats = stat_claim_service.confirmed_stats(ctx, user_id) if records else {}
    out = []
    for r in records:
        s = stats.get(r.contract_id)
        out.append(r if s is None else replace(r, assists=s.assists, saves=s.saves,
                                               penalties_saved=s.penalties_saved))
    return out


def context(ctx: ServiceContext, user_id: int, unlocked_at: datetime,
            base: LegendContext | None = None) -> Elite99Context:
    base = base or legend_history.context(ctx, user_id)
    records = _with_stats(ctx, user_id, since(base.records, unlocked_at))
    return Elite99Context(
        records=records, month_awards=base.month_awards, team_matches=base.team_matches, position=base.position,
        teammate_goals=base.teammate_goals, cup_conceded=base.cup_conceded, now=base.now, unlocked_at=unlocked_at,
        month_titles=months_after(base.month_awards, unlocked_at),
        league_titles=elite99_lookups.league_titles(ctx, records),
        cup_top_scorer=elite99_lookups.cup_top_scorer(ctx, user_id, records),
        vs_leader=elite99_lookups.vs_leader(ctx, records))
